export const WALK_IN_STATUS = {
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
} as const;

export type WalkInStatus = (typeof WALK_IN_STATUS)[keyof typeof WALK_IN_STATUS];

export const WALK_IN_LIMITS = {
  MIN_DURATION_MINUTES: 60,
  MAX_DURATION_MINUTES: 1440,
  BILLING_INTERVAL_MINUTES: 60,
  NOTES_MAX_LENGTH: 500,
  REFERENCE_MAX_LENGTH: 40,
} as const;
