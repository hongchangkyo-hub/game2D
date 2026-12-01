/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Download, Play, Pause, RotateCw, Flame, ShieldAlert, Zap, Layers, Sparkles } from 'lucide-react';
import { SpriteRenderer } from '../game/sprites';
import { sound } from '../game/audio';

interface TrapsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrapsModal: React.FC<TrapsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'sheet' | 'specs'>('simulator');
  
  // Interactive Simulator States
  const [spikeState, setSpikeState] = useState<'down' | 'active'>('down');
  const [ventPhase, setVentPhase] = useState<number>(0);
  const [platePressed, setPlatePressed] = useState<boolean>(true);
  const [mirror1Angle, setMirror1Angle] = useState<0 | 90 | 180 | 270>(90);
  const [mirror2Angle, setMirror2Angle] = useState<0 | 90 | 180 | 270>(0);
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);
  
  const simCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animTimeRef = useRef<number>(0);

  // Cycle spike trap automatically or manually
  useEffect(() => {
    if (!isOpen || !isSimRunning) return;
    const interval = setInterval(() => {
      setSpikeState((prev) => {
        const next = prev === 'down' ? 'active' : 'down';
        if (next === 'active') sound.playSpikeThrust();
        return next;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [isOpen, isSimRunning]);

  // Cycle fire vent automatically
  useEffect(() => {
    if (!isOpen || !isSimRunning) return;
    const interval = setInterval(() => {
      setVentPhase((prev) => (prev + 1) % 4);
    }, 600);
    return () => clearInterval(interval);
  }, [isOpen, isSimRunning]);

  // Live simulation canvas render loop
  useEffect(() => {
    if (!isOpen || !simCanvasRef.current) return;
    let animId: number;

    const render = () => {
      const canvas = simCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      animTimeRef.current += 0.02;
      const time = animTimeRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background grid
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // SECTION 1: ANIMATED SPIKE TRAP (Left side)
      const spikeX = 50;
      const spikeY = 50;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText('Spike Trap (1s thrust)', spikeX, spikeY - 14);

      SpriteRenderer.drawSpikeTrap(
        ctx,
        {
          x: spikeX,
          y: spikeY,
          width: 48,
          height: 48,
          state: spikeState,
          timer: 0,
          warningDuration: 0.5,
          activeDuration: 1.0,
          downDuration: 1.0,
        },
        true
      );

      // SECTION 2: DRAGON FIRE VENT (Middle left)
      const ventX = 220;
      const ventY = 50;
      ctx.fillStyle = '#f97316';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(`Dragon Fire Vent (Phase ${ventPhase + 1}/4)`, ventX, ventY - 14);

      SpriteRenderer.drawFireVent(
        ctx,
        {
          x: ventX,
          y: ventY,
          width: 48,
          height: 48,
          isActive: ventPhase >= 1,
          timer: 0,
          cycleTime: 2.0,
          isBlocked: false,
        },
        time
      );

      // SECTION 3: PUSHABLE STONE BLOCK (Middle)
      const blockX = 430;
      const blockY = 50;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText('Push Block (32x32 Arrows)', blockX, blockY - 14);

      SpriteRenderer.drawPushBlock(ctx, {
        id: 'sim_block',
        x: blockX,
        y: blockY,
        width: 48,
        height: 48,
        targetX: blockX,
        targetY: blockY,
        isMoving: false,
      });

      // SECTION 4: PRESSURE PLATE (Inactive vs Active)
      const plateX = 640;
      const plateY = 50;
      ctx.fillStyle = platePressed ? '#38bdf8' : '#94a3b8';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(`Pressure Plate: ${platePressed ? 'ACTIVE' : 'INACTIVE'}`, plateX, plateY - 14);

      SpriteRenderer.drawPressurePlate(
        ctx,
        {
          id: 'sim_plate',
          x: plateX,
          y: plateY,
          width: 48,
          height: 48,
          isPressed: platePressed,
          color: '#38bdf8',
          glyph: 'ᚱ Active',
          orderIndex: 0,
        },
        true,
        time
      );

      // SECTION 5: ROTATABLE MIRROR & LASER REFLECTION SIMULATOR (Bottom arena)
      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillText('Optical Laser Mirror Sandbox (Click Mirrors to Rotate)', 50, 160);

      const emitterPos = { x: 70, y: 220 };
      const m1Pos = { x: 260, y: 220 };
      const m2Pos = { x: 260, y: 340 };
      const receiverPos = { x: 480, y: 340 };

      // Draw Emitter
      SpriteRenderer.drawBeamEmitter(ctx, { id: 'em', x: emitterPos.x, y: emitterPos.y, direction: 'right', isActive: true }, time);

      // Trace beam reflection
      const beamPath: Array<{ x: number; y: number }> = [{ x: emitterPos.x + 16, y: emitterPos.y + 16 }];
      let curX = emitterPos.x + 16;
      let curY = emitterPos.y + 16;
      let dir: 'right' | 'down' | 'left' | 'up' = 'right';

      // To Mirror 1
      beamPath.push({ x: m1Pos.x + 16, y: m1Pos.y + 16 });
      let m1Hit = true;
      let m2Hit = false;
      let receiverHit = false;

      // Mirror 1 reflection: angle 90 reflects right -> down
      if (mirror1Angle === 90 && dir === 'right') {
        dir = 'down';
        beamPath.push({ x: m2Pos.x + 16, y: m2Pos.y + 16 });
        m2Hit = true;

        // Mirror 2 reflection: angle 0 reflects down -> right
        if (mirror2Angle === 0 && dir === 'down') {
          dir = 'right';
          beamPath.push({ x: receiverPos.x + 16, y: receiverPos.y + 16 });
          receiverHit = true;
        } else {
          // Off target
          beamPath.push({ x: m2Pos.x + 16, y: m2Pos.y + (mirror2Angle === 180 ? -120 : 120) });
        }
      } else {
        // Off target Mirror 1
        beamPath.push({ x: m1Pos.x + (mirror1Angle === 180 ? -120 : 200), y: m1Pos.y + 16 });
      }

      // Draw Laser Beam
      SpriteRenderer.drawLaserBeam(ctx, beamPath, time);

      // Draw Mirror 1 & 2
      SpriteRenderer.drawMirrorStand(ctx, { id: 'm1', x: m1Pos.x, y: m1Pos.y, width: 32, height: 32, angle: mirror1Angle, isHit: m1Hit }, time);
      SpriteRenderer.drawMirrorStand(ctx, { id: 'm2', x: m2Pos.x, y: m2Pos.y, width: 32, height: 32, angle: mirror2Angle, isHit: m2Hit }, time);

      // Draw Receiver
      SpriteRenderer.drawBeamReceiver(ctx, { id: 'rx', x: receiverPos.x, y: receiverPos.y, width: 32, height: 32, isActivated: receiverHit }, time);

      // Receiver state text
      ctx.fillStyle = receiverHit ? '#10b981' : '#64748b';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillText(receiverHit ? '★ CIRCUIT POWERED! ★' : 'Circuit Dormant (Align 90° & 0°)', receiverPos.x - 30, receiverPos.y + 56);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, spikeState, ventPhase, platePressed, mirror1Angle, mirror2Angle, isSimRunning]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border-2 border-amber-500/80 rounded-xl flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-950/80 border border-amber-500/60 flex items-center justify-center text-amber-400">
              <Zap size={18} />
            </div>
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-amber-400">Traps & Puzzle Mechanics Inspector</h2>
              <p className="text-[11px] text-slate-400">16-bit authentic ruin traps, fire vents, blocks, plates & optical mirrors</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab switchers */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab('simulator')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'simulator' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Interactive Sandbox
              </button>
              <button
                onClick={() => setActiveTab('sheet')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'sheet' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Asset Sheet
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`px-3 py-1 rounded transition-colors font-medium ${
                  activeTab === 'specs' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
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
          {activeTab === 'simulator' && (
            <div className="space-y-4">
              {/* Canvas Viewport */}
              <div className="relative border-2 border-slate-800 rounded-lg overflow-hidden bg-black flex items-center justify-center shadow-inner">
                <canvas
                  ref={simCanvasRef}
                  width={760}
                  height={420}
                  className="block w-full max-w-[760px] aspect-[760/420]"
                />
              </div>

              {/* Interactive Controls Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Control 1: Rotate Mirror 1 */}
                <button
                  onClick={() => {
                    setMirror1Angle((prev) => ((prev + 90) % 360) as 0 | 90 | 180 | 270);
                    sound.playMirrorRotate();
                  }}
                  className="p-2.5 rounded-lg bg-slate-950 border border-cyan-800 hover:border-cyan-400 text-cyan-300 text-xs flex flex-col items-center gap-1 transition-all hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-1 font-semibold">
                    <RotateCw size={14} />
                    <span>Rotate Mirror 1</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Current: {mirror1Angle}°</span>
                </button>

                {/* Control 2: Rotate Mirror 2 */}
                <button
                  onClick={() => {
                    setMirror2Angle((prev) => ((prev + 90) % 360) as 0 | 90 | 180 | 270);
                    sound.playMirrorRotate();
                  }}
                  className="p-2.5 rounded-lg bg-slate-950 border border-cyan-800 hover:border-cyan-400 text-cyan-300 text-xs flex flex-col items-center gap-1 transition-all hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-1 font-semibold">
                    <RotateCw size={14} />
                    <span>Rotate Mirror 2</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Current: {mirror2Angle}°</span>
                </button>

                {/* Control 3: Spike & Fire Trigger */}
                <button
                  onClick={() => {
                    setSpikeState((prev) => (prev === 'down' ? 'active' : 'down'));
                    sound.playSpikeThrust();
                  }}
                  className="p-2.5 rounded-lg bg-slate-950 border border-red-800 hover:border-red-400 text-red-300 text-xs flex flex-col items-center gap-1 transition-all hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-1 font-semibold">
                    <ShieldAlert size={14} />
                    <span>Trigger Spikes</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">State: {spikeState.toUpperCase()}</span>
                </button>

                {/* Control 4: Pressure Plate State */}
                <button
                  onClick={() => {
                    setPlatePressed((prev) => !prev);
                    sound.playPlate();
                  }}
                  className="p-2.5 rounded-lg bg-slate-950 border border-emerald-800 hover:border-emerald-400 text-emerald-300 text-xs flex flex-col items-center gap-1 transition-all hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-1 font-semibold">
                    <Sparkles size={14} />
                    <span>Toggle Plate</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Rune: {platePressed ? 'LIT' : 'RAISED'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'sheet' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div>
                  <span className="font-semibold text-sm text-slate-200">Traps & Puzzle Mechanics Sheet</span>
                  <p className="text-xs text-slate-400">High-resolution retro 16-bit asset sheet with animated frames and guides</p>
                </div>
                <a
                  href={`${import.meta.env.BASE_URL}src/assets/images/ruin_mechanics_and_traps.png`}
                  download="ruin_mechanics_and_traps.png"
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  <Download size={14} />
                  <span>Download Image</span>
                </a>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden bg-black p-2 flex justify-center">
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/ruin_mechanics_and_traps.png`}
                  alt="Traps and Puzzle Mechanics Sheet"
                  className="max-h-[500px] object-contain rounded"
                />
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-4 text-xs text-slate-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-amber-400 flex items-center gap-2">
                    <ShieldAlert size={14} />
                    <span>Spike Trap (Animated)</span>
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    Starts as a flat stone tile with concealed slits. Thrusts metallic spikes upwards for 1.0s, dealing 1 Heart damage unless the player dashes through with i-frames.
                  </p>
                  <div className="text-[10px] font-mono text-cyan-400">Grid: 16x16 / 32x32 · States: Down ➔ Warning ➔ Active (1s)</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-amber-400 flex items-center gap-2">
                    <Flame size={14} />
                    <span>Fire Vent (Dragon Gargoyle)</span>
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    Carved ancient stone dragon head mouth. Cycles through 4 frames: Dormant stone, ember glow, direct orange/yellow flame blast, and residual smoke. Can be permanently smothered by pushing a stone block onto it!
                  </p>
                  <div className="text-[10px] font-mono text-cyan-400">Grid: 32x32 · Hazard: Thermal Burn</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-amber-400 flex items-center gap-2">
                    <Layers size={14} />
                    <span>Pushable Stone Block</span>
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    Hewn granite block distinct from wall textures. Features directional push arrows (▲, ▼, ◄, ►) and a celestial spiral seal. Pushes strictly along orthogonal axes to cover vents or hold pressure switches.
                  </p>
                  <div className="text-[10px] font-mono text-cyan-400">Grid: 32x32 · Physics: Orthogonal Snapping</div>
                </div>

                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <h3 className="font-pixel text-[11px] text-amber-400 flex items-center gap-2">
                    <Zap size={14} />
                    <span>Rotatable Optical Mirrors & Emitter</span>
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    Pedestal mirror stand rotatable in 4 directions (0°, 90°, 180°, 270°) with the [E] key. Reflects the continuous blue laser energy beam at 90-degree angles to power receiver crystals and unlock ruin gates.
                  </p>
                  <div className="text-[10px] font-mono text-cyan-400">Grid: 32x32 · Mechanics: Raycast Reflection</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
