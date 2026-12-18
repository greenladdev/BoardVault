import { Router } from 'express';
import db from '../db.js';
import { getBGGDetails, getBGGStats } from '../services/bgg.js';
import { asyncHandler, HttpError, parseId } from '../lib/errors.js';

const router = Router();
const UNIQUE_VIOLATION = '23505';
const alreadyAdded = () => new HttpError(409, 'Game already in collection');

// GET /api/games — list all games
router.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await db.query('SELECT * FROM games ORDER BY title ASC');
  res.json(rows);
}));

// POST /api/games — add a game by BGG ID
router.post('/', asyncHandler(async (req, res) => {
  const bggId = String(parseId(req.body?.bggId, 'bggId'));

  const existing = await db.query('SELECT id FROM games WHERE bgg_id = $1', [bggId]);
  if (existing.rows.length) throw alreadyAdded();

  const g = await getBGGDetails(bggId);

  try {
    const { rows } = await db.query(`
      INSERT INTO games
        (bgg_id, title, year_published, min_players, max_players,
         min_playtime, max_playtime, complexity, categories, mechanics,
         description, thumbnail, image, bgg_rating)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `, [
      g.bggId, g.title, g.yearPublished, g.minPlayers, g.maxPlayers,
      g.minPlaytime, g.maxPlaytime, g.complexity,
      JSON.stringify(g.categories), JSON.stringify(g.mechanics),
      g.description, g.thumbnail, g.image, g.bggRating,
    ]);
    res.status(201).json(rows[0]);
  } catch (err) {
    // Another request added the same game while this one was waiting for BGG.
    if (err.code === UNIQUE_VIOLATION) throw alreadyAdded();
    throw err;
  }
}));

// POST /api/games/refresh — update complexity and rating from BGG for every game
router.post('/refresh', asyncHandler(async (_req, res) => {
  const { rows: games } = await db.query("SELECT bgg_id FROM games WHERE bgg_id ~ '^[0-9]+$' ORDER BY id");
  const stats = await getBGGStats(games.map((g) => g.bgg_id));
  const found = [...stats].filter(([, s]) => s.bggRating != null || s.complexity != null);

  // One statement, so either every game is updated or none. Values BGG doesn't have are kept as they are.
  const { rows } = await db.query(`
    UPDATE games g
    SET complexity = COALESCE(s.complexity, g.complexity),
        bgg_rating = COALESCE(s.bgg_rating, g.bgg_rating)
    FROM unnest($1::text[], $2::float8[], $3::float8[]) AS s(bgg_id, complexity, bgg_rating)
    WHERE g.bgg_id = s.bgg_id
    RETURNING g.id, g.complexity, g.bgg_rating
  `, [
    found.map(([id]) => id),
    found.map(([, s]) => s.complexity),
    found.map(([, s]) => s.bggRating),
  ]);
  res.json({ total: games.length, games: rows });
}));

// DELETE /api/games/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'Game ID');
  const { rowCount } = await db.query('DELETE FROM games WHERE id = $1', [id]);
  if (rowCount === 0) throw new HttpError(404, 'Game not found');
  res.status(204).end();
}));

export default router;
