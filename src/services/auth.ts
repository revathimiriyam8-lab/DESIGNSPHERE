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
    isFavorite: false,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 3600000 * 14,
    thumbnailDataUrl: '',
    activeArtboardId: tplPitch.artboards[0].id,
    artboards: clonedArtboards(tplPitch.artboards),
  };

  await putInStore('projects', project1);
  await putInStore('projects', project2);
  await putInStore('projects', project3);

  const initialSnapshot: ProjectSnapshot = {
    id: generateId('snp'),
    projectId: project1.id,
    ownerId,
    label: 'Initial Exhibition Grid',
    createdAt: Date.now() - 3600000 * 5,
    artboards: clonedArtboards(tplPoster.artboards),
    thumbnailDataUrl: project1.thumbnailDataUrl,
  };
  await putInStore('snapshots', initialSnapshot);
}

export async function ensureDemoUserExists(): Promise<UserAccount> {
  const existing = await getUserByEmail(DEMO_CREDENTIALS.email);
  if (existing) {
    return existing;
  }
  const salt = generateSalt();
  const passwordHash = await hashPassword(DEMO_CREDENTIALS.password, salt);
  const demoUser: UserAccount = {
    id: 'usr-demo-studio',
    email: DEMO_CREDENTIALS.email,
    name: DEMO_CREDENTIALS.name,
    roleTitle: DEMO_CREDENTIALS.roleTitle,
    avatarUrl: '/src/assets/images/avatar_creative_director_1797395704635.jpg',
    passwordHash,
    salt,
    createdAt: Date.now(),
  };
  await putInStore('users', demoUser);
  await seedStarterWorkspace(demoUser.id);
  return demoUser;
}

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
  roleTitle?: string;
  seedSamples?: boolean;
}): Promise<AuthSession> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.name.trim();
  if (!cleanName || cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (params.password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const existing = await getUserByEmail(cleanEmail);
  if (existing) {
    throw new Error('An account with this email already exists in this browser.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(params.password, salt);

  const user: UserAccount = {
    id: generateId('usr'),
    email: cleanEmail,
    name: cleanName,
    roleTitle: params.roleTitle?.trim() || 'Designer',
    passwordHash,
    salt,
    createdAt: Date.now(),
  };

  await putInStore('users', user);

  if (params.seedSamples) {
    await seedStarterWorkspace(user.id);
  } else {
    // Create one default personal brand kit so Brand Kit tab is immediately useful
    await putInStore<BrandKit>('brandKits', {
      id: generateId('bk'),
      ownerId: user.id,
      name: `${cleanName.split(' ')[0]}'s Studio Palette`,
      colors: [
        { id: 'c1', name: 'Coral Accent', hex: '#E85D4A' },
        { id: 'c2', name: 'Warm Cream', hex: '#FAF6F0' },
        { id: 'c3', name: 'Charcoal', hex: '#1E1C1A' },
      ],
      headingFont: 'Bricolage Grotesque',
      bodyFont: 'Plus Jakarta Sans',
      notes: 'Starter workspace palette.',
      updatedAt: Date.now(),
    });
  }

  return saveSession(user);
}

export async function loginUser(email: string, password: string): Promise<AuthSession> {
  await ensureDemoUserExists();

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Email and password are required.');
  }

  const user = await getUserByEmail(cleanEmail);
  if (!user) {
    throw new Error('No local account matches that email address.');
  }

  const candidateHash = await hashPassword(password, user.salt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  return saveSession(user);
}

export async function loginWithDemoAccount(): Promise<AuthSession> {
  const demoUser = await ensureDemoUserExists();
  await seedStarterWorkspace(demoUser.id);
  return saveSession(demoUser);
}

export async function verifyEmailForReset(email: string): Promise<{ exists: boolean; name?: string }> {
  await ensureDemoUserExists();
  const user = await getUserByEmail(email.trim().toLowerCase());
  if (!user) return { exists: false };
  return { exists: true, name: user.name };
}

export async function resetLocalPassword(email: string, newPassword: string): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }
  const user = await getUserByEmail(email.trim().toLowerCase());
  if (!user) {
    throw new Error('Account not found.');
  }
  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  await putInStore<UserAccount>('users', {
    ...user,
    salt,
    passwordHash,
  });
}

export async function updateUserProfile(
  userId: string,
  updates: { name: string; roleTitle: string }
): Promise<AuthSession> {
  const current = getStoredSession();
  if (!current || current.userId !== userId) {
    throw new Error('Your session has expired. Please log in again.');
  }
  const user = await getUserByEmail(current.email);
  if (!user) {
    throw new Error('Account record could not be found.');
  }
  const cleanName = updates.name.trim();
  if (cleanName.length < 2) {
    throw new Error('Name must be at least 2 characters.');
  }
  const updatedUser: UserAccount = {
    ...user,
    name: cleanName,
    roleTitle: updates.roleTitle.trim() || 'Designer',
  };
  await putInStore('users', updatedUser);
  return saveSession(updatedUser, Math.max(60000, current.expiresAt - Date.now()));
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const session = getStoredSession();
  if (!session || session.userId !== userId) {
    throw new Error('Session expired. Please log in again.');
  }
  const user = await getUserByEmail(session.email);
  if (!user) throw new Error('Account not found.');

  const currentHash = await hashPassword(currentPassword, user.salt);
  if (currentHash !== user.passwordHash) {
    throw new Error('Current password is incorrect.');
  }
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }
  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  await putInStore<UserAccount>('users', {
    ...user,
    salt,
    passwordHash,
  });
}
