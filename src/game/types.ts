/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameState = 
  | 'START_MENU' 
  | 'PLAYING' 
  | 'DIALOGUE' 
  | 'UPGRADE_MENU' 
  | 'STAGE_TRANSITION' 
  | 'GAME_OVER' 
  | 'VICTORY';

export type Facing = 'down' | 'up' | 'left' | 'right';

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  speed: number;
  facing: Facing;
  health: number;
  maxHealth: number;
  coins: number;
  isDashing: boolean;
  dashTimer: number;
  dashDuration: number;
  dashCooldown: number;
  dashCooldownTimer: number;
  invulnerableTimer: number;
  isMoving: boolean;
  animFrame: number;
  animTimer: number;
  trail: Array<{ x: number; y: number; facing: Facing; alpha: number }>;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  shape?: 'pixel' | 'spark' | 'smoke' | 'ring';
}

export interface SpikeTrap {
  x: number;
  y: number;
  width: number;
  height: number;
  state: 'down' | 'warning' | 'active';
  timer: number;
  warningDuration: number;
  activeDuration: number;
  downDuration: number;
}

export interface PushBlock {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  targetX: number;
  targetY: number;
  isMoving: boolean;
}

export interface PressurePlate {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isPressed: boolean;
  isOccupied?: boolean;
  color: string;
  glyph: string;
  orderIndex?: number;
}

export interface FallingTile {
  x: number;
  y: number;
  width: number;
  height: number;
  state: 'solid' | 'shaking' | 'fallen';
  shakeTimer: number;
  respawnTimer: number;
}

export interface FireVent {
  x: number;
  y: number;
  width: number;
  height: number;
  isActive: boolean;
  timer: number;
  cycleTime: number;
  isBlocked: boolean;
}

export interface MirrorStand {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  // Rotation angle in degrees:
  // 0: reflects from Left to Up, or Down to Right
  // 90: reflects from Left to Down, or Up to Right
  // 180: reflects from Right to Down, or Up to Left
  // 270: reflects from Right to Up, or Down to Left
  angle: 0 | 90 | 180 | 270;
  isHit?: boolean;
}

export interface BeamEmitter {
  id: string;
  x: number;
  y: number;
  direction: 'right' | 'down' | 'left' | 'up';
  isActive: boolean;
}

export interface BeamReceiver {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isActivated: boolean;
}

export interface MovingPlatform {
  x: number;
  y: number;
  width: number;
  height: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  direction: 1 | -1;
}

export interface SentryHazard {
  x: number;
  y: number;
  angle: number;
  rotationSpeed: number;
  range: number;
  pulseTimer: number;
  width: number;
  height: number;
}

export interface Boss {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  shieldActive: boolean;
  state: 'idle' | 'telegraph' | 'slam' | 'beam' | 'stunned';
  stateTimer: number;
  attackCooldown: number;
  targetPoint?: { x: number; y: number };
  shockwaves: Array<{ x: number; y: number; radius: number; maxRadius: number; speed: number }>;
  debrisList: Array<{ x: number; y: number; timer: number; hasFallen: boolean }>;
  facing: Facing;
}

export interface Chest {
  id: string;
  x: number;
  y: number;
  isOpen: boolean;
  coins: number;
}

export interface DialogueChoice {
  text: string;
  isCorrect?: boolean;
  response: string;
}

export interface DialogueData {
  speaker: string;
  avatar: 'echo' | 'ordo' | 'monolith' | 'ancient' | 'boss';
  text: string;
  choices?: DialogueChoice[];
  onComplete?: () => void;
}

export interface SkillTree {
  // Exploration Branch
  explorersLens: boolean; // Highlights secrets, cracks, hidden mechanisms
  secretSensor: boolean; // Chimes when near chests & hidden rooms
  // Mobility Branch
  featherRoll: boolean; // +40% dash distance, faster cooldown, afterimages
  sphereDash: boolean; // Dash emits a kinetic shockwave that deflects hazards
  // Wisdom Branch
  insightEcho: boolean; // Echo alerts player before trap triggers & gives puzzle hints
  aetherExtend: boolean; // Increases Max Health +1 & rapid dash stamina
  ancientSight?: boolean; // Backwards compatible alias for explorersLens
}

export interface StageData {
  id: number;
  title: string;
  subtitle: string;
  width: number;
  height: number;
  playerSpawn: { x: number; y: number };
  walls: Array<{ x: number; y: number; w: number; h: number }>;
  waterTiles: Array<{ x: number; y: number; w: number; h: number }>;
  spikeTraps: SpikeTrap[];
  fallingTiles: FallingTile[];
  fireVents: FireVent[];
  pushBlocks: PushBlock[];
  pressurePlates: PressurePlate[];
  mirrors?: MirrorStand[];
  emitters?: BeamEmitter[];
  receivers?: BeamReceiver[];
  movingPlatforms: MovingPlatform[];
  sentries: SentryHazard[];
  chests: Chest[];
  exitDoor: { x: number; y: number; w: number; h: number; isOpen: boolean };
  monolith?: { x: number; y: number; dialogue: DialogueData; isSolved: boolean };
  echoNPC?: { x: number; y: number; dialogue: DialogueData };
  ordoNPC?: { x: number; y: number; dialogue: DialogueData };
  boss?: Boss;
}
