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
