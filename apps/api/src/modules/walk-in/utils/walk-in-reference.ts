import { randomBytes } from 'node:crypto';

export function generateWalkInReference(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replaceAll('-', '');

  const random = randomBytes(12).toString('hex').toUpperCase();

  return `WI-${date}-${random}`;
}
