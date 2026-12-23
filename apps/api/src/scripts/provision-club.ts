/* eslint-disable no-console -- Intentional CLI output for club provisioning. */
import { RESOURCE_TYPE, RESOURCE_STATUS } from '@goodshotclub/shared';

import { createResourceSchema } from '@goodshotclub/validation';

import { connectMongoDB, disconnectMongoDB } from '../database/mongodb.js';

import { ClubSettingsModel } from '../modules/club/models/club-settings.model.js';

import { initializeClubSettings } from '../modules/club/services/club-settings.service.js';

import { ResourceModel } from '../modules/resource/models/resource.model.js';

import { createResource } from '../modules/resource/services/resource.service.js';

const initialResources = [
  {
    name: 'Snooker Table 1',
    code: 'SNK-001',
    type: RESOURCE_TYPE.SNOOKER,
    displayOrder: 1,
  },
  {
    name: 'Pool Table 1',
    code: 'POL-001',
    type: RESOURCE_TYPE.POOL,
    displayOrder: 2,
  },
  {
    name: 'PlayStation 5 - 1',
    code: 'PS5-001',
    type: RESOURCE_TYPE.PS5,
    displayOrder: 3,
  },
] as const;

async function provisionResources(): Promise<void> {
  let created = 0;
  let skipped = 0;

  for (const definition of initialResources) {
    const existingResource = await ResourceModel.findOne({
      code: definition.code,
    });

    if (existingResource) {
      if (existingResource.type !== definition.type) {
        throw new Error(`Resource type mismatch for ${definition.code}`);
      }

      console.log(`SKIPPED: ${definition.code} already exists`);

      skipped++;
      continue;
    }

    const input = createResourceSchema.parse({
      ...definition,
      status: RESOURCE_STATUS.INACTIVE,
    });

    const resource = await createResource(input);

    console.log(`CREATED: ${resource.code} - ${resource.name}`);

    created++;
  }

  console.log(`Resources created: ${created}`);
  console.log(`Resources skipped: ${skipped}`);
}

async function main(): Promise<void> {
  try {
    await connectMongoDB();

    await ResourceModel.createIndexes();
    await ClubSettingsModel.createIndexes();

    const settings = await initializeClubSettings();

    console.log(`Club configuration ready: ${settings.clubName}`);

    await provisionResources();

    console.log('Club provisioning completed successfully');
  } finally {
    await disconnectMongoDB();
  }
}

main().catch((error: unknown) => {
  console.error('Club provisioning failed:', error instanceof Error ? error.name : 'UnknownError');

  process.exitCode = 1;
});
