import React, { useEffect, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, Lock, Plus, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type PinActionType = 'add-stamp' | 'increase-limit' | 'clear-stamp' | 'next-cycle';

interface PinActionModalProps {
  open: boolean;
  action: PinActionType | null;
  customerName: string;
  currentStamps: number;
  currentLimit: number;
  cycleNumber: number;
  onClose: () => void;
  onConfirmAddStamp: (pin: string, note: string) => Promise<string>;
  onConfirmIncreaseLimit: (pin: string, newLimit: number) => Promise<string>;
  onConfirmClearStamp: (pin: string, reason: string) => Promise<string>;
  onConfirmNextCycle: (pin: string) => Promise<string>;
}

export function PinActionModal({
  open,
  action,
  customerName,
  currentStamps,
  currentLimit,
  cycleNumber,
  onClose,
  onConfirmAddStamp,
  onConfirmIncreaseLimit,
  onConfirmClearStamp,
  onConfirmNextCycle,
}: PinActionModalProps) {
  const [pin, setPin] = useState('');
  const [note, setNote] = useState('');
  const [newLimit, setNewLimit] = useState<number>(Math.max(8, currentLimit + 2));
  const [customLimitInput, setCustomLimitInput] = useState<string>('');
  const [clearReason, setClearReason] = useState('');
  const [clearConfirmed, setClearConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPin('');
      setNote('');
      setClearReason('');
      setClearConfirmed(false);
      setError(null);
      setSuccessMessage(null);
      const suggested =
        currentLimit < 8 ? 8 : currentLimit < 10 ? 10 : currentLimit < 12 ? 12 : Math.min(24, currentLimit + 2);
      setNewLimit(suggested);
      setCustomLimitInput('');
    }
  }, [open, action, currentLimit]);

  if (!open || !action) return null;

  const presets = [8, 10, 12].filter((n) => n > currentLimit);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (pin.trim().length < 4) {
      setError('Please enter the 4-digit Security PIN.');
      return;
    }

    if (action === 'clear-stamp' && !clearConfirmed) {
      setError('Please confirm that you intend to clear the active stamps.');
      return;
    }

    const resolvedLimit =
      customLimitInput.trim() !== '' ? Number(customLimitInput.trim()) : newLimit;

    if (
      action === 'increase-limit' &&
      (!Number.isInteger(resolvedLimit) || resolvedLimit <= currentLimit || resolvedLimit > 24)
    ) {
      setError(`Enter a whole number between ${currentLimit + 1} and 24.`);
      return;
    }

    setSubmitting(true);
    try {
      let msg = 'Action completed.';
      if (action === 'add-stamp') {
        msg = await onConfirmAddStamp(pin, note);
      } else if (action === 'increase-limit') {
        msg = await onConfirmIncreaseLimit(pin, resolvedLimit);
      } else if (action === 'clear-stamp') {
        msg = await onConfirmClearStamp(pin, clearReason);
      } else if (action === 'next-cycle') {
        msg = await onConfirmNextCycle(pin);
      }
      setSuccessMessage(msg);
      setTimeout(() => {
        onClose();
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const titles: Record<PinActionType, { title: string; subtitle: string; cta: string }> = {
    'add-stamp': {
      title: 'Verify PIN to Add Stamp',
      subtitle: `Adding stamp ${currentStamps + 1} of ${currentLimit} for ${customerName}`,
      cta: 'Confirm & Add Stamp',
    },
    'increase-limit': {
      title: 'Increase Stamp Limit',
      subtitle: `Expand ${customerName}'s card above ${currentLimit} slots while preserving all ${currentStamps} stamps.`,
      cta: 'Verify PIN & Update Limit',
    },
    'clear-stamp': {
      title: 'Clear Active Stamps',
      subtitle: `Reset ${customerName}'s active ${currentStamps} stamps to 0. Previous records stay archived in history.`,
      cta: 'Verify PIN & Clear Stamps',
    },
    'next-cycle': {
      title: 'Redeem Reward & Start Next Cycle',
      subtitle: `Mark Cycle ${cycleNumber} reward redeemed for ${customerName} and open Cycle ${cycleNumber + 1}.`,
      cta: 'Redeem & Open Next Cycle',
    },
  };

  const currentMeta = titles[action];

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md overflow-hidden rounded-xl border border-white/15 bg-[#141416] shadow-2xl"
        >
          {successMessage ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C9A24B] text-[#0B0B0C]"
              >
                <CheckCircle2 className="h-7 w-7" />
              </motion.div>
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#F8F7F4]">
                Verified &amp; Recorded
              </h3>
              <p className="mt-1.5 text-sm text-[#B2AFA7]">{successMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      action === 'clear-stamp'
                        ? 'bg-red-500/15 text-red-400'
                        : 'bg-[#C9A24B]/15 text-[#E2C478]'
                    }`}
                  >
                    {action === 'add-stamp' && <Plus className="h-4 w-4" />}
                    {action === 'increase-limit' && <SlidersHorizontal className="h-4 w-4" />}
                    {action === 'clear-stamp' && <RotateCcw className="h-4 w-4" />}
                    {action === 'next-cycle' && <Award className="h-4 w-4" />}
                  </div>
                  <div>
                    <h3
                      id="pin-modal-title"
                      className="font-editorial text-2xl font-semibold text-[#F8F7F4]"
                    >
                      {currentMeta.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#A9A69E]">
                      {currentMeta.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="rounded-md p-1.5 text-[#8E8B84] transition-colors hover:bg-white/[0.06] hover:text-[#F8F7F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 px-6 py-5">
                {/* Action-Specific Controls */}
                {action === 'add-stamp' && (
                  <div>
                    <label
                      htmlFor="stamp-note"
                      className="block text-xs font-medium text-[#D6D3CB]"
                    >
                      Purchase Note (optional)
                    </label>
                    <input
                      id="stamp-note"
                      type="text"
                      maxLength={120}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Tailored linen suit · Receipt #1042"
                      className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0B0C] px-3.5 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                )}

                {action === 'increase-limit' && (
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#D6D3CB]">
                      Select New Stamp Limit (current: {currentLimit})
                    </p>
                    {presets.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {presets.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setNewLimit(preset);
                              setCustomLimitInput('');
                            }}
                            className={`min-h-[42px] rounded-lg border font-mono text-sm font-semibold transition-colors tabular-nums ${
                              customLimitInput === '' && newLimit === preset
                                ? 'border-[#C9A24B] bg-[#C9A24B]/18 text-[#E2C478]'
                                : 'border-white/12 bg-[#0B0B0C] text-[#D6D3CB] hover:border-white/25'
                            }`}
                          >
                            {preset} Stamps
                          </button>
                        ))}
                      </div>
                    )}
                    <div>
                      <label
                        htmlFor="custom-limit"
                        className="block text-xs text-[#9E9B93]"
                      >
                        Or enter a custom limit ({currentLimit + 1}–24)
                      </label>
                      <input
                        id="custom-limit"
                        type="number"
                        min={currentLimit + 1}
                        max={24}
                        value={customLimitInput}
                        onChange={(e) => setCustomLimitInput(e.target.value)}
                        placeholder={`Custom (${currentLimit + 1}–24)`}
                        className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0B0C] px-3.5 font-mono text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {action === 'clear-stamp' && (
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>
                        This resets active progress from {currentStamps}/{currentLimit} to 0/
                        {currentLimit}. All past stamp records stay preserved in the audit
                        history.
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor="clear-reason"
                        className="block text-xs font-medium text-[#D6D3CB]"
                      >
                        Reason for Reset
                      </label>
                      <input
                        id="clear-reason"
                        type="text"
                        maxLength={140}
                        value={clearReason}
                        onChange={(e) => setClearReason(e.target.value)}
                        placeholder="e.g. Returned item adjustment"
                        className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0B0C] px-3.5 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                      />
                    </div>

                    <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#D6D3CB]">
                      <input
                        type="checkbox"
                        checked={clearConfirmed}
                        onChange={(e) => setClearConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#0B0B0C] accent-[#C9A24B]"
                      />
                      <span>
                        I confirm I want to clear {customerName}&apos;s active stamps and log
                        this action.
                      </span>
                    </label>
                  </div>
                )}

                {/* Security PIN Input */}
                <div>
                  <label
                    htmlFor="action-pin"
                    className="block text-xs font-medium text-[#D6D3CB]"
                  >
                    Stamp Security PIN
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                    <input
                      id="action-pin"
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      required
                      maxLength={12}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="Enter Security PIN"
                      className="h-11 w-full rounded-lg border border-white/15 bg-[#0B0B0C] pr-4 pl-10 font-mono text-base tracking-[0.35em] text-[#F8F7F4] placeholder:tracking-normal placeholder:text-sm placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#101012] px-6 py-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-[#D6D3CB] transition-colors hover:bg-white/[0.05] whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`min-h-[40px] rounded-lg px-5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap ${
                    action === 'clear-stamp'
                      ? 'bg-red-600 text-white hover:bg-red-500'
                      : 'bg-[#C9A24B] text-[#0B0B0C] hover:bg-[#DFC070]'
                  }`}
                >
                  {submitting ? 'Verifying...' : currentMeta.cta}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
