import React from 'react';
import { Outlet } from 'react-router-dom';
import { MobileNavProvider } from '../context/MobileNavContext';
import MobileAppHeader from './MobileAppHeader';
import MobileNavRouteSync from './MobileNavRouteSync';
import Sidebar from './Sidebar';

export default function MainLayout() {
  return (
    <MobileNavProvider>
      <MobileNavRouteSync />
      <div className="flex h-[100dvh] min-h-0 w-full flex-col bg-[#F8FAFC] lg:h-screen lg:flex-row lg:overflow-hidden">
        <MobileAppHeader />
        <Sidebar />
        <main className="custom-scrollbar flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain pb-[env(safe-area-inset-bottom)]">
          <Outlet />
        </main>
      </div>
    </MobileNavProvider>
  );
}
