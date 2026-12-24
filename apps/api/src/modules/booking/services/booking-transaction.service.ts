import { BOOKING_STATUS, RESERVATION_SOURCE } from '@goodshotclub/shared';

import { startSession } from 'mongoose';

import type { ClientSession } from 'mongoose';

import { NotFoundError, ServiceUnavailableError } from '../../../errors/http.errors.js';

import { BookingModel } from '../models/booking.model.js';

import type { BookingDocument } from '../models/booking.model.js';

import { ReservationModel } from '../models/reservation.model.js';

import type { ReservationDocument } from '../models/reservation.model.js';

import { acquireResourceLock } from './resource-lock.service.js';

import { getExpectedReservationStatus } from '../utils/booking-lifecycle.js';

export interface BookingTransactionContext {
  booking: BookingDocument;
  reservation: ReservationDocument;
  resourceId: string;
  session: ClientSession;
  now: Date;
}

export function assertBookingReservationConsistency(
  booking: BookingDocument,
  reservation: ReservationDocument,
): void {
  if (reservation.resourceId.toString() !== booking.resource.resourceId.toString()) {
    throw new ServiceUnavailableError('Booking and reservation resource mismatch');
  }

  if (
    reservation.source !== RESERVATION_SOURCE.BOOKING ||
    reservation.sourceId.toString() !== booking._id.toString()
  ) {
    throw new ServiceUnavailableError('Invalid booking reservation association');
  }

  if (
    reservation.startAt.getTime() !== booking.startAt.getTime() ||
    reservation.endAt.getTime() !== booking.endAt.getTime()
  ) {
    throw new ServiceUnavailableError('Booking and reservation interval mismatch');
  }

  const expectedStatus = getExpectedReservationStatus(booking.status);

  if (reservation.status !== expectedStatus) {
    throw new ServiceUnavailableError('Booking and reservation status mismatch');
  }

  if (booking.status === BOOKING_STATUS.PENDING) {
    if (
      !booking.pendingExpiresAt ||
      !reservation.expiresAt ||
      booking.pendingExpiresAt.getTime() !== reservation.expiresAt.getTime()
    ) {
      throw new ServiceUnavailableError('Booking and reservation expiration mismatch');
    }
  } else if (
    (booking.pendingExpiresAt !== null && booking.pendingExpiresAt !== undefined) ||
    (reservation.expiresAt !== null && reservation.expiresAt !== undefined)
  ) {
    throw new ServiceUnavailableError('Unexpected booking or reservation expiration');
  }

  if (reservation.status === 'released') {
    if (!reservation.releasedAt) {
      throw new ServiceUnavailableError('Released reservation is missing release timestamp');
    }
  } else if (reservation.releasedAt !== null && reservation.releasedAt !== undefined) {
    throw new ServiceUnavailableError('Active reservation has an unexpected release timestamp');
  }
}

export async function withBookingTransaction<T>(
  bookingId: string,
  operation: (context: BookingTransactionContext) => Promise<T>,
): Promise<T> {
  const existingBooking = await BookingModel.findById(bookingId).exec();

  if (!existingBooking) {
    throw new NotFoundError('Booking not found');
  }

  const resourceId = existingBooking.resource.resourceId.toString();

  const session = await startSession();

  try {
    const result = await session.withTransaction(
      async () => {
        await acquireResourceLock(resourceId, session);

        const booking = await BookingModel.findById(bookingId).session(session).exec();

        if (!booking) {
          throw new NotFoundError('Booking not found');
        }

        if (booking.resource.resourceId.toString() !== resourceId) {
          throw new ServiceUnavailableError('Booking resource changed unexpectedly');
        }

        const reservation = await ReservationModel.findOne({
          resourceId,
          source: RESERVATION_SOURCE.BOOKING,
          sourceId: booking._id,
        })
          .session(session)
          .exec();

        if (!reservation) {
          throw new ServiceUnavailableError('Booking reservation is missing');
        }

        assertBookingReservationConsistency(booking, reservation);

        return operation({
          booking,
          reservation,
          resourceId,
          session,
          now: new Date(),
        });
      },
      {
        readPreference: 'primary',

        readConcern: {
          level: 'snapshot',
        },

        writeConcern: {
          w: 'majority',
        },
      },
    );

    if (result === undefined) {
      throw new ServiceUnavailableError('Booking lifecycle transaction did not complete');
    }

    return result;
  } finally {
    await session.endSession();
  }
}
