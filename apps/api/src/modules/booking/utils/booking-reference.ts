import { randomBytes } from 'node:crypto';

import { getClubLocalDate } from './booking-time.js';

export function generateBookingReference(now: Date = new Date()): string {
  const date = getClubLocalDate(now).replaceAll('-', '');

  const randomPart = randomBytes(12).toString('hex').toUpperCase();

  return `GSC-${date}-${randomPart}`;
}
