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
    if (isImage) {
      for (const f of active.filters || []) {
        if (f.type === 'Grayscale') grayscale = true;
        if (f.type === 'Sepia') sepia = true;
        if (f.type === 'Brightness' && 'brightness' in f) {
          brightness = Number((f as { brightness?: number }).brightness || 0);
        }
      }
    }

    setSelectedState({
      count: isMulti ? active.getObjects().length : 1,
      isMulti,
      isGroup,
      isText,
      isImage,
      isRect,
      locked: Boolean(rec.locked),
      name: rec.name || active.type || 'Layer',
      left: active.left || 0,
      top: active.top || 0,
      width: active.getScaledWidth(),
      height: active.getScaledHeight(),
      angle: active.angle || 0,
      opacity: active.opacity ?? 1,
      fillType,
      fillColor,
      gradientStart: '#E85D4A',
      gradientEnd: '#1E1C1A',
      gradientAngle: 135,
      stroke: typeof active.stroke === 'string' ? active.stroke : '#1E1C1A',
      strokeWidth: active.strokeWidth || 0,
      rx: isRect ? active.rx || 0 : 0,
      hasShadow: Boolean(active.shadow),
      shadowBlur:
        active.shadow && typeof active.shadow === 'object' && 'blur' in active.shadow
          ? Number((active.shadow as { blur?: number }).blur || 18)
          : 18,
      fontFamily: isText ? active.fontFamily || 'Plus Jakarta Sans' : 'Plus Jakarta Sans',
      fontSize: isText ? active.fontSize || 32 : 32,
      fontWeight: isText ? String(active.fontWeight || '400') : '400',
      fontStyle: isText ? active.fontStyle || 'normal' : 'normal',
      underline: isText ? Boolean(active.underline) : false,
      textAlign: isText ? active.textAlign || 'left' : 'left',
      lineHeight: isText ? active.lineHeight || 1.2 : 1.2,
      charSpacing: isText ? active.charSpacing || 0 : 0,
      grayscale,
      sepia,
      brightness,
    });
  }, []);

  const persistProjectState = useCallback(async (generateThumb = true) => {
    const canvas = fabricRef.current;
    const current = projectRef.current;
    if (!canvas || !current) return;

    const abId = current.activeArtboardId;
    const json = serializeCanvasSafely(canvas);

    let thumb = current.thumbnailDataUrl;
    if (generateThumb) {
      try {
        thumb = canvas.toDataURL({
          format: 'jpeg',
          quality: 0.72,
          multiplier: Math.min(0.4, 420 / Math.max(canvas.getWidth(), canvas.getHeight())),
        });
      } catch {
        // Ignore cross-origin taint if any
      }
    }

    const updated: DesignProject = {
      ...current,
      updatedAt: Date.now(),
      thumbnailDataUrl: thumb,
      artboards: current.artboards.map((ab) =>
        ab.id === abId ? { ...ab, fabricJson: json } : ab
      ),
    };
    projectRef.current = updated;
    setProject(updated);
    await putInStore('projects', updated);
    setLastSavedAt(updated.updatedAt);
  }, []);

  const scheduleSave = useCallback(() => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      persistProjectState(true);
    }, 650);
  }, [persistProjectState]);

  const pushHistory = useCallback(() => {
    if (isRestoringRef.current) return;
    const canvas = fabricRef.current;
    if (!canvas) return;
    const snapshot = JSON.stringify(serializeCanvasSafely(canvas));
    const h = historyRef.current;
    if (h.stack[h.index] === snapshot) return;
    const nextStack = h.stack.slice(0, h.index + 1);
    nextStack.push(snapshot);
    if (nextStack.length > 40) nextStack.shift();
    historyRef.current = { stack: nextStack, index: nextStack.length - 1 };
    setHistoryTick((t) => t + 1);
    scheduleSave();
  }, [scheduleSave]);

  // Initialize Fabric Canvas when project & activeArtboard load or switch
  useEffect(() => {
    if (!activeArtboard || !canvasElRef.current) return;

    const existing = fabricRef.current;
    if (existing) {
      existing.dispose();
      fabricRef.current = null;
    }

    const canvas = new Canvas(canvasElRef.current, {
      width: activeArtboard.width,
      height: activeArtboard.height,
      preserveObjectStacking: true,
      selection: true,
    });
    fabricRef.current = canvas;

    isRestoringRef.current = true;
    applyArtboardBackground(canvas, activeArtboard.background);

    canvas.loadFromJSON(activeArtboard.fabricJson).then(() => {
      canvas.getObjects().forEach((obj, idx) => {
        ensureObjectId(obj, `Layer ${idx + 1}`);
        styleObjectControls(obj);
        const locked = Boolean((obj as FabricObject & { locked?: boolean }).locked);
        if (locked) {
          obj.set({ selectable: false, evented: false });
        }
      });
      applyArtboardBackground(canvas, activeArtboard.background);
      canvas.requestRenderAll();
      isRestoringRef.current = false;

      const initialSnap = JSON.stringify(serializeCanvasSafely(canvas));
      historyRef.current = { stack: [initialSnap], index: 0 };
      setHistoryTick((t) => t + 1);
      syncLayersAndSelection();
      fitArtboardToViewport(activeArtboard.width, activeArtboard.height);
    });

    canvas.on('object:moving', (e) => {
      if (!snapRef.current || !e.target) {
        guidesRef.current = [];
        return;
      }
      if ((e.target as FabricObject & { data?: string }).data === '__crop_frame__') return;
      guidesRef.current = computeSnapping(e.target, canvas);
    });

    canvas.on('object:modified', () => {
      guidesRef.current = [];
      syncLayersAndSelection();
      pushHistory();
    });

    canvas.on('object:added', (e) => {
      if ((e.target as FabricObject & { data?: string }).data === '__crop_frame__') return;
      syncLayersAndSelection();
      if (!isRestoringRef.current) pushHistory();
    });

    canvas.on('object:removed', (e) => {
      if ((e.target as FabricObject & { data?: string }).data === '__crop_frame__') return;
      syncLayersAndSelection();
      if (!isRestoringRef.current) pushHistory();
    });

    canvas.on('selection:created', syncLayersAndSelection);
    canvas.on('selection:updated', syncLayersAndSelection);
    canvas.on('selection:cleared', syncLayersAndSelection);

    canvas.on('mouse:up', () => {
      if (guidesRef.current.length > 0) {
        guidesRef.current = [];
        canvas.requestRenderAll();
      }
    });

    canvas.on('after:render', () => {
      if (guidesRef.current.length === 0) return;
      const ctx = canvas.getContext();
      ctx.save();
      ctx.strokeStyle = '#E85D4A';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      for (const g of guidesRef.current) {
        ctx.beginPath();
        if (g.orientation === 'v') {
          ctx.moveTo(g.position, 0);
          ctx.lineTo(g.position, canvas.getHeight());
        } else {
          ctx.moveTo(0, g.position);
          ctx.lineTo(canvas.getWidth(), g.position);
        }
        ctx.stroke();
      }
      ctx.restore();
    });

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [activeArtboard?.id]);

  // Undo / Redo
  const handleUndo = useCallback(async () => {
    const canvas = fabricRef.current;
    const h = historyRef.current;
    if (!canvas || h.index <= 0) return;
    const nextIdx = h.index - 1;
    const json = JSON.parse(h.stack[nextIdx]);
    isRestoringRef.current = true;
    await canvas.loadFromJSON(json);
    canvas.getObjects().forEach((o) => styleObjectControls(o));
    if (activeArtboard) applyArtboardBackground(canvas, activeArtboard.background);
    canvas.requestRenderAll();
    isRestoringRef.current = false;
    historyRef.current.index = nextIdx;
    setHistoryTick((t) => t + 1);
    syncLayersAndSelection();
    scheduleSave();
  }, [activeArtboard, scheduleSave, syncLayersAndSelection]);

  const handleRedo = useCallback(async () => {
    const canvas = fabricRef.current;
    const h = historyRef.current;
    if (!canvas || h.index >= h.stack.length - 1) return;
    const nextIdx = h.index + 1;
    const json = JSON.parse(h.stack[nextIdx]);
    isRestoringRef.current = true;
    await canvas.loadFromJSON(json);
    canvas.getObjects().forEach((o) => styleObjectControls(o));
    if (activeArtboard) applyArtboardBackground(canvas, activeArtboard.background);
    canvas.requestRenderAll();
    isRestoringRef.current = false;
    historyRef.current.index = nextIdx;
    setHistoryTick((t) => t + 1);
    syncLayersAndSelection();
    scheduleSave();
  }, [activeArtboard, scheduleSave, syncLayersAndSelection]);

  // Object operations
  const handleDuplicate = useCallback(async () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const cloned = await active.clone();
    canvas.discardActiveObject();
    cloned.set({
      left: (cloned.left || 0) + 24,
      top: (cloned.top || 0) + 24,
      evented: true,
    });
    if (cloned instanceof ActiveSelection) {
      cloned.canvas = canvas;
      cloned.forEachObject((o) => {
        ensureObjectId(o, 'Layer Copy');
        styleObjectControls(o);
        canvas.add(o);
      });
      cloned.setCoords();
    } else {
      ensureObjectId(cloned, `${(active as FabricObject & { name?: string }).name || 'Layer'} Copy`);
      styleObjectControls(cloned);
      canvas.add(cloned);
    }
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
  }, []);

  const handleDeleteSelected = useCallback(() => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    if (active instanceof ActiveSelection) {
      active.getObjects().forEach((o) => canvas.remove(o));
      canvas.discardActiveObject();
    } else {
      canvas.remove(active);
    }
    canvas.requestRenderAll();
    syncLayersAndSelection();
    pushHistory();
  }, [pushHistory, syncLayersAndSelection]);

  const handleCopy = useCallback(async () => {
    const active = fabricRef.current?.getActiveObject();
    if (!active) return;
    clipboardRef.current = await active.clone();
    showToast('Copied to clipboard', 'info');
  }, [showToast]);

  const handlePaste = useCallback(async () => {
    const canvas = fabricRef.current;
    if (!canvas || !clipboardRef.current) return;
    const cloned = await clipboardRef.current.clone();
    canvas.discardActiveObject();
    cloned.set({
      left: (cloned.left || 0) + 28,
      top: (cloned.top || 0) + 28,
      evented: true,
    });
    if (cloned instanceof ActiveSelection) {
      cloned.canvas = canvas;
      cloned.forEachObject((o) => {
        ensureObjectId(o, 'Pasted Layer');
        styleObjectControls(o);
        canvas.add(o);
      });
      cloned.setCoords();
    } else {
      ensureObjectId(cloned, 'Pasted Layer');
      styleObjectControls(cloned);
      canvas.add(cloned);
    }
    canvas.setActiveObject(cloned);
    canvas.requestRenderAll();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      const activeObj = fabricRef.current?.getActiveObject();
      const isEditingText =
        activeObj instanceof Textbox && (activeObj as Textbox & { isEditing?: boolean }).isEditing;

      if (isInput || isEditingText) return;

      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (mod && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopy();
      } else if (mod && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        handlePaste();
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicate();
      } else if (mod && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        const canvas = fabricRef.current;
        if (!canvas) return;
        if (e.shiftKey) ungroupSelectedObject(canvas);
        else groupSelectedObjects(canvas);
        syncLayersAndSelection();
        pushHistory();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        persistProjectState(true);
        showToast('Project saved locally', 'success');
      } else if (mod && e.key === '0') {
        e.preventDefault();
        if (activeArtboard) fitArtboardToViewport(activeArtboard.width, activeArtboard.height);
      } else if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        setZoom((z) => Math.min(2.5, Number((z + 0.1).toFixed(2))));
      } else if (mod && e.key === '-') {
        e.preventDefault();
        setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteSelected();
      } else if (e.key === '?') {
        setShortcutsOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'h' && !mod) {
        setToolMode('pan');
      } else if (e.key.toLowerCase() === 'v' && !mod) {
        setToolMode('select');
      } else if (e.code === 'Space' && !mod && !e.repeat) {
        e.preventDefault();
        setToolMode((prev) => {
          if (prev !== 'pan') {
            (window as unknown as { __dsPrevTool?: 'select' | 'pan' }).__dsPrevTool = prev;
          }
          return 'pan';
        });
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        const canvas = fabricRef.current;
        const active = canvas?.getActiveObject();
        if (!canvas || !active) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowLeft') active.set('left', (active.left || 0) - step);
        if (e.key === 'ArrowRight') active.set('left', (active.left || 0) + step);
        if (e.key === 'ArrowUp') active.set('top', (active.top || 0) - step);
        if (e.key === 'ArrowDown') active.set('top', (active.top || 0) + step);
        active.setCoords();
        canvas.requestRenderAll();
        syncLayersAndSelection();
        pushHistory();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const prev = (window as unknown as { __dsPrevTool?: 'select' | 'pan' }).__dsPrevTool;
        if (prev) {
          setToolMode(prev);
          delete (window as unknown as { __dsPrevTool?: 'select' | 'pan' }).__dsPrevTool;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    activeArtboard,
    fitArtboardToViewport,
    handleCopy,
    handleDeleteSelected,
    handleDuplicate,
    handlePaste,
    handleRedo,
    handleUndo,
    persistProjectState,
    pushHistory,
    showToast,
    syncLayersAndSelection,
  ]);

  // Add elements
  const addText = (variant: 'heading' | 'subheading' | 'body', fontFamily?: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const cw = canvas.getWidth();
    const ch = canvas.getHeight();
    const spec =
      variant === 'heading'
        ? { text: 'Headline Text', size: 68, weight: '700', family: fontFamily || 'Bricolage Grotesque' }
