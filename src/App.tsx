import React, { useEffect, useState } from 'react';
import { AdminAuthFlow } from './components/AdminAuthFlow';
import { AdminDashboard } from './components/AdminDashboard';
import { CustomerDashboard } from './components/CustomerDashboard';
import { Footer } from './components/Footer';
import { LandingAuthView } from './components/LandingAuthView';
import type { AdminUser, CustomerSnapshot } from './types/loyalty';

type AppView = 'landing' | 'customer' | 'admin-auth' | 'admin-dashboard';

function isAdminHash(hash: string): boolean {
  const normalized = hash.replace(/^#\/?/, '').toLowerCase();
  return normalized === 'admin' || normalized === 'staff-portal';
}

export default function App() {
  const [view, setView] = useState<AppView>(() =>
    typeof window !== 'undefined' && isAdminHash(window.location.hash)
      ? 'admin-auth'
      : 'landing'
  );

  // Tokens held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [customerSession, setCustomerSession] = useState<{
    token: string;
    snapshot: CustomerSnapshot;
  } | null>(null);

  const [adminSession, setAdminSession] = useState<{
    token: string;
    admin: AdminUser;
  } | null>(null);

  // Listen for direct protected URL hash access (#admin or #staff-portal)
  useEffect(() => {
    const handleHashChange = () => {
      if (isAdminHash(window.location.hash)) {
        setView(adminSession ? 'admin-dashboard' : 'admin-auth');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [adminSession]);

  const openHiddenAdminGate = () => {
    if (adminSession) {
      setView('admin-dashboard');
    } else {
      setView('admin-auth');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCustomerAuthenticated = (token: string, snapshot: CustomerSnapshot) => {
    setCustomerSession({ token, snapshot });
    setView('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCustomerLogout = () => {
    setCustomerSession(null);
    setView('landing');
  };

  const handleAdminAuthenticated = (token: string, admin: AdminUser) => {
    setAdminSession({ token, admin });
    setView('admin-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    if (typeof window !== 'undefined' && isAdminHash(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setView(customerSession ? 'customer' : 'landing');
  };

  const handleCancelAdmin = () => {
    if (typeof window !== 'undefined' && isAdminHash(window.location.hash)) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setView(customerSession ? 'customer' : 'landing');
  };

  if (view === 'admin-auth') {
    return (
      <AdminAuthFlow
        onAdminAuthenticated={handleAdminAuthenticated}
        onCancel={handleCancelAdmin}
      />
    );
  }

  if (view === 'admin-dashboard' && adminSession) {
    return (
      <AdminDashboard
        token={adminSession.token}
        admin={adminSession.admin}
        onLogout={handleAdminLogout}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0C]">
      <div className="flex-1">
        {view === 'customer' && customerSession ? (
          <CustomerDashboard
            token={customerSession.token}
            initialSnapshot={customerSession.snapshot}
            onLogout={handleCustomerLogout}
          />
        ) : (
          <LandingAuthView onAuthenticated={handleCustomerAuthenticated} />
        )}
      </div>
      <Footer
        onRequestAdminAccess={openHiddenAdminGate}
        showAdminTrigger={view !== 'customer'}
      />
    </div>
  );
}
