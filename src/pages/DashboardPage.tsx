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
        {!sidebarCollapsed && (
          <div className="px-2">
            <div className="flex items-center justify-between text-[11px] text-[#57524C] mb-1.5">
              <span>Local Storage</span>
              <span className="font-mono tabular-nums">{formatBytes(storageStats.totalBytes)}</span>
            </div>
            <div className="w-full h-1.5 bg-[#E6DFD3] rounded-full overflow-hidden">
              <div className="h-full bg-[#E85D4A]" style={{ width: `${storagePercent}%` }} />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 px-2">
          <div className={`min-w-0 ${sidebarCollapsed ? 'hidden' : 'block'}`}>
            <p className="text-xs font-semibold text-[#1E1C1A] truncate">{session.name}</p>
            <p className="text-[11px] text-[#756F67] truncate">{session.roleTitle}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-[#57524C] hover:text-[#B33828] hover:bg-[#FCE9E6] transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1E1C1A] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#F3EDE2] border-r border-[#E6DFD3] p-4 transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#151311]/40"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[264px] bg-[#F3EDE2] border-r border-[#E6DFD3] p-4 flex flex-col">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-[#57524C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="h-16 bg-[#FAF6F0] border-b border-[#E6DFD3] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden p-2 rounded-lg text-[#1E1C1A] hover:bg-[#F3EDE2]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#57524C] truncate">
              Workspace /{' '}
              <span className="text-[#1E1C1A] font-semibold">
                {selectedFolderId
                  ? folders.find((f) => f.id === selectedFolderId)?.name || 'Folder'
                  : navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => handleImportProjectJson(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#1E1C1A] bg-white hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-lg transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import JSON</span>
              <span className="sm:hidden">Import</span>
            </button>
            <button
              type="button"
              onClick={() => setNewDesignOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New Design
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {isProjectListTab ? (
            <div className="space-y-6">
              {/* Filter & Search Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#1E1C1A]">
                    {selectedFolderId
                      ? folders.find((f) => f.id === selectedFolderId)?.name
                      : activeTab === 'recent'
                        ? 'Recent Designs'
                        : activeTab === 'favorites'
                          ? 'Favorite Designs'
                          : 'All Designs'}
                  </h1>
                  <p className="text-xs text-[#57524C] mt-0.5 tabular-nums">
                    {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'} in local workspace
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="w-4 h-4 text-[#756F67] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search designs..."
                      className="pl-9 pr-3 py-2 text-sm bg-white border border-[#E6DFD3] rounded-lg w-full sm:w-56"
                    />
                  </div>

                  <select
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as SortKey)}
                    aria-label="Sort designs"
                    className="px-3 py-2 text-xs font-medium bg-white border border-[#E6DFD3] rounded-lg text-[#1E1C1A]"
                  >
                    <option value="updatedAt">Last Edited</option>
                    <option value="createdAt">Newest Created</option>
                    <option value="title">Title A–Z</option>
                  </select>

                  <div className="flex items-center p-0.5 bg-white border border-[#E6DFD3] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      className={`p-1.5 rounded-md ${
                        viewMode === 'grid' ? 'bg-[#1E1C1A] text-white' : 'text-[#57524C]'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      className={`p-1.5 rounded-md ${
                        viewMode === 'list' ? 'bg-[#1E1C1A] text-white' : 'text-[#57524C]'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="bg-white border border-[#E6DFD3] rounded-2xl h-64 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="bg-white border border-[#E6DFD3] rounded-2xl p-12 text-center max-w-xl mx-auto">
                  <p className="font-display text-lg font-bold text-[#1E1C1A]">
                    {searchQuery ? 'No designs match your search' : 'No designs in this view yet'}
                  </p>
                  <p className="text-sm text-[#57524C] mt-1.5">
                    Create a blank multi-artboard canvas, pick a studio template, or import a saved JSON project.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setNewDesignOpen(true)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg"
                    >
                      Create Blank Design
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('templates');
                        setSelectedFolderId(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                    >
                      Browse Templates
                    </button>
                  </div>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredProjects.map((project) => {
                    const ab = project.artboards[0];
                    return (
                      <div
                        key={project.id}
                        className="group bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D5CCC0] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenEditor(project.id)}
                          className="aspect-[4/3] w-full bg-[#F3EDE2] overflow-hidden relative text-left"
                        >
                          {project.thumbnailDataUrl ? (
                            <img
                              src={project.thumbnailDataUrl}
                              alt={project.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                            />
                          ) : (
                            <div
                              className="w-full h-full p-5 flex flex-col justify-between"
                              style={{ backgroundColor: ab?.background.color || '#FAF6F0' }}
                            >
                              <span className="text-[11px] font-mono text-[#756F67]">
                                {ab?.width} × {ab?.height}
                              </span>
                              <span className="font-display text-base font-bold text-[#1E1C1A] line-clamp-2">
                                {project.title}
                              </span>
                            </div>
                          )}
                        </button>

                        <div className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenEditor(project.id)}
                              className="text-left min-w-0 flex-1"
                            >
                              <h3 className="text-sm font-semibold text-[#1E1C1A] truncate hover:text-[#E85D4A]">
                                {project.title}
                              </h3>
                              <p className="text-[11px] text-[#756F67] mt-0.5 tabular-nums">
                                {project.artboards.length}{' '}
                                {project.artboards.length === 1 ? 'artboard' : 'artboards'} ·{' '}
                                {new Date(project.updatedAt).toLocaleDateString()}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavorite(project)}
                              aria-label={project.isFavorite ? 'Remove favorite' : 'Mark favorite'}
                              className={`p-1 rounded ${
                                project.isFavorite
                                  ? 'text-[#E85D4A]'
                                  : 'text-[#9A938A] hover:text-[#1E1C1A]'
                              }`}
                            >
                              <Star
                                className="w-4 h-4"
                                fill={project.isFavorite ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>

                          <div className="pt-2 border-t border-[#E6DFD3] flex items-center justify-between gap-2">
                            <select
                              value={project.folderId || ''}
                              onChange={(e) =>
                                moveProjectToFolder(project, e.target.value || null)
                              }
                              aria-label="Assign folder"
                              className="text-[11px] bg-[#FAF6F0] border border-[#E6DFD3] rounded px-2 py-1 text-[#57524C] max-w-[110px] truncate"
                            >
                              <option value="">No Folder</option>
                              {folders.map((f) => (
                                <option key={f.id} value={f.id}>
                                  {f.name}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => duplicateProject(project)}
                                title="Duplicate"
                                aria-label="Duplicate design"
                                className="p-1.5 rounded text-[#57524C] hover:text-[#1E1C1A] hover:bg-[#FAF6F0]"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => exportProjectJson(project)}
                                title="Export JSON"
                                aria-label="Export design JSON"
                                className="p-1.5 rounded text-[#57524C] hover:text-[#1E1C1A] hover:bg-[#FAF6F0]"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(project)}
                                title="Delete"
                                aria-label="Delete design"
                                className="p-1.5 rounded text-[#57524C] hover:text-[#B33828] hover:bg-[#FCE9E6]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E6DFD3] text-[11px] font-mono uppercase text-[#756F67] bg-[#FAF6F0]">
                        <th className="py-3 px-4">Title</th>
                        <th className="py-3 px-4 hidden sm:table-cell">Artboards</th>
                        <th className="py-3 px-4 hidden md:table-cell">Updated</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.map((project) => (
                        <tr
                          key={project.id}
                          className="border-b last:border-b-0 border-[#E6DFD3] hover:bg-[#FAF6F0]/60"
                        >
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => onOpenEditor(project.id)}
                              className="font-semibold text-sm text-[#1E1C1A] hover:text-[#E85D4A]"
                            >
                              {project.title}
                            </button>
                          </td>
                          <td className="py-3 px-4 hidden sm:table-cell text-xs font-mono text-[#57524C] tabular-nums">
                            {project.artboards.length}
                          </td>
                          <td className="py-3 px-4 hidden md:table-cell text-xs text-[#57524C] tabular-nums">
                            {new Date(project.updatedAt).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onOpenEditor(project.id)}
                                className="px-2.5 py-1 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] border border-[#D5CCC0] rounded-md mr-1"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => duplicateProject(project)}
                                className="p-1.5 text-[#57524C] hover:text-[#1E1C1A]"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => exportProjectJson(project)}
                                className="p-1.5 text-[#57524C] hover:text-[#1E1C1A]"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(project)}
                                className="p-1.5 text-[#57524C] hover:text-[#B33828]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : activeTab === 'templates' ? (
            <TemplatesView onUseTemplate={createFromTemplate} />
          ) : activeTab === 'brand-kit' ? (
            <BrandKitView
              ownerId={session.userId}
              brandKits={brandKits}
              onSaveKit={async (kit) => {
                await putInStore('brandKits', kit);
                await loadWorkspace();
              }}
              onDeleteKit={async (id) => {
                await deleteFromStore('brandKits', id);
                await loadWorkspace();
              }}
            />
          ) : activeTab === 'palettes' ? (
            <PaletteGeneratorView
              ownerId={session.userId}
              onSaveAsBrandKit={async (kit) => {
                await putInStore('brandKits', kit);
                await loadWorkspace();
              }}
            />
          ) : activeTab === 'assets' ? (
            <AssetLibraryView
              ownerId={session.userId}
              userAssets={assets}
              onUploadAsset={async (asset) => {
                await putInStore('assets', asset);
                await loadWorkspace();
              }}
              onDeleteAsset={async (id) => {
                await deleteFromStore('assets', id);
                await loadWorkspace();
              }}
              onCreateDesignFromAsset={createFromAsset}
            />
          ) : (
            <SettingsView
              session={session}
              storageStats={storageStats}
              onSessionUpdated={onSessionUpdated}
              onWorkspaceChanged={loadWorkspace}
            />
          )}
        </main>
      </div>

      {/* New Design Modal */}
      {newDesignOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151311]/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DFD3] rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#1E1C1A]">Create New Design</h2>
              <button
                type="button"
                onClick={() => setNewDesignOpen(false)}
                className="p-1 text-[#756F67] hover:text-[#1E1C1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={createBlankDesign} className="space-y-4">
              <div>
                <label htmlFor="nd-title" className="block text-xs font-semibold text-[#3F3B36] mb-1">
                  Project Title
                </label>
                <input
                  id="nd-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#3F3B36] mb-1.5">Format Presets</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CANVAS_SIZE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setNewWidth(preset.width);
                        setNewHeight(preset.height);
                      }}
                      className={`p-2 rounded-lg border text-left transition-colors ${
                        newWidth === preset.width && newHeight === preset.height
                          ? 'border-[#E85D4A] bg-[#FDF4F2]'
                          : 'border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#D5CCC0]'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-[#1E1C1A] truncate">
                        {preset.label}
                      </span>
                      <span className="block text-[11px] font-mono text-[#57524C] tabular-nums">
                        {preset.width} × {preset.height}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="nd-w" className="block text-xs font-semibold text-[#3F3B36] mb-1">
                    Width (px)
                  </label>
                  <input
                    id="nd-w"
                    type="number"
                    min={100}
                    max={4096}
                    value={newWidth}
                    onChange={(e) => setNewWidth(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="nd-h" className="block text-xs font-semibold text-[#3F3B36] mb-1">
                    Height (px)
                  </label>
                  <input
                    id="nd-h"
                    type="number"
                    min={100}
                    max={4096}
                    value={newHeight}
                    onChange={(e) => setNewHeight(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="nd-bg" className="block text-xs font-semibold text-[#3F3B36] mb-1">
                    Canvas Color
                  </label>
                  <input
                    id="nd-bg"
                    type="color"
                    value={newBgColor}
                    onChange={(e) => setNewBgColor(e.target.value)}
                    className="w-full h-[38px] rounded-lg border border-[#D5CCC0] bg-white cursor-pointer"
                  />
                </div>
              </div>

              {folders.length > 0 && (
                <div>
                  <label htmlFor="nd-fld" className="block text-xs font-semibold text-[#3F3B36] mb-1">
                    Folder (Optional)
                  </label>
                  <select
                    id="nd-fld"
                    value={newFolderId}
                    onChange={(e) => setNewFolderId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  >
                    <option value="">Root Workspace</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewDesignOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#3F3B36] bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg"
                >
                  Open in Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {newFolderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151311]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DFD3] rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#1E1C1A]">New Project Folder</h2>
            <form onSubmit={handleCreateFolder} className="mt-4 space-y-4">
              <input
                type="text"
                required
                autoFocus
                value={folderNameInput}
                onChange={(e) => setFolderNameInput(e.target.value)}
                placeholder="e.g., Q4 Brand Assets"
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewFolderOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#3F3B36] bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete design?"
        description={`"${deleteTarget?.title}" will be permanently deleted from your local workspace.`}
        confirmLabel="Delete Design"
        danger
        onConfirm={confirmDeleteProject}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={!!deleteFolderTarget}
        title="Remove folder?"
        description={`Folder "${deleteFolderTarget?.name}" will be removed. Designs inside it will remain in All Designs.`}
        confirmLabel="Remove Folder"
        danger
        onConfirm={confirmDeleteFolder}
        onCancel={() => setDeleteFolderTarget(null)}
      />
    </div>
  );
}
