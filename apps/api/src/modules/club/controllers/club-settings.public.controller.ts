import type { Request, Response } from 'express';

import { sendSuccess } from '../../../utils/api-response.js';

import { getPublicClubSettings } from '../services/club-settings.service.js';

export async function getPublicClubSettingsController(_req: Request, res: Response): Promise<void> {
  const settings = await getPublicClubSettings();

  sendSuccess(res, 'Public club settings retrieved successfully', { settings });
}
