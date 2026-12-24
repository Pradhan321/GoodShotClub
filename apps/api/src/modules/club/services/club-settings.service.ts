import { CLUB_DEFAULTS } from '@goodshotclub/shared';

import type { ClubSettings, PublicClubSettings } from '@goodshotclub/shared';

import { bookingPolicySchema, operatingHoursSchema } from '@goodshotclub/validation';

import type { UpdateClubSettingsInput } from '@goodshotclub/validation';

import { CLUB_SETTINGS_KEY } from '../../../constants/club.constants.js';

import { ConflictError, ServiceUnavailableError } from '../../../errors/http.errors.js';

import { isDuplicateKeyError } from '../../../utils/database-error.js';

import { ClubSettingsModel } from '../models/club-settings.model.js';

import type { ClubSettingsDocument } from '../models/club-settings.model.js';

import { toClubSettings, toPublicClubSettings } from '../utils/club-settings.mapper.js';

async function findClubSettingsOrThrow(): Promise<ClubSettingsDocument> {
  const settings = await ClubSettingsModel.findOne({
    key: CLUB_SETTINGS_KEY,
  });

  if (!settings) {
    throw new ServiceUnavailableError('Club configuration has not been initialized');
  }

  return settings;
}

export async function initializeClubSettings(): Promise<ClubSettings> {
  const existingSettings = await ClubSettingsModel.findOne({
    key: CLUB_SETTINGS_KEY,
  });

  if (existingSettings) {
    return toClubSettings(existingSettings);
  }

  try {
    const settings = await ClubSettingsModel.create({
      key: CLUB_SETTINGS_KEY,
      timezone: CLUB_DEFAULTS.TIMEZONE,
    });

    return toClubSettings(settings);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const settings = await findClubSettingsOrThrow();

      return toClubSettings(settings);
    }

    throw error;
  }
}

export async function getClubSettings(): Promise<ClubSettings> {
  const settings = await findClubSettingsOrThrow();

  return toClubSettings(settings);
}

export async function getPublicClubSettings(): Promise<PublicClubSettings> {
  const settings = await findClubSettingsOrThrow();

  return toPublicClubSettings(settings);
}

export async function updateClubSettings(input: UpdateClubSettingsInput): Promise<ClubSettings> {
  const settings = await findClubSettingsOrThrow();

  const currentSettings = toClubSettings(settings);

  const nextOperatingHours = operatingHoursSchema.parse(
    input.operatingHours ?? currentSettings.operatingHours,
  );

  const nextBookingPolicy = bookingPolicySchema.parse({
    ...currentSettings.bookingPolicy,
    ...input.bookingPolicy,
  });

  const updatedSettings = await ClubSettingsModel.findOneAndUpdate(
    {
      _id: settings._id,
      key: CLUB_SETTINGS_KEY,
      __v: settings.__v,
    },
    {
      $set: {
        clubName: input.clubName ?? currentSettings.clubName,

        operatingHours: nextOperatingHours,

        bookingPolicy: nextBookingPolicy,
      },

      $inc: {
        __v: 1,
      },
    },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  );

  if (!updatedSettings) {
    throw new ConflictError(
      'Club configuration was modified by another request. Please reload and try again.',
    );
  }

  return toClubSettings(updatedSettings);
}
