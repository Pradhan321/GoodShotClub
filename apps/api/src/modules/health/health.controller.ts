import type { RequestHandler } from 'express';

import { getApplicationHealth, getLiveness, getReadiness } from './health.service.js';

import { sendSuccess, sendError } from '../../utils/api-response.js';

import { HTTP_STATUS } from '../../constants/http.constants.js';
import { ERROR_CODE } from '../../constants/error.constants.js';

export const getHealthController: RequestHandler = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  sendSuccess(res, 'Application is healthy', getApplicationHealth());
};

export const getLivenessController: RequestHandler = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  sendSuccess(res, 'Application is alive', getLiveness());
};

export const getReadinessController: RequestHandler = async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const readiness = await getReadiness();

  if (readiness.status === 'not_ready') {
    sendError(res, {
      statusCode: HTTP_STATUS.SERVICE_UNAVAILABLE,
      code: ERROR_CODE.SERVICE_UNAVAILABLE,
      message: 'Application is not ready to accept traffic',
    });

    return;
  }

  sendSuccess(res, 'Application is ready', readiness);
};
