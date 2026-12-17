import React, { useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  ChevronDown,
  Download,
  Grid3X3,
  Hand,
  HelpCircle,
  Magnet,
  Maximize2,
  MousePointer2,
  Redo2,
  Save,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface EditorToolbarProps {
  projectTitle: string;
  onChangeTitle: (title: string) => void;
  onBackToDashboard: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitScreen: () => void;
  toolMode: 'select' | 'pan';
  onChangeToolMode: (mode: 'select' | 'pan') => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  onSaveNow: () => void;
  onCreateSnapshot: () => void;
  lastSavedAt: number | null;
  onExportPng: (multiplier: number) => void;
  onExportSvg: () => void;
  onExportJson: () => void;
  onOpenShortcuts: () => void;
}

export function EditorToolbar({
  projectTitle,
  onChangeTitle,
  onBackToDashboard,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onFitScreen,
  toolMode,
  onChangeToolMode,
  snapEnabled,
  onToggleSnap,
  showGrid,
  onToggleGrid,
  onSaveNow,
  onCreateSnapshot,
  lastSavedAt,
  onExportPng,
  onExportSvg,
  onExportJson,
  onOpenShortcuts,
}: EditorToolbarProps) {
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <header className="h-14 bg-[#1E1C1A] text-[#FAF6F0] border-b border-[#2D2A27] px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0 z-30">
      {/* Left: Back + Project Name */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onBackToDashboard}
          title="Back to Dashboard"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#D5CCC0] hover:text-white hover:bg-[#2D2A27] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Projects</span>
        </button>

        <span className="h-4 w-px bg-[#3F3B36] hidden sm:inline-block" />

        <input
          type="text"
          value={projectTitle}
          onChange={(e) => onChangeTitle(e.target.value)}
          aria-label="Project title"
          className="bg-transparent hover:bg-[#2D2A27] focus:bg-[#2D2A27] px-2 py-1 rounded text-sm font-semibold text-[#FAF6F0] border border-transparent focus:border-[#E85D4A] min-w-[110px] max-w-[220px] truncate"
        />

        {lastSavedAt && (
          <span className="hidden xl:inline text-[11px] text-[#9A938A] whitespace-nowrap">
            Saved {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

