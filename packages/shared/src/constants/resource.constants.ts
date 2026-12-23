export const RESOURCE_TYPE = {
  SNOOKER: 'snooker',
  POOL: 'pool',
  PS5: 'ps5',
} as const;

export type ResourceType = (typeof RESOURCE_TYPE)[keyof typeof RESOURCE_TYPE];

export const RESOURCE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  MAINTENANCE: 'maintenance',
  ARCHIVED: 'archived',
} as const;

export type ResourceStatus = (typeof RESOURCE_STATUS)[keyof typeof RESOURCE_STATUS];

export const RESOURCE_LIMITS = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  CODE_MIN_LENGTH: 3,
  CODE_MAX_LENGTH: 30,
  DESCRIPTION_MAX_LENGTH: 1000,
  MAX_HOURLY_RATE_PAISE: 10_000_000,
  MAX_DISPLAY_ORDER: 10_000,
} as const;

export const CURRENCY = {
  INR: 'INR',
} as const;

export type Currency = (typeof CURRENCY)[keyof typeof CURRENCY];
