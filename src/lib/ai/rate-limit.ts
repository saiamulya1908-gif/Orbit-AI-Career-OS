const requestBuckets = new Map<string, { count: number; resetAt: number }>();

const MAX_BUCKET_ENTRIES = 500;

function pruneExpiredBuckets(now: number): void {
  for (const [bucketKey, bucket] of requestBuckets.entries()) {
    if (now > bucket.resetAt) {
      requestBuckets.delete(bucketKey);
    }
  }
}

export function checkRateLimit(
  key: string,
  limit = 25,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();

  if (requestBuckets.size >= MAX_BUCKET_ENTRIES) {
    pruneExpiredBuckets(now);
  }

  const bucket = requestBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    requestBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - bucket.count) };
}

export function clearRateLimitBuckets(): void {
  requestBuckets.clear();
}

export function getRateLimitBucketCount(): number {
  return requestBuckets.size;
}
