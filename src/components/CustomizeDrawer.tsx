import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Link2, RotateCcw, X } from 'lucide-react';
import { DEFAULT_SURPRISE_CONFIG, type SurpriseConfig } from '../config/surpriseConfig';

interface CustomizeDrawerProps {
  isOpen: boolean;
  config: SurpriseConfig;
  syncError: string | null;
  onClose: () => void;
  onUpdateConfig: (next: SurpriseConfig) => Promise<boolean>;
  onResetConfig: () => Promise<boolean>;
}

export function CustomizeDrawer({
  isOpen,
  config,
  syncError,
  onClose,
  onUpdateConfig,
  onResetConfig,
}: CustomizeDrawerProps) {
  const [recipientName, setRecipientName] = useState(config.recipientName);
  const [senderName, setSenderName] = useState(config.senderName);
  const [letterText, setLetterText] = useState(config.letterParagraphs.join('\n\n'));
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRecipientName(config.recipientName);
    setSenderName(config.senderName);
    setLetterText(config.letterParagraphs.join('\n\n'));
  }, [isOpen, config.recipientName, config.senderName, config.letterParagraphs]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleApply = async () => {
    const paragraphs = letterText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    setIsSaving(true);
    const saved = await onUpdateConfig({
      ...config,
      recipientName: recipientName.trim() || DEFAULT_SURPRISE_CONFIG.recipientName,
      senderName: senderName.trim() || DEFAULT_SURPRISE_CONFIG.senderName,
      letterParagraphs:
        paragraphs.length > 0 ? paragraphs : DEFAULT_SURPRISE_CONFIG.letterParagraphs,
    });
    setIsSaving(false);
    if (saved) onClose();
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('to');
    url.searchParams.delete('name');
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyConfigSnippet = async () => {
    const paragraphs = letterText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const exportObj = {
      ...config,
      recipientName: recipientName.trim() || DEFAULT_SURPRISE_CONFIG.recipientName,
      senderName: senderName.trim() || DEFAULT_SURPRISE_CONFIG.senderName,
      letterParagraphs:
        paragraphs.length > 0 ? paragraphs : DEFAULT_SURPRISE_CONFIG.letterParagraphs,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(exportObj, null, 2));
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Personalize surprise">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2D243B]/30 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5DAF0] bg-[#FCF9F4] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E9DFEE] px-6 py-4">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
                  Personalize Surprise
                </h2>
                <p className="text-xs text-[#6B5F80]">
                  Changes are shared across devices and saved to the cloud.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close personalization panel"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#625674] transition-colors hover:bg-[#EFE7FA] hover:text-[#2D243B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              <div>
                <label
                  htmlFor="recipient-name-input"
                  className="mb-1.5 block text-xs font-semibold text-[#4A386A]"
                >
                  Recipient Name
                </label>
                <input
                  id="recipient-name-input"
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Enter her name"
                  className="min-h-[44px] w-full rounded-xl border border-[#DFD2EE] bg-white px-3.5 py-2.5 text-sm text-[#2D243B] focus:border-[#7D5FA8] focus:outline-none focus:ring-2 focus:ring-[#7D5FA8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="sender-name-input"
                  className="mb-1.5 block text-xs font-semibold text-[#4A386A]"
                >
                  Letter Sign-Off Name
                </label>
                <input
                  id="sender-name-input"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="min-h-[44px] w-full rounded-xl border border-[#DFD2EE] bg-white px-3.5 py-2.5 text-sm text-[#2D243B] focus:border-[#7D5FA8] focus:outline-none focus:ring-2 focus:ring-[#7D5FA8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="letter-message-input"
                  className="mb-1.5 block text-xs font-semibold text-[#4A386A]"
                >
                  Letter Message (separate paragraphs with a blank line)
                </label>
                <textarea
                  id="letter-message-input"
                  rows={8}
                  value={letterText}
                  onChange={(e) => setLetterText(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD2EE] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#2D243B] focus:border-[#7D5FA8] focus:outline-none focus:ring-2 focus:ring-[#7D5FA8]/20"
                />
              </div>

              {/* Share & Vercel Export Helpers */}
              <div className="space-y-2 rounded-2xl border border-[#F2DDD3] bg-[#FDF6F2] p-4">
                <p className="text-xs font-semibold text-[#8E432A]">
                  Share or Deploy on Vercel
                </p>
                <p className="text-xs leading-relaxed text-[#7A5B50]">
                  Share this page to show the same saved settings and audio on every device, or copy the JSON config to paste into{' '}
                  <code className="font-mono text-[11px]">src/config/surpriseConfig.ts</code>.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#F0CBB9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#8E432A] transition-colors hover:bg-[#FDF1EC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D67A59]"
                  >
                    {copiedLink ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedLink ? 'Link Copied' : 'Copy Shared Link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyConfigSnippet}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DDD1EB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#4A386A] transition-colors hover:bg-[#F7F2FC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
                  >
                    {copiedCode ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedCode ? 'Config Copied' : 'Copy Config JSON'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#E9DFEE] bg-white px-6 py-4">
              <button
                type="button"
                onClick={async () => {
                  setIsSaving(true);
                  const saved = await onResetConfig();
                  setIsSaving(false);
                  if (saved) onClose();
                }}
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#6B5F80] transition-colors hover:bg-[#F4EEFC] hover:text-[#2D243B] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>

              <button
                type="button"
                onClick={() => void handleApply()}
                disabled={isSaving}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#7D5FA8] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D4F98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
              >
                {isSaving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
            {syncError && (
              <p className="border-t border-[#F2DDD3] bg-[#FDF6F2] px-6 py-3 text-xs text-[#9B472B]" role="alert">
                Not synced across devices: {syncError}
              </p>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
