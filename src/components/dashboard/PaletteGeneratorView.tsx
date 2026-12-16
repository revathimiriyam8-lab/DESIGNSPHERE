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
