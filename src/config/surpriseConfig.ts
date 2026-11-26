export interface SurpriseConfig {
  recipientName: string;
  senderName: string;
  welcomeSubtitle: string;
  welcomeButtonText: string;
  letterHeading: string;
  letterParagraphs: string[];
  letterSignOff: string;
  funHeading: string;
  punishmentText: string;
  promiseText: string;
  voiceHeading: string;
  voiceTitle: string;
  voiceSubtitle: string;
  /** Shared API audio path, static public file path, or legacy browser data URL. */
  audioDataUrl: string | null;
  audioFileName: string | null;
  finalHeading: string;
  finalParagraphs: string[];
}

/**
 * EASY CUSTOMIZATION FOR VERCEL DEPLOYMENT:
 * Edit the values below before deploying, or use the in-app "Personalize" drawer
 * (and copy the exported configuration back here).
 */
export const DEFAULT_SURPRISE_CONFIG: SurpriseConfig = {
  recipientName: 'Ayisha Sahla',
  senderName: 'Your truly sorry Jijuu',
  welcomeSubtitle: 'Okay, before you get any angrier, I have something to show you...',
  welcomeButtonText: 'Open your surprise',
  letterHeading: 'First, let me say something...',
  letterParagraphs: [
    "I know I made you wait, and I understand why you're upset.",
    "You called me and expected me to be there, but I didn't reach on time.",
    "Honestly, I should have managed my time better. I don't want to give you unnecessary excuses.",
    "I'm genuinely sorry.",
    "I didn't intend to disappoint you, and I'll make sure I don't repeat this mistake.",
    'You deserve an actual apology, not just a random sorry message.',
  ],
  letterSignOff: 'With genuine apologies,',
  funHeading: "Okay, now let's try to get one smile 😂",
  punishmentText: 'I hereby accept that I deserve a little scolding for being late.',
  promiseText: "Next time, I'll plan better instead of making you wait.",
  voiceHeading: 'Something better than reading...',
  voiceTitle: 'A Quick Personal Voice Note',
  voiceSubtitle: 'Press play when you have a quiet moment',
  audioDataUrl: null,
  audioFileName: null,
  finalHeading: 'Before you leave...',
  finalParagraphs: [
    'I know a website cannot undo what happened, but I hope this little effort makes you smile.',
    "I'm genuinely sorry. Take your time, and don't feel pressured to forgive me immediately.",
  ],
};

const STORAGE_KEY = 'little_surprise_config_v2';

export function loadLocallySavedConfig(): SurpriseConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SurpriseConfig>;
      return {
        ...DEFAULT_SURPRISE_CONFIG,
        ...parsed,
        letterParagraphs:
          Array.isArray(parsed.letterParagraphs) && parsed.letterParagraphs.length > 0
            ? parsed.letterParagraphs
            : DEFAULT_SURPRISE_CONFIG.letterParagraphs,
        finalParagraphs:
          Array.isArray(parsed.finalParagraphs) && parsed.finalParagraphs.length > 0
            ? parsed.finalParagraphs
            : DEFAULT_SURPRISE_CONFIG.finalParagraphs,
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function loadSurpriseConfig(): SurpriseConfig {
  return loadLocallySavedConfig() ?? { ...DEFAULT_SURPRISE_CONFIG };
}

export function saveSurpriseConfig(config: SurpriseConfig): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    // Quota exceeded (e.g. very large audio file) - save without audioDataUrl
    try {
      const withoutAudio: SurpriseConfig = {
        ...config,
        audioDataUrl: null,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutAudio));
    } catch {
      // Ignore
    }
    return false;
  }
}

export function clearSavedConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
