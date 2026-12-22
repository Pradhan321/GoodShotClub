import * as argon2 from 'argon2';

import { ARGON2_CONFIG } from '../../../constants/auth.constants.js';

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: ARGON2_CONFIG.MEMORY_COST,
    timeCost: ARGON2_CONFIG.TIME_COST,
    parallelism: ARGON2_CONFIG.PARALLELISM,
    hashLength: ARGON2_CONFIG.HASH_LENGTH,
  });
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return argon2.verify(passwordHash, password);
}

export function passwordNeedsRehash(passwordHash: string): boolean {
  return argon2.needsRehash(passwordHash, {
    memoryCost: ARGON2_CONFIG.MEMORY_COST,
    timeCost: ARGON2_CONFIG.TIME_COST,
    parallelism: ARGON2_CONFIG.PARALLELISM,
  });
}
