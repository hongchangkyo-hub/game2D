/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameState, Player, Particle, StageData, SkillTree, Facing, DialogueData } from './types';
import { createStage1, createStage2, createStage3 } from './stages';
import { SpriteRenderer } from './sprites';
import { sound } from './audio';
import { Language, I18N } from './i18n';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animId: number | null = null;
  private lastTime: number = 0;

  // State
  public state: GameState = 'START_MENU';
  public currentLanguage: Language = 'ko';
  public currentStageIndex: number = 1;
  public stage: StageData;
  public player: Player;
  public skills: SkillTree = {
    explorersLens: false,
    secretSensor: false,
    featherRoll: false,
    sphereDash: false,
    insightEcho: false,
    aetherExtend: false,
  };

  // Particles & Visuals
  private particles: Particle[] = [];
  private screenShake: number = 0;
  private camera = { x: 0, y: 0 };
  private timeSeconds: number = 0;
  public laserBeamPaths: Array<Array<{ x: number; y: number }>> = [];
  private secretSensorTimer: number = 0;

  // Sequence puzzle state (Stage 1)
  private currentRuneSequence: string[] = [];
  private runeResetCooldown: number = 0;

  // Interaction prompt & combat
  public interactionPrompt: string | null = null;
  private interactableAction: (() => void) | null = null;
  private strikeCooldownTimer: number = 0;

  // Active Dialogue
  public activeDialogue: DialogueData | null = null;
  public dialogueTextProgress: number = 0;
  public dialogueFullText: string = '';
  public isTyping: boolean = false;
  private typingTimer: number = 0;

  // Boss fight status
  public bossStunnedTimer: number = 0;
  public relicClaimed: boolean = false;

  // Keys & Pause
  public isPaused: boolean = false;
  private keys: { [key: string]: boolean } = {};
  private onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);
  private onKeyUpBound = (e: KeyboardEvent) => this.handleKeyUp(e);
  private onBlurBound = () => this.handleBlur();

  // External UI callbacks
  public onStateChange?: (state: GameState) => void;
  public onDialogueChange?: (dialogue: DialogueData | null, currentText: string, isDone: boolean) => void;
  public onStatsChange?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = 800;
    this.canvas.height = 540;
    this.ctx = canvas.getContext('2d')!;

    // Initial stage with Korean default
    this.stage = createStage1(this.currentLanguage);
    this.player = this.createInitialPlayer(this.stage.playerSpawn.x, this.stage.playerSpawn.y);

    this.bindInputs();
  }

  private createInitialPlayer(x: number, y: number): Player {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      width: 24,
      height: 28,
      speed: 3.2,
      facing: 'down',
      health: 5,
      maxHealth: 5,
      coins: 0,
      isDashing: false,
      dashTimer: 0,
      dashDuration: 0.18,
      dashCooldown: 0.45,
      dashCooldownTimer: 0,
      invulnerableTimer: 0,
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      trail: [],
    };
  }

  private bindInputs() {
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);
  }

  private handleBlur() {
    this.keys = {};
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    this.keys[e.key.toLowerCase()] = true;
    this.keys[e.code] = true;

    // Start game from start menu
    if (this.state === 'START_MENU') {
      if (e.code === 'Space' || e.code === 'Enter') {
        this.startGame();
        return;
      }
    }

    // Resume or close modals
    if (e.key.toLowerCase() === 'k') {
      if (this.state === 'PLAYING') {
        this.setState('UPGRADE_MENU');
      } else if (this.state === 'UPGRADE_MENU') {
        this.setState('PLAYING');
      }
      return;
    }

    if (e.key.toLowerCase() === 'm') {
      sound.toggleMute();
      this.notifyStats();
      return;
    }

    // Language cycle toggle with [L] key
    if (e.key.toLowerCase() === 'l') {
      const order: Language[] = ['ko', 'ja', 'en'];
      const nextIdx = (order.indexOf(this.currentLanguage) + 1) % order.length;
      this.setLanguage(order[nextIdx]);
      sound.playCoin();
      return;
    }

    // Interaction key [E] or Space during dialogue
    if (e.key.toLowerCase() === 'e') {
      if (this.state === 'DIALOGUE') {
        this.advanceDialogue();
      } else if (this.state === 'PLAYING' && !this.isPaused && this.interactableAction) {
        this.interactableAction();
      }
      return;
    }

    if (e.code === 'Space') {
      if (this.state === 'PLAYING' && !this.isPaused) {
        this.triggerDash();
      } else if (this.state === 'DIALOGUE') {
        this.advanceDialogue();
      } else if (this.state === 'GAME_OVER') {
        this.respawnAtCheckpoint();
      } else if (this.state === 'VICTORY') {
        this.restartFullGame();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.key.toLowerCase()] = false;
    this.keys[e.code] = false;
  }

  public startGame() {
    sound.startAmbient();
    this.setState('PLAYING');
  }

  public setState(newState: GameState) {
    if (newState !== 'PLAYING') {
      this.keys = {};
    }
    this.state = newState;
    if (this.onStateChange) {
      this.onStateChange(newState);
    }
  }

  public notifyStats() {
    if (this.onStatsChange) {
      this.onStatsChange();
    }
  }

  public start() {
    this.lastTime = performance.now();
    const loop = (timestamp: number) => {
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
      this.lastTime = timestamp;
      this.update(dt);
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    this.keys = {};
  }

  public triggerDash() {
    if (this.player.isDashing || this.player.dashCooldownTimer > 0) return;

    this.player.isDashing = true;
    this.player.dashTimer = this.skills.featherRoll ? 0.26 : 0.18;
    this.player.dashCooldownTimer = this.skills.featherRoll ? 0.32 : 0.45;
    this.player.invulnerableTimer = this.player.dashTimer + 0.08;

    sound.playDash();

    // Dash puff particles
    const particleColor = this.skills.sphereDash ? '#38bdf8' : (this.skills.featherRoll ? '#7dd3fc' : '#e2e8f0');
    for (let i = 0; i < 8; i++) {
      this.spawnParticle(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        particleColor,
        3.5,
        0.35
      );
    }

    // Sphere Dash kinetic shockwave
    if (this.skills.sphereDash) {
      this.triggerScreenShake(1.5);
      // Deflect / destroy any nearby boss debris
      if (this.stage.boss && this.stage.boss.debrisList) {
        for (const deb of this.stage.boss.debrisList) {
          const d = Math.hypot(this.player.x - deb.x, this.player.y - deb.y);
          if (d < 50 && !deb.hasFallen) {
            deb.hasFallen = true;
            this.spawnSparks(deb.x, deb.y, '#38bdf8');
          }
        }
      }
    }
  }

  public purchaseSkill(skillName: keyof SkillTree, cost: number): boolean {
    if (this.player.coins >= cost && !this.skills[skillName]) {
      this.player.coins -= cost;
      this.skills[skillName] = true;

      // Special bonuses upon acquiring certain skills
      if (skillName === 'aetherExtend') {
        this.player.maxHealth += 1;
        this.player.health = Math.min(this.player.maxHealth, this.player.health + 1);
      }

      sound.playChestOpen();
      this.notifyStats();
      return true;
    }
    return false;
  }

  public loadStage(stageIndex: number) {
    this.currentStageIndex = stageIndex;
    if (stageIndex === 1) this.stage = createStage1(this.currentLanguage);
    else if (stageIndex === 2) this.stage = createStage2(this.currentLanguage);
    else this.stage = createStage3(this.currentLanguage);

    this.player.x = this.stage.playerSpawn.x;
    this.player.y = this.stage.playerSpawn.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isDashing = false;
    this.player.invulnerableTimer = 0.5;
    this.currentRuneSequence = [];
    this.bossStunnedTimer = 0;
    this.relicClaimed = false;
    this.setState('PLAYING');
    this.notifyStats();
  }

  public setLanguage(lang: Language) {
    this.currentLanguage = lang;
    const t = I18N[lang];

    // Update current stage metadata and static dialogues in place
    if (this.currentStageIndex === 1) {
      this.stage.title = t.stages.s1Title;
      this.stage.subtitle = t.stages.s1Subtitle;
      if (this.stage.echoNPC) {
        this.stage.echoNPC.dialogue.speaker = t.dialogues.speakerEcho;
        this.stage.echoNPC.dialogue.text = t.dialogues.echoStage1;
      }
      if (this.stage.monolith) {
        this.stage.monolith.dialogue.speaker = t.dialogues.speakerStele;
        this.stage.monolith.dialogue.text = t.dialogues.monolithStage1;
      }
      if (this.stage.pressurePlates) {
        for (const p of this.stage.pressurePlates) {
          if (p.id === 'rune_sun') p.glyph = lang === 'ko' ? '☀ 태양' : (lang === 'ja' ? '☀ 太陽' : '☀ Sun');
          if (p.id === 'rune_moon') p.glyph = lang === 'ko' ? '☽ 달' : (lang === 'ja' ? '☽ 月' : '☽ Moon');
          if (p.id === 'rune_star') p.glyph = lang === 'ko' ? '★ 별' : (lang === 'ja' ? '★ 星' : '★ Star');
        }
      }
    } else if (this.currentStageIndex === 2) {
      this.stage.title = t.stages.s2Title;
      this.stage.subtitle = t.stages.s2Subtitle;
      if (this.stage.echoNPC) {
        this.stage.echoNPC.dialogue.speaker = t.dialogues.speakerEcho;
        this.stage.echoNPC.dialogue.text = t.dialogues.echoStage2;
      }
      if (this.stage.ordoNPC) {
        this.stage.ordoNPC.dialogue.speaker = t.dialogues.speakerOrdo;
        this.stage.ordoNPC.dialogue.text = t.dialogues.ordoGreeting;
      }
      if (this.stage.monolith) {
        this.stage.monolith.dialogue.speaker = t.dialogues.speakerMonolith;
        this.stage.monolith.dialogue.text = t.dialogues.monolithStage2Question;
        this.stage.monolith.dialogue.choices = [
          { text: t.dialogues.monolithStage2Choice1, isCorrect: false, response: t.dialogues.monolithStage2RespWrong1 },
          { text: t.dialogues.monolithStage2Choice2, isCorrect: true, response: t.dialogues.monolithStage2RespCorrect },
          { text: t.dialogues.monolithStage2Choice3, isCorrect: false, response: t.dialogues.monolithStage2RespWrong2 },
        ];
      }
      if (this.stage.pressurePlates) {
        for (const p of this.stage.pressurePlates) {
          if (p.id === 'plate_heavy_switch') p.glyph = lang === 'ko' ? '⚙ 육중' : (lang === 'ja' ? '⚙ 重量' : '⚙ Heavy');
        }
      }
    } else if (this.currentStageIndex === 3) {
      this.stage.title = t.stages.s3Title;
      this.stage.subtitle = t.stages.s3Subtitle;
      if (this.stage.echoNPC) {
        this.stage.echoNPC.dialogue.speaker = t.dialogues.speakerEcho;
        this.stage.echoNPC.dialogue.text = t.dialogues.echoStage3;
      }
    }

    // Refresh active dialogue if open
    if (this.activeDialogue) {
      if (this.activeDialogue.avatar === 'echo') {
        this.activeDialogue.speaker = t.dialogues.speakerEcho;
        this.activeDialogue.text = this.currentStageIndex === 1 ? t.dialogues.echoStage1 : (this.currentStageIndex === 2 ? t.dialogues.echoStage2 : t.dialogues.echoStage3);
      } else if (this.activeDialogue.avatar === 'ordo') {
        this.activeDialogue.speaker = t.dialogues.speakerOrdo;
        this.activeDialogue.text = t.dialogues.ordoGreeting;
      } else if (this.activeDialogue.avatar === 'monolith') {
        if (this.currentStageIndex === 1) {
          this.activeDialogue.speaker = t.dialogues.speakerStele;
          this.activeDialogue.text = t.dialogues.monolithStage1;
        } else {
          this.activeDialogue.speaker = t.dialogues.speakerMonolith;
          if (this.stage.monolith?.isSolved) {
            this.activeDialogue.text = t.dialogues.monolithSolvedMsg;
          } else {
            this.activeDialogue.text = t.dialogues.monolithStage2Question;
            this.activeDialogue.choices = [
              { text: t.dialogues.monolithStage2Choice1, isCorrect: false, response: t.dialogues.monolithStage2RespWrong1 },
              { text: t.dialogues.monolithStage2Choice2, isCorrect: true, response: t.dialogues.monolithStage2RespCorrect },
              { text: t.dialogues.monolithStage2Choice3, isCorrect: false, response: t.dialogues.monolithStage2RespWrong2 },
            ];
          }
        }
      }
      this.dialogueFullText = this.activeDialogue.text;
      this.dialogueTextProgress = this.dialogueFullText.length;
      this.isTyping = false;
      if (this.onDialogueChange) {
        this.onDialogueChange(this.activeDialogue, this.dialogueFullText, true);
      }
    }

    this.notifyStats();
  }

  public respawnAtCheckpoint() {
    // Preserve coins & skills, restore HP
    this.player.health = this.player.maxHealth;
    this.player.x = this.stage.playerSpawn.x;
    this.player.y = this.stage.playerSpawn.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invulnerableTimer = 1.0;
    this.player.isDashing = false;

    // Reset boss shockwaves/debris if on boss stage
    if (this.stage.boss) {
      this.stage.boss.health = this.stage.boss.maxHealth;
      this.stage.boss.shieldActive = true;
      this.stage.boss.state = 'idle';
      this.stage.boss.shockwaves = [];
      this.stage.boss.debrisList = [];
    }

    this.setState('PLAYING');
    this.notifyStats();
  }

  public restartFullGame() {
    this.skills = {
      explorersLens: false,
      secretSensor: false,
      featherRoll: false,
      sphereDash: false,
      insightEcho: false,
      aetherExtend: false,
    };
    this.loadStage(1);
    this.player = this.createInitialPlayer(this.stage.playerSpawn.x, this.stage.playerSpawn.y);
    this.setState('START_MENU');
    this.notifyStats();
  }

  public showDialogue(dialogue: DialogueData) {
    this.activeDialogue = dialogue;
    this.dialogueFullText = dialogue.text;
    this.dialogueTextProgress = 0;
    this.isTyping = true;
    this.typingTimer = 0;
    this.setState('DIALOGUE');

    if (this.onDialogueChange) {
      this.onDialogueChange(this.activeDialogue, '', false);
    }
  }

  public advanceDialogue() {
    if (!this.activeDialogue) return;

    if (this.isTyping) {
      // Instantly reveal all text
      this.dialogueTextProgress = this.dialogueFullText.length;
      this.isTyping = false;
      if (this.onDialogueChange) {
        this.onDialogueChange(this.activeDialogue, this.dialogueFullText, true);
      }
    } else {
      // If choices exist, do not close by advance key (must select choice)
      if (this.activeDialogue.choices && this.activeDialogue.choices.length > 0) {
        return;
      }
      // Close dialogue
      if (this.activeDialogue.onComplete) {
        this.activeDialogue.onComplete();
      }
      this.activeDialogue = null;
      this.setState('PLAYING');
      if (this.onDialogueChange) {
        this.onDialogueChange(null, '', false);
      }
    }
  }

  public selectDialogueChoice(index: number) {
    if (!this.activeDialogue || !this.activeDialogue.choices) return;
    const choice = this.activeDialogue.choices[index];
    if (!choice) return;

    if (choice.isCorrect) {
      sound.playRuneChime(4);
      if (this.stage.monolith) {
        this.stage.monolith.isSolved = true;
      }
      this.showDialogue({
        speaker: this.activeDialogue.speaker,
        avatar: this.activeDialogue.avatar,
        text: choice.response,
        onComplete: () => {
          this.checkStageClearConditions();
        },
      });
    } else {
      sound.playHurt();
      this.showDialogue({
        speaker: this.activeDialogue.speaker,
        avatar: this.activeDialogue.avatar,
        text: choice.response,
      });
    }
  }

  private update(dt: number) {
    this.timeSeconds += dt;

    // Screen shake decay
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 15);
    }

    // Update particles
    this.updateParticles(dt);

    // Dialogue typing effect
    if (this.state === 'DIALOGUE' && this.isTyping && this.activeDialogue) {
      this.typingTimer += dt;
      if (this.typingTimer > 0.025) {
        this.typingTimer = 0;
        this.dialogueTextProgress += 1;
        if (this.dialogueTextProgress % 3 === 0) {
          sound.playDialogueBeep();
        }
        const visibleStr = this.dialogueFullText.slice(0, this.dialogueTextProgress);
        if (this.dialogueTextProgress >= this.dialogueFullText.length) {
          this.isTyping = false;
        }
        if (this.onDialogueChange) {
          this.onDialogueChange(this.activeDialogue, visibleStr, !this.isTyping);
        }
      }
      return;
    }

    if (this.state !== 'PLAYING' || this.isPaused) return;

    // Optical puzzle laser beam updates
    this.updateBeams();

    // Secret Sensor skill: subtle audible chime when near hidden/unopened chests
    if (this.skills.secretSensor) {
      this.secretSensorTimer += dt;
      if (this.secretSensorTimer > 4.0) {
        this.secretSensorTimer = 0;
        const px = this.player.x + this.player.width / 2;
        const py = this.player.y + this.player.height / 2;
        const nearChest = this.stage.chests.some(
          (c) => !c.isOpen && Math.hypot(px - (c.x + 12), py - (c.y + 10)) < 150
        );
        if (nearChest) {
          sound.playSecretChime();
        }
      }
    }

    // Cooldown timers
    if (this.runeResetCooldown > 0) {
      this.runeResetCooldown = Math.max(0, this.runeResetCooldown - dt);
    }
    if (this.strikeCooldownTimer > 0) {
      this.strikeCooldownTimer = Math.max(0, this.strikeCooldownTimer - dt);
    }

    // 1. Player Timers
    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer = Math.max(0, this.player.invulnerableTimer - dt);
    }
    if (this.player.dashCooldownTimer > 0) {
      this.player.dashCooldownTimer = Math.max(0, this.player.dashCooldownTimer - dt);
    }

    // 2. Player Movement
    let dx = 0;
    let dy = 0;
    if (this.keys['arrowup'] || this.keys['w'] || this.keys['keyw']) dy -= 1;
    if (this.keys['arrowdown'] || this.keys['s'] || this.keys['keys']) dy += 1;
    if (this.keys['arrowleft'] || this.keys['a'] || this.keys['keya']) dx -= 1;
    if (this.keys['arrowright'] || this.keys['d'] || this.keys['keyd']) dx += 1;

    // Set Facing direction
    if (dx > 0) this.player.facing = 'right';
    else if (dx < 0) this.player.facing = 'left';
    else if (dy > 0) this.player.facing = 'down';
    else if (dy < 0) this.player.facing = 'up';

    // Normalize diagonal velocity
    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    const currentSpeed = this.player.isDashing
      ? (this.skills.featherRoll ? 9.5 : 7.5)
      : this.player.speed;

    this.player.vx = dx * currentSpeed;
    this.player.vy = dy * currentSpeed;
    this.player.isMoving = dx !== 0 || dy !== 0;

    if (this.player.isMoving && !this.player.isDashing) {
      this.player.animTimer += dt;
      if (Math.floor(this.timeSeconds * 5) % 2 === 0 && Math.random() < 0.2) {
        sound.playStep();
      }
    }

    // Handle Dash state
    if (this.player.isDashing) {
      this.player.dashTimer -= dt;
      // Add afterimage trail
      this.player.trail.push({
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        alpha: 1.0,
      });

      if (this.player.dashTimer <= 0) {
        this.player.isDashing = false;
      }
    }

    // Trail decay
    for (let i = this.player.trail.length - 1; i >= 0; i--) {
      this.player.trail[i].alpha -= dt * 4;
      if (this.player.trail[i].alpha <= 0) {
        this.player.trail.splice(i, 1);
      }
    }

    // 3. Move & Collide against Walls
    this.movePlayerWithCollision(this.player.vx, this.player.vy);

    // 4. Moving platforms carriage
    for (const plat of this.stage.movingPlatforms) {
      plat.progress += dt * plat.speed * plat.direction * 0.4;
      if (plat.progress >= 1) {
        plat.progress = 1;
        plat.direction = -1;
      } else if (plat.progress <= 0) {
        plat.progress = 0;
        plat.direction = 1;
      }
      plat.x = plat.startX + (plat.endX - plat.startX) * plat.progress;
      plat.y = plat.startY + (plat.endY - plat.startY) * plat.progress;

      // If player is on top of platform
      if (this.isBoxColliding(this.player.x, this.player.y, this.player.width, this.player.height, plat.x, plat.y, plat.width, plat.height)) {
        this.player.x += (plat.endX - plat.startX) * dt * plat.speed * plat.direction * 0.4;
        this.player.y += (plat.endY - plat.startY) * dt * plat.speed * plat.direction * 0.4;
      }
    }

    // 5. Water Hazards
    if (!this.player.isDashing) {
      for (const water of this.stage.waterTiles) {
        if (this.isBoxColliding(this.player.x + 4, this.player.y + 12, this.player.width - 8, this.player.height - 14, water.x, water.y, water.w, water.h)) {
          // Check if standing on a moving platform over water
          let onPlatform = false;
          for (const plat of this.stage.movingPlatforms) {
            if (this.isBoxColliding(this.player.x, this.player.y, this.player.width, this.player.height, plat.x, plat.y, plat.width, plat.height)) {
              onPlatform = true;
              break;
            }
          }
          if (!onPlatform) {
            this.damagePlayer(1);
            // Push player back to spawn or edge
            this.player.x = this.stage.playerSpawn.x;
            this.player.y = this.stage.playerSpawn.y;
            break;
          }
        }
      }
    }

    // 6. Spike Traps
    for (const trap of this.stage.spikeTraps) {
      trap.timer += dt;
      if (trap.state === 'down') {
        if (trap.timer >= trap.downDuration) {
          trap.state = 'warning';
          trap.timer = 0;
        }
      } else if (trap.state === 'warning') {
        if (trap.timer >= trap.warningDuration) {
          trap.state = 'active';
          trap.timer = 0;
          this.triggerScreenShake(2);
        }
      } else if (trap.state === 'active') {
        if (trap.timer >= trap.activeDuration) {
          trap.state = 'down';
          trap.timer = 0;
        }

        // Check damage if player touches and is not dashing
        if (
          !this.player.isDashing &&
          this.player.invulnerableTimer <= 0 &&
          this.isBoxColliding(this.player.x + 4, this.player.y + 12, this.player.width - 8, this.player.height - 14, trap.x, trap.y, trap.width, trap.height)
        ) {
          this.damagePlayer(1);
        }
      }
    }

    // 7. Falling Tiles
    for (const tile of this.stage.fallingTiles) {
      if (tile.state === 'solid') {
        if (this.isBoxColliding(this.player.x, this.player.y, this.player.width, this.player.height, tile.x, tile.y, tile.width, tile.height)) {
          tile.state = 'shaking';
          tile.shakeTimer = 0.6;
        }
      } else if (tile.state === 'shaking') {
        tile.shakeTimer -= dt;
        if (tile.shakeTimer <= 0) {
          tile.state = 'fallen';
          tile.respawnTimer = 3.5;
          this.spawnRubble(tile.x + tile.width / 2, tile.y + tile.height / 2);
        }
      } else if (tile.state === 'fallen') {
        tile.respawnTimer -= dt;
        if (tile.respawnTimer <= 0) {
          tile.state = 'solid';
        }
        // If player stands on fallen tile while not dashing
        if (
          !this.player.isDashing &&
          this.isBoxColliding(this.player.x + 4, this.player.y + 12, this.player.width - 8, this.player.height - 14, tile.x, tile.y, tile.width, tile.height)
        ) {
          this.damagePlayer(1);
          this.player.x = this.stage.playerSpawn.x;
          this.player.y = this.stage.playerSpawn.y;
        }
      }
    }

    // 8. Fire Vents & Push Blocks
    for (const vent of this.stage.fireVents) {
      vent.timer += dt;
      vent.isActive = (vent.timer % vent.cycleTime) > vent.cycleTime * 0.4;

      // Check if blocked by a pushblock
      vent.isBlocked = false;
      for (const block of this.stage.pushBlocks) {
        if (this.isBoxColliding(block.x, block.y, block.width, block.height, vent.x, vent.y, vent.width, vent.height)) {
          vent.isBlocked = true;
          break;
        }
      }

      if (vent.isActive && !vent.isBlocked && !this.player.isDashing && this.player.invulnerableTimer <= 0) {
        if (this.isBoxColliding(this.player.x + 4, this.player.y + 8, this.player.width - 8, this.player.height - 10, vent.x, vent.y, vent.width, vent.height)) {
          this.damagePlayer(1);
        }
      }
    }

    // Push Blocks movement & switch triggers
    for (const block of this.stage.pushBlocks) {
      if (block.isMoving) {
        const step = 80 * dt;
        block.x += Math.sign(block.targetX - block.x) * Math.min(step, Math.abs(block.targetX - block.x));
        block.y += Math.sign(block.targetY - block.y) * Math.min(step, Math.abs(block.targetY - block.y));
        if (Math.abs(block.targetX - block.x) < 1 && Math.abs(block.targetY - block.y) < 1) {
          block.x = block.targetX;
          block.y = block.targetY;
          block.isMoving = false;
        }
      }
    }

    // 9. Pressure Plates
    for (const plate of this.stage.pressurePlates) {
      let isTouched = this.isBoxColliding(this.player.x, this.player.y, this.player.width, this.player.height, plate.x, plate.y, plate.width, plate.height);

      // Or touched by a pushblock
      for (const block of this.stage.pushBlocks) {
        if (this.isBoxColliding(block.x, block.y, block.width, block.height, plate.x, plate.y, plate.width, plate.height)) {
          isTouched = true;
          break;
        }
      }

      if (isTouched && !plate.isOccupied) {
        plate.isOccupied = true;
        if (!plate.isPressed) {
          plate.isPressed = true;
          sound.playPlate();
          this.triggerScreenShake(1.5);
          this.onPressurePlateTriggered(plate);
        }
      } else if (!isTouched) {
        plate.isOccupied = false;
        if (plate.isPressed && plate.orderIndex === undefined && this.stage.id !== 3 && !this.stage.exitDoor.isOpen) {
          // Heavy momentary switches can unpress if stepped off unless solved
          plate.isPressed = false;
        }
      }
    }

    // 10. Sentries
    for (const sentry of this.stage.sentries) {
      sentry.angle += dt * sentry.rotationSpeed;
      if (!this.player.isDashing && this.player.invulnerableTimer <= 0) {
        // Laser cone collision check
        const px = this.player.x + this.player.width / 2;
        const py = this.player.y + this.player.height / 2;
        const dist = Math.hypot(px - sentry.x, py - sentry.y);
        if (dist <= sentry.range) {
          const angleToPlayer = Math.atan2(py - sentry.y, px - sentry.x);
          let diff = Math.abs(angleToPlayer - sentry.angle);
          while (diff > Math.PI) diff -= Math.PI * 2;
          diff = Math.abs(diff);

          if (diff < 0.35) { // caught inside cone
            this.damagePlayer(1);
            this.spawnSparks(px, py, '#ef4444');
          }
        }
      }
    }

    // 11. Boss Updates (Stage 3)
    if (this.stage.boss) {
      this.updateBoss(dt);
    }

    // 12. Check Contextual Interactions
    this.checkInteractions();

    // 13. Check Exit Gateway
    if (this.stage.exitDoor.isOpen) {
      if (this.isBoxColliding(this.player.x, this.player.y, this.player.width, this.player.height, this.stage.exitDoor.x, this.stage.exitDoor.y, this.stage.exitDoor.w, this.stage.exitDoor.h)) {
        if (this.currentStageIndex < 3) {
          sound.playRuneChime(5);
          this.loadStage(this.currentStageIndex + 1);
        }
      }
    }
  }

  private updateBoss(dt: number) {
    const boss = this.stage.boss!;
    if (boss.health <= 0) return;

    boss.stateTimer += dt;

    // Shockwave expansion
    for (let i = boss.shockwaves.length - 1; i >= 0; i--) {
      const sw = boss.shockwaves[i];
      sw.radius += dt * sw.speed;
      // Check collision with player if not dashing
      if (!this.player.isDashing && this.player.invulnerableTimer <= 0) {
        const pDist = Math.hypot(this.player.x + this.player.width / 2 - sw.x, this.player.y + this.player.height / 2 - sw.y);
        if (Math.abs(pDist - sw.radius) < 14) {
          this.damagePlayer(1);
        }
      }
      if (sw.radius >= sw.maxRadius) {
        boss.shockwaves.splice(i, 1);
      }
    }

    // Falling debris update
    for (const deb of boss.debrisList) {
      if (!deb.hasFallen) {
        deb.timer -= dt;
        if (deb.timer <= 0) {
          deb.hasFallen = true;
          this.triggerScreenShake(3);
          sound.playPlate();
          this.spawnRubble(deb.x, deb.y);
          if (!this.player.isDashing && this.player.invulnerableTimer <= 0) {
            const pDist = Math.hypot(this.player.x + this.player.width / 2 - deb.x, this.player.y + this.player.height / 2 - deb.y);
            if (pDist < 26) {
              this.damagePlayer(1);
            }
          }
        }
      }
    }

    // State machine for boss attacks
    if (boss.state === 'stunned') {
      this.bossStunnedTimer = Math.max(0, this.bossStunnedTimer - dt);
      if (this.bossStunnedTimer <= 0) {
        // Recover shield and reset runes
        boss.state = 'idle';
        boss.shieldActive = true;
        boss.attackCooldown = 2.0;
        sound.playBossRoar();
        // Reset 4 quadrant runes
        for (const p of this.stage.pressurePlates) {
          p.isPressed = false;
        }
      }
      return;
    }

    // Boss attacking cycle
    boss.attackCooldown -= dt;
    if (boss.attackCooldown <= 0 && boss.state === 'idle') {
      const attackType = Math.random() < 0.5 ? 'slam' : 'debris';
      if (attackType === 'slam') {
        boss.state = 'telegraph';
        boss.stateTimer = 0;
        boss.targetPoint = {
          x: this.player.x + this.player.width / 2,
          y: this.player.y + this.player.height / 2,
        };
      } else {
        // Spawn falling debris targets around arena
        sound.playBossRoar();
        boss.debrisList = [
          { x: 200 + Math.random() * 560, y: 180 + Math.random() * 320, timer: 1.2, hasFallen: false },
          { x: 200 + Math.random() * 560, y: 180 + Math.random() * 320, timer: 1.5, hasFallen: false },
          { x: 200 + Math.random() * 560, y: 180 + Math.random() * 320, timer: 1.8, hasFallen: false },
        ];
        boss.attackCooldown = 3.5;
      }
    }

    if (boss.state === 'telegraph' && boss.stateTimer > 1.0) {
      // Execute slam
      boss.state = 'slam';
      boss.stateTimer = 0;
      this.triggerScreenShake(5);
      sound.playBossRoar();
      if (boss.targetPoint) {
        boss.shockwaves.push({
          x: boss.targetPoint.x,
          y: boss.targetPoint.y,
          radius: 10,
          maxRadius: 180,
          speed: 160,
        });
      }
      boss.attackCooldown = 3.2;
      boss.state = 'idle';
      boss.targetPoint = undefined;
    }
  }

  private onPressurePlateTriggered(plate: { id: string; glyph: string; orderIndex?: number }) {
    if (this.stage.id === 1) {
      if (this.runeResetCooldown > 0) return;
      // 3-Rune sequence puzzle
      const expectedOrder = ['rune_sun', 'rune_moon', 'rune_star'];
      const nextExpected = expectedOrder[this.currentRuneSequence.length];

      if (plate.id === nextExpected) {
        this.currentRuneSequence.push(plate.id);
        sound.playRuneChime(this.currentRuneSequence.length);
        this.spawnSparks(this.player.x, this.player.y, '#38bdf8');

        if (this.currentRuneSequence.length === expectedOrder.length) {
          // Solved! Unlock exit
          sound.playVictory();
          this.stage.exitDoor.isOpen = true;
          this.triggerScreenShake(4);
        }
      } else {
        // Wrong rune pressed! Reset plates
        sound.playHurt();
        this.currentRuneSequence = [];
        this.runeResetCooldown = 0.5;
        this.triggerScreenShake(2.5);
        for (const p of this.stage.pressurePlates) {
          p.isPressed = false;
        }
      }
    } else if (this.stage.id === 2) {
      this.checkStageClearConditions();
    } else if (this.stage.id === 3) {
      // 4 Quadrant runes check to disable boss shield
      const allPressed = this.stage.pressurePlates.every((p) => p.isPressed);
      if (allPressed && this.stage.boss?.shieldActive) {
        this.stage.boss.shieldActive = false;
        this.stage.boss.state = 'stunned';
        this.bossStunnedTimer = 7.0;
        sound.playBossShieldBreak();
        this.triggerScreenShake(6);
        this.spawnSparks(this.stage.boss.x + this.stage.boss.width / 2, this.stage.boss.y + this.stage.boss.height / 2, '#38bdf8');
      }
    }
  }

  private checkStageClearConditions() {
    if (this.stage.id === 2) {
      const heavyPressed = this.stage.pressurePlates.some((p) => p.isPressed);
      const monolithSolved = this.stage.monolith?.isSolved || false;
      if (heavyPressed && monolithSolved) {
        sound.playVictory();
        this.stage.exitDoor.isOpen = true;
        this.triggerScreenShake(3);
      }
    }
  }

  private checkInteractions() {
    this.interactionPrompt = null;
    this.interactableAction = null;

    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;

    const t = I18N[this.currentLanguage];

    // 1. Echo NPC
    if (this.stage.echoNPC) {
      const dist = Math.hypot(px - (this.stage.echoNPC.x + 10), py - (this.stage.echoNPC.y + 10));
      if (dist < 42) {
        this.interactionPrompt = t.promptTalkEcho;
        this.interactableAction = () => this.showDialogue(this.stage.echoNPC!.dialogue);
        return;
      }
    }

    // 2. Monolith
    if (this.stage.monolith) {
      const mx = this.stage.monolith.x + 16;
      const my = this.stage.monolith.y + 25;
      const dist = Math.hypot(px - mx, py - my);
      if (dist < 50) {
        if (this.stage.monolith.isSolved) {
          this.interactionPrompt = t.promptReadAncientStele;
          this.interactableAction = () => {
            this.showDialogue({
              speaker: this.stage.monolith!.dialogue.speaker,
              avatar: this.stage.monolith!.dialogue.avatar,
              text: t.dialogues.monolithSolvedMsg,
            });
          };
        } else {
          this.interactionPrompt = t.promptReadMonolith;
          this.interactableAction = () => this.showDialogue(this.stage.monolith!.dialogue);
        }
        return;
      }
    }

    // 3. Chests
    for (const chest of this.stage.chests) {
      if (!chest.isOpen) {
        const cx = chest.x + 12;
        const cy = chest.y + 10;
        const dist = Math.hypot(px - cx, py - cy);
        if (dist < 36) {
          this.interactionPrompt = t.promptOpenChest;
          this.interactableAction = () => {
            chest.isOpen = true;
            this.player.coins += chest.coins;
            sound.playCoin();
            sound.playChestOpen();
            this.spawnSparks(cx, cy, '#fbbf24');
            this.triggerScreenShake(1.5);
            this.notifyStats();
          };
          return;
        }
      }
    }

    // 4. Ordo the Skull Merchant NPC
    if (this.stage.ordoNPC) {
      const ox = this.stage.ordoNPC.x + 16;
      const oy = this.stage.ordoNPC.y + 16;
      const dist = Math.hypot(px - ox, py - oy);
      if (dist < 46) {
        this.interactionPrompt = t.promptTradeOrdo;
        this.interactableAction = () => {
          sound.playOrdoChuckle();
          this.showDialogue(this.stage.ordoNPC!.dialogue);
        };
        return;
      }
    }

    // 5. Rotatable Mirror Stands
    if (this.stage.mirrors) {
      for (const mirror of this.stage.mirrors) {
        const mx = mirror.x + mirror.width / 2;
        const my = mirror.y + mirror.height / 2;
        const dist = Math.hypot(px - mx, py - my);
        if (dist < 42) {
          this.interactionPrompt = `${t.promptRotateMirror} (${mirror.angle}°)`;
          this.interactableAction = () => {
            mirror.angle = ((mirror.angle + 90) % 360) as 0 | 90 | 180 | 270;
            sound.playMirrorRotate();
            this.spawnSparks(mx, my, '#38bdf8');
            this.triggerScreenShake(1);
            this.updateBeams();
          };
          return;
        }
      }
    }

    // 6. Stunned Boss attack prompt (Stage 3)
    if (this.stage.boss && this.stage.boss.state === 'stunned' && this.stage.boss.health > 0) {
      const bx = this.stage.boss.x + this.stage.boss.width / 2;
      const by = this.stage.boss.y + this.stage.boss.height / 2;
      const dist = Math.hypot(px - bx, py - by);
      if (dist < 85) {
        this.interactionPrompt = t.promptStrikeBoss;
        this.interactableAction = () => {
          if (this.strikeCooldownTimer > 0) return;
          this.strikeCooldownTimer = 0.5;
          this.stage.boss!.health -= 25;
          sound.playHurt();
          this.triggerScreenShake(5);
          this.spawnSparks(bx, by, '#ef4444');
          if (this.stage.boss!.health <= 0) {
            // Boss Defeated!
            this.stage.boss!.health = 0;
            this.stage.boss!.shieldActive = false;
            sound.playVictory();
            this.relicClaimed = true;
            this.setState('VICTORY');
          }
          this.notifyStats();
        };
        return;
      }
    }
  }

  // Optical laser puzzle raycasting
  public updateBeams() {
    this.laserBeamPaths = [];
    if (!this.stage.emitters || !this.stage.emitters.length) return;

    // Reset mirrors and receivers hit state
    if (this.stage.mirrors) {
      for (const m of this.stage.mirrors) m.isHit = false;
    }
    if (this.stage.receivers) {
      for (const r of this.stage.receivers) r.isActivated = false;
    }

    for (const emitter of this.stage.emitters) {
      if (!emitter.isActive) continue;

      const path: Array<{ x: number; y: number }> = [];
      let curX = emitter.x + 16;
      let curY = emitter.y + 16;
      let dir: 'right' | 'down' | 'left' | 'up' = emitter.direction;
      path.push({ x: curX, y: curY });

      let bounces = 0;
      const maxBounces = 6;

      while (bounces < maxBounces) {
        const stepX = dir === 'right' ? 8 : (dir === 'left' ? -8 : 0);
        const stepY = dir === 'down' ? 8 : (dir === 'up' ? -8 : 0);
        let hitType: 'boundary' | 'wall' | 'mirror' | 'receiver' | null = null;
        let hitMirror: any = null;
        let hitReceiver: any = null;

        for (let s = 0; s < 120; s++) {
          curX += stepX;
          curY += stepY;

          // Check boundaries
          if (curX <= 40 || curX >= this.stage.width - 40 || curY <= 40 || curY >= this.stage.height - 40) {
            hitType = 'boundary';
            break;
          }

          // Check walls
          for (const w of this.stage.walls) {
            if (curX >= w.x && curX <= w.x + w.w && curY >= w.y && curY <= w.y + w.h) {
              hitType = 'wall';
              break;
            }
          }
          if (hitType) break;

          // Check mirrors
          if (this.stage.mirrors) {
            for (const m of this.stage.mirrors) {
              if (curX >= m.x && curX <= m.x + m.width && curY >= m.y && curY <= m.y + m.height) {
                hitType = 'mirror';
                hitMirror = m;
                break;
              }
            }
          }
          if (hitType) break;

          // Check receivers
          if (this.stage.receivers) {
            for (const r of this.stage.receivers) {
              if (curX >= r.x && curX <= r.x + r.width && curY >= r.y && curY <= r.y + r.height) {
                hitType = 'receiver';
                hitReceiver = r;
                break;
              }
            }
          }
          if (hitType) break;
        }

        path.push({ x: curX, y: curY });

        if (hitType === 'receiver' && hitReceiver) {
          const wasActive = hitReceiver.isActivated;
          hitReceiver.isActivated = true;
          if (!wasActive) {
            sound.playBeamConnect();
            this.spawnSparks(hitReceiver.x + 16, hitReceiver.y + 16, '#67e8f9');
            this.triggerScreenShake(2);
            // Open secret door
            if (this.stage.exitDoor && !this.stage.exitDoor.isOpen) {
              this.stage.exitDoor.isOpen = true;
            }
          }
          break;
        }

        if (hitType === 'mirror' && hitMirror) {
          hitMirror.isHit = true;
          bounces++;
          // Reflection angles:
          // 0°: reflects right -> up, down -> left, left -> down, up -> right
          // 90°: reflects right -> down, up -> left, left -> up, down -> right
          // 180°: reflects left -> down, up -> right, right -> up, down -> left
          // 270°: reflects left -> up, down -> right, right -> down, up -> left
          let newDir: 'right' | 'down' | 'left' | 'up' | null = null;
          if (hitMirror.angle === 0) {
            if (dir === 'right') newDir = 'up';
            else if (dir === 'down') newDir = 'left';
            else if (dir === 'left') newDir = 'down';
            else if (dir === 'up') newDir = 'right';
          } else if (hitMirror.angle === 90) {
            if (dir === 'right') newDir = 'down';
            else if (dir === 'up') newDir = 'left';
            else if (dir === 'left') newDir = 'up';
            else if (dir === 'down') newDir = 'right';
          } else if (hitMirror.angle === 180) {
            if (dir === 'left') newDir = 'down';
            else if (dir === 'up') newDir = 'right';
            else if (dir === 'right') newDir = 'up';
            else if (dir === 'down') newDir = 'left';
          } else {
            if (dir === 'left') newDir = 'up';
            else if (dir === 'down') newDir = 'right';
            else if (dir === 'right') newDir = 'down';
            else if (dir === 'up') newDir = 'left';
          }

          if (newDir) {
            dir = newDir;
            curX += (dir === 'right' ? 8 : (dir === 'left' ? -8 : 0));
            curY += (dir === 'down' ? 8 : (dir === 'up' ? -8 : 0));
          } else {
            break;
          }
        } else {
          break;
        }
      }

      this.laserBeamPaths.push(path);
    }
  }

  private movePlayerWithCollision(vx: number, vy: number) {
    if (vx === 0 && vy === 0) return;

    let newX = this.player.x + vx;
    let newY = this.player.y + vy;

    // Check Push Blocks
    for (const block of this.stage.pushBlocks) {
      if (this.isBoxColliding(newX, newY, this.player.width, this.player.height, block.x, block.y, block.width, block.height)) {
        if (!block.isMoving) {
          // Push strictly along the dominant axis
          let pushX = 0;
          let pushY = 0;
          if (Math.abs(vx) >= Math.abs(vy)) {
            pushX = Math.sign(vx) * 40;
          } else {
            pushY = Math.sign(vy) * 40;
          }

          const targetX = block.x + pushX;
          const targetY = block.y + pushY;

          let canPush = true;
          // Boundary checks
          if (targetX < 40 || targetX + block.width > this.stage.width - 40 || targetY < 40 || targetY + block.height > this.stage.height - 40) {
            canPush = false;
          }
          // Walls
          if (canPush) {
            for (const wall of this.stage.walls) {
              if (this.isBoxColliding(targetX, targetY, block.width, block.height, wall.x, wall.y, wall.w, wall.h)) {
                canPush = false;
                break;
              }
            }
          }
          // Other blocks
          if (canPush) {
            for (const other of this.stage.pushBlocks) {
              if (other.id !== block.id && this.isBoxColliding(targetX, targetY, block.width, block.height, other.x, other.y, other.width, other.height)) {
                canPush = false;
                break;
              }
            }
          }
          // Water (blocks cannot be pushed into open water without platform)
          if (canPush) {
            for (const water of this.stage.waterTiles) {
              if (this.isBoxColliding(targetX, targetY, block.width, block.height, water.x, water.y, water.w, water.h)) {
                canPush = false;
                break;
              }
            }
          }

          if (canPush) {
            block.targetX = targetX;
            block.targetY = targetY;
            block.isMoving = true;
            sound.playPlate();
          }
        }
        // Block player from passing through until block moves away
        newX = this.player.x;
        newY = this.player.y;
      }
    }

    // Check Boss Physical Body Collision (Stage 3)
    if (this.stage.boss && this.stage.boss.health > 0) {
      const b = this.stage.boss;
      const bossHitbox = { x: b.x + 12, y: b.y + 12, w: b.width - 24, h: b.height - 18 };
      if (this.isBoxColliding(newX, this.player.y, this.player.width, this.player.height, bossHitbox.x, bossHitbox.y, bossHitbox.w, bossHitbox.h)) {
        newX = this.player.x;
      }
      if (this.isBoxColliding(this.player.x, newY, this.player.width, this.player.height, bossHitbox.x, bossHitbox.y, bossHitbox.w, bossHitbox.h)) {
        newY = this.player.y;
      }
    }

    // Check Walls
    for (const wall of this.stage.walls) {
      if (this.isBoxColliding(newX, this.player.y, this.player.width, this.player.height, wall.x, wall.y, wall.w, wall.h)) {
        newX = this.player.x;
      }
      if (this.isBoxColliding(this.player.x, newY, this.player.width, this.player.height, wall.x, wall.y, wall.w, wall.h)) {
        newY = this.player.y;
      }
    }

    // Exit Door blocking if closed
    if (!this.stage.exitDoor.isOpen) {
      const door = this.stage.exitDoor;
      if (this.isBoxColliding(newX, newY, this.player.width, this.player.height, door.x, door.y, door.w, door.h)) {
        newX = this.player.x;
        newY = this.player.y;
      }
    }

    this.player.x = newX;
    this.player.y = newY;
  }

  private isBoxColliding(x1: number, y1: number, w1: number, h1: number, x2: number, y2: number, w2: number, h2: number): boolean {
    return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
  }

  public damagePlayer(amount: number) {
    if (this.player.invulnerableTimer > 0 || this.player.isDashing) return;

    this.player.health = Math.max(0, this.player.health - amount);
    this.player.invulnerableTimer = 1.0;
    this.triggerScreenShake(4.5);
    sound.playHurt();
    this.spawnSparks(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#ef4444');

    if (this.player.health <= 0) {
      this.setState('GAME_OVER');
    }
    this.notifyStats();
  }

  private triggerScreenShake(magnitude: number) {
    this.screenShake = magnitude;
  }

  private spawnParticle(x: number, y: number, vx: number, vy: number, color: string, size: number, life: number) {
    this.particles.push({
      x,
      y,
      vx,
      vy,
      color,
      size,
      alpha: 1.0,
      life,
      maxLife: life,
    });
  }

  private spawnSparks(x: number, y: number, color: string) {
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 80;
      this.spawnParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color, 3, 0.4);
    }
  }

  private spawnRubble(x: number, y: number) {
    for (let i = 0; i < 6; i++) {
      this.spawnParticle(x, y, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, '#64748b', 4, 0.5);
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();

    // Clear background
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, w, h);

    // Apply Screen Shake
    if (this.screenShake > 0) {
      const offsetX = (Math.random() - 0.5) * this.screenShake * 2;
      const offsetY = (Math.random() - 0.5) * this.screenShake * 2;
      ctx.translate(offsetX, offsetY);
    }

    // Camera centering on player
    this.camera.x = Math.max(0, Math.min(this.stage.width - w, this.player.x + this.player.width / 2 - w / 2));
    this.camera.y = Math.max(0, Math.min(this.stage.height - h, this.player.y + this.player.height / 2 - h / 2));
    ctx.translate(-this.camera.x, -this.camera.y);

    // 1. Draw Observation Complex Geometric Stone Floor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, this.stage.width, this.stage.height);

    // Geometric tile grid with diamond insets
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.stage.width; x += 40) {
      for (let y = 0; y < this.stage.height; y += 40) {
        ctx.strokeRect(x, y, 40, 40);

        // Subtle diamond inset on alternate tiles
        if ((x / 40 + y / 40) % 2 === 0) {
          ctx.fillStyle = '#162032';
          ctx.beginPath();
          ctx.moveTo(x + 20, y + 8);
          ctx.lineTo(x + 32, y + 20);
          ctx.lineTo(x + 20, y + 32);
          ctx.lineTo(x + 8, y + 20);
          ctx.closePath();
          ctx.fill();
        } else if ((x + y) % 3 === 0) {
          // Subtle ancient moss patch
          ctx.fillStyle = 'rgba(74, 107, 66, 0.15)';
          ctx.fillRect(x + 4, y + 4, 12, 10);
        }
      }
    }

    // 2. Water tiles
    for (const water of this.stage.waterTiles) {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(water.x, water.y, water.w, water.h);

      // Water animated highlights
      ctx.fillStyle = '#38bdf8';
      for (let wx = water.x + 8; wx < water.x + water.w - 8; wx += 24) {
        for (let wy = water.y + 8; wy < water.y + water.h - 8; wy += 24) {
          const wave = Math.sin(this.timeSeconds * 3 + wx * 0.1 + wy * 0.1) * 3;
          ctx.fillRect(wx + wave, wy, 8, 2);
        }
      }
    }

    // 3. Falling tiles
    for (const tile of this.stage.fallingTiles) {
      SpriteRenderer.drawFallingTile(ctx, tile, this.timeSeconds);
    }

    // 4. Moving platforms
    for (const plat of this.stage.movingPlatforms) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(plat.x + 2, plat.y + 2, plat.width - 4, plat.height - 4);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
    }

    // 5. Pressure Plates
    for (const plate of this.stage.pressurePlates) {
      SpriteRenderer.drawPressurePlate(ctx, plate, this.skills.explorersLens, this.timeSeconds);
    }

    // 6. Spike Traps
    for (const trap of this.stage.spikeTraps) {
      SpriteRenderer.drawSpikeTrap(ctx, trap, this.skills.explorersLens);
    }

    // 7. Fire Vents
    for (const vent of this.stage.fireVents) {
      SpriteRenderer.drawFireVent(ctx, vent, this.timeSeconds);
    }

    // 8. Push Blocks
    for (const block of this.stage.pushBlocks) {
      SpriteRenderer.drawPushBlock(ctx, block);
    }

    // 9. Chests
    for (const chest of this.stage.chests) {
      SpriteRenderer.drawChest(ctx, chest, this.timeSeconds);
    }

    // 10. Monolith Obelisk
    if (this.stage.monolith) {
      SpriteRenderer.drawMonolith(ctx, this.stage.monolith, this.timeSeconds);
    }

    // 10b. Optical Laser Puzzle Emitters, Mirrors, Receivers & Beams
    if (this.stage.emitters) {
      for (const emitter of this.stage.emitters) {
        SpriteRenderer.drawBeamEmitter(ctx, emitter, this.timeSeconds);
      }
    }
    if (this.stage.receivers) {
      for (const receiver of this.stage.receivers) {
        SpriteRenderer.drawBeamReceiver(ctx, receiver, this.timeSeconds);
      }
    }
    if (this.stage.mirrors) {
      for (const mirror of this.stage.mirrors) {
        SpriteRenderer.drawMirrorStand(ctx, mirror, this.timeSeconds);
      }
    }
    for (const path of this.laserBeamPaths) {
      SpriteRenderer.drawLaserBeam(ctx, path, this.timeSeconds);
    }

    // 11. Sentries
    for (const sentry of this.stage.sentries) {
      SpriteRenderer.drawSentry(ctx, sentry, this.timeSeconds);
    }

    // 12. Echo NPC
    if (this.stage.echoNPC) {
      SpriteRenderer.drawEcho(ctx, this.stage.echoNPC.x, this.stage.echoNPC.y, this.timeSeconds);
    }

    // 12b. Ordo the Skull Merchant NPC
    if (this.stage.ordoNPC) {
      SpriteRenderer.drawOrdoNPC(ctx, this.stage.ordoNPC.x, this.stage.ordoNPC.y, this.timeSeconds);
    }

    // 13. Boss (Stage 3)
    if (this.stage.boss) {
      SpriteRenderer.drawBoss(ctx, this.stage.boss, this.timeSeconds);
    }

    // 14. Player
    SpriteRenderer.drawPlayer(ctx, this.player, this.skills.explorersLens, this.skills.featherRoll);

    // 15. Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    // 16. Observation Complex Walls & Celestial Friezes
    for (const wall of this.stage.walls) {
      // 3D Shadow edge
      ctx.fillStyle = '#0a0f1d';
      ctx.fillRect(wall.x + 2, wall.y + wall.h - 2, wall.w, 4);

      // Main thick stone wall body
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

      // Stone block face
      ctx.fillStyle = '#334155';
      ctx.fillRect(wall.x + 2, wall.y + 2, wall.w - 4, wall.h - 4);

      // Brick mortar courses
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let by = wall.y + 16; by < wall.y + wall.h - 8; by += 16) {
        ctx.beginPath();
        ctx.moveTo(wall.x + 2, by);
        ctx.lineTo(wall.x + wall.w - 2, by);
        ctx.stroke();
      }

      // If wall segment is wide enough (>= 80px), draw a decorative Celestial Map Relief Panel
      if (wall.w >= 80 && wall.h >= 36) {
        const panelX = wall.x + 8;
        const panelY = wall.y + 6;
        const panelW = wall.w - 16;
        const panelH = wall.h - 12;

        // Deep celestial teal stone inset
        ctx.fillStyle = '#0f2942';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = '#225577';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, panelW, panelH);

        // Constellation stars & orbital diagram lines
        ctx.fillStyle = '#67e8f9';
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
        ctx.lineWidth = 1;

        // Central celestial star ring
        const starCenterX = panelX + panelW / 2;
        const starCenterY = panelY + panelH / 2;
        ctx.beginPath();
        ctx.arc(starCenterX, starCenterY, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillRect(starCenterX - 1, starCenterY - 1, 2, 2);

        // Surrounding orbital stars
        for (let s = 0; s < 3; s++) {
          const sa = (s * Math.PI * 2) / 3;
          const sx = starCenterX + Math.cos(sa) * 12;
          const sy = starCenterY + Math.sin(sa) * 6;
          ctx.fillRect(sx - 1, sy - 1, 2, 2);
          ctx.beginPath();
          ctx.moveTo(starCenterX, starCenterY);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
      }

      // Moss & ivy overgrowth tendrils
      ctx.fillStyle = '#4a6b42';
      ctx.fillRect(wall.x + 4, wall.y, 8, 4);
      ctx.fillRect(wall.x + 6, wall.y + 4, 4, 3);
      if (wall.w > 40) {
        ctx.fillRect(wall.x + wall.w - 14, wall.y, 10, 5);
        ctx.fillRect(wall.x + wall.w - 12, wall.y + 5, 5, 4);
      }

      // Outer stone border highlight
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }

    // Exit Door
    const door = this.stage.exitDoor;
    ctx.fillStyle = door.isOpen ? '#065f46' : '#7f1d1d';
    ctx.fillRect(door.x, door.y, door.w, door.h);
    ctx.strokeStyle = door.isOpen ? '#34d399' : '#f87171';
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x, door.y, door.w, door.h);

    const t = I18N[this.currentLanguage];
    if (door.isOpen) {
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '10px "Galmuri11", "DotGothic16", "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t.doorOpened, door.x + door.w / 2, door.y + door.h / 2 + 3);
    } else {
      ctx.fillStyle = '#fca5a5';
      ctx.font = '9px "Galmuri11", "DotGothic16", "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t.doorLocked, door.x + door.w / 2, door.y + door.h / 2 + 3);
    }

    // 17. Atmospheric Torch Vignette (Player Lantern)
    const px = this.player.x + this.player.width / 2;
    const py = this.player.y + this.player.height / 2;
    const flicker = Math.sin(this.timeSeconds * 12) * 4;
    const lanternRadius = (this.skills.explorersLens ? 220 : 180) + flicker;

    const vignette = ctx.createRadialGradient(px, py, 40, px, py, lanternRadius);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(0.7, 'rgba(8, 12, 20, 0.45)');
    vignette.addColorStop(1, 'rgba(8, 12, 20, 0.88)');

    ctx.fillStyle = vignette;
    ctx.fillRect(this.camera.x, this.camera.y, w, h);

    // 18. Interaction Prompt Floating Tag
    if (this.interactionPrompt && this.state === 'PLAYING') {
      ctx.font = '10px "Galmuri11", "DotGothic16", "Press Start 2P", monospace';
      const textWidth = ctx.measureText(this.interactionPrompt).width;
      const promptW = Math.max(160, textWidth + 24);
      const promptH = 26;
      const promptX = px - promptW / 2;
      const promptY = this.player.y - 30;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.fillRect(promptX, promptY, promptW, promptH);
      ctx.strokeRect(promptX, promptY, promptW, promptH);

      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.interactionPrompt, px, promptY + promptH / 2);
    }

    ctx.restore();
  }
}
