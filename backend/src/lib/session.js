import { createHash, createHmac, scryptSync, timingSafeEqual } from 'crypto';

export const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const digest = (text) => createHash('sha256').update(text).digest();

/**
 * Stateless sessions: a token is an expiry time signed with a key derived from
 * the password. Sessions survive restarts, and changing the password ends them all.
 */
export function createSessions(password) {
  const key = scryptSync(password, 'boardvault-session-v1', 32);
  const passwordDigest = digest(password);
  const sign = (expires) => createHmac('sha256', key).update(expires).digest('base64url');

  return {
    checkPassword: (candidate) => timingSafeEqual(digest(candidate), passwordDigest),

    createToken(now = Date.now()) {
      const expires = String(now + SESSION_MS);
      return `${expires}.${sign(expires)}`;
    },

    isValid(token, now = Date.now()) {
      const [expires, signature, ...rest] = String(token ?? '').split('.');
      if (!/^\d+$/.test(expires) || !signature || rest.length) return false;
      return timingSafeEqual(digest(signature), digest(sign(expires))) && Number(expires) > now;
    },
  };
}

/** Counts failures across all clients in a fixed window that starts at the first failure. */
export function createLoginLimit({ max = 10, windowMs = 15 * 60 * 1000 } = {}) {
  let failures = 0;
  let endsAt = 0;

  return {
    /** Seconds until logins are allowed again, or 0 if they are allowed now. */
    retryAfter(now = Date.now()) {
      return failures >= max && now < endsAt ? Math.ceil((endsAt - now) / 1000) : 0;
    },
    recordFailure(now = Date.now()) {
      if (now >= endsAt) {
        failures = 0;
        endsAt = now + windowMs;
      }
      failures += 1;
    },
  };
}
