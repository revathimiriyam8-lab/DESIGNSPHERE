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

