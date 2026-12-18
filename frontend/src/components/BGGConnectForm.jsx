import { useState } from 'react';
import { api } from '../api/client';

export default function BGGConnectForm({ onConnected }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.bgg.login(username, password);
      onConnected();
    } catch (err) {
      setError(err.message.split('\n')[0]);
      setLoading(false);
    }
  }

  return (
    <form className="connect" onSubmit={handleSubmit}>
      <p>
        Log in to BoardGameGeek to search by title. Pasting a game’s link works without it.
        Your password is sent to BoardGameGeek and isn’t saved.
      </p>
      <label>
        BoardGameGeek username
        <input autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <label>
        Password
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-solid" disabled={loading}>
        {loading ? 'Logging in…' : 'Log in and search'}
      </button>
    </form>
  );
}
