export interface UserAccount {
  id: string;
  email: string;
  name: string;
  roleTitle: string;
  avatarUrl?: string;
  passwordHash: string;
  salt: string;
  createdAt: number;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  roleTitle: string;
  avatarUrl?: string;
  createdAt: number;
  expiresAt: number;
}

export interface ArtboardBackground {
  type: 'solid' | 'linear' | 'radial';
  color: string;
  gradientStart: string;
  gradientEnd: string;
  gradientAngle: number;
}

export interface Artboard {
  id: string;
  name: string;
  width: number;
  height: number;
  background: ArtboardBackground;
  fabricJson: Record<string, unknown>;
}

export interface DesignProject {
  id: string;
  ownerId: string;
  title: string;
  folderId: string | null;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  thumbnailDataUrl: string;
  activeArtboardId: string;
  artboards: Artboard[];
}

export interface ProjectFolder {
  id: string;
  ownerId: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface AssetItem {
  id: string;
  ownerId: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: number;
  isBuiltIn?: boolean;
}

export interface BrandColor {
  id: string;
  name: string;
  hex: string;
}

export interface BrandKit {
  id: string;
  ownerId: string;
  name: string;
  colors: BrandColor[];
  headingFont: string;
  bodyFont: string;
  notes: string;
  updatedAt: number;
}

export interface ProjectSnapshot {
  id: string;
  projectId: string;
  ownerId: string;
  label: string;
  createdAt: number;
  artboards: Artboard[];
  thumbnailDataUrl: string;
}

export type TemplateCategory =
  | 'All'
  | 'Social Media'
  | 'Editorial & Print'
  | 'Branding'
  | 'Presentations';

export interface TemplateDefinition {
  id: string;
  title: string;
  category: Exclude<TemplateCategory, 'All'>;
  width: number;
  height: number;
  description: string;
  accentColor: string;
  previewImageUrl?: string;
  artboards: Artboard[];
}

export interface StorageStats {
  totalBytes: number;
  projectsCount: number;
  assetsCount: number;
  snapshotsCount: number;
  brandKitsCount: number;
  quotaEstimateBytes: number;
}

export interface WorkspaceBackupPayload {
  app: 'DesignSphere';
  version: 1;
  exportedAt: number;
  ownerEmail: string;
  projects: DesignProject[];
  folders: ProjectFolder[];
  brandKits: BrandKit[];
  assets: AssetItem[];
  snapshots: ProjectSnapshot[];
}

export type DashboardTab =
  | 'all'
  | 'recent'
  | 'favorites'
  | 'templates'
  | 'brand-kit'
  | 'palettes'
  | 'assets'
  | 'settings';

export type AppRoute =
  | { page: 'landing' }
  | { page: 'login'; reason?: string }
  | { page: 'register' }
  | { page: 'forgot-password' }
  | { page: 'dashboard'; tab?: DashboardTab; folderId?: string | null }
  | { page: 'editor'; projectId: string };
