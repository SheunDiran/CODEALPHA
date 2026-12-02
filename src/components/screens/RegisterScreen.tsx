import React, { useState } from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { ScreenId } from '../../types/store';

interface RegisterScreenProps {
  onRegisterSuccess: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegisterSuccess,
  onNavigate
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await onRegisterSuccess({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = () => {
    const suffix = Math.floor(100 + Math.random() * 900);
    setFirstName('Adebayo');
    setLastName('Diran');
    setEmail(`adebayo${suffix}@diranwears.com`);
    setPhone('+234 803 456 7890');
    setPassword('DemoPass2026!');
    setErrorMessage('');
  };

  return (
    <div className="max-w-md mx-auto px-5 py-14 sm:py-20 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--dw-accent)]">
          Client Profile
        </span>
        <h1 className="font-serif text-4xl text-[var(--dw-text)]">
          Create Account
        </h1>
        <p className="text-xs text-[var(--dw-text-muted)]">
          Save sizing preferences, manage Ikoyi studio pickups, and track every order.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-[var(--dw-surface)] p-6 sm:p-8 border border-[var(--dw-border)]"
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
              First Name
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Adebayo"
              required
              className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
              Last Name
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Diran"
              required
              className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            required
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 803 456 7890"
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.16em] text-[var(--dw-text-muted)] block">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            minLength={8}
            required
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-4 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center justify-center gap-2"
        >
          <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleQuickFill}
          className="w-full py-2.5 px-3 text-xs border border-dashed border-[var(--dw-border)] text-[var(--dw-text-muted)] hover:text-[var(--dw-text)] hover:border-[var(--dw-accent)] transition-colors"
        >
          Fill Sample Profile
        </button>
      </form>

      <div className="text-center text-xs text-[var(--dw-text-muted)]">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="text-[var(--dw-text)] font-medium underline underline-offset-4 hover:text-[var(--dw-accent)]"
        >
          Sign in
        </button>
      </div>
    </div>
  );
};
