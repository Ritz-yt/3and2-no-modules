import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type MobileNavContextType = {
  mobileOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: () => void;
  toggleMobileNav: () => void;
};

const MobileNavContext = createContext<MobileNavContextType | null>(null);

export function MobileNavProvider({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const openMobileNav = useCallback(() => setMobileOpen(true), []);
  const closeMobileNav = useCallback(() => setMobileOpen(false), []);
  const toggleMobileNav = useCallback(() => setMobileOpen((prev) => !prev), []);

  const value = useMemo(
    () => ({ mobileOpen, openMobileNav, closeMobileNav, toggleMobileNav }),
    [mobileOpen, openMobileNav, closeMobileNav, toggleMobileNav]
  );

  return <MobileNavContext.Provider value={value}>{children}</MobileNavContext.Provider>;
}

export function useMobileNav() {
  const ctx = useContext(MobileNavContext);
  if (!ctx) {
    throw new Error('useMobileNav must be used within MobileNavProvider');
  }
  return ctx;
}
