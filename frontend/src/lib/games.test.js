import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_FILTERS, filterGames, categoryCounts, sortGames, complexityLevel,
  playersText, timeText, pickRandom, parseAddInput,
} from './games.js';

const game = (id, title, min_players, max_players, min_playtime, max_playtime, complexity, bgg_rating, categories = []) =>
  ({ id, title, min_players, max_players, min_playtime, max_playtime, complexity, bgg_rating, categories });

const GAMES = [
  game(1, 'Catan', 3, 4, 60, 120, 2.3, 7.1, ['Economic']),
  game(2, 'Codenames', 2, 8, 15, 15, 1.3, 7.5, ['Party', 'Word']),
  game(3, 'Mystery', null, null, null, null, null, null, ['Party']),
  game(4, 'Gloomhaven', 1, 4, 60, 120, 3.9, 8.5, ['Economic', 'Fantasy']),
  game(5, 'Zeroes', 0, 0, 0, 0, 0, 0),
];
const ids = (filters) => filterGames(GAMES, { ...EMPTY_FILTERS, ...filters }).map((g) => g.id);

test('no filters shows everything', () => assert.deepEqual(ids({}), [1, 2, 3, 4, 5]));
test('title search ignores case and spaces', () => assert.deepEqual(ids({ search: ' CAT ' }), [1]));
test('players keeps games with missing data', () => {
  assert.deepEqual(ids({ players: '5' }), [2, 3, 5]);
  assert.deepEqual(ids({ players: '1' }), [3, 4, 5]);
});
test('6+ needs support for at least six', () => {
  assert.deepEqual(ids({ players: '6' }), [2, 3, 5]);
  const big = [game(9, 'Eight only', 8, 10, 30, 30, 1, 6), game(10, 'No maximum', 2, null, 30, 30, 1, 6)];
  assert.equal(filterGames(big, { ...EMPTY_FILTERS, players: '6' }).length, 2);
});
test('time uses the minimum and keeps missing', () => assert.deepEqual(ids({ time: '30' }), [2, 3, 5]));
test('complexity keeps missing', () => assert.deepEqual(ids({ weight: '2' }), [2, 3, 5]));
test('filters combine', () => assert.deepEqual(ids({ players: '4', category: 'Economic', weight: '3' }), [1]));

test('category counts follow the other filters, most common first', () => {
  assert.deepEqual(categoryCounts(GAMES, EMPTY_FILTERS).map((c) => [c.name, c.count]),
    [['Economic', 2], ['Party', 2], ['Fantasy', 1], ['Word', 1]]);
  assert.deepEqual(categoryCounts(GAMES, { ...EMPTY_FILTERS, players: '5', category: 'Economic' }).map((c) => [c.name, c.count]),
    [['Party', 2], ['Word', 1], ['Economic', 0]]);
});

test('sorting puts missing values last, ties by title', () => {
  const order = (s) => sortGames(GAMES, s).map((g) => g.id);
  assert.deepEqual(order('title'), [1, 2, 4, 3, 5]);
  assert.deepEqual(order('rating'), [4, 2, 1, 3, 5]);
  assert.deepEqual(order('time'), [2, 1, 4, 3, 5]);
  assert.deepEqual(order('weight'), [2, 1, 4, 3, 5]);
});

test('complexity levels', () => {
  assert.deepEqual([2, 2.1, 3, 3.1, null, 0].map((complexity) => complexityLevel({ complexity })),
    ['Light', 'Medium', 'Medium', 'Heavy', null, null]);
});

test('ranges', () => {
  assert.equal(playersText(GAMES[0]), '3–4');
  assert.equal(timeText(GAMES[1]), '15 min');
  assert.equal(playersText(GAMES[4]), null);
  assert.equal(playersText({ min_players: 2, max_players: null }), '2');
});

test('pick covers every game and respects the exclusion', () => {
  const at = (r, ex) => pickRandom(GAMES, ex, () => r).id;
  assert.deepEqual([0, 0.2, 0.4, 0.6, 0.8].map((r) => at(r)), [1, 2, 3, 4, 5]);
  for (const r of [0, 0.3, 0.6, 0.99]) assert.notEqual(at(r, 3), 3);
  assert.equal(pickRandom([GAMES[0]], 1).id, 1);
  assert.equal(pickRandom([]), null);
});

test('add field input', () => {
  assert.deepEqual(parseAddInput(' https://boardgamegeek.com/boardgame/266192/wingspan '),
    { kind: 'link', id: '266192', text: 'https://boardgamegeek.com/boardgame/266192/wingspan' });
  assert.equal(parseAddInput('1830').kind, 'number');
  assert.equal(parseAddInput('7 Wonders').kind, 'title');
  assert.equal(parseAddInput('https://example.com/1').kind, 'badLink');
});
