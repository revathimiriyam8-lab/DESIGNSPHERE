import { TEMPLATE_LIBRARY } from '../data/templates';
import type {
  AuthSession,
  BrandKit,
  DesignProject,
  ProjectFolder,
  ProjectSnapshot,
  UserAccount,
} from '../types/design';
import {
  getByOwner,
  getUserByEmail,
  putInStore,
} from './storage';

const SESSION_KEY = 'designsphere_auth_session';
export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export const DEMO_CREDENTIALS = {
  email: 'studio@designsphere.app',
  password: 'Design2026!',
  name: 'Clara Mercer',
  roleTitle: 'Creative Director',
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 11)}`;
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback when Web Crypto subtle is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (!session || !session.userId || !session.expiresAt) return null;
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function isSessionExpired(): boolean {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw) as AuthSession;
    if (session && Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function saveSession(user: UserAccount, ttlMs = SESSION_DURATION_MS): AuthSession {
  const session: AuthSession = {
    userId: user.id,
    email: user.email,
    name: user.name,
    roleTitle: user.roleTitle,
    avatarUrl: user.avatarUrl,
    createdAt: Date.now(),
    expiresAt: Date.now() + ttlMs,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}
