import {useState} from 'react';
import {Check, Copy, RotateCw, Coffee} from 'lucide-react';
import {MenuDraft} from '../types/menu';

interface MenuSlipResultProps {
  draft: MenuDraft | null;
  pendingDishName: string;
  isLoading: boolean;
  onRewrite: () => void;
}

const CAFE_HERO_IMAGE = '/src/assets/images/chai_point_kolkata_table_1796576525105.jpg';

export function MenuSlipResult({
  draft,
  pendingDishName,
  isLoading,
  onRewrite,
}: MenuSlipResultProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  async function handleCopy() {
    if (!draft) return;
    setCopyError(false);

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(draft.description);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = draft.description;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!ok) {
          throw new Error('Clipboard copy failed');
        }
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
      window.setTimeout(() => setCopyError(false), 3000);
    }
  }

  return (
    <section
      aria-label="Menu description preview"
      className="flex flex-col h-full bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden"
    >
      <div className="relative aspect-[16/9] w-full bg-[#10203A] overflow-hidden shrink-0">
        {!imageFailed ? (
          <img
            src={CAFE_HERO_IMAGE}
            alt="Steaming terracotta kulhad of masala chai and a flaky golden puff pastry on a deep navy ceramic saucer inside Chai Point Kolkata"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#10203A] via-[#1A3154] to-[#2B2018] text-[#FAF7F2] px-6 text-center">
            <Coffee className="w-8 h-8 text-[#E59A3C]" aria-hidden="true" />
            <span className="font-display text-xl tracking-tight">Chai Point · Kolkata</span>
          </div>
        )}
      </div>

      <div
        className="flex-1 flex flex-col justify-between p-6 sm:p-8"
        aria-live="polite"
        aria-busy={isLoading}
      >
        <div>
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFE8DC]">
            <p className="text-xs font-medium text-[#5A677B]">
              Chai Point Menu Slip <span aria-hidden="true">·</span> Kolkata Kitchen
            </p>
            {draft && !isLoading && (
              <p className="text-xs font-medium text-[#5A677B] tabular-nums whitespace-nowrap shrink-0">
                {draft.wordCount} {draft.wordCount === 1 ? 'word' : 'words'}
              </p>
            )}
          </div>

          {isLoading ? (
            <div className="pt-6 space-y-4">
              <p className="font-display text-2xl font-semibold text-[#10203A]">
                {pendingDishName || 'Preparing menu copy'}
              </p>
              <div className="w-12 h-0.5 bg-[#C47316]" aria-hidden="true" />
              <div className="space-y-2.5 pt-1" role="status">
                <div className="h-4 w-full rounded bg-[#EFE8DC] animate-pulse" />
                <div className="h-4 w-11/12 rounded bg-[#EFE8DC] animate-pulse" />
                <div className="h-4 w-4/5 rounded bg-[#EFE8DC] animate-pulse" />
                <p className="pt-2 text-sm text-[#5A677B]">
                  Brewing a warm, sensory menu description...
                </p>
              </div>
            </div>
          ) : draft ? (
            <div className="pt-6 space-y-4">
              <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#10203A] leading-snug">
                {draft.dishName}
              </h2>
              <div className="w-12 h-0.5 bg-[#C47316]" aria-hidden="true" />
              <p className="text-base sm:text-[1.0625rem] leading-relaxed text-[#22314A] max-w-[65ch]">
                {draft.description}
              </p>
              <p className="text-xs text-[#5A677B] pt-1">
                Key notes: {draft.ingredients}
              </p>
            </div>
          ) : (
            <div className="pt-6 space-y-3">
              <h2 className="font-display text-2xl font-medium text-[#10203A]">
                Ready for the menu board
              </h2>
              <div className="w-12 h-0.5 bg-[#DFC7A5]" aria-hidden="true" />
              <p className="text-sm sm:text-base leading-relaxed text-[#5A677B] max-w-[55ch]">
                Enter a dish name and three defining ingredients on the left, then select Write
                Description to draft a 35 to 45 word description in Chai Point&apos;s Kolkata café
                voice.
              </p>
            </div>
          )}
        </div>

        <div className="pt-6 mt-6 border-t border-[#EFE8DC] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5A677B]">
            {copyError ? (
              <span className="text-[#9B2C2C] font-medium">
                Could not copy automatically. Select the text above to copy.
              </span>
            ) : copied ? (
              <span className="text-[#10203A] font-medium">
                Description copied to clipboard.
              </span>
            ) : draft ? (
              <span>Print-ready copy · Plain text, no emojis</span>
            ) : (
              <span>Output appears here once generated</span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {draft && (
              <button
                type="button"
                onClick={onRewrite}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-10 rounded-lg border border-[#D8CEBE] bg-white hover:bg-[#FAF7F2] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold text-[#10203A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10203A]"
              >
                <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Rewrite</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              disabled={!draft || isLoading}
              className="inline-flex items-center gap-2 px-5 py-2 min-h-10 rounded-lg bg-[#10203A] hover:bg-[#1B335B] disabled:bg-[#9BA5B4] disabled:cursor-not-allowed text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47316]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#E59A3C] shrink-0" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
