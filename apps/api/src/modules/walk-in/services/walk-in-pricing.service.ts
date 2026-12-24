import { CURRENCY, RESOURCE_LIMITS, WALK_IN_LIMITS } from '@goodshotclub/shared';

import type { BookingPricing } from '@goodshotclub/shared';

import { BadRequestError } from '../../../errors/http.errors.js';

export interface WalkInBillingResult {
  actualDurationMinutes: number;

  billableDurationMinutes: number;

  pricing: BookingPricing;
}

export function calculateWalkInBilling(
  startAt: Date,
  completedAt: Date,
  hourlyRatePaise: number,
): WalkInBillingResult {
  const elapsedMs = completedAt.getTime() - startAt.getTime();

  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    throw new BadRequestError('Invalid walk-in session interval');
  }

  if (
    !Number.isSafeInteger(hourlyRatePaise) ||
    hourlyRatePaise < 1 ||
    hourlyRatePaise > RESOURCE_LIMITS.MAX_HOURLY_RATE_PAISE
  ) {
    throw new BadRequestError('Invalid walk-in hourly rate');
  }

  const actualDurationMinutes = Math.max(1, Math.ceil(elapsedMs / 60000));

  const billingInterval = WALK_IN_LIMITS.BILLING_INTERVAL_MINUTES;

  const billableDurationMinutes =
    Math.ceil(actualDurationMinutes / billingInterval) * billingInterval;

  const subtotalPaise = hourlyRatePaise * (billableDurationMinutes / 60);

  if (!Number.isSafeInteger(subtotalPaise)) {
    throw new BadRequestError('Invalid calculated walk-in price');
  }

  return {
    actualDurationMinutes,

    billableDurationMinutes,

    pricing: {
      hourlyRatePaise,

      subtotalPaise,

      discountPaise: 0,

      totalPaise: subtotalPaise,

      currency: CURRENCY.INR,
    },
  };
}
