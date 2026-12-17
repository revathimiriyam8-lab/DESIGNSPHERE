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
          <p className="text-sm text-[#57524C] mt-1">Try another category or clear your search filter.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D5CCC0] transition-colors"
            >
              <div className="aspect-[4/3] bg-[#F3EDE2] overflow-hidden relative">
                {tpl.previewImageUrl ? (
                  <img
                    src={tpl.previewImageUrl}
                    alt={tpl.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-6 flex flex-col justify-between bg-[#1E1C1A] text-[#FAF6F0]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#D5CCC0]">
                      <span>{tpl.category}</span>
                      <span className="tabular-nums">{tpl.width} × {tpl.height}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full shrink-0"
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
                    <span className="font-mono tabular-nums">{tpl.width} × {tpl.height}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {tpl.artboards.length} {tpl.artboards.length === 1 ? 'artboard' : 'artboards'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#1E1C1A]">{tpl.title}</h3>
                  <p className="mt-1 text-xs text-[#57524C] leading-relaxed">{tpl.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="w-full py-2 px-4 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
