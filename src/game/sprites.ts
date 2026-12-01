/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Player, 
  SpikeTrap, 
  PushBlock, 
  PressurePlate, 
  FallingTile, 
  FireVent, 
  SentryHazard, 
  Boss, 
  Chest, 
  MirrorStand, 
  BeamEmitter, 
  BeamReceiver 
} from './types';

export class SpriteRenderer {
  // Draw procedural player character
  public static drawPlayer(ctx: CanvasRenderingContext2D, player: Player, hasAncientSight: boolean, hasFeatherRoll: boolean) {
    ctx.save();

    // Invulnerability blink
    if (player.invulnerableTimer > 0 && Math.floor(Date.now() / 60) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }

    // Draw ghost afterimages for dash / feather roll
    if (player.trail && player.trail.length > 0) {
      for (const t of player.trail) {
        ctx.save();
        ctx.globalAlpha = t.alpha * 0.45;
        this.renderPlayerSprite(ctx, t.x, t.y, t.facing, 0, false, false, hasFeatherRoll ? '#38bdf8' : '#94a3b8');
        ctx.restore();
      }
    }

    // Shadow underneath player
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width / 2, player.y + player.height - 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Render active player sprite (Kael, Ruin Explorer)
    const walkBob = player.isMoving ? Math.sin(player.animTimer * 14) * 1.5 : 0;
    const isFlinching = player.invulnerableTimer > 0.7; // Damage flinch
    this.renderPlayerSprite(ctx, player.x, player.y + walkBob, player.facing, player.animTimer, player.isDashing, isFlinching, null);

    // Ancient Sight aura around player
    if (hasAncientSight) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 19 + Math.sin(Date.now() / 250) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private static renderPlayerSprite(
    ctx: CanvasRenderingContext2D, 
    px: number, 
    py: number, 
    facing: string, 
    animTimer: number, 
    isDashing: boolean,
    isFlinching: boolean,
    tintOverride: string | null
  ) {
    const footOffset = Math.sin(animTimer * 14) * 3;

    // Authentic 16-bit palette for Kael
    const hairColor = '#b88a4c';
    const hairShadow = '#855d2b';
    const skinColor = '#fed7aa';
    const jacketColor = tintOverride || (isDashing ? '#92400e' : '#78350f');
    const jacketHighlight = '#a16207';
    const tunicColor = '#0284c7'; // Teal-blue tunic
    const backpackColor = '#451a03';
    const backpackHighlight = '#5c2306';
    const gloveColor = '#334155';
    const bootsColor = '#29180b';
    const pantsColor = '#1e293b';

    // Rolling / Dashing pose
    if (isDashing) {
      // Roll ball / tactical sprint blur
      ctx.fillStyle = jacketColor;
      ctx.beginPath();
      ctx.arc(px + 12, py + 14, 10, 0, Math.PI * 2);
      ctx.fill();

      // Hair cluster
      ctx.fillStyle = hairColor;
      ctx.fillRect(px + 6, py + 6, 8, 8);

      // Backpack
      ctx.fillStyle = backpackColor;
      ctx.fillRect(px + 13, py + 10, 6, 8);

      // Glowing lens blur streak
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 10, py + 12, 4, 4);

      // Speed blur lines
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.fillRect(px - (facing === 'right' ? 8 : -14), py + 11, 8, 2);
      ctx.fillRect(px - (facing === 'right' ? 12 : -18), py + 15, 6, 2);
      return;
    }

    // 1. Practical Explorer Backpack (Behind player when facing down or side)
    if (facing === 'up') {
      ctx.fillStyle = backpackColor;
      ctx.fillRect(px + 5, py + 12, 14, 12);
      ctx.fillStyle = backpackHighlight;
      ctx.fillRect(px + 7, py + 10, 10, 3); // Flap
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px + 11, py + 14, 2, 3); // Brass buckle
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

    // 2. Boots & Sturdy Legs
    ctx.fillStyle = bootsColor;
    if (facing === 'left' || facing === 'right') {
      ctx.fillRect(px + 6, py + 22, 5, 6);
      ctx.fillRect(px + 13, py + 22, 5, 6);
    } else {
      ctx.fillRect(px + 5, py + 22 + (facing === 'down' ? footOffset : -footOffset), 5, 6);
      ctx.fillRect(px + 14, py + 22 + (facing === 'down' ? -footOffset : footOffset), 5, 6);
    }

    // Pants
    ctx.fillStyle = pantsColor;
    ctx.fillRect(px + 6, py + 18, 12, 5);

    // 3. Blue Tunic & Worn Leather Jacket
    ctx.fillStyle = tunicColor;
    ctx.fillRect(px + 7, py + 12, 10, 8); // Tunic base

    // Leather Jacket Lapels / Sleeves
    ctx.fillStyle = jacketColor;
    if (facing === 'down') {
      ctx.fillRect(px + 4, py + 12, 4, 8); // Left sleeve
      ctx.fillRect(px + 16, py + 12, 4, 8); // Right sleeve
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

    // Utility Gloves
    ctx.fillStyle = gloveColor;
    if (facing === 'down') {
      ctx.fillRect(px + 4, py + 19, 4, 3);
      ctx.fillRect(px + 16, py + 19, 4, 3);
    } else if (facing === 'left') {
      ctx.fillRect(px + 3, py + 19, 3, 3);
    } else if (facing === 'right') {
      ctx.fillRect(px + 18, py + 19, 3, 3);
    }

    // 4. Glowing 'Explorer's Lens' Pendant (Visible on chest)
    if (facing !== 'up') {
      const lensX = facing === 'left' ? px + 8 : (facing === 'right' ? px + 14 : px + 11);
      const lensY = py + 14;

      // Glow pulse
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.fillRect(lensX - 1, lensY - 1, 4, 4);

      // Core Lens
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(lensX, lensY, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lensX, lensY, 1, 1);
    }

    // 5. Head, Face & Sandy-Brown Hair
    if (facing !== 'up') {
      // Face skin
      ctx.fillStyle = skinColor;
      ctx.fillRect(px + 7, py + 4, 10, 7);

      // Flinch expression or normal eyes
      ctx.fillStyle = '#0f172a';
      if (isFlinching) {
        // Tightly shut flinching eyes > <
        ctx.fillRect(px + 8, py + 6, 3, 1);
        ctx.fillRect(px + 13, py + 6, 3, 1);
      } else {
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
      }

      // Sandy-brown hair with fringe
      ctx.fillStyle = hairColor;
      ctx.fillRect(px + 6, py + 1, 12, 5); // Crown
      ctx.fillRect(px + 5, py + 2, 3, 4); // Left tuft
      ctx.fillRect(px + 16, py + 2, 3, 4); // Right tuft
      ctx.fillRect(px + 8, py + 4, 4, 2); // Bangs

      ctx.fillStyle = hairShadow;
      ctx.fillRect(px + 6, py + 1, 4, 2);
    } else {
      // Back of head - full sandy brown hair
      ctx.fillStyle = hairColor;
      ctx.fillRect(px + 6, py + 1, 12, 10);
      ctx.fillStyle = hairShadow;
      ctx.fillRect(px + 7, py + 8, 10, 3);
    }
  }

  // Draw Echo spirit companion
  public static drawEcho(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    const floatY = y + Math.sin(time * 3) * 4;

    ctx.save();
    // Soft outer glow
    const grad = ctx.createRadialGradient(x + 10, floatY + 10, 2, x + 10, floatY + 10, 18);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.7)');
    grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.25)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x + 10, floatY + 10, 18, 0, Math.PI * 2);
    ctx.fill();

    // Center spirit orb
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 10, floatY + 10, 5, 0, Math.PI * 2);
    ctx.fill();

    // Orbital fairy sparks
    const spark1X = x + 10 + Math.cos(time * 4) * 9;
    const spark1Y = floatY + 10 + Math.sin(time * 4) * 6;
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(spark1X - 1.5, spark1Y - 1.5, 3, 3);

    const spark2X = x + 10 + Math.cos(time * -3 + 2) * 11;
    const spark2Y = floatY + 10 + Math.sin(time * -3 + 2) * 7;
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(spark2X - 1, spark2Y - 1, 2, 2);

    ctx.restore();
  }

  // Draw Spike Trap
  public static drawSpikeTrap(ctx: CanvasRenderingContext2D, trap: SpikeTrap, hasAncientSight: boolean) {
    ctx.save();
    const { x, y, width: w, height: h, state } = trap;

    // Base stone grate
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Trap holes
    ctx.fillStyle = '#020617';
    const cols = 3;
    const rows = 3;
    const cellW = (w - 6) / cols;
    const cellH = (h - 6) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hx = x + 4 + c * cellW;
        const hy = y + 4 + r * cellH;
        ctx.fillRect(hx, hy, 4, 4);

        if (state === 'warning') {
          // Warning state: sharp metallic tips peeking out + spark
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(hx + 1, hy + 1, 2, 2);
        } else if (state === 'active') {
          // Active state: gleaming lethal spikes
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.moveTo(hx + 2, hy - 4);
          ctx.lineTo(hx - 1, hy + 3);
          ctx.lineTo(hx + 5, hy + 3);
          ctx.closePath();
          ctx.fill();

          // Blood / glowing danger tip
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(hx + 1, hy - 4, 2, 2);
        }
      }
    }

    // Ancient Sight outline
    if (hasAncientSight) {
      ctx.strokeStyle = state === 'active' ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  // Draw Falling Tile
  public static drawFallingTile(ctx: CanvasRenderingContext2D, tile: FallingTile, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, state, shakeTimer } = tile;

    if (state === 'fallen') {
      // Bottomless pit
      ctx.fillStyle = '#030712';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    } else {
      let offsetX = 0;
      let offsetY = 0;
      if (state === 'shaking') {
        offsetX = (Math.random() - 0.5) * 3;
        offsetY = (Math.random() - 0.5) * 3;
      }

      ctx.fillStyle = state === 'shaking' ? '#64748b' : '#334155';
      ctx.fillRect(x + offsetX, y + offsetY, w, h);

      // Cracked texture
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + offsetX + 4, y + offsetY + 6);
      ctx.lineTo(x + offsetX + w / 2, y + offsetY + h / 2);
      ctx.lineTo(x + offsetX + w - 4, y + offsetY + h - 6);
      ctx.moveTo(x + offsetX + w / 2, y + offsetY + h / 2);
      ctx.lineTo(x + offsetX + 6, y + offsetY + h - 4);
      ctx.stroke();

      // Border
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + offsetX, y + offsetY, w, h);
    }

    ctx.restore();
  }

  // Draw Fire Vent (Dragon mouth stone carving with 4-frame animation: dormant -> eye ember -> flame burst -> smoke)
  public static drawFireVent(ctx: CanvasRenderingContext2D, vent: FireVent, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, isActive, isBlocked, timer, cycleTime } = vent;

    // Outer stone frame
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Carved Dragon Mouth Relief
    ctx.fillStyle = '#292524';
    // Dragon jaw & snout
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + w - 8, y + 8);
    ctx.lineTo(x + w - 4, y + 14); // Snout tip
    ctx.lineTo(x + w - 10, y + 18); // Open mouth upper
    ctx.lineTo(x + w - 4, y + 22); // Lower jaw
    ctx.lineTo(x + 8, y + h - 6);
    ctx.closePath();
    ctx.fill();

    // Dragon Horns & Scales
    ctx.fillStyle = '#57534e';
    ctx.fillRect(x + 5, y + 4, 4, 3);
    ctx.fillRect(x + 10, y + 5, 3, 2);

    // Mouth Cavity
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(x + w - 12, y + 14, 6, 6);

    // Eye: dormant (dark slate), warning/ember (orange spark), or burst (bright yellow)
    if (isActive && !isBlocked) {
      // Dragon eye glowing ablaze
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x + 10, y + 9, 3, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 11, y + 10, 1, 1);

      // Flame burst surging from mouth (rightwards/upwards)
      const burstPhase = Math.sin(time * 24);
      const flameLen = 22 + burstPhase * 6;
      
      const grad = ctx.createLinearGradient(x + w - 8, y + 16, x + w + flameLen, y + 16);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.3, '#f97316');
      grad.addColorStop(0.8, '#ef4444');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + w - 8, y + 13);
      ctx.quadraticCurveTo(x + w + flameLen * 0.6, y + 7 + Math.sin(time * 30) * 4, x + w + flameLen, y + 16);
      ctx.quadraticCurveTo(x + w + flameLen * 0.6, y + 25 + Math.cos(time * 30) * 4, x + w - 8, y + 21);
      ctx.closePath();
      ctx.fill();

      // Flame core sparks
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 3; s++) {
        const sx = x + w + ((s * 7 + time * 60) % flameLen);
        const sy = y + 14 + Math.sin(time * 20 + s) * 4;
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else if (isActive && isBlocked) {
      // Smothered dragon eye dim
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 10, y + 9, 3, 3);

      // Smothered grey smoke puffs escaping block edges
      ctx.fillStyle = 'rgba(120, 113, 108, 0.5)';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 4, 4 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.arc(x + w - 4, y + h / 2, 5 + Math.cos(time * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Dormant stone eye
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(x + 10, y + 9, 3, 3);
    }

    ctx.restore();
  }

  // Draw Pushable Stone Block (32x32 block with directional push indicator arrows and celestial spiral)
  public static drawPushBlock(ctx: CanvasRenderingContext2D, block: PushBlock) {
    ctx.save();
    const { x, y, width: w, height: h } = block;

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(x + 2, y + h - 3, w, 5);

    // 3D stone side / bevel
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y + 6, w, h - 6);

    // Stone top face (hewn granite texture)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x, y, w, h - 6);

    // Inner recessed carved panel
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 14);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 14);

    // Central ancient celestial spiral emblem
    const cx = x + w / 2;
    const cy = y + (h - 6) / 2;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0.4, Math.PI * 1.5);
    ctx.stroke();

    // Distinct Directional Push Indicator Arrows on the 4 borders (U, D, L, R)
    ctx.fillStyle = '#f8fafc';
    ctx.font = '7px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Up arrow '▲'
    ctx.fillText('▲', cx, y + 2.5);
    // Down arrow '▼'
    ctx.fillText('▼', cx, y + h - 8);
    // Left arrow '◄'
    ctx.fillText('◄', x + 2.5, cy);
    // Right arrow '►'
    ctx.fillText('►', x + w - 2.5, cy);

    // Top stone bevel highlight
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x, y, w, 1.5);

    ctx.restore();
  }

  // Draw Pressure Plate
  public static drawPressurePlate(ctx: CanvasRenderingContext2D, plate: PressurePlate, hasAncientSight: boolean, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, isPressed, color, glyph, orderIndex } = plate;

    // Plate rim
    ctx.fillStyle = isPressed ? '#1e293b' : '#334155';
    ctx.fillRect(x, y, w, h);

    // Inner plate surface
    ctx.fillStyle = isPressed ? '#0f172a' : '#1e293b';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);

    // Rune ring
    ctx.strokeStyle = isPressed ? color : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, (w - 12) / 2, 0, Math.PI * 2);
    ctx.stroke();

    if (isPressed) {
      // Glow fill
      ctx.fillStyle = `${color}44`;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, (w - 14) / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rune Symbol / Glyph in center
    ctx.fillStyle = isPressed ? color : '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x + w / 2, y + h / 2);

    // Ancient Sight order hint
    if (hasAncientSight && orderIndex !== undefined) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(`${orderIndex + 1}`, x + w / 2, y - 8);

      // Pulsing gold circle
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, (w / 2) + Math.sin(time * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draw Chest
  public static drawChest(ctx: CanvasRenderingContext2D, chest: Chest, time: number) {
    ctx.save();
    const { x, y, isOpen } = chest;
    const w = 24;
    const h = 20;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x + 2, y + h - 2, w, 4);

    if (!isOpen) {
      // Wood body
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x, y + 6, w, h - 6);

      // Wood lid
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x, y, w, 8);

      // Gold bands
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x + 4, y, 3, h);
      ctx.fillRect(x + w - 7, y, 3, h);

      // Lock
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + w / 2 - 2, y + 6, 4, 5);

      // Sparkle tease
      if (Math.sin(time * 3) > 0.8) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(x + w - 4, y + 2, 2, 2);
      }
    } else {
      // Open chest
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x, y + 8, w, h - 8);

      // Open lid flipped back
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x, y, w, 7);

      // Gold interior glow
      const grad = ctx.createRadialGradient(x + w / 2, y + 8, 2, x + w / 2, y + 8, 14);
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 8, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Sentry Hazard (Rotating laser drone)
  public static drawSentry(ctx: CanvasRenderingContext2D, sentry: SentryHazard, time: number) {
    ctx.save();
    const { x, y, angle, range } = sentry;

    // Eye drone body
    const bob = Math.sin(time * 4) * 2;
    const cy = y + bob;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y + 16, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Laser cone hazard
    const coneAngle = 0.35; // ~20 degrees
    const grad = ctx.createRadialGradient(x, cy, 5, x, cy, range);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
    grad.addColorStop(0.7, 'rgba(239, 68, 68, 0.15)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.arc(x, cy, range, angle - coneAngle, angle + coneAngle);
    ctx.closePath();
    ctx.fill();

    // Red laser border lines
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x + Math.cos(angle - coneAngle) * range, cy + Math.sin(angle - coneAngle) * range);
    ctx.moveTo(x, cy);
    ctx.lineTo(x + Math.cos(angle + coneAngle) * range, cy + Math.sin(angle + coneAngle) * range);
    ctx.stroke();

    // Drone shell
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(x, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing core eye
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x + Math.cos(angle) * 4, cy + Math.sin(angle) * 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(x + Math.cos(angle) * 4 - 1, cy + Math.sin(angle) * 4 - 1, 2, 2);

    ctx.restore();
  }

  // Draw Boss: Aethelgard the Colossal Guardian
  public static drawBoss(ctx: CanvasRenderingContext2D, boss: Boss, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, health, maxHealth, shieldActive, state } = boss;

    const cx = x + w / 2;
    const cy = y + h / 2;

    // Boss Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 6, w / 2 + 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Telegraph indicator (ground red danger markers)
    if (state === 'telegraph' && boss.targetPoint) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(boss.targetPoint.x, boss.targetPoint.y, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.fill();
    }

    // Active Shockwaves
    if (boss.shockwaves && boss.shockwaves.length > 0) {
      for (const sw of boss.shockwaves) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Falling Debris
    if (boss.debrisList && boss.debrisList.length > 0) {
      for (const deb of boss.debrisList) {
        if (!deb.hasFallen) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
          ctx.beginPath();
          ctx.arc(deb.x, deb.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.stroke();
        } else {
          // Rubble pile
          ctx.fillStyle = '#475569';
          ctx.fillRect(deb.x - 10, deb.y - 8, 20, 16);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(deb.x - 8, deb.y - 6, 16, 8);
        }
      }
    }

    // Boss Body - Colossus Torso & Arms
    const bossBob = Math.sin(time * 2) * 3;
    const bodyY = y + bossBob;

    // Torso
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 12, bodyY + 20, w - 24, h - 26);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 16, bodyY + 24, w - 32, h - 34);

    // Stone Chest Rune Crest
    ctx.fillStyle = shieldActive ? '#06b6d4' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(cx, bodyY + 30);
    ctx.lineTo(cx + 12, bodyY + 44);
    ctx.lineTo(cx, bodyY + 56);
    ctx.lineTo(cx - 12, bodyY + 44);
    ctx.closePath();
    ctx.fill();

    // Colossal Head
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 18, bodyY + 2, 36, 26);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 14, bodyY, 28, 6); // Crown

    // Glowing Rune Eye Visor
    ctx.fillStyle = state === 'stunned' ? '#64748b' : (shieldActive ? '#22d3ee' : '#f59e0b');
    ctx.fillRect(cx - 12, bodyY + 12, 10, 4);
    ctx.fillRect(cx + 2, bodyY + 12, 10, 4);

    // Floating Stone Fists
    const leftFistX = x - 12 + Math.sin(time * 3) * 4;
    const leftFistY = bodyY + 36 + Math.cos(time * 3) * 6;
    const rightFistX = x + w - 12 + Math.sin(time * 3 + Math.PI) * 4;
    const rightFistY = bodyY + 36 + Math.cos(time * 3 + Math.PI) * 6;

    ctx.fillStyle = '#475569';
    ctx.fillRect(leftFistX, leftFistY, 20, 20);
    ctx.fillRect(rightFistX, rightFistY, 20, 20);

    // Shield Aura if active
    if (shieldActive) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy + bossBob, w / 2 + 16 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();

      // Shield Hex / Rune Sparks
      for (let i = 0; i < 4; i++) {
        const sa = time * 2 + (i * Math.PI / 2);
        const sx = cx + Math.cos(sa) * (w / 2 + 16);
        const sy = cy + bossBob + Math.sin(sa) * (w / 2 + 16);
        ctx.fillStyle = '#a5f3fc';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
      }
    } else if (state === 'stunned') {
      // Dizzy Stars above head
      for (let s = 0; s < 3; s++) {
        const starAngle = time * 5 + (s * Math.PI * 2 / 3);
        const starX = cx + Math.cos(starAngle) * 22;
        const starY = bodyY - 6 + Math.sin(starAngle) * 6;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(starX - 2, starY - 2, 4, 4);
      }
    }

    // Health Bar directly above boss
    const barW = 80;
    const barH = 6;
    const barX = cx - barW / 2;
    const barY = y - 18;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = shieldActive ? '#0284c7' : '#ef4444';
    ctx.fillRect(barX, barY, (health / maxHealth) * barW, barH);

    ctx.restore();
  }

  // Draw Ancient Monolith Obelisk
  public static drawMonolith(ctx: CanvasRenderingContext2D, monolith: { x: number; y: number; isSolved: boolean }, time: number) {
    ctx.save();
    const { x, y, isSolved } = monolith;
    const w = 32;
    const h = 50;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x - 2, y + h - 4, w + 4, 6);

    // Stone Obelisk
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 14);
    ctx.lineTo(x + w - 4, y + h);
    ctx.lineTo(x + 4, y + h);
    ctx.lineTo(x, y + 14);
    ctx.closePath();
    ctx.fill();

    // Obelisk Face
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 2);
    ctx.lineTo(x + w - 4, y + 14);
    ctx.lineTo(x + w - 8, y + h - 2);
    ctx.lineTo(x + 8, y + h - 2);
    ctx.lineTo(x + 4, y + 14);
    ctx.closePath();
    ctx.fill();

    // Pulsing Ancient Inscriptions
    const pulse = Math.sin(time * 3) * 0.3 + 0.7;
    ctx.fillStyle = isSolved ? `rgba(16, 185, 129, ${pulse})` : `rgba(6, 182, 212, ${pulse})`;

    ctx.fillRect(x + w / 2 - 2, y + 16, 4, 4);
    ctx.fillRect(x + w / 2 - 4, y + 23, 8, 3);
    ctx.fillRect(x + w / 2 - 2, y + 29, 4, 6);
    ctx.fillRect(x + w / 2 - 5, y + 38, 10, 3);

    // E Prompt above if not solved
    if (!isSolved) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] Read', x + w / 2, y - 8 + Math.sin(time * 4) * 2);
    }

    ctx.restore();
  }

  // Draw Rotatable Mirror Stand (32x32 stone pedestal with angled reflective glass)
  public static drawMirrorStand(ctx: CanvasRenderingContext2D, mirror: MirrorStand, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, angle, isHit } = mirror;
    const cx = x + w / 2;
    const cy = y + h / 2;

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 3, w / 2 - 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carved Stone Base Pedestal
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 4, y + h - 10, w - 8, 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 6, y + h - 12, w - 12, 3);

    // Directional notch on base
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - 1, y + h - 8, 2, 4);

    // Mirror Frame & Glass (Rotated based on angle: 0, 90, 180, 270)
    ctx.translate(cx, cy - 2);
    ctx.rotate((angle * Math.PI) / 180);

    // Mirror metallic frame
    ctx.fillStyle = isHit ? '#0284c7' : '#1e293b';
    ctx.fillRect(-11, -11, 22, 22);

    // Reflective Beveled Glass surface
    const glassGrad = ctx.createLinearGradient(-8, -8, 8, 8);
    if (isHit) {
      glassGrad.addColorStop(0, '#bae6fd');
      glassGrad.addColorStop(0.5, '#38bdf8');
      glassGrad.addColorStop(1, '#0284c7');
    } else {
      glassGrad.addColorStop(0, '#f8fafc');
      glassGrad.addColorStop(0.5, '#94a3b8');
      glassGrad.addColorStop(1, '#475569');
    }
    ctx.fillStyle = glassGrad;
    ctx.fillRect(-8, -8, 16, 16);

    // 45-degree internal diagonal reflector line
    ctx.strokeStyle = isHit ? '#ffffff' : '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(6, 6);
    ctx.stroke();

    // Light sheen glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(-5, -5, 3, 3);

    ctx.restore();

    // Rotate indicator prompt [E]
    ctx.save();
    ctx.fillStyle = isHit ? '#38bdf8' : '#fbbf24';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${angle}° [E]`, cx, y - 6);
    ctx.restore();
  }

  // Draw Laser Beam Emitter Pillar
  public static drawBeamEmitter(ctx: CanvasRenderingContext2D, emitter: BeamEmitter, time: number) {
    ctx.save();
    const { x, y, direction, isActive } = emitter;
    const w = 32;
    const h = 32;
    const cx = x + w / 2;
    const cy = y + h / 2;

    // Stone Pillar Mount
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);

    // Brass/Bronze Lens Rim
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Core Lens
    if (isActive) {
      const pulse = Math.sin(time * 8) * 2;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy, 4 + pulse * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 2, 2);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Beam Receiver Crystal Pedestal
  public static drawBeamReceiver(ctx: CanvasRenderingContext2D, receiver: BeamReceiver, time: number) {
    ctx.save();
    const { x, y, width: w, height: h, isActivated } = receiver;
    const cx = x + w / 2;
    const cy = y + h / 2;

    // Pedestal
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 2, y + h - 8, w - 4, 8);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 4, y + 8, w - 8, h - 16);

    // Crystal Prism
    const crystalY = cy - 4 + Math.sin(time * 3) * (isActivated ? 3 : 1);
    ctx.fillStyle = isActivated ? '#38bdf8' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(cx, crystalY - 9);
    ctx.lineTo(cx + 7, crystalY);
    ctx.lineTo(cx, crystalY + 9);
    ctx.lineTo(cx - 7, crystalY);
    ctx.closePath();
    ctx.fill();

    // Active power aura & sparks
    if (isActivated) {
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, crystalY, 12 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, crystalY - 1, 2, 2);
    }

    ctx.restore();
  }

  // Draw Animated Laser Energy Beam
  public static drawLaserBeam(ctx: CanvasRenderingContext2D, path: Array<{ x: number; y: number }>, time: number) {
    if (path.length < 2) return;
    ctx.save();

    // 1. Soft Outer Cyan Glow
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.lineWidth = 8 + Math.sin(time * 16) * 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();

    // 2. Bright Cyan Beam Body
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();

    // 3. Ultra-hot White Beam Core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
      ctx.lineTo(path[i].x, path[i].y);
    }
    ctx.stroke();

    // 4. Collision/Reflection Sparks at every corner
    for (let i = 1; i < path.length; i++) {
      const pt = path[i];
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4 + Math.sin(time * 20 + i) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Draw Echo Character Portrait (64x64 floating wisp with 4 speaking pulsation frames)
  public static drawEchoPortrait(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number = 64,
    frame: number = 0,
    time: number = 0
  ) {
    ctx.save();
    const cx = x + size / 2;
    const cy = y + size / 2;

    // Frame parameters: 0 = idle, 1 = swell, 2 = speak/open, 3 = bright bloom
    const pulsation = [1.0, 1.12, 1.25, 1.18][frame % 4] || 1.0;
    const coreRadius = (size * 0.22) * pulsation;

    // Background circle shadow
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Outer ethereal aura gradient
    const auraGrad = ctx.createRadialGradient(cx, cy, coreRadius * 0.4, cx, cy, size * 0.46);
    auraGrad.addColorStop(0, 'rgba(103, 232, 249, 0.9)');
    auraGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.4)');
    auraGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Center spirit orb body
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
    ctx.fill();

    // Inner highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - coreRadius * 0.25, cy - coreRadius * 0.25, coreRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Cute facial eyes: blink / speak expression
    ctx.fillStyle = '#082f49';
    const eyeSpacing = coreRadius * 0.45;
    const eyeY = cy - 1;
    if (frame === 2) {
      // Happy singing / speaking curve
      ctx.fillRect(cx - eyeSpacing - 2, eyeY - 2, 4, 3);
      ctx.fillRect(cx + eyeSpacing - 2, eyeY - 2, 4, 3);
      // Small happy mouth
      ctx.fillRect(cx - 1.5, cy + 4, 3, 2);
    } else {
      ctx.fillRect(cx - eyeSpacing - 2, eyeY - 2, 3, 4);
      ctx.fillRect(cx + eyeSpacing - 1, eyeY - 2, 3, 4);
    }

    // Swirling fairy spark particles
    for (let i = 0; i < 4; i++) {
      const angle = time * 3 + (i * Math.PI) / 2;
      const dist = coreRadius + 6 + Math.sin(time * 5 + i) * 3;
      const sx = cx + Math.cos(angle) * dist;
      const sy = cy + Math.sin(angle) * dist;
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }

    ctx.restore();
  }

  // Draw Ordo the Skull Merchant Portrait (64x64 cute pixel skull with backpack & eye flash)
  public static drawOrdoPortrait(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number = 64,
    isNodding: boolean = false,
    isHappyFlash: boolean = false,
    time: number = 0
  ) {
    ctx.save();
    const cx = x + size / 2;
    const cy = y + size / 2 + (isNodding ? Math.sin(time * 12) * 2.5 : 0);

    // Background circle container
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(cx, y + size / 2, size * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // 1. Patched Leather Explorer Backpack behind skull
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - 24, cy - 10, 14, 26);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 22, cy - 8, 10, 8); // Bedroll
    // Brass buckle
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 21, cy + 6, 4, 4);

    // 2. Skull Cranium
    ctx.fillStyle = '#fef3c7'; // Bone ivory
    ctx.beginPath();
    ctx.arc(cx + 3, cy - 4, 16, 0, Math.PI * 2);
    ctx.fill();

    // Brow ridge
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(cx - 10, cy - 10, 26, 5);

    // 3. Cheekbones & Maxilla
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(cx - 6, cy + 4, 20, 11);

    // Teeth / Jaw
    ctx.fillStyle = '#e2e8f0';
    for (let t = 0; t < 4; t++) {
      ctx.fillRect(cx - 4 + t * 4, cy + 9, 3, 6);
    }
    // Tooth gaps
    ctx.fillStyle = '#0f172a';
    for (let t = 0; t < 3; t++) {
      ctx.fillRect(cx - 1 + t * 4, cy + 10, 1, 5);
    }

    // 4. Large Eye Sockets
    ctx.fillStyle = '#0c0a09';
    ctx.beginPath();
    ctx.ellipse(cx - 3, cy - 3, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 9, cy - 3, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nasal cavity
    ctx.fillStyle = '#0c0a09';
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy + 2);
    ctx.lineTo(cx + 1, cy + 6);
    ctx.lineTo(cx + 5, cy + 6);
    ctx.closePath();
    ctx.fill();

    // Eye Lights: Calm amber glow vs Greedy/Happy bright spark
    if (isHappyFlash || Math.sin(time * 5) > 0.6) {
      // Golden eye gleam
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 4, cy - 4, 3, 3);
      ctx.fillRect(cx + 8, cy - 4, 3, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 3, cy - 3, 1, 1);
      ctx.fillRect(cx + 9, cy - 3, 1, 1);

      // Gold sparkle star at side
      ctx.fillStyle = '#fde047';
      ctx.fillRect(cx + 18, cy + 6, 4, 4);
      ctx.fillRect(cx + 17, cy + 7, 6, 2);
    } else {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(cx - 4, cy - 3, 2, 2);
      ctx.fillRect(cx + 8, cy - 3, 2, 2);
    }

    ctx.restore();
  }

  // Draw In-Game World Sprite for Ordo the Skull Merchant
  public static drawOrdoNPC(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
    ctx.save();
    // Merchant woven rug on floor
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(x - 6, y + 14, 44, 20);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x - 4, y + 16, 40, 16);
    // Fringe
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 6, y + 15, 2, 18);
    ctx.fillRect(x + 36, y + 15, 2, 18);

    // Ancient Relics displayed on rug
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 1, y + 20, 5, 5); // Blue gem
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 24, y + 22, 6, 4); // Gold ingot
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(x + 12, y + 25, 4, 4); // Purple rune

    // Ordo sitting figure
    const bob = Math.sin(time * 3) * 1.5;
    this.drawOrdoPortrait(ctx, x + 4, y - 6 + bob, 28, false, false, time);

    // Shop prompt [E]
    ctx.fillStyle = '#fbbf24';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[E] Trade', x + 16, y - 10 + bob);

    ctx.restore();
  }

  // Draw 32x32 Unique Skill Tree Icons
  public static drawSkillIcon(
    ctx: CanvasRenderingContext2D,
    skillKey: string,
    x: number,
    y: number,
    size: number = 32,
    isUnlocked: boolean = false,
    isHovered: boolean = false
  ) {
    ctx.save();

    // Outer Beveled Slate Frame
    ctx.fillStyle = isUnlocked ? '#1e3a5f' : '#0f172a';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = isUnlocked ? '#38bdf8' : (isHovered ? '#f59e0b' : '#334155');
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, size, size);

    const cx = x + size / 2;
    const cy = y + size / 2;

    switch (skillKey) {
      case 'explorersLens': {
        // Brass bezel ring + glowing cyan mystic glass
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isUnlocked ? '#38bdf8' : '#0284c7';
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 2.5, cy - 2.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'secretSensor': {
        // Cracked stone wall with blue energy beams revealing chest
        ctx.fillStyle = '#475569';
        ctx.fillRect(x + 5, y + 5, size - 10, size - 10);

        // Cracks
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 8);
        ctx.lineTo(cx, cy);
        ctx.lineTo(x + size - 8, y + 8);
        ctx.stroke();

        // Mini chest in center
        ctx.fillStyle = '#92400e';
        ctx.fillRect(cx - 5, cy - 1, 10, 7);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx - 2, cy + 1, 4, 3);
        break;
      }
      case 'featherRoll': {
        // Winged boot icon
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 8);
        ctx.lineTo(cx + 2, cy - 8);
        ctx.lineTo(cx + 3, cy + 3);
        ctx.lineTo(cx + 8, cy + 4);
        ctx.lineTo(cx + 8, cy + 8);
        ctx.lineTo(cx - 5, cy + 8);
        ctx.closePath();
        ctx.fill();

        // Glowing cyan wing feathers
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy - 6);
        ctx.lineTo(cx - 10, cy - 10);
        ctx.lineTo(cx - 3, cy - 1);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'sphereDash': {
        // Runner silhouette with cyan speed blur circle
        ctx.fillStyle = isUnlocked ? '#0284c7' : '#1e293b';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();

        // Runner body
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(cx + 2, cy - 4, 2.5, 0, Math.PI * 2); // Head
        ctx.fill();
        ctx.fillRect(cx - 1, cy - 1, 5, 5); // Torso
        ctx.fillRect(cx - 4, cy + 4, 4, 3); // Left foot
        ctx.fillRect(cx + 3, cy + 2, 4, 4); // Right foot

        // Motion speedlines
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 9, cy - 4);
        ctx.lineTo(cx - 3, cy - 4);
        ctx.moveTo(cx - 10, cy);
        ctx.lineTo(cx - 4, cy);
        ctx.moveTo(cx - 8, cy + 4);
        ctx.lineTo(cx - 2, cy + 4);
        ctx.stroke();
        break;
      }
      case 'insightEcho': {
        // Thought bubble containing Echo's face
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(cx, cy - 1, 9, 0, Math.PI * 2);
        ctx.fill();

        // Bubble dots
        ctx.beginPath();
        ctx.arc(cx - 6, cy + 8, 2, 0, Math.PI * 2);
        ctx.arc(cx - 8, cy + 11, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Echo face
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(cx, cy - 1, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 3, cy - 2, 2, 2);
        ctx.fillRect(cx + 1, cy - 2, 2, 2);
        break;
      }
      case 'aetherExtend': {
        // Glowing mana hand channeling into pip bar
        ctx.fillStyle = '#38bdf8';
        // Palm
        ctx.fillRect(cx - 4, cy - 5, 8, 6);
        // Fingers
        ctx.fillRect(cx - 4, cy - 9, 2, 4);
        ctx.fillRect(cx - 1, cy - 10, 2, 5);
        ctx.fillRect(cx + 2, cy - 9, 2, 4);
        ctx.fillRect(cx + 5, cy - 6, 2, 3);

        // Core mana burst
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 1, cy - 3, 2, 2);

        // Energy Pip Bar beneath
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 6, cy + 5, size - 12, 5);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(x + 7, cy + 6, size - 14, 3);
        break;
      }
    }

    ctx.restore();
  }

  // Draw Modular Runic Stone Box with Golden Corner Brackets
  public static drawRunicBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    title?: string
  ) {
    ctx.save();

    // 1. Carved Stone Background
    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(x, y, w, h);

    // 2. Stone Border with blue runic filigree
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    // Cyan Runic Inscriptions on top & bottom bars
    ctx.fillStyle = '#0284c7';
    ctx.font = '8px monospace';
    const runes = 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛋ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛟ ᛞ';
    ctx.fillText(runes.slice(0, Math.floor(w / 14)), x + 16, y + 10);
    ctx.fillText(runes.slice(0, Math.floor(w / 14)), x + 16, y + h - 6);

    // 3. Golden Corner Brackets
    const bLen = 12;
    ctx.fillStyle = '#f59e0b';
    // Top-left
    ctx.fillRect(x, y, bLen, 3);
    ctx.fillRect(x, y, 3, bLen);
    // Top-right
    ctx.fillRect(x + w - bLen, y, bLen, 3);
    ctx.fillRect(x + w - 3, y, 3, bLen);
    // Bottom-left
    ctx.fillRect(x, y + h - 3, bLen, 3);
    ctx.fillRect(x, y + h - bLen, 3, bLen);
    // Bottom-right
    ctx.fillRect(x + w - bLen, y + h - 3, bLen, 3);
    ctx.fillRect(x + w - 3, y + h - bLen, 3, bLen);

    // Title if present
    if (title) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(title, x + 18, y + 24);
    }

    ctx.restore();
  }
}
