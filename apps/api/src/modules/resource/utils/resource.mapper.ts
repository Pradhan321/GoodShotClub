import type { PublicResource, Resource } from '@goodshotclub/shared';

import type { ResourceDocument } from '../models/resource.model.js';

export function toResource(resource: ResourceDocument): Resource {
  return {
    id: resource._id.toString(),
    name: resource.name,
    code: resource.code,
    type: resource.type,
    description: resource.description ?? '',
    status: resource.status,

    pricing: {
      hourlyRatePaise: resource.pricing.hourlyRatePaise ?? null,
      currency: resource.pricing.currency,
    },

    bookingOptions: {
      onlineBookingEnabled: resource.bookingOptions.onlineBookingEnabled,
      offlineBookingEnabled: resource.bookingOptions.offlineBookingEnabled,
    },

    displayOrder: resource.displayOrder,

    archivedAt: resource.archivedAt?.toISOString() ?? null,

    createdAt: resource.createdAt.toISOString(),
    updatedAt: resource.updatedAt.toISOString(),
  };
}

export function toPublicResource(resource: ResourceDocument): PublicResource {
  return {
    id: resource._id.toString(),
    name: resource.name,
    code: resource.code,
    type: resource.type,
    description: resource.description ?? '',

    pricing: {
      hourlyRatePaise: resource.pricing.hourlyRatePaise ?? null,
      currency: resource.pricing.currency,
    },

    onlineBookingEnabled: resource.bookingOptions.onlineBookingEnabled,

    displayOrder: resource.displayOrder,
  };
}
