/**
 * BGG Authentication Service
 *
 * BGG identifies a logged-in user by session cookies, which are kept in memory
 * only. Set BGG_USERNAME and BGG_PASSWORD to log in automatically at startup.
 *
 * Never log or return cookie values, passwords or BGG's login response body.
 */
import { BggError } from '../lib/errors.js';
import { bggFetch } from './bggFetch.js';

const BGG_LOGIN_URL = 'https://boardgamegeek.com/login/api/v1';

let sessionCookies = '';

export const isAuthenticated = () => sessionCookies !== '';
export const getCookieJar = () => sessionCookies;
export function clearSession() { sessionCookies = ''; }

const cookiePairs = (res) => res.headers.getSetCookie().map((c) => c.split(';')[0]);

export async function loginBGG(username, password) {
  // BGG hands out an initial SessionID that the login request should carry.
  const initial = await bggFetch(BGG_LOGIN_URL, {
    headers: { Origin: 'https://boardgamegeek.com' },
  }).then(cookiePairs, () => []);

  const res = await bggFetch(BGG_LOGIN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://boardgamegeek.com',
      Referer: 'https://boardgamegeek.com/login',
      ...(initial.length ? { Cookie: initial.join('; ') } : {}),
    },
    body: JSON.stringify({ credentials: { username, password } }),
  });

  const cookies = cookiePairs(res);
  const names = cookies.map((c) => c.split('=')[0]);
  console.log(`[BGG auth] status ${res.status}, cookies: ${names.join(', ') || 'none'}`);

  if ([400, 401, 403].includes(res.status)) {
    throw new BggError('BoardGameGeek didn’t accept that username and password', { status: 400 });
  }
  if (!res.ok || !names.includes('SessionID')) {
    throw new BggError('BoardGameGeek login is unavailable right now. Try again later.');
  }
  sessionCookies = [...initial, ...cookies].join('; ');
}

/** Non-fatal: without a login the app works, but title search does not. */
export async function tryAutoLogin() {
  const { BGG_USERNAME, BGG_PASSWORD } = process.env;
  if (!BGG_USERNAME || !BGG_PASSWORD) return;
  try {
    await loginBGG(BGG_USERNAME, BGG_PASSWORD);
    console.log('Logged in to BoardGameGeek');
  } catch (err) {
    console.warn(`BoardGameGeek auto-login failed: ${err.message}`);
  }
}
