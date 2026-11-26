import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { FourPointSparkle, LavenderSprig, PeachBlossom } from './FloatingBotanicals';

interface HandwrittenLetterProps {
  heading: string;
  recipientName: string;
  paragraphs: string[];
  signOff: string;
  senderName: string;
  envelopeOpened: boolean;
  onNextSurprise: () => void;
}

export function HandwrittenLetter({
  heading,
  recipientName,
  paragraphs,
  signOff,
  senderName,
  envelopeOpened,
  onNextSurprise,
}: HandwrittenLetterProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="letter"
      className="relative z-10 mx-auto flex min-h-full max-w-4xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      {/* Section Heading */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-6 text-center sm:mb-8"
      >
        <p className="mb-2 text-xs font-medium tracking-[0.18em] uppercase text-[#8A70B0]">
          From the Desk · Sincerely
        </p>
        <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[#2D243B] sm:text-4xl text-balance">
          {heading}
        </h2>
      </motion.div>

      {/* Stationery Letter Sheet */}
      <motion.article
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={envelopeOpened ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E9DFEE] bg-[#FFFEFA] p-6 shadow-[0_24px_60px_-24px_rgba(91,64,132,0.18)] sm:p-9 md:p-10"
      >
        {/* Subtle Corner Botanical Accents */}
        <div className="pointer-events-none absolute top-4 right-4 opacity-70 sm:top-6 sm:right-6">
          <PeachBlossom className="h-12 w-12" />
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 opacity-55 sm:bottom-6 sm:left-6">
          <LavenderSprig className="h-16 w-11 -rotate-12" />
        </div>

        {/* Hairline Top Stationery Header */}
        <div className="mb-5 flex items-center justify-between border-b border-[#EFE6F4] pb-3.5 text-xs text-[#7D6E94]">
          <span className="font-medium tracking-wider uppercase">Personal Note</span>
          <div className="flex items-center gap-1.5">
            <FourPointSparkle className="h-3.5 w-3.5 text-[#B699DF]" />
            <span>No excuses edition</span>
          </div>
        </div>

        {/* Ruled Stationery Body */}
        <div className="stationery-lined relative z-10 pt-1 pb-2">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-handwritten mb-5 text-3xl font-semibold leading-[36px] text-[#4C396B] sm:text-[32px]"
          >
            Dear {recipientName},
          </motion.p>

          <div className="space-y-[24px]">
            {paragraphs.map((paragraph, idx) => (
              <motion.p
                key={`${idx}-${paragraph.slice(0, 16)}`}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReduced ? 0 : Math.min(idx * 0.09, 0.45),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-handwritten text-[23px] font-medium leading-[34px] text-[#2D243B] sm:text-[25px]"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>

          {/* Respectful Sign-Off */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.35 }}
            className="mt-7 flex flex-col items-end text-right"
          >
            <p className="font-handwritten text-2xl leading-[32px] text-[#625674]">
              {signOff}
            </p>
            <p className="font-handwritten text-3xl font-semibold leading-[34px] text-[#7D5FA8]">
              {senderName}
            </p>
          </motion.div>
        </div>
      </motion.article>

      {/* Auto-scroll Surprise Button */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.35 }}
        className="mt-7 flex justify-center"
      >
        <button
          type="button"
          onClick={onNextSurprise}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#7D5FA8] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(91,64,132,0.5)] transition-all duration-150 hover:bg-[#6D4F98] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F4] sm:text-base"
        >
          <span>Open next surprise ✨</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </section>
  );
}
