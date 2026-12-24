import {
  createWalkInSchema,
  completeWalkInSchema,
  walkInIdSchema,
  walkInListQuerySchema,
} from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '../../../utils/api-response.js';

import { createWalkIn, completeWalkIn } from '../services/walk-in.service.js';

import { getWalkInById, listWalkIns } from '../services/walk-in-query.service.js';

// ==========================================
// CREATE WALK-IN
// ==========================================

export async function createAdminWalkInController(req: Request, res: Response): Promise<void> {
  const input = createWalkInSchema.parse(req.body);

  const walkIn = await createWalkIn(input);

  sendCreated(res, 'Walk-in session started successfully', { walkIn });
}

// ==========================================
// LIST WALK-INS
// ==========================================

export async function listAdminWalkInsController(req: Request, res: Response): Promise<void> {
  const query = walkInListQuerySchema.parse(req.query);

  const result = await listWalkIns(query);

  sendSuccess(
    res,
    'Walk-in sessions retrieved successfully',
    {
      walkIns: result.walkIns,
    },
    {
      meta: {
        pagination: result.pagination,
      },
    },
  );
}

// ==========================================
// GET WALK-IN DETAILS
// ==========================================

export async function getAdminWalkInController(req: Request, res: Response): Promise<void> {
  const id = walkInIdSchema.parse(req.params.id);

  const walkIn = await getWalkInById(id);

  sendSuccess(res, 'Walk-in session retrieved successfully', { walkIn });
}

// ==========================================
// COMPLETE WALK-IN
// ==========================================

export async function completeAdminWalkInController(req: Request, res: Response): Promise<void> {
  const id = walkInIdSchema.parse(req.params.id);

  completeWalkInSchema.parse(req.body === undefined ? {} : req.body);

  const walkIn = await completeWalkIn(id);

  sendSuccess(res, 'Walk-in session completed successfully', { walkIn });
}
