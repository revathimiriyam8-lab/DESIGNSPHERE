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

            {artboard.background.type === 'solid' ? (
              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={artboard.background.color}
                  onChange={(e) =>
                    onUpdateArtboardBg({ ...artboard.background, color: e.target.value })
                  }
                  className="w-9 h-8 rounded border border-[#D5CCC0] cursor-pointer"
                />
                <input
                  type="text"
                  value={artboard.background.color}
                  onChange={(e) =>
                    onUpdateArtboardBg({ ...artboard.background, color: e.target.value })
                  }
                  className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg uppercase"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[10px] text-[#756F67] mb-1">Start</span>
                    <input
                      type="color"
                      value={artboard.background.gradientStart}
                      onChange={(e) =>
                        onUpdateArtboardBg({
                          ...artboard.background,
                          gradientStart: e.target.value,
                        })
                      }
                      className="w-full h-8 rounded border border-[#D5CCC0] cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#756F67] mb-1">End</span>
                    <input
                      type="color"
                      value={artboard.background.gradientEnd}
                      onChange={(e) =>
                        onUpdateArtboardBg({
                          ...artboard.background,
                          gradientEnd: e.target.value,
                        })
                      }
                      className="w-full h-8 rounded border border-[#D5CCC0] cursor-pointer"
                    />
                  </div>
                </div>
                {artboard.background.type === 'linear' && (
                  <div>
                    <div className="flex justify-between text-[11px] text-[#57524C] mb-1">
                      <span>Angle</span>
                      <span className="font-mono tabular-nums">{artboard.background.gradientAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={artboard.background.gradientAngle}
                      onChange={(e) =>
                        onUpdateArtboardBg({
                          ...artboard.background,
                          gradientAngle: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#E85D4A]"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Object Properties */
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6DFD3]">
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#E85D4A]">
                {selected.isMulti ? `${selected.count} Objects Selected` : selected.isGroup ? 'Group' : 'Layer'}
              </p>
              <input
                type="text"
                value={selected.name}
                disabled={selected.isMulti}
                onChange={(e) => onUpdateObject('name', e.target.value)}
                className="font-display text-sm font-bold text-[#1E1C1A] bg-transparent border-b border-transparent focus:border-[#E85D4A] w-full truncate disabled:opacity-75"
              />
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleLock}
                title={selected.locked ? 'Unlock' : 'Lock'}
                className={`p-1.5 rounded-lg border ${
                  selected.locked
                    ? 'bg-[#FCE9E6] border-[#E85D4A] text-[#B33828]'
                    : 'bg-[#FAF6F0] border-[#E6DFD3] text-[#57524C]'
                }`}
              >
                {selected.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onDuplicate}
                title="Duplicate (Ctrl+D)"
                className="p-1.5 rounded-lg bg-[#FAF6F0] border border-[#E6DFD3] text-[#57524C] hover:text-[#1E1C1A]"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                title="Delete (Del)"
                className="p-1.5 rounded-lg bg-[#FAF6F0] border border-[#E6DFD3] text-[#57524C] hover:text-[#B33828]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Group / Ungroup */}
          {(selected.isMulti || selected.isGroup) && (
            <div className="flex gap-2">
              {selected.isMulti && (
                <button
                  type="button"
                  onClick={onGroup}
                  className="flex-1 py-1.5 px-3 text-xs font-semibold bg-[#1E1C1A] text-white rounded-lg flex items-center justify-center gap-1.5"
                >
                  <GroupIcon className="w-3.5 h-3.5" />
                  Group (Ctrl+G)
                </button>
              )}
              {selected.isGroup && (
                <button
                  type="button"
                  onClick={onUngroup}
                  className="flex-1 py-1.5 px-3 text-xs font-semibold bg-[#FAF6F0] border border-[#D5CCC0] text-[#1E1C1A] rounded-lg flex items-center justify-center gap-1.5"
                >
                  <Ungroup className="w-3.5 h-3.5" />
                  Ungroup
                </button>
              )}
            </div>
          )}

          {/* Alignment */}
          <div>
            <span className="block text-[11px] font-semibold text-[#57524C] mb-1.5">Align to Canvas</span>
            <div className="grid grid-cols-6 gap-1">
              {(
                [
                  ['left', AlignHorizontalJustifyStart, 'Align Left'],
                  ['centerH', AlignHorizontalJustifyCenter, 'Center Horizontal'],
                  ['right', AlignHorizontalJustifyEnd, 'Align Right'],
                  ['top', AlignVerticalJustifyStart, 'Align Top'],
                  ['centerV', AlignVerticalJustifyCenter, 'Center Vertical'],
                  ['bottom', AlignVerticalJustifyEnd, 'Align Bottom'],
                ] as const
              ).map(([dir, Icon, label]) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => onAlign(dir)}
                  title={label}
                  aria-label={label}
                  className="p-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] flex items-center justify-center text-[#3F3B36]"
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Transform Coordinates */}
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold text-[#57524C]">Position &amp; Transform</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[10px] text-[#756F67]">X</span>
                <input
                  type="number"
                  value={Math.round(selected.left)}
                  onChange={(e) => onUpdateObject('left', Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#756F67]">Y</span>
                <input
                  type="number"
                  value={Math.round(selected.top)}
                  onChange={(e) => onUpdateObject('top', Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#756F67]">W</span>
                <input
                  type="number"
                  min={4}
                  value={Math.round(selected.width)}
                  onChange={(e) => onUpdateObject('scaledWidth', Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#756F67]">H</span>
                <input
                  type="number"
                  min={4}
                  value={Math.round(selected.height)}
                  onChange={(e) => onUpdateObject('scaledHeight', Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                />
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <label className="flex-1 flex items-center gap-2 bg-[#FAF6F0] border border-[#D5CCC0] rounded px-2 py-1">
                <span className="text-[10px] text-[#756F67]">Angle</span>
                <input
                  type="number"
                  value={Math.round(selected.angle)}
                  onChange={(e) => onUpdateObject('angle', Number(e.target.value))}
                  className="w-full bg-transparent text-xs font-mono tabular-nums"
                />
              </label>
              <button
                type="button"
                onClick={() => onFlip('x')}
                title="Flip Horizontal"
                className="p-1.5 rounded bg-[#FAF6F0] border border-[#D5CCC0] text-[#3F3B36] hover:bg-[#F3EDE2]"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFlip('y')}
                title="Flip Vertical"
                className="p-1.5 rounded bg-[#FAF6F0] border border-[#D5CCC0] text-[#3F3B36] hover:bg-[#F3EDE2]"
              >
                <FlipVertical className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Typography Controls */}
          {selected.isText && (
            <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
              <span className="block text-[11px] font-semibold text-[#57524C]">Typography</span>
              <select
                value={selected.fontFamily}
                onChange={(e) => onUpdateObject('fontFamily', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
              >
                {STUDIO_FONTS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] text-[#756F67]">Size</span>
                  <input
                    type="number"
                    min={8}
                    max={400}
                    value={Math.round(selected.fontSize)}
                    onChange={(e) => onUpdateObject('fontSize', Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] text-[#756F67]">Line Height</span>
                  <input
                    type="number"
                    step={0.05}
                    min={0.7}
                    max={3}
                    value={Number(selected.lineHeight.toFixed(2))}
                    onChange={(e) => onUpdateObject('lineHeight', Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateObject(
                        'fontWeight',
                        selected.fontWeight === '700' || selected.fontWeight === 'bold' ? '400' : '700'
                      )
                    }
                    className={`p-1.5 rounded border ${
                      selected.fontWeight === '700' || selected.fontWeight === 'bold'
                        ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                        : 'bg-[#FAF6F0] border-[#D5CCC0]'
                    }`}
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateObject('fontStyle', selected.fontStyle === 'italic' ? 'normal' : 'italic')
                    }
                    className={`p-1.5 rounded border ${
                      selected.fontStyle === 'italic'
                        ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                        : 'bg-[#FAF6F0] border-[#D5CCC0]'
                    }`}
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateObject('underline', !selected.underline)}
                    className={`p-1.5 rounded border ${
                      selected.underline
                        ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                        : 'bg-[#FAF6F0] border-[#D5CCC0]'
                    }`}
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-0.5">
                  {(
                    [
                      ['left', AlignLeft],
                      ['center', AlignCenter],
                      ['right', AlignRight],
                      ['justify', AlignJustify],
                    ] as const
                  ).map(([align, Icon]) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => onUpdateObject('textAlign', align)}
                      className={`p-1.5 rounded border ${
                        selected.textAlign === align
                          ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                          : 'bg-[#FAF6F0] border-[#D5CCC0]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#57524C] mb-1">
                  <span>Letter Spacing</span>
                  <span className="font-mono tabular-nums">{selected.charSpacing}</span>
                </div>
                <input
                  type="range"
                  min={-80}
                  max={400}
                  step={10}
                  value={selected.charSpacing}
                  onChange={(e) => onUpdateObject('charSpacing', Number(e.target.value))}
                  className="w-full accent-[#E85D4A]"
                />
              </div>
            </div>
          )}

          {/* Image Cropping & Filters */}
          {selected.isImage && (
            <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
              <span className="block text-[11px] font-semibold text-[#57524C]">Image Tools</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onStartCrop}
                  className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg flex items-center justify-center gap-1.5"
                >
                  <Crop className="w-3.5 h-3.5" />
                  Crop Image
                </button>
                <button
                  type="button"
                  onClick={onResetCrop}
                  title="Reset Crop"
                  className="p-2 rounded-lg bg-[#FAF6F0] border border-[#D5CCC0] text-[#3F3B36] hover:bg-[#F3EDE2]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateImageFilter({
                      grayscale: !selected.grayscale,
                      sepia: selected.sepia,
                      brightness: selected.brightness,
                    })
                  }
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border ${
                    selected.grayscale
                      ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                      : 'bg-[#FAF6F0] border-[#D5CCC0]'
                  }`}
                >
                  Grayscale
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateImageFilter({
                      grayscale: selected.grayscale,
                      sepia: !selected.sepia,
                      brightness: selected.brightness,
                    })
                  }
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border ${
                    selected.sepia
                      ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                      : 'bg-[#FAF6F0] border-[#D5CCC0]'
                  }`}
                >
                  Sepia
                </button>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#57524C] mb-1">
                  <span>Brightness</span>
                  <span className="font-mono tabular-nums">{Math.round(selected.brightness * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-0.5}
                  max={0.5}
                  step={0.05}
                  value={selected.brightness}
                  onChange={(e) =>
                    onUpdateImageFilter({
                      grayscale: selected.grayscale,
                      sepia: selected.sepia,
                      brightness: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#E85D4A]"
                />
              </div>
            </div>
          )}

          {/* Appearance: Fill, Gradient, Border, Opacity, Shadow */}
          {!selected.isImage && (
            <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
              <span className="block text-[11px] font-semibold text-[#57524C]">Fill &amp; Gradient</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#FAF6F0] border border-[#E6DFD3] rounded-lg">
                {(
                  [
                    ['solid', 'Solid'],
                    ['linear', 'Linear'],
                    ['radial', 'Radial'],
                  ] as const
                ).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      if (type === 'solid') {
                        onUpdateObject('fill', selected.fillColor || '#E85D4A');
                      } else {
                        onUpdateFillGradient(type, gradStart, gradEnd, gradAngle);
                      }
                    }}
                    className={`py-1 text-[11px] font-medium rounded ${
                      selected.fillType === type
                        ? 'bg-[#1E1C1A] text-white'
                        : 'text-[#57524C] hover:text-[#1E1C1A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {selected.fillType === 'solid' ? (
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selected.fillColor}
                    onChange={(e) => onUpdateObject('fill', e.target.value)}
                    className="w-9 h-8 rounded border border-[#D5CCC0] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={selected.fillColor}
                    onChange={(e) => onUpdateObject('fill', e.target.value)}
                    className="flex-1 px-2.5 py-1 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded uppercase"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="color"
                      value={gradStart}
                      onChange={(e) => {
                        setGradStart(e.target.value);
                        onUpdateFillGradient(
                          selected.fillType === 'radial' ? 'radial' : 'linear',
                          e.target.value,
                          gradEnd,
                          gradAngle
                        );
                      }}
                      className="w-full h-8 rounded border border-[#D5CCC0] cursor-pointer"
                    />
                    <input
                      type="color"
                      value={gradEnd}
                      onChange={(e) => {
                        setGradEnd(e.target.value);
                        onUpdateFillGradient(
                          selected.fillType === 'radial' ? 'radial' : 'linear',
                          gradStart,
                          e.target.value,
                          gradAngle
                        );
                      }}
                      className="w-full h-8 rounded border border-[#D5CCC0] cursor-pointer"
                    />
                  </div>
                  {selected.fillType === 'linear' && (
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={gradAngle}
                      onChange={(e) => {
                        const a = Number(e.target.value);
                        setGradAngle(a);
                        onUpdateFillGradient('linear', gradStart, gradEnd, a);
                      }}
                      className="w-full accent-[#E85D4A]"
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stroke, Radius, Opacity, Shadow */}
          <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
            <div>
              <div className="flex justify-between text-[11px] text-[#57524C] mb-1">
                <span>Opacity</span>
                <span className="font-mono tabular-nums">{Math.round(selected.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={selected.opacity}
                onChange={(e) => onUpdateObject('opacity', Number(e.target.value))}
                className="w-full accent-[#E85D4A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="block text-[10px] text-[#756F67] mb-1">Border Color</span>
                <input
                  type="color"
                  value={selected.stroke || '#1E1C1A'}
                  onChange={(e) => onUpdateObject('stroke', e.target.value)}
                  className="w-full h-8 rounded border border-[#D5CCC0] cursor-pointer"
                />
              </div>
              <div>
                <span className="block text-[10px] text-[#756F67] mb-1">Border Width</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={selected.strokeWidth}
                  onChange={(e) => onUpdateObject('strokeWidth', Number(e.target.value))}
                  className="w-full px-2 py-1.5 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded tabular-nums"
                />
              </div>
            </div>

            {selected.isRect && (
              <div>
                <div className="flex justify-between text-[11px] text-[#57524C] mb-1">
                  <span>Corner Radius</span>
                  <span className="font-mono tabular-nums">{Math.round(selected.rx)}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={160}
                  value={selected.rx}
                  onChange={(e) => onUpdateObject('cornerRadius', Number(e.target.value))}
                  className="w-full accent-[#E85D4A]"
                />
              </div>
            )}

            <label className="flex items-center justify-between text-xs font-medium text-[#3F3B36] cursor-pointer">
              <span>Drop Shadow</span>
              <input
                type="checkbox"
                checked={selected.hasShadow}
                onChange={(e) => onToggleShadow(e.target.checked, selected.shadowBlur || 18)}
                className="accent-[#E85D4A]"
              />
            </label>
          </div>

          {/* Layer Ordering */}
          <div className="pt-4 border-t border-[#E6DFD3]">
            <span className="block text-[11px] font-semibold text-[#57524C] mb-2">Layer Order</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onArrange('front')}
                className="py-1.5 px-2 text-xs font-medium bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] rounded-lg flex items-center justify-center gap-1"
              >
                <ArrowUpToLine className="w-3.5 h-3.5" />
                Bring Front
              </button>
              <button
                type="button"
                onClick={() => onArrange('back')}
                className="py-1.5 px-2 text-xs font-medium bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] rounded-lg flex items-center justify-center gap-1"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                Send Back
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
