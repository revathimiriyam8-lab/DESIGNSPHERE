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
