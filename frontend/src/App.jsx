import { useCallback, useEffect, useState } from 'react';
import { api, onSessionEnd } from './api/client';
import Collection from './Collection';
import LoginScreen from './components/LoginScreen';
import './App.css';

/** Checks the session before showing, or even requesting, the collection. */
export default function App() {
  const [view, setView] = useState('checking'); // 'checking' | 'failed' | 'login' | 'open'
  const [passwordSet, setPasswordSet] = useState(false);
  const [notice, setNotice] = useState('');

  const check = useCallback(() => {
    setView('checking');
    api.session
      .get()
      .then(({ required, authenticated }) => {
        setPasswordSet(required);
        setView(authenticated ? 'open' : 'login');
      })
      .catch(() => setView('failed'));
  }, []);
  useEffect(check, [check]);

  useEffect(() => onSessionEnd(() => {
    setPasswordSet(true);
    setNotice('Your session has ended. Log in again to continue.');
    setView('login');
  }), []);

  if (view === 'checking') return <p className="page message" role="status">Opening BoardVault…</p>;

  if (view === 'failed') {
    return (
      <main className="page message" role="alert">
        <h2>BoardVault can’t be reached</h2>
        <p>Its server isn’t responding. Your games are still saved.</p>
        <button type="button" className="btn btn-solid" onClick={check}>Try again</button>
      </main>
    );
  }

  if (view === 'login') {
    return <LoginScreen notice={notice} onLogin={() => { setPasswordSet(true); setView('open'); }} />;
  }

  return <Collection onLogout={passwordSet ? () => { setNotice(''); setView('login'); } : null} />;
}
