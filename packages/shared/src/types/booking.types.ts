import type {
  BookingSource,
  BookingStatus,
  PaymentStatus,
} from '../constants/booking.constants.js';

import type { Currency, ResourceType } from '../constants/resource.constants.js';

export interface BookingCustomer {
  name: string;
  phone: string;
  email?: string;
}

export interface BookingResourceSnapshot {
  resourceId: string;
  name: string;
  code: string;
  type: ResourceType;
}

export interface BookingPricing {
  hourlyRatePaise: number;
  subtotalPaise: number;
  discountPaise: number;
  totalPaise: number;
  currency: Currency;
}

export interface Booking {
  id: string;
  reference: string;
  resource: BookingResourceSnapshot;
  customer: BookingCustomer;
  source: BookingSource;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  pricing: BookingPricing;
  notes: string;
  pendingExpiresAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
  expiredAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  noShowAt: string | null;

  rejectionReason: string | null;
  cancellationReason: string | null;
  noShowReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicBookingReceipt {
  reference: string;
  resource: BookingResourceSnapshot;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  pricing: BookingPricing;
  pendingExpiresAt: string | null;
  createdAt: string;
}

export interface AvailabilitySlot {
  startAt: string;
  endAt: string;
  localStartTime: string;
  localEndTime: string;
  available: boolean;
}

export interface ResourceAvailability {
  resourceId: string;
  date: string;
  timezone: string;
  slots: AvailabilitySlot[];
}
