import { expirePendingBookings } from './booking-expiration.service.js';

import type { BookingExpirationResult } from './booking-expiration.service.js';

interface BookingExpirationSchedulerOptions {
  intervalMs?: number;
  batchSize?: number;

  onResult: (result: BookingExpirationResult) => void;

  onError: (error: unknown) => void;
}

export function startBookingExpirationScheduler(
  options: BookingExpirationSchedulerOptions,
): () => Promise<void> {
  const intervalMs = options.intervalMs ?? 60_000;

  const batchSize = options.batchSize ?? 100;

  if (!Number.isSafeInteger(intervalMs) || intervalMs < 1_000) {
    throw new RangeError('Invalid expiration scheduler interval');
  }

  if (!Number.isSafeInteger(batchSize) || batchSize < 1 || batchSize > 500) {
    throw new RangeError('Invalid expiration scheduler batch size');
  }

  let stopped = false;

  let running: Promise<void> | null = null;

  let timer: ReturnType<typeof setTimeout> | null = null;

  async function run(): Promise<void> {
    try {
      const result = await expirePendingBookings(batchSize);

      options.onResult(result);
    } catch (error: unknown) {
      options.onError(error);
    }
  }

  function schedule(): void {
    if (stopped) {
      return;
    }

    timer = setTimeout(() => {
      timer = null;

      running = run().finally(() => {
        running = null;

        schedule();
      });
    }, intervalMs);

    timer.unref();
  }

  running = run().finally(() => {
    running = null;

    schedule();
  });

  return async function stop(): Promise<void> {
    stopped = true;

    if (timer) {
      clearTimeout(timer);

      timer = null;
    }

    if (running) {
      await running;
    }
  };
}
