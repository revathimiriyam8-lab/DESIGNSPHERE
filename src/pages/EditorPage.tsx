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
        : variant === 'subheading'
          ? { text: 'Subheading Copy', size: 38, weight: '600', family: fontFamily || 'Plus Jakarta Sans' }
          : { text: 'Double-click to edit body copy in your layout.', size: 24, weight: '400', family: fontFamily || 'Plus Jakarta Sans' };

    const tb = new Textbox(spec.text, {
      left: cw / 2,
      top: ch / 2,
      originX: 'center',
      originY: 'center',
      width: Math.min(640, cw * 0.72),
      fontFamily: spec.family,
      fontSize: spec.size,
      fontWeight: spec.weight,
      fill: '#1E1C1A',
    });
    ensureObjectId(tb, variant === 'heading' ? 'Heading' : variant === 'subheading' ? 'Subheading' : 'Body Text');
    styleObjectControls(tb);
    canvas.add(tb);
    canvas.setActiveObject(tb);
    canvas.requestRenderAll();
  };

  const addShape = (
    shape: 'rect' | 'rounded' | 'circle' | 'ellipse' | 'triangle' | 'star' | 'hexagon' | 'line' | 'arrow'
  ) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const cx = canvas.getWidth() / 2;
    const cy = canvas.getHeight() / 2;
    let obj: FabricObject;

    switch (shape) {
      case 'rect':
        obj = new Rect({ left: cx, top: cy, originX: 'center', originY: 'center', width: 220, height: 160, fill: '#E85D4A' });
        break;
      case 'rounded':
        obj = new Rect({ left: cx, top: cy, originX: 'center', originY: 'center', width: 220, height: 160, rx: 24, ry: 24, fill: '#1E1C1A' });
        break;
      case 'circle':
        obj = new Circle({ left: cx, top: cy, originX: 'center', originY: 'center', radius: 100, fill: '#E85D4A' });
        break;
      case 'ellipse':
        obj = new Ellipse({ left: cx, top: cy, originX: 'center', originY: 'center', rx: 130, ry: 80, fill: '#1E1C1A' });
        break;
      case 'triangle':
        obj = new Triangle({ left: cx, top: cy, originX: 'center', originY: 'center', width: 200, height: 180, fill: '#E85D4A' });
        break;
      case 'star':
        obj = new Path('M 50 5 L 63 35 L 96 38 L 71 60 L 79 92 L 50 75 L 21 92 L 29 60 L 4 38 L 37 35 Z', {
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          fill: '#E85D4A',
          scaleX: 2,
          scaleY: 2,
        });
        break;
      case 'hexagon':
        obj = new Polygon(
          [
            { x: 50, y: 0 },
            { x: 93, y: 25 },
            { x: 93, y: 75 },
            { x: 50, y: 100 },
            { x: 7, y: 75 },
            { x: 7, y: 25 },
          ],
          { left: cx, top: cy, originX: 'center', originY: 'center', fill: '#1E1C1A', scaleX: 2, scaleY: 2 }
        );
        break;
      case 'line':
        obj = new Line([cx - 140, cy, cx + 140, cy], { stroke: '#1E1C1A', strokeWidth: 5 });
        break;
      case 'arrow':
        obj = new Path('M 8 46 L 72 46 L 54 28 L 62 20 L 94 52 L 62 84 L 54 76 L 72 58 L 8 58 Z', {
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          fill: '#1E1C1A',
          scaleX: 2.2,
          scaleY: 2.2,
        });
        break;
    }

    ensureObjectId(obj, shape.charAt(0).toUpperCase() + shape.slice(1));
    styleObjectControls(obj);
    canvas.add(obj);
    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
  };

  const addVectorIcon = (name: string, pathData: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const p = new Path(pathData, {
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      originX: 'center',
      originY: 'center',
      fill: '#1E1C1A',
      scaleX: 1.8,
      scaleY: 1.8,
    });
    ensureObjectId(p, `${name} Icon`);
    styleObjectControls(p);
    canvas.add(p);
    canvas.setActiveObject(p);
    canvas.requestRenderAll();
  };

  const insertImageFromUrl = async (url: string, name: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    try {
      const img = await FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
      const targetMax = Math.min(canvas.getWidth(), canvas.getHeight()) * 0.55;
      const scale = targetMax / Math.max(img.width || 1, img.height || 1);
      img.set({
        left: canvas.getWidth() / 2,
        top: canvas.getHeight() / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      ensureObjectId(img, name);
      styleObjectControls(img);
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
    } catch {
      showToast('Could not load image onto canvas.', 'error');
    }
  };

  const handleUploadImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (PNG, JPG, SVG, WebP).', 'error');
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Read error'));
      reader.readAsDataURL(file);
    });
    const asset: AssetItem = {
      id: `ast-${Date.now().toString(36)}`,
      ownerId: session.userId,
      name: file.name.replace(/\.[^.]+$/, ''),
      dataUrl,
      width: 800,
      height: 600,
      sizeBytes: file.size,
      createdAt: Date.now(),
    };
    await putInStore('assets', asset);
    setUserAssets((prev) => [asset, ...prev]);
    await insertImageFromUrl(dataUrl, asset.name);
    showToast('Image added to canvas and Asset Library', 'success');
  };

  // Property updates
  const updateSelectedObject = (prop: string, value: unknown) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;

    if (prop === 'scaledWidth') {
      const targetW = Math.max(4, Number(value) || 4);
      active.set('scaleX', targetW / (active.width || 1));
    } else if (prop === 'scaledHeight') {
      const targetH = Math.max(4, Number(value) || 4);
      active.set('scaleY', targetH / (active.height || 1));
    } else if (prop === 'cornerRadius' && active instanceof Rect) {
      const r = Math.max(0, Number(value) || 0);
      active.set({ rx: r, ry: r });
    } else {
      active.set(prop as keyof FabricObject, value as never);
    }
    active.setCoords();
    canvas.requestRenderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const updateArtboard = (updates: Partial<Artboard>) => {
    const canvas = fabricRef.current;
    if (!project || !activeArtboard || !canvas) return;
    const nextW = updates.width ?? activeArtboard.width;
    const nextH = updates.height ?? activeArtboard.height;
    if (updates.width || updates.height) {
      canvas.setDimensions({ width: nextW, height: nextH });
      applyArtboardBackground(canvas, activeArtboard.background);
      fitArtboardToViewport(nextW, nextH);
    }
    const updated: DesignProject = {
      ...project,
      artboards: project.artboards.map((ab) =>
        ab.id === activeArtboard.id ? { ...ab, ...updates } : ab
      ),
    };
    setProject(updated);
    projectRef.current = updated;
    scheduleSave();
  };

  const updateArtboardBg = (bg: ArtboardBackground) => {
    const canvas = fabricRef.current;
    if (!project || !activeArtboard || !canvas) return;
    applyArtboardBackground(canvas, bg);
    updateArtboard({ background: bg });
  };

  // Crop Mode
  const startCropMode = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof FabricImage)) return;

    cropTargetRef.current = active;
    active.set({ selectable: false, evented: false });
    const cropRect = createCropOverlayForImage(active);
    cropRectRef.current = cropRect;
    canvas.add(cropRect);
    canvas.setActiveObject(cropRect);
    canvas.requestRenderAll();
    setCropMode(true);
  };

  const applyCropMode = () => {
    const canvas = fabricRef.current;
    const img = cropTargetRef.current;
    const rect = cropRectRef.current;
    if (!canvas || !img || !rect) return;

    applyCropToImage(img, rect);
    canvas.remove(rect);
    img.set({ selectable: true, evented: true });
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    cropTargetRef.current = null;
    cropRectRef.current = null;
    setCropMode(false);
    syncLayersAndSelection();
    pushHistory();
    showToast('Image cropped', 'success');
  };

  const cancelCropMode = () => {
    const canvas = fabricRef.current;
    const img = cropTargetRef.current;
    const rect = cropRectRef.current;
    if (canvas && rect) canvas.remove(rect);
    if (img) {
      img.set({ selectable: true, evented: true });
      canvas?.setActiveObject(img);
    }
    canvas?.requestRenderAll();
    cropTargetRef.current = null;
    cropRectRef.current = null;
    setCropMode(false);
  };

  const resetCrop = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof FabricImage)) return;
    const el = active.getElement();
    const natW = el instanceof HTMLImageElement ? el.naturalWidth : active.width;
    const natH = el instanceof HTMLImageElement ? el.naturalHeight : active.height;
    active.set({ cropX: 0, cropY: 0, width: natW, height: natH });
    active.setCoords();
    canvas.requestRenderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  const updateImageFilters = (opts: { grayscale: boolean; sepia: boolean; brightness: number }) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !(active instanceof FabricImage)) return;

    const nextFilters = [];
    if (opts.grayscale) nextFilters.push(new filters.Grayscale());
    if (opts.sepia) nextFilters.push(new filters.Sepia());
    if (opts.brightness !== 0) nextFilters.push(new filters.Brightness({ brightness: opts.brightness }));

    active.filters = nextFilters;
    active.applyFilters();
    canvas.requestRenderAll();
    syncLayersAndSelection();
    pushHistory();
  };

  // Artboard Multi-Page management
  const switchArtboard = async (nextId: string) => {
    if (!project || nextId === project.activeArtboardId) return;
    if (cropMode) cancelCropMode();
    await persistProjectState(true);
    const updated = { ...projectRef.current!, activeArtboardId: nextId };
    setProject(updated);
    projectRef.current = updated;
  };

  const addArtboard = async () => {
    if (!project || !activeArtboard) return;
    await persistProjectState(true);
    const nb = createBlankArtboard(
      `Artboard ${project.artboards.length + 1}`,
      activeArtboard.width,
      activeArtboard.height,
      '#FFFFFF'
    );
    const updated: DesignProject = {
      ...projectRef.current!,
      artboards: [...projectRef.current!.artboards, nb],
      activeArtboardId: nb.id,
      updatedAt: Date.now(),
    };
    setProject(updated);
    projectRef.current = updated;
    await putInStore('projects', updated);
    showToast(`Added ${nb.name}`, 'success');
  };

  const duplicateArtboard = async () => {
    if (!project || !activeArtboard) return;
    await persistProjectState(true);
    const currentAb = projectRef.current!.artboards.find(
      (a) => a.id === projectRef.current!.activeArtboardId
    );
    if (!currentAb) return;
    const cloned: Artboard = {
      ...JSON.parse(JSON.stringify(currentAb)),
      id: `ab-${Date.now().toString(36)}`,
      name: `${currentAb.name} Copy`,
    };
    const updated: DesignProject = {
      ...projectRef.current!,
      artboards: [...projectRef.current!.artboards, cloned],
      activeArtboardId: cloned.id,
      updatedAt: Date.now(),
    };
    setProject(updated);
    projectRef.current = updated;
    await putInStore('projects', updated);
    showToast('Artboard duplicated', 'success');
  };

  const deleteArtboard = async (id: string) => {
    if (!project || project.artboards.length <= 1) return;
    const remaining = project.artboards.filter((a) => a.id !== id);
    const updated: DesignProject = {
      ...project,
      artboards: remaining,
      activeArtboardId:
        project.activeArtboardId === id ? remaining[0].id : project.activeArtboardId,
      updatedAt: Date.now(),
    };
    setProject(updated);
    projectRef.current = updated;
    await putInStore('projects', updated);
    showToast('Artboard removed', 'info');
  };

  // Snapshots
  const handleCreateSnapshot = async (label?: string) => {
    await persistProjectState(true);
    const current = projectRef.current;
    if (!current) return;
    const snap: ProjectSnapshot = {
      id: `snp-${Date.now().toString(36)}`,
      projectId: current.id,
      ownerId: session.userId,
      label: label || `Snapshot ${snapshots.length + 1}`,
      createdAt: Date.now(),
      artboards: JSON.parse(JSON.stringify(current.artboards)),
      thumbnailDataUrl: current.thumbnailDataUrl,
    };
    await putInStore('snapshots', snap);
    setSnapshots((prev) => [snap, ...prev]);
    showToast(`Saved snapshot "${snap.label}"`, 'success');
  };

  const handleRestoreSnapshot = async (snap: ProjectSnapshot) => {
    if (!project) return;
    const restoredArtboards: Artboard[] = JSON.parse(JSON.stringify(snap.artboards));
    const updated: DesignProject = {
      ...project,
      artboards: restoredArtboards,
      activeArtboardId: restoredArtboards[0].id,
      updatedAt: Date.now(),
    };
    setProject(updated);
    projectRef.current = updated;
    await putInStore('projects', updated);
    // Reload canvas immediately
    const canvas = fabricRef.current;
    if (canvas) {
      isRestoringRef.current = true;
      canvas.setDimensions({ width: restoredArtboards[0].width, height: restoredArtboards[0].height });
      await canvas.loadFromJSON(restoredArtboards[0].fabricJson);
      applyArtboardBackground(canvas, restoredArtboards[0].background);
      canvas.getObjects().forEach((o) => styleObjectControls(o));
      canvas.requestRenderAll();
      isRestoringRef.current = false;
      syncLayersAndSelection();
      fitArtboardToViewport(restoredArtboards[0].width, restoredArtboards[0].height);
    }
    showToast(`Restored "${snap.label}"`, 'success');
  };

  // Exports
  const handleExportPng = (multiplier: number) => {
    const canvas = fabricRef.current;
    if (!canvas || !project) return;
    if (cropMode) cancelCropMode();
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    const url = canvas.toDataURL({ format: 'png', multiplier });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${multiplier}x.png`;
    a.click();
    showToast(`Exported ${multiplier}× PNG`, 'success');
  };

  const handleExportSvg = () => {
    const canvas = fabricRef.current;
    if (!canvas || !project) return;
    if (cropMode) cancelCropMode();
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    const svg = canvas.toSVG();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported SVG vector file', 'success');
  };

  const handleExportJson = async () => {
    await persistProjectState(true);
    const current = projectRef.current;
    if (!current) return;
    const payload = {
      app: 'DesignSphereProject',
      version: 1,
      exportedAt: Date.now(),
      project: current,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${current.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.designsphere.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported editable JSON project', 'success');
  };

  // Panning handlers on outer viewport
  const isPanningDragRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#E85D4A] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-[#57524C]">Loading studio canvas...</p>
        </div>
      </div>
    );
  }

  if (loadError || !project || !activeArtboard) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-8 max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-[#1E1C1A]">Unable to Open Project</h1>
          <p className="text-sm text-[#57524C]">{loadError || 'This project could not be loaded.'}</p>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#E85D4A] rounded-lg"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const canUndo = historyTick >= 0 && historyRef.current.index > 0;
  const canRedo =
    historyTick >= 0 && historyRef.current.index < historyRef.current.stack.length - 1;

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#EFEAE1] text-[#1E1C1A]">
      <EditorToolbar
        projectTitle={project.title}
        onChangeTitle={(title) => {
          const next = { ...project, title };
          setProject(next);
          projectRef.current = next;
          scheduleSave();
        }}
        onBackToDashboard={async () => {
          await persistProjectState(true);
          onBackToDashboard();
        }}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
        zoom={zoom}
        onZoomIn={() => setZoom((z) => Math.min(2.5, Number((z + 0.1).toFixed(2))))}
        onZoomOut={() => setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))))}
        onFitScreen={() => fitArtboardToViewport(activeArtboard.width, activeArtboard.height)}
        toolMode={toolMode}
        onChangeToolMode={setToolMode}
        snapEnabled={snapEnabled}
        onToggleSnap={() => setSnapEnabled((v) => !v)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        onSaveNow={async () => {
          await persistProjectState(true);
          showToast('Project saved locally', 'success');
        }}
        onCreateSnapshot={() => handleCreateSnapshot()}
        lastSavedAt={lastSavedAt}
        onExportPng={handleExportPng}
        onExportSvg={handleExportSvg}
        onExportJson={handleExportJson}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <EditorSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          activeTab={sidebarTab}
          onChangeTab={setSidebarTab}
          onAddText={addText}
          onAddShape={addShape}
          onAddVectorIcon={addVectorIcon}
          onInsertImageUrl={insertImageFromUrl}
          onUploadImageFile={handleUploadImageFile}
          userAssets={userAssets}
          brandKits={brandKits}
          onApplyBrandColor={(hex) => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject();
            if (active) {
              updateSelectedObject('fill', hex);
            } else {
              updateArtboardBg({ ...activeArtboard.background, type: 'solid', color: hex });
            }
          }}
          onApplyTemplateToArtboard={async (tpl: TemplateDefinition) => {
            const tplAb = tpl.artboards[0];
            const canvas = fabricRef.current;
            if (!tplAb || !canvas) return;
            isRestoringRef.current = true;
            canvas.setDimensions({ width: tplAb.width, height: tplAb.height });
            await canvas.loadFromJSON(tplAb.fabricJson);
            applyArtboardBackground(canvas, tplAb.background);
            canvas.getObjects().forEach((o) => styleObjectControls(o));
            canvas.requestRenderAll();
            isRestoringRef.current = false;
            updateArtboard({
              width: tplAb.width,
              height: tplAb.height,
              background: tplAb.background,
              fabricJson: tplAb.fabricJson,
            });
            fitArtboardToViewport(tplAb.width, tplAb.height);
            syncLayersAndSelection();
            pushHistory();
            showToast(`Applied template "${tpl.title}"`, 'success');
          }}
          layers={layers}
          onSelectLayer={(idx) => {
            const canvas = fabricRef.current;
            const objs = canvas?.getObjects() || [];
            const obj = objs[idx];
            if (!canvas || !obj || !obj.selectable) return;
            canvas.setActiveObject(obj);
            canvas.requestRenderAll();
          }}
          onToggleLayerVisibility={(idx) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects()[idx];
            if (!canvas || !obj) return;
            obj.set('visible', obj.visible === false);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onToggleLayerLock={(idx) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects()[idx] as (FabricObject & { locked?: boolean }) | undefined;
            if (!canvas || !obj) return;
            const nextLocked = !obj.locked;
            obj.locked = nextLocked;
            obj.set({ selectable: !nextLocked, evented: !nextLocked });
            if (nextLocked) canvas.discardActiveObject();
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onMoveLayer={(idx, dir) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects()[idx];
            if (!canvas || !obj) return;
            if (dir === 'up') canvas.bringObjectForward(obj);
            else canvas.sendObjectBackwards(obj);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onDeleteLayer={(idx) => {
            const canvas = fabricRef.current;
            const obj = canvas?.getObjects()[idx];
            if (!canvas || !obj) return;
            canvas.remove(obj);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onDuplicateSelected={handleDuplicate}
          onGroupSelected={() => {
            const canvas = fabricRef.current;
            if (canvas && groupSelectedObjects(canvas)) {
              syncLayersAndSelection();
              pushHistory();
            }
          }}
          onUngroupSelected={() => {
            const canvas = fabricRef.current;
            if (canvas && ungroupSelectedObject(canvas)) {
              syncLayersAndSelection();
              pushHistory();
            }
          }}
          snapshots={snapshots}
          onCreateSnapshot={(label) => handleCreateSnapshot(label)}
          onRestoreSnapshot={handleRestoreSnapshot}
          onDeleteSnapshot={async (id) => {
            await deleteFromStore('snapshots', id);
            setSnapshots((prev) => prev.filter((s) => s.id !== id));
          }}
        />

        {/* Spacious Center Viewport + Bottom Artboard Strip */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div
            ref={viewportRef}
            onWheel={(e) => {
              if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.deltaY > 0 ? -0.06 : 0.06;
                setZoom((z) => Math.max(0.2, Math.min(2.5, Number((z + delta).toFixed(2)))));
              }
            }}
            onMouseDown={(e) => {
              if (toolMode === 'pan' || e.button === 1) {
                isPanningDragRef.current = true;
                panStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  origX: panOffset.x,
                  origY: panOffset.y,
                };
              }
            }}
            onMouseMove={(e) => {
              if (!isPanningDragRef.current) return;
              setPanOffset({
                x: panStartRef.current.origX + (e.clientX - panStartRef.current.x),
                y: panStartRef.current.origY + (e.clientY - panStartRef.current.y),
              });
            }}
            onMouseUp={() => {
              isPanningDragRef.current = false;
            }}
            onMouseLeave={() => {
              isPanningDragRef.current = false;
            }}
            className={`flex-1 relative overflow-hidden canvas-dot-grid flex items-center justify-center ${
              toolMode === 'pan' ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            <div
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
              className="relative shadow-2xl ring-1 ring-black/10 transition-transform duration-75"
            >
              <div className="absolute -top-7 left-0 flex items-center gap-2 text-[11px] font-mono text-[#57524C] whitespace-nowrap">
                <span className="font-semibold text-[#1E1C1A]">{activeArtboard.name}</span>
                <span>·</span>
                <span className="tabular-nums">
                  {activeArtboard.width} × {activeArtboard.height}px
                </span>
              </div>

              <div className={`relative ${toolMode === 'pan' ? 'pointer-events-none' : ''}`}>
                <canvas ref={canvasElRef} />
                {showGrid && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #E85D4A 1px, transparent 1px), linear-gradient(to bottom, #E85D4A 1px, transparent 1px)',
                      backgroundSize: '60px 60px',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Multi-Artboard Bottom Strip */}
          <div className="h-12 bg-[#FAF6F0] border-t border-[#E6DFD3] px-4 flex items-center justify-between gap-3 shrink-0 overflow-x-auto">
            <div className="flex items-center gap-2">
              {project.artboards.map((ab) => {
                const active = ab.id === activeArtboard.id;
                return (
                  <div
                    key={ab.id}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium whitespace-nowrap ${
                      active
                        ? 'bg-[#1E1C1A] text-[#FAF6F0] border-[#1E1C1A]'
                        : 'bg-white text-[#3F3B36] border-[#E6DFD3] hover:border-[#D5CCC0]'
                    }`}
                  >
                    <button type="button" onClick={() => switchArtboard(ab.id)}>
                      {ab.name}
                    </button>
                    <span className="font-mono text-[10px] opacity-70 tabular-nums">
                      {ab.width}×{ab.height}
                    </span>
                    {project.artboards.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteArtboard(ab.id)}
                        aria-label={`Delete ${ab.name}`}
                        className="ml-1 opacity-70 hover:opacity-100"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addArtboard}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-[#D5CCC0] hover:border-[#E85D4A] text-xs font-medium text-[#57524C] hover:text-[#E85D4A] whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Artboard
              </button>
              <button
                type="button"
                onClick={duplicateArtboard}
                title="Duplicate active artboard"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E6DFD3] text-xs font-medium text-[#57524C] hover:text-[#1E1C1A] whitespace-nowrap"
              >
                <Copy className="w-3 h-3" />
                Duplicate
              </button>
            </div>
          </div>
        </div>

        <PropertiesPanel
          artboard={activeArtboard}
          selected={selectedState}
          cropMode={cropMode}
          onUpdateArtboard={updateArtboard}
          onUpdateArtboardBg={updateArtboardBg}
          onUpdateObject={updateSelectedObject}
          onUpdateFillGradient={(type, start, end, angle) => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject();
            if (!canvas || !active) return;
            applyFillGradient(active, type, start, end, angle);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onToggleShadow={(enabled, blur) => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject();
            if (!canvas || !active) return;
            toggleObjectShadow(active, enabled, blur);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onAlign={(dir) => {
            const canvas = fabricRef.current;
            if (!canvas) return;
            alignObjects(canvas, dir);
            syncLayersAndSelection();
            pushHistory();
          }}
          onFlip={(axis) => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject();
            if (!canvas || !active) return;
            if (axis === 'x') active.set('flipX', !active.flipX);
            else active.set('flipY', !active.flipY);
            canvas.requestRenderAll();
            pushHistory();
          }}
          onArrange={(action) => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject();
            if (!canvas || !active) return;
            if (action === 'front') canvas.bringObjectToFront(active);
            if (action === 'forward') canvas.bringObjectForward(active);
            if (action === 'backward') canvas.sendObjectBackwards(active);
            if (action === 'back') canvas.sendObjectToBack(active);
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onDuplicate={handleDuplicate}
          onDelete={handleDeleteSelected}
          onGroup={() => {
            const canvas = fabricRef.current;
            if (canvas && groupSelectedObjects(canvas)) {
              syncLayersAndSelection();
              pushHistory();
            }
          }}
          onUngroup={() => {
            const canvas = fabricRef.current;
            if (canvas && ungroupSelectedObject(canvas)) {
              syncLayersAndSelection();
              pushHistory();
            }
          }}
          onToggleLock={() => {
            const canvas = fabricRef.current;
            const active = canvas?.getActiveObject() as (FabricObject & { locked?: boolean }) | undefined;
            if (!canvas || !active) return;
            const nextLocked = !active.locked;
            active.locked = nextLocked;
            active.set({ selectable: !nextLocked, evented: !nextLocked });
            if (nextLocked) canvas.discardActiveObject();
            canvas.requestRenderAll();
            syncLayersAndSelection();
            pushHistory();
          }}
          onStartCrop={startCropMode}
          onApplyCrop={applyCropMode}
          onCancelCrop={cancelCropMode}
          onResetCrop={resetCrop}
          onUpdateImageFilter={updateImageFilters}
        />
      </div>

      {/* Shortcuts Modal */}
      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151311]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DFD3] rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#1E1C1A]">Keyboard Shortcuts</h2>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                className="p-1 text-[#756F67] hover:text-[#1E1C1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {[
                ['Undo / Redo', 'Ctrl+Z / Ctrl+Shift+Z'],
                ['Copy / Paste / Duplicate', 'Ctrl+C / Ctrl+V / Ctrl+D'],
                ['Group / Ungroup', 'Ctrl+G / Ctrl+Shift+G'],
                ['Save Project', 'Ctrl+S'],
                ['Delete Selected', 'Delete or Backspace'],
                ['Nudge 1px / 10px', 'Arrow / Shift+Arrow'],
                ['Select / Pan Mode', 'V / H'],
                ['Zoom In / Out / Fit', 'Ctrl+= / Ctrl+- / Ctrl+0'],
              ].map(([label, keys]) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2 border-b last:border-b-0 border-[#E6DFD3]"
                >
                  <span className="text-[#3F3B36] font-medium">{label}</span>
                  <span className="font-mono text-[#1E1C1A] bg-[#FAF6F0] px-2 py-0.5 rounded border border-[#E6DFD3]">
                    {keys}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
