import React, { useRef, useState } from 'react';
import { ImagePlus, Search, Trash2 } from 'lucide-react';
import { BUILTIN_ASSETS } from '../../data/templates';
import { formatBytes } from '../../services/storage';
import type { AssetItem } from '../../types/design';
import { useToast } from '../common/Toast';

interface AssetLibraryViewProps {
  ownerId: string;
  userAssets: AssetItem[];
  onUploadAsset: (asset: AssetItem) => Promise<void>;
  onDeleteAsset: (id: string) => Promise<void>;
  onCreateDesignFromAsset: (asset: AssetItem) => Promise<void>;
}

export function AssetLibraryView({
  ownerId,
  userAssets,
  onUploadAsset,
  onDeleteAsset,
  onCreateDesignFromAsset,
}: AssetLibraryViewProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);

  const allAssets = [...userAssets, ...BUILTIN_ASSETS].filter((a) =>
    a.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          showToast(`Skipped "${file.name}" — only image files are supported.`, 'error');
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });

        const dims = await new Promise<{ width: number; height: number }>((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ width: img.naturalWidth || 800, height: img.naturalHeight || 600 });
          img.onerror = () => resolve({ width: 800, height: 600 });
          img.src = dataUrl;
        });

        const asset: AssetItem = {
          id: `ast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          ownerId,
          name: file.name.replace(/\.[^.]+$/, ''),
          dataUrl,
          width: dims.width,
          height: dims.height,
          sizeBytes: file.size,
          createdAt: Date.now(),
        };
        await onUploadAsset(asset);
      }
      showToast('Image uploaded to your local Asset Library', 'success');
    } catch {
      showToast('Could not upload selected image.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">Asset Library</h2>
          <p className="text-sm text-[#57524C] mt-0.5">
            Upload local photography, marks, or PNGs to reuse across your projects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#756F67] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter assets..."
              className="pl-9 pr-3 py-2 text-sm bg-white border border-[#E6DFD3] rounded-lg w-48 sm:w-56"
            />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
        </div>
      </div>

      {allAssets.length === 0 ? (
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#1E1C1A]">No assets match your search</p>
          <p className="text-sm text-[#57524C] mt-1">Clear your filter or upload a new image from disk.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {allAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-white border border-[#E6DFD3] rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[4/3] bg-[#F3EDE2] overflow-hidden">
                <img
                  src={asset.dataUrl}
                  alt={asset.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1E1C1A] truncate">{asset.name}</h3>
                    {!asset.isBuiltIn && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteAsset(asset.id);
                          showToast('Asset deleted', 'info');
                        }}
                        aria-label={`Delete ${asset.name}`}
                        className="text-[#756F67] hover:text-[#B33828] p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-[#57524C] mt-0.5 tabular-nums">
                    {asset.width} × {asset.height} · {formatBytes(asset.sizeBytes)} ·{' '}
                    {asset.isBuiltIn ? 'Studio Library' : 'Uploaded'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onCreateDesignFromAsset(asset)}
                  className="w-full py-2 px-3 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] hover:bg-[#1E1C1A] hover:text-[#FAF6F0] border border-[#D5CCC0] rounded-lg transition-colors whitespace-nowrap"
                >
                  Create Design with Asset
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
