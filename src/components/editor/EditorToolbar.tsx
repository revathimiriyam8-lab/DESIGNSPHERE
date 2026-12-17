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

      {/* Center: Mode, History, Zoom & Guides */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <div className="flex items-center bg-[#2D2A27] rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => onChangeToolMode('select')}
            title="Select Tool (V)"
            aria-label="Select tool"
            className={`p-1.5 rounded-md transition-colors ${
              toolMode === 'select' ? 'bg-[#E85D4A] text-white' : 'text-[#D5CCC0] hover:text-white'
            }`}
          >
            <MousePointer2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeToolMode('pan')}
            title="Pan Canvas (H or Space+Drag)"
            aria-label="Pan canvas tool"
            className={`p-1.5 rounded-md transition-colors ${
              toolMode === 'pan' ? 'bg-[#E85D4A] text-white' : 'text-[#D5CCC0] hover:text-white'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center bg-[#2D2A27] rounded-lg p-0.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded-md text-[#D5CCC0] hover:text-white disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="p-1.5 rounded-md text-[#D5CCC0] hover:text-white disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden md:flex items-center bg-[#2D2A27] rounded-lg p-0.5">
          <button
            type="button"
            onClick={onToggleSnap}
            title="Toggle Smart Snapping"
            aria-label="Toggle smart snapping"
            className={`p-1.5 rounded-md transition-colors ${
              snapEnabled ? 'bg-[#3F3B36] text-[#E85D4A]' : 'text-[#9A938A] hover:text-white'
            }`}
          >
            <Magnet className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleGrid}
            title="Toggle Canvas Grid"
            aria-label="Toggle canvas grid"
            className={`p-1.5 rounded-md transition-colors ${
              showGrid ? 'bg-[#3F3B36] text-[#E85D4A]' : 'text-[#9A938A] hover:text-white'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden sm:flex items-center bg-[#2D2A27] rounded-lg p-0.5 text-xs font-mono">
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out (Ctrl+-)"
            aria-label="Zoom out"
            className="p-1.5 rounded-md text-[#D5CCC0] hover:text-white"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 tabular-nums text-[#FAF6F0] min-w-[48px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In (Ctrl+=)"
            aria-label="Zoom in"
            className="p-1.5 rounded-md text-[#D5CCC0] hover:text-white"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onFitScreen}
            title="Fit Artboard (Ctrl+0)"
            aria-label="Fit artboard to screen"
            className="p-1.5 rounded-md text-[#D5CCC0] hover:text-white"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Save, Snapshot, Shortcuts & Export */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onSaveNow}
          title="Save Project (Ctrl+S)"
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#FAF6F0] bg-[#2D2A27] hover:bg-[#3F3B36] rounded-lg transition-colors whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Save</span>
        </button>

        <button
          type="button"
          onClick={onCreateSnapshot}
          title="Create Version Snapshot"
          className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#FAF6F0] bg-[#2D2A27] hover:bg-[#3F3B36] rounded-lg transition-colors whitespace-nowrap"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Snapshot</span>
        </button>

        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard Shortcuts (?)"
          aria-label="Keyboard shortcuts"
          className="p-1.5 text-[#D5CCC0] hover:text-white hover:bg-[#2D2A27] rounded-lg"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setExportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {exportOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setExportOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-52 bg-white text-[#1E1C1A] border border-[#E6DFD3] rounded-xl shadow-xl py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    onExportPng(1);
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-medium hover:bg-[#FAF6F0] flex items-center justify-between"
                >
                  <span>Export PNG (1×)</span>
                  <span className="font-mono text-[10px] text-[#756F67]">Raster</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    onExportPng(2);
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-medium hover:bg-[#FAF6F0] flex items-center justify-between"
                >
                  <span>Export PNG (2× Hi-Res)</span>
                  <span className="font-mono text-[10px] text-[#756F67]">Retina</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    onExportSvg();
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-medium hover:bg-[#FAF6F0] flex items-center justify-between"
                >
                  <span>Export SVG</span>
                  <span className="font-mono text-[10px] text-[#756F67]">Vector</span>
                </button>
                <div className="my-1 border-t border-[#E6DFD3]" />
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    onExportJson();
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-medium hover:bg-[#FAF6F0] flex items-center justify-between"
                >
                  <span>Export Project JSON</span>
                  <span className="font-mono text-[10px] text-[#756F67]">Editable</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
