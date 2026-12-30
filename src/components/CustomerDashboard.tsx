import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Clock, LogOut, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  fetchCustomerProfile,
  formatDateTime,
  formatShortDate,
  subscribeToEvents,
} from '../lib/api';
import type { CustomerSnapshot } from '../types/loyalty';
import { DigitalStampCard } from './DigitalStampCard';

interface CustomerDashboardProps {
  token: string;
  initialSnapshot: CustomerSnapshot;
  onLogout: () => void;
}

export function CustomerDashboard({
  token,
  initialSnapshot,
  onLogout,
}: CustomerDashboardProps) {
  const [snapshot, setSnapshot] = useState<CustomerSnapshot>(initialSnapshot);
  const [refreshing, setRefreshing] = useState(false);
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const [justStamped, setJustStamped] = useState(false);
  const prevCardRef = useRef({
    currentStamps: initialSnapshot.card.currentStamps,
    stampLimit: initialSnapshot.card.stampLimit,
    cycleNumber: initialSnapshot.card.cycleNumber,
  });

  const refreshProfile = useCallback(
    async (announcement?: string, silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const res = await fetchCustomerProfile(token);
        const nextCard = res.data.card;
        const prev = prevCardRef.current;

        let derivedAnnouncement = announcement;
        if (nextCard.currentStamps > prev.currentStamps) {
          setJustStamped(true);
          setTimeout(() => setJustStamped(false), 1800);
          if (!derivedAnnouncement) {
            derivedAnnouncement =
              nextCard.currentStamps >= nextCard.stampLimit
                ? `Congratulations! Stamp ${nextCard.currentStamps}/${nextCard.stampLimit} unlocked your YOS reward.`
                : `New stamp recorded (${nextCard.currentStamps}/${nextCard.stampLimit}).`;
          }
        } else if (nextCard.stampLimit !== prev.stampLimit && !derivedAnnouncement) {
          derivedAnnouncement = `Your YOS stamp card capacity was expanded to ${nextCard.stampLimit} stamps.`;
        } else if (nextCard.cycleNumber !== prev.cycleNumber && !derivedAnnouncement) {
          derivedAnnouncement = `Reward redeemed! Your Cycle ${nextCard.cycleNumber} YOS Stamp Card is now active.`;
        }

        prevCardRef.current = {
          currentStamps: nextCard.currentStamps,
          stampLimit: nextCard.stampLimit,
          cycleNumber: nextCard.cycleNumber,
        };
        setSnapshot(res.data);

        if (derivedAnnouncement) {
          setLiveToast(derivedAnnouncement);
          setTimeout(() => setLiveToast(null), 5000);
        }
      } catch {
        // Keep current view if transient error
      } finally {
        if (!silent) setRefreshing(false);
      }
    },
    [token]
  );

  // Subscribe to real-time stamp updates via authenticated SSE stream (or silent poll on Netlify)
  useEffect(() => {
    const unsubscribe = subscribeToEvents(
      '/api/customer/stream',
      token,
      (eventName, data) => {
        if (eventName === 'card_updated') {
          const msg = typeof data.message === 'string' ? data.message : undefined;
          void refreshProfile(msg, true);
        }
      }
    );
    return unsubscribe;
  }, [token, refreshProfile]);

  const { customer, card, stampHistory, rewards } = snapshot;
  const remainingStamps = Math.max(0, card.stampLimit - card.currentStamps);
  const isRewardReady = card.currentStamps >= card.stampLimit || card.status === 'completed';

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F8F7F4]">
      {/* Top Bar Contract: 3 exact zones */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0B0C]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#my-card"
            className="font-editorial text-xl font-semibold tracking-[0.16em] text-[#F8F7F4] whitespace-nowrap shrink-0 sm:text-2xl"
          >
            YOS MEN&apos;S WEAR
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#B8B5AD] md:flex">
            <a
              href="#my-card"
              className="transition-colors hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              My Card
            </a>
            <a
              href="#stamp-history"
              className="transition-colors hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              Stamp History
            </a>
            <a
              href="#reward-history"
              className="transition-colors hover:text-[#F8F7F4] whitespace-nowrap shrink-0"
            >
              Rewards
            </a>
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#141416] px-4 py-2 text-xs font-medium text-[#F8F7F4] transition-colors duration-150 hover:border-[#C9A24B]/60 hover:text-[#E2C478] whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-12">
        {/* Real-Time Stamp Update Notification */}
        <AnimatePresence>
          {liveToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              role="status"
              className="mb-6 flex items-center gap-3 rounded-lg border border-[#C9A24B]/50 bg-[#C9A24B]/14 px-4 py-3 text-sm text-[#F8F7F4]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2C478]" />
              <span>{liveToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Customer Welcome Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#C9A24B]">
              PRIVATE MEMBER PORTAL
            </p>
            <h1 className="mt-1.5 font-editorial text-3xl font-semibold text-[#F8F7F4] sm:text-4xl">
              Welcome back, {customer.fullName}
            </h1>
            <p className="mt-1.5 font-mono text-xs text-[#A9A69E] tabular-nums">
              {customer.mobileNumber} · Member {customer.memberCode} · Joined{' '}
              {formatShortDate(customer.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshProfile()}
            disabled={refreshing}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 bg-[#141416] px-4 py-2 text-xs font-medium text-[#D6D3CB] transition-colors hover:border-[#C9A24B]/50 hover:text-[#F8F7F4] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Card'}</span>
          </button>
        </div>

        {/* Digital Stamp Card Hero */}
        <section id="my-card" className="mt-8">
          <DigitalStampCard
            customer={customer}
            card={card}
            justStamped={justStamped}
          />
        </section>

        {/* Clean 4-Metric Architectural Strip (Zero nested card clutter, tabular numbers) */}
        <section
          aria-label="Loyalty summary metrics"
          className="mt-8 grid grid-cols-2 divide-x divide-y divide-white/10 rounded-xl border border-white/10 bg-[#141416] sm:grid-cols-4 sm:divide-y-0"
        >
          <div className="p-5">
            <p className="text-xs text-[#9E9B93]">Active Stamps</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#E2C478] tabular-nums">
              {card.currentStamps} / {card.stampLimit}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#9E9B93]">Remaining Stamps</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#F8F7F4] tabular-nums">
              {remainingStamps}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#9E9B93]">Lifetime Stamps</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#F8F7F4] tabular-nums">
              {card.totalLifetimeStamps}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-[#9E9B93]">Reward Status</p>
            <p
              className={`mt-2 text-base font-semibold ${
                isRewardReady ? 'text-[#E2C478]' : 'text-[#F8F7F4]'
              }`}
            >
              {isRewardReady ? 'Reward Ready' : 'In Progress'}
            </p>
          </div>
        </section>

        {/* Two-Column History Grid: Stamp Timeline & Completed Reward History */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Personal Stamp History */}
          <section
            id="stamp-history"
            className="rounded-xl border border-white/10 bg-[#141416] p-6 lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Stamp History
                </h2>
                <p className="text-xs text-[#9E9B93]">
                  Verified in-store stamp activity on your card
                </p>
              </div>
              <span className="font-mono text-xs text-[#A9A69E] tabular-nums">
                {stampHistory.length} records
              </span>
            </div>

            {stampHistory.length === 0 ? (
              <div className="py-10 text-center">
                <Clock className="mx-auto h-6 w-6 text-[#5E5D58]" />
                <p className="mt-3 text-sm font-medium text-[#D6D3CB]">No stamps yet</p>
                <p className="mt-1 text-xs text-[#8E8B84]">
                  Present your mobile number ({customer.mobileNumber}) at YOS MEN&apos;S WEAR on
                  your next purchase to collect your first golden stamp.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.07]">
                {stampHistory.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-start justify-between gap-4 py-4 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#F8F7F4]">
                        {item.eventType === 'added'
                          ? `Stamp #${item.stampNumber} of ${item.stampLimitAtTime} Collected`
                          : item.eventType === 'limit_increased'
                          ? `Card Expanded to ${item.stampLimitAtTime} Slots`
                          : item.eventType === 'cycle_started'
                          ? `Started Loyalty Cycle ${item.cycleNumber}`
                          : 'Active Stamps Reset'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9E9B93]">
                        {item.note} · Cycle {item.cycleNumber}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#8E8B84] tabular-nums">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Completed Cards & Rewards History */}
          <section
            id="reward-history"
            className="rounded-xl border border-white/10 bg-[#141416] p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Completed Cards
                </h2>
                <p className="text-xs text-[#9E9B93]">Previous cycles &amp; earned privileges</p>
              </div>
              <span className="font-mono text-xs text-[#E2C478] tabular-nums">
                {rewards.length} earned
              </span>
            </div>

            {rewards.length === 0 ? (
              <div className="py-10 text-center">
                <Award className="mx-auto h-6 w-6 text-[#5E5D58]" />
                <p className="mt-3 text-sm font-medium text-[#D6D3CB]">
                  Your first reward awaits
                </p>
                <p className="mt-1 text-xs text-[#8E8B84]">
                  Collect all {card.stampLimit} stamps to complete Cycle {card.cycleNumber} and
                  unlock your YOS reward.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.07]">
                {rewards.map((reward) => (
                  <li key={reward._id} className="py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-semibold text-[#F8F7F4]">
                        {reward.rewardTitle}
                      </p>
                      <span
                        className={`font-mono text-xs font-medium ${
                          reward.status === 'ready' ? 'text-[#E2C478]' : 'text-[#9E9B93]'
                        }`}
                      >
                        {reward.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#8E8B84] tabular-nums">
                      {reward.stampsCompleted} stamps · Completed{' '}
                      {formatShortDate(reward.completedAt)}
                      {reward.redeemedAt
                        ? ` · Redeemed ${formatShortDate(reward.redeemedAt)}`
                        : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
