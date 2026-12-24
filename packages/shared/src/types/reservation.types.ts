import type { ReservationSource, ReservationStatus } from '../constants/booking.constants.js';

export interface Reservation {
  id: string;
  resourceId: string;
  source: ReservationSource;
  sourceId: string;
  status: ReservationStatus;
  startAt: string;
  endAt: string;
  expiresAt: string | null;
  releasedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
