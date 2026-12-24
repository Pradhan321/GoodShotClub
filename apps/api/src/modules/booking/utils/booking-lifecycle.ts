import {
  BOOKING_ACTION_TARGET_STATUS,
  BOOKING_RESERVATION_STATUS_MAP,
  BOOKING_STATUS_TRANSITIONS,
  TERMINAL_BOOKING_STATUSES,
} from '@goodshotclub/shared';

import type { BookingAction, BookingStatus, ReservationStatus } from '@goodshotclub/shared';

import { ConflictError } from '../../../errors/http.errors.js';

export function canTransitionBookingStatus(
  currentStatus: BookingStatus,
  targetStatus: BookingStatus,
): boolean {
  const allowedStatuses: readonly BookingStatus[] = BOOKING_STATUS_TRANSITIONS[currentStatus];

  return allowedStatuses.includes(targetStatus);
}

export function assertBookingStatusTransition(
  currentStatus: BookingStatus,
  targetStatus: BookingStatus,
): void {
  if (!canTransitionBookingStatus(currentStatus, targetStatus)) {
    throw new ConflictError(`Cannot transition booking from ${currentStatus} to ${targetStatus}`);
  }
}

export function getBookingTargetStatus(action: BookingAction): BookingStatus {
  return BOOKING_ACTION_TARGET_STATUS[action];
}

export function resolveBookingTransition(
  currentStatus: BookingStatus,
  action: BookingAction,
): BookingStatus {
  const targetStatus = getBookingTargetStatus(action);

  assertBookingStatusTransition(currentStatus, targetStatus);

  return targetStatus;
}

export function isTerminalBookingStatus(status: BookingStatus): boolean {
  const terminalStatuses: readonly BookingStatus[] = TERMINAL_BOOKING_STATUSES;

  return terminalStatuses.includes(status);
}

export function getExpectedReservationStatus(bookingStatus: BookingStatus): ReservationStatus {
  return BOOKING_RESERVATION_STATUS_MAP[bookingStatus];
}
