import { createHash, timingSafeEqual } from 'node:crypto';

export function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function compareTokenHash(token: string, storedHash: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(storedHash)) {
    return false;
  }

  const actualHash = Buffer.from(hashToken(token), 'hex');

  const expectedHash = Buffer.from(storedHash, 'hex');

  return timingSafeEqual(actualHash, expectedHash);
}
