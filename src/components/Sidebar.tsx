import React, { useState, createContext, useContext, useEffect } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  Settings,
  LayoutDashboard,
  Shield,
  Briefcase,
  FileText,
  BarChart3,
  Search,
  User,
  LifeBuoy,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMobileNav } from '../context/MobileNavContext';

const SidebarContext = createContext({ expanded: true });

export default function Sidebar() {
  const [expanded, setExpanded] = useState(true);
  const [mobileAccountExpanded, setMobileAccountExpanded] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { mobileOpen, closeMobileNav } = useMobileNav();

  const handleCloseMobileNav = () => {
    setMobileAccountExpanded(false);
    closeMobileNav();
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileNav();
    };
    if (mobileOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, closeMobileNav]);

  const handleSignOut = () => {
    signOut();
    navigate('/');
    handleCloseMobileNav();
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
    { path: '/compliance', label: 'Compliance', icon: <Shield /> },
    { path: '/tenders', label: 'Tenders', icon: <Search /> },
    { path: '/contracts', label: 'Contracts', icon: <Briefcase /> },
    { path: '/projects', label: 'Projects', icon: <FileText /> },
    { path: '/books', label: 'Accounts', icon: <BarChart3 /> },
    { path: '/company-profile', label: 'Profile', icon: <User /> },
  ];

  if (['/', '/signin', '/signup'].includes(location.pathname)) {
    return null;
  }

  return (
    <>
      {/* Desktop sidebar — unchanged layout at lg+ */}
      <aside
        className="hidden h-screen shrink-0 lg:flex"
      >
        <nav className={`flex h-full min-w-0 flex-col border-r border-slate-800 bg-slate-950 shadow-2xl transition-[width] duration-200 ease-out ${expanded ? 'w-56' : 'w-20'}`}>
          <div className="flex items-center justify-between p-4 pb-2">
            <Link
              to="/dashboard"
              className={`flex items-center gap-3 overflow-hidden transition-all ${expanded ? 'w-48' : 'w-0'}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-lg shadow-slate-800/50">
                <span className="text-xl font-black tracking-tighter text-slate-950">E</span>
              </div>
              <span className="whitespace-nowrap text-xl font-black tracking-tighter text-white">Empowise</span>
            </Link>
            <button
              type="button"
              onClick={() => setExpanded((curr) => !curr)}
              className="rounded-lg bg-slate-800/50 p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {expanded ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          </div>

          <SidebarContext.Provider value={{ expanded }}>
            <ul className="mt-6 flex-1 px-3">
              {navLinks.map((link) => (
                <SidebarItem
                  key={link.path}
                  icon={link.icon}
                  text={link.label}
                  active={location.pathname.startsWith(link.path)}
                  to={link.path}
                />
              ))}
            </ul>

            <DesktopSidebarFooter user={user} location={location} onSignOut={handleSignOut} />
          </SidebarContext.Provider>
        </nav>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Main navigation">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/18 touch-manipulation"
            onClick={handleCloseMobileNav}
            aria-label="Close menu"
          />
          <nav className="animate-nav-drawer-right absolute right-0 top-0 flex h-full w-[min(17.5rem,82vw)] max-w-[280px] flex-col border-l border-slate-800 bg-slate-950 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
              <Link
                to="/dashboard"
                className="flex min-w-0 items-center gap-3"
                onClick={handleCloseMobileNav}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-lg">
                  <span className="text-xl font-black tracking-tighter text-slate-950">E</span>
                </div>
                <span className="truncate text-lg font-black tracking-tighter text-white">Empowise</span>
              </Link>
              <button
                type="button"
                onClick={handleCloseMobileNav}
                className="flex h-10 min-w-[40px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white touch-manipulation"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul className="shrink-0 px-2 py-2">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    onClick={handleCloseMobileNav}
                    className={`
                      relative my-1 flex min-h-[44px] items-center rounded-lg px-3 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition-all duration-300 touch-manipulation
                      ${
                        location.pathname.startsWith(link.path)
                          ? 'bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-800/50'
                          : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                      }
                    `}
                  >
                    {React.cloneElement(link.icon as React.ReactElement, {
                      size: 18,
                      className: 'shrink-0 transition-colors',
                    })}
                    <span className="ml-3">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto border-t border-slate-800 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
              <button
                type="button"
                onClick={() => setMobileAccountExpanded((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-800/80 touch-manipulation"
                aria-expanded={mobileAccountExpanded}
                aria-label="Toggle account menu"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-700 bg-slate-800">
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-4 w-4 text-slate-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-black text-white">{user?.email || user?.name}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">{user?.tier} Tier</p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${mobileAccountExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              {mobileAccountExpanded && (
                <div className="mt-1 space-y-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1.5">
                  <Link
                    to="/settings"
                    onClick={handleCloseMobileNav}
                    className={`flex min-h-[42px] items-center gap-2 rounded-md px-3 py-2 text-xs font-black uppercase tracking-[0.12em] transition-colors touch-manipulation ${
                      location.pathname.startsWith('/settings')
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <Settings className="h-4 w-4 shrink-0" />
                    Account
                  </Link>
                  <Link
                    to="/help-center"
                    onClick={handleCloseMobileNav}
                    className={`flex min-h-[42px] items-center gap-2 rounded-md px-3 py-2 text-xs font-black uppercase tracking-[0.12em] transition-colors touch-manipulation ${
                      location.pathname.startsWith('/help-center')
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <LifeBuoy className="h-4 w-4 shrink-0" />
                    Support
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex min-h-[42px] w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-rose-500 transition-colors hover:bg-rose-500/10 touch-manipulation"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

type FooterUser = {
  email: string;
  name: string;
  tier: string;
  profileImage?: string | null;
} | null;

function DesktopSidebarFooter({
  user,
  location,
  onSignOut,
}: {
  user: FooterUser;
  location: Location;
  onSignOut: () => void;
}) {
  const { expanded } = useContext(SidebarContext);
  const accountActive = location.pathname.startsWith('/settings');
  const supportActive = location.pathname.startsWith('/help-center');

  if (expanded) {
    return (
      <div className="mt-auto min-w-0 border-t border-slate-800 px-2 pb-3 pt-2">
        <div className="mx-1 box-border max-w-full rounded-xl border border-slate-800/90 bg-slate-900/55 p-1 shadow-inner">
          <Link
            to="/settings"
            className={`flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-black uppercase tracking-[0.12em] transition-colors ${
              accountActive
                ? 'bg-indigo-600/35 text-white ring-1 ring-indigo-500/45'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" strokeWidth={2} />
            Settings
          </Link>
          <Link
            to="/help-center"
            className={`mt-0.5 flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-black uppercase tracking-[0.12em] transition-colors ${
              supportActive
                ? 'bg-indigo-600/35 text-white ring-1 ring-indigo-500/45'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <LifeBuoy className="h-4 w-4 shrink-0" strokeWidth={2} />
            Support
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="mt-0.5 flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-black uppercase tracking-[0.12em] text-rose-400 transition-colors hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
            Log Out
          </button>
        </div>

        <div className="mt-3 flex min-w-0 items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-slate-700 bg-slate-800">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <User className="h-5 w-5 text-slate-500" />
            )}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-black text-white">{user?.email || user?.name}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{user?.tier} Tier</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-auto min-w-0 border-t border-slate-800 px-1.5 pb-3 pt-2">
      <div className="flex flex-col items-center gap-1">
        <FooterIconLink to="/settings" label="Account" active={accountActive} icon={Settings} />
        <FooterIconLink to="/help-center" label="Support" active={supportActive} icon={LifeBuoy} />
        <FooterIconButton label="Log out" icon={LogOut} onClick={onSignOut} danger />
      </div>
      <div className="mt-3 flex justify-center">
        <div
          className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-slate-700 bg-slate-800"
          title={user?.email || user?.name || 'Profile'}
        >
          {user?.profileImage ? (
            <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <User className="h-5 w-5 text-slate-500" />
          )}
        </div>
      </div>
    </div>
  );
}

function FooterIconLink({
  to,
  label,
  active,
  icon: Icon,
}: {
  to: string;
  label: string;
  active: boolean;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={to}
      title={label}
      className={`
        group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300
        ${
          active
            ? 'bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-900/40'
            : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
        }
      `}
    >
      <Icon size={20} strokeWidth={2} />
      <span
        className={`
        pointer-events-none absolute left-full z-[70] ml-3 whitespace-nowrap rounded-md bg-slate-800 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white opacity-0 shadow-lg
        transition-all duration-200
        invisible translate-x-[-4px] group-hover:visible group-hover:translate-x-0 group-hover:opacity-100
      `}
      >
        {label}
      </span>
    </Link>
  );
}

function FooterIconButton({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={`
        group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300
        ${danger ? 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}
      `}
    >
      <Icon size={20} strokeWidth={2} />
      <span
        className={`
        pointer-events-none absolute left-full z-[70] ml-3 whitespace-nowrap rounded-md bg-slate-800 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-white opacity-0 shadow-lg
        transition-all duration-200
        invisible translate-x-[-4px] group-hover:visible group-hover:translate-x-0 group-hover:opacity-100
      `}
      >
        {label}
      </span>
    </button>
  );
}

function SidebarItem({
  icon,
  text,
  active,
  to,
}: {
  icon: React.ReactNode;
  text: string;
  active: boolean;
  to: string;
}) {
  const { expanded } = useContext(SidebarContext);

  return (
    <Link
      to={to}
      className={`
      group relative my-1 flex cursor-pointer items-center rounded-lg px-4 py-3 text-sm font-black uppercase tracking-widest transition-all duration-300
      ${
        active
          ? 'bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-800/50'
          : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
      }
    `}
    >
      {React.cloneElement(icon as React.ReactElement, { size: 20, className: 'transition-colors' })}
      <span className={`overflow-hidden whitespace-nowrap transition-all ${expanded ? 'ml-4 flex-1' : 'w-0'}`}>{text}</span>

      {!expanded && (
        <div
          className={`
          invisible absolute left-full ml-6 rounded-md bg-slate-800 px-3 py-2 text-xs text-white opacity-20
          -translate-x-3 transition-all group-hover:visible group-hover:translate-x-0 group-hover:opacity-100
        `}
        >
          {text}
        </div>
      )}
    </Link>
  );
}
