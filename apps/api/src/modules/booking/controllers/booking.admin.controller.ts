import { BOOKING_SOURCE } from '@goodshotclub/shared';

import {
  availabilityQuerySchema,
  bookingListQuerySchema,
  createBookingSchema,
  resourceIdSchema,
  bookingLifecycleParamsSchema,
  approveBookingSchema,
  rejectBookingSchema,
  cancelBookingSchema,
  startBookingSchema,
  completeBookingSchema,
  noShowBookingSchema,
} from '@goodshotclub/validation';

import type { Request, Response } from 'express';

import { sendCreated, sendSuccess } from '../../../utils/api-response.js';

import { getResourceAvailability } from '../services/availability.service.js';

import { createBooking } from '../services/booking.service.js';

import { getBookingById, listBookings } from '../services/booking-query.service.js';

import {
  approveBooking,
  rejectBooking,
  cancelBooking,
  startBooking,
  completeBooking,
  markBookingNoShow,
} from '../services/booking-lifecycle.service.js';

// ==========================================
// EXISTING BOOKING OPERATIONS
// ==========================================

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

// ==========================================
// BOOKING LIFECYCLE OPERATIONS
// ==========================================

export async function approveAdminBookingController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  approveBookingSchema.parse(req.body === undefined ? {} : req.body);

  const booking = await approveBooking(id);

  sendSuccess(res, 'Booking approved successfully', { booking });
}

export async function rejectAdminBookingController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  const input = rejectBookingSchema.parse(req.body);

  const booking = await rejectBooking(id, input.reason);

  sendSuccess(res, 'Booking rejected successfully', { booking });
}

export async function cancelAdminBookingController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  const input = cancelBookingSchema.parse(req.body);

  const booking = await cancelBooking(id, input.reason);

  sendSuccess(res, 'Booking cancelled successfully', { booking });
}

export async function startAdminBookingController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  startBookingSchema.parse(req.body === undefined ? {} : req.body);

  const booking = await startBooking(id);

  sendSuccess(res, 'Booking session started successfully', { booking });
}

export async function completeAdminBookingController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  completeBookingSchema.parse(req.body === undefined ? {} : req.body);

  const booking = await completeBooking(id);

  sendSuccess(res, 'Booking session completed successfully', { booking });
}

export async function markAdminBookingNoShowController(req: Request, res: Response): Promise<void> {
  const { id } = bookingLifecycleParamsSchema.parse(req.params);

  const input = noShowBookingSchema.parse(req.body === undefined ? {} : req.body);

  const booking = await markBookingNoShow(id, input.reason);

  sendSuccess(res, 'Booking marked as no-show successfully', { booking });
}
