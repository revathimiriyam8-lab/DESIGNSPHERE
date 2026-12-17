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
