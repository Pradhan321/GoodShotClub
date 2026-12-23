import type { ClubSettings, PublicClubSettings } from '@goodshotclub/shared';

import type { ClubSettingsDocument } from '../models/club-settings.model.js';

export function toClubSettings(settings: ClubSettingsDocument): ClubSettings {
  return {
    id: settings._id.toString(),
    clubName: settings.clubName,
    timezone: settings.timezone,

    operatingHours: settings.operatingHours.map((day) => ({
      day: day.day,
      isOpen: day.isOpen,
      openingTime: day.openingTime,
      closingTime: day.closingTime,
    })),

    bookingPolicy: {
      minBookingDurationMinutes: settings.bookingPolicy.minBookingDurationMinutes,

      slotIntervalMinutes: settings.bookingPolicy.slotIntervalMinutes,

      advanceBookingDays: settings.bookingPolicy.advanceBookingDays,

      pendingBookingExpirationMinutes: settings.bookingPolicy.pendingBookingExpirationMinutes,

      onlineBookingEnabled: settings.bookingPolicy.onlineBookingEnabled,

      offlineBookingEnabled: settings.bookingPolicy.offlineBookingEnabled,
    },

    createdAt: settings.createdAt.toISOString(),
    updatedAt: settings.updatedAt.toISOString(),
  };
}

export function toPublicClubSettings(settings: ClubSettingsDocument): PublicClubSettings {
  return {
    clubName: settings.clubName,
    timezone: settings.timezone,

    operatingHours: settings.operatingHours.map((day) => ({
      day: day.day,
      isOpen: day.isOpen,
      openingTime: day.openingTime,
      closingTime: day.closingTime,
    })),

    bookingPolicy: {
      minBookingDurationMinutes: settings.bookingPolicy.minBookingDurationMinutes,

      slotIntervalMinutes: settings.bookingPolicy.slotIntervalMinutes,

      advanceBookingDays: settings.bookingPolicy.advanceBookingDays,

      onlineBookingEnabled: settings.bookingPolicy.onlineBookingEnabled,
    },
  };
}
