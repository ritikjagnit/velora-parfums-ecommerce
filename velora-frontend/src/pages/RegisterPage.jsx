import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageTransition } from '../animations/MotionPrimitives';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/account';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    isAgeVerified: true,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      showToast('Account created. Welcome to VELORA.');
      navigate(from, { replace: true });
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white rounded-[2rem] p-8 sm:p-10 border border-charcoal/10 shadow-editorial">
          <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Join VELORA</span>
          <h1 className="font-editorial text-4xl mt-2">Create Account</h1>
          <p className="text-sm text-charcoal-muted mt-2">
            We collect only the essentials to keep your shopping experience private and seamless.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Mobile Number (Optional)</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-charcoal-muted mb-1.5">Password (min 8 chars)</label>
              <input
                type="password"
                minLength={8}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold hover:bg-burgundy-deep transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-charcoal-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-burgundy font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
