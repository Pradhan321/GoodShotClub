import type { HelmetOptions } from 'helmet';

import { env } from './env.js';

export const helmetOptions: HelmetOptions = {
  strictTransportSecurity:
    env.NODE_ENV === 'production'
      ? {
          maxAge: 31_536_000,
          includeSubDomains: false,
          preload: false,
        }
      : false,
};
