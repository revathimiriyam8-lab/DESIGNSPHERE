import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveSelection,
  Canvas,
  Circle,
  Ellipse,
  FabricImage,
  FabricObject,
  Group,
  Line,
  Path,
  Polygon,
  Rect,
  Textbox,
  Triangle,
  filters,
} from 'fabric';
import { Copy, Plus, Trash2, X } from 'lucide-react';
import { createBlankArtboard } from '../data/templates';
import {
  deleteFromStore,
  getById,
  getByOwner,
  putInStore,
} from '../services/storage';
import type {
  Artboard,
  ArtboardBackground,
  AssetItem,
  AuthSession,
  BrandKit,
  DesignProject,
  ProjectSnapshot,
  TemplateDefinition,
} from '../types/design';
import { useToast } from '../components/common/Toast';
import {
  EditorSidebar,
  type LayerItemInfo,
  type SidebarTab,
} from '../components/editor/EditorSidebar';
import { EditorToolbar } from '../components/editor/EditorToolbar';
import {
  PropertiesPanel,
  type SelectedObjectState,
} from '../components/editor/PropertiesPanel';
import {
  alignObjects,
  applyArtboardBackground,
  applyCropToImage,
  applyFillGradient,
  computeSnapping,
  createCropOverlayForImage,
  ensureObjectId,
  groupSelectedObjects,
  serializeCanvasSafely,
  styleObjectControls,
  toggleObjectShadow,
  ungroupSelectedObject,
  type SnapGuide,
} from '../components/editor/canvasHelpers';

interface EditorPageProps {
  session: AuthSession;
  projectId: string;
  onBackToDashboard: () => void;
}

export function EditorPage({
  session,
  projectId,
  onBackToDashboard,
}: EditorPageProps) {
  const { showToast } = useToast();

  const [project, setProject] = useState<DesignProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [userAssets, setUserAssets] = useState<AssetItem[]>([]);
  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [snapshots, setSnapshots] = useState<ProjectSnapshot[]>([]);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('elements');
  const [toolMode, setToolMode] = useState<'select' | 'pan'>('select');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [zoom, setZoom] = useState(0.55);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const [selectedState, setSelectedState] = useState<SelectedObjectState | null>(null);
  const [layers, setLayers] = useState<LayerItemInfo[]>([]);
  const [cropMode, setCropMode] = useState(false);

  // History stacks
  const [historyTick, setHistoryTick] = useState(0);
  const historyRef = useRef<{ stack: string[]; index: number }>({ stack: [], index: -1 });
  const isRestoringRef = useRef(false);
  const clipboardRef = useRef<FabricObject | null>(null);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const guidesRef = useRef<SnapGuide[]>([]);
  const snapRef = useRef(snapEnabled);
  snapRef.current = snapEnabled;

  const cropTargetRef = useRef<FabricImage | null>(null);
  const cropRectRef = useRef<Rect | null>(null);

  const projectRef = useRef<DesignProject | null>(null);
  projectRef.current = project;

  const saveTimerRef = useRef<number | null>(null);

  const activeArtboard = project?.artboards.find(
    (a) => a.id === project.activeArtboardId
  ) || project?.artboards[0] || null;

  // Load project + workspace context
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [prj, asts, bks, snaps] = await Promise.all([
          getById<DesignProject>('projects', projectId),
          getByOwner<AssetItem>('assets', session.userId),
          getByOwner<BrandKit>('brandKits', session.userId),
          getByOwner<ProjectSnapshot>('snapshots', session.userId),
        ]);
        if (cancelled) return;
        if (!prj || prj.ownerId !== session.userId) {
          setLoadError('Project not found in your local workspace.');
        } else {
          setProject(prj);
          setUserAssets(asts);
          setBrandKits(bks);
          setSnapshots(
            snaps
              .filter((s) => s.projectId === prj.id)
              .sort((a, b) => b.createdAt - a.createdAt)
          );
          setLastSavedAt(prj.updatedAt);
        }
      } catch {
        if (!cancelled) setLoadError('Failed to open project from local IndexedDB.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId, session.userId]);

  const fitArtboardToViewport = useCallback((abWidth: number, abHeight: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const padX = 96;
    const padY = 110;
    const availW = Math.max(260, vp.clientWidth - padX);
    const availH = Math.max(220, vp.clientHeight - padY);
    const nextZoom = Math.min(1, Math.max(0.2, Math.min(availW / abWidth, availH / abHeight)));
    setZoom(Number(nextZoom.toFixed(2)));
    setPanOffset({ x: 0, y: 0 });
  }, []);

  const syncLayersAndSelection = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    const objs = canvas.getObjects().filter(
      (o) => (o as FabricObject & { data?: string }).data !== '__crop_frame__'
    );

    const activeSet = new Set<FabricObject>();
    if (active) {
      if (active instanceof ActiveSelection) {
        active.getObjects().forEach((o) => activeSet.add(o));
      } else {
        activeSet.add(active);
      }
    }

    const nextLayers: LayerItemInfo[] = [...objs]
      .reverse()
      .map((obj, revIdx) => {
        const realIndex = objs.length - 1 - revIdx;
        const rec = obj as FabricObject & { id?: string; name?: string; locked?: boolean };
        return {
          id: rec.id || `layer-${realIndex}`,
          index: realIndex,
          name: rec.name || obj.type || 'Layer',
          type: obj.type || 'Object',
          visible: obj.visible !== false,
          locked: Boolean(rec.locked),
          isSelected: activeSet.has(obj),
        };
      });
    setLayers(nextLayers);

    if (!active || (active as FabricObject & { data?: string }).data === '__crop_frame__') {
      setSelectedState(null);
      return;
    }

    const rec = active as FabricObject & { name?: string; locked?: boolean };
    const isMulti = active instanceof ActiveSelection;
    const isGroup = active instanceof Group;
    const isText = active instanceof Textbox;
    const isImage = active instanceof FabricImage;
    const isRect = active instanceof Rect;

    const fillVal = active.fill;
    let fillType: 'solid' | 'linear' | 'radial' = 'solid';
    let fillColor = '#1E1C1A';
    if (typeof fillVal === 'string') {
      fillColor = fillVal;
    } else if (fillVal && typeof fillVal === 'object' && 'type' in fillVal) {
      fillType = fillVal.type === 'radial' ? 'radial' : 'linear';
    }

    let grayscale = false;
    let sepia = false;
    let brightness = 0;
