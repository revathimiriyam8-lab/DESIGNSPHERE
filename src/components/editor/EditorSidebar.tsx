import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Group as GroupIcon,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Palette,
  RotateCcw,
  Shapes,
  Trash2,
  Type,
  Ungroup,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  BUILTIN_ASSETS,
  TEMPLATE_LIBRARY,
  VECTOR_ICON_PRESETS,
} from '../../data/templates';
import type {
  AssetItem,
  BrandKit,
  ProjectSnapshot,
  TemplateDefinition,
} from '../../types/design';

export type SidebarTab =
  | 'elements'
  | 'text'
  | 'assets'
  | 'templates'
  | 'brand'
  | 'layers'
  | 'history';

export interface LayerItemInfo {
  id: string;
  index: number;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  isSelected: boolean;
}

interface EditorSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: SidebarTab;
  onChangeTab: (tab: SidebarTab) => void;
  onAddText: (variant: 'heading' | 'subheading' | 'body', fontFamily?: string) => void;
  onAddShape: (shape: 'rect' | 'rounded' | 'circle' | 'ellipse' | 'triangle' | 'star' | 'hexagon' | 'line' | 'arrow') => void;
  onAddVectorIcon: (name: string, path: string) => void;
  onInsertImageUrl: (url: string, name: string) => void;
  onUploadImageFile: (file: File) => Promise<void>;
  userAssets: AssetItem[];
  brandKits: BrandKit[];
  onApplyBrandColor: (hex: string) => void;
  onApplyTemplateToArtboard: (tpl: TemplateDefinition) => void;
  layers: LayerItemInfo[];
  onSelectLayer: (index: number) => void;
  onToggleLayerVisibility: (index: number) => void;
  onToggleLayerLock: (index: number) => void;
  onMoveLayer: (index: number, dir: 'up' | 'down') => void;
  onDeleteLayer: (index: number) => void;
  onDuplicateSelected: () => void;
  onGroupSelected: () => void;
  onUngroupSelected: () => void;
  snapshots: ProjectSnapshot[];
  onCreateSnapshot: (label: string) => void;
  onRestoreSnapshot: (snapshot: ProjectSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
}

const RAIL_ITEMS: Array<{
  id: SidebarTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'elements', label: 'Shapes', icon: Shapes },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'assets', label: 'Uploads', icon: ImageIcon },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'brand', label: 'Brand', icon: Palette },
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'history', label: 'History', icon: Clock },
];

export function EditorSidebar({
  collapsed,
  onToggleCollapse,
  activeTab,
  onChangeTab,
  onAddText,
  onAddShape,
  onAddVectorIcon,
  onInsertImageUrl,
  onUploadImageFile,
  userAssets,
  brandKits,
  onApplyBrandColor,
  onApplyTemplateToArtboard,
  layers,
  onSelectLayer,
  onToggleLayerVisibility,
  onToggleLayerLock,
  onMoveLayer,
  onDeleteLayer,
  onDuplicateSelected,
  onGroupSelected,
  onUngroupSelected,
  snapshots,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
}: EditorSidebarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [snapLabel, setSnapLabel] = useState('');

  const allAssets = [...userAssets, ...BUILTIN_ASSETS];

  return (
    <aside className="flex h-full bg-[#FAF6F0] border-r border-[#E6DFD3] shrink-0 select-none z-20">
      {/* Compact Icon Rail */}
      <div className="w-[62px] bg-[#1E1C1A] text-[#D5CCC0] flex flex-col items-center py-3 gap-1 shrink-0">
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = !collapsed && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (collapsed) onToggleCollapse();
                onChangeTab(item.id);
              }}
              className={`w-12 py-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-[#E85D4A] text-white'
                  : 'text-[#D5CCC0] hover:bg-[#2D2A27] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand tool drawer' : 'Collapse tool drawer'}
          className="mt-auto p-2 rounded-lg text-[#9A938A] hover:text-white hover:bg-[#2D2A27]"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable Tool Drawer */}
      {!collapsed && (
        <div className="w-[264px] bg-white flex flex-col h-full overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E6DFD3] flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#1E1C1A]">
              {RAIL_ITEMS.find((r) => r.id === activeTab)?.label}
            </h2>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="text-xs text-[#756F67] hover:text-[#1E1C1A]"
            >
              Hide
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeTab === 'elements' && (
              <>
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67] mb-2.5">
                    Basic Shapes &amp; Lines
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['rect', 'Rectangle'],
                        ['rounded', 'Rounded'],
                        ['circle', 'Circle'],
                        ['ellipse', 'Ellipse'],
                        ['triangle', 'Triangle'],
                        ['star', 'Star'],
                        ['hexagon', 'Hexagon'],
                        ['line', 'Line'],
                        ['arrow', 'Arrow'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onAddShape(key)}
                        className="p-2.5 rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#E85D4A] hover:bg-[#FDF4F2] flex flex-col items-center gap-1.5 transition-colors"
                      >
                        <div className="w-7 h-7 flex items-center justify-center text-[#1E1C1A]">
                          {key === 'rect' && <div className="w-5 h-5 bg-[#1E1C1A]" />}
                          {key === 'rounded' && <div className="w-5 h-5 bg-[#1E1C1A] rounded-md" />}
                          {key === 'circle' && <div className="w-5 h-5 bg-[#E85D4A] rounded-full" />}
                          {key === 'ellipse' && <div className="w-6 h-4 bg-[#E85D4A] rounded-full" />}
                          {key === 'triangle' && (
                            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#1E1C1A]">
                              <polygon points="12,3 22,20 2,20" />
                            </svg>
                          )}
                          {key === 'star' && (
                            <svg viewBox="0 0 100 100" className="w-5 h-5 fill-[#E85D4A]">
                              <path d={VECTOR_ICON_PRESETS[0].path} />
                            </svg>
                          )}
                          {key === 'hexagon' && (
                            <svg viewBox="0 0 100 100" className="w-5 h-5 fill-[#1E1C1A]">
                              <path d={VECTOR_ICON_PRESETS[3].path} />
                            </svg>
                          )}
                          {key === 'line' && <div className="w-6 h-0.5 bg-[#1E1C1A] -rotate-12" />}
                          {key === 'arrow' && (
                            <svg viewBox="0 0 100 100" className="w-5 h-5 fill-[#1E1C1A]">
                              <path d={VECTOR_ICON_PRESETS[1].path} />
                            </svg>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#3F3B36]">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67] mb-2.5">
                    Vector Icons &amp; Marks
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {VECTOR_ICON_PRESETS.map((icon) => (
                      <button
                        key={icon.id}
                        type="button"
                        title={icon.name}
                        onClick={() => onAddVectorIcon(icon.name, icon.path)}
                        className="aspect-square rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#E85D4A] hover:bg-[#FDF4F2] flex items-center justify-center p-2 transition-colors"
                      >
                        <svg viewBox="0 0 100 100" className="w-5 h-5 fill-[#1E1C1A]">
