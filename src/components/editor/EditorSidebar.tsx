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
                          <path d={icon.path} />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'text' && (
              <div className="space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67]">
                  Add Text Layers
                </p>
                <button
                  type="button"
                  onClick={() => onAddText('heading')}
                  className="w-full p-3.5 text-left rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#E85D4A] transition-colors"
                >
                  <span className="font-display text-xl font-bold text-[#1E1C1A] block">
                    Add a heading
                  </span>
                  <span className="text-[11px] text-[#756F67]">Bricolage Grotesque · 64px</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddText('subheading')}
                  className="w-full p-3 text-left rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#E85D4A] transition-colors"
                >
                  <span className="font-display text-base font-semibold text-[#1E1C1A] block">
                    Add a subheading
                  </span>
                  <span className="text-[11px] text-[#756F67]">Plus Jakarta Sans · 36px</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddText('body')}
                  className="w-full p-3 text-left rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#E85D4A] transition-colors"
                >
                  <span className="text-sm text-[#3F3B36] block">
                    Add body paragraph copy
                  </span>
                  <span className="text-[11px] text-[#756F67]">Plus Jakarta Sans · 22px</span>
                </button>

                <div className="pt-3 border-t border-[#E6DFD3]">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67] mb-2">
                    Editorial Font Pairings
                  </p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onAddText('heading', 'Playfair Display')}
                      className="w-full p-2.5 text-left rounded-lg border border-[#E6DFD3] hover:border-[#E85D4A]"
                      style={{ fontFamily: 'Playfair Display' }}
                    >
                      <span className="text-base font-bold text-[#1E1C1A]">Editorial Serif Title</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddText('heading', 'Oswald')}
                      className="w-full p-2.5 text-left rounded-lg border border-[#E6DFD3] hover:border-[#E85D4A]"
                      style={{ fontFamily: 'Oswald' }}
                    >
                      <span className="text-base font-bold uppercase text-[#1E1C1A]">
                        Condensed Display
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddText('subheading', 'JetBrains Mono')}
                      className="w-full p-2.5 text-left rounded-lg border border-[#E6DFD3] hover:border-[#E85D4A]"
                      style={{ fontFamily: 'JetBrains Mono' }}
                    >
                      <span className="text-xs font-semibold text-[#1E1C1A]">
                        MONO_SPEC_01
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'assets' && (
              <div className="space-y-4">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) await onUploadImageFile(file);
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-2.5 px-3 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Upload Image from Disk
                </button>

                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#756F67] mb-2">
                    Click to Place on Canvas
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {allAssets.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => onInsertImageUrl(asset.dataUrl, asset.name)}
                        className="group rounded-xl border border-[#E6DFD3] overflow-hidden bg-[#FAF6F0] hover:border-[#E85D4A] text-left"
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <p className="px-2 py-1.5 text-[11px] font-medium text-[#3F3B36] truncate">
                          {asset.name}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'templates' && (
              <div className="space-y-3">
                <p className="text-[11px] text-[#57524C]">
                  Click a template to replace the current artboard layout.
                </p>
                {TEMPLATE_LIBRARY.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onApplyTemplateToArtboard(tpl)}
                    className="w-full text-left border border-[#E6DFD3] rounded-xl overflow-hidden bg-[#FAF6F0] hover:border-[#E85D4A] transition-colors"
                  >
                    {tpl.previewImageUrl && (
                      <div className="h-24 overflow-hidden">
                        <img
                          src={tpl.previewImageUrl}
                          alt={tpl.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-[#1E1C1A]">{tpl.title}</p>
                      <p className="text-[11px] font-mono text-[#756F67] tabular-nums">
                        {tpl.width} × {tpl.height}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'brand' && (
              <div className="space-y-4">
                <p className="text-xs text-[#57524C]">
                  Select an object on the canvas, then click any brand swatch to apply its fill color (or click with nothing selected to recolor the artboard).
                </p>
                {brandKits.length === 0 ? (
                  <p className="text-xs text-[#756F67]">
                    No Brand Kits found. Create one in the Dashboard Brand Kit Manager.
                  </p>
                ) : (
                  brandKits.map((kit) => (
                    <div key={kit.id} className="p-3 rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] space-y-2.5">
                      <p className="text-xs font-bold text-[#1E1C1A]">{kit.name}</p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {kit.colors.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            title={`${c.name} (${c.hex})`}
                            onClick={() => onApplyBrandColor(c.hex)}
                            className="aspect-square rounded-lg border border-black/15 hover:scale-105 transition-transform"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                      <div className="pt-1 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAddText('heading', kit.headingFont)}
                          className="flex-1 py-1.5 px-2 text-[11px] font-semibold bg-white border border-[#D5CCC0] rounded-lg hover:border-[#E85D4A] truncate"
                        >
                          + {kit.headingFont}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'layers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={onGroupSelected}
                    title="Group Selected (Ctrl+G)"
                    className="flex-1 py-1.5 px-2 text-[11px] font-medium bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] rounded-lg flex items-center justify-center gap-1"
                  >
                    <GroupIcon className="w-3.5 h-3.5" />
                    Group
                  </button>
                  <button
                    type="button"
                    onClick={onUngroupSelected}
                    title="Ungroup (Ctrl+Shift+G)"
                    className="flex-1 py-1.5 px-2 text-[11px] font-medium bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] rounded-lg flex items-center justify-center gap-1"
                  >
                    <Ungroup className="w-3.5 h-3.5" />
                    Ungroup
                  </button>
                  <button
                    type="button"
                    onClick={onDuplicateSelected}
                    title="Duplicate (Ctrl+D)"
                    className="p-1.5 bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E6DFD3] rounded-lg"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                {layers.length === 0 ? (
                  <p className="text-xs text-[#756F67] py-6 text-center">
                    No layers on this artboard yet. Add shapes, text, or images.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {layers.map((layer) => (
                      <div
                        key={layer.id}
                        className={`flex items-center gap-1.5 p-2 rounded-lg border text-xs transition-colors ${
                          layer.isSelected
                            ? 'bg-[#FDF4F2] border-[#E85D4A]'
                            : 'bg-[#FAF6F0] border-[#E6DFD3] hover:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectLayer(layer.index)}
                          className="flex-1 min-w-0 text-left"
                        >
                          <span className="block font-medium text-[#1E1C1A] truncate">
                            {layer.name}
                          </span>
                          <span className="block text-[10px] font-mono text-[#756F67]">
                            {layer.type}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onMoveLayer(layer.index, 'up')}
                          title="Bring Forward"
                          className="p-1 text-[#57524C] hover:text-[#1E1C1A]"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveLayer(layer.index, 'down')}
                          title="Send Backward"
                          className="p-1 text-[#57524C] hover:text-[#1E1C1A]"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLayerVisibility(layer.index)}
                          title={layer.visible ? 'Hide' : 'Show'}
                          className="p-1 text-[#57524C] hover:text-[#1E1C1A]"
                        >
                          {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLayerLock(layer.index)}
                          title={layer.locked ? 'Unlock' : 'Lock'}
                          className={`p-1 ${layer.locked ? 'text-[#E85D4A]' : 'text-[#57524C] hover:text-[#1E1C1A]'}`}
                        >
                          {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLayer(layer.index)}
                          title="Delete Layer"
                          className="p-1 text-[#57524C] hover:text-[#B33828]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onCreateSnapshot(snapLabel.trim() || `Snapshot ${snapshots.length + 1}`);
                    setSnapLabel('');
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={snapLabel}
                    onChange={(e) => setSnapLabel(e.target.value)}
                    placeholder="Snapshot name (e.g. v2 Hero)"
                    className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg"
                  >
                    Save Version Snapshot
                  </button>
                </form>

                <div className="space-y-2">
                  {snapshots.length === 0 ? (
                    <p className="text-xs text-[#756F67] text-center py-4">
                      No snapshots saved for this project yet.
                    </p>
                  ) : (
                    snapshots.map((snap) => (
                      <div
                        key={snap.id}
                        className="p-3 rounded-xl border border-[#E6DFD3] bg-[#FAF6F0] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#1E1C1A]">{snap.label}</p>
                            <p className="text-[10px] text-[#756F67] tabular-nums">
                              {new Date(snap.createdAt).toLocaleString()} · {snap.artboards.length}{' '}
                              artboards
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            aria-label="Delete snapshot"
                            className="text-[#756F67] hover:text-[#B33828]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRestoreSnapshot(snap)}
                          className="w-full py-1.5 px-2.5 text-[11px] font-semibold text-[#1E1C1A] bg-white hover:bg-[#E85D4A] hover:text-white border border-[#D5CCC0] rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore Version
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
