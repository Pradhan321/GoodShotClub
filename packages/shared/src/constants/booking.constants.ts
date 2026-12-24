export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show',
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

export const BOOKING_SOURCE = {
  ONLINE: 'online',
  OFFLINE: 'offline',
} as const;

export type BookingSource = (typeof BOOKING_SOURCE)[keyof typeof BOOKING_SOURCE];

export const RESERVATION_STATUS = {
  HELD: 'held',
  CONFIRMED: 'confirmed',
  RELEASED: 'released',
} as const;

export type ReservationStatus = (typeof RESERVATION_STATUS)[keyof typeof RESERVATION_STATUS];

export const RESERVATION_SOURCE = {
  BOOKING: 'booking',
  WALK_IN: 'walk_in',
  MAINTENANCE: 'maintenance',
  TOURNAMENT: 'tournament',
} as const;

export type ReservationSource = (typeof RESERVATION_SOURCE)[keyof typeof RESERVATION_SOURCE];

export const PAYMENT_STATUS = {
  UNPAID: 'unpaid',
  PARTIALLY_PAID: 'partially_paid',
  PAID: 'paid',
  PARTIALLY_REFUNDED: 'partially_refunded',
  REFUNDED: 'refunded',
  FAILED: 'failed',
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const BOOKING_LIMITS = {
  CUSTOMER_NAME_MIN_LENGTH: 2,
  CUSTOMER_NAME_MAX_LENGTH: 100,
  CUSTOMER_EMAIL_MAX_LENGTH: 254,
  NOTES_MAX_LENGTH: 500,
  MAX_DURATION_MINUTES: 1440,
  BOOKING_REFERENCE_MAX_LENGTH: 40,
} as const;
