import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ScreenId } from '../../types/store';

interface RegisterScreenProps {
  onRegisterSuccess: (email: string) => void;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegisterSuccess(email.trim() || 'seun@diranwears.com');
  };

  const handleQuickFill = () => {
    setFirstName('Oluwaseun');
    setLastName('Diran');
    setEmail('seun@diranwears.com');
    setPhone('+234 803 456 7890');
    setPassword('DemoPass2026!');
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
              placeholder="Oluwaseun"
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
            placeholder="seun@diranwears.com"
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
            required
            className="w-full bg-[var(--dw-bg)] border border-[var(--dw-border)] px-3 py-2.5 text-xs text-[var(--dw-text)] focus:outline-none focus:border-[var(--dw-accent)]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3.5 px-4 bg-[var(--dw-text)] text-[var(--dw-bg)] text-[11px] uppercase tracking-[0.2em] font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <span>Create Account</span>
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
