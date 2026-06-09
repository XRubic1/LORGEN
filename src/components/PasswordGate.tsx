import { FormEvent, useState } from 'react';

interface PasswordGateProps {
  onLogin: (password: string) => boolean;
}

export function PasswordGate({ onLogin }: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const valid = onLogin(password);
    if (!valid) {
      setError('Incorrect password. Please try again.');
      setPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="app-shell">
      <div className="auth-card">
        <div className="mb-5 text-center">
          <div className="brand-mark mx-auto mb-3">TF</div>
          <h1 className="app-title">Release Letter Generator</h1>
          <p className="app-meta mt-1">TRU Funding LLC · Authorized access only</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="field-label">Password</span>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="Enter access password"
              autoFocus
              required
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading || !password} className="btn-primary w-full">
            {loading ? 'Verifying…' : 'Unlock Generator'}
          </button>
        </form>
      </div>
    </div>
  );
}
