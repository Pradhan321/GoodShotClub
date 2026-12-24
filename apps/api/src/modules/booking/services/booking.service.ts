import {
  BOOKING_SOURCE,
  BOOKING_STATUS,
  PAYMENT_STATUS,
  RESERVATION_SOURCE,
  RESERVATION_STATUS,
} from '@goodshotclub/shared';

import type { Booking, BookingSource } from '@goodshotclub/shared';

import type { CreateBookingInput } from '@goodshotclub/validation';

import { startSession, Types } from 'mongoose';

import { ResourceModel } from '../../resource/models/resource.model.js';

import { ClubSettingsModel } from '../../club/models/club-settings.model.js';

import { toResource } from '../../resource/utils/resource.mapper.js';

import { toClubSettings } from '../../club/utils/club-settings.mapper.js';

import { CLUB_SETTINGS_KEY } from '../../../constants/club.constants.js';

import {
  ConflictError,
  NotFoundError,
  ServiceUnavailableError,
} from '../../../errors/http.errors.js';

import { isDuplicateKeyError } from '../../../utils/database-error.js';

import { BookingModel } from '../models/booking.model.js';

import { ReservationModel } from '../models/reservation.model.js';

import { validateBookingPolicy } from './booking-policy.service.js';

import { calculateBookingPricing } from './booking-pricing.service.js';

import { acquireResourceLock, ensureResourceLock } from './resource-lock.service.js';

import { buildBlockingReservationFilter } from '../utils/reservation-filter.js';

import { generateBookingReference } from '../utils/booking-reference.js';

import { toBooking } from '../utils/booking.mapper.js';

export async function createBooking(
  input: CreateBookingInput,
  source: BookingSource,
): Promise<Booking> {
  const resourceExists = await ResourceModel.exists({
    _id: input.resourceId,
  });

  if (!resourceExists) {
    throw new NotFoundError('Resource not found');
  }

  await ensureResourceLock(input.resourceId);

  const bookingId = new Types.ObjectId();

  const reference = generateBookingReference();

  const session = await startSession();

  try {
    const booking = await session.withTransaction(
      async () => {
        await acquireResourceLock(input.resourceId, session);

        const resourceDocument = await ResourceModel.findById(input.resourceId)
          .session(session)
          .exec();

        if (!resourceDocument) {
          throw new NotFoundError('Resource not found');
        }

        const settingsDocument = await ClubSettingsModel.findOne({
          key: CLUB_SETTINGS_KEY,
        })
          .session(session)
          .exec();

        if (!settingsDocument) {
          throw new ServiceUnavailableError('Club configuration has not been initialized');
        }

        const resource = toResource(resourceDocument);

        const settings = toClubSettings(settingsDocument);

        const now = new Date();

        const interval = validateBookingPolicy(input, resource, settings, source, now);

        const conflict = await ReservationModel.exists(
          buildBlockingReservationFilter(resource.id, interval.startAt, interval.endAt, now),
        )
          .session(session)
          .exec();

        if (conflict) {
          throw new ConflictError('The requested booking slot is no longer available');
        }

        const pricing = calculateBookingPricing(interval.hourlyRatePaise, interval.durationMinutes);

        const isOnline = source === BOOKING_SOURCE.ONLINE;

        const bookingDocument = new BookingModel({
          _id: bookingId,

          reference,

          resource: {
            resourceId: resourceDocument._id,

            name: resource.name,
            code: resource.code,
            type: resource.type,
          },

          customer: input.customer,

          source,

          status: isOnline ? BOOKING_STATUS.PENDING : BOOKING_STATUS.CONFIRMED,

          paymentStatus: PAYMENT_STATUS.UNPAID,

          startAt: interval.startAt,
          endAt: interval.endAt,

          durationMinutes: interval.durationMinutes,

          pricing,

          notes: input.notes,

          pendingExpiresAt: interval.pendingExpiresAt,
        });

        await bookingDocument.save({
          session,
        });

        const reservationDocument = new ReservationModel({
          resourceId: resourceDocument._id,

          source: RESERVATION_SOURCE.BOOKING,

          sourceId: bookingId,

          status: isOnline ? RESERVATION_STATUS.HELD : RESERVATION_STATUS.CONFIRMED,

          startAt: interval.startAt,
          endAt: interval.endAt,

          expiresAt: interval.pendingExpiresAt,
        });

        await reservationDocument.save({
          session,
        });

        return toBooking(bookingDocument);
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

    if (!booking) {
      throw new ServiceUnavailableError('Booking transaction did not complete');
    }

    return booking;
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError('Booking identifier conflict. Please try again.');
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
