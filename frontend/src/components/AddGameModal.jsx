import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { parseAddInput } from '../lib/games';
import Dialog from './Dialog';
import BGGConnectForm from './BGGConnectForm';
import './AddGameModal.css';

/** Look up one game by BGG ID, giving an empty list when there is no such game. */
async function lookUpId(id) {
  try {
    return [await api.bgg.details(id)];
  } catch (err) {
    if (err.status === 404) return [];
    throw err;
  }
}

async function lookUp(input, connected) {
  if (input.kind === 'link') return lookUpId(input.id);
  if (input.kind === 'title') return api.bgg.search(input.text);

  // A number may be a BGG ID or a title such as "1830".
  const [byId, byTitle] = await Promise.allSettled([
    lookUpId(input.id),
    connected ? api.bgg.search(input.text) : Promise.resolve([]),
  ]);
  const found = [byId, byTitle].flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  if (!found.length) {
    const failed = [byId, byTitle].find((r) => r.status === 'rejected');
    if (failed) throw failed.reason;
  }
  return found.filter((g, i) => found.findIndex((x) => x.bggId === g.bggId) === i);
}

export default function AddGameModal({ ownedIds, onAdd, onClose }) {
  const [query, setQuery] = useState('');
  const [connected, setConnected] = useState(null); // null while unknown
  const [results, setResults] = useState(null); // null before a lookup
  const [askLogin, setAskLogin] = useState(false);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  useEffect(() => {
    api.bgg.status().then((s) => setConnected(s.authenticated)).catch(() => {});
  }, []);

  async function run(isConnected, justLoggedIn = false) {
    const input = parseAddInput(query);
    if (!input.text) return;
    const request = ++latest.current;
    setError('');
    setResults(null);
    setAskLogin(false);
    if (input.kind === 'badLink') {
      setError('That isn’t a link to a game on BoardGameGeek. Open the game’s page there and copy its address.');
      return;
    }
    if (input.kind === 'title' && isConnected === false) {
      setAskLogin(true);
      return;
    }
    setSearching(true);
    try {
      const found = await lookUp(input, isConnected);
      if (request !== latest.current) return;
      setResults(found);
      if (!found.length && input.kind === 'number' && !isConnected) setAskLogin(true);
    } catch (err) {
      if (request !== latest.current) return;
      if (err.code === 'BGG_LOGIN_REQUIRED') {
        setConnected(false);
        if (justLoggedIn) setError('BoardGameGeek accepted your login but refused the search. Paste the game’s link instead.');
        else setAskLogin(true);
      } else {
        setError(err.message);
      }
    } finally {
      if (request === latest.current) setSearching(false);
    }
  }

  async function add(bggId) {
    setError('');
    setAdding(bggId);
    try {
      await onAdd(bggId);
    } catch (err) {
      setError(err.message);
      setAdding(null);
    }
  }

  return (
    <Dialog labelledBy="add-title" className="add-dialog" onClose={onClose}>
      <div className="add-body">
        <h2 id="add-title">Add a game</h2>
        <form className="add-form" onSubmit={(e) => { e.preventDefault(); run(connected); }}>
          <label htmlFor="add-query">Title or BoardGameGeek link</label>
          <div className="add-row">
            <input id="add-query" autoComplete="off" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" className="btn btn-solid" disabled={searching || !query.trim()}>Search</button>
          </div>
        </form>

        <div aria-live="polite">
          {searching && <p className="add-note">Searching BoardGameGeek…</p>}
          {error && <p className="form-error">{error}</p>}
          {results?.length === 0 && (
            <p className="add-note">No games found. Check the spelling, or paste the game’s BoardGameGeek link.</p>
          )}
          {results?.length > 0 && (
            <>
              <ul className="add-results">
                {results.map((g) => (
                  <li key={g.bggId}>
                    {g.thumbnail && <img src={g.thumbnail} alt="" />}
                    <span className="add-result-title">
                      {g.title}
                      {g.yearPublished > 0 && <small>{g.yearPublished}</small>}
                    </span>
                    {ownedIds.has(String(g.bggId)) ? (
                      <small>In your collection</small>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-solid"
                        aria-label={`Add ${g.title}`}
                        disabled={adding != null}
                        onClick={() => add(g.bggId)}
                      >
                        {adding === g.bggId ? 'Adding…' : 'Add'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {connected === false && (
                <p className="add-note">
                  You’re not logged in to BoardGameGeek, so rating and complexity will be missing.
                </p>
              )}
            </>
          )}
        </div>

        {askLogin && (
          <BGGConnectForm
            intro="Log in to BoardGameGeek to search by title. Pasting a game’s link works without it."
            submitLabel="Log in and search"
            onConnected={() => { setConnected(true); run(true, true); }}
          />
        )}
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn btn-outline" onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}
