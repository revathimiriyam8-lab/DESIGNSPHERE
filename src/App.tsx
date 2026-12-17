import React, { useCallback, useEffect, useState } from 'react';
import { ToastProvider, useToast } from './components/common/Toast';
import { TEMPLATE_LIBRARY } from './data/templates';
import { AuthPages } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { LandingPage } from './pages/LandingPage';
import {
  ensureDemoUserExists,
  getStoredSession,
  isSessionExpired,
  loginWithDemoAccount,
  logoutUser,
} from './services/auth';
import { putInStore } from './services/storage';
import type { AppRoute, AuthSession, DesignProject } from './types/design';

function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = clean.split('?');
  const params = new URLSearchParams(queryPart || '');

  if (pathPart === '/login') {
    return { page: 'login', reason: params.get('reason') || undefined };
  }
  if (pathPart === '/register') {
    return { page: 'register' };
  }
  if (pathPart === '/forgot-password') {
    return { page: 'forgot-password' };
  }
  if (pathPart === '/dashboard') {
    return { page: 'dashboard' };
  }
  if (pathPart.startsWith('/editor/')) {
    const projectId = pathPart.slice('/editor/'.length).trim();
    if (projectId) return { page: 'editor', projectId };
  }
  return { page: 'landing' };
}

function DesignSphereRouter() {
  const { showToast } = useToast();
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);

  const navigate = useCallback((hash: string) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
    }
  }, []);

  // Ensure demo account exists in IndexedDB on first load
  useEffect(() => {
    ensureDemoUserExists().catch(() => {});
  }, []);

  // Hash change listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Periodic & window-focus session expiry monitor
  useEffect(() => {
    const checkExpiry = () => {
      if (session && isSessionExpired()) {
        setSession(null);
        showToast('Your local session expired. Please sign in again.', 'info');
        navigate('#/login?reason=expired');
      }
    };
    const interval = window.setInterval(checkExpiry, 15000);
    window.addEventListener('focus', checkExpiry);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', checkExpiry);
    };
  }, [session, navigate, showToast]);

  // Route Guards:
  // 1) Protected routes (/dashboard, /editor/:id) redirect unauthenticated users to /login
  // 2) Auth routes (/login, /register, /forgot-password) redirect authenticated users to /dashboard
  useEffect(() => {
    const activeSession = getStoredSession();
    if (activeSession?.userId !== session?.userId) {
      setSession(activeSession);
    }

    if ((route.page === 'dashboard' || route.page === 'editor') && !activeSession) {
      const expired = isSessionExpired();
      navigate(expired ? '#/login?reason=expired' : '#/login?reason=protected');
      return;
    }

    if (
      (route.page === 'login' || route.page === 'register' || route.page === 'forgot-password') &&
      activeSession
    ) {
      navigate('#/dashboard');
    }
  }, [route, session, navigate]);

  const instantiateTemplateAndOpen = useCallback(
    async (templateId: string, activeSession: AuthSession) => {
      const tpl = TEMPLATE_LIBRARY.find((t) => t.id === templateId);
      if (!tpl) {
        navigate('#/dashboard');
        return;
      }
      const clonedArtboards = JSON.parse(JSON.stringify(tpl.artboards)).map(
        (ab: (typeof tpl.artboards)[number], idx: number) => ({
          ...ab,
          id: `ab-${Date.now().toString(36)}-${idx}`,
        })
      );
      const project: DesignProject = {
