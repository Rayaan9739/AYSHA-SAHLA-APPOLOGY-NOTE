import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowDown, Award, Check, MessageSquareWarning, Sparkles, Stamp } from 'lucide-react';
import { FourPointSparkle } from './FloatingBotanicals';

interface FunCardsSectionProps {
  heading: string;
  recipientName: string;
  punishmentText: string;
  promiseText: string;
  onNextSurprise: () => void;
}

export function FunCardsSection({
  heading,
  recipientName,
  punishmentText,
  promiseText,
  onNextSurprise,
}: FunCardsSectionProps) {
  const prefersReduced = useReducedMotion();

  // Interactive states for the 3 cards
  const [stampCount, setStampCount] = useState(0);
  const [scoldingCount, setScoldingCount] = useState(0);
  const [promiseLocked, setPromiseLocked] = useState(false);

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <section
      id="smiles"
      className="relative z-10 mx-auto flex min-h-full max-w-6xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-7 text-center sm:mb-9"
      >
        <p className="mb-2 text-xs font-medium tracking-[0.18em] uppercase text-[#8A70B0]">
          Lightening the Mood · Three Small Tokens
        </p>
        <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[#2D243B] sm:text-4xl text-balance">
          {heading}
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
        {/* Card 1: Official Sorry Certificate */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between rounded-3xl border border-[#E5DAF0] bg-white p-6 shadow-[0_16px_40px_-20px_rgba(91,64,132,0.14)]"
        >
          <div>
            <div className="mb-4 flex items-center justify-between text-xs text-[#7B6E90]">
              <span>01 · Certificate</span>
              <Award className="h-4 w-4 text-[#7D5FA8]" aria-hidden="true" />
            </div>

            <h3 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
              Official Sorry Certificate
            </h3>

            {/* Certificate Frame */}
            <div className="relative mt-4 rounded-2xl border border-dashed border-[#CDBCE4] bg-[#FCF9F4] p-4 text-center">
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#7B6E90]">
                Presented With Humility To
              </p>
              <p className="font-handwritten mt-1 text-3xl font-semibold text-[#4B386B]">
                {recipientName}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#625674]">
                For waiting patiently when someone had terrible time management.
              </p>

              {/* Animated Stamp */}
              <motion.div
                key={stampCount}
                initial={
                  prefersReduced
                    ? false
                    : stampCount > 0
                      ? { scale: 1.45, rotate: -14, opacity: 0.5 }
                      : { scale: 1, rotate: -5 }
                }
                animate={{ scale: 1, rotate: -5, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="mx-auto mt-4 inline-block rounded-lg border-2 border-[#C75D41] bg-[#FDF1EC]/90 px-3 py-1.5 text-[11px] font-bold tracking-[0.1em] text-[#A84227]"
              >
                APOLOGY ACCEPTED FOR REVIEW
              </motion.div>

              <p className="mt-3 text-[11px] text-[#837697] tabular-nums">
                Issued {todayFormatted}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => setStampCount((c) => c + 1)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#DDD1EB] bg-[#F7F2FC] px-4 py-2.5 text-xs font-semibold text-[#4E3A70] transition-all duration-150 hover:border-[#B9A1DC] hover:bg-[#EFE7FA] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
            >
              <Stamp className="h-4 w-4 text-[#7D5FA8]" aria-hidden="true" />
              <span>
                {stampCount === 0
                  ? 'Stamp for Official Review'
                  : `Stamped for Review (${stampCount}x)`}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Card 2: My Punishment */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          animate={
            !prefersReduced && scoldingCount > 0
              ? { opacity: 1, y: 0, rotate: [0, -1.5, 1.5, -1, 0] }
              : { opacity: 1, y: 0 }
          }
          className="flex flex-col justify-between rounded-3xl border border-[#F3DDD3] bg-white p-6 shadow-[0_16px_40px_-20px_rgba(214,122,89,0.16)]"
        >
          <div>
            <div className="mb-4 flex items-center justify-between text-xs text-[#8D6F64]">
              <span>02 · Accountability</span>
              <MessageSquareWarning className="h-4 w-4 text-[#D67A59]" aria-hidden="true" />
            </div>

            <h3 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
              My Punishment
            </h3>

            <div className="mt-4 rounded-2xl border border-[#F7E5DC] bg-[#FDF6F2] p-5">
              <p className="font-handwritten text-[24px] leading-[32px] text-[#3B2E4A]">
                &ldquo;{punishmentText}&rdquo;
              </p>
            </div>

            <AnimatePresence mode="wait">
              {scoldingCount > 0 ? (
                <motion.p
                  key={scoldingCount}
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 text-xs font-medium text-[#A84D30]"
                >
                  {scoldingCount === 1
                    ? '1 gentle scolding delivered — completely deserved it 🙈'
                    : `${scoldingCount} gentle scoldings delivered — standing right here taking notes!`}
                </motion.p>
              ) : (
                <p className="mt-4 text-xs text-[#756889]">
                  Tap below whenever you feel like delivering a fair scolding.
                </p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => setScoldingCount((c) => c + 1)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#F2CFC1] bg-[#FDF1EC] px-4 py-2.5 text-xs font-semibold text-[#9B472B] transition-all duration-150 hover:border-[#E5B09B] hover:bg-[#FBE6DD] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D67A59]"
            >
              <Sparkles className="h-4 w-4 text-[#D67A59]" aria-hidden="true" />
              <span>
                {scoldingCount === 0
                  ? 'Deliver 1 Gentle Scolding'
                  : `Deliver Another Scolding (${scoldingCount})`}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Card 3: One Promise */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between rounded-3xl border border-[#E5DAF0] bg-white p-6 shadow-[0_16px_40px_-20px_rgba(91,64,132,0.14)]"
        >
          <div>
            <div className="mb-4 flex items-center justify-between text-xs text-[#7B6E90]">
              <span>03 · Commitment</span>
              <FourPointSparkle className="h-4 w-4 text-[#7D5FA8]" />
            </div>

            <h3 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
              One Promise
            </h3>

            <div className="relative mt-4 rounded-2xl border border-[#ECE2F5] bg-[#F8F5FC] p-5">
              <p className="font-handwritten text-[24px] leading-[32px] text-[#2D243B]">
                &ldquo;{promiseText}&rdquo;
              </p>

              <AnimatePresence>
                {promiseLocked && (
                  <motion.div
                    initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#5B4084]"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#7D5FA8] text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>Promise sealed &amp; locked in ✨</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!promiseLocked && (
              <p className="mt-4 text-xs text-[#756889]">
                Seal this promise so I&apos;m officially held to it next time.
              </p>
            )}
          </div>

          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => setPromiseLocked((prev) => !prev)}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] ${
                promiseLocked
                  ? 'bg-[#7D5FA8] text-white hover:bg-[#6D4F98]'
                  : 'border border-[#DDD1EB] bg-[#F7F2FC] text-[#4E3A70] hover:border-[#B9A1DC] hover:bg-[#EFE7FA]'
              }`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{promiseLocked ? 'Promise Sealed ✓' : 'Lock In This Promise'}</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Auto-scroll Surprise Button */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.22 }}
        className="mt-8 flex justify-center"
      >
        <button
          type="button"
          onClick={onNextSurprise}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#7D5FA8] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(91,64,132,0.5)] transition-all duration-150 hover:bg-[#6D4F98] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F4] sm:text-base"
        >
          <span>Tap for the next surprise ✨</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </section>
  );
}
