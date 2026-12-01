/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/GameEngine';
import { GameState, DialogueData, SkillTree } from './game/types';
import { sound } from './game/audio';
import { Language, I18N } from './game/i18n';
import {
  Heart,
  Coins,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  Award,
  Play,
  RotateCcw,
  Image as ImageIcon,
  Map,
  Zap,
  Layers,
  Globe,
  Download,
} from 'lucide-react';
import { SpriteSheetModal } from './components/SpriteSheetModal';
import { TilesetModal } from './components/TilesetModal';
import { TrapsModal } from './components/TrapsModal';
import { UIKitModal } from './components/UIKitModal';
import { SpriteRenderer } from './game/sprites';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const portraitCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Localization State - Defaults to Korean ('ko')
  const [currentLang, setCurrentLang] = useState<Language>('ko');

  // Synchronized React UI State
  const [gameState, setGameState] = useState<GameState>('START_MENU');
  const [showSpriteSheetModal, setShowSpriteSheetModal] = useState<boolean>(false);
  const [showTilesetModal, setShowTilesetModal] = useState<boolean>(false);
  const [showTrapsModal, setShowTrapsModal] = useState<boolean>(false);
  const [showUIKitModal, setShowUIKitModal] = useState<boolean>(false);
  const [playerHp, setPlayerHp] = useState<number>(5);
  const [maxHp, setMaxHp] = useState<number>(5);
  const [coins, setCoins] = useState<number>(0);
  const [currentStage, setCurrentStage] = useState<{ id: number; title: string; subtitle: string }>({
    id: 1,
    title: I18N.ko.stages.s1Title,
    subtitle: I18N.ko.stages.s1Subtitle,
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [skills, setSkills] = useState<SkillTree>({
    explorersLens: false,
    secretSensor: false,
    featherRoll: false,
    sphereDash: false,
    insightEcho: false,
    aetherExtend: false,
  });

  // Dialogue UI State
  const [dialogue, setDialogue] = useState<DialogueData | null>(null);
  const [visibleDialogueText, setVisibleDialogueText] = useState<string>('');
  const [isDialogueDone, setIsDialogueDone] = useState<boolean>(false);
  const [portraitFrame, setPortraitFrame] = useState<number>(0);

  // Active translation dictionary
  const t = I18N[currentLang];

  // Initialize Game Engine on mount
  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;
    engine.setLanguage('ko');

    // State change callback
    engine.onStateChange = (state: GameState) => {
      setGameState(state);
    };

    // Dialogue callback
    engine.onDialogueChange = (d: DialogueData | null, text: string, done: boolean) => {
      setDialogue(d);
      setVisibleDialogueText(text);
      setIsDialogueDone(done);
    };

    // Stats change callback
    engine.onStatsChange = () => {
      setPlayerHp(engine.player.health);
      setMaxHp(engine.player.maxHealth);
      setCoins(engine.player.coins);
      setIsMuted(sound.getMuted());
      setSkills({ ...engine.skills });
      setCurrentLang(engine.currentLanguage);
      setCurrentStage({
        id: engine.stage.id,
        title: engine.stage.title,
        subtitle: engine.stage.subtitle,
      });
    };

    engine.start();

    return () => {
      engine.stop();
    };
  }, []);

  // Update canvas sizing & stage details
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !engineRef.current) return;
      canvasRef.current.width = 800;
      canvasRef.current.height = 540;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Dialogue portrait animation cycler
  useEffect(() => {
    if (gameState !== 'DIALOGUE') return;
    const interval = setInterval(() => {
      setPortraitFrame((prev) => (prev + 1) % 4);
    }, 200);
    return () => clearInterval(interval);
  }, [gameState]);

  // Dialogue portrait canvas rendering
  useEffect(() => {
    if (gameState !== 'DIALOGUE' || !dialogue || !portraitCanvasRef.current) return;
    const canvas = portraitCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const time = Date.now() / 1000;

    if (dialogue.avatar === 'echo') {
      SpriteRenderer.drawEchoPortrait(ctx, 0, 0, 64, portraitFrame, time);
    } else if (dialogue.avatar === 'ordo') {
      SpriteRenderer.drawOrdoPortrait(ctx, 0, 0, 64, true, false, time);
    } else {
      // Monolith / Ancient Stele
      ctx.fillStyle = '#080c14';
      ctx.fillRect(0, 0, 64, 64);
      SpriteRenderer.drawMonolith(ctx, { x: 16, y: 8, isSolved: true }, time);
    }
  }, [gameState, dialogue, portraitFrame]);

  // Language change handler
  const handleSetLanguage = useCallback((lang: Language) => {
    if (engineRef.current) {
      engineRef.current.setLanguage(lang);
      setCurrentLang(lang);
      sound.playCoin();
    }
  }, []);

  // Cycle language in-game
  const handleCycleLanguage = useCallback(() => {
    const order: Language[] = ['ko', 'ja', 'en'];
    const nextIdx = (order.indexOf(currentLang) + 1) % order.length;
    handleSetLanguage(order[nextIdx]);
  }, [currentLang, handleSetLanguage]);

  // Keyboard navigation & shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSpriteSheetModal(false);
        setShowTilesetModal(false);
        setShowTrapsModal(false);
        setShowUIKitModal(false);
        if (engineRef.current && engineRef.current.state === 'UPGRADE_MENU') {
          engineRef.current.setState('PLAYING');
        }
      } else if (e.key.toLowerCase() === 'v') {
        setShowSpriteSheetModal((prev) => !prev);
      } else if (e.key.toLowerCase() === 't') {
        setShowTilesetModal((prev) => !prev);
      } else if (e.key.toLowerCase() === 'p') {
        setShowTrapsModal((prev) => !prev);
      } else if (e.key.toLowerCase() === 'u') {
        setShowUIKitModal((prev) => !prev);
      } else if (e.key.toLowerCase() === 'l') {
        handleCycleLanguage();
      }

      // Arrow keys for language switching in Start Screen
      if (gameState === 'START_MENU') {
        const order: Language[] = ['ko', 'ja', 'en'];
        const idx = order.indexOf(currentLang);
        if (e.key === 'ArrowLeft') {
          const prev = order[(idx - 1 + order.length) % order.length];
          handleSetLanguage(prev);
        } else if (e.key === 'ArrowRight') {
          const next = order[(idx + 1) % order.length];
          handleSetLanguage(next);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, currentLang, handleCycleLanguage, handleSetLanguage]);

  // Sync engine pause state when modal overlays are open
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.isPaused =
        showSpriteSheetModal || showTilesetModal || showTrapsModal || showUIKitModal;
    }
  }, [showSpriteSheetModal, showTilesetModal, showTrapsModal, showUIKitModal]);

  // Actions
  const handleStartGame = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.startGame();
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleToggleUpgradeMenu = useCallback(() => {
    if (!engineRef.current) return;
    if (gameState === 'PLAYING') {
      engineRef.current.setState('UPGRADE_MENU');
    } else if (gameState === 'UPGRADE_MENU') {
      engineRef.current.setState('PLAYING');
    }
  }, [gameState]);

  const handlePurchaseSkill = useCallback((skillName: keyof SkillTree, cost: number) => {
    if (!engineRef.current) return;
    engineRef.current.purchaseSkill(skillName, cost);
  }, []);

  const handleRespawn = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.respawnAtCheckpoint();
    }
  }, []);

  const handleRestartFull = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.restartFullGame();
    }
  }, []);

  const handleChoiceSelect = useCallback((index: number) => {
    if (engineRef.current) {
      engineRef.current.selectDialogueChoice(index);
    }
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.advanceDialogue();
    }
  }, []);

  // Download standalone single-file HTML deliverable
  const handleDownloadStandalone = useCallback(() => {
    const link = document.createElement('a');
    link.href = `${import.meta.env.BASE_URL}standalone_game.html`;
    link.download = 'Guardians_of_the_Ruins_standalone.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#080c14] flex flex-col items-center justify-center overflow-hidden select-none">
      {/* 1. TOP BAR HUD */}
      <header className="w-full max-w-4xl px-4 py-2.5 flex items-center justify-between text-xs font-medium z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-sm">
        {/* Left: Health Hearts & Stage Title */}
        <div className="flex items-center gap-5">
          {/* Health Hearts */}
          <div className="flex items-center gap-1.5" title={`${t.healthLabel}: ${playerHp} / ${maxHp}`}>
            {Array.from({ length: maxHp }).map((_, i) => (
              <Heart
                key={i}
                size={18}
                className={`transition-transform duration-150 ${
                  i < playerHp
                    ? 'fill-red-500 text-red-500 scale-100 drop-shadow-[0_0_6px_rgba(239,68,68,0.5)]'
                    : 'fill-slate-800 text-slate-700 scale-90'
                }`}
              />
            ))}
          </div>

          {/* Stage Badge */}
          <div className="hidden sm:flex items-center gap-2 text-slate-300">
            <span className="font-semibold text-amber-400 font-pixel text-[10px] tracking-wide">
              {currentStage.title}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 cjk-text">{currentStage.subtitle}</span>
          </div>
        </div>

        {/* Right: Coins, Upgrades, Language Switcher, Inspectors, Mute Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Coins Counter */}
          <div
            className="flex items-center gap-1.5 bg-slate-900 border border-amber-500/30 px-2 py-1 rounded text-amber-300 font-pixel text-[10px]"
            title={t.coinsLabel}
          >
            <Coins size={13} className="text-amber-400" />
            <span>{coins}</span>
          </div>

          {/* Language Toggle Button */}
          <button
            onClick={handleCycleLanguage}
            className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors border bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-600/50"
            title={`${t.controlsLanguage} (${t.languageName})`}
          >
            <Globe size={13} className="text-amber-400" />
            <span className="font-pixel text-[10px] uppercase">{currentLang}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">L</span>
          </button>

          {/* Skill Tree Button */}
          <button
            onClick={handleToggleUpgradeMenu}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors border ${
              gameState === 'UPGRADE_MENU'
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
            }`}
            title={t.controlsSkills}
          >
            <Sparkles size={13} className="text-amber-400" />
            <span>{t.skillsMenuButton}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">K</span>
          </button>

          {/* Traps Inspector Button */}
          <button
            onClick={() => setShowTrapsModal(true)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors border bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-800/60"
            title={t.controlsTraps}
          >
            <Zap size={13} className="text-amber-400" />
            <span className="hidden sm:inline">{t.trapsButton}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">P</span>
          </button>

          {/* UI Kit Inspector Button */}
          <button
            onClick={() => setShowUIKitModal(true)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors border bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-800/60"
            title={t.controlsUIKit}
          >
            <Layers size={13} className="text-cyan-400" />
            <span className="hidden sm:inline">{t.uiKitButton}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">U</span>
          </button>

          {/* Sprite Sheet Button */}
          <button
            onClick={() => setShowSpriteSheetModal(true)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors border bg-slate-900 hover:bg-slate-800 text-sky-300 border-sky-800/60"
            title="Inspect Kael Sprite Sheet & Animations (V)"
          >
            <ImageIcon size={13} className="text-sky-400" />
            <span className="hidden md:inline">{t.spriteButton}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">V</span>
          </button>

          {/* Tileset Button */}
          <button
            onClick={() => setShowTilesetModal(true)}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium transition-colors border bg-slate-900 hover:bg-slate-800 text-emerald-300 border-emerald-800/60"
            title="Inspect 16x16 Ancient Ruin Tileset (T)"
          >
            <Map size={13} className="text-emerald-400" />
            <span className="hidden md:inline">{t.tilesetButton}</span>
            <span className="text-[9px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 font-mono">T</span>
          </button>

          {/* Download Standalone File Button */}
          <button
            onClick={handleDownloadStandalone}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title={t.downloadSingleFile}
          >
            <Download size={14} className="text-sky-400" />
          </button>

          {/* Sound Mute Toggle */}
          <button
            onClick={handleToggleSound}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            title={isMuted ? t.unmuteAudio : t.muteAudio}
          >
            {isMuted ? <VolumeX size={15} className="text-red-400" /> : <Volume2 size={15} className="text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* 2. MAIN GAME CANVAS VIEWPORT */}
      <main className="relative flex-1 w-full max-w-4xl flex items-center justify-center p-2">
        <div className="relative border-2 border-slate-800 rounded-lg overflow-hidden shadow-2xl bg-black">
          <canvas
            ref={canvasRef}
            className="block w-full max-w-[800px] max-h-[540px] aspect-[800/540] cursor-crosshair"
          />

          {/* 3. DIALOGUE MODAL OVERLAY */}
          {gameState === 'DIALOGUE' && dialogue && (
            <div
              onClick={handleAdvanceDialogue}
              className="absolute inset-x-3 bottom-3 bg-[#0a0f1d]/95 border-2 border-amber-500/80 rounded-xl p-3 sm:p-4 shadow-2xl backdrop-blur-md z-30 cursor-pointer animate-in fade-in duration-150"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Character Animated 64x64 Portrait on Left */}
                <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-slate-950 border border-cyan-800/80 overflow-hidden shadow-md flex items-center justify-center">
                  <canvas ref={portraitCanvasRef} width={64} height={64} className="block w-16 h-16" />
                </div>

                {/* Text Content & Speaker */}
                <div className="flex-1 min-w-0">
                  {/* Speaker Header with Golden Accent */}
                  <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-slate-800">
                    <span className="font-pixel text-[11px] text-amber-400 tracking-wide">
                      {dialogue.speaker}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {t.dialogueContinue}
                    </span>
                  </div>

                  {/* Typing Content */}
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed min-h-[44px] whitespace-pre-wrap cjk-text font-sans">
                    {visibleDialogueText}
                  </p>

                  {/* Multi-choice options (e.g. Monolith Riddle) */}
                  {dialogue.choices && dialogue.choices.length > 0 && isDialogueDone && (
                    <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <p className="text-xs font-semibold text-amber-300 font-pixel">{t.dialogueChooseAnswer}</p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {dialogue.choices.map((c, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleChoiceSelect(idx)}
                            className="text-left px-3 py-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-xs text-slate-200 transition-colors cjk-text"
                          >
                            {c.text}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. UPGRADE TREE MODAL (Press 'K' - 6 Skills across 3 Branches) */}
          {gameState === 'UPGRADE_MENU' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6 z-40 animate-in fade-in duration-150">
              <div className="max-w-xl w-full bg-slate-900 border-2 border-amber-500/70 rounded-xl p-5 shadow-2xl text-center max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Sparkles size={20} className="text-amber-400" />
                  <h2 className="font-pixel text-sm text-amber-400">{t.skillTreeTitle}</h2>
                </div>
                <p className="text-xs text-slate-400 mb-4 font-sans">
                  {t.skillTreeCoinsDesc} <span className="text-amber-300 font-bold font-mono">{coins} 🪙</span>
                </p>

                <div className="space-y-4 text-left">
                  {/* Branch 1: Exploration */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-pixel text-amber-400 uppercase tracking-wider block border-b border-slate-800 pb-1">
                      {t.branchExploration}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Explorer's Lens */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.explorersLens.name}
                            </span>
                            {skills.explorersLens && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.explorersLens.desc}
                          </p>
                        </div>
                        {!skills.explorersLens && (
                          <button
                            onClick={() => handlePurchaseSkill('explorersLens', 25)}
                            disabled={coins < 25}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 25
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            25 🪙
                          </button>
                        )}
                      </div>

                      {/* Secret Sensor */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.secretSensor.name}
                            </span>
                            {skills.secretSensor && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.secretSensor.desc}
                          </p>
                        </div>
                        {!skills.secretSensor && (
                          <button
                            onClick={() => handlePurchaseSkill('secretSensor', 30)}
                            disabled={coins < 30}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 30
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            30 🪙
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Branch 2: Mobility */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-pixel text-sky-400 uppercase tracking-wider block border-b border-slate-800 pb-1">
                      {t.branchMobility}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Feather Roll */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.featherRoll.name}
                            </span>
                            {skills.featherRoll && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.featherRoll.desc}
                          </p>
                        </div>
                        {!skills.featherRoll && (
                          <button
                            onClick={() => handlePurchaseSkill('featherRoll', 35)}
                            disabled={coins < 35}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 35
                                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            35 🪙
                          </button>
                        )}
                      </div>

                      {/* Sphere Dash */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.sphereDash.name}
                            </span>
                            {skills.sphereDash && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.sphereDash.desc}
                          </p>
                        </div>
                        {!skills.sphereDash && (
                          <button
                            onClick={() => handlePurchaseSkill('sphereDash', 45)}
                            disabled={coins < 45}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 45
                                ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            45 🪙
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Branch 3: Wisdom */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-pixel text-purple-400 uppercase tracking-wider block border-b border-slate-800 pb-1">
                      {t.branchWisdom}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Insight Echo */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.insightEcho.name}
                            </span>
                            {skills.insightEcho && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.insightEcho.desc}
                          </p>
                        </div>
                        {!skills.insightEcho && (
                          <button
                            onClick={() => handlePurchaseSkill('insightEcho', 30)}
                            disabled={coins < 30}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 30
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            30 🪙
                          </button>
                        )}
                      </div>

                      {/* Aether Extend */}
                      <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/70 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-200 font-pixel text-[10px]">
                              {t.skills.aetherExtend.name}
                            </span>
                            {skills.aetherExtend && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                                {t.skillLearned}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 cjk-text leading-snug">
                            {t.skills.aetherExtend.desc}
                          </p>
                        </div>
                        {!skills.aetherExtend && (
                          <button
                            onClick={() => handlePurchaseSkill('aetherExtend', 40)}
                            disabled={coins < 40}
                            className={`mt-2 w-full py-1 rounded text-xs font-medium transition-colors ${
                              coins >= 40
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            40 🪙
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleToggleUpgradeMenu}
                  className="mt-5 w-full py-2.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors font-pixel"
                >
                  {t.resumeButton}
                </button>
              </div>
            </div>
          )}

          {/* 5. START MENU MODAL (With Interactive Language Selector) */}
          {gameState === 'START_MENU' && (
            <div className="absolute inset-0 bg-[#080c14]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50">
              <div className="max-w-lg w-full text-center">
                {/* Language Selection Buttons [ 한국어 | 日本語 | English ] */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-[11px] text-slate-400 font-pixel flex items-center gap-1.5 mr-1">
                    <Globe size={14} className="text-amber-400" />
                    {t.languageSelectLabel}:
                  </span>
                  <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                    {(['ko', 'ja', 'en'] as Language[]).map((lang) => {
                      const isSelected = currentLang === lang;
                      const label = lang === 'ko' ? '한국어' : (lang === 'ja' ? '日本語' : 'English');
                      return (
                        <button
                          key={lang}
                          onClick={() => handleSetLanguage(lang)}
                          className={`px-3 py-1.5 rounded text-xs font-pixel transition-all ${
                            isSelected
                              ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(245,158,11,0.5)] scale-105'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <span className="text-[10px] font-pixel text-cyan-400 uppercase tracking-widest block">
                  {t.gameGenre}
                </span>
                <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-amber-400 mt-2 mb-1 tracking-tight cjk-text">
                  {t.gameTitle}
                </h1>
                <p className="font-cinzel text-xs text-slate-400 tracking-wider mb-5 cjk-text">
                  {t.gameSubtitle}
                </p>

                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 sm:p-5 text-left mb-5 text-xs text-slate-300 space-y-2.5">
                  <p className="leading-relaxed cjk-text font-sans">
                    {t.gameDescription}
                  </p>
                  <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-[11px] font-pixel text-slate-400">
                    <div>{t.controlsMove}</div>
                    <div>{t.controlsDash}</div>
                    <div>{t.controlsInteract}</div>
                    <div>{t.controlsSkills}</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={handleStartGame}
                    className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-pixel text-xs font-bold tracking-wider transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:scale-[1.02] flex items-center justify-center gap-2"
                  >
                    <Play size={16} />
                    <span>{t.startButton}</span>
                  </button>

                  <button
                    onClick={handleDownloadStandalone}
                    className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-400 border border-sky-800/60 font-pixel text-[11px] transition-colors flex items-center justify-center gap-2"
                  >
                    <Download size={14} />
                    <span>{t.downloadSingleFile} (HTML)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 6. GAME OVER MODAL */}
          {gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50 animate-in fade-in duration-200">
              <div className="max-w-md w-full bg-slate-900 border border-red-500/60 rounded-xl p-6 text-center shadow-2xl">
                <ShieldAlert size={36} className="text-red-500 mx-auto mb-2" />
                <h2 className="font-pixel text-sm text-red-400 mb-2">{t.gameOverTitle}</h2>
                <p className="text-xs text-slate-400 mb-5 leading-relaxed cjk-text font-sans">
                  {t.gameOverDesc}
                </p>

                <div className="bg-slate-950 p-3 rounded mb-5 border border-slate-800 text-xs text-amber-300 font-pixel">
                  {t.preservedCoins}: {coins} 🪙
                </div>

                <button
                  onClick={handleRespawn}
                  className="w-full py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-pixel transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw size={14} />
                  <span>{t.respawnButton}</span>
                </button>
              </div>
            </div>
          )}

          {/* 7. VICTORY MODAL */}
          {gameState === 'VICTORY' && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50 animate-in zoom-in-95 duration-300">
              <div className="max-w-md w-full bg-slate-900 border-2 border-amber-400 rounded-xl p-6 text-center shadow-[0_0_40px_rgba(251,191,36,0.25)]">
                <Award size={44} className="text-amber-400 mx-auto mb-2 animate-bounce" />
                <h2 className="font-cinzel text-xl font-bold text-amber-400 mb-1 cjk-text">
                  {t.victoryTitle}
                </h2>
                <p className="text-xs text-cyan-300 font-pixel text-[9px] mb-4 cjk-text">
                  {t.victorySubtitle}
                </p>
                <p className="text-xs text-slate-300 mb-6 leading-relaxed cjk-text font-sans">
                  {t.victoryDesc}
                </p>

                <div className="grid grid-cols-2 gap-3 bg-slate-950 p-4 rounded-lg border border-slate-800 mb-6 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500 block font-pixel text-[10px]">{t.totalCoins}</span>
                    <span className="font-bold text-amber-400 font-mono text-sm">{coins} 🪙</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-pixel text-[10px]">{t.stagesConquered}</span>
                    <span className="font-bold text-emerald-400 font-mono text-sm">3 / 3</span>
                  </div>
                </div>

                <button
                  onClick={handleRestartFull}
                  className="w-full py-3 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-pixel transition-colors flex items-center justify-center gap-2 shadow-lg hover:scale-[1.01]"
                >
                  <RotateCcw size={14} />
                  <span>{t.playAgainButton}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 8. CONTROLS GUIDE FOOTER */}
      <footer className="w-full max-w-4xl px-4 py-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 font-pixel">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px]">
          <span>{t.controlsMove}</span>
          <span>·</span>
          <span>{t.controlsDash}</span>
          <span>·</span>
          <span>{t.controlsInteract}</span>
          <span>·</span>
          <span>{t.controlsSkills}</span>
          <span>·</span>
          <span className="text-amber-400">{t.controlsLanguage}</span>
        </div>
        <div className="hidden md:block text-slate-600 text-[10px]">
          {t.controlsEngine}
        </div>
      </footer>

      {/* 9. KAEL SPRITE SHEET INSPECTOR MODAL */}
      <SpriteSheetModal
        isOpen={showSpriteSheetModal}
        onClose={() => setShowSpriteSheetModal(false)}
      />

      {/* 10. ANCIENT RUIN TILESET INSPECTOR MODAL */}
      <TilesetModal
        isOpen={showTilesetModal}
        onClose={() => setShowTilesetModal(false)}
      />

      {/* 11. TRAPS & PUZZLE MECHANICS INSPECTOR MODAL */}
      <TrapsModal
        isOpen={showTrapsModal}
        onClose={() => setShowTrapsModal(false)}
      />

      {/* 12. UNIFIED UI KIT & CHARACTER PORTRAIT INSPECTOR MODAL */}
      <UIKitModal
        isOpen={showUIKitModal}
        onClose={() => setShowUIKitModal(false)}
      />
    </div>
  );
}
