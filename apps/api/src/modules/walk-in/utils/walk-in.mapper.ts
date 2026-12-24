import type { WalkIn } from '@goodshotclub/shared';

import type { WalkInDocument } from '../models/walk-in.model.js';

export function toWalkIn(document: WalkInDocument): WalkIn {
  return {
    id: document._id.toString(),

    reference: document.reference,

    resource: {
      resourceId: document.resource.resourceId.toString(),

      name: document.resource.name,

      code: document.resource.code,

      type: document.resource.type,
    },

    customer: document.customer
      ? {
          name: document.customer.name,

          phone: document.customer.phone,

          ...(document.customer.email ? { email: document.customer.email } : {}),
        }
      : null,

    status: document.status,

    paymentStatus: document.paymentStatus,

    startAt: document.startAt.toISOString(),

    plannedEndAt: document.plannedEndAt.toISOString(),

    completedAt: document.completedAt?.toISOString() ?? null,

    plannedDurationMinutes: document.plannedDurationMinutes,

    actualDurationMinutes: document.actualDurationMinutes ?? null,

    billableDurationMinutes: document.billableDurationMinutes ?? null,

    pricing: {
      hourlyRatePaise: document.pricing.hourlyRatePaise,

      subtotalPaise: document.pricing.subtotalPaise,

      discountPaise: document.pricing.discountPaise,

      totalPaise: document.pricing.totalPaise,

      currency: document.pricing.currency,
    },

    notes: document.notes ?? '',

    createdAt: document.createdAt.toISOString(),

    updatedAt: document.updatedAt.toISOString(),
  };
}
