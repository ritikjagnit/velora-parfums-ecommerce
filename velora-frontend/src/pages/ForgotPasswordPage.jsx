import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PageTransition } from '../animations/MotionPrimitives';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <PageTransition>
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-[2rem] p-8 sm:p-10 border border-charcoal/10 shadow-editorial">
          {sent ? (
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <h1 className="font-editorial text-3xl">Check Your Inbox</h1>
              <p className="text-sm text-charcoal-muted">
                If an account exists for <span className="font-medium text-charcoal">{email}</span>, password reset instructions will be sent when email dispatch is configured.
              </p>
              <Link to="/login" className="inline-block pt-2 text-xs uppercase tracking-widest text-burgundy font-semibold">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Account Recovery</span>
              <h1 className="font-editorial text-4xl mt-2">Reset Password</h1>
              <p className="text-sm text-charcoal-muted mt-2">
                Enter your email address and we will send you a secure reset link.
              </p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-ivory border border-charcoal/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-burgundy"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-burgundy text-ivory text-xs tracking-[0.16em] uppercase font-semibold"
                >
                  Send Reset Link
                </button>
              </form>
              <p className="mt-5 text-center text-xs">
                <Link to="/login" className="text-charcoal-muted hover:text-burgundy">
                  Return to Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
