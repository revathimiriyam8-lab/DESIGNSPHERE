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

