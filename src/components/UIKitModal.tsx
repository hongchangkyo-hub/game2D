/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Download, Sparkles, MessageSquare, Compass, Shield, Eye, Flame, Award } from 'lucide-react';
import { SpriteRenderer } from '../game/sprites';
import { sound } from '../game/audio';

interface UIKitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UIKitModal: React.FC<UIKitModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'interactive' | 'sheet' | 'specs'>('interactive');
  
  // Echo portrait animation states
  const [echoFrame, setEchoFrame] = useState<number>(0);
  const [isEchoSpeaking, setIsEchoSpeaking] = useState<boolean>(true);

  // Ordo portrait states
  const [isOrdoNodding, setIsOrdoNodding] = useState<boolean>(true);
  const [isOrdoHappyFlash, setIsOrdoHappyFlash] = useState<boolean>(false);

  // Active skill inspect
  const [inspectedSkill, setInspectedSkill] = useState<string>('explorersLens');

  // Canvas refs
  const echoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ordoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const skillsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const uiBoxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Echo speaking animation loop
  useEffect(() => {
    if (!isOpen || !isEchoSpeaking) return;
    const interval = setInterval(() => {
      setEchoFrame((prev) => (prev + 1) % 4);
    }, 200);
    return () => clearInterval(interval);
  }, [isOpen, isEchoSpeaking]);

  // Echo Canvas Render
  useEffect(() => {
    if (!isOpen || !echoCanvasRef.current) return;
    const canvas = echoCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.03;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#080c14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(canvas.width / 2 - 48, canvas.height / 2 - 48);
      SpriteRenderer.drawEchoPortrait(ctx, 0, 0, 96, echoFrame, t);
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, echoFrame]);

  // Ordo Canvas Render
  useEffect(() => {
    if (!isOpen || !ordoCanvasRef.current) return;
    const canvas = ordoCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.03;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#080c14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(canvas.width / 2 - 48, canvas.height / 2 - 48);
      SpriteRenderer.drawOrdoPortrait(ctx, 0, 0, 96, isOrdoNodding, isOrdoHappyFlash, t);
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, isOrdoNodding, isOrdoHappyFlash]);

  // 6 Skill Icons Render
  useEffect(() => {
    if (!isOpen || !skillsCanvasRef.current) return;
    const canvas = skillsCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const skillList = [
      { key: 'explorersLens', name: "Explorer's Lens", branch: 'Exploration' },
      { key: 'secretSensor', name: 'Secret Sensor', branch: 'Exploration' },
      { key: 'featherRoll', name: 'Feather Roll', branch: 'Mobility' },
      { key: 'sphereDash', name: 'Sphere Dash', branch: 'Mobility' },
      { key: 'insightEcho', name: 'Insight Echo', branch: 'Wisdom' },
      { key: 'aetherExtend', name: 'Aether Extend', branch: 'Wisdom' },
    ];

    skillList.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const startX = 20 + col * 170;
      const startY = 18 + row * 60;

      // Draw 32x32 icon scaled to 44px
      ctx.save();
      ctx.translate(startX, startY);
      const isSelected = inspectedSkill === s.key;
      SpriteRenderer.drawSkillIcon(ctx, s.key, 0, 0, 44, true, isSelected);

      // Label
      ctx.fillStyle = isSelected ? '#fbbf24' : '#e2e8f0';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(s.name, 54, 20);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px sans-serif';
      ctx.fillText(s.branch, 54, 35);
      ctx.restore();
    });
  }, [isOpen, inspectedSkill]);

  // UI Dialogue Box Demo Canvas Render
  useEffect(() => {
    if (!isOpen || !uiBoxCanvasRef.current) return;
    const canvas = uiBoxCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw modular carved stone dialogue box
    SpriteRenderer.drawRunicBox(ctx, 16, 16, canvas.width - 32, canvas.height - 32, 'ANCIENT INSCRIPTION');

    // Dialogue text demo inside
    ctx.fillStyle = '#38bdf8';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText('Speaker: Echo (Guide Spirit)', 40, 52);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px sans-serif';
    ctx.fillText('"Thou hast walked the celestial observatory and unified the primal elements."', 40, 78);
    ctx.fillText('"The sacred runic filigree channels divine wisdom to those who dare wander."', 40, 98);

    // Stone buttons with runes
    const buttonRunes = ['ᚱ [E]', 'ᚠ [K]', 'ᛋ [Space]'];
    buttonRunes.forEach((r, idx) => {
      const bx = 40 + idx * 110;
      const by = 120;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx, by, 90, 28);
      ctx.strokeStyle = idx === 0 ? '#38bdf8' : '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 90, 28);

      ctx.fillStyle = idx === 0 ? '#38bdf8' : '#cbd5e1';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(r, bx + 45, by + 17);
      ctx.textAlign = 'left';
    });
  }, [isOpen]);

  const skillDescriptions: Record<string, { title: string; branch: string; effect: string }> = {
    explorersLens: {
      title: "Explorer's Lens",
      branch: 'Exploration Branch',
      effect: 'Reveals concealed stone wall cracks, trap boundaries, and hidden mechanism hints.',
    },
    secretSensor: {
      title: 'Secret Sensor',
      branch: 'Exploration Branch',
      effect: 'Produces an ethereal harmonic chime when approaching unopened chests and secret rooms.',
    },
    featherRoll: {
      title: 'Feather Roll',
      branch: 'Mobility Branch',
      effect: '+40% dash distance, faster stamina cooldown, and ethereal light afterimage trails.',
    },
    sphereDash: {
      title: 'Sphere Dash',
      branch: 'Mobility Branch',
      effect: 'Dash creates a kinetic shockwave that deflects projectiles and damages surrounding hazards.',
    },
    insightEcho: {
      title: 'Insight Echo',
      branch: 'Wisdom Branch',
      effect: 'Echo alerts the player prior to trap activations and whispers ancient riddle solutions.',
    },
    aetherExtend: {
      title: 'Aether Extend',
      branch: 'Wisdom Branch',
      effect: 'Permanently increases Max Health by +1 Heart and accelerates dash recovery rate.',
    },
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border-2 border-cyan-500/80 rounded-xl flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/60 flex items-center justify-center text-cyan-400">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-cyan-400">UI Kit & Character Portrait Studio</h2>
              <p className="text-[11px] text-slate-400">Echo & Ordo 64x64 portraits, 6-skill tree icons (32x32), and runic dialogue frames</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tabs */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab('interactive')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'interactive' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Interactive Studio
              </button>
              <button
                onClick={() => setActiveTab('sheet')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'sheet' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Asset Sheet
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'specs' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Specifications
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors ml-2"
              title="Close [Esc]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'interactive' && (
            <div className="space-y-6">
              {/* Row 1: Character Portraits (Echo & Ordo) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Echo Card */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center">
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="font-pixel text-[11px] text-cyan-400">Echo (Guide Spirit)</span>
                    <span className="text-[10px] font-mono text-slate-400">64x64 Pulsating Orb</span>
                  </div>

                  <div className="relative border-2 border-cyan-800/60 rounded-xl overflow-hidden shadow-inner mb-3">
                    <canvas ref={echoCanvasRef} width={160} height={160} className="block w-[160px] h-[160px]" />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsEchoSpeaking((prev) => !prev);
                        sound.playDialogueBeep();
                      }}
                      className="px-3 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <MessageSquare size={14} />
                      <span>{isEchoSpeaking ? 'Pause Speaking' : 'Trigger Speaking'}</span>
                    </button>
                    <span className="text-[10px] text-slate-400 font-mono">Frame {echoFrame + 1}/4</span>
                  </div>
                </div>

                {/* Ordo Card */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center">
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="font-pixel text-[11px] text-amber-400">Ordo (Skull Merchant)</span>
                    <span className="text-[10px] font-mono text-slate-400">64x64 Nodding Skull</span>
                  </div>

                  <div className="relative border-2 border-amber-800/60 rounded-xl overflow-hidden shadow-inner mb-3">
                    <canvas ref={ordoCanvasRef} width={160} height={160} className="block w-[160px] h-[160px]" />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsOrdoHappyFlash(true);
                        sound.playOrdoChuckle();
                        setTimeout(() => setIsOrdoHappyFlash(false), 800);
                      }}
                      className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Sparkles size={14} />
                      <span>Sale Flash (Amber Eyes)</span>
                    </button>
                    <button
                      onClick={() => setIsOrdoNodding((prev) => !prev)}
                      className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                    >
                      {isOrdoNodding ? 'Stop Nod' : 'Start Nod'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: 6-Skill Tree Showcase (32x32 Icons) */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Award size={16} className="text-cyan-400" />
                    <span className="font-pixel text-xs text-slate-200">6-Skill Tree Icons (32x32 Pixel Art)</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Click an icon to view ability lore</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Left: Canvas Icon Grid */}
                  <div className="md:col-span-2 border border-slate-800 rounded-lg p-2 bg-[#080c14]">
                    <canvas
                      ref={skillsCanvasRef}
                      width={380}
                      height={200}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = (e.clientX - rect.left) * (380 / rect.width);
                        const y = (e.clientY - rect.top) * (200 / rect.height);
                        const col = Math.floor((x - 10) / 170);
                        const row = Math.floor((y - 10) / 60);
                        const idx = row * 2 + col;
                        const keys = ['explorersLens', 'secretSensor', 'featherRoll', 'sphereDash', 'insightEcho', 'aetherExtend'];
                        if (keys[idx]) {
                          setInspectedSkill(keys[idx]);
                          sound.playPlate();
                        }
                      }}
                      className="block w-full cursor-pointer"
                    />
                  </div>

                  {/* Right: Selected Skill Detail Box */}
                  <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-700 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-cyan-400">
                        {skillDescriptions[inspectedSkill].branch}
                      </span>
                      <h4 className="font-pixel text-xs text-amber-400 mt-1 mb-2">
                        {skillDescriptions[inspectedSkill].title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {skillDescriptions[inspectedSkill].effect}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-800 text-[10px] font-mono text-slate-500">
                      Standard Grid: 32x32 px · 16-Bit Palette
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Modular Runic UI Box & Stone Buttons Demo */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={16} className="text-amber-400" />
                    <span className="font-pixel text-xs text-slate-200">Modular Runic UI Box & Stone Button Design</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Carved stone with blue runic filigree</span>
                </div>

                <div className="border border-slate-800 rounded-lg overflow-hidden bg-black">
                  <canvas ref={uiBoxCanvasRef} width={740} height={170} className="block w-full" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sheet' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div>
                  <span className="font-semibold text-sm text-slate-200">Unified UI Kit & Portrait Asset Sheet</span>
                  <p className="text-xs text-slate-400">High-resolution asset sheet containing character portraits, skill icons, and runic UI</p>
                </div>
                <a
                  href={`${import.meta.env.BASE_URL}src/assets/images/ruin_ui_kit_1794282479782.jpg`}
                  download="ruin_ui_kit.jpg"
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  <Download size={14} />
                  <span>Download Image</span>
                </a>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden bg-black p-2 flex justify-center">
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/ruin_ui_kit_1794282479782.jpg`}
                  alt="Unified UI Kit and Portrait Sheet"
                  className="max-h-[500px] object-contain rounded"
                />
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-4 text-xs text-slate-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-cyan-400">Echo Character Portrait</h3>
                  <p className="text-slate-400 leading-relaxed">
                    64x64 pixel sprite. A floating cyan-blue glowing orb/wisp. Features a 4-frame speaking animation where its light core swells, ripples outwards, and pulses orbital sparks.
                  </p>
                  <div className="text-[10px] font-mono text-slate-500">Size: 64x64 · Frames: 4 · Aura: Ethereal Cyan</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-amber-400">Ordo (Skull Merchant)</h3>
                  <p className="text-slate-400 leading-relaxed">
                    64x64 pixel sprite. A whimsical skeleton explorer wearing a stitched leather backpack. Features a subtle bobbing idle nod, and a greedy/happy golden eye flash upon making a trade.
                  </p>
                  <div className="text-[10px] font-mono text-slate-500">Size: 64x64 · Frames: 4 · Personality: Mischievous Trader</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-emerald-400">Skill Tree Branches (32x32)</h3>
                  <p className="text-slate-400 leading-relaxed">
                    6 unique icons: Exploration (Explorer's Lens, Secret Sensor), Mobility (Feather Roll, Sphere Dash), and Wisdom (Insight Echo, Aether Extend).
                  </p>
                  <div className="text-[10px] font-mono text-slate-500">Grid: 32x32 · Palette: Cyan, Amber, Leather, Stone</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-purple-400">Modular Runic UI Boxes</h3>
                  <p className="text-slate-400 leading-relaxed">
                    Stone border frames with glowing blue runic filigree (`ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ...`) and golden corner brackets, paired with regular and pressed stone rune button designs.
                  </p>
                  <div className="text-[10px] font-mono text-slate-500">Scale: 64-128p · Style: Ancient Celestial Technology</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
