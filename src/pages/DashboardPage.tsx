import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Folder,
  FolderPlus,
  Grid,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  List,
  LogOut,
  Menu,
  Palette,
  Plus,
  Search,
  Settings,
  Sliders,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FabricImage } from 'fabric';
import { CANVAS_SIZE_PRESETS, createBlankArtboard } from '../data/templates';
import {
  deleteFromStore,
  formatBytes,
  getByOwner,
  getWorkspaceStats,
  putInStore,
} from '../services/storage';
import type {
  AssetItem,
  AuthSession,
  BrandKit,
  DashboardTab,
  DesignProject,
  ProjectFolder,
  StorageStats,
  TemplateDefinition,
} from '../types/design';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';
import { AssetLibraryView } from '../components/dashboard/AssetLibraryView';
import { BrandKitView } from '../components/dashboard/BrandKitView';
import { PaletteGeneratorView } from '../components/dashboard/PaletteGeneratorView';
import { SettingsView } from '../components/dashboard/SettingsView';
import { TemplatesView } from '../components/dashboard/TemplatesView';

interface DashboardPageProps {
  session: AuthSession;
  initialTab?: DashboardTab;
  initialFolderId?: string | null;
  onOpenEditor: (projectId: string) => void;
  onLogout: () => void;
  onSessionUpdated: (next: AuthSession | null) => void;
  onNavigateLanding: () => void;
}

type SortKey = 'updatedAt' | 'title' | 'createdAt';

export function DashboardPage({
  session,
  initialTab = 'all',
  initialFolderId = null,
  onOpenEditor,
  onLogout,
  onSessionUpdated,
  onNavigateLanding,
}: DashboardPageProps) {
  const { showToast } = useToast();
  const importInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(initialFolderId);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('designsphere_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<DesignProject[]>([]);
  const [folders, setFolders] = useState<ProjectFolder[]>([]);
  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [storageStats, setStorageStats] = useState<StorageStats>({
    totalBytes: 0,
    projectsCount: 0,
    assetsCount: 0,
    snapshotsCount: 0,
    brandKitsCount: 0,
    quotaEstimateBytes: 50 * 1024 * 1024,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals
  const [newDesignOpen, setNewDesignOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('Untitled Design');
  const [newWidth, setNewWidth] = useState(1080);
  const [newHeight, setNewHeight] = useState(1080);
  const [newBgColor, setNewBgColor] = useState('#FAF6F0');
  const [newFolderId, setNewFolderId] = useState<string>('');

  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DesignProject | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<ProjectFolder | null>(null);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const [prjs, flds, bks, asts, stats] = await Promise.all([
        getByOwner<DesignProject>('projects', session.userId),
        getByOwner<ProjectFolder>('folders', session.userId),
        getByOwner<BrandKit>('brandKits', session.userId),
        getByOwner<AssetItem>('assets', session.userId),
        getWorkspaceStats(session.userId),
      ]);
      setProjects(prjs);
      setFolders(flds.sort((a, b) => a.createdAt - b.createdAt));
      setBrandKits(bks);
      setAssets(asts.sort((a, b) => b.createdAt - a.createdAt));
      setStorageStats(stats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [session.userId]);

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      localStorage.setItem('designsphere_sidebar_collapsed', String(next));
    } catch {
      // ignore
    }
  };

  const filteredProjects = useMemo(() => {
    let list = [...projects];
    if (selectedFolderId) {
      list = list.filter((p) => p.folderId === selectedFolderId);
    } else if (activeTab === 'favorites') {
      list = list.filter((p) => p.isFavorite);
    } else if (activeTab === 'recent') {
      list = list.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => p.title.toLowerCase().includes(q));
