import React, { useState } from 'react';
import { ArrowRight, Check, KeyRound, Phone, User } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ApiError,
  registerCustomer,
  requestCustomerOtp,
  verifyCustomerOtp,
} from '../lib/api';
import type { CustomerSnapshot } from '../types/loyalty';
import { STAMP_CLOTHING_MOTIFS, YosMonogram } from './ClothingIcons';

interface LandingAuthViewProps {
  onAuthenticated: (token: string, snapshot: CustomerSnapshot) => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/hero_yos_menswear_1796029766629.jpg';
const REWARD_IMAGE_SRC = '/src/assets/images/reward_bespoke_suite_1796029767983.jpg';
const HERO_STORE_VIDEO_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-11-30_at_3.57.42_PM_8fad79fc.mp4';
const PRIVILEGES_STORE_VIDEO_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-11-30_at_3.57.41_PM_3c1bfbf7.mp4';

export function LandingAuthView({ onAuthenticated }: LandingAuthViewProps) {
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');

  // Registration state
  const [fullName, setFullName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // OTP Login state
  const [loginMobile, setLoginMobile] = useState('');
  const [otpStep, setOtpStep] = useState<'phone' | 'verify'>('phone');
  const [otpCode, setOtpCode] = useState('');
  const [otpMeta, setOtpMeta] = useState<{
    maskedMobile: string;
    customerName: string;
    previewOtp?: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegLoading(true);
    try {
      const res = await registerCustomer(fullName, regMobile);
      onAuthenticated(res.token, res.data);
    } catch (err) {
      setRegError(
        err instanceof ApiError ? err.message : 'Unable to create your loyalty card.'
      );
    } finally {
      setRegLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await requestCustomerOtp(loginMobile);
      setOtpMeta({
        maskedMobile: res.maskedMobile,
        customerName: res.customerName,
        previewOtp: res.previewOtp,
      });
      setOtpStep('verify');
      setOtpCode('');
    } catch (err) {
      setLoginError(
        err instanceof ApiError ? err.message : 'Unable to send verification code.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await verifyCustomerOtp(loginMobile, otpCode);
      onAuthenticated(res.token, res.data);
    } catch (err) {
      setLoginError(
        err instanceof ApiError ? err.message : 'Verification failed. Please try again.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const scrollToAuth = (tab: 'register' | 'login') => {
    setAuthTab(tab);
    document.getElementById('member-access')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F8F7F4]">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0B0C]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-editorial text-xl font-semibold tracking-[0.16em] text-[#F8F7F4] whitespace-nowrap shrink-0 sm:text-2xl"
          >
            YOS MEN&apos;S WEAR
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#B8B5AD] md:flex">
            <a
              href="#member-access"
              className="transition-colors duration-150 hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              Stamp Card
            </a>
            <a
              href="#how-it-works"
              className="transition-colors duration-150 hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#privileges"
              className="transition-colors duration-150 hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              Privileges
            </a>
            <button
              type="button"
              onClick={() => scrollToAuth('login')}
              className="transition-colors duration-150 hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              Member Sign In
            </button>
          </nav>

          <button
            type="button"
            onClick={() => scrollToAuth('register')}
            className="min-h-[40px] rounded-lg bg-[#C9A24B] px-5 py-2 text-xs font-semibold tracking-wide text-[#0B0B0C] transition-colors duration-150 hover:bg-[#DFC070] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] whitespace-nowrap shrink-0"
          >
            Create Card
          </button>
        </div>
      </header>

      {/* Hero Split: Balanced 2-Column Editorial Layout */}
      <main id="top">
        <section id="member-access" className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Editorial Intro + Customer Registration / OTP Login */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-[#C9A24B]">
                  PRIVATE CLIENT LOYALTY
                </p>
                <h1
                  className="mt-3 font-editorial text-4xl leading-[1.08] font-semibold tracking-tight text-[#F8F7F4] sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Collect six tailored stamps. Unlock a YOS wardrobe privilege.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#B2AFA7]">
                  Register once with your mobile number to receive your personal YOS MEN&apos;S
                  WEAR digital stamp card. Every qualifying in-store purchase brings you closer
                  to a complimentary bespoke reward.
                </p>
              </div>

              {/* Clean Single-Elevation Auth Surface */}
              <div className="mt-8 rounded-xl border border-white/12 bg-[#141416] p-6 sm:p-7">
                {/* Interactive Segmented Control */}
                <div
                  className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B0B0C] p-1"
                  role="tablist"
                  aria-label="Member account options"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authTab === 'register'}
                    onClick={() => {
                      setAuthTab('register');
                      setRegError(null);
                    }}
                    className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      authTab === 'register'
                        ? 'bg-[#C9A24B] text-[#0B0B0C]'
                        : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authTab === 'login'}
                    onClick={() => {
                      setAuthTab('login');
                      setLoginError(null);
                    }}
                    className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                      authTab === 'login'
                        ? 'bg-[#C9A24B] text-[#0B0B0C]'
                        : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                    }`}
                  >
                    Member Sign In
                  </button>
                </div>

                {authTab === 'register' ? (
                  <form onSubmit={handleRegister} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="reg-fullname"
                        className="block text-xs font-medium text-[#D6D3CB]"
                      >
                        Full Name
                      </label>
                      <div className="relative mt-1.5">
                        <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                        <input
                          id="reg-fullname"
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Alexander Vance"
                          className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] transition-colors focus:border-[#C9A24B] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-mobile"
                        className="block text-xs font-medium text-[#D6D3CB]"
                      >
                        Mobile Number
                      </label>
                      <div className="relative mt-1.5">
                        <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                        <input
                          id="reg-mobile"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={regMobile}
                          onChange={(e) => setRegMobile(e.target.value)}
                          placeholder="+1 555 234 5678"
                          className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 font-mono text-sm text-[#F8F7F4] placeholder-[#686661] transition-colors focus:border-[#C9A24B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {regError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                      >
                        {regError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={regLoading}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors duration-150 hover:bg-[#DFC070] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                    >
                      <span>{regLoading ? 'Creating your card...' : 'Create Account'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <p className="text-center text-xs text-[#8E8B84]">
                      Each member receives one active digital stamp card · Instant activation
                    </p>
                  </form>
                ) : otpStep === 'phone' ? (
                  <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="login-mobile"
                        className="block text-xs font-medium text-[#D6D3CB]"
                      >
                        Registered Mobile Number
                      </label>
                      <div className="relative mt-1.5">
                        <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                        <input
                          id="login-mobile"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={loginMobile}
                          onChange={(e) => setLoginMobile(e.target.value)}
                          placeholder="Enter your registered number"
                          className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 font-mono text-sm text-[#F8F7F4] placeholder-[#686661] transition-colors focus:border-[#C9A24B] focus:outline-none"
                        />
                      </div>
                    </div>

                    {loginError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                      >
                        {loginError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors duration-150 hover:bg-[#DFC070] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                    >
                      <span>{loginLoading ? 'Sending code...' : 'Send Verification Code'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <p className="text-center text-xs text-[#8E8B84]">
                      Secure 6-digit one-time passcode verification
                    </p>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#A9A69E]">
                      <span>
                        Code sent for <strong className="text-[#F8F7F4]">{otpMeta?.customerName}</strong>{' '}
                        ({otpMeta?.maskedMobile})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('phone');
                          setLoginError(null);
                        }}
                        className="font-medium text-[#C9A24B] hover:text-[#E2C478] whitespace-nowrap"
                      >
                        Change number
                      </button>
                    </div>

                    {otpMeta?.previewOtp && (
                      <div className="flex items-center justify-between rounded-lg border border-[#C9A24B]/35 bg-[#C9A24B]/10 px-4 py-3 text-xs">
                        <span className="text-[#E2C478]">Your verification code:</span>
                        <span className="font-mono text-base font-semibold tracking-[0.22em] text-[#F8F7F4] tabular-nums">
                          {otpMeta.previewOtp}
                        </span>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="login-otp"
                        className="block text-xs font-medium text-[#D6D3CB]"
                      >
                        6-Digit Verification Code
                      </label>
                      <div className="relative mt-1.5">
                        <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                        <input
                          id="login-otp"
                          type="text"
                          inputMode="numeric"
                          pattern="\d{6}"
                          maxLength={6}
                          required
                          autoFocus
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="000000"
                          className="h-11 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 font-mono text-base tracking-[0.35em] text-[#F8F7F4] placeholder-[#55534E] transition-colors focus:border-[#C9A24B] focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>

                    {loginError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                      >
                        {loginError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading || otpCode.length !== 6}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-colors duration-150 hover:bg-[#DFC070] disabled:opacity-50"
                    >
                      <span>{loginLoading ? 'Verifying...' : 'Verify & Open Card'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column: Full-height Luxury Boutique Hero Visual + Interactive Preview */}
            <div className="relative flex min-h-[440px] flex-col justify-end overflow-hidden rounded-xl border border-white/12 bg-[#141416] lg:col-span-6 lg:h-full">
              <video
                src={HERO_STORE_VIDEO_SRC}
                poster={HERO_IMAGE_SRC}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="YOS MEN'S WEAR store interior showcase video"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              {/* Measured Contrast Scrim (>= 4.5:1 text legibility) */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090A] via-[#0B0B0C]/65 to-[#0B0B0C]/20" />

              {/* Signature Card Preview Overlay */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative m-6 rounded-xl border border-[#C9A24B]/40 bg-[#0F0F12]/90 p-5 backdrop-blur-md sm:m-7 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <YosMonogram className="h-8 w-8 text-[#C9A24B]" />
                    <div>
                      <p className="font-editorial text-lg font-semibold tracking-[0.14em] text-[#F8F7F4]">
                        YOS MEN&apos;S WEAR
                      </p>
                      <p className="text-xs text-[#A9A69E]">6-Stamp Digital Card Preview</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#E2C478] tabular-nums">4/6</span>
                </div>

                <div className="mt-5 grid grid-cols-6 gap-2.5">
                  {STAMP_CLOTHING_MOTIFS.map((motif, i) => {
                    const Icon = motif.Icon;
                    const filled = i < 4;
                    return (
                      <div
                        key={motif.label}
                        className={`relative flex aspect-square items-center justify-center rounded-full ${
                          filled
                            ? 'border border-[#E2C478] bg-gradient-to-br from-[#DFC070] to-[#A68334] text-[#0B0B0C]'
                            : 'border border-dashed border-[#383840] bg-[#18181D] text-[#666670]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {filled && (
                          <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#F8F7F4] text-[#0B0B0C]">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#9E7C31] to-[#E2C478]" />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 2: How It Works — Clean Architectural 3-Column Hairline Grid */}
        <section id="how-it-works" className="border-t border-white/10 bg-[#0E0E10]">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-[0.16em] text-[#C9A24B]">
                THE LOYALTY RITUAL
              </p>
              <h2
                className="mt-2 font-editorial text-3xl font-semibold text-[#F8F7F4] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Effortless rewards tailored to your wardrobe.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 divide-y divide-white/10 border-t border-b border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
              <div className="py-7 md:pr-8">
                <p className="font-mono text-xs text-[#C9A24B] tabular-nums">01.</p>
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Register Your Card
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A9A69E]">
                  Enter your full name and mobile number to activate your private digital stamp
                  card with six bespoke slots.
                </p>
              </div>

              <div className="py-7 md:px-8">
                <p className="font-mono text-xs text-[#C9A24B] tabular-nums">02.</p>
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Collect Verified Stamps
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A9A69E]">
                  Share your mobile number at checkout. Our store specialists verify and apply
                  each golden stamp in real time.
                </p>
              </div>

              <div className="py-7 md:pl-8">
                <p className="font-mono text-xs text-[#C9A24B] tabular-nums">03.</p>
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Redeem &amp; Begin Anew
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A9A69E]">
                  Complete all six stamps to unlock your YOS tailoring reward, preserve your
                  loyalty history, and open your next cycle.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Bespoke Privilege Showcase */}
        <section id="privileges" className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-white/12 bg-[#141416] lg:col-span-6">
              <video
                src={PRIVILEGES_STORE_VIDEO_SRC}
                poster={REWARD_IMAGE_SRC}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="YOS MEN'S WEAR showroom lighting showcase video"
                className="aspect-[4/3] w-full object-cover object-center"
              />
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.16em] text-[#C9A24B]">
                MEMBER PRIVILEGES
              </p>
              <h2
                className="mt-2 font-editorial text-3xl font-semibold text-[#F8F7F4] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Every visit permanently recorded. Never lose a paper card again.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#B2AFA7] sm:text-base">
                Your digital card lives securely in your YOS client profile—accessible anytime
                from iPhone, Android, tablet, or desktop with instant live stamp synchronization
                and complete reward history.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#E2C478] tabular-nums">
                    6
                  </p>
                  <p className="mt-1 text-xs text-[#A9A69E]">Initial stamp slots</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#F8F7F4] tabular-nums">
                    100%
                  </p>
                  <p className="mt-1 text-xs text-[#A9A69E]">PIN-verified stamps</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#F8F7F4] tabular-nums">
                    Live
                  </p>
                  <p className="mt-1 text-xs text-[#A9A69E]">Instant card updates</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
