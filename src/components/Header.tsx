import {Plus} from 'lucide-react';

interface HeaderProps {
  onNewDish: () => void;
}

export function Header({onNewDish}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#10203A] text-[#FAF7F2] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#writer"
          className="font-display text-2xl font-semibold tracking-tight text-[#FAF7F2] hover:text-[#E59A3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E59A3C] rounded-sm"
        >
          Chai Point
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D6DFEC]"
        >
          <a
            href="#writer"
            className="hover:text-[#FAF7F2] underline-offset-8 hover:underline decoration-[#E59A3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E59A3C] rounded-sm"
          >
            Menu Writer
          </a>
          <a
            href="#samples"
            className="hover:text-[#FAF7F2] underline-offset-8 hover:underline decoration-[#E59A3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E59A3C] rounded-sm"
          >
            Sample Dishes
          </a>
          <a
            href="#recent-drafts"
            className="hover:text-[#FAF7F2] underline-offset-8 hover:underline decoration-[#E59A3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E59A3C] rounded-sm"
          >
            Recent Drafts
          </a>
          <a
            href="#house-style"
            className="hover:text-[#FAF7F2] underline-offset-8 hover:underline decoration-[#E59A3C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E59A3C] rounded-sm"
          >
            House Style
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewDish}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-10 rounded-lg bg-[#C47316] hover:bg-[#A95E0E] active:scale-[0.99] text-sm font-semibold text-white transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A3C]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>New Dish</span>
          </button>
        </div>
      </div>
    </header>
  );
}
