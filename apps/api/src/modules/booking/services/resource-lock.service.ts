import type { ClientSession } from 'mongoose';

import { ResourceLockModel } from '../models/resource-lock.model.js';

import { ServiceUnavailableError } from '../../../errors/http.errors.js';

import { isDuplicateKeyError } from '../../../utils/database-error.js';

export async function ensureResourceLock(resourceId: string): Promise<void> {
  try {
    await ResourceLockModel.updateOne(
      { resourceId },
      {
        $setOnInsert: {
          resourceId,
          version: 0,
        },
      },
      {
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).exec();
  } catch (error: unknown) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }

    const existing = await ResourceLockModel.exists({
      resourceId,
    });

    if (!existing) {
      throw error;
    }
  }
}

export async function acquireResourceLock(
  resourceId: string,
  session: ClientSession,
): Promise<void> {
  if (!session.inTransaction()) {
    throw new Error('Resource lock requires an active transaction');
  }

  const result = await ResourceLockModel.updateOne(
    { resourceId },
    {
      $inc: {
        version: 1,
      },
    },
    { session },
  ).exec();

  if (result.matchedCount !== 1) {
    throw new ServiceUnavailableError('Resource reservation lock is unavailable');
  }
}
