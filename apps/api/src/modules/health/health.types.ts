export type HealthStatus = 'healthy' | 'unhealthy';

export type DependencyStatus = 'up' | 'down' | 'not_configured';

export interface HealthDependencies {
  mongodb: DependencyStatus;
  redis: DependencyStatus;
}

export interface ApplicationHealth {
  status: HealthStatus;
  service: string;
  version: string;
  timestamp: string;
  uptime: number;
}

export interface LivenessHealth {
  status: 'alive';
  timestamp: string;
}

export interface ReadinessHealth {
  status: 'ready' | 'not_ready';
  timestamp: string;
  dependencies: HealthDependencies;
}
