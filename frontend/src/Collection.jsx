import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api/client';
import { EMPTY_FILTERS, categoryCounts, filterGames, pickRandom, sortGames } from './lib/games';
import FilterBar from './components/FilterBar';
import GameCard from './components/GameCard';
import GameDetail from './components/GameDetail';
import AddGameModal from './components/AddGameModal';
import RefreshLoginModal from './components/RefreshLoginModal';
import Toasts from './components/Toasts';
import logo from './assets/logo.svg';

const UNDO_MS = 7000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let nextToastId = 1;

/** The collection itself. onLogout is null when no password is set. */
export default function Collection({ onLogout }) {
  const [games, setGames] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'
  const [removedIds, setRemovedIds] = useState(() => new Set()); // hidden, but maybe not deleted yet
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState('title');
  const [detail, setDetail] = useState(null); // { game, picked }
  const [showAdd, setShowAdd] = useState(false);
  const [picking, setPicking] = useState(null); // { litId } during the reveal
  const [refreshing, setRefreshing] = useState(false);
  const [askRefreshLogin, setAskRefreshLogin] = useState(false);
  const [toasts, setToasts] = useState([]);
  const pendingRemoval = useRef(null); // { game, timer, toastId }

  const load = useCallback(() => {
    setStatus('loading');
    api.games
      .list()
      .then((list) => { setGames(list); setStatus('ready'); })
      .catch(() => setStatus('failed'));
  }, []);
  useEffect(load, [load]);

  const collection = useMemo(() => games.filter((g) => !removedIds.has(g.id)), [games, removedIds]);
  const shown = useMemo(() => sortGames(filterGames(collection, filters), sort), [collection, filters, sort]);
  const categories = useMemo(() => categoryCounts(collection, filters), [collection, filters]);
  const ownedIds = useMemo(() => new Set(collection.map((g) => String(g.bgg_id))), [collection]);
  const filtering = Object.values(filters).some((v) => v.trim());

  // ── Messages ───────────────────────────────────────────────────────────────

  function hideToast(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  function showToast(message, onUndo) {
    const id = nextToastId++;
    setToasts((prev) => [...prev, { id, message, onUndo }]);
    setTimeout(() => hideToast(id), UNDO_MS);
    return id;
  }

  // ── Removing ───────────────────────────────────────────────────────────────

  function restore(id) {
    setRemovedIds((prev) => new Set([...prev].filter((x) => x !== id)));
  }

  /** Delete the pending game from the server. Until this runs, removal can be undone. */
  async function commitRemoval() {
    const pending = pendingRemoval.current;
    if (!pending) return;
    pendingRemoval.current = null;
    clearTimeout(pending.timer);
    hideToast(pending.toastId);
    const { game } = pending;
    try {
      await api.games.delete(game.id);
    } catch (err) {
      if (err.status !== 404) {
        restore(game.id);
        showToast(`Couldn’t remove ${game.title}. It’s back in your collection.`);
        return;
      }
    }
    setGames((prev) => prev.filter((g) => g.id !== game.id));
    restore(game.id);
  }

  function undoRemoval() {
    const pending = pendingRemoval.current;
    if (!pending) return;
    pendingRemoval.current = null;
    clearTimeout(pending.timer);
    hideToast(pending.toastId);
    restore(pending.game.id);
  }

  function removeGame(game) {
    commitRemoval();
    setDetail(null);
    setRemovedIds((prev) => new Set(prev).add(game.id));
    pendingRemoval.current = {
      game,
      toastId: showToast(`${game.title} removed`, undoRemoval),
      timer: setTimeout(commitRemoval, UNDO_MS),
    };
  }

  // If the session ends, keep the game rather than deleting it later without an Undo on screen.
  useEffect(() => () => {
    clearTimeout(pendingRemoval.current?.timer);
    pendingRemoval.current = null;
  }, []);

  async function logOut() {
    await commitRemoval();
    try {
      await api.session.logout();
      onLogout();
    } catch {
      showToast('Couldn’t log out. Check your connection and try again.');
    }
  }

  // ── Adding ─────────────────────────────────────────────────────────────────

  async function addGame(bggId) {
    let game = pendingRemoval.current?.game;
    if (game && String(game.bgg_id) === String(bggId)) {
      undoRemoval(); // it is still on the server, so adding it again just restores it
    } else {
      game = await api.games.add(bggId);
      setGames((prev) => [...prev, game]);
    }
    setShowAdd(false);
    const hidden = filterGames([game], filters).length === 0;
    showToast(`${game.title} added${hidden ? ', but your filters are hiding it' : ''}`);
  }

  // ── Updating details ───────────────────────────────────────────────────────

  async function refreshDetails(justLoggedIn = false) {
    if (refreshing) return;
    setAskRefreshLogin(false);
    setRefreshing(true);
    try {
      const { total, games: updated } = await api.games.refresh();
      const byId = new Map(updated.map((g) => [g.id, g]));
      setGames((prev) => prev.map((g) => ({ ...g, ...byId.get(g.id) })));
      if (!updated.length) showToast('BoardGameGeek had no complexity or ratings for your games');
      else if (updated.length === total) showToast(`Details updated for ${total === 1 ? 'your game' : `all ${total} games`}`);
      else showToast(`Details updated for ${updated.length} of ${total} games. BoardGameGeek had none for the rest.`);
    } catch (err) {
      if (err.code === 'BGG_LOGIN_REQUIRED' && !justLoggedIn) setAskRefreshLogin(true);
      else if (err.code === 'BGG_LOGIN_REQUIRED') showToast('BoardGameGeek accepted your login but refused the update. Try again later.');
      else showToast(`Details weren’t updated. ${err.status ? err.message : 'BoardVault’s server can’t be reached.'}`);
    } finally {
      setRefreshing(false);
    }
  }

  // ── Picking ────────────────────────────────────────────────────────────────

  async function pick(excludeId = null) {
    if (picking) return;
    const game = pickRandom(shown, excludeId);
    if (!game) return;
    setDetail(null);

    if (shown.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const card = (g) => document.getElementById(`game-${g.id}`);
      const target = card(game);
      const nearby = shown.filter(
        (g) => g !== game && Math.abs(card(g).offsetTop - target.offsetTop) < window.innerHeight / 2
      );
      setPicking({ litId: null });
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      let lit = null;
      for (let i = 0; i < 9 && nearby.length; i++) {
        lit = pickRandom(nearby, lit?.id);
        setPicking({ litId: lit.id });
        await wait(70 + i * 16);
      }
      setPicking({ litId: game.id });
      await wait(520);
      setPicking(null);
    }
    setDetail({ game, picked: true });
  }

  let pickLabel = 'Pick for me';
  if (shown.length === 1) pickLabel = 'Pick this one';
  else if (filtering && shown.length) pickLabel = `Pick from these ${shown.length}`;

  const total = `${collection.length} ${collection.length === 1 ? 'game' : 'games'}`;
  const hasGames = status === 'ready' && collection.length > 0;

  return (
    <>
      <header className="app-header">
        <div className="page">
          <div className="header-top">
            <h1><img src={logo} alt="BoardVault" width="190" height="44" /></h1>
            <button type="button" className="btn btn-outline" onClick={() => setShowAdd(true)}>Add game</button>
          </div>
          {hasGames && (
            <FilterBar filters={filters} onChange={setFilters} categories={categories} inert={!!picking} />
          )}
        </div>
      </header>

      <main className="page">
        {status === 'loading' && <p className="message" role="status">Loading your collection…</p>}

        {status === 'failed' && (
          <div className="message" role="alert">
            <h2>Your collection didn’t load</h2>
            <p>BoardVault couldn’t reach its server. Your games are still saved.</p>
            <button type="button" className="btn btn-solid" onClick={load}>Try again</button>
          </div>
        )}

        {status === 'ready' && !collection.length && (
          <div className="message">
            <h2>Your collection is empty</h2>
            <p>Add a game by title, or paste its BoardGameGeek link.</p>
            <button type="button" className="btn btn-solid" onClick={() => setShowAdd(true)}>Add game</button>
          </div>
        )}

        {hasGames && (
          <>
            <div className="toolbar">
              <p className="count" role="status">
                {filtering ? `${shown.length} of ${total} ${shown.length === 1 ? 'fits' : 'fit'}` : total}
              </p>
              {filtering && (
                <button type="button" className="btn-link" disabled={!!picking} onClick={() => setFilters(EMPTY_FILTERS)}>
                  Clear filters
                </button>
              )}
              <label className="sort">
                <span>Sort by</span>
                <select value={sort} disabled={!!picking} onChange={(e) => setSort(e.target.value)}>
                  <option value="title">Title</option>
                  <option value="rating">Highest rated</option>
                  <option value="time">Shortest</option>
                  <option value="weight">Lightest</option>
                </select>
              </label>
              {/* aria-disabled during the reveal keeps focus here, so closing the result returns to it */}
              <button
                type="button"
                className="btn btn-pick toolbar-pick"
                disabled={!shown.length}
                aria-disabled={!!picking}
                onClick={(e) => {
                  e.currentTarget.focus(); // Safari doesn't focus clicked buttons
                  pick();
                }}
              >
                {pickLabel}
              </button>
            </div>

            {shown.length > 0 ? (
              <div className={`game-grid ${picking ? 'picking' : ''}`} inert={picking ? '' : undefined}>
                {shown.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    lit={picking?.litId === game.id}
                    onOpen={(g) => setDetail({ game: g, picked: false })}
                  />
                ))}
              </div>
            ) : (
              <div className="message">
                <h2>No games fit these filters</h2>
                <p>Try more time, a different player count or another category.</p>
                <button type="button" className="btn btn-solid" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="page app-footer">
        {hasGames && (
          // aria-disabled keeps focus here while it runs
          <button type="button" className="btn-link" aria-disabled={refreshing} onClick={() => refreshDetails()}>
            {refreshing ? 'Updating game details…' : 'Update game details'}
          </button>
        )}
        {onLogout && <button type="button" className="btn-link" onClick={logOut}>Log out</button>}
      </footer>

      {detail && (
        <GameDetail
          game={detail.game}
          picked={detail.picked}
          onPickAgain={shown.length > 1 ? () => pick(detail.game.id) : null}
          onRemove={removeGame}
          onClose={() => setDetail(null)}
        />
      )}
      {showAdd && <AddGameModal ownedIds={ownedIds} onAdd={addGame} onClose={() => setShowAdd(false)} />}
      {askRefreshLogin && (
        <RefreshLoginModal onConnected={() => refreshDetails(true)} onClose={() => setAskRefreshLogin(false)} />
      )}
      <Toasts toasts={toasts} />
    </>
  );
}
