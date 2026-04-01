import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useMobileNav } from '../context/MobileNavContext';

export default function MobileAppHeader() {
  const { toggleMobileNav } = useMobileNav();

  return (
    <header className="lg:hidden sticky top-0 z-40 flex min-h-[3.5rem] shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F8FAFC] px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <Link to="/dashboard" className="flex min-w-0 flex-1 items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 shadow-lg shadow-slate-300/40">
          <span className="text-xl font-black tracking-tighter text-white">E</span>
        </div>
        <span className="truncate text-lg font-black tracking-tighter text-slate-950">Empowise</span>
      </Link>

      <button
        type="button"
        onClick={toggleMobileNav}
        className="flex h-11 min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm transition-colors active:bg-slate-50 touch-manipulation"
        aria-label="Open navigation menu"
      >
        <Menu className="h-6 w-6" strokeWidth={2} />
      </button>
    </header>
  );
}
