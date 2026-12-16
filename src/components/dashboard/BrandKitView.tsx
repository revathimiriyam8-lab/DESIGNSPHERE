import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { STUDIO_FONTS } from '../../data/templates';
import type { BrandColor, BrandKit } from '../../types/design';
import { useToast } from '../common/Toast';

interface BrandKitViewProps {
  brandKits: BrandKit[];
  onSaveKit: (kit: BrandKit) => Promise<void>;
  onDeleteKit: (id: string) => Promise<void>;
  ownerId: string;
}

export function BrandKitView({
  brandKits,
  onSaveKit,
  onDeleteKit,
  ownerId,
}: BrandKitViewProps) {
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string>(brandKits[0]?.id || '');
  const activeKit = brandKits.find((k) => k.id === selectedId) || brandKits[0] || null;

  const [newColorHex, setNewColorHex] = useState('#E85D4A');
  const [newColorName, setNewColorName] = useState('');

  const createNewKit = async () => {
    const kit: BrandKit = {
      id: `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ownerId,
      name: `Brand Kit ${brandKits.length + 1}`,
      colors: [
        { id: 'c1', name: 'Primary', hex: '#E85D4A' },
        { id: 'c2', name: 'Surface', hex: '#FAF6F0' },
        { id: 'c3', name: 'Ink', hex: '#1E1C1A' },
      ],
      headingFont: 'Bricolage Grotesque',
      bodyFont: 'Plus Jakarta Sans',
      notes: '',
      updatedAt: Date.now(),
    };
    await onSaveKit(kit);
    setSelectedId(kit.id);
    showToast('New Brand Kit created', 'success');
  };

  const updateActive = async (partial: Partial<BrandKit>) => {
    if (!activeKit) return;
    await onSaveKit({
      ...activeKit,
      ...partial,
      updatedAt: Date.now(),
    });
  };

  const addColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeKit) return;
    const label = newColorName.trim() || newColorHex.toUpperCase();
    const color: BrandColor = {
      id: `clr-${Date.now().toString(36)}`,
      name: label,
      hex: newColorHex.toUpperCase(),
    };
    await updateActive({ colors: [...activeKit.colors, color] });
    setNewColorName('');
    showToast(`Added ${label} swatch`, 'success');
  };

  const removeColor = async (colorId: string) => {
    if (!activeKit) return;
    await updateActive({ colors: activeKit.colors.filter((c) => c.id !== colorId) });
  };

  const updateColor = async (colorId: string, hex: string) => {
    if (!activeKit) return;
    await updateActive({
      colors: activeKit.colors.map((c) => (c.id === colorId ? { ...c, hex: hex.toUpperCase() } : c)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">Brand Kit Manager</h2>
          <p className="text-sm text-[#57524C] mt-0.5">
            Define reusable brand palettes and typography pairings available directly inside the editor.
          </p>
        </div>
        <button
          type="button"
          onClick={createNewKit}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Brand Kit
        </button>
      </div>

      {brandKits.length === 0 ? (
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#1E1C1A]">No brand kits yet</p>
          <p className="text-sm text-[#57524C] mt-1">
            Create your first brand kit to keep colors and fonts synced across your designs.
          </p>
