import { appPassword, isProduction } from './config.js'; // first: may stop startup before the database connects
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import gamesRouter from './routes/games.js';
import bggRouter from './routes/bgg.js';
import sessionRouter, { requireSession } from './routes/session.js';
import { errorHandler, HttpError } from './lib/errors.js';
import { tryAutoLogin } from './services/bggAuth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT ?? 3001;

// CORS only needed in development — production serves frontend from same origin
if (!isProduction) {
  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
}

app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/session', sessionRouter);

// Everything under /api from here on needs the owner's session.
app.use('/api', requireSession);
app.use('/api/games', gamesRouter);
app.use('/api/bgg', bggRouter);
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// Serve React frontend in production
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

app.use(errorHandler);

// Without a password, only accept connections from this computer.
app.listen(PORT, appPassword ? undefined : 'localhost', async () => {
  console.log(`BoardVault backend running on http://localhost:${PORT}`);
  await tryAutoLogin();
});
