import { BggError } from '../lib/errors.js';

const TIMEOUT_MS = 15_000;

/** fetch for BGG: gives up after a while and reports network failures as BggError. */
export async function bggFetch(url, options = {}) {
  try {
    return await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    console.error('BGG request failed:', err.cause?.code ?? err.name);
    throw new BggError('BoardGameGeek can’t be reached right now. Try again later.');
  }
}
