import { BOOKING_SOURCE } from '@goodshotclub/shared';

import { availabilityQuerySchema, createBookingSchema } from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '../../../utils/api-response.js';

import { getResourceAvailability } from '../services/availability.service.js';

import { createBooking } from '../services/booking.service.js';

import { toPublicBookingReceipt } from '../utils/booking.mapper.js';

export async function getPublicAvailabilityController(req: Request, res: Response): Promise<void> {
  const query = availabilityQuerySchema.parse(req.query);

  const availability = await getResourceAvailability(query, BOOKING_SOURCE.ONLINE);

  sendSuccess(res, 'Resource availability retrieved successfully', { availability });
}

export async function createPublicBookingController(req: Request, res: Response): Promise<void> {
  const input = createBookingSchema.parse(req.body);

  const booking = await createBooking(input, BOOKING_SOURCE.ONLINE);

  sendCreated(res, 'Booking request submitted successfully', {
    booking: toPublicBookingReceipt(booking),
  });
}
