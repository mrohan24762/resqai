import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(searchParams.get('expired') ? 'Your session expired. Please log in again.' : '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'emergency_authority') {
        navigate('/authority/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to login. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-900">
      <div className="max-w-md w-full bg-slate-950 p-8 rounded-2xl border border-slate-800 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-red-600/20 text-red-500 rounded-xl mb-3 border border-red-500/30">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">ResQMap Portal Access</h2>
          <p className="text-sm text-slate-400 mt-1">Sign in with your role-authorized credentials</p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-950/80 border border-red-800 rounded-lg flex items-center space-x-2 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. citizen@resqmap.org"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg shadow-red-600/30 transition disabled:opacity-50 text-sm flex items-center justify-center space-x-2 mt-2"
          >
            {loading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="mt-8 pt-6 border-t border-slate-800">
          <p className="text-xs uppercase font-bold text-slate-400 tracking-wider text-center mb-3">
            1-Click Demo Accounts (Local Dev)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('citizen@resqmap.org', 'Citizen@123')}
              className="px-2 py-2 text-xs bg-slate-900 hover:bg-slate-800 text-sky-400 border border-sky-900/60 rounded font-medium transition"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@resqmap.org', 'Admin@123')}
              className="px-2 py-2 text-xs bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-900/60 rounded font-medium transition"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('authority@resqmap.org', 'Authority@123')}
              className="px-2 py-2 text-xs bg-slate-900 hover:bg-slate-800 text-rose-400 border border-rose-900/60 rounded font-medium transition"
            >
              Authority
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-slate-400">
          New citizen user?{' '}
          <Link to="/register" className="text-red-400 hover:underline font-medium">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
