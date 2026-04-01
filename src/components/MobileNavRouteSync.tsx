import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMobileNav } from '../context/MobileNavContext';

/** Closes the mobile drawer when the route changes (same UX as tapping a link). */
export default function MobileNavRouteSync() {
  const { pathname } = useLocation();
  const { closeMobileNav } = useMobileNav();

  useEffect(() => {
    closeMobileNav();
  }, [pathname, closeMobileNav]);

  return null;
}
