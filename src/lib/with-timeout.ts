/**
 * Rejects if `promise` does not settle within `ms`. The original promise keeps
 * running; callers use this to fail fast and fall back when an external
 * dependency (e.g. Redis) stalls instead of erroring.
 */
export function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
