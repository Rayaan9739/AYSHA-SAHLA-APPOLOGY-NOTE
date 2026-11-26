import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  DEFAULT_SURPRISE_CONFIG,
  loadLocallySavedConfig,
  loadSurpriseConfig,
  saveSurpriseConfig,
  type SurpriseConfig,
} from './config/surpriseConfig';
import {
  fetchSharedConfig,
  saveSharedConfig,
} from './config/sharedSurprise';
import { FloatingBotanicals } from './components/FloatingBotanicals';
import { TopNav } from './components/TopNav';
import { WelcomeEnvelope } from './components/WelcomeEnvelope';
import { HandwrittenLetter } from './components/HandwrittenLetter';
import { FunCardsSection } from './components/FunCardsSection';
import { FinalResponseSection } from './components/FinalResponseSection';
import { CustomizeDrawer } from './components/CustomizeDrawer';

const TOTAL_STEPS = 4;

export default function App() {
  const prefersReduced = useReducedMotion();
  const mainRef = useRef<HTMLDivElement | null>(null);

  const [config, setConfig] = useState<SurpriseConfig>(() => loadSurpriseConfig());
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadSharedSettings = async () => {
      try {
        const { config: sharedConfig, hasSavedConfig } = await fetchSharedConfig();
        if (!active) return;

        if (hasSavedConfig) {
          const currentConfig =
            sharedConfig.senderName === 'Your truly sorry friend'
              ? { ...sharedConfig, senderName: DEFAULT_SURPRISE_CONFIG.senderName }
              : sharedConfig;
          if (currentConfig !== sharedConfig) await saveSharedConfig(currentConfig);
          setConfig(currentConfig);
          saveSurpriseConfig(currentConfig);
          return;
        }

        const savedLocalConfig = loadLocallySavedConfig();
        if (!savedLocalConfig) {
          setConfig(sharedConfig);
          saveSurpriseConfig(sharedConfig);
          return;
        }
        const localConfig =
          savedLocalConfig.senderName === 'Your truly sorry friend'
            ? { ...savedLocalConfig, senderName: DEFAULT_SURPRISE_CONFIG.senderName }
            : savedLocalConfig;
        const initialConfig = {
          ...localConfig,
          audioDataUrl: null,
          audioFileName: null,
        };

        await saveSharedConfig(initialConfig);
        if (active) {
          setConfig(initialConfig);
          saveSurpriseConfig(initialConfig);
        }
      } catch (error) {
        if (active) {
          setSyncError(
            error instanceof Error ? error.message : 'Unable to connect to shared storage.',
          );
        }
      }
    };

    void loadSharedSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateConfig = async (next: SurpriseConfig): Promise<boolean> => {
    setConfig(next);
    saveSurpriseConfig(next);
    try {
      await saveSharedConfig(next);
      setSyncError(null);
      return true;
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Unable to save shared settings.',
      );
      return false;
    }
  };

  const handleResetConfig = () => handleUpdateConfig({ ...DEFAULT_SURPRISE_CONFIG });

  const goToStep = (nextStep: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep));
    if (clamped === currentStep) return;

    setDirection(clamped > currentStep ? 1 : -1);
    setMaxUnlockedStep((prev) => Math.max(prev, clamped));
    setCurrentStep(clamped);

    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleOpenSurprise = () => {
    if (envelopeOpened) {
      goToStep(1);
      return;
    }

    setEnvelopeOpened(true);
    window.setTimeout(() => {
      goToStep(1);
    }, 520);
  };

  const handleReplayFromStart = () => {
    setEnvelopeOpened(false);
    goToStep(0);
  };

  const slideVariants = {
    enter: (dir: number) =>
      prefersReduced
        ? { opacity: 0 }
        : { opacity: 0, y: dir > 0 ? 72 : -72 },
    center: {
      opacity: 1,
      y: 0,
    },
    exit: (dir: number) =>
      prefersReduced
        ? { opacity: 0 }
        : { opacity: 0, y: dir > 0 ? -72 : 72 },
  };

  return (
    <div className="paper-grain relative flex h-dvh flex-col overflow-hidden bg-[#FCF9F4] text-[#2D243B]">
      <FloatingBotanicals />

      <TopNav
        currentStep={currentStep}
        maxUnlockedStep={maxUnlockedStep}
        onSelectStep={goToStep}
        onOpenCustomize={() => setIsCustomizeOpen(true)}
      />

      {/* Locked viewport stage: only the active section is shown; transitions automatically via Surprise buttons */}
      <main
        ref={mainRef}
        className="relative z-10 flex-1 overflow-y-auto overscroll-none"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-full"
          >
            {currentStep === 0 && (
              <WelcomeEnvelope
                recipientName={config.recipientName}
                subtitle={config.welcomeSubtitle}
                buttonText={config.welcomeButtonText}
                isOpened={envelopeOpened}
                onOpenSurprise={handleOpenSurprise}
                onReplayEnvelope={() => setEnvelopeOpened(false)}
              />
            )}

            {currentStep === 1 && (
              <HandwrittenLetter
                heading={config.letterHeading}
                recipientName={config.recipientName}
                paragraphs={config.letterParagraphs}
                signOff={config.letterSignOff}
                senderName={config.senderName}
                envelopeOpened={envelopeOpened}
                onNextSurprise={() => goToStep(2)}
              />
            )}

            {currentStep === 2 && (
              <FunCardsSection
                heading={config.funHeading}
                recipientName={config.recipientName}
                punishmentText={config.punishmentText}
                promiseText={config.promiseText}
                onNextSurprise={() => goToStep(3)}
              />
            )}

            {currentStep === 3 && (
              <FinalResponseSection
                heading={config.finalHeading}
                paragraphs={config.finalParagraphs}
                recipientName={config.recipientName}
                onReplay={handleReplayFromStart}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <CustomizeDrawer
        isOpen={isCustomizeOpen}
        config={config}
        syncError={syncError}
        onClose={() => setIsCustomizeOpen(false)}
        onUpdateConfig={handleUpdateConfig}
        onResetConfig={handleResetConfig}
      />
    </div>
  );
}
