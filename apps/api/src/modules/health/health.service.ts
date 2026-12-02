import process from 'node:process';

import { APP_NAME, APP_VERSION } from '../../constants/app.constants.js';

import type {
  ApplicationHealth,
  HealthDependencies,
  LivenessHealth,
  ReadinessHealth,
} from './health.types.js';

let acceptingTraffic = true;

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

export function getReadiness(): ReadinessHealth {
  const dependencies: HealthDependencies = {
    mongodb: 'not_configured',
    redis: 'not_configured',
  };

  return {
    status: acceptingTraffic ? 'ready' : 'not_ready',

    timestamp: new Date().toISOString(),

    dependencies,
  };
}
