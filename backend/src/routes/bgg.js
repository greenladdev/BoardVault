import { Router } from 'express';
import { searchBGG, getBGGDetails } from '../services/bgg.js';
import { loginBGG, isAuthenticated, clearSession } from '../services/bggAuth.js';
import { asyncHandler, HttpError, parseId } from '../lib/errors.js';

const router = Router();

// GET /api/bgg/status — auth status
router.get('/status', (_req, res) => {
  res.json({ authenticated: isAuthenticated() });
});

// POST /api/bgg/auth — login with BGG credentials
router.post('/auth', asyncHandler(async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    throw new HttpError(400, 'username and password are required');
  }
  await loginBGG(username, password);
  res.json({ authenticated: true });
}));

// DELETE /api/bgg/auth — logout
router.delete('/auth', (_req, res) => {
  clearSession();
  res.json({ authenticated: false });
});

// GET /api/bgg/search?q=
router.get('/search', asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q) throw new HttpError(400, 'Query is required');
  res.json(await searchBGG(q));
}));

// GET /api/bgg/details/:id
router.get('/details/:id', asyncHandler(async (req, res) => {
  res.json(await getBGGDetails(parseId(req.params.id, 'BGG ID')));
}));

export default router;
