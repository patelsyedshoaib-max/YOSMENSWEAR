import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, Phone, ShieldCheck, User } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ApiError,
  bootstrapAdminAccount,
  loginAdminAccount,
  verifyAdminGatePin,
} from '../lib/api';
import type { AdminUser } from '../types/loyalty';
import { YosMonogram } from './ClothingIcons';

interface AdminAuthFlowProps {
  onAdminAuthenticated: (token: string, admin: AdminUser) => void;
  onCancel: () => void;
}

export function AdminAuthFlow({
  onAdminAuthenticated,
  onCancel,
}: AdminAuthFlowProps) {
  // Step 1: Security PIN Gate (required before opening Owner Login / One-Time Setup)
  const [step, setStep] = useState<'pin-gate' | 'auth'>('pin-gate');
  const [pin, setPin] = useState('');
  const [gateToken, setGateToken] = useState<string | null>(null);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Step 2: One-Time Owner Registration fields
  const [displayName, setDisplayName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2: Continuous Owner Login fields (Mobile Number or Username + Password)
  const [identifier, setIdentifier] = useState('');

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setPinLoading(true);
    try {
      const res = await verifyAdminGatePin(pin);
      setGateToken(res.gateToken);
      setAdminConfigured(res.adminConfigured);
      setAuthError(null);
      setPassword('');
      setConfirmPassword('');
      setStep('auth');
    } catch (err) {
      setPinError(
        err instanceof ApiError ? err.message : 'Incorrect Security PIN.'
      );
      setPin('');
    } finally {
      setPinLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gateToken) return;
    setAuthError(null);
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await bootstrapAdminAccount(gateToken, {
        displayName: displayName.trim() || 'Store Owner',
        mobileNumber: mobileNumber.trim(),
        username: username.trim() || undefined,
        password,
      });
      setAdminConfigured(true);
      onAdminAuthenticated(res.token, res.admin);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setAdminConfigured(true);
      }
      setAuthError(
        err instanceof ApiError ? err.message : 'Unable to register owner account.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gateToken) return;
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await loginAdminAccount(gateToken, {
        identifier: identifier.trim(),
        password,
      });
      onAdminAuthenticated(res.token, res.admin);
    } catch (err) {
      setAuthError(
        err instanceof ApiError
          ? err.message
          : 'Invalid mobile number / username or password.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0B0C] px-6 py-12 text-[#F8F7F4]">
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onCancel}
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[#A9A69E] transition-colors hover:text-[#F8F7F4]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Storefront</span>
        </button>

        <motion.div
          key={`${step}-${adminConfigured ? 'login' : 'register'}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-xl border border-white/12 bg-[#141416]"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A24B]/70 to-transparent" />

          <div className="p-7 sm:p-8">
            <div className="flex items-center gap-3">
              <YosMonogram className="h-9 w-9 text-[#C9A24B]" />
              <div>
                <p className="font-editorial text-lg font-semibold tracking-[0.16em] text-[#F8F7F4]">
                  YOS MEN&apos;S WEAR
                </p>
                <p className="text-xs text-[#9E9B93]">Store Owner Portal</p>
              </div>
            </div>

            {step === 'pin-gate' ? (
              <form onSubmit={handlePinSubmit} className="mt-7 space-y-5">
                <div>
                  <h1 className="font-editorial text-3xl font-semibold text-[#F8F7F4]">
                    Security PIN Required
                  </h1>
                  <p className="mt-1.5 text-sm text-[#A9A69E]">
                    Enter the store Security PIN to unlock the owner portal.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="admin-gate-pin"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Security PIN
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="admin-gate-pin"
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      required
                      maxLength={12}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="••••"
                      className="h-12 w-full rounded-lg border border-white/15 bg-[#0B0B0C] pr-4 pl-10 font-mono text-lg tracking-[0.45em] text-[#F8F7F4] placeholder-[#55534E] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                {pinError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    {pinError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pinLoading || pin.length < 4}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC070] disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{pinLoading ? 'Verifying PIN...' : 'Unlock Owner Portal'}</span>
                </button>
              </form>
            ) : !adminConfigured ? (
              /* ONE-TIME STORE OWNER REGISTRATION (permanently locked after first registration) */
              <form onSubmit={handleBootstrap} className="mt-7 space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#C9A24B]">
                    One-Time Setup · Registration locks permanently after completion
                  </p>
                  <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F8F7F4]">
                    Register Store Owner
                  </h1>
                  <p className="mt-1.5 text-sm text-[#A9A69E]">
                    Register your owner account once. Every time after this, sign in using
                    your mobile number (or username) and password.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="bootstrap-name"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Owner Full Name
                  </label>
                  <input
                    id="bootstrap-name"
                    type="text"
                    required
                    autoFocus
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Store Owner"
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] px-3.5 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bootstrap-mobile"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Owner Mobile Number
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="bootstrap-mobile"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="e.g. 8880813223"
                      className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 font-mono text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bootstrap-username"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Username <span className="text-[#8E8B84]">(optional)</span>
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="bootstrap-username"
                      type="text"
                      minLength={3}
                      maxLength={32}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. yosowner (or leave blank to use mobile)"
                      className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bootstrap-password"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Password (minimum 6 characters)
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="bootstrap-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Choose a strong password"
                      className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bootstrap-confirm"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="bootstrap-confirm"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] px-3.5 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="min-h-[44px] w-full rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC070] disabled:opacity-60"
                >
                  {authLoading
                    ? 'Registering Owner Account...'
                    : 'Register Owner & Enter Dashboard'}
                </button>
              </form>
            ) : (
              /* CONTINUOUS OWNER LOGIN (Every visit after one-time registration) */
              <form onSubmit={handleLogin} className="mt-7 space-y-4">
                <div>
                  <h1 className="font-editorial text-3xl font-semibold text-[#F8F7F4]">
                    Owner Sign In
                  </h1>
                  <p className="mt-1.5 text-sm text-[#A9A69E]">
                    Security PIN verified. Sign in with your registered mobile number (or
                    username) and password.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="admin-identifier"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Mobile Number or Username
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="admin-identifier"
                      type="text"
                      required
                      autoFocus
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. 8880813223 or username"
                      className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="admin-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="min-h-[44px] w-full rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC070] disabled:opacity-60"
                >
                  {authLoading ? 'Signing In...' : 'Sign In to Admin Dashboard'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
