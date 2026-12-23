import { updateClubSettingsSchema } from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendSuccess } from '../../../utils/api-response.js';

import { getClubSettings, updateClubSettings } from '../services/club-settings.service.js';

export async function getClubSettingsController(_req: Request, res: Response): Promise<void> {
  const settings = await getClubSettings();

  sendSuccess(res, 'Club settings retrieved successfully', { settings });
}

export async function updateClubSettingsController(req: Request, res: Response): Promise<void> {
  const input = updateClubSettingsSchema.parse(req.body);

  const settings = await updateClubSettings(input);

  sendSuccess(res, 'Club settings updated successfully', { settings });
}
