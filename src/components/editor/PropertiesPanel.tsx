import React, { useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  Copy,
  Crop,
  FlipHorizontal,
  FlipVertical,
  Group as GroupIcon,
  Italic,
  Lock,
  RotateCcw,
  Trash2,
  Underline,
  Ungroup,
  Unlock,
} from 'lucide-react';
import { CANVAS_SIZE_PRESETS, STUDIO_FONTS } from '../../data/templates';
import type { Artboard, ArtboardBackground } from '../../types/design';

export interface SelectedObjectState {
  count: number;
  isMulti: boolean;
  isGroup: boolean;
  isText: boolean;
  isImage: boolean;
  isRect: boolean;
  locked: boolean;
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
  angle: number;
  opacity: number;
  fillType: 'solid' | 'linear' | 'radial';
  fillColor: string;
  gradientStart: string;
  gradientEnd: string;
  gradientAngle: number;
  stroke: string;
  strokeWidth: number;
  rx: number;
  hasShadow: boolean;
  shadowBlur: number;
  // Text props
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fontStyle: string;
  underline: boolean;
  textAlign: string;
  lineHeight: number;
  charSpacing: number;
  // Image filters
  grayscale: boolean;
  sepia: boolean;
  brightness: number;
}

interface PropertiesPanelProps {
  artboard: Artboard;
  selected: SelectedObjectState | null;
  cropMode: boolean;
  onUpdateArtboard: (updates: Partial<Artboard>) => void;
  onUpdateArtboardBg: (bg: ArtboardBackground) => void;
  onUpdateObject: (prop: string, value: unknown) => void;
  onUpdateFillGradient: (type: 'linear' | 'radial', start: string, end: string, angle: number) => void;
  onToggleShadow: (enabled: boolean, blur: number) => void;
  onAlign: (dir: 'left' | 'centerH' | 'right' | 'top' | 'centerV' | 'bottom') => void;
  onFlip: (axis: 'x' | 'y') => void;
  onArrange: (action: 'front' | 'forward' | 'backward' | 'back') => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onGroup: () => void;
  onUngroup: () => void;
  onToggleLock: () => void;
  onStartCrop: () => void;
  onApplyCrop: () => void;
  onCancelCrop: () => void;
  onResetCrop: () => void;
  onUpdateImageFilter: (opts: { grayscale: boolean; sepia: boolean; brightness: number }) => void;
}

export function PropertiesPanel({
  artboard,
  selected,
  cropMode,
  onUpdateArtboard,
  onUpdateArtboardBg,
  onUpdateObject,
  onUpdateFillGradient,
  onToggleShadow,
  onAlign,
  onFlip,
  onArrange,
  onDuplicate,
  onDelete,
  onGroup,
  onUngroup,
  onToggleLock,
  onStartCrop,
  onApplyCrop,
  onCancelCrop,
  onResetCrop,
  onUpdateImageFilter,
}: PropertiesPanelProps) {
  const [gradStart, setGradStart] = useState('#E85D4A');
  const [gradEnd, setGradEnd] = useState('#1E1C1A');
  const [gradAngle, setGradAngle] = useState(135);

  if (cropMode) {
    return (
      <aside className="w-full lg:w-[280px] bg-white border-t lg:border-t-0 lg:border-l border-[#E6DFD3] p-4 space-y-4 shrink-0 overflow-y-auto">
        <div className="p-3.5 rounded-xl bg-[#FDF4F2] border border-[#E85D4A]/40 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1E1C1A]">
            <Crop className="w-4 h-4 text-[#E85D4A]" />
            Crop Image Mode
          </div>
          <p className="text-xs text-[#57524C] leading-relaxed">
            Drag or resize the dashed coral crop frame over the image on the canvas, then apply.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onApplyCrop}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg"
          >
            Apply Crop
          </button>
          <button
            type="button"
            onClick={onCancelCrop}
            className="w-full py-2.5 px-4 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
          >
            Cancel
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-full lg:w-[288px] bg-white border-t lg:border-t-0 lg:border-l border-[#E6DFD3] p-4 space-y-5 shrink-0 overflow-y-auto max-h-[42vh] lg:max-h-none">
      {!selected ? (
        /* Artboard Properties */
        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67]">
              Artboard Properties
            </p>
            <h3 className="font-display text-base font-bold text-[#1E1C1A] mt-0.5">
              Canvas &amp; Background
            </h3>
          </div>

          <div>
            <label htmlFor="ab-name" className="block text-xs font-semibold text-[#3F3B36] mb-1">
              Artboard Name
            </label>
            <input
              id="ab-name"
              type="text"
              value={artboard.name}
              onChange={(e) => onUpdateArtboard({ name: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="ab-preset" className="block text-xs font-semibold text-[#3F3B36] mb-1">
              Size Preset
            </label>
            <select
              id="ab-preset"
              value=""
              onChange={(e) => {
                const preset = CANVAS_SIZE_PRESETS.find((p) => p.id === e.target.value);
                if (preset) {
                  onUpdateArtboard({ width: preset.width, height: preset.height });
                }
              }}
              className="w-full px-3 py-1.5 text-xs bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            >
              <option value="">Choose preset size...</option>
              {CANVAS_SIZE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.width} × {p.height})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ab-w" className="block text-[11px] font-semibold text-[#57524C] mb-1">
                Width (px)
              </label>
              <input
                id="ab-w"
                type="number"
                min={100}
                max={4096}
                value={artboard.width}
                onChange={(e) =>
                  onUpdateArtboard({
                    width: Math.max(100, Math.min(4096, Number(e.target.value) || 100)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="ab-h" className="block text-[11px] font-semibold text-[#57524C] mb-1">
                Height (px)
              </label>
              <input
                id="ab-h"
                type="number"
                min={100}
                max={4096}
                value={artboard.height}
                onChange={(e) =>
                  onUpdateArtboard({
                    height: Math.max(100, Math.min(4096, Number(e.target.value) || 100)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg tabular-nums"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
            <span className="block text-xs font-semibold text-[#3F3B36]">Background Fill</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#FAF6F0] border border-[#E6DFD3] rounded-lg">
              {(['solid', 'linear', 'radial'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateArtboardBg({ ...artboard.background, type: t })}
                  className={`py-1 text-[11px] font-medium rounded capitalize ${
                    artboard.background.type === t
                      ? 'bg-[#1E1C1A] text-white'
                      : 'text-[#57524C] hover:text-[#1E1C1A]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

