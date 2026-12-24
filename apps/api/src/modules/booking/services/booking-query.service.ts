import type { Booking } from '@goodshotclub/shared';
import { getClubDayBounds } from '../utils/booking-time.js';
import type { BookingListQuery } from '@goodshotclub/validation';

import { BookingModel } from '../models/booking.model.js';

import { toBooking } from '../utils/booking.mapper.js';

import { NotFoundError } from '../../../errors/http.errors.js';

import { createPaginationMeta, getPagination } from '../../../utils/pagination.js';

interface BookingListResult {
  bookings: Booking[];
  pagination: ReturnType<typeof createPaginationMeta>;
}

export async function getBookingById(id: string): Promise<Booking> {
  const booking = await BookingModel.findById(id).exec();

  if (!booking) {
    throw new NotFoundError('Booking not found');
  }

  return toBooking(booking);
}

export async function listBookings(query: BookingListQuery): Promise<BookingListResult> {
  const { page, limit, skip } = getPagination({
    page: query.page,
    limit: query.limit,
  });
  const dayBounds = query.date ? getClubDayBounds(query.date) : undefined;
  const filter = {
    ...(query.status !== undefined ? { status: query.status } : {}),

    ...(query.source !== undefined ? { source: query.source } : {}),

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
          endAt: {
            $gt: dayBounds.startAt,
          },
        }
      : {}),
  };

  const [bookings, total] = await Promise.all([
    BookingModel.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .exec(),

    BookingModel.countDocuments(filter).exec(),
  ]);

  return {
    bookings: bookings.map(toBooking),

    pagination: createPaginationMeta(page, limit, total),
  };
}
