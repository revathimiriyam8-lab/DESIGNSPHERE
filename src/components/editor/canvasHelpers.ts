import {
  ActiveSelection,
  Canvas,
  FabricImage,
  FabricObject,
  Gradient,
  Group,
  Rect,
  Shadow,
} from 'fabric';
import type { ArtboardBackground } from '../../types/design';

export const CUSTOM_SERIALIZE_PROPS = ['id', 'name', 'locked'];

export function ensureObjectId(obj: FabricObject, fallbackName = 'Layer'): void {
  const rec = obj as FabricObject & { id?: string; name?: string; locked?: boolean };
  if (!rec.id) {
    rec.id = `obj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  if (!rec.name) {
    rec.name = fallbackName;
  }
  if (typeof rec.locked !== 'boolean') {
    rec.locked = false;
  }
}

export function applyArtboardBackground(canvas: Canvas, bg: ArtboardBackground): void {
  const w = canvas.getWidth();
  const h = canvas.getHeight();
  if (bg.type === 'solid') {
    canvas.backgroundColor = bg.color || '#FFFFFF';
  } else if (bg.type === 'linear') {
    const rad = ((bg.gradientAngle || 135) * Math.PI) / 180;
    const x1 = 0.5 - Math.cos(rad) * 0.5;
    const y1 = 0.5 - Math.sin(rad) * 0.5;
    const x2 = 0.5 + Math.cos(rad) * 0.5;
    const y2 = 0.5 + Math.sin(rad) * 0.5;
    canvas.backgroundColor = new Gradient({
      type: 'linear',
      gradientUnits: 'pixels',
      coords: { x1: x1 * w, y1: y1 * h, x2: x2 * w, y2: y2 * h },
      colorStops: [
        { offset: 0, color: bg.gradientStart || '#FAF6F0' },
        { offset: 1, color: bg.gradientEnd || '#FCE9E6' },
      ],
    });
  } else {
    canvas.backgroundColor = new Gradient({
      type: 'radial',
      gradientUnits: 'pixels',
      coords: { x1: w / 2, y1: h / 2, r1: 0, x2: w / 2, y2: h / 2, r2: Math.max(w, h) * 0.6 },
      colorStops: [
        { offset: 0, color: bg.gradientStart || '#FAF6F0' },
        { offset: 1, color: bg.gradientEnd || '#FCE9E6' },
      ],
    });
  }
  canvas.requestRenderAll();
}

export function applyFillGradient(
  obj: FabricObject,
  type: 'linear' | 'radial',
  startColor: string,
  endColor: string,
  angle = 135
): void {
  const rad = (angle * Math.PI) / 180;
  if (type === 'linear') {
    obj.set(
      'fill',
      new Gradient({
        type: 'linear',
        gradientUnits: 'percentage',
        coords: {
          x1: 0.5 - Math.cos(rad) * 0.5,
          y1: 0.5 - Math.sin(rad) * 0.5,
          x2: 0.5 + Math.cos(rad) * 0.5,
          y2: 0.5 + Math.sin(rad) * 0.5,
        },
        colorStops: [
          { offset: 0, color: startColor },
          { offset: 1, color: endColor },
        ],
      })
    );
  } else {
    obj.set(
      'fill',
      new Gradient({
        type: 'radial',
        gradientUnits: 'percentage',
        coords: { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.6 },
        colorStops: [
          { offset: 0, color: startColor },
          { offset: 1, color: endColor },
        ],
      })
    );
  }
}

export function styleObjectControls(obj: FabricObject): void {
  obj.set({
    borderColor: '#E85D4A',
    cornerColor: '#FFFFFF',
    cornerStrokeColor: '#E85D4A',
    cornerStyle: 'circle',
    cornerSize: 10,
    transparentCorners: false,
    borderScaleFactor: 1.5,
  });
}

export interface SnapGuide {
  orientation: 'v' | 'h';
  position: number;
}

export function computeSnapping(
  moving: FabricObject,
  canvas: Canvas,
  threshold = 6
): SnapGuide[] {
  const guides: SnapGuide[] = [];
  const cw = canvas.getWidth();
  const ch = canvas.getHeight();
  const bound = moving.getBoundingRect();
  const mLeft = bound.left;
  const mRight = bound.left + bound.width;
  const mCenterX = bound.left + bound.width / 2;
  const mTop = bound.top;
  const mBottom = bound.top + bound.height;
  const mCenterY = bound.top + bound.height / 2;

  const vTargets: number[] = [0, cw / 2, cw];
  const hTargets: number[] = [0, ch / 2, ch];

  for (const other of canvas.getObjects()) {
    if (other === moving || (other as { data?: string }).data === '__crop_frame__') continue;
    const ob = other.getBoundingRect();
    vTargets.push(ob.left, ob.left + ob.width / 2, ob.left + ob.width);
    hTargets.push(ob.top, ob.top + ob.height / 2, ob.top + ob.height);
  }

  let dx = 0;
  let snappedV: number | null = null;
  for (const t of vTargets) {
    if (Math.abs(mCenterX - t) < threshold) {
      dx = t - mCenterX;
      snappedV = t;
      break;
    }
    if (Math.abs(mLeft - t) < threshold) {
      dx = t - mLeft;
      snappedV = t;
      break;
    }
    if (Math.abs(mRight - t) < threshold) {
      dx = t - mRight;
      snappedV = t;
      break;
    }
  }
  if (snappedV !== null) {
    moving.set('left', (moving.left || 0) + dx);
    guides.push({ orientation: 'v', position: snappedV });
  }

  let dy = 0;
  let snappedH: number | null = null;
  for (const t of hTargets) {
    if (Math.abs(mCenterY - t) < threshold) {
      dy = t - mCenterY;
      snappedH = t;
      break;
    }
    if (Math.abs(mTop - t) < threshold) {
      dy = t - mTop;
      snappedH = t;
      break;
    }
    if (Math.abs(mBottom - t) < threshold) {
      dy = t - mBottom;
      snappedH = t;
      break;
    }
  }
  if (snappedH !== null) {
    moving.set('top', (moving.top || 0) + dy);
    guides.push({ orientation: 'h', position: snappedH });
  }

  if (snappedV !== null || snappedH !== null) {
    moving.setCoords();
  }
  return guides;
}

export function alignObjects(
  canvas: Canvas,
  direction: 'left' | 'centerH' | 'right' | 'top' | 'centerV' | 'bottom'
): void {
  const active = canvas.getActiveObject();
  if (!active) return;

  const cw = canvas.getWidth();
  const ch = canvas.getHeight();
  const rect = active.getBoundingRect();

  let dx = 0;
  let dy = 0;
  if (direction === 'left') dx = -rect.left;
  if (direction === 'centerH') dx = cw / 2 - (rect.left + rect.width / 2);
  if (direction === 'right') dx = cw - (rect.left + rect.width);
  if (direction === 'top') dy = -rect.top;
  if (direction === 'centerV') dy = ch / 2 - (rect.top + rect.height / 2);
  if (direction === 'bottom') dy = ch - (rect.top + rect.height);

  active.set({
    left: (active.left || 0) + dx,
    top: (active.top || 0) + dy,
  });
  active.setCoords();
  canvas.requestRenderAll();
}

export function groupSelectedObjects(canvas: Canvas): boolean {
  const active = canvas.getActiveObject();
  if (!active || !(active instanceof ActiveSelection)) return false;

  const children = active.getObjects();
  if (children.length < 2) return false;

  canvas.discardActiveObject();
  for (const child of children) {
    canvas.remove(child);
  }
  const group = new Group(children);
  ensureObjectId(group, 'Group');
  styleObjectControls(group);
  canvas.add(group);
  canvas.setActiveObject(group);
  canvas.requestRenderAll();
  return true;
}

export function ungroupSelectedObject(canvas: Canvas): boolean {
  const active = canvas.getActiveObject();
  if (!active || !(active instanceof Group)) return false;

  const children = active.removeAll();
  canvas.remove(active);
  for (const child of children) {
    styleObjectControls(child);
    canvas.add(child);
  }
  const sel = new ActiveSelection(children, { canvas });
  canvas.setActiveObject(sel);
  canvas.requestRenderAll();
  return true;
}

export function createCropOverlayForImage(img: FabricImage): Rect {
  const bound = img.getBoundingRect();
  const cropRect = new Rect({
    left: bound.left + bound.width * 0.08,
    top: bound.top + bound.height * 0.08,
    width: Math.max(40, bound.width * 0.84),
    height: Math.max(40, bound.height * 0.84),
    fill: 'rgba(232, 93, 74, 0.14)',
    stroke: '#E85D4A',
    strokeWidth: 2,
    strokeDashArray: [6, 4],
    hasRotatingPoint: false,
    lockRotation: true,
    transparentCorners: false,
    cornerColor: '#E85D4A',
    cornerStrokeColor: '#FFFFFF',
    borderColor: '#E85D4A',
  });
  (cropRect as FabricObject & { data?: string }).data = '__crop_frame__';
  return cropRect;
}

export function applyCropToImage(img: FabricImage, cropRect: Rect): void {
  const imgBound = img.getBoundingRect();
  const cropBound = cropRect.getBoundingRect();

  const scaleX = img.scaleX || 1;
  const scaleY = img.scaleY || 1;

  const relLeft = Math.max(0, cropBound.left - imgBound.left);
  const relTop = Math.max(0, cropBound.top - imgBound.top);
  const relWidth = Math.min(imgBound.width - relLeft, cropBound.width);
  const relHeight = Math.min(imgBound.height - relTop, cropBound.height);

  if (relWidth < 10 || relHeight < 10) return;

  const el = img.getElement();
  const natW = el instanceof HTMLImageElement && el.naturalWidth ? el.naturalWidth : img.width;
  const natH = el instanceof HTMLImageElement && el.naturalHeight ? el.naturalHeight : img.height;

  const nextCropX = Math.max(0, Math.min(natW - 10, (img.cropX || 0) + relLeft / scaleX));
  const nextCropY = Math.max(0, Math.min(natH - 10, (img.cropY || 0) + relTop / scaleY));
  const nextW = Math.max(10, Math.min(natW - nextCropX, relWidth / scaleX));
  const nextH = Math.max(10, Math.min(natH - nextCropY, relHeight / scaleY));

  img.set({
    cropX: nextCropX,
    cropY: nextCropY,
    width: nextW,
    height: nextH,
    left: imgBound.left + relLeft + (img.originX === 'center' ? relWidth / 2 : 0),
    top: imgBound.top + relTop + (img.originY === 'center' ? relHeight / 2 : 0),
  });
  img.setCoords();
}

export function toggleObjectShadow(obj: FabricObject, enabled: boolean, blur = 18): void {
  if (!enabled) {
    obj.set('shadow', null);
  } else {
    obj.set(
      'shadow',
      new Shadow({
        color: 'rgba(21, 19, 17, 0.25)',
        blur,
        offsetX: 0,
        offsetY: 8,
      })
    );
  }
}

export function serializeCanvasSafely(canvas: Canvas): Record<string, unknown> {
  const serialized = canvas.toObject([...CUSTOM_SERIALIZE_PROPS, 'data']) as {
    objects?: Array<Record<string, unknown>>;
    [key: string]: unknown;
  };
  if (Array.isArray(serialized.objects)) {
    serialized.objects = serialized.objects.filter(
      (obj) => obj.data !== '__crop_frame__'
    );
  }
  return serialized;
}
