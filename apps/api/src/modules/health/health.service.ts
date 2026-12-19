import process from 'node:process';

import { APP_NAME, APP_VERSION } from '../../constants/app.constants.js';

import { isMongoDBReady } from '../../database/mongodb.js';
import { isRedisReady } from '../../database/redis.js';

import type {
  ApplicationHealth,
  HealthDependencies,
  LivenessHealth,
  ReadinessHealth,
} from './health.types.js';

let acceptingTraffic = false;

export function setAcceptingTraffic(value: boolean): void {
  acceptingTraffic = value;
}

export function getApplicationHealth(): ApplicationHealth {
  return {
    status: 'healthy',
    service: APP_NAME,
    version: APP_VERSION,
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  };
}

export function getLiveness(): LivenessHealth {
  return {
    status: 'alive',
    timestamp: new Date().toISOString(),
  };
}

export async function getReadiness(): Promise<ReadinessHealth> {
  const [mongodbReady, redisReady] = await Promise.all([isMongoDBReady(), isRedisReady()]);

  const dependencies: HealthDependencies = {
    mongodb: mongodbReady ? 'up' : 'down',
    redis: redisReady ? 'up' : 'down',
  };

  const ready = acceptingTraffic && mongodbReady && redisReady;

  return {
    status: ready ? 'ready' : 'not_ready',
    timestamp: new Date().toISOString(),
    dependencies,
  };
}
