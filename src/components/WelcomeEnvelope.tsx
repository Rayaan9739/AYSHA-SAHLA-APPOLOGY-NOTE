import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, RotateCcw } from 'lucide-react';
import { FourPointSparkle, LavenderSprig, PeachBlossom } from './FloatingBotanicals';

interface WelcomeEnvelopeProps {
  recipientName: string;
  subtitle: string;
  buttonText: string;
  isOpened: boolean;
  onOpenSurprise: () => void;
  onReplayEnvelope: () => void;
}

export function WelcomeEnvelope({
  recipientName,
  subtitle,
  buttonText,
  isOpened,
  onOpenSurprise,
  onReplayEnvelope,
}: WelcomeEnvelopeProps) {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section
      id="welcome"
      className="relative z-10 mx-auto flex min-h-full max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="mb-3 text-xs font-medium tracking-[0.18em] uppercase text-[#7D5FA8]">
            A Small Gesture · Special Delivery
          </p>
          <h1 className="font-serif-display text-4xl font-semibold tracking-tight text-[#2D243B] sm:text-5xl lg:text-6xl text-balance">
            Hey {recipientName}! ✨
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#625674] sm:text-lg">
            {subtitle}
          </p>
        </motion.div>

        {/* Interactive Animated Envelope */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-10 w-full max-w-[360px] sm:max-w-[420px]"
        >
          {/* Decorative corner botanicals behind envelope */}
          <div className="pointer-events-none absolute -top-6 -left-6 opacity-80 sm:-left-9">
            <LavenderSprig className="h-20 w-14 -rotate-12" />
          </div>
          <div className="pointer-events-none absolute -right-5 -bottom-5 opacity-85 sm:-right-7">
            <PeachBlossom className="h-14 w-14 rotate-12" />
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-label={isOpened ? 'Read the letter inside' : 'Open the envelope'}
            onClick={onOpenSurprise}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenSurprise();
              }
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="group relative mx-auto aspect-[4/2.75] w-full select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FCF9F4]"
            style={{ perspective: '1100px' }}
          >
            {/* Envelope Back & Soft Inner Lavender Lining */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl border border-[#E2D6EE] bg-[#EAE0F6] shadow-[0_22px_50px_-18px_rgba(91,64,132,0.28)] transition-shadow duration-200 group-hover:shadow-[0_26px_55px_-16px_rgba(91,64,132,0.36)]">
              {/* Subtle floral pattern inside flap */}
              <div className="absolute inset-0 bg-[radial-gradient(#D3C1EC_1px,transparent_1px)] [background-size:14px_14px] opacity-40" />
            </div>

            {/* Rising Letter Card Inside Envelope */}
            <motion.div
              animate={
                isOpened
                  ? { y: -64, scale: 1.02, opacity: 1 }
                  : isHovered
                    ? { y: -12, scale: 1, opacity: 1 }
                    : { y: 0, scale: 0.98, opacity: 1 }
              }
              transition={{ duration: 0.55, delay: isOpened ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-4 top-3 bottom-3 z-10 flex flex-col justify-between rounded-xl border border-[#EFE5D9] bg-[#FFFEFA] p-4 text-left shadow-sm sm:inset-x-6 sm:p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-medium tracking-wider uppercase text-[#8A73B0]">
                    Note inside
                  </span>
                  <p className="font-handwritten mt-0.5 text-xl font-semibold text-[#2D243B] sm:text-2xl">
                    Dear {recipientName},
                  </p>
                </div>
                <PeachBlossom className="h-8 w-8 shrink-0 opacity-85" />
              </div>
              <div className="space-y-1.5 opacity-60">
                <div className="h-1.5 w-full rounded-full bg-[#EFE7FA]" />
                <div className="h-1.5 w-4/5 rounded-full bg-[#FDECE4]" />
                <div className="h-1.5 w-3/5 rounded-full bg-[#EFE7FA]" />
              </div>
            </motion.div>

            {/* Front Envelope Pocket (Left, Right, Bottom folds via SVG) */}
            <svg
              viewBox="0 0 420 288"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Left & right side flaps */}
              <polygon points="0,0 210,152 0,288" fill="#FAF5EE" stroke="#E5D9EC" strokeWidth="1" />
              <polygon points="420,0 210,152 420,288" fill="#F7F0E7" stroke="#E5D9EC" strokeWidth="1" />
              {/* Bottom fold */}
              <polygon points="0,288 210,136 420,288" fill="#FFFDF9" stroke="#E2D5EA" strokeWidth="1.2" />
            </svg>

            {/* Handwritten address label & tiny stamp on front pocket */}
            <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center justify-center px-6">
              <span className="font-handwritten text-xl font-semibold text-[#4B396B] sm:text-2xl">
                For {recipientName}
              </span>
              <span className="mt-0.5 text-[11px] tracking-widest uppercase text-[#8E7EA8]">
                With care · No excuses
              </span>
            </div>

            {/* Decorative postage stamp in bottom-right */}
            <div
              className="pointer-events-none absolute right-4 bottom-4 z-20 hidden h-11 w-9 flex-col items-center justify-center rounded border border-dashed border-[#DFB9AA] bg-[#FDF2EC] sm:flex"
              aria-hidden="true"
            >
              <FourPointSparkle className="h-4 w-4 text-[#D67A59]" />
            </div>

            {/* Top Rotating Flap */}
            <motion.div
              animate={{
                rotateX: isOpened ? -175 : isHovered ? -18 : 0,
                zIndex: isOpened ? 5 : 30,
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
            >
              <svg
                viewBox="0 0 420 168"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(91,64,132,0.08)]"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 0 12 Q 0 0 12 0 L 408 0 Q 420 0 420 12 L 222 156 Q 210 165 198 156 Z"
                  fill={isOpened ? '#E8DCF7' : '#FFFFFF'}
                  stroke="#E2D5EA"
                  strokeWidth="1.2"
                />
              </svg>

              {/* Pastel Wax Seal on Flap Tip */}
              <motion.div
                animate={{
                  opacity: isOpened ? 0 : 1,
                  scale: isOpened ? 0.6 : isHovered ? 1.08 : 1,
                }}
                transition={{ duration: 0.25 }}
                className="absolute bottom-0 left-1/2 flex h-12 w-12 -translate-x-1/2 translate-y-2 items-center justify-center rounded-full border-2 border-[#C7B0E6] bg-gradient-to-br from-[#9C7ECA] to-[#7D5FA8] shadow-[0_8px_18px_rgba(91,64,132,0.32)]"
              >
                <FourPointSparkle className="h-5 w-5 text-[#FDF7EE]" />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Primary CTA Button */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={onOpenSurprise}
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#7D5FA8] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(91,64,132,0.5)] transition-all duration-150 hover:bg-[#6D4F98] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F4] sm:text-base"
          >
            <span>{isOpened ? 'Read your letter' : buttonText}</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>

          {isOpened ? (
            <button
              type="button"
              onClick={onReplayEnvelope}
              className="inline-flex min-h-[40px] items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#756889] transition-colors hover:text-[#2D243B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] rounded"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fold envelope again</span>
            </button>
          ) : (
            <span className="text-xs text-[#7B6F8E]">
              Tap the wax seal or button to open
            </span>
          )}
        </motion.div>
      </div>
    </section>
  );
}
