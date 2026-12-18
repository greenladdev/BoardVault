import { Router } from 'express';
import db from '../db.js';
import { getBGGDetails } from '../services/bgg.js';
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

// DELETE /api/games/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'Game ID');
  const { rowCount } = await db.query('DELETE FROM games WHERE id = $1', [id]);
  if (rowCount === 0) throw new HttpError(404, 'Game not found');
  res.status(204).end();
}));

export default router;
