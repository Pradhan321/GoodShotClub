import { BOOKING_LIMITS, CURRENCY, RESOURCE_LIMITS } from '@goodshotclub/shared';

import type { BookingPricing } from '@goodshotclub/shared';

import { BadRequestError } from '../../../errors/http.errors.js';

export function calculateBookingPricing(
  hourlyRatePaise: number,
  durationMinutes: number,
  discountPaise = 0,
): BookingPricing {
  if (
    !Number.isSafeInteger(hourlyRatePaise) ||
    hourlyRatePaise <= 0 ||
    hourlyRatePaise > RESOURCE_LIMITS.MAX_HOURLY_RATE_PAISE
  ) {
    throw new BadRequestError('Invalid hourly booking rate');
  }

  if (
    !Number.isSafeInteger(durationMinutes) ||
    durationMinutes < 60 ||
    durationMinutes > BOOKING_LIMITS.MAX_DURATION_MINUTES ||
    durationMinutes % 60 !== 0
  ) {
    throw new BadRequestError('Invalid booking duration');
  }

  if (!Number.isSafeInteger(discountPaise) || discountPaise < 0) {
    throw new BadRequestError('Invalid booking discount');
  }

  const hours = durationMinutes / 60;

  const subtotalPaise = hourlyRatePaise * hours;

  if (!Number.isSafeInteger(subtotalPaise)) {
    throw new BadRequestError('Booking subtotal exceeds supported limits');
  }

  if (discountPaise > subtotalPaise) {
    throw new BadRequestError('Discount cannot exceed booking subtotal');
  }

  return {
    hourlyRatePaise,
    subtotalPaise,
    discountPaise,
    totalPaise: subtotalPaise - discountPaise,
    currency: CURRENCY.INR,
  };
}
