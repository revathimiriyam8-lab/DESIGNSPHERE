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
