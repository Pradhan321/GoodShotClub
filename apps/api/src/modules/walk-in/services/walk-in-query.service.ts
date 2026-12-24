import type { WalkIn } from '@goodshotclub/shared';

import type { WalkInListQuery } from '@goodshotclub/validation';

import { NotFoundError } from '../../../errors/http.errors.js';

import { createPaginationMeta, getPagination } from '../../../utils/pagination.js';

import { getClubDayBounds } from '../../booking/utils/booking-time.js';

import { WalkInModel } from '../models/walk-in.model.js';

import { toWalkIn } from '../utils/walk-in.mapper.js';

interface WalkInListResult {
  walkIns: WalkIn[];

  pagination: ReturnType<typeof createPaginationMeta>;
}

export async function getWalkInById(id: string): Promise<WalkIn> {
  const walkIn = await WalkInModel.findById(id).exec();

  if (!walkIn) {
    throw new NotFoundError('Walk-in session not found');
  }

  return toWalkIn(walkIn);
}

export async function listWalkIns(query: WalkInListQuery): Promise<WalkInListResult> {
  const { page, limit, skip } = getPagination({
    page: query.page,
    limit: query.limit,
  });

  const dayBounds = query.date ? getClubDayBounds(query.date) : undefined;

  const filter = {
    ...(query.status !== undefined
      ? {
          status: query.status,
        }
      : {}),

    ...(query.resourceId !== undefined
      ? {
          'resource.resourceId': query.resourceId,
        }
      : {}),

    ...(dayBounds
      ? {
          startAt: {
            $lt: dayBounds.endAt,
          },

          $or: [
            {
              completedAt: null,
            },
            {
              completedAt: {
                $gt: dayBounds.startAt,
              },
            },
          ],
        }
      : {}),
  };

  const [walkIns, total] = await Promise.all([
    WalkInModel.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .exec(),

    WalkInModel.countDocuments(filter).exec(),
  ]);

  return {
    walkIns: walkIns.map(toWalkIn),

    pagination: createPaginationMeta(page, limit, total),
  };
}
