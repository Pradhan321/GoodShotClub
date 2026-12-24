import { RESERVATION_STATUS } from '@goodshotclub/shared';

export function buildBlockingReservationFilter(
  resourceId: string,
  startAt: Date,
  endAt: Date,
  now: Date,
) {
  return {
    resourceId,

    startAt: {
      $lt: endAt,
    },

    endAt: {
      $gt: startAt,
    },

    $or: [
      {
        status: RESERVATION_STATUS.CONFIRMED,
      },
      {
        status: RESERVATION_STATUS.HELD,
        expiresAt: {
          $gt: now,
        },
      },
    ],
  };
}
