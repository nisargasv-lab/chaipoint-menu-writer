import {FormEvent, useRef, useState} from 'react';
import {AlertCircle, Loader2, PenLine} from 'lucide-react';
import {Header} from './components/Header';
import {MenuSlipResult} from './components/MenuSlipResult';
import {RecentDrafts} from './components/RecentDrafts';
import {SAMPLE_DISHES} from './data/sampleDishes';
import {MenuDraft, SampleDish} from './types/menu';

interface ApiSuccessPayload {
  dishName: string;
  ingredients: string;
  description: string;
  wordCount: number;
}

interface ApiErrorPayload {
  error?: string;
}

export default function App() {
  const [dishName, setDishName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [activeDraft, setActiveDraft] = useState<MenuDraft | null>(null);
  const [recentDrafts, setRecentDrafts] = useState<MenuDraft[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dishInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  async function requestDescription(targetDish: string, targetIngredients: string) {
    const cleanDish = targetDish.trim();
    const cleanIngredients = targetIngredients.trim();

    if (!cleanDish || !cleanIngredients) {
      setErrorMessage(
        !cleanDish
          ? 'Please enter a dish name before writing a menu description.'
          : 'Please enter three key ingredients so we can capture the dish faithfully.'
      );
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/menu-description', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          dishName: cleanDish,
          ingredients: cleanIngredients,
        }),
        signal: controller.signal,
      });

      let payload: ApiSuccessPayload | ApiErrorPayload | null = null;
      try {
        payload = (await response.json()) as ApiSuccessPayload | ApiErrorPayload;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const message =
          (payload && 'error' in payload && typeof payload.error === 'string' && payload.error) ||
          'Something went wrong while contacting the kitchen copywriter. Please try again.';
        setErrorMessage(message);
        return;
      }

      if (
        !payload ||
        !('description' in payload) ||
        typeof payload.description !== 'string' ||
        !payload.description.trim()
      ) {
        setErrorMessage('Received an empty response. Please try writing the description again.');
        return;
      }

      const timestamp = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newDraft: MenuDraft = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dishName: payload.dishName,
        ingredients: payload.ingredients,
        description: payload.description,
        wordCount: payload.wordCount,
        createdAt: timestamp,
      };

      setActiveDraft(newDraft);
      setRecentDrafts((prev) => [newDraft, ...prev].slice(0, 8));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setErrorMessage(
        'Could not reach the Chai Point server. Check your connection and try again.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void requestDescription(dishName, ingredients);
  }

  function handleNewDish() {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setDishName('');
    setIngredients('');
    setErrorMessage(null);
    dishInputRef.current?.focus();
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleApplySample(sample: SampleDish) {
    setDishName(sample.dishName);
    setIngredients(sample.ingredients);
    setErrorMessage(null);
    dishInputRef.current?.focus();
  }

  function handleSelectDraft(draft: MenuDraft) {
    setDishName(draft.dishName);
    setIngredients(draft.ingredients);
    setActiveDraft(draft);
    setErrorMessage(null);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleRewrite() {
    const targetDish = dishName.trim() || activeDraft?.dishName || '';
    const targetIngredients = ingredients.trim() || activeDraft?.ingredients || '';
    if (!targetDish || !targetIngredients) return;
    void requestDescription(targetDish, targetIngredients);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#10203A]">
      <Header onNewDish={handleNewDish} />

      <main id="writer" className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 sm:py-12">
        <div className="max-w-2xl mb-9">
          <p className="text-xs font-semibold text-[#A9530A] mb-2">
            Kolkata Café Copy Desk <span aria-hidden="true">·</span> Seasonal &amp; Daily Boards
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#10203A] leading-[1.12]">
            Chai Point Menu Writer
          </h1>
          <p className="text-base text-[#4B586E] mt-3 leading-relaxed">
            Enter a dish name and three defining ingredients to craft a warm, sensory menu
            description tailored for our printed cards and counter boards.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <section
            aria-label="Dish details form"
            className="lg:col-span-6 bg-white border border-[#E5DDD0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#10203A]">
                  Dish Details
                </h2>
                <p className="text-sm text-[#5A677B] mt-1">
                  Keep ingredients specific—spices, textures, and cooking methods shine best.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="dish-name"
                  className="block text-sm font-semibold text-[#10203A]"
                >
                  Dish name
                </label>
                <input
                  ref={dishInputRef}
                  id="dish-name"
                  name="dishName"
                  type="text"
                  value={dishName}
                  onChange={(e) => {
                    setDishName(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g. Kulhad Adrak Chai"
                  maxLength={140}
                  autoComplete="off"
                  disabled={isLoading}
                  className="w-full px-4 py-3 min-h-12 rounded-xl bg-[#FAF7F2] border border-[#DDD4C5] text-[#10203A] placeholder:text-[#7A8494] text-base transition-colors focus:bg-white focus:border-[#C47316] focus:outline-2 focus:outline-offset-0 focus:outline-[#C47316]/30 disabled:opacity-60"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="key-ingredients"
                  className="block text-sm font-semibold text-[#10203A]"
                >
                  Three key ingredients
                </label>
                <textarea
                  id="key-ingredients"
                  name="ingredients"
                  rows={3}
                  value={ingredients}
                  onChange={(e) => {
                    setIngredients(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g. Assam CTC leaves, crushed fresh ginger, roasted green cardamom"
                  maxLength={280}
                  disabled={isLoading}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#DDD4C5] text-[#10203A] placeholder:text-[#7A8494] text-base leading-relaxed resize-none transition-colors focus:bg-white focus:border-[#C47316] focus:outline-2 focus:outline-offset-0 focus:outline-[#C47316]/30 disabled:opacity-60"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#FDF2F2] border border-[#EBC4C4] text-[#7F1D1D] text-sm"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#9B2C2C]" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold">Unable to write description</p>
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-12 rounded-xl bg-[#A9530A] hover:bg-[#8E4407] active:scale-[0.99] disabled:bg-[#C69C72] disabled:cursor-not-allowed text-base font-semibold text-white transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10203A]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>Writing Description...</span>
                    </>
                  ) : (
                    <>
                      <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Write Description</span>
                    </>
                  )}
                </button>

                {(dishName || ingredients) && !isLoading && (
                  <button
                    type="button"
                    onClick={handleNewDish}
                    className="px-4 py-3 min-h-12 rounded-xl text-sm font-semibold text-[#4B586E] hover:text-[#10203A] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10203A]"
                  >
                    Clear fields
                  </button>
                )}
              </div>
            </form>

            <div id="samples" className="pt-7 mt-8 border-t border-[#EFE8DC]">
              <p className="text-xs font-semibold text-[#5A677B] mb-3">
                Quick Kolkata café examples
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SAMPLE_DISHES.map((sample) => (
                  <button
                    key={sample.dishName}
                    type="button"
                    onClick={() => handleApplySample(sample)}
                    disabled={isLoading}
                    className="text-left px-3.5 py-2.5 rounded-lg border border-[#EAE2D5] hover:border-[#C47316] hover:bg-[#FAF7F2] disabled:opacity-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47316]"
                  >
                    <span className="block text-sm font-semibold text-[#10203A] truncate">
                      {sample.dishName}
                    </span>
                    <span className="block text-xs text-[#5A677B] truncate mt-0.5">
                      {sample.ingredients}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="lg:col-span-6">
            <MenuSlipResult
              draft={activeDraft}
              pendingDishName={dishName.trim()}
              isLoading={isLoading}
              onRewrite={handleRewrite}
            />
          </div>
        </div>

        <RecentDrafts
          drafts={recentDrafts}
          activeDraftId={activeDraft?.id ?? null}
          onSelectDraft={handleSelectDraft}
        />

        <section id="house-style" className="pt-12 mt-12 border-t border-[#E5DDD0]">
          <h2 className="font-display text-2xl font-semibold text-[#10203A] tracking-tight mb-6">
            Chai Point House Style
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-[#10203A]">01. Measured Length</h3>
              <p className="text-sm text-[#4B586E] leading-relaxed mt-2">
                Every entry lands between 35 and 45 words—long enough to evoke aroma and texture,
                concise enough to sit cleanly on printed table menus.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#10203A]">02. Warm &amp; Sensory</h3>
              <p className="text-sm text-[#4B586E] leading-relaxed mt-2">
                Descriptions spotlight real kitchen craft: slow-simmered spices, crisp pastry
                layers, toasted warmth, and the unhurried pace of a Kolkata café.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#10203A]">03. Honest Voice</h3>
              <p className="text-sm text-[#4B586E] leading-relaxed mt-2">
                Plain, inviting prose without emojis, exclamation clutter, or exaggerated claims—so
                the ingredients speak for themselves.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5DDD0] bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A677B]">
          <span>Chai Point · Kolkata</span>
          <span>Staff Menu Copy Desk</span>
        </div>
      </footer>
    </div>
  );
}
