/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StageData } from './types';
import { Language, I18N } from './i18n';

export const createStage1 = (lang: Language = 'ko'): StageData => {
  const t = I18N[lang];
  return {
    id: 1,
    title: t.stages.s1Title,
    subtitle: t.stages.s1Subtitle,
    width: 800,
    height: 600,
    playerSpawn: { x: 80, y: 300 },
    walls: [
      // Outer boundaries
      { x: 0, y: 0, w: 800, h: 40 },
      { x: 0, y: 560, w: 800, h: 40 },
      { x: 0, y: 0, w: 40, h: 600 },
      { x: 760, y: 0, w: 40, h: 240 },
      { x: 760, y: 360, w: 40, h: 240 },

      // Interior ruin pillars
      { x: 220, y: 120, w: 40, h: 100 },
      { x: 220, y: 380, w: 40, h: 100 },
      { x: 480, y: 160, w: 40, h: 80 },
      { x: 480, y: 360, w: 40, h: 80 },
    ],
    waterTiles: [],
    // Spike traps demonstrating timing and dash invulnerability
    spikeTraps: [
      {
        x: 220,
        y: 260,
        width: 40,
        height: 80,
        state: 'down',
        timer: 0,
        warningDuration: 1.0,
        activeDuration: 1.4,
        downDuration: 2.0,
      },
      {
        x: 340,
        y: 180,
        width: 40,
        height: 40,
        state: 'down',
        timer: 0.8,
        warningDuration: 0.8,
        activeDuration: 1.2,
        downDuration: 1.8,
      },
      {
        x: 340,
        y: 380,
        width: 40,
        height: 40,
        state: 'down',
        timer: 1.4,
        warningDuration: 0.8,
        activeDuration: 1.2,
        downDuration: 1.8,
      },
    ],
    fallingTiles: [
      { x: 280, y: 280, width: 40, height: 40, state: 'solid', shakeTimer: 0, respawnTimer: 0 }
    ],
    fireVents: [],
    pushBlocks: [],
    // 3-Rune Candle Order Puzzle: Inscription says "First honor the Sun (Gold), then the Moon (Cyan), finally the Star (Purple)"
    pressurePlates: [
      {
        id: 'rune_sun',
        x: 580,
        y: 140,
        width: 44,
        height: 44,
        isPressed: false,
        color: '#f59e0b',
        glyph: lang === 'ko' ? '☀ 태양' : (lang === 'ja' ? '☀ 太陽' : '☀ Sun'),
        orderIndex: 0,
      },
      {
        id: 'rune_moon',
        x: 660,
        y: 280,
        width: 44,
        height: 44,
        isPressed: false,
        color: '#06b6d4',
        glyph: lang === 'ko' ? '☽ 달' : (lang === 'ja' ? '☽ 月' : '☽ Moon'),
        orderIndex: 1,
      },
      {
        id: 'rune_star',
        x: 580,
        y: 420,
        width: 44,
        height: 44,
        isPressed: false,
        color: '#a855f7',
        glyph: lang === 'ko' ? '★ 별' : (lang === 'ja' ? '★ 星' : '★ Star'),
        orderIndex: 2,
      },
    ],
    movingPlatforms: [],
    sentries: [],
    chests: [
      { id: 'chest_s1', x: 120, y: 120, isOpen: false, coins: 25 },
      { id: 'chest_s1_b', x: 340, y: 480, isOpen: false, coins: 15 },
    ],
    exitDoor: { x: 760, y: 240, w: 40, h: 120, isOpen: false },
    echoNPC: {
      x: 120,
      y: 260,
      dialogue: {
        speaker: t.dialogues.speakerEcho,
        avatar: 'echo',
        text: t.dialogues.echoStage1,
      },
    },
    monolith: {
      x: 440,
      y: 70,
      isSolved: false,
      dialogue: {
        speaker: t.dialogues.speakerStele,
        avatar: 'monolith',
        text: t.dialogues.monolithStage1,
      },
    },
  };
};

export const createStage2 = (lang: Language = 'ko'): StageData => {
  const t = I18N[lang];
  return {
    id: 2,
    title: t.stages.s2Title,
    subtitle: t.stages.s2Subtitle,
    width: 900,
    height: 640,
    playerSpawn: { x: 80, y: 320 },
    walls: [
      // Outer boundaries
      { x: 0, y: 0, w: 900, h: 40 },
      { x: 0, y: 600, w: 900, h: 40 },
      { x: 0, y: 0, w: 40, h: 640 },
      { x: 860, y: 0, w: 40, h: 260 },
      { x: 860, y: 380, w: 40, h: 260 },

      // Water channel dividing walls
      { x: 260, y: 40, w: 40, h: 180 },
      { x: 260, y: 420, w: 40, h: 180 },
      { x: 560, y: 120, w: 40, h: 200 },
      { x: 560, y: 400, w: 40, h: 120 },
    ],
    // Water canals where player falls if stepping without platforms/dash
    waterTiles: [
      { x: 300, y: 40, w: 260, h: 160 },
      { x: 300, y: 440, w: 260, h: 160 },
      { x: 600, y: 160, w: 80, h: 320 },
    ],
    spikeTraps: [
      {
        x: 160,
        y: 200,
        width: 40,
        height: 40,
        state: 'down',
        timer: 0.5,
        warningDuration: 0.8,
        activeDuration: 1.2,
        downDuration: 1.6,
      },
      {
        x: 160,
        y: 400,
        width: 40,
        height: 40,
        state: 'down',
        timer: 1.2,
        warningDuration: 0.8,
        activeDuration: 1.2,
        downDuration: 1.6,
      },
    ],
    fallingTiles: [
      { x: 380, y: 260, width: 40, height: 40, state: 'solid', shakeTimer: 0, respawnTimer: 0 },
      { x: 440, y: 320, width: 40, height: 40, state: 'solid', shakeTimer: 0, respawnTimer: 0 },
      { x: 380, y: 380, width: 40, height: 40, state: 'solid', shakeTimer: 0, respawnTimer: 0 },
    ],
    fireVents: [
      // Fire vent blocking corridor that can be covered by pushblock
      {
        x: 720,
        y: 300,
        width: 40,
        height: 40,
        isActive: true,
        timer: 0,
        cycleTime: 2.5,
        isBlocked: false,
      },
    ],
    pushBlocks: [
      // Block to push onto fire vent or heavy switch
      {
        id: 'block_water_1',
        x: 620,
        y: 300,
        width: 40,
        height: 40,
        targetX: 620,
        targetY: 300,
        isMoving: false,
      },
      {
        id: 'block_water_2',
        x: 180,
        y: 300,
        width: 40,
        height: 40,
        targetX: 180,
        targetY: 300,
        isMoving: false,
      },
    ],
    pressurePlates: [
      {
        id: 'plate_heavy_switch',
        x: 780,
        y: 180,
        width: 44,
        height: 44,
        isPressed: false,
        color: '#10b981',
        glyph: lang === 'ko' ? '⚙ 육중' : (lang === 'ja' ? '⚙ 重量' : '⚙ Heavy'),
      },
    ],
    // Rotatable Mirror & Laser Emitter Puzzle Mechanics
    emitters: [
      {
        id: 'emitter_s2',
        x: 260,
        y: 380,
        direction: 'right',
        isActive: true,
      },
    ],
    mirrors: [
      {
        id: 'mirror_s2_1',
        x: 440,
        y: 380,
        width: 32,
        height: 32,
        angle: 0, // Starts at 0, user rotates with [E] to 90 to bounce laser downwards!
      },
      {
        id: 'mirror_s2_2',
        x: 440,
        y: 500,
        width: 32,
        height: 32,
        angle: 180, // Starts at 180, user rotates to 0 to bounce laser rightwards towards receiver!
      },
    ],
    receivers: [
      {
        id: 'receiver_s2',
        x: 520,
        y: 500,
        width: 32,
        height: 32,
        isActivated: false,
      },
    ],
    movingPlatforms: [
      {
        x: 320,
        y: 80,
        width: 60,
        height: 40,
        startX: 320,
        startY: 80,
        endX: 480,
        endY: 80,
        progress: 0,
        speed: 1.2,
        direction: 1,
      },
    ],
    sentries: [
      // Patrolling guardian sentry beam
      {
        x: 420,
        y: 320,
        angle: 0,
        rotationSpeed: 0.8,
        range: 130,
        pulseTimer: 0,
        width: 24,
        height: 24,
      },
    ],
    chests: [
      { id: 'chest_s2_a', x: 480, y: 500, isOpen: false, coins: 30 },
      { id: 'chest_s2_b', x: 780, y: 500, isOpen: false, coins: 20 },
      { id: 'chest_s2_secret', x: 560, y: 500, isOpen: false, coins: 45 },
    ],
    exitDoor: { x: 860, y: 260, w: 40, h: 120, isOpen: false },
    echoNPC: {
      x: 100,
      y: 220,
      dialogue: {
        speaker: t.dialogues.speakerEcho,
        avatar: 'echo',
        text: t.dialogues.echoStage2,
      },
    },
    // Ordo the Skull Merchant in a cozy safe dry alcove
    ordoNPC: {
      x: 200,
      y: 120,
      dialogue: {
        speaker: t.dialogues.speakerOrdo,
        avatar: 'ordo',
        text: t.dialogues.ordoGreeting,
      },
    },
    monolith: {
      x: 760,
      y: 70,
      isSolved: false,
      dialogue: {
        speaker: t.dialogues.speakerMonolith,
        avatar: 'monolith',
        text: t.dialogues.monolithStage2Question,
        choices: [
          {
            text: t.dialogues.monolithStage2Choice1,
            isCorrect: false,
            response: t.dialogues.monolithStage2RespWrong1,
          },
          {
            text: t.dialogues.monolithStage2Choice2,
            isCorrect: true,
            response: t.dialogues.monolithStage2RespCorrect,
          },
          {
            text: t.dialogues.monolithStage2Choice3,
            isCorrect: false,
            response: t.dialogues.monolithStage2RespWrong2,
          },
        ],
      },
    },
  };
};

export const createStage3 = (lang: Language = 'ko'): StageData => {
  const t = I18N[lang];
  return {
    id: 3,
    title: t.stages.s3Title,
    subtitle: t.stages.s3Subtitle,
    width: 960,
    height: 700,
    playerSpawn: { x: 480, y: 580 },
    walls: [
      // Outer grand arena boundary
      { x: 0, y: 0, w: 960, h: 40 },
      { x: 0, y: 660, w: 960, h: 40 },
      { x: 0, y: 0, w: 40, h: 700 },
      { x: 920, y: 0, w: 40, h: 700 },

      // Arena corner pillars
      { x: 160, y: 140, w: 50, h: 50 },
      { x: 750, y: 140, w: 50, h: 50 },
      { x: 160, y: 480, w: 50, h: 50 },
      { x: 750, y: 480, w: 50, h: 50 },
    ],
    waterTiles: [],
    spikeTraps: [
      {
        x: 320,
        y: 440,
        width: 40,
        height: 40,
        state: 'down',
        timer: 0,
        warningDuration: 0.9,
        activeDuration: 1.3,
        downDuration: 1.8,
      },
      {
        x: 600,
        y: 440,
        width: 40,
        height: 40,
        state: 'down',
        timer: 0.9,
        warningDuration: 0.9,
        activeDuration: 1.3,
        downDuration: 1.8,
      },
    ],
    fallingTiles: [],
    fireVents: [],
    pushBlocks: [],
    // 4 Quadrant Floor Runes around arena to disable Aethelgard's shield
    pressurePlates: [
      {
        id: 'boss_rune_nw',
        x: 260,
        y: 200,
        width: 48,
        height: 48,
        isPressed: false,
        color: '#06b6d4',
        glyph: 'NW',
      },
      {
        id: 'boss_rune_ne',
        x: 660,
        y: 200,
        width: 48,
        height: 48,
        isPressed: false,
        color: '#06b6d4',
        glyph: 'NE',
      },
      {
        id: 'boss_rune_sw',
        x: 260,
        y: 460,
        width: 48,
        height: 48,
        isPressed: false,
        color: '#06b6d4',
        glyph: 'SW',
      },
      {
        id: 'boss_rune_se',
        x: 660,
        y: 460,
        width: 48,
        height: 48,
        isPressed: false,
        color: '#06b6d4',
        glyph: 'SE',
      },
    ],
    movingPlatforms: [],
    sentries: [],
    chests: [
      { id: 'chest_boss_1', x: 80, y: 80, isOpen: false, coins: 40 },
      { id: 'chest_boss_2', x: 820, y: 80, isOpen: false, coins: 40 },
    ],
    exitDoor: { x: 440, y: 40, w: 80, h: 30, isOpen: false },
    echoNPC: {
      x: 480,
      y: 620,
      dialogue: {
        speaker: t.dialogues.speakerEcho,
        avatar: 'echo',
        text: t.dialogues.echoStage3,
      },
    },
    boss: {
      x: 430,
      y: 120,
      width: 100,
      height: 90,
      health: 100,
      maxHealth: 100,
      shieldActive: true,
      state: 'idle',
      stateTimer: 0,
      attackCooldown: 3.0,
      shockwaves: [],
      debrisList: [],
      facing: 'down',
    },
  };
};
