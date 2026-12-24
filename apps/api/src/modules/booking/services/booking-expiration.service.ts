import { BOOKING_STATUS } from '@goodshotclub/shared';

import { ConflictError, NotFoundError } from '../../../errors/http.errors.js';

import { BookingModel } from '../models/booking.model.js';

import { expireBooking } from './booking-lifecycle.service.js';

export interface BookingExpirationResult {
  scanned: number;
  expired: number;
  skipped: number;
  failed: number;
  failures: {
    bookingId: string;
    message: string;
  }[];
}

const DEFAULT_BATCH_SIZE = 100;

const MAX_BATCH_SIZE = 500;

export async function expirePendingBookings(
  batchSize = DEFAULT_BATCH_SIZE,
): Promise<BookingExpirationResult> {
  if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > MAX_BATCH_SIZE) {
    throw new RangeError('Invalid booking expiration batch size');
  }

  const candidates = await BookingModel.find({
    status: BOOKING_STATUS.PENDING,

    pendingExpiresAt: {
      $ne: null,
      $lte: new Date(),
    },
  })
    .select('_id')
    .sort({
      pendingExpiresAt: 1,
      _id: 1,
    })
    .limit(batchSize)
    .lean()
    .exec();

  const result: BookingExpirationResult = {
    scanned: candidates.length,
    expired: 0,
    skipped: 0,
    failed: 0,
    failures: [],
  };

  for (const candidate of candidates) {
    const bookingId = candidate._id.toString();

    try {
      await expireBooking(bookingId);

      result.expired++;
    } catch (error: unknown) {
      if (error instanceof ConflictError || error instanceof NotFoundError) {
        result.skipped++;

        continue;
      }

      result.failed++;

      result.failures.push({
        bookingId,

        message: error instanceof Error ? error.message : 'Unknown expiration error',
      });
    }
  }

  return result;
}
