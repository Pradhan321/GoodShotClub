import type { DayOfWeek } from '../constants/club.constants.js';

export interface OperatingDay {
  day: DayOfWeek;
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
}

export interface BookingPolicy {
  minBookingDurationMinutes: number;
  slotIntervalMinutes: number;
  advanceBookingDays: number;
  pendingBookingExpirationMinutes: number;
  onlineBookingEnabled: boolean;
  offlineBookingEnabled: boolean;
}

export interface ClubSettings {
  id: string;
  clubName: string;
  timezone: string;
  operatingHours: OperatingDay[];
  bookingPolicy: BookingPolicy;
  createdAt: string;
  updatedAt: string;
}

export interface PublicClubSettings {
  clubName: string;
  timezone: string;
  operatingHours: OperatingDay[];
  bookingPolicy: Pick<
    BookingPolicy,
    | 'minBookingDurationMinutes'
    | 'slotIntervalMinutes'
    | 'advanceBookingDays'
    | 'onlineBookingEnabled'
  >;
}
