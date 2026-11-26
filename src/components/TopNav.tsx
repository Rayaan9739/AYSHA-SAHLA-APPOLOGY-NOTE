import { ChevronLeft, SlidersHorizontal } from 'lucide-react';

interface TopNavProps {
  currentStep: number;
  maxUnlockedStep: number;
  onSelectStep: (step: number) => void;
  onOpenCustomize: () => void;
}

const STEPS = [
  { id: 0, label: 'Welcome' },
  { id: 1, label: 'Letter' },
  { id: 2, label: 'Smiles' },
  { id: 3, label: 'Voice' },
  { id: 4, label: 'Reply' },
];

export function TopNav({
  currentStep,
  maxUnlockedStep,
  onSelectStep,
  onOpenCustomize,
}: TopNavProps) {
  return (
    <header className="relative z-40 shrink-0 border-b border-[#E9DFEE] bg-[#FCF9F4]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Wordmark / Back to previous unlocked step on mobile */}
        <div className="flex items-center gap-2 shrink-0">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={() => onSelectStep(currentStep - 1)}
              aria-label="Go back to previous section"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#625674] transition-colors hover:bg-[#EFE7FA] hover:text-[#2D243B] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <span className="font-serif-display text-xl font-semibold tracking-tight text-[#2D243B] whitespace-nowrap shrink-0">
            A Little Surprise
          </span>
        </div>

        {/* Zone 2: Step progress trail (only unlocked steps can be revisited; future steps are locked) */}
        <nav
          aria-label="Surprise progress"
          className="hidden md:flex items-center gap-5 text-sm font-medium"
        >
          {STEPS.map((step) => {
            const isCurrent = step.id === currentStep;
            const isUnlocked = step.id <= maxUnlockedStep;

            if (isUnlocked) {
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectStep(step.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] rounded ${
                    isCurrent
                      ? 'font-semibold text-[#5B4084] underline decoration-[#9C82C9] decoration-2 underline-offset-4'
                      : 'text-[#625674] hover:text-[#2D243B] hover:underline hover:decoration-[#CBB7E8] hover:underline-offset-4'
                  }`}
                >
                  {step.label}
                </button>
              );
            }

            return (
              <span
                key={step.id}
                className="whitespace-nowrap shrink-0 py-1 text-[#B0A5C0] select-none"
              >
                {step.label}
              </span>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#DDD1EB] bg-white px-4 py-2 text-xs font-medium text-[#4A386A] shadow-xs transition-all duration-150 hover:border-[#B9A1DC] hover:bg-[#F7F2FC] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#7D5FA8]" aria-hidden="true" />
            <span>Personalize</span>
          </button>
        </div>
      </div>
    </header>
  );
}
