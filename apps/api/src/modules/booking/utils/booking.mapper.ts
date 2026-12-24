import type { Booking, PublicBookingReceipt } from '@goodshotclub/shared';

import type { BookingDocument } from '../models/booking.model.js';

export function toBooking(document: BookingDocument): Booking {
  return {
    id: document._id.toString(),

    reference: document.reference,

    resource: {
      resourceId: document.resource.resourceId.toString(),

      name: document.resource.name,
      code: document.resource.code,
      type: document.resource.type,
    },

    customer: {
      name: document.customer.name,
      phone: document.customer.phone,

      ...(document.customer.email ? { email: document.customer.email } : {}),
    },

    source: document.source,
    status: document.status,
    paymentStatus: document.paymentStatus,

    startAt: document.startAt.toISOString(),
    endAt: document.endAt.toISOString(),

    durationMinutes: document.durationMinutes,

    pricing: {
      hourlyRatePaise: document.pricing.hourlyRatePaise,

      subtotalPaise: document.pricing.subtotalPaise,

      discountPaise: document.pricing.discountPaise,

      totalPaise: document.pricing.totalPaise,

      currency: document.pricing.currency,
    },

    notes: document.notes ?? '',

    pendingExpiresAt: document.pendingExpiresAt?.toISOString() ?? null,
    approvedAt: document.approvedAt?.toISOString() ?? null,

    rejectedAt: document.rejectedAt?.toISOString() ?? null,

    cancelledAt: document.cancelledAt?.toISOString() ?? null,

    expiredAt: document.expiredAt?.toISOString() ?? null,

    startedAt: document.startedAt?.toISOString() ?? null,

    completedAt: document.completedAt?.toISOString() ?? null,

    noShowAt: document.noShowAt?.toISOString() ?? null,

    rejectionReason: document.rejectionReason ?? null,

    cancellationReason: document.cancellationReason ?? null,

    noShowReason: document.noShowReason ?? null,

    createdAt: document.createdAt.toISOString(),

    updatedAt: document.updatedAt.toISOString(),
  };
}

export function toPublicBookingReceipt(booking: Booking): PublicBookingReceipt {
  return {
    reference: booking.reference,
    resource: booking.resource,

    status: booking.status,
    paymentStatus: booking.paymentStatus,

    startAt: booking.startAt,
    endAt: booking.endAt,

    durationMinutes: booking.durationMinutes,

    pricing: booking.pricing,

    pendingExpiresAt: booking.pendingExpiresAt,

    createdAt: booking.createdAt,
  };
}
