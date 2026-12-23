import type { Request, Response } from 'express';

import { sendSuccess } from '../../../utils/api-response.js';

import { listPublicResources } from '../services/resource.service.js';

export async function listPublicResourcesController(_req: Request, res: Response): Promise<void> {
  const resources = await listPublicResources();

  sendSuccess(res, 'Public resources retrieved successfully', { resources });
}
