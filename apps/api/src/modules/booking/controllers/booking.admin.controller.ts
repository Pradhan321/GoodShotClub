import { BOOKING_SOURCE } from '@goodshotclub/shared';

import {
  availabilityQuerySchema,
  bookingListQuerySchema,
  createBookingSchema,
  resourceIdSchema,
} from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '../../../utils/api-response.js';

import { getResourceAvailability } from '../services/availability.service.js';

import { createBooking } from '../services/booking.service.js';

import { getBookingById, listBookings } from '../services/booking-query.service.js';

export async function getAdminAvailabilityController(req: Request, res: Response): Promise<void> {
  const query = availabilityQuerySchema.parse(req.query);

  const availability = await getResourceAvailability(query, BOOKING_SOURCE.OFFLINE);

  sendSuccess(res, 'Resource availability retrieved successfully', { availability });
}

export async function createAdminBookingController(req: Request, res: Response): Promise<void> {
  const input = createBookingSchema.parse(req.body);

  const booking = await createBooking(input, BOOKING_SOURCE.OFFLINE);

  sendCreated(res, 'Offline booking created successfully', { booking });
}

export async function listAdminBookingsController(req: Request, res: Response): Promise<void> {
  const query = bookingListQuerySchema.parse(req.query);

  const result = await listBookings(query);

  sendSuccess(
    res,
    'Bookings retrieved successfully',
    {
      bookings: result.bookings,
    },
    {
      meta: {
        pagination: result.pagination,
      },
    },
  );
}

export async function getAdminBookingController(req: Request, res: Response): Promise<void> {
  const id = resourceIdSchema.parse(req.params.id);

  const booking = await getBookingById(id);

  sendSuccess(res, 'Booking retrieved successfully', { booking });
}
