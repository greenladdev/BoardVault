import { useState } from 'react';
import { api } from '../api/client';
import logo from '../assets/logo.svg';
import './LoginScreen.css';

export default function LoginScreen({ notice, onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.session.login(password);
      onLogin();
    } catch (err) {
      setError(err.status ? err.message : 'BoardVault’s server can’t be reached. Try again.');
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <h1><img src={logo} alt="BoardVault" width="250" height="58" /></h1>
      <form onSubmit={handleSubmit}>
        {notice && !error && <p className="login-notice" role="status">{notice}</p>}
        {/* Lets password managers save the login under a name. */}
        <input type="text" name="username" autoComplete="username" value="BoardVault" readOnly hidden />
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={password}
          aria-describedby={error ? 'login-error' : undefined}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p id="login-error" className="login-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-solid" disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </main>
  );
}
