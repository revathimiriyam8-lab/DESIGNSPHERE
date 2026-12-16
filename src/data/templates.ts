import { Circle, Gradient, Line, Polygon, Rect, Textbox } from 'fabric';
import type { Artboard, ArtboardBackground, AssetItem, TemplateDefinition } from '../types/design';

export const BUILTIN_ASSETS: AssetItem[] = [
  {
    id: 'builtin-workspace',
    ownerId: 'system',
    name: 'Architectural Studio Desk',
    dataUrl: '/src/assets/images/hero_design_workspace_1797395702336.jpg',
    width: 1600,
    height: 900,
    sizeBytes: 185000,
    createdAt: 1730000000000,
    isBuiltIn: true,
  },
  {
    id: 'builtin-bauhaus',
    ownerId: 'system',
    name: 'Bauhaus Arch & Coral Sun',
    dataUrl: '/src/assets/images/asset_bauhaus_poster_1797395701599.jpg',
    width: 1200,
    height: 1600,
    sizeBytes: 162000,
    createdAt: 1730000001000,
    isBuiltIn: true,
  },
  {
    id: 'builtin-ceramic',
    ownerId: 'system',
    name: 'Terracotta Ceramic Vessels',
    dataUrl: '/src/assets/images/asset_ceramic_brand_1797395703094.jpg',
    width: 1600,
    height: 1200,
    sizeBytes: 174000,
    createdAt: 1730000002000,
    isBuiltIn: true,
  },
  {
    id: 'builtin-audio',
    ownerId: 'system',
    name: 'Matte Studio Headphones',
    dataUrl: '/src/assets/images/asset_industrial_audio_1797395702133.jpg',
    width: 1600,
    height: 1200,
    sizeBytes: 168000,
    createdAt: 1730000003000,
    isBuiltIn: true,
  },
  {
    id: 'builtin-portrait',
    ownerId: 'system',
    name: 'Creative Director Portrait',
    dataUrl: '/src/assets/images/avatar_creative_director_1797395704635.jpg',
    width: 1024,
    height: 1024,
    sizeBytes: 142000,
    createdAt: 1730000004000,
    isBuiltIn: true,
  },
];

export interface CanvasSizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  category: string;
}

export const CANVAS_SIZE_PRESETS: CanvasSizePreset[] = [
  { id: 'ig-square', label: 'Instagram Post', width: 1080, height: 1080, category: 'Social' },
  { id: 'ig-story', label: 'Story / Vertical', width: 1080, height: 1920, category: 'Social' },
  { id: 'presentation', label: 'Presentation 16:9', width: 1600, height: 900, category: 'Deck' },
  { id: 'poster', label: 'Editorial Poster', width: 1200, height: 1600, category: 'Print' },
  { id: 'yt-thumb', label: 'Video Thumbnail', width: 1280, height: 720, category: 'Media' },
  { id: 'biz-card', label: 'Brand Card', width: 1050, height: 600, category: 'Print' },
];

export const STUDIO_FONTS = [
  { label: 'Bricolage Grotesque', value: 'Bricolage Grotesque' },
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'DM Sans', value: 'DM Sans' },
  { label: 'Oswald', value: 'Oswald' },
  { label: 'Lora', value: 'Lora' },
  { label: 'JetBrains Mono', value: 'JetBrains Mono' },
];

export interface VectorIconPreset {
  id: string;
  name: string;
  path: string;
}

export const VECTOR_ICON_PRESETS: VectorIconPreset[] = [
  {
    id: 'star',
    name: 'Star',
    path: 'M 50 5 L 63 35 L 96 38 L 71 60 L 79 92 L 50 75 L 21 92 L 29 60 L 4 38 L 37 35 Z',
  },
  {
    id: 'arrow-right',
    name: 'Arrow Right',
    path: 'M 8 46 L 72 46 L 54 28 L 62 20 L 94 52 L 62 84 L 54 76 L 72 58 L 8 58 Z',
  },
  {
    id: 'spark',
    name: 'Four-Point Spark',
    path: 'M 50 4 C 54 34 66 46 96 50 C 66 54 54 66 50 96 C 46 66 34 54 4 50 C 34 46 46 34 50 4 Z',
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
