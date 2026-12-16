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
          <button
            type="button"
            onClick={createNewKit}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] rounded-lg"
          >
            Create First Brand Kit
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            {brandKits.map((kit) => {
              const isSelected = activeKit?.id === kit.id;
              return (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => setSelectedId(kit.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-white border-[#E85D4A]'
                      : 'bg-[#FAF6F0] border-[#E6DFD3] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1E1C1A] truncate">{kit.name}</span>
                    <span className="text-xs font-mono text-[#756F67] tabular-nums">
                      {kit.colors.length} colors
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {kit.colors.slice(0, 6).map((c) => (
                      <span
                        key={c.id}
                        className="w-5 h-5 rounded-md border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {activeKit && (
            <div className="lg:col-span-8 bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6DFD3]">
                <div className="flex-1">
                  <label htmlFor="bk-name" className="block text-xs font-semibold text-[#57524C] mb-1">
                    Brand Kit Name
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    value={activeKit.name}
                    onChange={(e) => updateActive({ name: e.target.value })}
                    className="w-full px-3 py-2 text-base font-display font-bold bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                  />
                </div>
                {brandKits.length > 1 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteKit(activeKit.id);
                      showToast('Brand kit removed', 'info');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B33828] bg-[#FCE9E6] hover:bg-[#FCE9E6]/80 rounded-lg self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Kit
                  </button>
                )}
              </div>

              {/* Color Swatches */}
              <div>
                <h3 className="text-sm font-semibold text-[#1E1C1A] mb-3">Brand Swatches</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {activeKit.colors.map((c) => (
                    <div
                      key={c.id}
                      className="border border-[#E6DFD3] rounded-xl p-2.5 bg-[#FAF6F0] flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <input
                          type="color"
                          value={c.hex}
                          onChange={(e) => updateColor(c.id, e.target.value)}
                          aria-label={`Pick color for ${c.name}`}
                          className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <button
                          type="button"
                          onClick={() => removeColor(c.id)}
                          aria-label={`Remove ${c.name}`}
                          className="text-[#756F67] hover:text-[#B33828] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1E1C1A] truncate">{c.name}</p>
                        <p className="text-[11px] font-mono text-[#57524C]">{c.hex}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={addColor} className="mt-4 flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#57524C] mb-1">
                      Color
                    </label>
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="w-10 h-9 rounded border border-[#D5CCC0] bg-white cursor-pointer"
                    />
                  </div>
                  <div className="flex-1 min-w-[160px]">
                    <label htmlFor="bk-new-color-name" className="block text-[11px] font-semibold text-[#57524C] mb-1">
                      Swatch Label
                    </label>
                    <input
                      id="bk-new-color-name"
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="e.g., Warm Coral"
                      className="w-full px-3 py-2 text-xs bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg whitespace-nowrap"
                  >
                    Add Swatch
                  </button>
                </form>
              </div>

              {/* Typography Pairing */}
              <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#E6DFD3]">
                <div>
                  <label htmlFor="bk-heading-font" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                    Heading Typeface
                  </label>
                  <select
                    id="bk-heading-font"
                    value={activeKit.headingFont}
                    onChange={(e) => updateActive({ headingFont: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  >
                    {STUDIO_FONTS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <p
                    className="mt-2.5 text-lg font-bold text-[#1E1C1A]"
                    style={{ fontFamily: activeKit.headingFont }}
                  >
                    Aa Bb Cc — Editorial Headline
                  </p>
                </div>

                <div>
                  <label htmlFor="bk-body-font" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                    Body Typeface
                  </label>
                  <select
                    id="bk-body-font"
                    value={activeKit.bodyFont}
                    onChange={(e) => updateActive({ bodyFont: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                  >
                    {STUDIO_FONTS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <p
                    className="mt-2.5 text-sm text-[#57524C]"
                    style={{ fontFamily: activeKit.bodyFont }}
                  >
                    Clean paragraph legibility across print and digital layouts.
                  </p>
                </div>
              </div>

              {/* Brand Guidelines Notes */}
              <div className="pt-4 border-t border-[#E6DFD3]">
                <label htmlFor="bk-notes" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                  Usage Notes
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  value={activeKit.notes}
                  onChange={(e) => updateActive({ notes: e.target.value })}
                  placeholder="Spacing rules, contrast notes, or client voice guidelines..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
