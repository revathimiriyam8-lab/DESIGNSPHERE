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
    }

    list.sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      if (sortKey === 'createdAt') return b.createdAt - a.createdAt;
      return b.updatedAt - a.updatedAt;
    });
    return list;
  }, [projects, selectedFolderId, activeTab, searchQuery, sortKey]);

  const createBlankDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = Math.max(100, Math.min(4096, Number(newWidth) || 1080));
    const h = Math.max(100, Math.min(4096, Number(newHeight) || 1080));
    const artboard = createBlankArtboard('Artboard 1', w, h, newBgColor);
    const project: DesignProject = {
      id: `prj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId: session.userId,
      title: newTitle.trim() || 'Untitled Design',
      folderId: newFolderId || selectedFolderId || null,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      thumbnailDataUrl: '',
      activeArtboardId: artboard.id,
      artboards: [artboard],
    };
    await putInStore('projects', project);
    setNewDesignOpen(false);
    showToast(`Created "${project.title}"`, 'success');
    onOpenEditor(project.id);
  };

  const createFromTemplate = async (tpl: TemplateDefinition) => {
    const clonedArtboards = JSON.parse(JSON.stringify(tpl.artboards)).map(
      (ab: TemplateDefinition['artboards'][number], idx: number) => ({
        ...ab,
        id: `ab-${Date.now().toString(36)}-${idx}`,
      })
    );
    const project: DesignProject = {
      id: `prj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId: session.userId,
      title: tpl.title,
      folderId: selectedFolderId || null,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      thumbnailDataUrl: tpl.previewImageUrl || '',
      activeArtboardId: clonedArtboards[0].id,
      artboards: clonedArtboards,
    };
    await putInStore('projects', project);
    showToast(`Created design from "${tpl.title}"`, 'success');
    onOpenEditor(project.id);
  };

  const createFromAsset = async (asset: AssetItem) => {
    const width = Math.min(1600, Math.max(800, asset.width));
    const height = Math.round((width / asset.width) * asset.height);
    const artboard = createBlankArtboard('Artboard 1', width, height, '#FAF6F0');
    try {
      const img = await FabricImage.fromURL(asset.dataUrl, { crossOrigin: 'anonymous' });
      const scale = Math.min((width * 0.8) / (img.width || width), (height * 0.8) / (img.height || height));
      img.set({
        left: width / 2,
        top: height / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      artboard.fabricJson = {
        version: '7.4.0',
        objects: [{ ...img.toObject(), id: `img-${Date.now()}`, name: asset.name, locked: false }],
      };
    } catch {
      // Fallback to blank artboard if image fails to preload
    }

    const project: DesignProject = {
      id: `prj-${Date.now().toString(36)}`,
      ownerId: session.userId,
      title: `${asset.name} Layout`,
      folderId: null,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      thumbnailDataUrl: asset.dataUrl,
      activeArtboardId: artboard.id,
      artboards: [artboard],
    };
    await putInStore('projects', project);
    onOpenEditor(project.id);
  };

  const toggleFavorite = async (project: DesignProject) => {
    const updated = { ...project, isFavorite: !project.isFavorite };
    await putInStore('projects', updated);
    setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
  };

  const duplicateProject = async (project: DesignProject) => {
    const copy: DesignProject = {
      ...JSON.parse(JSON.stringify(project)),
      id: `prj-${Date.now().toString(36)}`,
      title: `${project.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await putInStore('projects', copy);
    await loadWorkspace();
    showToast(`Duplicated "${project.title}"`, 'success');
  };

  const exportProjectJson = (project: DesignProject) => {
    const payload = {
      app: 'DesignSphereProject',
      version: 1,
      exportedAt: Date.now(),
      project,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'design'}.designsphere.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported project JSON file', 'success');
  };

  const handleImportProjectJson = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const text = await files[0].text();
      const parsed = JSON.parse(text) as { app?: string; project?: DesignProject; artboards?: DesignProject['artboards']; title?: string };
      const source = parsed.app === 'DesignSphereProject' && parsed.project ? parsed.project : (parsed as DesignProject);
      if (!source || !Array.isArray(source.artboards) || source.artboards.length === 0) {
        throw new Error('Invalid DesignSphere project JSON file.');
      }
      const imported: DesignProject = {
        ...source,
        id: `prj-${Date.now().toString(36)}`,
        ownerId: session.userId,
        title: source.title ? `${source.title} (Imported)` : 'Imported Design',
        folderId: selectedFolderId || null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await putInStore('projects', imported);
      await loadWorkspace();
      showToast(`Imported "${imported.title}"`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import JSON project.', 'error');
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const moveProjectToFolder = async (project: DesignProject, folderId: string | null) => {
    const updated = { ...project, folderId, updatedAt: Date.now() };
    await putInStore('projects', updated);
    setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
    showToast('Moved design to folder', 'info');
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = folderNameInput.trim();
    if (!clean) return;
    const folder: ProjectFolder = {
      id: `fld-${Date.now().toString(36)}`,
      ownerId: session.userId,
      name: clean,
      color: '#E85D4A',
      createdAt: Date.now(),
    };
    await putInStore('folders', folder);
    setFolderNameInput('');
    setNewFolderOpen(false);
    await loadWorkspace();
    showToast(`Folder "${clean}" created`, 'success');
  };

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    await deleteFromStore('projects', deleteTarget.id);
    setDeleteTarget(null);
    await loadWorkspace();
    showToast('Design deleted', 'info');
  };

  const confirmDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    // Unassign projects in folder before deleting
    for (const p of projects.filter((prj) => prj.folderId === deleteFolderTarget.id)) {
      await putInStore('projects', { ...p, folderId: null });
    }
    await deleteFromStore('folders', deleteFolderTarget.id);
    if (selectedFolderId === deleteFolderTarget.id) setSelectedFolderId(null);
    setDeleteFolderTarget(null);
    await loadWorkspace();
    showToast('Folder removed', 'info');
  };

  const navItems: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'all', label: 'All Designs', icon: Home },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'brand-kit', label: 'Brand Kit', icon: Sliders },
    { id: 'palettes', label: 'Palette Studio', icon: Palette },
    { id: 'assets', label: 'Asset Library', icon: ImageIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const isProjectListTab =
    activeTab === 'all' || activeTab === 'recent' || activeTab === 'favorites' || selectedFolderId !== null;

  const storagePercent = Math.min(
    100,
    Math.max(2, Math.round((storageStats.totalBytes / storageStats.quotaEstimateBytes) * 100))
  );

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={onNavigateLanding}
            className={`font-display font-bold text-lg tracking-tight text-[#1E1C1A] whitespace-nowrap ${
              sidebarCollapsed ? 'hidden' : 'block'
            }`}
          >
            DesignSphere
          </button>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex p-1.5 rounded-lg text-[#57524C] hover:text-[#1E1C1A] hover:bg-[#E6DFD3]/60"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && selectedFolderId === null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSelectedFolderId(null);
                  setMobileSidebarOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#1E1C1A] text-[#FAF6F0]'
                    : 'text-[#3F3B36] hover:bg-[#E6DFD3]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="pt-4 border-t border-[#E6DFD3]">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#756F67]">
                Folders
              </span>
              <button
                type="button"
                onClick={() => setNewFolderOpen(true)}
                aria-label="Create folder"
                className="p-1 rounded hover:bg-[#E6DFD3]/70 text-[#57524C] hover:text-[#1E1C1A]"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-1">
              {folders.length === 0 ? (
                <p className="px-2 text-xs text-[#756F67]">No folders yet</p>
              ) : (
                folders.map((folder) => {
                  const active = selectedFolderId === folder.id;
                  return (
                    <div
                      key={folder.id}
                      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active ? 'bg-[#FCE9E6] text-[#B33828]' : 'text-[#3F3B36] hover:bg-[#E6DFD3]/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFolderId(folder.id);
                          setActiveTab('all');
                          setMobileSidebarOpen(false);
                        }}
                        className="flex items-center gap-2 flex-1 min-w-0 text-left"
                      >
                        <Folder className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{folder.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteFolderTarget(folder)}
                        aria-label={`Delete folder ${folder.name}`}
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-[#756F67] hover:text-[#B33828]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Storage & Profile */}
      <div className="space-y-4 pt-4 border-t border-[#E6DFD3]">
