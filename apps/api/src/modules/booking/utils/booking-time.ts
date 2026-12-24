import { CLUB_DEFAULTS, DAY_OF_WEEK } from '@goodshotclub/shared';

import type { DayOfWeek } from '@goodshotclub/shared';

import {
  bookingDateSchema,
  bookingTimeSchema,
  bookingDurationSchema,
} from '@goodshotclub/validation';

import { BadRequestError } from '../../../errors/http.errors.js';

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const IST_OFFSET = '+05:30';

const WEEKDAYS: readonly DayOfWeek[] = [
  DAY_OF_WEEK.SUNDAY,
  DAY_OF_WEEK.MONDAY,
  DAY_OF_WEEK.TUESDAY,
  DAY_OF_WEEK.WEDNESDAY,
  DAY_OF_WEEK.THURSDAY,
  DAY_OF_WEEK.FRIDAY,
  DAY_OF_WEEK.SATURDAY,
];

const localDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLUB_DEFAULTS.TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const localTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: CLUB_DEFAULTS.TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function ensureValidDate(date: Date): void {
  if (!Number.isFinite(date.getTime())) {
    throw new BadRequestError('Invalid date or time');
  }
}

export function getClubLocalDate(date: Date = new Date()): string {
  ensureValidDate(date);

  const parts = localDateFormatter.formatToParts(date);

  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new BadRequestError('Unable to determine club date');
  }

  return `${year}-${month}-${day}`;
}

export function getClubLocalTime(date: Date): string {
  ensureValidDate(date);

  return localTimeFormatter.format(date);
}

export function clubDateTimeToUtc(date: string, time: string): Date {
  const validDate = bookingDateSchema.parse(date);
  const validTime = bookingTimeSchema.parse(time);

  const result = new Date(`${validDate}T${validTime}:00${IST_OFFSET}`);

  ensureValidDate(result);

  return result;
}

export function addMinutes(date: Date, minutes: number): Date {
  ensureValidDate(date);

  if (!Number.isSafeInteger(minutes)) {
    throw new BadRequestError('Invalid minute value');
  }

  const result = new Date(date.getTime() + minutes * MINUTE_MS);

  ensureValidDate(result);

  return result;
}

export function getBookingInterval(
  date: string,
  startTime: string,
  durationMinutes: number,
): {
  startAt: Date;
  endAt: Date;
} {
  const duration = bookingDurationSchema.parse(durationMinutes);

  const startAt = clubDateTimeToUtc(date, startTime);
  const endAt = addMinutes(startAt, duration);

  return { startAt, endAt };
}

export function getClubDayOfWeek(date: string): DayOfWeek {
  const validDate = bookingDateSchema.parse(date);

  const calendarDate = new Date(`${validDate}T00:00:00.000Z`);

  ensureValidDate(calendarDate);

  const day = WEEKDAYS[calendarDate.getUTCDay()];

  if (!day) {
    throw new BadRequestError('Invalid day of week');
  }

  return day;
}

export function addCalendarDays(date: string, days: number): string {
  const validDate = bookingDateSchema.parse(date);

  if (!Number.isSafeInteger(days)) {
    throw new BadRequestError('Invalid calendar day value');
  }

  const calendarDate = new Date(`${validDate}T00:00:00.000Z`);

  const result = new Date(calendarDate.getTime() + days * DAY_MS);

  ensureValidDate(result);

  return bookingDateSchema.parse(result.toISOString().slice(0, 10));
}

export function getClubDayBounds(date: string): {
  startAt: Date;
  endAt: Date;
} {
  return {
    startAt: clubDateTimeToUtc(date, '00:00'),
    endAt: clubDateTimeToUtc(addCalendarDays(date, 1), '00:00'),
  };
}

export function intervalsOverlap(
  firstStart: Date,
  firstEnd: Date,
  secondStart: Date,
  secondEnd: Date,
): boolean {
  ensureValidDate(firstStart);
  ensureValidDate(firstEnd);
  ensureValidDate(secondStart);
  ensureValidDate(secondEnd);

  if (firstStart.getTime() >= firstEnd.getTime() || secondStart.getTime() >= secondEnd.getTime()) {
    throw new BadRequestError('Invalid time interval');
  }

  return firstStart.getTime() < secondEnd.getTime() && firstEnd.getTime() > secondStart.getTime();
}
