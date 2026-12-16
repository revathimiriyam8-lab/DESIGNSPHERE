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
