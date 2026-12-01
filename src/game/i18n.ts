/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'ko' | 'ja' | 'en';

export interface Translations {
  // Title & Metadata
  gameTitle: string;
  gameSubtitle: string;
  gameGenre: string;
  gameDescription: string;
  startButton: string;
  resumeButton: string;
  playAgainButton: string;
  respawnButton: string;
  
  // Navigation & Language Selection
  languageSelectLabel: string;
  languageName: string;
  
  // HUD & Top Bar
  healthLabel: string;
  coinsLabel: string;
  stageBadge: string;
  skillsMenuButton: string;
  trapsButton: string;
  uiKitButton: string;
  spriteButton: string;
  tilesetButton: string;
  downloadSingleFile: string;
  muteAudio: string;
  unmuteAudio: string;

  // Controls Guide
  controlsMove: string;
  controlsDash: string;
  controlsInteract: string;
  controlsSkills: string;
  controlsLanguage: string;
  controlsTraps: string;
  controlsUIKit: string;
  controlsEngine: string;

  // Dialogue & Prompts
  dialogueContinue: string;
  dialogueChooseAnswer: string;
  promptReadMonolith: string;
  promptReadAncientStele: string;
  promptOpenChest: string;
  promptRotateMirror: string;
  promptStrikeBoss: string;
  promptTalkEcho: string;
  promptTradeOrdo: string;
  doorLocked: string;
  doorOpened: string;
  
  // Game Over & Victory
  gameOverTitle: string;
  gameOverDesc: string;
  preservedCoins: string;
  victoryTitle: string;
  victorySubtitle: string;
  victoryDesc: string;
  totalCoins: string;
  stagesConquered: string;

  // Stages Info
  stages: {
    s1Title: string;
    s1Subtitle: string;
    s2Title: string;
    s2Subtitle: string;
    s3Title: string;
    s3Subtitle: string;
  };

  // Skill Tree
  skillTreeTitle: string;
  skillTreeCoinsDesc: string;
  skillLearned: string;
  branchExploration: string;
  branchMobility: string;
  branchWisdom: string;
  skills: {
    explorersLens: { name: string; desc: string };
    secretSensor: { name: string; desc: string };
    featherRoll: { name: string; desc: string };
    sphereDash: { name: string; desc: string };
    insightEcho: { name: string; desc: string };
    aetherExtend: { name: string; desc: string };
  };

  // NPC Dialogues
  dialogues: {
    speakerEcho: string;
    speakerOrdo: string;
    speakerStele: string;
    speakerMonolith: string;
    echoStage1: string;
    echoStage2: string;
    echoStage3: string;
    ordoGreeting: string;
    monolithStage1: string;
    monolithStage2Question: string;
    monolithStage2Choice1: string;
    monolithStage2Choice2: string;
    monolithStage2Choice3: string;
    monolithStage2RespWrong1: string;
    monolithStage2RespCorrect: string;
    monolithStage2RespWrong2: string;
    monolithSolvedMsg: string;
  };
}

export const I18N: Record<Language, Translations> = {
  ko: {
    gameTitle: '유적의 파수꾼: 잊혀진 크로니클',
    gameSubtitle: '잊혀진 크로니클',
    gameGenre: '레트로 2D 액션 퍼즐 어드벤처',
    gameDescription:
      '망각 속으로 사라진 고대 석조 사원에서 깨어났습니다. 치명적인 가시 함정과 화염구를 회피하고, 고대 반사경을 조작하여 천체 룬의 비밀을 풀고, 사원의 거신 에델가르트와의 결전에 승리하십시오.',
    startButton: '모험 시작 [Space / Enter]',
    resumeButton: '탐험 재개 [K]',
    playAgainButton: '다시 플레이 [Space]',
    respawnButton: '체크포인트에서 부활 [Space]',

    languageSelectLabel: '언어 선택 / Language',
    languageName: '한국어',

    healthLabel: '체력',
    coinsLabel: '고대 코인',
    stageBadge: '스테이지',
    skillsMenuButton: '성소 기술',
    trapsButton: '함정',
    uiKitButton: 'UI 킷',
    spriteButton: '카엘',
    tilesetButton: '타일셋',
    downloadSingleFile: '단일 HTML 다운로드',
    muteAudio: '음소거 (M)',
    unmuteAudio: '소리 켜기 (M)',

    controlsMove: 'WASD / 방향키 : 이동',
    controlsDash: 'Space : 회피 대시 (무적)',
    controlsInteract: '[E] : 조사 / 작동 / 공격',
    controlsSkills: '[K] : 기술 성소',
    controlsLanguage: '[L] : 언어 전환',
    controlsTraps: '[P] : 함정 기믹',
    controlsUIKit: '[U] : UI 킷',
    controlsEngine: 'HTML5 픽셀 아트 엔진',

    dialogueContinue: '[Space / E 계속]',
    dialogueChooseAnswer: '답을 선택하십시오:',
    promptReadMonolith: '[E] 모놀리스 수수께끼 읽기',
    promptReadAncientStele: '[E] 고대 석비 명문 읽기',
    promptOpenChest: '[E] 보물상자 열기',
    promptRotateMirror: '[E] 반사경 회전',
    promptStrikeBoss: '[E] 기절한 거신 타격!',
    promptTalkEcho: '[E] 에코와 대화',
    promptTradeOrdo: '[E] 상인 오르도와 거래',
    doorLocked: '잠김',
    doorOpened: '열림',

    gameOverTitle: '유적에서 쓰러졌습니다',
    gameOverDesc: '사원의 치명적인 함정이 당신을 덮쳤습니다. 성소의 관문에서 당신의 영혼이 다시 타오릅니다.',
    preservedCoins: '보존된 고대 코인',
    victoryTitle: '잊혀진 크로니클의 회복!',
    victorySubtitle: '태고의 거신 에델가르트 토벌 완료',
    victoryDesc: '사원의 모든 시련을 통과하고, 신성한 성유물을 손에 넣었습니다. 고대 유적은 다시 깊은 평온에 잠깁니다.',
    totalCoins: '획득한 고대 코인',
    stagesConquered: '클리어한 시련',

    stages: {
      s1Title: '스테이지 1',
      s1Subtitle: '시련의 관문',
      s2Title: '스테이지 2',
      s2Subtitle: '물의 회랑',
      s3Title: '스테이지 3',
      s3Subtitle: '시련의 심장',
    },

    skillTreeTitle: '고대 성소 기술 전수',
    skillTreeCoinsDesc: '보유 중인 고대 코인:',
    skillLearned: '습득 완료',
    branchExploration: '탐험 계통 (Exploration)',
    branchMobility: '기동 계통 (Mobility)',
    branchWisdom: '지혜 계통 (Wisdom)',

    skills: {
      explorersLens: {
        name: '비전의 안목 (Explorer\'s Lens)',
        desc: '숨겨진 비밀 통로의 균열, 광학 도관 단서, 함정의 발동 범위를 환하게 밝힙니다.',
      },
      secretSensor: {
        name: '아티팩트 감지 (Secret Sensor)',
        desc: '열리지 않은 보물상자나 비밀 방 근처에 도달하면 신비로운 천상의 차임벨이 울립니다.',
      },
      featherRoll: {
        name: '구르기 회피 (Feather Roll)',
        desc: '대시 거리가 40% 증가하고 쿨다운이 감소하며, 잔상 이펙트가 발생합니다.',
      },
      sphereDash: {
        name: '구체 돌풍 (Sphere Dash)',
        desc: '대시 발동 시 강력한 운동 충격파를 방출하여 날아오는 투사체와 낙석 파편을 분쇄합니다.',
      },
      insightEcho: {
        name: '고대 통찰 (Insight Echo)',
        desc: '에코가 위험 함정이 작동하기 전 미리 경고하며, 고대 수수께끼의 심층 힌트를 제공합니다.',
      },
      aetherExtend: {
        name: '에테르 과충전 (Aether Extend)',
        desc: '최대 체력을 영구히 하트 +1 증가시키며, 대시 기력 회복 속도를 향상시킵니다.',
      },
    },

    dialogues: {
      speakerEcho: '에코 (수호 정령)',
      speakerOrdo: '오르도 (해골 상인)',
      speakerStele: '찬란한 고대 석비',
      speakerMonolith: '깊은 샘의 모놀리스',
      echoStage1:
        '환영합니다, 방랑자여. 저는 유적의 인도자 에코입니다.\n\nWASD나 방향키로 이동하고, 스페이스바로 대시하여 가시 함정을 무적 상태로 돌파하세요! 세 개의 고대 천체 룬을 신성한 순서(태양 ➔ 달 ➔ 별)로 밟아 관문을 여십시오.',
      echoStage2:
        '물의 회랑에는 거대한 수수께끼의 모놀리스와 광학 도관이 잠들어 있습니다.\n\n[E]키로 반사경을 회전시켜 레이저 빔을 도관 수정에 연결하고, 돌 블록을 밀어 화염 분출구를 막으십시오! 회전 감시병의 붉은 레이저를 조심하세요.',
      echoStage3:
        '고대 거신 에델가르트가 깨어났습니다! 절대 방어막 때문에 직접 공격이 통하지 않습니다!\n\n거신의 충격파와 낙석을 회피하며 투기장 네 귀퉁이의 4대 사분면 룬을 모두 가동하여 방어막을 해제한 후, 기절한 틈을 타 [E]키로 결정타를 날리세요!',
      ordoGreeting:
        '히히히! 살아있는 녀석이 여기까지 오다니? 반갑구만, 뼈다귀 친구!\n\n난 이 유적에서 신비한 고대 유물을 수집하고 있지. [K]키를 눌러 획득한 고대 코인으로 6대 성소 기술을 습득하게나! 이 황천에서 가장 정직한 거래라구!',
      monolithStage1:
        '‘관문이 열리길 원한다면, 세 하늘에 경의를 표하라:\n첫째는 하늘을 밝히는 황금의 태양(Sun), 둘째는 조석을 다스리는 은빛의 달(Moon), 마지막은 영원을 지켜보는 보랏빛의 별(Star)이니라.’',
      monolithStage2Question:
        '‘폐 없이 흐르고, 망치 없이 단단한 화강암을 깎으며, 사막을 적시고 왕국을 침몰시키는 것은 무엇인가?’',
      monolithStage2Choice1: '1. 시간의 바람 (The Winds of Time)',
      monolithStage2Choice2: '2. 맑은 물 (Pure Water)',
      monolithStage2Choice3: '3. 용암 (Molten Lava)',
      monolithStage2RespWrong1: '모놀리스가 실망하듯 둔탁하게 울립니다. "바람은 목마른 자를 축이지 못하느니라."',
      monolithStage2RespCorrect: '모놀리스가 찬란한 에메랄드빛으로 공명합니다! "진실을 답하였도다. 수문이 열리리라."',
      monolithStage2RespWrong2: '붉은 글리프가 경고하듯 깜빡입니다. "용암은 오직 잿더미와 파멸만을 부를 뿐."',
      monolithSolvedMsg: '모놀리스가 맑은 에메랄드빛을 내뿜고 있습니다. 깊은 샘의 수수께끼는 이미 풀렸습니다.\n\n"맑은 물이 바위를 깎고 대지를 적신다."',
    },
  },

  ja: {
    gameTitle: '遺跡の守護者：失われたクロニクル',
    gameSubtitle: '失われたクロニクル',
    gameGenre: 'レトロ2Dアクションパズルアドベンチャー',
    gameDescription:
      '忘れ去られた太古の石造寺院で目覚めた探検者カエル。致命的なトゲ罠や火炎孔を潜り抜け、古代の反射鏡を操って光の導管を繋ぎ、守護巨神エーテルガルドを打ち倒してください。',
    startButton: '冒険を始める [Space / Enter]',
    resumeButton: '探索に戻る [K]',
    playAgainButton: 'もう一度遊ぶ [Space]',
    respawnButton: 'チェックポイントから復活 [Space]',

    languageSelectLabel: '言語選択 / Language',
    languageName: '日本語',

    healthLabel: '体力',
    coinsLabel: '古代コイン',
    stageBadge: 'ステージ',
    skillsMenuButton: '神殿スキル',
    trapsButton: '罠ギミック',
    uiKitButton: 'UIキット',
    spriteButton: 'カエル',
    tilesetButton: 'マップ',
    downloadSingleFile: '単一HTML保存',
    muteAudio: 'ミュート (M)',
    unmuteAudio: 'サウンドON (M)',

    controlsMove: 'WASD / 矢印キー : 移動',
    controlsDash: 'Space : ダッシュ回避 (無敵)',
    controlsInteract: '[E] : 調べる / 操作 / 攻撃',
    controlsSkills: '[K] : スキル習得',
    controlsLanguage: '[L] : 言語切替',
    controlsTraps: '[P] : トラップ仕様',
    controlsUIKit: '[U] : UIキット',
    controlsEngine: 'HTML5ドット絵エンジン',

    dialogueContinue: '[Space / Eキーで進む]',
    dialogueChooseAnswer: '答えを選択してください：',
    promptReadMonolith: '[E] モノリスの謎を読む',
    promptReadAncientStele: '[E] 古代の石碑を読む',
    promptOpenChest: '[E] 宝箱を開ける',
    promptRotateMirror: '[E] 反射鏡を回転',
    promptStrikeBoss: '[E] 気絶中の巨神に一撃！',
    promptTalkEcho: '[E] エコーと会話',
    promptTradeOrdo: '[E] 商人オルドと取引',
    doorLocked: '施錠中',
    doorOpened: '開放',

    gameOverTitle: '遺跡に倒れ伏す',
    gameOverDesc: '遺跡の過酷な罠に倒れました。しかし探検の魂は祭壇の門にて再び目覚めます。',
    preservedCoins: '保持された古代コイン',
    victoryTitle: '失われたクロニクルの奪還！',
    victorySubtitle: '守護巨神エーテルガルド撃破',
    victoryDesc: 'すべての古代試練を乗り越え、聖なる遺物を手に入れました。遺跡は再び永き眠りにつきます。',
    totalCoins: '獲得古代コイン',
    stagesConquered: '制覇した試練',

    stages: {
      s1Title: 'ステージ 1',
      s1Subtitle: '試練の関門',
      s2Title: 'ステージ 2',
      s2Subtitle: '水の回廊',
      s3Title: 'ステージ 3',
      s3Subtitle: '試練の心臓',
    },

    skillTreeTitle: '古代神殿の秘術伝承',
    skillTreeCoinsDesc: '所持古代コイン:',
    skillLearned: '習得済み',
    branchExploration: '探索系統 (Exploration)',
    branchMobility: '機動系統 (Mobility)',
    branchWisdom: '知恵系統 (Wisdom)',

    skills: {
      explorersLens: {
        name: '秘術の眼差し (Explorer\'s Lens)',
        desc: '隠された壁の亀裂、光の導管の軌道、トラップの作動境界を可視化します。',
      },
      secretSensor: {
        name: '遺物探知 (Secret Sensor)',
        desc: '未開封の宝箱や隠し部屋に接近すると、澄んだチャイム音が響き渡ります。',
      },
      featherRoll: {
        name: '羽根ローリング (Feather Roll)',
        desc: 'ダッシュ距離が40%伸び、クールダウンが短縮され、光の残像をまといます。',
      },
      sphereDash: {
        name: 'スフィアダッシュ (Sphere Dash)',
        desc: 'ダッシュ時に衝撃波を放ち、周囲の障害物や敵の落下瓦礫を弾き飛ばします。',
      },
      insightEcho: {
        name: 'エコーの慧眼 (Insight Echo)',
        desc: 'トラップ作動前にエコーが警告を発し、古代の謎解きの手がかりを囁きます。',
      },
      aetherExtend: {
        name: 'エーテル過充電 (Aether Extend)',
        desc: '最大体力をハート+1増加させ、ダッシュスタミナの回復速度を高めます。',
      },
    },

    dialogues: {
      speakerEcho: 'エコー (守護霊)',
      speakerOrdo: 'オルド (骸骨商人)',
      speakerStele: '輝く古代の石碑',
      speakerMonolith: '深き泉のモノリス',
      echoStage1:
        'ようこそ、旅人よ。私は遺跡の案内霊エコーです。\n\nWASDまたは方向キーで移動し、スペースキーのダッシュ無敵時間でトゲ罠を回避してください！ 3つの古代ルーンを聖なる順序（太陽 ➔ 月 ➔ 星）で踏んで関門を開放しましょう。',
      echoStage2:
        '水の回廊には謎解きのモノリスと光の導管が眠っています。\n\n[E]キーで反射鏡を回転させてレーザー光をクリスタルに導き、石ブロックを押して火炎孔を塞ぎましょう！ 回転監視ドローンの赤い光線には要注意です。',
      echoStage3:
        '古代巨神エーテルガルドが覚醒しました！ 結界により直接攻撃が効きません！\n\n衝撃波と落下岩を回避しながら、四方の象限ルーンをすべて起動して結界を破り、気絶中に[E]キーでトドメを刺してください！',
      ordoGreeting:
        'ヒヒヒ！ 生きた人間がここまで来るとはな！ 珍しい客人だ。\n\nワシは遺跡の骨董品を集めている商人オルドだ。[K]キーを押して集めた古代コインで6つの秘術を習得していくといいぞ！ 冥府で最も値打ちのある取引だ！',
      monolithStage1:
        '『扉を開かんと欲するなら、三つの天を讃えよ：\n第1に天を統べる黄金の太陽（Sun）、第2に潮を満たす白銀の月（Moon）、最後に永遠を見守る紫の星（Star）なり。』',
      monolithStage2Question:
        '『肺なくして流れ、槌なくして花崗岩を穿ち、砂漠を潤し王国を呑み込むものは何ぞ？』',
      monolithStage2Choice1: '1. 時の風 (The Winds of Time)',
      monolithStage2Choice2: '2. 清らかな水 (Pure Water)',
      monolithStage2Choice3: '3. 溶岩 (Molten Lava)',
      monolithStage2RespWrong1: '石碑が鈍く軋む。「風は渇きを癒せぬ。」',
      monolithStage2RespCorrect: '石碑が眩いエメラルドの光を放つ！「真実を語りたり。水門が開かれん。」',
      monolithStage2RespWrong2: 'ルーンが赤く点滅する。「溶岩は灰と破滅をもたらすのみ。」',
      monolithSolvedMsg: '石碑がエメラルドの光を静かに湛えています。深き泉の謎はすでに解かれました。\n\n「清らかな水が岩を穿ち大地を潤す。」',
    },
  },

  en: {
    gameTitle: 'Guardians of the Ruins: The Lost Chronicle',
    gameSubtitle: 'The Lost Chronicle',
    gameGenre: 'Retro 2D Action-Puzzle Adventure',
    gameDescription:
      'Awaken in forgotten stone chambers. Dodge lethal spike traps, push ancient blocks, manipulate optical laser mirrors, solve celestial puzzles, and vanquish Aethelgard the Prime Titan.',
    startButton: 'Begin Adventure [Space / Enter]',
    resumeButton: 'Resume Exploration [K]',
    playAgainButton: 'Play Again [Space]',
    respawnButton: 'Respawn at Checkpoint [Space]',

    languageSelectLabel: 'Language Selection',
    languageName: 'English',

    healthLabel: 'HP',
    coinsLabel: 'Ancient Coins',
    stageBadge: 'Stage',
    skillsMenuButton: 'Skills',
    trapsButton: 'Traps',
    uiKitButton: 'UI Kit',
    spriteButton: 'Kael',
    tilesetButton: 'Tiles',
    downloadSingleFile: 'Download HTML',
    muteAudio: 'Mute Audio (M)',
    unmuteAudio: 'Unmute Audio (M)',

    controlsMove: 'WASD / Arrows : Move',
    controlsDash: 'Space : Dash / Roll (i-frames)',
    controlsInteract: '[E] : Interact / Strike',
    controlsSkills: '[K] : Sanctum Upgrades',
    controlsLanguage: '[L] : Toggle Language',
    controlsTraps: '[P] : Traps Inspector',
    controlsUIKit: '[U] : UI Kit Studio',
    controlsEngine: 'HTML5 Pixel Art Engine',

    dialogueContinue: '[Space / E to continue]',
    dialogueChooseAnswer: 'Choose an answer:',
    promptReadMonolith: '[E] Read Monolith Riddle',
    promptReadAncientStele: '[E] Ancient Inscription',
    promptOpenChest: '[E] Open Chest',
    promptRotateMirror: '[E] Rotate Mirror',
    promptStrikeBoss: '[E] Strike Stunned Titan!',
    promptTalkEcho: '[E] Talk with Echo',
    promptTradeOrdo: '[E] Trade with Ordo',
    doorLocked: 'LOCKED',
    doorOpened: 'UNLOCKED',

    gameOverTitle: 'Fallen in the Ruins',
    gameOverDesc: 'The perilous traps have overwhelmed you. Your spirit rekindles at the sanctuary doorway.',
    preservedCoins: 'Preserved Ancient Coins',
    victoryTitle: 'The Lost Chronicle Restored!',
    victorySubtitle: 'Aethelgard Has Fallen',
    victoryDesc: 'You solved the ancient trials, breached the primal defenses, and secured the Sacred Relic. The ancient ruins rest in peace once more.',
    totalCoins: 'Total Coins',
    stagesConquered: 'Stages Conquered',

    stages: {
      s1Title: 'Stage 1',
      s1Subtitle: 'The Gateway',
      s2Title: 'Stage 2',
      s2Subtitle: 'The Water Chamber',
      s3Title: 'Stage 3',
      s3Subtitle: 'Heart of the Ruins',
    },

    skillTreeTitle: 'Sanctum Ancient Upgrades',
    skillTreeCoinsDesc: 'Available Ancient Coins:',
    skillLearned: 'Learned',
    branchExploration: 'Exploration Branch',
    branchMobility: 'Mobility Branch',
    branchWisdom: 'Wisdom Branch',

    skills: {
      explorersLens: {
        name: 'Explorer\'s Lens',
        desc: 'Reveals concealed wall fissures, optical conduit hints, and trap boundaries.',
      },
      secretSensor: {
        name: 'Secret Sensor',
        desc: 'Plays an ethereal harmonic chime when approaching unopened chests and secret rooms.',
      },
      featherRoll: {
        name: 'Feather Roll',
        desc: '+40% dash distance, faster stamina cooldown, and ethereal light afterimage trails.',
      },
      sphereDash: {
        name: 'Sphere Dash',
        desc: 'Dash creates a kinetic shockwave that deflects projectiles and damages surrounding hazards.',
      },
      insightEcho: {
        name: 'Insight Echo',
        desc: 'Echo warns of upcoming hazards and provides deeper ancient riddle lore hints.',
      },
      aetherExtend: {
        name: 'Aether Extend',
        desc: 'Permanently increases Max Health by +1 Heart and accelerates dash recovery rate.',
      },
    },

    dialogues: {
      speakerEcho: 'Echo (Guardian Spirit)',
      speakerOrdo: 'Ordo (Skull Merchant)',
      speakerStele: 'Ancient Stele of Radiance',
      speakerMonolith: 'Monolith of the Deep Spring',
      echoStage1:
        'Greetings, seeker. I am Echo. The ruin ahead is locked by ancient trials.\n\nUse WASD or Arrow Keys to move, and Spacebar to Dash through spikes with brief invulnerability! Step on the 3 Celestial Runes in the sacred order: Sun ➔ Moon ➔ Star.',
      echoStage2:
        'The Water Chamber holds ancient optical conduits. Look to the south corridor: a blue beam emitter shoots pure energy!\n\nAlign the rotatable mirrors with [E] to reflect the laser into the cyan receptive crystal to unseal the chamber vault!',
      echoStage3:
        'BEHOLD! Aethelgard, the Prime Titan! His ancient shield makes him invulnerable to direct harm!\n\nActivate all FOUR celestial quadrant runes around the arena while dodging his ground shockwaves and falling debris to break his shield, then strike with [E] while he is stunned!',
      ordoGreeting:
        'Hehehe! Greetings, mortal bonebag! Need rare artifacts? I collect shiny baubles from doomed adventurers.\n\nPress [K] anytime to spend your coins on the 6 Sanctum Upgrades—Exploration, Mobility, and Ancient Wisdom branches! Best bargains this side of the abyss!',
      monolithStage1:
        '"Before the doorway will yield, the seeker must kindle the three heavens:\nFirst the golden Sun that crowns the sky, then the silvery Moon that calms the tides, and lastly the purple Star that watches through eternity."',
      monolithStage2Question:
        '"What flows without lungs, carves solid granite without hammer, and slakes the desert yet drowns kingdoms?"',
      monolithStage2Choice1: '1. The Winds of Time',
      monolithStage2Choice2: '2. Pure Water',
      monolithStage2Choice3: '3. Molten Lava',
      monolithStage2RespWrong1: 'The stone groans in disappointment. "Wind cannot quench the thirsty throat."',
      monolithStage2RespCorrect: 'The monolith hums with brilliant emerald luminescence! "Thou hast spoken true. The floodgates loosen."',
      monolithStage2RespWrong2: 'The glyphs flicker red. "Lava brings only ash and ruin."',
      monolithSolvedMsg: 'The monolith hums softly in tranquil emerald light. The riddle of the deep spring has already been answered.\n\n"Pure Water carves stone and slakes the earth."',
    },
  },
};
