import { BOOKING_SOURCE } from '@goodshotclub/shared';

import type {
  AvailabilitySlot,
  BookingSource,
  ClubSettings,
  Resource,
  ResourceAvailability,
} from '@goodshotclub/shared';

import type { AvailabilityQuery } from '@goodshotclub/validation';

import { getResourceById } from '../../resource/services/resource.service.js';

import { getClubSettings } from '../../club/services/club-settings.service.js';

import { ReservationModel } from '../models/reservation.model.js';

import {
  getOperatingDay,
  validateBookingDate,
  validateResourceBookability,
} from './booking-policy.service.js';

import {
  addMinutes,
  clubDateTimeToUtc,
  getClubLocalTime,
  intervalsOverlap,
} from '../utils/booking-time.js';

import { buildBlockingReservationFilter } from '../utils/reservation-filter.js';

interface BlockingInterval {
  startAt: Date;
  endAt: Date;
}

export function calculateAvailabilitySlots(
  date: string,
  settings: ClubSettings,
  reservations: readonly BlockingInterval[],
  now: Date = new Date(),
): AvailabilitySlot[] {
  const operatingDay = getOperatingDay(date, settings);

  if (!operatingDay.isOpen) {
    return [];
  }

  const openingAt = clubDateTimeToUtc(date, operatingDay.openingTime);

  const closingAt = clubDateTimeToUtc(date, operatingDay.closingTime);

  const interval = settings.bookingPolicy.slotIntervalMinutes;

  if (!Number.isSafeInteger(interval) || interval <= 0) {
    throw new Error('Invalid booking slot interval');
  }

  const slots: AvailabilitySlot[] = [];

  let startAt = openingAt;

  while (startAt.getTime() < closingAt.getTime()) {
    const endAt = addMinutes(startAt, interval);

    if (endAt.getTime() > closingAt.getTime()) {
      break;
    }

    const hasConflict = reservations.some((reservation) =>
      intervalsOverlap(startAt, endAt, reservation.startAt, reservation.endAt),
    );

    slots.push({
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),

      localStartTime: getClubLocalTime(startAt),
      localEndTime: getClubLocalTime(endAt),

      available: startAt.getTime() > now.getTime() && !hasConflict,
    });

    startAt = endAt;
  }

  return slots;
}

export async function getResourceAvailability(
  query: AvailabilityQuery,
  source: BookingSource = BOOKING_SOURCE.ONLINE,
): Promise<ResourceAvailability> {
  const now = new Date();

  const [resource, settings]: [Resource, ClubSettings] = await Promise.all([
    getResourceById(query.resourceId),
    getClubSettings(),
  ]);

  validateResourceBookability(resource, settings, source);

  validateBookingDate(query.date, settings, now);

  const operatingDay = getOperatingDay(query.date, settings);

  if (!operatingDay.isOpen) {
    return {
      resourceId: resource.id,
      date: query.date,
      timezone: settings.timezone,
      slots: [],
    };
  }

  const openingAt = clubDateTimeToUtc(query.date, operatingDay.openingTime);

  const closingAt = clubDateTimeToUtc(query.date, operatingDay.closingTime);

  const reservations = await ReservationModel.find(
    buildBlockingReservationFilter(resource.id, openingAt, closingAt, now),
  )
    .select({
      startAt: 1,
      endAt: 1,
      _id: 0,
    })
    .lean()
    .exec();

  return {
    resourceId: resource.id,
    date: query.date,
    timezone: settings.timezone,

    slots: calculateAvailabilitySlots(query.date, settings, reservations, now),
  };
}
