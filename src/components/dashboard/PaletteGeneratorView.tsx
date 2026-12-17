import React, { useMemo, useState } from 'react';
import { Copy, Lock, RefreshCw, Save, Unlock } from 'lucide-react';
import type { BrandKit } from '../../types/design';
import { useToast } from '../common/Toast';

type HarmonyMode =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'split-complementary'
  | 'monochromatic';

interface PaletteSwatch {
  hex: string;
  locked: boolean;
}

interface PaletteGeneratorViewProps {
  ownerId: string;
  onSaveAsBrandKit: (kit: BrandKit) => Promise<void>;
}

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  const normH = ((h % 360) + 360) % 360;
  const normS = Math.max(5, Math.min(95, s)) / 100;
  const normL = Math.max(8, Math.min(95, l)) / 100;
  const k = (n: number) => (n + normH / 30) % 12;
  const a = normS * Math.min(normL, 1 - normL);
  const f = (n: number) => normL - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const nums = [0, 2, 4].map((idx) => {
    const v = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * nums[0] + 0.7152 * nums[1] + 0.0722 * nums[2];
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function generateHarmony(baseHex: string, mode: HarmonyMode): string[] {
  const [h, s, l] = hexToHsl(baseHex);
  switch (mode) {
    case 'complementary':
      return [
        baseHex.toUpperCase(),
        hslToHex(h, Math.max(15, s - 25), Math.min(93, l + 32)),
        hslToHex(h + 180, s, l),
        hslToHex(h + 180, Math.max(18, s - 20), Math.max(14, l - 30)),
        hslToHex(h, 12, 14),
      ];
    case 'triadic':
      return [
        baseHex.toUpperCase(),
        hslToHex(h + 120, s, l),
        hslToHex(h + 240, s, l),
        hslToHex(h, 18, 94),
        hslToHex(h + 240, 18, 16),
      ];
    case 'split-complementary':
      return [
        baseHex.toUpperCase(),
        hslToHex(h + 150, s, l),
        hslToHex(h + 210, s, l),
        hslToHex(h, 20, 93),
        hslToHex(h, 14, 15),
      ];
    case 'monochromatic':
      return [
        hslToHex(h, s, Math.max(14, l - 28)),
        hslToHex(h, s, Math.max(22, l - 12)),
        baseHex.toUpperCase(),
        hslToHex(h, Math.max(18, s - 12), Math.min(82, l + 18)),
        hslToHex(h, Math.max(12, s - 22), 94),
      ];
    case 'analogous':
    default:
      return [
        hslToHex(h - 30, s, l),
        baseHex.toUpperCase(),
        hslToHex(h + 30, s, l),
        hslToHex(h + 15, 22, 93),
        hslToHex(h - 15, 16, 14),
      ];
  }
}

export function PaletteGeneratorView({
  ownerId,
  onSaveAsBrandKit,
}: PaletteGeneratorViewProps) {
  const { showToast } = useToast();
  const [baseColor, setBaseColor] = useState('#E85D4A');
  const [mode, setMode] = useState<HarmonyMode>('analogous');
  const [swatches, setSwatches] = useState<PaletteSwatch[]>(() =>
    generateHarmony('#E85D4A', 'analogous').map((hex) => ({ hex, locked: false }))
  );
  const [kitName, setKitName] = useState('Generated Studio Palette');
  const [fgIdx, setFgIdx] = useState(4);
  const [bgIdx, setBgIdx] = useState(3);

  const applyHarmony = (hex: string, nextMode: HarmonyMode) => {
    const generated = generateHarmony(hex, nextMode);
    setSwatches((prev) =>
      generated.map((nextHex, i) => (prev[i]?.locked ? prev[i] : { hex: nextHex, locked: false }))
    );
  };

  const randomize = () => {
    const randomHue = Math.floor(Math.random() * 360);
    const randomHex = hslToHex(randomHue, 68, 56);
    setBaseColor(randomHex);
    applyHarmony(randomHex, mode);
  };

  const toggleLock = (idx: number) => {
    setSwatches((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, locked: !s.locked } : s))
    );
  };

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      showToast(`Copied ${hex}`, 'success');
    } catch {
      showToast(hex, 'info');
    }
  };

  const saveKit = async () => {
    const kit: BrandKit = {
      id: `bk-${Date.now().toString(36)}`,
      ownerId,
      name: kitName.trim() || 'Generated Palette',
      colors: swatches.map((s, idx) => ({
        id: `c-${idx}`,
        name: `Swatch ${idx + 1}`,
        hex: s.hex,
      })),
      headingFont: 'Bricolage Grotesque',
      bodyFont: 'Plus Jakarta Sans',
      notes: `Generated using ${mode} harmony from ${baseColor.toUpperCase()}.`,
      updatedAt: Date.now(),
    };
    await onSaveAsBrandKit(kit);
    showToast(`Saved "${kit.name}" to Brand Kits`, 'success');
  };

  const ratio = useMemo(() => {
    const fg = swatches[fgIdx]?.hex || '#1E1C1A';
    const bg = swatches[bgIdx]?.hex || '#FAF6F0';
    return contrastRatio(fg, bg);
  }, [swatches, fgIdx, bgIdx]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">Color Palette Generator</h2>
          <p className="text-sm text-[#57524C] mt-0.5">
            Build harmonious studio palettes, verify WCAG contrast, and save straight to your Brand Kits.
          </p>
        </div>

        <button
          type="button"
          onClick={randomize}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Generate Harmony
        </button>
      </div>

      <div className="bg-white border border-[#E6DFD3] rounded-2xl p-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-3">
          <label htmlFor="pg-base" className="text-xs font-semibold text-[#3F3B36]">
            Seed Color
          </label>
          <input
            id="pg-base"
            type="color"
            value={baseColor}
            onChange={(e) => {
              setBaseColor(e.target.value);
              applyHarmony(e.target.value, mode);
            }}
            className="w-10 h-9 rounded border border-[#D5CCC0] cursor-pointer"
          />
          <span className="font-mono text-xs text-[#57524C] uppercase">{baseColor}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl">
          {(
            [
              ['analogous', 'Analogous'],
              ['complementary', 'Complementary'],
              ['triadic', 'Triadic'],
              ['split-complementary', 'Split'],
              ['monochromatic', 'Mono'],
            ] as Array<[HarmonyMode, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setMode(value);
                applyHarmony(baseColor, value);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                mode === value ? 'bg-[#1E1C1A] text-[#FAF6F0]' : 'text-[#57524C] hover:text-[#1E1C1A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {swatches.map((swatch, idx) => {
          const isLight = relativeLuminance(swatch.hex) > 0.45;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-[#E6DFD3] overflow-hidden flex flex-col justify-between min-h-[210px] p-4 transition-colors"
              style={{
                backgroundColor: swatch.hex,
                color: isLight ? '#1E1C1A' : '#FAF6F0',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono opacity-75">0{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => toggleLock(idx)}
                  aria-label={swatch.locked ? 'Unlock swatch' : 'Lock swatch'}
                  className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition-colors"
                >
                  {swatch.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-base font-semibold tracking-tight">{swatch.hex}</p>
                  <p className="text-[11px] opacity-75">{swatch.locked ? 'Locked' : 'Unlocked'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyHex(swatch.hex)}
                  aria-label={`Copy ${swatch.hex}`}
                  className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#1E1C1A]">
              WCAG Contrast Preview
            </h3>
            <span className="font-mono text-sm font-semibold text-[#1E1C1A] tabular-nums">
              {ratio.toFixed(2)} : 1 · {ratio >= 4.5 ? 'AA Pass' : ratio >= 3 ? 'AA Large' : 'Low Contrast'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#57524C] mb-1">Text Swatch</label>
              <select
                value={fgIdx}
                onChange={(e) => setFgIdx(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
              >
                {swatches.map((s, i) => (
                  <option key={i} value={i}>
                    0{i + 1} · {s.hex}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#57524C] mb-1">Background Swatch</label>
              <select
                value={bgIdx}
                onChange={(e) => setBgIdx(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
              >
                {swatches.map((s, i) => (
                  <option key={i} value={i}>
                    0{i + 1} · {s.hex}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="p-5 rounded-xl border border-black/10"
            style={{
              backgroundColor: swatches[bgIdx]?.hex,
              color: swatches[fgIdx]?.hex,
            }}
          >
            <p className="font-display text-xl font-bold">Studio Typography Specimen</p>
            <p className="mt-1 text-sm opacity-90">
              Legible contrast ensures campaign cards and editorial headers stay readable at every size.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6DFD3] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#1E1C1A]">Save to Brand Kit</h3>
            <p className="text-xs text-[#57524C] mt-1">
              Store these 5 swatches so they appear in the editor’s Brand sidebar.
            </p>
            <div className="mt-4">
              <label htmlFor="pg-kit-name" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                Brand Kit Title
              </label>
              <input
                id="pg-kit-name"
                type="text"
                value={kitName}
                onChange={(e) => setKitName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={saveKit}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Palette as Brand Kit
          </button>
        </div>
      </div>
    </div>
  );
}
