import React, { useEffect, useState } from 'react';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';
import { api, ApiClientError } from '../../lib/api';
import type { MeDto } from '../../lib/types';
import { Modal } from '../../components/ui/Modal';

type AuthStep = 'login' | 'register' | 'verify' | 'forgot' | 'reset';

export function AuthModal() {
  const { authModalOpen, authModalMode, closeAuthModal, setUser, consumeOnSuccess } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<AuthStep>(authModalMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1995-01-01');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [code, setCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (authModalOpen) {
      setStep(authModalMode);
      setError(null);
      setDevCodeHint(null);
    }
  }, [authModalOpen, authModalMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ user: MeDto }>('/auth/login', { email, password });
      setUser(res.user);
      showToast(`Welcome back, ${res.user.profile?.displayName ?? 'neighbour'}.`);
      consumeOnSuccess();
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'EMAIL_UNVERIFIED') {
        setStep('verify');
        setError('Please verify your email to continue.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ status: string; devCode?: string }>('/auth/register', {
        email,
        password,
        displayName,
        username,
        dateOfBirth,
        acceptTerms,
      });
      if (res.devCode) {
        setDevCodeHint(res.devCode);
        setCode(res.devCode);
      }
      setStep('verify');
      showToast('Verification code sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ user: MeDto }>('/auth/verify', { email, code });
      setUser(res.user);
      showToast('Email verified! Welcome to MakeVillage.');
      consumeOnSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code');
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ status: string; devCode?: string }>('/auth/password/forgot', {
        email,
      });
      if (res.devCode) {
        setDevCodeHint(res.devCode);
        setCode(res.devCode);
      }
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post('/auth/password/reset', { email, code, newPassword: password });
      showToast('Password updated. You can now sign in.');
      setStep('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = () => {
    setEmail('alex@makevillage.local');
    setPassword('Password123!');
  };

  return (
    <Modal
      open={authModalOpen}
      onClose={closeAuthModal}
      subtitle="MAKEVILLAGE"
      title={
        step === 'login'
          ? 'Welcome back.'
          : step === 'register'
            ? 'Join your neighbourhood.'
            : step === 'verify'
              ? 'Check your email.'
              : 'Reset your password.'
      }
    >
      {error && (
        <div
          className="mb-4 px-4 py-3 rounded-xl border text-sm"
          style={{
            borderColor: 'var(--mv-danger)',
            color: 'var(--mv-danger)',
            backgroundColor: 'var(--mv-bg)',
          }}
        >
          {error}
        </div>
      )}

      {devCodeHint && (step === 'verify' || step === 'reset') && (
        <div
          className="mb-4 px-4 py-3 rounded-xl border text-xs"
          style={{
            borderColor: 'var(--mv-olive)',
            backgroundColor: 'var(--mv-bg-2)',
            color: 'var(--mv-ink)',
          }}
        >
          <strong>Local dev verification code:</strong> {devCodeHint}
        </div>
      )}

      {step === 'login' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--mv-border)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--mv-border)' }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={fillDemo}
              className="underline cursor-pointer"
              style={{ color: 'var(--mv-terra)' }}
            >
              Use demo account
            </button>
            <button
              type="button"
              onClick={() => setStep('forgot')}
              className="underline cursor-pointer"
              style={{ color: 'var(--mv-body)' }}
            >
              Forgot password?
            </button>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="text-center text-xs pt-2" style={{ color: 'var(--mv-body)' }}>
            New to MakeVillage?{' '}
            <button
              type="button"
              onClick={() => setStep('register')}
              className="font-semibold underline cursor-pointer"
              style={{ color: 'var(--mv-ink)' }}
            >
              Create an account
            </button>
          </p>
        </form>
      )}

      {step === 'register' && (
        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                Display name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                Username
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="alex_morgan"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
              style={{ borderColor: 'var(--mv-border)' }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                Password (10+ chars)
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                Date of birth (18+)
              </label>
              <input
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
          </div>
          <label className="flex items-start gap-2.5 text-xs cursor-pointer pt-1" style={{ color: 'var(--mv-body)' }}>
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5"
            />
            <span>I confirm I am 18 or older and agree to MakeVillage community guidelines.</span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {busy ? 'Creating account…' : 'Create account'}
          </button>
          <p className="text-center text-xs pt-1" style={{ color: 'var(--mv-body)' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => setStep('login')}
              className="font-semibold underline cursor-pointer"
              style={{ color: 'var(--mv-ink)' }}
            >
              Sign in
            </button>
          </p>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerify} className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--mv-body)' }}>
            Enter the 6-digit verification code sent to <strong>{email}</strong>.
          </p>
          <input
            type="text"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="w-full px-4 py-3 rounded-lg border text-center text-xl tracking-[0.35em] font-semibold bg-transparent"
            style={{ borderColor: 'var(--mv-border)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {busy ? 'Verifying…' : 'Verify & continue'}
          </button>
        </form>
      )}

      {step === 'forgot' && (
        <form onSubmit={handleForgot} className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--mv-body)' }}>
            Enter your email address and we will send you a 6-digit reset code.
          </p>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--mv-border)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {busy ? 'Sending…' : 'Send reset code'}
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleReset} className="space-y-4">
          <input
            type="text"
            required
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="6-digit code"
            className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--mv-border)' }}
          />
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (10+ characters)"
            className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
            style={{ borderColor: 'var(--mv-border)' }}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {busy ? 'Updating…' : 'Reset password'}
          </button>
        </form>
      )}
    </Modal>
  );
}
