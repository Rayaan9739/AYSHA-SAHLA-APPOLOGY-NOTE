import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Coffee, Hourglass, RotateCcw, Sparkles } from 'lucide-react';
import { FourPointSparkle, LavenderSprig, PeachBlossom } from './FloatingBotanicals';

interface FinalResponseSectionProps {
  heading: string;
  paragraphs: string[];
  recipientName: string;
  onReplay: () => void;
}

type ReplyChoice = 'forgiven' | 'angry' | 'thinking';

interface ChoiceResponse {
  title: string;
  body: string;
  note: string;
  accentBg: string;
  accentBorder: string;
}

export function FinalResponseSection({
  heading,
  paragraphs,
  recipientName,
  onReplay,
}: FinalResponseSectionProps) {
  const prefersReduced = useReducedMotion();
  const [selectedChoice, setSelectedChoice] = useState<ReplyChoice | null>(null);

  const responses: Record<ReplyChoice, ChoiceResponse> = {
    forgiven: {
      title: `Thank you so much, ${recipientName} ✨`,
      body: "That honestly means a lot. I promise to respect your time properly from here on out—and I still owe you a coffee or treat next time we meet!",
      note: 'Peace restored · Timekeeping officially upgraded',
      accentBg: 'bg-[#F6F1FC]',
      accentBorder: 'border-[#D5C3ED]',
    },
    angry: {
      title: 'Completely fair, no rush at all 🌸',
      body: "You have every right to stay upset for as long as you need. I won't bother you or push for a quick fix—just know the apology stands wholeheartedly.",
      note: 'Zero pressure · Take all the time you need',
      accentBg: 'bg-[#FDF4EE]',
      accentBorder: 'border-[#F2CBB8]',
    },
    thinking: {
      title: 'Take your time reviewing the case 😂',
      body: "Fair enough! Feel free to reread the certificate, hand out a few more gentle scoldings above, and decide whenever you're ready.",
      note: 'Status: Under thoughtful consideration',
      accentBg: 'bg-[#FCF9F4]',
      accentBorder: 'border-[#E2D6EE]',
    },
  };

  return (
    <section
      id="reply"
      className="relative z-10 mx-auto flex min-h-full max-w-4xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-3xl border border-[#E5DAF0] bg-white p-7 text-center shadow-[0_24px_60px_-24px_rgba(91,64,132,0.16)] sm:p-12"
      >
        {/* Corner Botanicals */}
        <div className="pointer-events-none absolute -bottom-4 -left-3 opacity-60">
          <LavenderSprig className="h-20 w-14 rotate-12" />
        </div>
        <div className="pointer-events-none absolute -top-3 -right-3 opacity-70">
          <PeachBlossom className="h-14 w-14" />
        </div>

        <p className="mb-2 text-xs font-medium tracking-[0.18em] uppercase text-[#8A70B0]">
          No Rush · Your Call
        </p>
        <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[#2D243B] sm:text-4xl text-balance">
          {heading}
        </h2>

        <div className="mx-auto mt-5 max-w-xl space-y-4 text-base leading-relaxed text-[#574B6B] sm:text-lg">
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        {/* Three Interactive Buttons */}
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => setSelectedChoice('forgiven')}
            className={`inline-flex min-h-[48px] items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] ${
              selectedChoice === 'forgiven'
                ? 'bg-[#7D5FA8] text-white shadow-[0_10px_24px_-8px_rgba(91,64,132,0.45)]'
                : 'border border-[#D8C9EB] bg-[#F7F2FC] text-[#4A386A] hover:bg-[#EFE7FA]'
            }`}
          >
            Okay, you&apos;re forgiven 😊
          </button>

          <button
            type="button"
            onClick={() => setSelectedChoice('angry')}
            className={`inline-flex min-h-[48px] items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D67A59] ${
              selectedChoice === 'angry'
                ? 'bg-[#D67A59] text-white shadow-[0_10px_24px_-8px_rgba(214,122,89,0.45)]'
                : 'border border-[#F2CFC1] bg-[#FDF1EC] text-[#9B472B] hover:bg-[#FBE6DD]'
            }`}
          >
            Still angry!
          </button>

          <button
            type="button"
            onClick={() => setSelectedChoice('thinking')}
            className={`inline-flex min-h-[48px] items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] ${
              selectedChoice === 'thinking'
                ? 'bg-[#4E3A70] text-white shadow-[0_10px_24px_-8px_rgba(78,58,112,0.4)]'
                : 'border border-[#E2D6EE] bg-[#FCF9F4] text-[#4A386A] hover:bg-[#F4EEFC]'
            }`}
          >
            I&apos;ll think about it 😂
          </button>
        </div>

        {/* Animated Response Card */}
        <AnimatePresence mode="wait">
          {selectedChoice && (
            <motion.div
              key={selectedChoice}
              initial={prefersReduced ? false : { opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className={`relative mx-auto mt-8 max-w-xl overflow-hidden rounded-2xl border p-6 text-center ${responses[selectedChoice].accentBg} ${responses[selectedChoice].accentBorder}`}
            >
              {/* Animated celebration sparkles for forgiven */}
              {selectedChoice === 'forgiven' && !prefersReduced && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  {[
                    { left: '10%', top: '18%', delay: 0 },
                    { left: '86%', top: '20%', delay: 0.1 },
                    { left: '20%', top: '76%', delay: 0.2 },
                    { left: '80%', top: '74%', delay: 0.15 },
                  ].map((dot, i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0, opacity: 0, rotate: -20 }}
                      animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0.7], rotate: 0 }}
                      transition={{ duration: 0.65, delay: dot.delay }}
                      style={{ left: dot.left, top: dot.top }}
                      className="absolute"
                    >
                      <FourPointSparkle className="h-4 w-4 text-[#9B7CC8]" />
                    </motion.div>
                  ))}
                </div>
              )}

              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-xs">
                {selectedChoice === 'forgiven' && (
                  <Sparkles className="h-5 w-5 text-[#7D5FA8]" aria-hidden="true" />
                )}
                {selectedChoice === 'angry' && (
                  <Coffee className="h-5 w-5 text-[#D67A59]" aria-hidden="true" />
                )}
                {selectedChoice === 'thinking' && (
                  <Hourglass className="h-5 w-5 text-[#5B4084]" aria-hidden="true" />
                )}
              </div>

              <h3 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
                {responses[selectedChoice].title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#574B6B] sm:text-base">
                {responses[selectedChoice].body}
              </p>
              <p className="mt-4 text-xs font-medium text-[#7B6E90]">
                {responses[selectedChoice].note}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#756889] transition-colors hover:bg-[#EFE7FA] hover:text-[#2D243B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replay surprise from start</span>
        </button>
      </div>
    </section>
  );
}
