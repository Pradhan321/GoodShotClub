import type { BookingTransactionContext } from './booking-transaction.service.js';
import { assertResourceNotOccupied } from './resource-occupancy.service.js';
import { BOOKING_ACTION, BOOKING_STATUS, RESERVATION_STATUS } from '@goodshotclub/shared';

import type { Booking, BookingAction } from '@goodshotclub/shared';

import { bookingLifecycleReasonSchema } from '@goodshotclub/validation';

import { ConflictError, ServiceUnavailableError } from '../../../errors/http.errors.js';

import { BookingModel } from '../models/booking.model.js';

import { ReservationModel } from '../models/reservation.model.js';

import {
  assertBookingReservationConsistency,
  withBookingTransaction,
} from './booking-transaction.service.js';

import { resolveBookingTransition } from '../utils/booking-lifecycle.js';

import { buildBlockingReservationFilter } from '../utils/reservation-filter.js';

import { toBooking } from '../utils/booking.mapper.js';

export async function approveBooking(bookingId: string): Promise<Booking> {
  return withBookingTransaction(
    bookingId,
    async ({ booking, reservation, resourceId, session, now }) => {
      const currentStatus = booking.status;

      const targetStatus = resolveBookingTransition(currentStatus, BOOKING_ACTION.APPROVE);

      if (!booking.pendingExpiresAt || booking.pendingExpiresAt.getTime() <= now.getTime()) {
        throw new ConflictError('Booking approval window has expired');
      }

      if (booking.startAt.getTime() <= now.getTime()) {
        throw new ConflictError('Booking start time has already passed');
      }

      if (
        reservation.status !== RESERVATION_STATUS.HELD ||
        !reservation.expiresAt ||
        reservation.expiresAt.getTime() <= now.getTime()
      ) {
        throw new ConflictError('Booking reservation hold has expired');
      }

      const conflict = await ReservationModel.exists({
        ...buildBlockingReservationFilter(resourceId, booking.startAt, booking.endAt, now),

        _id: {
          $ne: reservation._id,
        },
      })
        .session(session)
        .exec();

      if (conflict) {
        throw new ConflictError('The requested booking slot is no longer available');
      }

      booking.status = targetStatus;
      booking.pendingExpiresAt = null;
      booking.approvedAt = now;

      reservation.status = RESERVATION_STATUS.CONFIRMED;
      reservation.expiresAt = null;
      reservation.releasedAt = null;

      assertBookingReservationConsistency(booking, reservation);

      await booking.validate();

      await reservation.validate();

      const bookingResult = await BookingModel.updateOne(
        {
          _id: booking._id,
          status: currentStatus,

          pendingExpiresAt: {
            $gt: now,
          },
        },
        {
          $set: {
            status: targetStatus,
            pendingExpiresAt: null,
            approvedAt: now,
          },

          $inc: {
            __v: 1,
          },
        },
        {
          session,
          runValidators: true,
        },
      ).exec();

      if (bookingResult.matchedCount !== 1) {
        throw new ConflictError('Booking status changed during approval');
      }

      const reservationResult = await ReservationModel.updateOne(
        {
          _id: reservation._id,
          status: RESERVATION_STATUS.HELD,

          expiresAt: {
            $gt: now,
          },
        },
        {
          $set: {
            status: RESERVATION_STATUS.CONFIRMED,
            expiresAt: null,
            releasedAt: null,
          },

          $inc: {
            __v: 1,
          },
        },
        {
          session,
          runValidators: true,
        },
      ).exec();

      if (reservationResult.matchedCount !== 1) {
        throw new ConflictError('Reservation status changed during approval');
      }

      const updatedBooking = await BookingModel.findById(booking._id).session(session).exec();

      if (!updatedBooking) {
        throw new ServiceUnavailableError('Approved booking could not be retrieved');
      }

      return toBooking(updatedBooking);
    },
  );
}
type RemainingBookingAction = Exclude<BookingAction, typeof BOOKING_ACTION.APPROVE>;

async function persistBookingTransition(
  context: BookingTransactionContext,
  action: RemainingBookingAction,
  reason?: string,
): Promise<Booking> {
  const { booking, reservation, session, now } = context;

  const currentStatus = booking.status;

  const currentReservationStatus = reservation.status;

  const targetStatus = resolveBookingTransition(currentStatus, action);

  const nowMs = now.getTime();

  if (currentStatus === BOOKING_STATUS.PENDING && action !== BOOKING_ACTION.EXPIRE) {
    if (!booking.pendingExpiresAt || booking.pendingExpiresAt.getTime() <= nowMs) {
      throw new ConflictError('Booking hold has expired');
    }
  }

  switch (action) {
    case BOOKING_ACTION.REJECT: {
      booking.rejectedAt = now;

      booking.rejectionReason = bookingLifecycleReasonSchema.parse(reason);

      break;
    }

    case BOOKING_ACTION.CANCEL: {
      if (booking.startAt.getTime() <= nowMs) {
        throw new ConflictError('Booking cannot be cancelled after its start time');
      }

      booking.cancelledAt = now;

      booking.cancellationReason = bookingLifecycleReasonSchema.parse(reason);

      break;
    }

    case BOOKING_ACTION.EXPIRE: {
      if (!booking.pendingExpiresAt || booking.pendingExpiresAt.getTime() > nowMs) {
        throw new ConflictError('Booking hold has not expired');
      }

      booking.expiredAt = now;

      break;
    }

    case BOOKING_ACTION.START: {
      if (nowMs < booking.startAt.getTime()) {
        throw new ConflictError('Booking start time has not arrived');
      }

      if (nowMs >= booking.endAt.getTime()) {
        throw new ConflictError('Booking session has already ended');
      }
      await assertResourceNotOccupied(context.resourceId, session);
      booking.startedAt = now;

      break;
    }

    case BOOKING_ACTION.COMPLETE: {
      if (!booking.startedAt || booking.startedAt.getTime() > nowMs) {
        throw new ConflictError('Booking has no valid session start time');
      }

      booking.completedAt = now;

      break;
    }

    case BOOKING_ACTION.NO_SHOW: {
      if (nowMs < booking.endAt.getTime()) {
        throw new ConflictError('Booking cannot be marked as no-show before its scheduled end');
      }

      booking.noShowAt = now;

      booking.noShowReason =
        reason === undefined ? null : bookingLifecycleReasonSchema.parse(reason);

      break;
    }
  }

  booking.status = targetStatus;

  booking.pendingExpiresAt = null;

  reservation.expiresAt = null;

  if (targetStatus === BOOKING_STATUS.ONGOING) {
    reservation.status = RESERVATION_STATUS.CONFIRMED;

    reservation.releasedAt = null;
  } else {
    reservation.status = RESERVATION_STATUS.RELEASED;

    reservation.releasedAt = now;
  }

  assertBookingReservationConsistency(booking, reservation);

  await booking.validate();

  await reservation.validate();

  const bookingResult = await BookingModel.updateOne(
    {
      _id: booking._id,
      status: currentStatus,
    },
    {
      $set: {
        status: booking.status,

        pendingExpiresAt: booking.pendingExpiresAt,

        approvedAt: booking.approvedAt,

        rejectedAt: booking.rejectedAt,

        cancelledAt: booking.cancelledAt,

        expiredAt: booking.expiredAt,

        startedAt: booking.startedAt,

        completedAt: booking.completedAt,

        noShowAt: booking.noShowAt,

        rejectionReason: booking.rejectionReason,

        cancellationReason: booking.cancellationReason,

        noShowReason: booking.noShowReason,
      },

      $inc: {
        __v: 1,
      },
    },
    {
      session,
      runValidators: true,
    },
  ).exec();

  if (bookingResult.matchedCount !== 1) {
    throw new ConflictError('Booking status changed during lifecycle operation');
  }

  const reservationResult = await ReservationModel.updateOne(
    {
      _id: reservation._id,
      status: currentReservationStatus,
    },
    {
      $set: {
        status: reservation.status,

        expiresAt: reservation.expiresAt,

        releasedAt: reservation.releasedAt,
      },

      $inc: {
        __v: 1,
      },
    },
    {
      session,
      runValidators: true,
    },
  ).exec();

  if (reservationResult.matchedCount !== 1) {
    throw new ConflictError('Reservation changed during lifecycle operation');
  }

  const updatedBooking = await BookingModel.findById(booking._id).session(session).exec();

  if (!updatedBooking) {
    throw new ServiceUnavailableError('Updated booking could not be retrieved');
  }

  return toBooking(updatedBooking);
}
export async function rejectBooking(bookingId: string, reason: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.REJECT, reason),
  );
}

export async function cancelBooking(bookingId: string, reason: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.CANCEL, reason),
  );
}
export async function expireBooking(bookingId: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.EXPIRE),
  );
}
export async function startBooking(bookingId: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.START),
  );
}

export async function completeBooking(bookingId: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.COMPLETE),
  );
}

export async function markBookingNoShow(bookingId: string, reason?: string): Promise<Booking> {
  return withBookingTransaction(bookingId, (context) =>
    persistBookingTransition(context, BOOKING_ACTION.NO_SHOW, reason),
  );
}
