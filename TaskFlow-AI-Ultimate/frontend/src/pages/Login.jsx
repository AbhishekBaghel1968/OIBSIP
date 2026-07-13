import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, ShieldAlert } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-slate-900 cyber:bg-cyber-dark font-sans">
      <div className="glass-panel w-full max-w-md rounded-2xl p-8 border shadow-xl bg-white dark:bg-slate-900">
        
        {/* Header Icon */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-400 to-pink-500 shadow-lg">
            <Zap className="h-6 w-6 text-white fill-white" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-800 dark:text-slate-100 cyber:text-cyan-400 cyber-glow-text">
            TaskFlow AI Ultimate
          </h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Log in to access your intelligent focus environment
          </p>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 cyber:text-purple-300">
              Email or Username
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. agent001 or mail@domain.com"
              className="mt-1 w-full rounded-lg border bg-transparent p-2.5 text-sm outline-none transition-all dark:border-slate-800 focus:border-cyan-400 dark:focus:border-cyan-400 text-slate-800 dark:text-slate-100"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 cyber:text-purple-300">
              Security Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border bg-transparent p-2.5 text-sm outline-none transition-all dark:border-slate-800 focus:border-cyan-400 dark:focus:border-cyan-400 text-slate-800 dark:text-slate-100"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-semibold text-white shadow hover:opacity-90 disabled:opacity-50 cyber:from-cyan-500 cyber:to-pink-500"
          >
            {loading ? 'Decrypting Credentials...' : 'Authenticate'}
          </button>
        </form>

        {/* Quick redirect footer */}
        <div className="mt-6 text-center text-xs text-slate-500">
          <span>Need a new portal account? </span>
          <Link to="/register" className="font-bold text-blue-600 dark:text-blue-400 cyber:text-pink-400">
            Register Agent Key
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
