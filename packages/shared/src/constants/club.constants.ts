export const DAY_OF_WEEK = {
  MONDAY: 'monday',
  TUESDAY: 'tuesday',
  WEDNESDAY: 'wednesday',
  THURSDAY: 'thursday',
  FRIDAY: 'friday',
  SATURDAY: 'saturday',
  SUNDAY: 'sunday',
} as const;

export type DayOfWeek = (typeof DAY_OF_WEEK)[keyof typeof DAY_OF_WEEK];

export const DAYS_OF_WEEK = Object.values(DAY_OF_WEEK);

export const CLUB_DEFAULTS = {
  NAME: 'Good Shot Club',
  TIMEZONE: 'Asia/Kolkata',
  OPENING_TIME: '10:00',
  CLOSING_TIME: '23:00',
  MIN_BOOKING_DURATION_MINUTES: 60,
  BOOKING_SLOT_INTERVAL_MINUTES: 60,
  ADVANCE_BOOKING_DAYS: 7,
  PENDING_BOOKING_EXPIRATION_MINUTES: 15,
  ONLINE_BOOKING_ENABLED: true,
  OFFLINE_BOOKING_ENABLED: true,
} as const;

export const CLUB_LIMITS = {
  MAX_ADVANCE_BOOKING_DAYS: 90,
  MIN_PENDING_EXPIRATION_MINUTES: 5,
  MAX_PENDING_EXPIRATION_MINUTES: 1440,
} as const;
