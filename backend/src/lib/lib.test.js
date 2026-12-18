import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoginLimit, createSessions, SESSION_MS } from './session.js';
import { parseId } from './errors.js';

const sessions = createSessions('correct horse');

test('password check', () => {
  assert.equal(sessions.checkPassword('correct horse'), true);
  assert.equal(sessions.checkPassword('correct horsf'), false);
  assert.equal(sessions.checkPassword(''), false);
});

test('sessions last 30 days and survive a restart', () => {
  const token = sessions.createToken(1000);
  assert.equal(createSessions('correct horse').isValid(token, 1000 + SESSION_MS - 1), true);
  assert.equal(sessions.isValid(token, 1000 + SESSION_MS), false);
});

test('changed password, altered and malformed tokens are rejected', () => {
  const token = sessions.createToken();
  const [expires, signature] = token.split('.');
  assert.equal(createSessions('another').isValid(token), false);
  for (const bad of [undefined, '', '.', expires, `${expires}.`, `.${signature}`, `${Number(expires) + 1}.${signature}`,
    `${expires}.${signature}x`, `${token}.x`, `NaN.${signature}`]) {
    assert.equal(sessions.isValid(bad), false, String(bad));
  }
});

test('login limit', () => {
  const limit = createLoginLimit({ max: 3, windowMs: 60_000 });
  limit.recordFailure(0);
  limit.recordFailure(10_000);
  assert.equal(limit.retryAfter(20_000), 0);
  limit.recordFailure(20_000);
  assert.equal(limit.retryAfter(20_000), 40);
  assert.equal(limit.retryAfter(60_000), 0);
  limit.recordFailure(60_000);
  assert.equal(limit.retryAfter(60_001), 0);
});

test('ids', () => {
  assert.equal(parseId('13', 'id'), 13);
  assert.equal(parseId(2147483647, 'id'), 2147483647);
  for (const bad of ['abc', '0', '-1', '1.5', '', undefined, null, {}, '1e3', ' 1', '2147483648', '99999999999']) {
    assert.throws(() => parseId(bad, 'id'), { status: 400 }, String(bad));
  }
});
