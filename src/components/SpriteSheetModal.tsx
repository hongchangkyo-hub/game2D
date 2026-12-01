/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Download, Play, Pause, Grid, Layers, Sparkles } from 'lucide-react';

interface SpriteSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AnimName = 'idle' | 'run' | 'interact' | 'dash' | 'hurt';
type Facing = 'down' | 'up' | 'left' | 'right';

export const SpriteSheetModal: React.FC<SpriteSheetModalProps> = ({ isOpen, onClose }) => {
  const [selectedAnim, setSelectedAnim] = useState<AnimName>('run');
  const [facing, setFacing] = useState<Facing>('right');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(10);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animation frame counts
  const animConfig: Record<AnimName, { label: string; frames: number; desc: string }> = {
    idle: { label: 'Idle', frames: 4, desc: 'Breathing slightly and looking around (32x32)' },
    run: { label: 'Run', frames: 8, desc: '8-frame smooth cycle with bouncing backpack' },
    interact: { label: 'Interact / Pickup', frames: 4, desc: 'Reaching out hand with glowing Explorer Lens' },
    dash: { label: 'Dash / Roll', frames: 8, desc: 'Tactical roll and blur speedlines' },
    hurt: { label: 'Hurt & Death', frames: 6, desc: 'Damage flinch (2 frames) & falling over (4 frames)' },
  };

  // Live animation loop for Kael preview
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const interval = 1000 / fps;
    const maxFrames = animConfig[selectedAnim].frames;
    const timer = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % maxFrames);
    }, interval);

    return () => clearInterval(timer);
  }, [isOpen, isPlaying, fps, selectedAnim]);

  // Render preview frame on canvas
  useEffect(() => {
    if (!isOpen || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Magnification scale (4x pixel scaling)
    const scale = 3.5;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);

    const f = currentFrame;

    // Draw Kael procedurally according to the selected animation frame
    const hairColor = '#b88a4c';
    const hairShadow = '#855d2b';
    const skinColor = '#fed7aa';
    const jacketColor = '#78350f';
    const jacketHighlight = '#a16207';
    const tunicColor = '#0284c7';
    const backpackColor = '#451a03';
    const backpackHighlight = '#5c2306';
    const bootsColor = '#29180b';
    const pantsColor = '#1e293b';

    let px = -12;
    let py = -16;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 13, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (selectedAnim === 'dash') {
      // Dash / Roll tactical ball
      const rollAngle = (f / 8) * Math.PI * 2;
      ctx.rotate(facing === 'left' ? -rollAngle : rollAngle);

      ctx.fillStyle = jacketColor;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hairColor;
      ctx.fillRect(-6, -8, 8, 8);

      ctx.fillStyle = backpackColor;
      ctx.fillRect(2, -4, 6, 8);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-2, -2, 4, 4);

      // Speed lines
      ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.fillRect(-16, -2, 10, 2);
      ctx.fillRect(-20, 2, 8, 2);
    } else if (selectedAnim === 'hurt') {
      // Flinch or Falling
      if (f < 2) {
        // Damage flinch
        py += (f % 2) * -2;
        // Legs
        ctx.fillStyle = bootsColor;
        ctx.fillRect(px + 6, py + 22, 5, 6);
        ctx.fillRect(px + 13, py + 22, 5, 6);
        ctx.fillStyle = pantsColor;
        ctx.fillRect(px + 6, py + 18, 12, 5);

        // Body
        ctx.fillStyle = tunicColor;
        ctx.fillRect(px + 7, py + 12, 10, 8);
        ctx.fillStyle = jacketColor;
        ctx.fillRect(px + 4, py + 12, 16, 8);

        // Face & shut eyes
        ctx.fillStyle = skinColor;
        ctx.fillRect(px + 7, py + 4, 10, 7);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 8, py + 6, 3, 1);
        ctx.fillRect(px + 13, py + 6, 3, 1);

        // Hair
        ctx.fillStyle = hairColor;
        ctx.fillRect(px + 6, py + 1, 12, 6);

        // Hit spark
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px + 12, py + 2, 3, 3);
      } else {
        // Collapse / Falling down
        const collapseY = py + (f - 2) * 4;
        ctx.fillStyle = bootsColor;
        ctx.fillRect(px + 2, collapseY + 16, 7, 5);
        ctx.fillStyle = pantsColor;
        ctx.fillRect(px + 8, collapseY + 15, 8, 6);
        ctx.fillStyle = jacketColor;
        ctx.fillRect(px + 12, collapseY + 13, 10, 8);
        ctx.fillStyle = skinColor;
        ctx.fillRect(px + 18, collapseY + 14, 6, 6);
        ctx.fillStyle = hairColor;
        ctx.fillRect(px + 17, collapseY + 11, 7, 5);
      }
    } else {
      // Idle, Run, or Interact
      let footOffset = 0;
      let bob = 0;
      if (selectedAnim === 'run') {
        footOffset = Math.sin((f / 8) * Math.PI * 2) * 5;
        bob = Math.abs(Math.sin((f / 8) * Math.PI * 2)) * 2;
      } else if (selectedAnim === 'idle') {
        bob = (f === 1 || f === 2) ? 1 : 0;
      }
      py -= bob;

      // 1. Backpack
      if (facing === 'up') {
        ctx.fillStyle = backpackColor;
        ctx.fillRect(px + 5, py + 12, 14, 12 + (selectedAnim === 'run' ? (f % 2) : 0));
        ctx.fillStyle = backpackHighlight;
        ctx.fillRect(px + 7, py + 10, 10, 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(px + 11, py + 14, 2, 3);
      } else if (facing === 'left') {
        ctx.fillStyle = backpackColor;
        ctx.fillRect(px + 15, py + 12, 6, 11);
        ctx.fillStyle = backpackHighlight;
        ctx.fillRect(px + 16, py + 11, 4, 3);
      } else if (facing === 'right') {
        ctx.fillStyle = backpackColor;
        ctx.fillRect(px + 3, py + 12, 6, 11);
        ctx.fillStyle = backpackHighlight;
        ctx.fillRect(px + 4, py + 11, 4, 3);
      }

      // 2. Boots
      ctx.fillStyle = bootsColor;
      if (facing === 'left' || facing === 'right') {
        ctx.fillRect(px + 6 + footOffset, py + 22, 5, 6);
        ctx.fillRect(px + 13 - footOffset, py + 22, 5, 6);
      } else {
        ctx.fillRect(px + 5, py + 22 + (facing === 'down' ? footOffset : -footOffset), 5, 6);
        ctx.fillRect(px + 14, py + 22 + (facing === 'down' ? -footOffset : footOffset), 5, 6);
      }

      // Pants
      ctx.fillStyle = pantsColor;
      ctx.fillRect(px + 6, py + 18, 12, 5);

      // 3. Tunic & Jacket
      ctx.fillStyle = tunicColor;
      ctx.fillRect(px + 7, py + 12, 10, 8);

      ctx.fillStyle = jacketColor;
      if (facing === 'down') {
        ctx.fillRect(px + 4, py + 12, 4, 8);
        ctx.fillRect(px + 16, py + 12, 4, 8);
        ctx.fillStyle = jacketHighlight;
        ctx.fillRect(px + 4, py + 11, 3, 2);
        ctx.fillRect(px + 17, py + 11, 3, 2);
      } else if (facing === 'up') {
        ctx.fillRect(px + 4, py + 11, 16, 10);
      } else if (facing === 'left') {
        ctx.fillRect(px + 6, py + 11, 12, 9);
        ctx.fillRect(px + 4, py + 14, 4, 6);
      } else {
        ctx.fillRect(px + 6, py + 11, 12, 9);
        ctx.fillRect(px + 16, py + 14, 4, 6);
      }

      // Interaction reach out arm
      if (selectedAnim === 'interact') {
        const reach = Math.min(f, 3) * 2;
        ctx.fillStyle = jacketColor;
        if (facing === 'right') {
          ctx.fillRect(px + 16 + reach, py + 14, 6, 4);
        } else if (facing === 'left') {
          ctx.fillRect(px + 2 - reach, py + 14, 6, 4);
        } else {
          ctx.fillRect(px + 16, py + 14 + reach, 4, 6);
        }
      }

      // 4. Explorer's Lens Pendant
      if (facing !== 'up') {
        const lensX = facing === 'left' ? px + 8 : (facing === 'right' ? px + 14 : px + 11);
        const lensY = py + 14;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.fillRect(lensX - 1, lensY - 1, 4, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(lensX, lensY, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lensX, lensY, 1, 1);
      }

      // 5. Head & Sandy-Brown Hair
      if (facing !== 'up') {
        ctx.fillStyle = skinColor;
        ctx.fillRect(px + 7, py + 4, 10, 7);

        // Eyes
        ctx.fillStyle = '#0f172a';
        if (facing === 'down') {
          ctx.fillRect(px + 8, py + 6, 2, 2);
          ctx.fillRect(px + 14, py + 6, 2, 2);
        } else if (facing === 'left') {
          ctx.fillRect(px + 7, py + 6, 2, 2);
          ctx.fillRect(px + 11, py + 6, 2, 2);
        } else if (facing === 'right') {
          ctx.fillRect(px + 11, py + 6, 2, 2);
          ctx.fillRect(px + 15, py + 6, 2, 2);
        }

        ctx.fillStyle = hairColor;
        ctx.fillRect(px + 6, py + 1, 12, 5);
        ctx.fillRect(px + 5, py + 2, 3, 4);
        ctx.fillRect(px + 16, py + 2, 3, 4);
        ctx.fillRect(px + 8, py + 4, 4, 2);

        ctx.fillStyle = hairShadow;
        ctx.fillRect(px + 6, py + 1, 4, 2);
      } else {
        ctx.fillStyle = hairColor;
        ctx.fillRect(px + 6, py + 1, 12, 10);
        ctx.fillStyle = hairShadow;
        ctx.fillRect(px + 7, py + 8, 10, 3);
      }
    }

    ctx.restore();
  }, [isOpen, currentFrame, selectedAnim, facing]);

  if (!isOpen) return null;

  const spriteSheetUrl = `${import.meta.env.BASE_URL}src/assets/images/kael_sprite_sheet_1794211722462.jpg`;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Layers size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 font-cinzel">
                  Kael — Ruin Explorer Sprite Sheet
                </h2>
                <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded">
                  32x32 Grid
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Authentic 16-bit retro top-down character with limited color palette & full animation cycles.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={spriteSheetUrl}
              download="kael_sprite_sheet_32x32.jpg"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors shadow-sm"
              title="Download full resolution sprite sheet"
            >
              <Download size={14} />
              <span>Download Sheet</span>
            </a>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Live Interactive Animation Tester */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-center gap-6">
            {/* Magnified Canvas Preview Box */}
            <div className="flex flex-col items-center">
              <div className="relative w-36 h-36 bg-slate-900 border-2 border-amber-500/40 rounded-xl flex items-center justify-center shadow-inner overflow-hidden">
                <canvas
                  ref={previewCanvasRef}
                  width={144}
                  height={144}
                  className="w-full h-full block image-rendering-pixelated"
                />
                <div className="absolute top-2 left-2 text-[9px] font-mono text-slate-500 bg-slate-950/80 px-1.5 py-0.5 rounded">
                  F: {currentFrame + 1} / {animConfig[selectedAnim].frames}
                </div>
                <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[9px] font-mono text-cyan-400 bg-slate-950/80 px-1.5 py-0.5 rounded">
                  <Sparkles size={9} />
                  <span>Lens</span>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <span className="text-xs text-slate-400 font-mono">{fps} FPS</span>
                <input
                  type="range"
                  min="4"
                  max="18"
                  value={fps}
                  onChange={(e) => setFps(Number(e.target.value))}
                  className="w-20 accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Animation & Direction Selectors */}
            <div className="flex-1 space-y-3.5 w-full">
              {/* Select Animation */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Animation Sequence:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(animConfig) as AnimName[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => {
                        setSelectedAnim(key);
                        setCurrentFrame(0);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedAnim === key
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {animConfig[key].label} ({animConfig[key].frames}f)
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 italic">
                  {animConfig[selectedAnim].desc}
                </p>
              </div>

              {/* Facing Direction */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Facing Direction:
                </label>
                <div className="flex gap-2">
                  {(['down', 'up', 'left', 'right'] as Facing[]).map((dir) => (
                    <button
                      key={dir}
                      onClick={() => setFacing(dir)}
                      className={`px-3 py-1 rounded text-xs font-medium capitalize transition-all ${
                        facing === dir
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Palette Spec */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-400 block mb-1">
                  Limited 16-Bit Color Palette:
                </span>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#b88a4c] inline-block border border-slate-700" /> Hair</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#78350f] inline-block border border-slate-700" /> Leather</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#0284c7] inline-block border border-slate-700" /> Tunic</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#38bdf8] inline-block border border-slate-700" /> Lens</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#451a03] inline-block border border-slate-700" /> Pack</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Full Sprite Sheet Viewer */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <span>Complete Sprite Sheet</span>
                <span className="text-xs text-slate-500 font-normal">
                  (Idle · Run · Interact · Dash/Roll · Hurt/Death)
                </span>
              </h3>

              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors border ${
                  showGrid
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <Grid size={13} />
                <span>{showGrid ? 'Hide 32px Grid' : 'Show 32px Grid'}</span>
              </button>
            </div>

            {/* High-Res Sprite Sheet Container */}
            <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-[#e0d6c3] flex items-center justify-center p-2 shadow-inner">
              <img
                src={spriteSheetUrl}
                alt="Kael Ruin Explorer Sprite Sheet"
                className="w-full h-auto object-contain rounded-lg block image-rendering-pixelated"
              />

              {/* Optional 32x32 Grid Overlay */}
              {showGrid && (
                <div
                  className="absolute inset-2 pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, rgba(0, 0, 0, 0.15) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(0, 0, 0, 0.15) 1px, transparent 1px)
                    `,
                    backgroundSize: '32px 32px',
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <div>
            Character: <span className="text-slate-200 font-semibold">Kael (Ruin Explorer)</span> · 32x32 Top-Down Grid
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Viewer [V]
          </button>
        </div>
      </div>
    </div>
  );
};
