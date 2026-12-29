import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageTransition } from '../animations/MotionPrimitives';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.fullName}`);
      navigate(user.roles?.includes('ROLE_ADMIN') && from === '/account' ? '/admin' : from, { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid email or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-[2rem] p-8 sm:p-10 border border-charcoal/10 shadow-editorial">
          <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Private Account</span>
          <h1 className="font-editorial text-4xl mt-2">Sign In</h1>
          <p className="text-sm text-charcoal-muted mt-2">
            Access your private order history, saved addresses, and wishlist.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs uppercase tracking-wider text-charcoal-muted">Password</label>
                <Link to="/forgot-password" className="text-xs text-burgundy hover:underline">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-charcoal-muted">
            New to VELORA?{' '}
            <Link to="/register" className="text-burgundy font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
