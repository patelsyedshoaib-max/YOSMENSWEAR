import React from 'react';
import { Check, Award } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CustomerProfile, StampCard } from '../types/loyalty';
import { STAMP_CLOTHING_MOTIFS, YosMonogram } from './ClothingIcons';

interface DigitalStampCardProps {
  customer: CustomerProfile;
  card: StampCard;
  compact?: boolean;
  justStamped?: boolean;
}

const FABRIC_TEXTURE_SRC = '/src/assets/images/card_fabric_texture_1796029767946.jpg';

export function DigitalStampCard({
  customer,
  card,
  compact = false,
  justStamped = false,
}: DigitalStampCardProps) {
  const progressRatio = Math.min(1, card.currentStamps / Math.max(1, card.stampLimit));
  const isCompleted = card.currentStamps >= card.stampLimit || card.status === 'completed';
  const remaining = Math.max(0, card.stampLimit - card.currentStamps);

  // Adaptive grid columns so 6, 8, 10, 12, or custom limits always stay balanced
  const gridColsClass =
    card.stampLimit <= 6
      ? 'grid-cols-3 sm:grid-cols-6'
      : card.stampLimit <= 8
      ? 'grid-cols-4'
      : card.stampLimit <= 10
      ? 'grid-cols-5'
      : card.stampLimit <= 12
      ? 'grid-cols-4 sm:grid-cols-6'
      : 'grid-cols-4 sm:grid-cols-6';

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#C9A24B]/35 bg-[#111113] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
      {/* Subtle bespoke herringbone textile backdrop with dark luxury scrim */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={FABRIC_TEXTURE_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-20 mix-blend-luminosity"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0E0E10]/95 via-[#131316]/85 to-[#0A0A0C]/95" />
        {isCompleted && <div className="gold-shimmer absolute inset-0" />}
      </div>

      {/* Subtle gold top hairline */}
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-[#C9A24B]/70 to-transparent" />

      <div className={`relative ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'}`}>
        {/* Card Header: Brand & Member Metadata */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <YosMonogram className="h-10 w-10 shrink-0 text-[#C9A24B]" />
            <div>
              <p className="font-editorial text-xl font-semibold tracking-[0.14em] text-[#F8F7F4] sm:text-2xl">
                YOS MEN&apos;S WEAR
              </p>
              <p className="mt-0.5 text-xs text-[#A9A69E]">
                Private Client Loyalty Card · Cycle {card.cycleNumber}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-sm font-medium text-[#F8F7F4]">{customer.fullName}</p>
            <p className="mt-0.5 font-mono text-xs text-[#A9A69E] tabular-nums">
              {customer.mobileNumber} · {card.cardNumber}
            </p>
          </div>
        </div>

        {/* Congratulations Banner when all stamps completed */}
        <AnimatePresence>
          {isCompleted && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-col items-start justify-between gap-3 rounded-lg border border-[#C9A24B]/50 bg-[#C9A24B]/12 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3.5">
                <motion.div
                  initial={{ rotate: -12, scale: 0.85 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A24B] text-[#0B0B0C]"
                >
                  <Award className="h-5 w-5" />
                </motion.div>
                <div>
                  <p className="font-editorial text-xl font-semibold text-[#E2C478]">
                    Congratulations — Reward Completed
                  </p>
                  <p className="text-xs text-[#F8F7F4]/85 sm:text-sm">
                    All {card.stampLimit} stamps collected for Cycle {card.cycleNumber}. Present
                    this card in-store to redeem your YOS bespoke privilege.
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-medium text-[#E2C478]">
                Ready in store
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stamp Circles Grid */}
        <div className={`mt-7 grid gap-3.5 sm:gap-4 ${gridColsClass}`}>
          {Array.from({ length: card.stampLimit }).map((_, idx) => {
            const slotNumber = idx + 1;
            const isStamped = slotNumber <= card.currentStamps;
            const isLatestStamp = justStamped && slotNumber === card.currentStamps;
            const motif = STAMP_CLOTHING_MOTIFS[idx % STAMP_CLOTHING_MOTIFS.length];
            const ClothingIcon = motif.Icon;

            return (
              <motion.div
                key={`${card.cycleNumber}-${slotNumber}`}
                initial={false}
                animate={
                  isLatestStamp
                    ? { scale: [0.85, 1.08, 1], opacity: 1 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center"
                title={
                  isStamped
                    ? `Stamp ${slotNumber} Collected (${motif.label})`
                    : `Stamp ${slotNumber} Available (${motif.label})`
                }
              >
                <div
                  className={`relative flex aspect-square w-full max-w-[84px] items-center justify-center rounded-full transition-colors duration-200 ${
                    isStamped
                      ? 'border border-[#E2C478] bg-gradient-to-br from-[#DFC070] via-[#C9A24B] to-[#9E7C31] text-[#0B0B0C] shadow-[0_8px_24px_-6px_rgba(201,162,75,0.5)]'
                      : 'border border-dashed border-[#34343B] bg-[#18181C]/90 text-[#686873]'
                  }`}
                >
                  {/* Subtle inner ring */}
                  <span
                    className={`pointer-events-none absolute inset-1.5 rounded-full border ${
                      isStamped ? 'border-[#0B0B0C]/20' : 'border-white/[0.04]'
                    }`}
                  />

                  <ClothingIcon
                    className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} ${
                      isStamped ? 'opacity-90' : 'opacity-65'
                    }`}
                  />

                  {/* Checkmark medallion on completed stamps */}
                  {isStamped && (
                    <motion.span
                      initial={isLatestStamp ? { scale: 0 } : false}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111113] bg-[#F8F7F4] text-[#0B0B0C]"
                      aria-label={`Stamp ${slotNumber} completed`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                    </motion.span>
                  )}
                </div>

                <span
                  className={`mt-2 font-mono text-[11px] tabular-nums ${
                    isStamped ? 'font-medium text-[#E2C478]' : 'text-[#6F6E6A]'
                  }`}
                >
                  {String(slotNumber).padStart(2, '0')}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Progress Counter & Animated Gold Progress Bar */}
        <div className="mt-7 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-sm font-semibold tracking-wide text-[#F8F7F4] tabular-nums">
              {card.currentStamps}/{card.stampLimit} STAMPS COLLECTED
            </p>
            <p className="text-xs text-[#A9A69E] tabular-nums">
              {isCompleted
                ? 'Cycle complete · Ready to redeem'
                : `${remaining} ${remaining === 1 ? 'stamp' : 'stamps'} remaining`}
            </p>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={card.currentStamps}
            aria-valuemin={0}
            aria-valuemax={card.stampLimit}
            aria-label={`${card.currentStamps} of ${card.stampLimit} stamps collected`}
          >
            <motion.div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#9E7C31] via-[#C9A24B] to-[#E2C478]"
              initial={false}
              animate={{ scaleX: progressRatio }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
