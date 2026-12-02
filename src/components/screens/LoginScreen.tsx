import React, { useState } from 'react';
import { ArrowRight, UserCheck, AlertCircle } from 'lucide-react';
import { ScreenId } from '../../types/store';

interface LoginScreenProps {
  onLoginSuccess: (email: string, password: string) => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
  isFromCheckout: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onNavigate,
  isFromCheckout
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await onLoginSuccess(email.trim(), password);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFillDemo = () => {
    setEmail('seun@diranwears.com');
    setPassword('DemoPass2026!');
    setErrorMessage('');
  };

  return (
    <div className="max-w-md mx-auto px-5 py-14 sm:py-20 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Client Account
        </span>
        <h1 className="font-serif text-4xl text-[var(--dw-text)]">
          Sign In
        </h1>
        <p className="text-xs text-[var(--dw-text-muted)]">
          Access your saved wardrobe pieces, order history, and studio pickup records.
        </p>
      </div>

      {isFromCheckout && (
        <div className="p-3.5 bg-[var(--dw-surface-subtle)] border border-[var(--dw-border)] text-xs text-[var(--dw-text)] flex items-center gap-2.5">
          <UserCheck className="w-4 h-4 text-[var(--dw-accent)] shrink-0" />
          <span>Your bag is saved. You will return straight to checkout after signing in.</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)]"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            required
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3.5 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="text-[11px] uppercase tracking-[0.18em] text-[var(--dw-text-muted)] block"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3.5 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-4 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
        >
          <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleQuickFillDemo}
          className="w-full py-2.5 px-3 text-xs border border-dashed border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] hover:border-[var(--dw-accent)] transition-colors"
        >
          Fill Demo Credentials (seun@diranwears.com)
        </button>
      </form>

      <div className="text-center text-xs text-[var(--dw-text-muted)]">
        New to Diran Wears?{' '}
        <button
          type="button"
          onClick={() => onNavigate('register')}
          className="text-[var(--dw-text)] font-medium underline underline-offset-4 hover:text-[var(--dw-accent)]"
        >
          Create an account
        </button>
      </div>
    </div>
  );
};
