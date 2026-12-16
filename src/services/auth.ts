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

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function extendSession(ttlMs = SESSION_DURATION_MS): AuthSession | null {
  const current = getStoredSession();
  if (!current) return null;
  const updated: AuthSession = {
    ...current,
    expiresAt: Date.now() + ttlMs,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function expireSessionNowForTesting(): void {
  const current = getStoredSession();
  if (!current) return;
  const expired: AuthSession = {
    ...current,
    expiresAt: Date.now() - 1000,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(expired));
}

export async function seedStarterWorkspace(ownerId: string): Promise<void> {
  const existingProjects = await getByOwner<DesignProject>('projects', ownerId);
  if (existingProjects.length > 0) return;

  const folderEditorial: ProjectFolder = {
    id: generateId('fld'),
    ownerId,
    name: 'Editorial & Print',
    color: '#E85D4A',
    createdAt: Date.now() - 86400000 * 5,
  };

  const folderBrand: ProjectFolder = {
    id: generateId('fld'),
    ownerId,
    name: 'Client Campaigns',
    color: '#1E1C1A',
    createdAt: Date.now() - 86400000 * 3,
  };

  await putInStore('folders', folderEditorial);
  await putInStore('folders', folderBrand);

  const starterBrandKit: BrandKit = {
    id: generateId('bk'),
    ownerId,
    name: 'Atelier Coral & Cream',
    colors: [
      { id: 'c1', name: 'Studio Coral', hex: '#E85D4A' },
      { id: 'c2', name: 'Warm Cream', hex: '#FAF6F0' },
      { id: 'c3', name: 'Sandstone', hex: '#F3EDE2' },
      { id: 'c4', name: 'Charcoal Ink', hex: '#1E1C1A' },
      { id: 'c5', name: 'Muted Slate', hex: '#57524C' },
    ],
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'Plus Jakarta Sans',
    notes: 'Primary studio identity: pair warm cream negative space with bold charcoal headings and coral focal accents.',
    updatedAt: Date.now() - 86400000 * 2,
  };
  await putInStore('brandKits', starterBrandKit);

  const tplPoster = TEMPLATE_LIBRARY[0];
  const tplBotanical = TEMPLATE_LIBRARY[1];
  const tplPitch = TEMPLATE_LIBRARY[2];

  const clonedArtboards = (artboards: typeof tplPoster.artboards) =>
    JSON.parse(JSON.stringify(artboards));

  const project1: DesignProject = {
    id: generateId('prj'),
    ownerId,
    title: 'Autumn Design Forum Poster',
    folderId: folderEditorial.id,
    isFavorite: true,
    createdAt: Date.now() - 86400000 * 4,
    updatedAt: Date.now() - 3600000 * 2,
    thumbnailDataUrl: tplPoster.previewImageUrl || '',
    activeArtboardId: tplPoster.artboards[0].id,
    artboards: clonedArtboards(tplPoster.artboards),
  };

  const project2: DesignProject = {
    id: generateId('prj'),
    ownerId,
    title: 'Solis Botanical Launch',
    folderId: folderBrand.id,
    isFavorite: true,
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 3600000 * 6,
    thumbnailDataUrl: tplBotanical.previewImageUrl || '',
    activeArtboardId: tplBotanical.artboards[0].id,
    artboards: clonedArtboards(tplBotanical.artboards),
  };

  const project3: DesignProject = {
    id: generateId('prj'),
    ownerId,
    title: 'Q4 Design System Deck',
    folderId: folderBrand.id,
