import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { TEMPLATE_LIBRARY } from '../../data/templates';
import type { TemplateCategory, TemplateDefinition } from '../../types/design';

interface TemplatesViewProps {
  onUseTemplate: (tpl: TemplateDefinition) => void;
}

const CATEGORIES: TemplateCategory[] = [
  'All',
  'Social Media',
  'Editorial & Print',
  'Branding',
  'Presentations',
];

export function TemplatesView({ onUseTemplate }: TemplatesViewProps) {
  const [category, setCategory] = useState<TemplateCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = TEMPLATE_LIBRARY.filter((tpl) => {
    const matchCat = category === 'All' || tpl.category === category;
    const q = query.trim().toLowerCase();
    const matchSearch =
      !q ||
      tpl.title.toLowerCase().includes(q) ||
      tpl.description.toLowerCase().includes(q) ||
      tpl.category.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">Template Marketplace</h2>
          <p className="text-sm text-[#57524C] mt-0.5">
            Locally stored multi-artboard layouts ready to customize inside the canvas editor.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#756F67] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E6DFD3] rounded-lg text-[#1E1C1A]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EDE2] border border-[#E6DFD3] rounded-xl w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#1E1C1A] text-[#FAF6F0]'
                : 'text-[#57524C] hover:text-[#1E1C1A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#1E1C1A]">No matching templates</p>
