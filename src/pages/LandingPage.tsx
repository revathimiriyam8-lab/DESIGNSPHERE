import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Grid3X3,
  Layers,
  Menu,
  Palette,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { TEMPLATE_LIBRARY } from '../data/templates';
import type { AuthSession, TemplateCategory } from '../types/design';

interface LandingPageProps {
  session: AuthSession | null;
  onNavigate: (hash: string) => void;
  onUseTemplateFromLanding: (templateId: string) => void;
  onQuickDemoLogin: () => void;
}

const DEMO_PALETTES = [
  { name: 'Studio Coral', bg: '#FAF6F0', accent: '#E85D4A', ink: '#1E1C1A', card: '#FFFFFF' },
  { name: 'Obsidian Print', bg: '#1E1C1A', accent: '#E85D4A', ink: '#FAF6F0', card: '#2D2A27' },
  { name: 'Warm Terracotta', bg: '#F3EDE2', accent: '#B33828', ink: '#151311', card: '#FAF6F0' },
];

const FAQ_ITEMS = [
  {
    q: 'Where are my designs, brand kits, and uploaded images stored?',
    a: 'All projects, multi-artboard layouts, uploaded images, brand kits, and version snapshots are persisted directly inside your browser using IndexedDB and LocalStorage. Nothing is sent to external servers.',
  },
  {
    q: 'What file formats can I export and import?',
    a: 'You can export any artboard as PNG (1x or 2x high resolution), scalable SVG vector markup, or full multi-artboard .json project files. You can also export and restore complete workspace backups.',
  },
  {
    q: 'How does local demonstration authentication work?',
    a: 'DesignSphere includes a local-only account system using Web Crypto SHA-256 salted password hashing and expiring browser sessions. Each registered account receives an isolated workspace inside IndexedDB.',
  },
  {
    q: 'Can I resize canvases or combine multiple artboards in one file?',
    a: 'Yes. Every project supports multiple artboards with independent dimensions, backgrounds, and layers. Switch between artboards on the bottom rail or resize any artboard on the fly.',
  },
];

export function LandingPage({
  session,
  onNavigate,
  onUseTemplateFromLanding,
  onQuickDemoLogin,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [templateFilter, setTemplateFilter] = useState<TemplateCategory>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Interactive Editor Demonstration state
  const [demoHeadline, setDemoHeadline] = useState('Autumn Exhibition 2026');
  const [demoSubline, setDemoSubline] = useState('Spatial layouts, vector marks & live print export.');
  const [demoPaletteIdx, setDemoPaletteIdx] = useState(0);
  const [demoShapeX, setDemoShapeX] = useState(64);
  const [demoShowGrid, setDemoShowGrid] = useState(true);
  const [demoArtboard, setDemoArtboard] = useState<'poster' | 'card'>('poster');

  const activePalette = DEMO_PALETTES[demoPaletteIdx];
  const filteredTemplates =
    templateFilter === 'All'
      ? TEMPLATE_LIBRARY
      : TEMPLATE_LIBRARY.filter((t) => t.category === templateFilter);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1E1C1A]">
      {/* Top Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#E6DFD3]">
        <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/');
            }}
            className="font-display text-xl font-bold tracking-tight text-[#1E1C1A] whitespace-nowrap shrink-0"
          >
            DesignSphere
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57524C]">
            <a href="#capabilities" className="hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#interactive-demo" className="hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0">
              Live Canvas
            </a>
            <a href="#templates" className="hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0">
              Templates
            </a>
            <a href="#pricing" className="hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <a href="#faq" className="hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-4 shrink-0">
            {session ? (
              <button
                type="button"
                onClick={() => onNavigate('#/dashboard')}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Open Workspace
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('#/login')}
                  className="text-sm font-medium text-[#3F3B36] hover:text-[#1E1C1A] transition-colors whitespace-nowrap shrink-0 px-2 py-1"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#/register')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg text-[#1E1C1A] hover:bg-[#F3EDE2]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E6DFD3] bg-[#FAF6F0] px-6 py-4 flex flex-col gap-3">
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-[#3F3B36]"
            >
              Capabilities
            </a>
            <a
              href="#interactive-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-[#3F3B36]"
            >
              Live Canvas
            </a>
            <a
              href="#templates"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-[#3F3B36]"
            >
              Templates
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-[#3F3B36]"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-[#3F3B36]"
            >
              FAQ
            </a>
            <div className="pt-2 border-t border-[#E6DFD3] flex items-center gap-3">
              {session ? (
                <button
                  type="button"
                  onClick={() => onNavigate('#/dashboard')}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#E85D4A] rounded-lg"
                >
                  Open Workspace
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/login')}
                    className="flex-1 py-2.5 text-sm font-medium text-[#1E1C1A] border border-[#D5CCC0] rounded-lg bg-white"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/register')}
                    className="flex-1 py-2.5 text-sm font-semibold text-white bg-[#E85D4A] rounded-lg"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="max-w-[1240px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A] font-medium">
              Creative Design Workspace · Local-First Studio
            </p>
            <h1
              className="mt-4 font-display font-bold tracking-tight text-[#1E1C1A] leading-[1.05]"
              style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)', textWrap: 'balance' }}
            >
              Your Ideas. Your Canvas. Your Creative Universe.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#57524C] leading-relaxed max-w-xl">
              Design multi-artboard campaigns, editorial posters, and brand identity systems in a
              fast browser canvas. Precision typography, smart snapping guides, brand kits, and
              instant PNG, SVG, and JSON export—stored privately in your workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {session ? (
                <button
                  type="button"
                  onClick={() => onNavigate('#/dashboard')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Continue to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/register')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onQuickDemoLogin}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1E1C1A] bg-white hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Launch Demo Workspace
                  </button>
                </>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6DFD3] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#57524C]">
              <span>Multi-artboard editing</span>
              <span aria-hidden="true">·</span>
              <span>PNG, SVG & JSON export</span>
              <span aria-hidden="true">·</span>
              <span>Offline IndexedDB persistence</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#E6DFD3] bg-[#F3EDE2] min-h-[340px]">
              <img
                src="/src/assets/images/hero_design_workspace_1797395702336.jpg"
                alt="DesignSphere creative studio desk with coral swatches and architectural layouts"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151311]/75 via-[#151311]/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-[#FAF6F0]">
                <div>
                  <p className="text-xs font-mono text-[#FCE9E6]">Studio Edition · IndexedDB Local Storage</p>
                  <p className="mt-1 font-display text-lg font-semibold">
                    Zero cloud lock-in. Instant local vector & layout engine.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('interactive-demo');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#FAF6F0] text-[#1E1C1A] hover:bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Try Live Canvas Below
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Editor Demonstration */}
      <section id="interactive-demo" className="border-y border-[#E6DFD3] bg-[#F3EDE2]/65 py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">
                Interactive Product Demonstration
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1C1A]">
                Test typography, color & artboards live
              </h2>
            </div>
            <p className="text-sm text-[#57524C] max-w-md">
              Edit the headline, slide the geometric focal ring, or switch artboards below. Create a free local workspace to unlock the full Fabric.js editor.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch bg-white border border-[#E6DFD3] rounded-2xl p-4 sm:p-6">
            {/* Left Inspector Controls */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-5 border-b lg:border-b-0 lg:border-r border-[#E6DFD3] pb-6 lg:pb-0 lg:pr-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#57524C] flex items-center gap-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#E85D4A]" />
                    Inspector Controls
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-[#FAF6F0] rounded-lg border border-[#E6DFD3]">
                    <button
                      type="button"
                      onClick={() => setDemoArtboard('poster')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        demoArtboard === 'poster'
                          ? 'bg-[#1E1C1A] text-[#FAF6F0]'
                          : 'text-[#57524C] hover:text-[#1E1C1A]'
                      }`}
                    >
                      Poster
                    </button>
                    <button
                      type="button"
                      onClick={() => setDemoArtboard('card')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        demoArtboard === 'card'
                          ? 'bg-[#1E1C1A] text-[#FAF6F0]'
                          : 'text-[#57524C] hover:text-[#1E1C1A]'
                      }`}
                    >
                      Slide 16:9
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="demo-headline-input" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                    Headline Copy
                  </label>
                  <input
                    id="demo-headline-input"
                    type="text"
                    value={demoHeadline}
                    onChange={(e) => setDemoHeadline(e.target.value)}
                    maxLength={48}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                  />
                </div>

                <div>
                  <label htmlFor="demo-subline-input" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                    Subtitle Copy
                  </label>
                  <input
                    id="demo-subline-input"
                    type="text"
                    value={demoSubline}
                    onChange={(e) => setDemoSubline(e.target.value)}
                    maxLength={80}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#3F3B36] mb-2">
                    Brand Palette Preset
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {DEMO_PALETTES.map((p, idx) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setDemoPaletteIdx(idx)}
                        className={`p-2 rounded-lg border text-left transition-colors ${
                          demoPaletteIdx === idx
                            ? 'border-[#E85D4A] bg-[#FDF4F2]'
                            : 'border-[#E6DFD3] bg-[#FAF6F0] hover:border-[#D5CCC0]'
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <span className="w-3 h-3 rounded-full border border-black/10" style={{ background: p.bg }} />
                          <span className="w-3 h-3 rounded-full" style={{ background: p.accent }} />
                          <span className="w-3 h-3 rounded-full" style={{ background: p.ink }} />
                        </div>
                        <span className="block text-[11px] font-medium text-[#1E1C1A] truncate">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#3F3B36] mb-1.5">
                    <span>Focal Ring Position</span>
                    <span className="font-mono tabular-nums text-[#57524C]">{demoShapeX}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={85}
                    value={demoShapeX}
                    onChange={(e) => setDemoShapeX(Number(e.target.value))}
                    className="w-full accent-[#E85D4A]"
                  />
                </div>

                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="text-xs font-semibold text-[#3F3B36] flex items-center gap-2">
                    <Grid3X3 className="w-3.5 h-3.5 text-[#57524C]" />
                    Show Alignment Guides
                  </span>
                  <input
                    type="checkbox"
                    checked={demoShowGrid}
                    onChange={(e) => setDemoShowGrid(e.target.checked)}
                    className="w-4 h-4 accent-[#E85D4A]"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={session ? () => onNavigate('#/dashboard') : onQuickDemoLogin}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg transition-colors whitespace-nowrap"
              >
                {session ? 'Open Full Studio Editor' : 'Open Full Editor in Demo Mode'}
              </button>
            </div>

            {/* Live Artboard Viewport */}
            <div className="lg:col-span-8 canvas-dot-grid rounded-xl border border-[#E6DFD3] p-6 sm:p-10 flex flex-col items-center justify-center min-h-[380px]">
              <div
                className={`relative overflow-hidden rounded-xl shadow-lg border border-black/10 transition-all duration-200 ${
                  demoArtboard === 'poster' ? 'w-full max-w-[340px] aspect-[3/4]' : 'w-full max-w-[560px] aspect-[16/9]'
                }`}
                style={{ backgroundColor: activePalette.bg, color: activePalette.ink }}
              >
                {demoShowGrid && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #E85D4A 1px, transparent 1px), linear-gradient(to bottom, #E85D4A 1px, transparent 1px)',
                      backgroundSize: '48px 48px',
                    }}
                  />
                )}

                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full transition-transform duration-150"
                  style={{
                    left: `${demoShapeX}%`,
                    width: demoArtboard === 'poster' ? '180px' : '200px',
                    height: demoArtboard === 'poster' ? '180px' : '200px',
                    backgroundColor: activePalette.accent,
                    opacity: 0.9,
                  }}
                />

                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
                    <span>DESIGNSPHERE STUDIO</span>
                    <span className="tabular-nums">
                      {demoArtboard === 'poster' ? '1200 × 1600' : '1600 × 900'}
                    </span>
                  </div>

                  <div>
                    <h3
                      className="font-display font-bold leading-[1.04] tracking-tight"
                      style={{
                        fontSize: demoArtboard === 'poster' ? '2rem' : '2.25rem',
                        textWrap: 'balance',
                      }}
                    >
                      {demoHeadline || 'Untitled Layout'}
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm opacity-85 max-w-sm leading-relaxed">
                      {demoSubline}
                    </p>
                  </div>

                  <div
                    className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-lg text-xs font-mono font-medium"
                    style={{ backgroundColor: activePalette.card, color: activePalette.ink }}
                  >
                    <span>ARTBOARD 01</span>
                    <span>·</span>
                    <span>READY TO EXPORT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="capabilities" className="max-w-[1240px] mx-auto px-6 py-16 lg:py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">
            Core Architecture
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1C1A]">
            Everything a studio team needs on one quiet canvas
          </h2>
        </div>

        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-[#E85D4A]">01. Multi-Artboard Engine</span>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#1E1C1A]">
                Resizable artboards, smart guides & layer grouping
              </h3>
              <p className="mt-3 text-sm text-[#57524C] leading-relaxed max-w-lg">
                Manage social posts, print posters, and pitch slides inside a single project. Snap objects to canvas centers or sibling edges, group layers, lock elements, and adjust opacity, gradients, borders, and shadows in real time.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#E6DFD3] flex flex-wrap gap-6 text-xs text-[#3F3B36] font-mono">
              <span className="flex items-center gap-2"><Layers className="w-4 h-4 text-[#E85D4A]" /> Layer stack &amp; grouping</span>
              <span className="flex items-center gap-2"><Grid3X3 className="w-4 h-4 text-[#E85D4A]" /> 6px magnetic snapping</span>
            </div>
            {/* Studio Workspace Interface Preview */}
            <div className="mt-6 rounded-xl border border-[#E6DFD3] bg-[#EFEAE1] overflow-hidden">
              <div className="h-7 bg-[#1E1C1A] px-3 flex items-center justify-between text-[10px] font-mono text-[#D5CCC0]">
                <span>Autumn_Poster.designsphere</span>
                <span>1200 × 1600 · 65%</span>
              </div>
              <div className="grid grid-cols-12 h-36">
                <div className="col-span-3 bg-white border-r border-[#E6DFD3] p-2.5 space-y-1.5 text-[10px] font-mono text-[#57524C]">
                  <div className="font-semibold text-[#1E1C1A]">Layers</div>
                  <div className="px-1.5 py-1 rounded bg-[#FDF4F2] text-[#E85D4A] border border-[#E85D4A]/40 truncate">Headline</div>
                  <div className="px-1.5 py-1 rounded bg-[#FAF6F0] truncate">Coral Sun</div>
                  <div className="px-1.5 py-1 rounded bg-[#FAF6F0] truncate">Arch Mask</div>
                </div>
                <div className="col-span-6 p-3 flex items-center justify-center relative">
                  <div className="w-24 h-28 bg-[#FAF6F0] border border-[#E85D4A] shadow-sm p-2 flex flex-col justify-between">
                    <div className="w-7 h-7 rounded-full bg-[#E85D4A]" />
                    <div className="space-y-1">
                      <div className="h-1.5 w-14 bg-[#1E1C1A] rounded-full" />
                      <div className="h-1 w-10 bg-[#756F67] rounded-full" />
                    </div>
                  </div>
                </div>
                <div className="col-span-3 bg-white border-l border-[#E6DFD3] p-2.5 space-y-1.5 text-[10px] font-mono text-[#57524C]">
                  <div className="font-semibold text-[#1E1C1A]">Inspector</div>
                  <div className="flex justify-between"><span>X</span><span>150</span></div>
                  <div className="flex justify-between"><span>Y</span><span>150</span></div>
                  <div className="h-3 rounded bg-[#E85D4A]" />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 bg-[#1E1C1A] text-[#FAF6F0] rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-[#E85D4A]">02. Brand Kits & Harmonies</span>
              <h3 className="mt-2 font-display text-2xl font-bold">
                Consistent palettes from draft to export
              </h3>
              <p className="mt-3 text-sm text-[#D5CCC0] leading-relaxed">
                Build reusable brand kits with hex swatches and heading/body font pairings, generate complementary or analogous palettes with WCAG contrast checks, and apply colors in one click.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2">
              {['#E85D4A', '#FAF6F0', '#F3EDE2', '#57524C', '#D14836'].map((hex) => (
                <div
                  key={hex}
                  className="h-8 flex-1 rounded-md border border-white/15"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </div>

          <div className="md:col-span-5 bg-white border border-[#E6DFD3] rounded-2xl p-7">
            <span className="text-xs font-mono text-[#E85D4A]">03. Image Upload & Cropping</span>
            <h3 className="mt-2 font-display text-xl font-bold text-[#1E1C1A]">
              Interactive crop frames & studio filters
            </h3>
            <p className="mt-2.5 text-sm text-[#57524C] leading-relaxed">
              Upload local photography into your Asset Library, crop directly on the canvas with an adjustable crop box, and tune brightness, contrast, sepia, or grayscale filters without leaving the editor.
            </p>
          </div>

          <div className="md:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-7">
            <span className="text-xs font-mono text-[#E85D4A]">04. Snapshots & Open Portability</span>
            <h3 className="mt-2 font-display text-xl font-bold text-[#1E1C1A]">
              Version history plus PNG, SVG, and JSON exchange
            </h3>
            <p className="mt-2.5 text-sm text-[#57524C] leading-relaxed">
              Save named design snapshots before trying bold layout directions and restore any previous version with one click. Share projects via portable <span className="font-mono text-xs">.json</span> files or export crisp 1x/2x PNG and clean SVG deliverables.
            </p>
          </div>
        </div>
      </section>

      {/* Template Gallery Preview */}
      <section id="templates" className="border-t border-[#E6DFD3] bg-white py-16 lg:py-24">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">
                Curated Template Library
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1C1A]">
                Start with structured studio layouts
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl">
              {(['All', 'Editorial & Print', 'Social Media', 'Branding', 'Presentations'] as TemplateCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      templateFilter === cat
                        ? 'bg-[#1E1C1A] text-[#FAF6F0]'
                        : 'text-[#57524C] hover:text-[#1E1C1A]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="group border border-[#E6DFD3] rounded-2xl overflow-hidden bg-[#FAF6F0] flex flex-col justify-between transition-colors hover:border-[#D5CCC0]"
              >
                <div className="aspect-[4/3] bg-[#F3EDE2] relative overflow-hidden flex items-center justify-center">
                  {tpl.previewImageUrl ? (
                    <img
                      src={tpl.previewImageUrl}
                      alt={tpl.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full p-6 flex flex-col justify-between bg-[#1E1C1A] text-[#FAF6F0]">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#D5CCC0]">
                        <span>{tpl.category}</span>
                        <span className="tabular-nums">{tpl.width} × {tpl.height}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className="w-10 h-10 rounded-full shrink-0"
                          style={{ backgroundColor: tpl.accentColor === '#1E1C1A' ? '#E85D4A' : tpl.accentColor }}
                        />
                        <p className="font-display text-lg font-bold leading-snug">{tpl.title}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#57524C]">
                      <span>{tpl.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {tpl.width} × {tpl.height}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {tpl.artboards.length} {tpl.artboards.length === 1 ? 'artboard' : 'artboards'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1E1C1A]">
                      {tpl.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#57524C] leading-relaxed">{tpl.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUseTemplateFromLanding(tpl.id)}
                    className="w-full py-2 px-4 text-xs font-semibold text-[#1E1C1A] bg-white hover:bg-[#E85D4A] hover:text-white border border-[#D5CCC0] hover:border-[#E85D4A] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Informational Pricing Section */}
      <section id="pricing" className="max-w-[1240px] mx-auto px-6 py-16 lg:py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">
            Plans Overview · Informational Only
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1C1A]">
            Transparent creative plans for every studio size
          </h2>
          <p className="mt-3 text-sm text-[#57524C]">
            All editing, multi-artboard, brand kit, and export capabilities run locally in your browser at zero cost inside this application.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              name: 'Starter Solo',
              audience: 'For independent creators',
              price: '$0',
              cadence: 'Local workspace',
              specs: [
                'Unlimited local artboards & projects',
                'PNG, SVG & JSON file exports',
                'Color palette generator & contrast tools',
                'Browser IndexedDB persistence',
              ],
              featured: false,
            },
            {
              name: 'Studio Pro',
              audience: 'For brand designers & freelancers',
              price: '$18',
              cadence: 'per month (informational)',
              specs: [
                'Multiple custom Brand Kits & typography sets',
                'Version snapshots & instant rollback',
                'High-DPI 2x export & custom crop frames',
                'Full workspace backup & JSON restore',
              ],
              featured: true,
            },
            {
              name: 'Atelier Team',
              audience: 'For multi-disciplinary teams',
              price: '$42',
              cadence: 'per month (informational)',
              specs: [
                'Portable .json project handoff packages',
                'Shared template library conventions',
                'Dedicated client folder organization',
                'Priority design system guidelines',
              ],
              featured: false,
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 border flex flex-col justify-between ${
                plan.featured
                  ? 'bg-[#1E1C1A] text-[#FAF6F0] border-[#1E1C1A]'
                  : 'bg-white text-[#1E1C1A] border-[#E6DFD3]'
              }`}
            >
              <div>
                <p className={`text-xs font-mono ${plan.featured ? 'text-[#E85D4A]' : 'text-[#57524C]'}`}>
                  {plan.audience}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tabular-nums">{plan.price}</span>
                  <span className={`text-xs ${plan.featured ? 'text-[#D5CCC0]' : 'text-[#57524C]'}`}>
                    {plan.cadence}
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {plan.specs.map((spec) => (
                    <li
                      key={spec}
                      className={`pb-2.5 border-b last:border-b-0 ${
                        plan.featured ? 'border-white/10 text-[#FAF6F0]/90' : 'border-[#E6DFD3] text-[#3F3B36]'
                      }`}
                    >
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(session ? '#/dashboard' : '#/register')}
                className={`mt-7 w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  plan.featured
                    ? 'bg-[#E85D4A] hover:bg-[#D14836] text-white'
                    : 'bg-[#FAF6F0] hover:bg-[#F3EDE2] text-[#1E1C1A] border border-[#D5CCC0]'
                }`}
              >
                {session ? 'Open Workspace' : 'Start Free Locally'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials & Proof */}
      <section className="border-t border-[#E6DFD3] bg-[#F3EDE2]/60 py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-7 sm:p-9">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">
                Studio Testimonial
              </p>
              <blockquote className="mt-4 font-display text-xl sm:text-2xl font-semibold text-[#1E1C1A] leading-snug">
                “Moving our campaign print posters and social launch cards into DesignSphere cut our client revision cycle in half—every artboard stays aligned to our Brand Kit and exports cleanly to SVG.”
              </blockquote>
              <div className="mt-6 flex items-center gap-4">
                <img
                  src="/src/assets/images/avatar_creative_director_1797395704635.jpg"
                  alt="Elena Vance portrait"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-[#E6DFD3]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#1E1C1A]">Elena Vance</p>
                  <p className="text-xs text-[#57524C]">
                    Creative Director, Nord Atelier · 42% faster campaign handoff
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                <p className="font-display text-3xl font-bold text-[#1E1C1A] tabular-nums">3 Formats</p>
                <p className="mt-1 text-xs text-[#57524C]">PNG, SVG & JSON native export</p>
              </div>
              <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5">
                <p className="font-display text-3xl font-bold text-[#E85D4A] tabular-nums">100%</p>
                <p className="mt-1 text-xs text-[#57524C]">Browser-local privacy & storage</p>
              </div>
              <div className="col-span-2 bg-[#1E1C1A] text-[#FAF6F0] rounded-2xl p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold">Ready to open your canvas?</p>
                  <p className="text-xs text-[#D5CCC0] mt-0.5">Instant access with local demo account or sign up.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(session ? '#/dashboard' : '#/register')}
                  className="px-4 py-2 text-xs font-semibold bg-[#E85D4A] hover:bg-[#D14836] text-white rounded-lg whitespace-nowrap shrink-0"
                >
                  {session ? 'Go to Dashboard' : 'Get Started'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-[900px] mx-auto px-6 py-16 lg:py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#E85D4A]">Questions</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#1E1C1A]">
            Frequently asked questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-white border border-[#E6DFD3] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#1E1C1A] hover:bg-[#FAF6F0]/60 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#57524C] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#57524C] leading-relaxed border-t border-[#E6DFD3]/60 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6DFD3] bg-[#FAF6F0] py-10">
        <div className="max-w-[1240px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57524C]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-bold text-[#1E1C1A]">DesignSphere</span>
            <span aria-hidden="true">·</span>
            <span>Creative Design Workspace</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-[#1E1C1A]">Capabilities</a>
            <a href="#templates" className="hover:text-[#1E1C1A]">Templates</a>
            <a href="#pricing" className="hover:text-[#1E1C1A]">Pricing</a>
            <button
              type="button"
              onClick={() => onNavigate('#/login')}
              className="hover:text-[#1E1C1A]"
            >
              Sign In
            </button>
          </div>
          <p className="flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#E85D4A]" />
            Local-first studio · No external tracking
          </p>
        </div>
      </footer>
    </div>
  );
}
