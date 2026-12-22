/* eslint-disable no-console -- Standalone CLI script requires direct terminal output. */
import process from 'node:process';

import { createOwnerSchema } from '@goodshotclub/validation';

import { ACCOUNT_STATUS, USER_ROLE } from '@goodshotclub/shared';

import { connectMongoDB, disconnectMongoDB } from '../database/mongodb.js';

import { OwnerModel } from '../modules/auth/models/owner.model.js';

import { hashPassword } from '../modules/auth/services/password.service.js';

import { toOwnerProfile } from '../modules/auth/utils/owner.mapper.js';

async function readInput(): Promise<unknown> {
  process.stdin.setEncoding('utf8');

  let input = '';

  for await (const chunk of process.stdin) {
    input += chunk;

    if (input.length > 8192) {
      throw new Error('Input exceeds the allowed size');
    }
  }

  return JSON.parse(input) as unknown;
}

async function main(): Promise<void> {
  const input = await readInput();

  const result = createOwnerSchema.safeParse(input);

  if (!result.success) {
    console.error('Owner input validation failed');

    for (const issue of result.error.issues) {
      console.error(`${issue.path.join('.')}: ${issue.message}`);
    }

    process.exitCode = 1;
    return;
  }

  try {
    await connectMongoDB();

    await OwnerModel.createIndexes();

    const existingOwner = await OwnerModel.exists({
      role: USER_ROLE.OWNER,
    });

    if (existingOwner) {
      console.error('Owner account already exists. Creation refused.');

      process.exitCode = 1;
      return;
    }

    const passwordHash = await hashPassword(result.data.password);

    const owner = await OwnerModel.create({
      name: result.data.name,
      email: result.data.email,
      passwordHash,
      role: USER_ROLE.OWNER,
      status: ACCOUNT_STATUS.ACTIVE,
      passwordChangedAt: new Date(),
    });

    console.log('Owner account created successfully');

    console.log(toOwnerProfile(owner));
  } finally {
    await disconnectMongoDB();
  }
}

main().catch((error: unknown) => {
  console.error('Owner initialization failed', {
    errorName: error instanceof Error ? error.name : 'UnknownError',
  });

  process.exitCode = 1;
});
