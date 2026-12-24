import { BOOKING_STATUS, WALK_IN_STATUS } from '@goodshotclub/shared';

import type { ClientSession } from 'mongoose';

import { ConflictError } from '../../../errors/http.errors.js';

import { BookingModel } from '../models/booking.model.js';

import { WalkInModel } from '../../walk-in/models/walk-in.model.js';

export async function assertResourceNotOccupied(
  resourceId: string,
  session: ClientSession,
): Promise<void> {
  if (!session.inTransaction()) {
    throw new Error('Occupancy checks require an active transaction');
  }

  const ongoingBooking = await BookingModel.exists({
    'resource.resourceId': resourceId,

    status: BOOKING_STATUS.ONGOING,
  })
    .session(session)
    .exec();

  if (ongoingBooking) {
    throw new ConflictError('Resource has an ongoing booking session');
  }

  const ongoingWalkIn = await WalkInModel.exists({
    'resource.resourceId': resourceId,

    status: WALK_IN_STATUS.ONGOING,
  })
    .session(session)
    .exec();

  if (ongoingWalkIn) {
    throw new ConflictError('Resource has an ongoing walk-in session');
  }
}
