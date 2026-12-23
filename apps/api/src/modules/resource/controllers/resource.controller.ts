import {
  createResourceSchema,
  resourceIdSchema,
  resourceListQuerySchema,
  updateResourceSchema,
} from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '../../../utils/api-response.js';

import {
  archiveResource,
  createResource,
  getResourceById,
  listResources,
  updateResource,
} from '../services/resource.service.js';

export async function createResourceController(req: Request, res: Response): Promise<void> {
  const input = createResourceSchema.parse(req.body);

  const resource = await createResource(input);

  sendCreated(res, 'Resource created successfully', { resource });
}

export async function listResourcesController(req: Request, res: Response): Promise<void> {
  const query = resourceListQuerySchema.parse(req.query);

  const result = await listResources(query);

  sendSuccess(
    res,
    'Resources retrieved successfully',
    { resources: result.resources },
    {
      meta: {
        pagination: result.pagination,
      },
    },
  );
}

export async function getResourceController(req: Request, res: Response): Promise<void> {
  const resourceId = resourceIdSchema.parse(req.params.id);

  const resource = await getResourceById(resourceId);

  sendSuccess(res, 'Resource retrieved successfully', { resource });
}

export async function updateResourceController(req: Request, res: Response): Promise<void> {
  const resourceId = resourceIdSchema.parse(req.params.id);

  const input = updateResourceSchema.parse(req.body);

  const resource = await updateResource(resourceId, input);

  sendSuccess(res, 'Resource updated successfully', { resource });
}

export async function archiveResourceController(req: Request, res: Response): Promise<void> {
  const resourceId = resourceIdSchema.parse(req.params.id);

  const resource = await archiveResource(resourceId);

  sendSuccess(res, 'Resource archived successfully', { resource });
}
