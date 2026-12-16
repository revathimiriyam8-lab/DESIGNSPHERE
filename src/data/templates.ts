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
    path: 'M 50 4 L 90 27 L 90 73 L 50 96 L 10 73 L 10 27 Z',
  },
  {
    id: 'arch',
    name: 'Studio Arch',
    path: 'M 15 95 L 15 45 C 15 22 30 6 50 6 C 70 6 85 22 85 45 L 85 95 L 68 95 L 68 46 C 68 32 60 23 50 23 C 40 23 32 32 32 46 L 32 95 Z',
  },
  {
    id: 'badge-check',
    name: 'Check Mark',
    path: 'M 14 54 L 38 78 L 86 24 L 76 14 L 38 58 L 24 44 Z',
  },
  {
    id: 'heart',
    name: 'Heart',
    path: 'M 50 88 C 50 88 8 62 8 34 C 8 18 20 8 34 8 C 42 8 48 13 50 18 C 52 13 58 8 66 8 C 80 8 92 18 92 34 C 92 62 50 88 50 88 Z',
  },
  {
    id: 'bolt',
    name: 'Lightning Bolt',
    path: 'M 56 4 L 18 54 L 46 54 L 40 96 L 82 44 L 54 44 Z',
  },
];

export function defaultBackground(color = '#FFFFFF'): ArtboardBackground {
  return {
    type: 'solid',
    color,
    gradientStart: '#FAF6F0',
    gradientEnd: '#FCE9E6',
    gradientAngle: 135,
  };
}

function serializeObjects(objects: Array<Record<string, unknown>>): Record<string, unknown> {
  return {
    version: '7.4.0',
    objects,
  };
}

function makeRect(opts: Record<string, unknown>, id: string, name: string) {
  const r = new Rect(opts as ConstructorParameters<typeof Rect>[0]);
  return { ...r.toObject(), id, name, locked: false };
}

function makeCircle(opts: Record<string, unknown>, id: string, name: string) {
  const c = new Circle(opts as ConstructorParameters<typeof Circle>[0]);
  return { ...c.toObject(), id, name, locked: false };
}

function makePolygon(points: Array<{ x: number; y: number }>, opts: Record<string, unknown>, id: string, name: string) {
  const p = new Polygon(points, opts as ConstructorParameters<typeof Polygon>[1]);
  return { ...p.toObject(), id, name, locked: false };
}

function makeLine(coords: [number, number, number, number], opts: Record<string, unknown>, id: string, name: string) {
  const l = new Line(coords, opts as ConstructorParameters<typeof Line>[1]);
  return { ...l.toObject(), id, name, locked: false };
}

function makeTextbox(text: string, opts: Record<string, unknown>, id: string, name: string) {
  const t = new Textbox(text, opts as ConstructorParameters<typeof Textbox>[1]);
  return { ...t.toObject(), id, name, locked: false };
}

export function createBlankArtboard(
  name = 'Artboard 1',
  width = 1080,
  height = 1080,
  bgColor = '#FFFFFF'
): Artboard {
  return {
    id: `ab-${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2, 10)}`,
    name,
    width,
    height,
    background: defaultBackground(bgColor),
    fabricJson: serializeObjects([]),
  };
}

function buildEditorialPosterTemplate(): Artboard[] {
  const gradRect = new Rect({
    left: 90,
    top: 90,
    width: 1020,
    height: 1420,
    rx: 28,
    ry: 28,
    fill: new Gradient({
      type: 'linear',
      gradientUnits: 'percentage',
      coords: { x1: 0, y1: 0, x2: 1, y2: 1 },
      colorStops: [
        { offset: 0, color: '#FAF6F0' },
        { offset: 1, color: '#F3EDE2' },
      ],
    }),
    stroke: '#1E1C1A',
    strokeWidth: 2,
  });

  return [
    {
      id: 'tpl-editorial-1',
      name: 'Poster Front',
      width: 1200,
      height: 1600,
      background: defaultBackground('#FAF6F0'),
      fabricJson: serializeObjects([
        { ...gradRect.toObject(), id: 'ed-frame', name: 'Poster Frame', locked: false },
        makeCircle(
          { left: 600, top: 520, radius: 260, fill: '#E85D4A', originX: 'center', originY: 'center' },
          'ed-sun',
          'Coral Sun'
        ),
        makeRect(
          { left: 430, top: 470, width: 340, height: 470, rx: 170, ry: 170, fill: '#1E1C1A' },
          'ed-arch',
          'Charcoal Arch'
        ),
        makeRect(
          { left: 485, top: 540, width: 230, height: 400, rx: 115, ry: 115, fill: '#FAF6F0' },
          'ed-arch-cut',
          'Arch Inner'
        ),
        makeTextbox('AUTUMN\nDESIGN\nFORUM', {
          left: 150,
          top: 150,
          width: 720,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 108,
          fontWeight: '700',
          lineHeight: 0.96,
          fill: '#1E1C1A',
        }, 'ed-title', 'Headline'),
        makeTextbox('2026 EDITION · SAN FRANCISCO', {
          left: 150,
          top: 1040,
          width: 900,
          fontFamily: 'JetBrains Mono',
          fontSize: 28,
          fontWeight: '500',
          charSpacing: 120,
          fill: '#E85D4A',
        }, 'ed-kicker', 'Edition Tag'),
        makeLine([150, 1110, 1050, 1110], { stroke: '#1E1C1A', strokeWidth: 2 }, 'ed-rule', 'Divider Rule'),
        makeTextbox(
          'An exhibition celebrating tactile print, spatial typography, and independent digital craft.',
          {
            left: 150,
            top: 1150,
            width: 860,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 34,
            lineHeight: 1.4,
            fill: '#3F3B36',
          },
          'ed-body',
          'Exhibition Copy'
        ),
        makeTextbox('ATELIER PAVILION · OCT 14–18', {
          left: 150,
          top: 1380,
          width: 600,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 24,
          fontWeight: '600',
          fill: '#1E1C1A',
        }, 'ed-venue', 'Venue Details'),
      ]),
    },
  ];
}

function buildBotanicalBrandTemplate(): Artboard[] {
  return [
    {
      id: 'tpl-botanical-1',
      name: 'Square Launch Post',
      width: 1080,
      height: 1080,
      background: defaultBackground('#F3EDE2'),
      fabricJson: serializeObjects([
        makeRect(
          { left: 60, top: 60, width: 960, height: 960, fill: '#FAF6F0', stroke: '#D5CCC0', strokeWidth: 2, rx: 16, ry: 16 },
          'bot-card',
          'Warm Card'
        ),
        makeRect(
          { left: 100, top: 100, width: 880, height: 480, fill: '#E6DFD3', rx: 12, ry: 12 },
          'bot-photo-frame',
          'Accent Surface'
        ),
        makeCircle(
          { left: 540, top: 340, radius: 140, fill: '#E85D4A', opacity: 0.9, originX: 'center', originY: 'center' },
          'bot-circle',
          'Coral Seal'
        ),
        makeTextbox('SOLIS', {
          left: 540,
          top: 300,
          width: 280,
          textAlign: 'center',
          originX: 'center',
          fontFamily: 'Playfair Display',
          fontSize: 64,
          fontWeight: '700',
          fill: '#FAF6F0',
        }, 'bot-monogram', 'Brand Mark'),
        makeTextbox('Small-Batch Botanical Skincare', {
          left: 110,
          top: 630,
          width: 860,
          fontFamily: 'Playfair Display',
          fontSize: 58,
          fontWeight: '700',
          lineHeight: 1.15,
          fill: '#1E1C1A',
        }, 'bot-headline', 'Collection Title'),
        makeTextbox(
          'Cold-pressed botanical oils bottled in matte stoneware. Formulated without synthetic fragrance.',
          {
            left: 110,
            top: 790,
            width: 780,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 28,
            lineHeight: 1.45,
            fill: '#57524C',
          },
          'bot-sub',
          'Description'
        ),
        makeRect(
          { left: 110, top: 920, width: 250, height: 56, rx: 8, ry: 8, fill: '#1E1C1A' },
          'bot-btn',
          'CTA Pill'
        ),
        makeTextbox('EXPLORE SERIES 04', {
          left: 130,
          top: 936,
          width: 210,
          textAlign: 'center',
          fontFamily: 'JetBrains Mono',
          fontSize: 18,
          fontWeight: '600',
          fill: '#FAF6F0',
        }, 'bot-btn-text', 'CTA Label'),
      ]),
    },
  ];
}

function buildPitchDeckTemplate(): Artboard[] {
  return [
    {
      id: 'tpl-pitch-1',
      name: 'Title Slide',
      width: 1600,
      height: 900,
      background: defaultBackground('#1E1C1A'),
      fabricJson: serializeObjects([
        makeCircle(
          { left: 1290, top: 450, radius: 340, fill: '#2D2A27', originX: 'center', originY: 'center' },
          'pt-orbit',
          'Background Orbit'
        ),
        makeCircle(
          { left: 1290, top: 450, radius: 190, fill: '#E85D4A', originX: 'center', originY: 'center' },
          'pt-core',
          'Coral Core'
        ),
        makeTextbox('DESIGN SYSTEM\nARCHITECTURE', {
          left: 110,
          top: 220,
          width: 820,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 92,
          fontWeight: '700',
          lineHeight: 1.02,
          fill: '#FAF6F0',
        }, 'pt-title', 'Slide Title'),
        makeTextbox(
          'Q4 Product Strategy & Visual Language Guidelines for Cross-Platform Teams.',
          {
            left: 110,
            top: 460,
            width: 680,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 32,
            lineHeight: 1.45,
            fill: '#D5CCC0',
          },
          'pt-sub',
          'Subtitle'
        ),
        makeLine([110, 660, 740, 660], { stroke: '#3F3B36', strokeWidth: 2 }, 'pt-rule', 'Footer Line'),
        makeTextbox('PRESENTED BY STUDIO NORTH · 2026', {
          left: 110,
          top: 700,
          width: 600,
          fontFamily: 'JetBrains Mono',
          fontSize: 22,
          fill: '#E85D4A',
        }, 'pt-meta', 'Presenter'),
      ]),
    },
    {
      id: 'tpl-pitch-2',
      name: 'Metrics & Roadmap',
      width: 1600,
      height: 900,
      background: defaultBackground('#FAF6F0'),
      fabricJson: serializeObjects([
        makeTextbox('KEY OUTCOMES', {
          left: 100,
          top: 90,
          width: 500,
          fontFamily: 'JetBrains Mono',
          fontSize: 22,
          fill: '#E85D4A',
        }, 'pt2-kicker', 'Kicker'),
        makeTextbox('Built for multi-channel consistency', {
          left: 100,
          top: 135,
          width: 1100,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 64,
          fontWeight: '700',
          fill: '#1E1C1A',
        }, 'pt2-h2', 'Section Heading'),
        makeRect(
          { left: 100, top: 300, width: 430, height: 420, rx: 16, ry: 16, fill: '#FFFFFF', stroke: '#E6DFD3', strokeWidth: 2 },
          'pt2-card1',
          'Metric Card 1'
        ),
        makeTextbox('3.4×', {
          left: 140,
          top: 360,
          width: 350,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 96,
          fontWeight: '700',
          fill: '#E85D4A',
        }, 'pt2-m1', 'Metric Value 1'),
        makeTextbox('Faster campaign handoff across regional studios', {
          left: 140,
          top: 500,
          width: 340,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 28,
          lineHeight: 1.4,
          fill: '#3F3B36',
        }, 'pt2-d1', 'Metric Copy 1'),
        makeRect(
          { left: 585, top: 300, width: 430, height: 420, rx: 16, ry: 16, fill: '#FFFFFF', stroke: '#E6DFD3', strokeWidth: 2 },
          'pt2-card2',
          'Metric Card 2'
        ),
        makeTextbox('100%', {
          left: 625,
          top: 360,
          width: 350,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 96,
          fontWeight: '700',
          fill: '#1E1C1A',
        }, 'pt2-m2', 'Metric Value 2'),
        makeTextbox('Token parity between print guidelines and web layouts', {
          left: 625,
          top: 500,
          width: 340,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 28,
          lineHeight: 1.4,
          fill: '#3F3B36',
        }, 'pt2-d2', 'Metric Copy 2'),
        makeRect(
          { left: 1070, top: 300, width: 430, height: 420, rx: 16, ry: 16, fill: '#1E1C1A' },
          'pt2-card3',
          'Metric Card 3'
        ),
        makeTextbox('42', {
          left: 1110,
          top: 360,
          width: 350,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 96,
          fontWeight: '700',
          fill: '#FAF6F0',
        }, 'pt2-m3', 'Metric Value 3'),
        makeTextbox('Reusable brand templates ready for instant export', {
          left: 1110,
          top: 500,
          width: 340,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 28,
          lineHeight: 1.4,
          fill: '#D5CCC0',
        }, 'pt2-d3', 'Metric Copy 3'),
      ]),
    },
  ];
}

function buildAudioBannerTemplate(): Artboard[] {
  return [
    {
      id: 'tpl-audio-1',
      name: 'Launch Banner',
      width: 1280,
      height: 720,
      background: defaultBackground('#151311'),
      fabricJson: serializeObjects([
        makeRect(
          { left: 740, top: 0, width: 540, height: 720, fill: '#E85D4A' },
          'aud-panel',
          'Coral Accent Strip'
        ),
        makePolygon(
          [
            { x: 0, y: 0 },
            { x: 180, y: 0 },
            { x: 90, y: 156 },
          ],
          { left: 920, top: 280, fill: '#151311', opacity: 0.16 },
          'aud-geo',
          'Geometric Cut'
        ),
        makeTextbox('SERIES ONE\nSTUDIO MONITOR', {
          left: 80,
          top: 140,
          width: 600,
          fontFamily: 'Oswald',
          fontSize: 88,
          fontWeight: '700',
          lineHeight: 1.04,
          fill: '#FAF6F0',
        }, 'aud-head', 'Product Title'),
        makeTextbox('Precision acoustic engineering in anodized matte charcoal.', {
          left: 80,
          top: 370,
          width: 560,
          fontFamily: 'DM Sans',
          fontSize: 28,
          lineHeight: 1.4,
          fill: '#D5CCC0',
        }, 'aud-sub', 'Product Tagline'),
        makeRect(
          { left: 80, top: 510, width: 240, height: 64, rx: 6, ry: 6, fill: '#E85D4A' },
          'aud-cta',
          'Button Base'
        ),
        makeTextbox('PRE-ORDER NOW', {
          left: 95,
          top: 528,
          width: 210,
          textAlign: 'center',
          fontFamily: 'JetBrains Mono',
          fontSize: 20,
          fontWeight: '600',
          fill: '#FFFFFF',
        }, 'aud-cta-txt', 'Button Label'),
      ]),
    },
  ];
}

function buildBusinessCardTemplate(): Artboard[] {
  return [
    {
      id: 'tpl-card-1',
      name: 'Front',
      width: 1050,
      height: 600,
      background: defaultBackground('#FAF6F0'),
      fabricJson: serializeObjects([
        makeRect(
          { left: 0, top: 0, width: 28, height: 600, fill: '#E85D4A' },
          'bc-spine',
          'Coral Spine'
        ),
        makeTextbox('ELENA VANCE', {
          left: 90,
          top: 120,
          width: 700,
          fontFamily: 'Bricolage Grotesque',
          fontSize: 54,
          fontWeight: '700',
          fill: '#1E1C1A',
        }, 'bc-name', 'Name'),
        makeTextbox('Principal Creative Director', {
          left: 90,
          top: 192,
          width: 600,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 26,
          fill: '#57524C',
        }, 'bc-role', 'Title'),
        makeLine([90, 390, 950, 390], { stroke: '#E6DFD3', strokeWidth: 2 }, 'bc-line', 'Divider'),
        makeTextbox('elena@nordatelier.studio · +1 (415) 555-0194', {
          left: 90,
          top: 430,
          width: 850,
          fontFamily: 'JetBrains Mono',
          fontSize: 22,
          fill: '#1E1C1A',
        }, 'bc-contact', 'Contact Details'),
      ]),
    },
    {
      id: 'tpl-card-2',
      name: 'Back',
      width: 1050,
      height: 600,
      background: defaultBackground('#1E1C1A'),
      fabricJson: serializeObjects([
        makeCircle(
          { left: 525, top: 265, radius: 68, fill: '#E85D4A', originX: 'center', originY: 'center' },
          'bc-dot',
          'Coral Mark'
        ),
        makeTextbox('NORD ATELIER', {
          left: 525,
          top: 365,
          width: 600,
          originX: 'center',
          textAlign: 'center',
          fontFamily: 'Bricolage Grotesque',
          fontSize: 36,
          fontWeight: '700',
          charSpacing: 160,
          fill: '#FAF6F0',
        }, 'bc-brand', 'Studio Wordmark'),
      ]),
    },
  ];
}

function buildStoryInviteTemplate(): Artboard[] {
  return [
    {
      id: 'tpl-story-1',
      name: 'Event Story',
      width: 1080,
      height: 1920,
      background: {
        type: 'linear',
        color: '#FAF6F0',
        gradientStart: '#FAF6F0',
        gradientEnd: '#FCE9E6',
        gradientAngle: 160,
      },
      fabricJson: serializeObjects([
        makeCircle(
          { left: 540, top: 560, radius: 310, fill: '#E85D4A', originX: 'center', originY: 'center' },
          'st-circle',
          'Coral Halo'
        ),
        makeTextbox('OPEN\nSTUDIO\nNIGHT', {
          left: 110,
          top: 390,
          width: 860,
          textAlign: 'center',
          fontFamily: 'Bricolage Grotesque',
          fontSize: 132,
          fontWeight: '700',
          lineHeight: 0.96,
          fill: '#FAF6F0',
        }, 'st-head', 'Headline'),
        makeTextbox('FRIDAY · NOV 20 · 6:00 PM', {
          left: 120,
          top: 1060,
          width: 840,
          textAlign: 'center',
          fontFamily: 'JetBrains Mono',
          fontSize: 32,
          fontWeight: '600',
          fill: '#1E1C1A',
        }, 'st-date', 'Date & Time'),
        makeTextbox(
          'Live printmaking, typography critique, and portfolio conversations with local designers.',
          {
            left: 140,
            top: 1180,
            width: 800,
            textAlign: 'center',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 38,
            lineHeight: 1.45,
            fill: '#3F3B36',
          },
          'st-desc',
          'Event Copy'
        ),
        makeRect(
          { left: 290, top: 1540, width: 500, height: 96, rx: 48, ry: 48, fill: '#1E1C1A' },
          'st-btn',
          'RSVP Pill'
        ),
        makeTextbox('RSVP AT DOOR · FREE', {
          left: 310,
          top: 1570,
          width: 460,
          textAlign: 'center',
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 28,
          fontWeight: '700',
          fill: '#FAF6F0',
        }, 'st-btn-txt', 'RSVP Label'),
      ]),
    },
  ];
}

export const TEMPLATE_LIBRARY: TemplateDefinition[] = [
  {
    id: 'tpl-editorial-poster',
    title: 'Bauhaus Autumn Forum Poster',
    category: 'Editorial & Print',
    width: 1200,
    height: 1600,
    description: 'Architectural poster with warm coral circle, charcoal arch, and crisp editorial hierarchy.',
    accentColor: '#E85D4A',
    previewImageUrl: '/src/assets/images/asset_bauhaus_poster_1797395701599.jpg',
    artboards: buildEditorialPosterTemplate(),
  },
  {
    id: 'tpl-botanical-social',
    title: 'Solis Botanical Launch Card',
    category: 'Social Media',
    width: 1080,
    height: 1080,
    description: 'Warm cream square post designed for artisanal consumer brands and product drops.',
    accentColor: '#C96A50',
    previewImageUrl: '/src/assets/images/asset_ceramic_brand_1797395703094.jpg',
    artboards: buildBotanicalBrandTemplate(),
  },
  {
    id: 'tpl-pitch-deck',
    title: 'Design Strategy Pitch Deck',
    category: 'Presentations',
    width: 1600,
    height: 900,
    description: 'Two-slide multi-artboard presentation with title cover and quantified KPI comparison cards.',
    accentColor: '#1E1C1A',
    artboards: buildPitchDeckTemplate(),
  },
  {
    id: 'tpl-audio-banner',
    title: 'Industrial Audio Launch Banner',
    category: 'Social Media',
    width: 1280,
    height: 720,
    description: 'High-contrast charcoal and coral widescreen campaign banner with bold condensed type.',
    accentColor: '#E85D4A',
    previewImageUrl: '/src/assets/images/asset_industrial_audio_1797395702133.jpg',
    artboards: buildAudioBannerTemplate(),
  },
  {
    id: 'tpl-brand-card',
    title: 'Atelier Double-Sided Business Card',
    category: 'Branding',
    width: 1050,
    height: 600,
    description: 'Front and back multi-artboard print identity card with coral spine and monogram reverse.',
    accentColor: '#1E1C1A',
    artboards: buildBusinessCardTemplate(),
  },
  {
    id: 'tpl-open-studio-story',
    title: 'Open Studio Vertical Story',
    category: 'Social Media',
    width: 1080,
    height: 1920,
    description: 'Gradient vertical story announcement crafted for workshops, meetups, and studio launches.',
    accentColor: '#E85D4A',
    artboards: buildStoryInviteTemplate(),
  },
];
