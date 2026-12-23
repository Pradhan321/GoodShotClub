import { RESOURCE_STATUS } from '@goodshotclub/shared';
import type { PaginationMeta } from '../../../types/api-response.types.js';
import type { PublicResource, Resource } from '@goodshotclub/shared';
import { createPaginationMeta, getPagination } from '../../../utils/pagination.js';
import type {
  CreateResourceInput,
  ResourceListQuery,
  UpdateResourceInput,
} from '@goodshotclub/validation';

import { BadRequestError, ConflictError, NotFoundError } from '../../../errors/http.errors.js';

import { isDuplicateKeyError, rethrowConcurrentUpdate } from '../../../utils/database-error.js';

import { ResourceModel } from '../models/resource.model.js';

import type { ResourceDocument } from '../models/resource.model.js';

import { toPublicResource, toResource } from '../utils/resource.mapper.js';

interface ResourceListResult {
  resources: Resource[];
  pagination: PaginationMeta;
}

async function findResourceOrThrow(resourceId: string): Promise<ResourceDocument> {
  const resource = await ResourceModel.findById(resourceId);

  if (!resource) {
    throw new NotFoundError('Resource not found');
  }

  return resource;
}

function ensureResourceIsEditable(resource: ResourceDocument): void {
  if (resource.status === RESOURCE_STATUS.ARCHIVED) {
    throw new ConflictError('Archived resources cannot be modified');
  }
}

function validateResourceState(resource: ResourceDocument): void {
  const hourlyRate = resource.pricing?.hourlyRatePaise;

  if (
    resource.status === RESOURCE_STATUS.ACTIVE &&
    (hourlyRate === null || hourlyRate === undefined)
  ) {
    throw new BadRequestError('Active resources require hourly pricing');
  }
}

export async function createResource(input: CreateResourceInput): Promise<Resource> {
  try {
    const resource = new ResourceModel(input);

    validateResourceState(resource);

    await resource.save();

    return toResource(resource);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ConflictError('A resource with this code already exists');
    }

    throw error;
  }
}

export async function getResourceById(resourceId: string): Promise<Resource> {
  const resource = await findResourceOrThrow(resourceId);

  return toResource(resource);
}

export async function listResources(query: ResourceListQuery): Promise<ResourceListResult> {
  const { page, limit, skip } = getPagination({
    page: query.page,
    limit: query.limit,
  });

  const filter = {
    ...(query.type !== undefined ? { type: query.type } : {}),

    ...(query.status !== undefined
      ? { status: query.status }
      : {
          status: {
            $ne: RESOURCE_STATUS.ARCHIVED,
          },
        }),
  };

  const [resources, total] = await Promise.all([
    ResourceModel.find(filter).sort({ displayOrder: 1, _id: 1 }).skip(skip).limit(limit).exec(),

    ResourceModel.countDocuments(filter),
  ]);

  return {
    resources: resources.map(toResource),
    pagination: createPaginationMeta(page, limit, total),
  };
}

export async function updateResource(
  resourceId: string,
  input: UpdateResourceInput,
): Promise<Resource> {
  const resource = await findResourceOrThrow(resourceId);

  ensureResourceIsEditable(resource);

  if (input.name !== undefined) {
    resource.name = input.name;
  }

  if (input.description !== undefined) {
    resource.description = input.description;
  }

  if (input.status !== undefined) {
    resource.status = input.status;
  }

  if (input.pricing !== undefined) {
    resource.pricing.hourlyRatePaise = input.pricing.hourlyRatePaise;

    resource.pricing.currency = input.pricing.currency;
  }

  if (input.bookingOptions !== undefined) {
    resource.bookingOptions.onlineBookingEnabled = input.bookingOptions.onlineBookingEnabled;

    resource.bookingOptions.offlineBookingEnabled = input.bookingOptions.offlineBookingEnabled;
  }

  if (input.displayOrder !== undefined) {
    resource.displayOrder = input.displayOrder;
  }

  validateResourceState(resource);

  try {
    await resource.save();

    return toResource(resource);
  } catch (error) {
    rethrowConcurrentUpdate(error);
  }
}

export async function archiveResource(resourceId: string): Promise<Resource> {
  const resource = await findResourceOrThrow(resourceId);

  if (resource.status === RESOURCE_STATUS.ARCHIVED) {
    return toResource(resource);
  }

  resource.status = RESOURCE_STATUS.ARCHIVED;
  resource.archivedAt = new Date();

  resource.bookingOptions.onlineBookingEnabled = false;

  resource.bookingOptions.offlineBookingEnabled = false;

  try {
    await resource.save();

    return toResource(resource);
  } catch (error) {
    rethrowConcurrentUpdate(error);
  }
}

export async function listPublicResources(): Promise<PublicResource[]> {
  const resources = await ResourceModel.find({
    status: RESOURCE_STATUS.ACTIVE,

    'pricing.hourlyRatePaise': {
      $gt: 0,
    },
  })
    .sort({ displayOrder: 1, _id: 1 })
    .exec();

  return resources.map(toPublicResource);
}
