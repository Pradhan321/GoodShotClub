import { BOOKING_SOURCE, RESOURCE_STATUS } from '@goodshotclub/shared';

import type { BookingSource, ClubSettings, OperatingDay, Resource } from '@goodshotclub/shared';

import type { CreateBookingInput } from '@goodshotclub/validation';

import { BadRequestError, ConflictError } from '../../../errors/http.errors.js';

import {
  addCalendarDays,
  addMinutes,
  clubDateTimeToUtc,
  getBookingInterval,
  getClubDayOfWeek,
  getClubLocalDate,
} from '../utils/booking-time.js';

export interface ValidatedBookingInterval {
  startAt: Date;
  endAt: Date;
  durationMinutes: number;
  hourlyRatePaise: number;
  pendingExpiresAt: Date | null;
}

export function validateResourceBookability(
  resource: Resource,
  settings: ClubSettings,
  source: BookingSource,
): number {
  if (resource.status !== RESOURCE_STATUS.ACTIVE) {
    throw new ConflictError('Resource is not currently available for booking');
  }

  const hourlyRatePaise = resource.pricing.hourlyRatePaise;

  if (hourlyRatePaise === null || !Number.isSafeInteger(hourlyRatePaise) || hourlyRatePaise <= 0) {
    throw new ConflictError('Resource pricing has not been configured');
  }

  if (source === BOOKING_SOURCE.ONLINE) {
    if (!settings.bookingPolicy.onlineBookingEnabled) {
      throw new ConflictError('Online bookings are currently disabled');
    }

    if (!resource.bookingOptions.onlineBookingEnabled) {
      throw new ConflictError('Online booking is disabled for this resource');
    }
  } else if (source === BOOKING_SOURCE.OFFLINE) {
    if (!settings.bookingPolicy.offlineBookingEnabled) {
      throw new ConflictError('Offline bookings are currently disabled');
    }

    if (!resource.bookingOptions.offlineBookingEnabled) {
      throw new ConflictError('Offline booking is disabled for this resource');
    }
  } else {
    throw new BadRequestError('Invalid booking source');
  }

  return hourlyRatePaise;
}

export function validateBookingDate(
  date: string,
  settings: ClubSettings,
  now: Date = new Date(),
): void {
  const today = getClubLocalDate(now);

  const lastAllowedDate = addCalendarDays(today, settings.bookingPolicy.advanceBookingDays);

  if (date < today) {
    throw new BadRequestError('Bookings cannot be created for past dates');
  }

  if (date > lastAllowedDate) {
    throw new BadRequestError('Booking date exceeds the advance booking window');
  }
}

export function getOperatingDay(date: string, settings: ClubSettings): OperatingDay {
  const day = getClubDayOfWeek(date);

  const operatingDay = settings.operatingHours.find((item) => item.day === day);

  if (!operatingDay) {
    throw new ConflictError('Club operating hours are not configured');
  }

  return operatingDay;
}

export function validateBookingPolicy(
  input: CreateBookingInput,
  resource: Resource,
  settings: ClubSettings,
  source: BookingSource,
  now: Date = new Date(),
): ValidatedBookingInterval {
  if (input.resourceId.toLowerCase() !== resource.id.toLowerCase()) {
    throw new BadRequestError('Booking resource does not match selected resource');
  }

  const hourlyRatePaise = validateResourceBookability(resource, settings, source);

  validateBookingDate(input.date, settings, now);

  const operatingDay = getOperatingDay(input.date, settings);

  if (!operatingDay.isOpen) {
    throw new ConflictError('Club is closed on the selected day');
  }

  const { startAt, endAt } = getBookingInterval(input.date, input.startTime, input.durationMinutes);

  if (startAt.getTime() <= now.getTime()) {
    throw new BadRequestError('Booking start time must be in the future');
  }

  const openingAt = clubDateTimeToUtc(input.date, operatingDay.openingTime);

  const closingAt = clubDateTimeToUtc(input.date, operatingDay.closingTime);

  if (startAt.getTime() < openingAt.getTime() || endAt.getTime() > closingAt.getTime()) {
    throw new BadRequestError('Booking must be within club operating hours');
  }

  const policy = settings.bookingPolicy;

  if (input.durationMinutes < policy.minBookingDurationMinutes) {
    throw new BadRequestError('Booking duration is below the minimum allowed');
  }

  if (input.durationMinutes % policy.slotIntervalMinutes !== 0) {
    throw new BadRequestError('Booking duration must align with slot intervals');
  }

  const minutesFromOpening = (startAt.getTime() - openingAt.getTime()) / 60_000;

  if (minutesFromOpening % policy.slotIntervalMinutes !== 0) {
    throw new BadRequestError('Booking start must align with slot intervals');
  }

  let pendingExpiresAt: Date | null = null;

  if (source === BOOKING_SOURCE.ONLINE) {
    const configuredExpiration = addMinutes(now, policy.pendingBookingExpirationMinutes);

    pendingExpiresAt = new Date(Math.min(configuredExpiration.getTime(), startAt.getTime()));
  }

  return {
    startAt,
    endAt,
    durationMinutes: input.durationMinutes,
    hourlyRatePaise,
    pendingExpiresAt,
  };
}
