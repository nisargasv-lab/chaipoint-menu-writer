import {useState} from 'react';
import {Check, Copy, ArrowUpRight} from 'lucide-react';
import {MenuDraft} from '../types/menu';

interface RecentDraftsProps {
  drafts: MenuDraft[];
  activeDraftId: string | null;
  onSelectDraft: (draft: MenuDraft) => void;
}

export function RecentDrafts({drafts, activeDraftId, onSelectDraft}: RecentDraftsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopyDraft(draft: MenuDraft) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(draft.description);
        setCopiedId(draft.id);
        window.setTimeout(() => {
          setCopiedId((current) => (current === draft.id ? null : current));
        }, 1800);
      }
    } catch {
      // Clipboard blocked; selecting the draft loads it into the main result box for manual copy.
      onSelectDraft(draft);
    }
  }

  return (
    <section id="recent-drafts" className="pt-12 mt-12 border-t border-[#E5DDD0]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#10203A] tracking-tight">
            Recent Shift Drafts
          </h2>
          <p className="text-sm text-[#5A677B] mt-1">
            Menu lines written during this session remain ready to copy or revisit.
          </p>
        </div>
        <p className="text-xs font-medium text-[#5A677B] tabular-nums">
          {drafts.length} {drafts.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      {drafts.length === 0 ? (
        <div className="py-8 px-6 bg-white/70 border border-[#E5DDD0] rounded-xl text-sm text-[#5A677B]">
          No menu descriptions written yet this session. Your finished entries will be collected
          here automatically.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drafts.map((item) => {
            const isActive = item.id === activeDraftId;
            return (
              <article
                key={item.id}
                className={`p-6 rounded-xl bg-white border transition-colors ${
                  isActive ? 'border-[#C47316]' : 'border-[#E5DDD0]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#10203A]">
                      {item.dishName}
                    </h3>
                    <p className="text-xs text-[#5A677B] mt-1 tabular-nums">
                      {item.wordCount} words <span aria-hidden="true">·</span> {item.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyDraft(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-9 rounded-lg border border-[#E5DDD0] hover:bg-[#FAF7F2] text-xs font-semibold text-[#10203A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10203A]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#A9530A]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDraft(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-9 rounded-lg text-xs font-semibold text-[#A9530A] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47316]"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[#22314A] mt-4">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
