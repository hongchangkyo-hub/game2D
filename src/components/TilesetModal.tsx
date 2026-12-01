/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Download, Grid, Map, Sparkles, Box, Compass, Info } from 'lucide-react';

interface TilesetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TileCategory = 'all' | 'floors' | 'walls' | 'elevation' | 'water' | 'props';

export const TilesetModal: React.FC<TilesetModalProps> = ({ isOpen, onClose }) => {
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<TileCategory>('all');
  const [isMonolithActive, setIsMonolithActive] = useState<boolean>(true);

  if (!isOpen) return null;

  const tilesetUrl = `${import.meta.env.BASE_URL}src/assets/images/ancient_ruin_tileset_1794212361354.jpg`;

  const categories: Array<{ id: TileCategory; label: string; count: string }> = [
    { id: 'all', label: 'All Tiles', count: 'Full Set' },
    { id: 'floors', label: 'Ground & Floors', count: '16x16' },
    { id: 'walls', label: 'Walls & Celestial Maps', count: 'Stone & Relief' },
    { id: 'elevation', label: 'Stairs & Elevation', count: 'Multi-level' },
    { id: 'water', label: 'Water & Basins', count: 'Transitions' },
    { id: 'props', label: 'Props (Pillars, Golem, Monolith)', count: 'Objects' },
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Map size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 font-cinzel">
                  Ancient Ruin Observation Complex — 16-Bit Tileset
                </h2>
                <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded">
                  16x16 Grid
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Geometric ancient stone, celestial star map reliefs, multi-level stairs, water basins, and interactive monoliths.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={tilesetUrl}
              download="ancient_ruin_observation_tileset_16x16.jpg"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors shadow-sm"
              title="Download full resolution tileset"
            >
              <Download size={14} />
              <span>Download Tileset</span>
            </a>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Category Filter & Controls Toolbar */}
        <div className="px-6 py-2.5 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeCategory === c.id
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors border ${
                showGrid
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <Grid size={13} />
              <span>{showGrid ? 'Hide 16px Grid' : 'Show 16px Grid'}</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Main Tileset Display Container */}
          <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-[#53433e] flex items-center justify-center p-3 shadow-inner">
            <img
              src={tilesetUrl}
              alt="Ancient Ruin Observation Complex 16x16 Tileset"
              className="w-full h-auto object-contain rounded-lg block image-rendering-pixelated"
            />

            {/* 16x16 Pixel Grid Overlay */}
            {showGrid && (
              <div
                className="absolute inset-3 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, rgba(0, 0, 0, 0.22) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(0, 0, 0, 0.22) 1px, transparent 1px)
                  `,
                  backgroundSize: '16px 16px',
                }}
              />
            )}
          </div>

          {/* Detailed Tile Inventory & Specs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Box 1: Ground & Relief Walls */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2 text-cyan-400 font-semibold text-xs">
                <Compass size={14} />
                <span>Celestial Maps & Stone Floors</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Includes geometric diamond-inlaid floor flagstones, cracked stone variants, dormant embedded rune channels, and walls with engraved celestial orbital charts and zodiac reliefs.
              </p>
            </div>

            {/* Box 2: Stairs, Ledges & Water */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2 text-amber-400 font-semibold text-xs">
                <Box size={14} />
                <span>Elevation & Water Basins</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                2D stone stairways for vertical elevation transitions, multi-level observation decks, curved stone edging, and calm subterranean water canals.
              </p>
            </div>

            {/* Box 3: Decorative Props & Interactive Monolith */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                  <Sparkles size={14} />
                  <span>Monolith & Golem Props</span>
                </div>
                <button
                  onClick={() => setIsMonolithActive(!isMonolithActive)}
                  className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono"
                >
                  {isMonolithActive ? 'State: Glowing' : 'State: Dormant'}
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Broken ivy-wrapped stone columns, a miniature dormant guardian golem, and the central ancient monolith rendered in both dormant carved stone and active glowing cyan states.
              </p>
            </div>
          </div>

          {/* Palette Reference */}
          <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/40 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <Info size={14} className="text-slate-500" />
              Limited 16-Bit Observation Complex Palette:
            </span>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#8c7b6d] inline-block border border-slate-700" />
                Stone `#8C7B6D`
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#3d5a6b] inline-block border border-slate-700" />
                Celestial Teal `#3D5A6B`
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#4a6b42] inline-block border border-slate-700" />
                Moss `#4A6B42`
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#38bdf8] inline-block border border-slate-700 shadow-[0_0_6px_rgba(56,189,248,0.5)]" />
                Active Cyan `#38BDF8`
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <div>
            Theme: <span className="text-slate-200 font-semibold">Ancient Ruin Observation Complex</span> · Standard 16x16 Pixel Grid
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Viewer [T]
          </button>
        </div>
      </div>
    </div>
  );
};
