import type { WalkInStatus } from '../constants/walk-in.constants.js';

import type { PaymentStatus } from '../constants/booking.constants.js';

import type { BookingCustomer, BookingResourceSnapshot, BookingPricing } from './booking.types.js';

export interface WalkIn {
  id: string;
  reference: string;

  resource: BookingResourceSnapshot;

  customer: BookingCustomer | null;

  status: WalkInStatus;

  paymentStatus: PaymentStatus;

  startAt: string;

  plannedEndAt: string;

  completedAt: string | null;

  plannedDurationMinutes: number;

  actualDurationMinutes: number | null;

  billableDurationMinutes: number | null;

  pricing: BookingPricing;

  notes: string;

  createdAt: string;

  updatedAt: string;
}
