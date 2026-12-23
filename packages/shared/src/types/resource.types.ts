import type { Currency, ResourceStatus, ResourceType } from '../constants/resource.constants.js';

export interface ResourcePricing {
  hourlyRatePaise: number | null;
  currency: Currency;
}

export interface ResourceBookingOptions {
  onlineBookingEnabled: boolean;
  offlineBookingEnabled: boolean;
}

export interface Resource {
  id: string;
  name: string;
  code: string;
  type: ResourceType;
  description: string;
  status: ResourceStatus;
  pricing: ResourcePricing;
  bookingOptions: ResourceBookingOptions;
  displayOrder: number;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicResource {
  id: string;
  name: string;
  code: string;
  type: ResourceType;
  description: string;
  pricing: ResourcePricing;
  onlineBookingEnabled: boolean;
  displayOrder: number;
}
