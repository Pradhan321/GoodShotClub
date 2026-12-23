import { CURRENCY, RESOURCE_LIMITS, RESOURCE_STATUS, RESOURCE_TYPE } from '@goodshotclub/shared';
import { z } from 'zod';

export const resourceIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid resource ID');

export const resourceTypeSchema = z.enum(RESOURCE_TYPE);

export const resourceStatusSchema = z.enum(RESOURCE_STATUS);

export const manageableResourceStatusSchema = z.enum([
  RESOURCE_STATUS.ACTIVE,
  RESOURCE_STATUS.INACTIVE,
  RESOURCE_STATUS.MAINTENANCE,
]);

export const resourceNameSchema = z
  .string()
  .trim()
  .min(RESOURCE_LIMITS.NAME_MIN_LENGTH)
  .max(RESOURCE_LIMITS.NAME_MAX_LENGTH);

export const resourceCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(RESOURCE_LIMITS.CODE_MIN_LENGTH)
  .max(RESOURCE_LIMITS.CODE_MAX_LENGTH)
  .regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, 'Resource code must contain letters, numbers or hyphens');

export const resourceDescriptionSchema = z
  .string()
  .trim()
  .max(RESOURCE_LIMITS.DESCRIPTION_MAX_LENGTH);

export const hourlyRatePaiseSchema = z
  .number()
  .int()
  .positive()
  .max(RESOURCE_LIMITS.MAX_HOURLY_RATE_PAISE)
  .nullable();

export const resourcePricingSchema = z.strictObject({
  hourlyRatePaise: hourlyRatePaiseSchema,
  currency: z.literal(CURRENCY.INR).default(CURRENCY.INR),
});

export const resourceBookingOptionsSchema = z.strictObject({
  onlineBookingEnabled: z.boolean(),
  offlineBookingEnabled: z.boolean(),
});

export const resourceDisplayOrderSchema = z
  .number()
  .int()
  .min(0)
  .max(RESOURCE_LIMITS.MAX_DISPLAY_ORDER);

const resourceFields = {
  name: resourceNameSchema,
  code: resourceCodeSchema,
  type: resourceTypeSchema,
  description: resourceDescriptionSchema,
  status: manageableResourceStatusSchema,
  pricing: resourcePricingSchema,
  bookingOptions: resourceBookingOptionsSchema,
  displayOrder: resourceDisplayOrderSchema,
};

export const createResourceSchema = z
  .strictObject({
    ...resourceFields,

    description: resourceDescriptionSchema.default(''),

    status: manageableResourceStatusSchema.default(RESOURCE_STATUS.INACTIVE),

    pricing: resourcePricingSchema.default({
      hourlyRatePaise: null,
      currency: CURRENCY.INR,
    }),

    bookingOptions: resourceBookingOptionsSchema.default({
      onlineBookingEnabled: true,
      offlineBookingEnabled: true,
    }),

    displayOrder: resourceDisplayOrderSchema.default(0),
  })
  .superRefine((resource, context) => {
    if (resource.status === RESOURCE_STATUS.ACTIVE && resource.pricing.hourlyRatePaise === null) {
      context.addIssue({
        code: 'custom',
        path: ['pricing', 'hourlyRatePaise'],
        message: 'Active resources require hourly pricing',
      });
    }
  });

export const updateResourceSchema = z
  .strictObject({
    name: resourceNameSchema.optional(),
    description: resourceDescriptionSchema.optional(),
    status: manageableResourceStatusSchema.optional(),
    pricing: resourcePricingSchema.optional(),
    bookingOptions: resourceBookingOptionsSchema.optional(),
    displayOrder: resourceDisplayOrderSchema.optional(),
  })
  .refine((input) => Object.keys(input).length > 0, {
    message: 'At least one resource field must be provided',
  });

export const resourceListQuerySchema = z.strictObject({
  type: resourceTypeSchema.optional(),
  status: resourceStatusSchema.optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;

export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;

export type ResourceListQuery = z.infer<typeof resourceListQuerySchema>;
