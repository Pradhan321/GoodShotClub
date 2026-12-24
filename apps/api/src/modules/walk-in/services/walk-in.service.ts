import {
  BOOKING_SOURCE,
  PAYMENT_STATUS,
  RESERVATION_SOURCE,
  RESERVATION_STATUS,
  WALK_IN_STATUS,
} from '@goodshotclub/shared';

import type { WalkIn } from '@goodshotclub/shared';

import type { CreateWalkInInput } from '@goodshotclub/validation';

import { startSession, Types } from 'mongoose';

import {
  ConflictError,
  NotFoundError,
  ServiceUnavailableError,
} from '../../../errors/http.errors.js';

import { CLUB_SETTINGS_KEY } from '../../../constants/club.constants.js';

import { ResourceModel } from '../../resource/models/resource.model.js';

import { ClubSettingsModel } from '../../club/models/club-settings.model.js';

import { toResource } from '../../resource/utils/resource.mapper.js';

import { toClubSettings } from '../../club/utils/club-settings.mapper.js';

import { ReservationModel } from '../../booking/models/reservation.model.js';

import {
  acquireResourceLock,
  ensureResourceLock,
} from '../../booking/services/resource-lock.service.js';

import { assertResourceNotOccupied } from '../../booking/services/resource-occupancy.service.js';

import {
  getOperatingDay,
  validateResourceBookability,
} from '../../booking/services/booking-policy.service.js';

import { calculateBookingPricing } from '../../booking/services/booking-pricing.service.js';

import {
  addMinutes,
  clubDateTimeToUtc,
  getClubLocalDate,
} from '../../booking/utils/booking-time.js';

import { buildBlockingReservationFilter } from '../../booking/utils/reservation-filter.js';

import { isDuplicateKeyError } from '../../../utils/database-error.js';

import { WalkInModel } from '../models/walk-in.model.js';

import { toWalkIn } from '../utils/walk-in.mapper.js';

import { generateWalkInReference } from '../utils/walk-in-reference.js';

import { calculateWalkInBilling } from './walk-in-pricing.service.js';

export async function createWalkIn(input: CreateWalkInInput): Promise<WalkIn> {
  const resourceExists = await ResourceModel.exists({
    _id: input.resourceId,
  });

  if (!resourceExists) {
    throw new NotFoundError('Resource not found');
  }

  await ensureResourceLock(input.resourceId);

  const walkInId = new Types.ObjectId();

  const reference = generateWalkInReference();

  const session = await startSession();

  try {
    const result = await session.withTransaction(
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

        const hourlyRatePaise = validateResourceBookability(
          resource,
          settings,
          BOOKING_SOURCE.OFFLINE,
        );

        await assertResourceNotOccupied(resource.id, session);

        const now = new Date();

        const date = getClubLocalDate(now);

        const operatingDay = getOperatingDay(date, settings);

        if (!operatingDay.isOpen) {
          throw new ConflictError('Club is closed today');
        }

        const openingAt = clubDateTimeToUtc(date, operatingDay.openingTime);

        const closingAt = clubDateTimeToUtc(date, operatingDay.closingTime);

        const plannedEndAt = addMinutes(now, input.plannedDurationMinutes);

        if (
          now.getTime() < openingAt.getTime() ||
          now.getTime() >= closingAt.getTime() ||
          plannedEndAt.getTime() > closingAt.getTime()
        ) {
          throw new ConflictError('Walk-in session is outside club operating hours');
        }

        const conflict = await ReservationModel.exists(
          buildBlockingReservationFilter(resource.id, now, plannedEndAt, now),
        )
          .session(session)
          .exec();

        if (conflict) {
          throw new ConflictError('Resource is unavailable for the requested duration');
        }

        const pricing = calculateBookingPricing(hourlyRatePaise, input.plannedDurationMinutes);

        const walkIn = new WalkInModel({
          _id: walkInId,

          reference,

          resource: {
            resourceId: resourceDocument._id,

            name: resource.name,

            code: resource.code,

            type: resource.type,
          },

          customer: input.customer ?? null,

          status: WALK_IN_STATUS.ONGOING,

          paymentStatus: PAYMENT_STATUS.UNPAID,

          startAt: now,

          plannedEndAt,

          plannedDurationMinutes: input.plannedDurationMinutes,

          pricing,

          notes: input.notes,
        });

        await walkIn.save({ session });

        const reservation = new ReservationModel({
          resourceId: resourceDocument._id,

          source: RESERVATION_SOURCE.WALK_IN,

          sourceId: walkInId,

          status: RESERVATION_STATUS.CONFIRMED,

          startAt: now,

          endAt: plannedEndAt,

          expiresAt: null,

          releasedAt: null,
        });

        await reservation.save({ session });

        return toWalkIn(walkIn);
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

    if (!result) {
      throw new ServiceUnavailableError('Walk-in transaction did not complete');
    }

    return result;
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError('Walk-in conflict. Please try again.');
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
export async function completeWalkIn(walkInId: string): Promise<WalkIn> {
  const existingWalkIn = await WalkInModel.findById(walkInId).exec();

  if (!existingWalkIn) {
    throw new NotFoundError('Walk-in session not found');
  }

  const resourceId = existingWalkIn.resource.resourceId.toString();

  const session = await startSession();

  try {
    const result = await session.withTransaction(
      async () => {
        await acquireResourceLock(resourceId, session);

        const walkIn = await WalkInModel.findById(walkInId).session(session).exec();

        if (!walkIn) {
          throw new NotFoundError('Walk-in session not found');
        }

        if (walkIn.resource.resourceId.toString() !== resourceId) {
          throw new ServiceUnavailableError('Walk-in resource changed unexpectedly');
        }

        if (walkIn.status !== WALK_IN_STATUS.ONGOING) {
          throw new ConflictError('Walk-in session is not ongoing');
        }

        const reservation = await ReservationModel.findOne({
          resourceId,

          source: RESERVATION_SOURCE.WALK_IN,

          sourceId: walkIn._id,
        })
          .session(session)
          .exec();

        if (!reservation) {
          throw new ServiceUnavailableError('Walk-in reservation is missing');
        }

        if (
          reservation.status !== RESERVATION_STATUS.CONFIRMED ||
          reservation.startAt.getTime() !== walkIn.startAt.getTime() ||
          reservation.endAt.getTime() !== walkIn.plannedEndAt.getTime() ||
          reservation.expiresAt ||
          reservation.releasedAt
        ) {
          throw new ServiceUnavailableError('Walk-in reservation is inconsistent');
        }

        const now = new Date();

        const billing = calculateWalkInBilling(walkIn.startAt, now, walkIn.pricing.hourlyRatePaise);

        walkIn.status = WALK_IN_STATUS.COMPLETED;

        walkIn.completedAt = now;

        walkIn.actualDurationMinutes = billing.actualDurationMinutes;

        walkIn.billableDurationMinutes = billing.billableDurationMinutes;

        walkIn.pricing.subtotalPaise = billing.pricing.subtotalPaise;

        walkIn.pricing.discountPaise = billing.pricing.discountPaise;

        walkIn.pricing.totalPaise = billing.pricing.totalPaise;

        reservation.status = RESERVATION_STATUS.RELEASED;

        reservation.expiresAt = null;

        reservation.releasedAt = now;

        await walkIn.validate();

        await reservation.validate();

        const walkInResult = await WalkInModel.updateOne(
          {
            _id: walkIn._id,

            status: WALK_IN_STATUS.ONGOING,
          },
          {
            $set: {
              status: walkIn.status,

              completedAt: walkIn.completedAt,

              actualDurationMinutes: walkIn.actualDurationMinutes,

              billableDurationMinutes: walkIn.billableDurationMinutes,

              'pricing.subtotalPaise': billing.pricing.subtotalPaise,

              'pricing.discountPaise': billing.pricing.discountPaise,

              'pricing.totalPaise': billing.pricing.totalPaise,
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

        if (walkInResult.matchedCount !== 1) {
          throw new ConflictError('Walk-in status changed during completion');
        }

        const reservationResult = await ReservationModel.updateOne(
          {
            _id: reservation._id,

            status: RESERVATION_STATUS.CONFIRMED,
          },
          {
            $set: {
              status: RESERVATION_STATUS.RELEASED,

              expiresAt: null,

              releasedAt: now,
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
          throw new ConflictError('Walk-in reservation changed during completion');
        }

        const updatedWalkIn = await WalkInModel.findById(walkIn._id).session(session).exec();

        if (!updatedWalkIn) {
          throw new ServiceUnavailableError('Completed walk-in could not be retrieved');
        }

        return toWalkIn(updatedWalkIn);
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

    if (!result) {
      throw new ServiceUnavailableError('Walk-in completion did not finish');
    }

    return result;
  } finally {
    await session.endSession();
  }
}
