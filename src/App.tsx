import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, RotateCcw, HelpCircle, PlusCircle, Coins, Award, 
  ShoppingBag, Settings, Volume2, VolumeX, ArrowLeft, 
  Sparkles, Gift, Crown, Trophy, Check, Zap, EyeOff, Timer,
  Copy, Share2, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateLevel, getHint } from './levels';
import { Tube, GameMode, TubeSkin, LiquidEffect, BackgroundTheme } from './types';
import { TUBE_SKINS, LIQUID_EFFECTS, THEMES } from './presets';
import { 
  playTapSound, playPourSound, playCompleteSound, 
  playLevelCompleteSound, playErrorSound, toggleMute, isMuted 
} from './sound';

interface QuizQuestion {
  targetName: string;
  targetColor: string;
  question: string;
  options: {
    id: string; // 'A', 'B', 'C', 'D'
    color1: string;
    color1Name: string;
    color2: string;
    color2Name: string;
  }[];
  correctOptionId: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    targetName: 'Pink',
    targetColor: '#FFB6C1',
    question: 'Which combination makes Pink?',
    options: [
      { id: 'A', color1: '#EF4444', color1Name: 'Red', color2: '#FFFFFF', color2Name: 'White' },
      { id: 'B', color1: '#3B82F6', color1Name: 'Blue', color2: '#F59E0B', color2Name: 'Yellow' },
      { id: 'C', color1: '#EF4444', color1Name: 'Red', color2: '#3B82F6', color2Name: 'Blue' },
      { id: 'D', color1: '#10B981', color1Name: 'Green', color2: '#FFFFFF', color2Name: 'White' },
    ],
    correctOptionId: 'A'
  },
  {
    targetName: 'Green',
    targetColor: '#B2F2BB',
    question: 'Which combination makes Green?',
    options: [
      { id: 'A', color1: '#EF4444', color1Name: 'Red', color2: '#3B82F6', color2Name: 'Blue' },
      { id: 'B', color1: '#87CEEB', color1Name: 'Blue', color2: '#FFFACD', color2Name: 'Yellow' },
      { id: 'C', color1: '#FFFACD', color1Name: 'Yellow', color2: '#EF4444', color2Name: 'Red' },
      { id: 'D', color1: '#E5DBFF', color1Name: 'Purple', color2: '#FFFFFF', color2Name: 'White' },
    ],
    correctOptionId: 'B'
  },
  {
    targetName: 'Purple',
    targetColor: '#E5DBFF',
    question: 'Which combination makes Purple?',
    options: [
      { id: 'A', color1: '#FFFACD', color1Name: 'Yellow', color2: '#87CEEB', color2Name: 'Blue' },
      { id: 'B', color1: '#B2F2BB', color1Name: 'Green', color2: '#FFFFFF', color2Name: 'White' },
      { id: 'C', color1: '#EF4444', color1Name: 'Red', color2: '#87CEEB', color2Name: 'Blue' },
      { id: 'D', color1: '#EF4444', color1Name: 'Red', color2: '#FFFACD', color2Name: 'Yellow' },
    ],
    correctOptionId: 'C'
  },
  {
    targetName: 'Orange',
    targetColor: '#FFD3B6',
    question: 'Which combination makes Orange?',
    options: [
      { id: 'A', color1: '#EF4444', color1Name: 'Red', color2: '#FFFACD', color2Name: 'Yellow' },
      { id: 'B', color1: '#B2F2BB', color1Name: 'Green', color2: '#87CEEB', color2Name: 'Blue' },
      { id: 'C', color1: '#E5DBFF', color1Name: 'Purple', color2: '#FFB6C1', color2Name: 'Pink' },
      { id: 'D', color1: '#87CEEB', color1Name: 'Blue', color2: '#FFFFFF', color2Name: 'White' },
    ],
    correctOptionId: 'A'
  },
  {
    targetName: 'Cyan',
    targetColor: '#87CEEB',
    question: 'Which combination makes Cyan?',
    options: [
      { id: 'A', color1: '#EF4444', color1Name: 'Red', color2: '#FFFFFF', color2Name: 'White' },
      { id: 'B', color1: '#87CEEB', color1Name: 'Blue', color2: '#B2F2BB', color2Name: 'Green' },
      { id: 'C', color1: '#E5DBFF', color1Name: 'Purple', color2: '#FFFACD', color2Name: 'Yellow' },
      { id: 'D', color1: '#87CEEB', color1Name: 'Blue', color2: '#FFFFFF', color2Name: 'White' },
    ],
    correctOptionId: 'B'
  }
];

function getQuizQuestion(index: number): QuizQuestion {
  const baseCount = QUIZ_QUESTIONS.length;
  if (index < baseCount) {
    return QUIZ_QUESTIONS[index];
  }
  
  // Seed-based pseudo-random question generator for infinite quiz levels!
  const random = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };
  
  const pool = [
    { targetName: 'Pink', targetColor: '#FFB6C1', correct: { name1: 'Red', color1: '#EF4444', name2: 'White', color2: '#FFFFFF' } },
    { targetName: 'Green', targetColor: '#B2F2BB', correct: { name1: 'Blue', color1: '#3B82F6', name2: 'Yellow', color2: '#FFFACD' } },
    { targetName: 'Purple', targetColor: '#E5DBFF', correct: { name1: 'Red', color1: '#EF4444', name2: 'Blue', color2: '#3B82F6' } },
    { targetName: 'Orange', targetColor: '#FFD3B6', correct: { name1: 'Red', color1: '#EF4444', name2: 'Yellow', color2: '#FFFACD' } },
    { targetName: 'Cyan', targetColor: '#87CEEB', correct: { name1: 'Blue', color1: '#3B82F6', name2: 'Green', color2: '#B2F2BB' } },
    { targetName: 'Lime Green', targetColor: '#D8F3DC', correct: { name1: 'Green', color1: '#10B981', name2: 'Yellow', color2: '#FFFACD' } },
    { targetName: 'Magenta', targetColor: '#FF00FF', correct: { name1: 'Pink', color1: '#FFB6C1', name2: 'Purple', color2: '#E5DBFF' } },
    { targetName: 'Teal', targetColor: '#2DD4BF', correct: { name1: 'Green', color1: '#10B981', name2: 'Blue', color2: '#3B82F6' } },
    { targetName: 'Lavender', targetColor: '#E0E7FF', correct: { name1: 'Purple', color1: '#E5DBFF', name2: 'White', color2: '#FFFFFF' } },
    { targetName: 'Amber', targetColor: '#F59E0B', correct: { name1: 'Yellow', color1: '#FFFACD', name2: 'Orange', color2: '#FFD3B6' } },
  ];
  
  const selectedPart = pool[Math.floor(random(index) * pool.length)];
  const wrongOptionsPool = pool.filter(p => p.targetName !== selectedPart.targetName);
  const correctId = ['A', 'B', 'C', 'D'][Math.floor(random(index + 3.14) * 4)];
  
  const options = ['A', 'B', 'C', 'D'].map((id) => {
    if (id === correctId) {
      return {
        id,
        color1: selectedPart.correct.color1,
        color1Name: selectedPart.correct.name1,
        color2: selectedPart.correct.color2,
        color2Name: selectedPart.correct.name2,
      };
    } else {
      const randIdx = Math.floor(random(index + id.charCodeAt(0) * 1.5) * wrongOptionsPool.length);
      const wrong = wrongOptionsPool[randIdx];
      return {
        id,
        color1: wrong.correct.color1,
        color1Name: wrong.correct.name1,
        color2: wrong.correct.color2,
        color2Name: wrong.correct.name2,
      };
    }
  });

  return {
    targetName: selectedPart.targetName,
    targetColor: selectedPart.targetColor,
    question: `Which combination makes ${selectedPart.targetName}?`,
    options,
    correctOptionId: correctId
  };
}

export default function App() {
  // Game States
  const [level, setLevel] = useState<number>(() => {
    const saved = localStorage.getItem('water_sort_level');
    return saved ? parseInt(saved) : 1;
  });
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('water_sort_coins');
    return saved ? parseInt(saved) : 350; // starts with a warm balance
  });
  const [isVipActive, setIsVipActive] = useState<boolean>(() => {
    return localStorage.getItem('water_sort_vip') === 'true';
  });
  const [subType, setSubType] = useState<'none' | 'monthly' | 'lifetime'>(() => {
    return (localStorage.getItem('water_sort_sub_type') as 'none' | 'monthly' | 'lifetime') || 'none';
  });
  const [referralCode] = useState<string>(() => {
    let saved = localStorage.getItem('water_sort_referral_code');
    if (!saved) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      saved = `SORT-${rand}`;
      localStorage.setItem('water_sort_referral_code', saved);
    }
    return saved;
  });
  const [referralInput, setReferralInput] = useState<string>('');
  const [referralCount, setReferralCount] = useState<number>(() => {
    return parseInt(localStorage.getItem('water_sort_referral_count') || '0');
  });
  const [isPremiumPromoActive, setIsPremiumPromoActive] = useState<boolean>(() => {
    return localStorage.getItem('water_sort_premium_promo') === 'true';
  });
  const [showPremiumHub, setShowPremiumHub] = useState<boolean>(false);
  const [copiedReferral, setCopiedReferral] = useState<boolean>(false);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [currentTab, setCurrentTab] = useState<'home' | 'game' | 'shop' | 'rewards' | 'leaderboard' | 'events' | 'tournament' | 'wallet'>('home');
  
  // Customization State
  const [activeSkin, setActiveSkin] = useState<string>('default');
  const [activeEffect, setActiveEffect] = useState<string>('normal');
  const [activeTheme, setActiveTheme] = useState<string>('minimalism');
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(['default']);
  const [unlockedEffects, setUnlockedEffects] = useState<string[]>(['normal']);
  const [unlockedThemes, setUnlockedThemes] = useState<string[]>(['minimalism', 'zen']);

  // Quiz Mode State
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizAnsweredCorrectly, setQuizAnsweredCorrectly] = useState<boolean | null>(null);

  // Tournament & Wallet States (Color Clash Tournament)
  const [walletInr, setWalletInr] = useState<number>(() => {
    const saved = localStorage.getItem('tournament_inr');
    return saved ? parseFloat(saved) : 150.0;
  });
  const [walletUsd, setWalletUsd] = useState<number>(() => {
    const saved = localStorage.getItem('tournament_usd');
    return saved ? parseFloat(saved) : 15.0;
  });
  const [xpPoints, setXpPoints] = useState<number>(() => {
    const saved = localStorage.getItem('tournament_xp');
    return saved ? parseInt(saved) : 120;
  });
  const [playerRankName, setPlayerRankName] = useState<string>(() => {
    const saved = localStorage.getItem('tournament_rank_name');
    return saved || 'Silver';
  });
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [tournamentState, setTournamentState] = useState<'idle' | 'matching' | 'playing' | 'celebration' | 'results'>('idle');
  const [selectedRegion, setSelectedRegion] = useState<'IN' | 'GLOBAL'>('IN');
  const [matchmakingTimer, setMatchmakingTimer] = useState<number>(5);
  const [opponents, setOpponents] = useState<any[]>([]);
  const [playerProgress, setPlayerProgress] = useState<number>(0);
  const [matchTimer, setMatchTimer] = useState<number>(0);
  const [playerCompleted, setPlayerCompleted] = useState<boolean>(false);
  const [playerRankInMatch, setPlayerRankInMatch] = useState<number>(1);
  const [hasCheated, setHasCheated] = useState<boolean>(false);
  const [cheatLogs, setCheatLogs] = useState<string[]>([]);
  const [lastActionTime, setLastActionTime] = useState<number>(0);
  const [actionCountInSecond, setActionCountInSecond] = useState<number>(0);
  
  // Custom Events / Wallet interaction
  const [isDepositOpen, setIsDepositOpen] = useState<boolean>(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<string>('50');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('100');
  const [upiIdInput, setUpiIdInput] = useState<string>('gamer@upi');
  const [paymentGateway, setPaymentGateway] = useState<string>('UPI');
  const [transactions, setTransactions] = useState<any[]>(() => {
    const saved = localStorage.getItem('tournament_txs');
    return saved ? JSON.parse(saved) : [
      { id: 'TXN-4927', type: 'deposit', amount: 100, currency: '₹', timestamp: '2026-05-19 14:24', status: 'SUCCESS', gateway: 'UPI' },
      { id: 'TXN-9411', type: 'entry_fee', amount: -20, currency: '₹', timestamp: '2026-05-19 18:41', status: 'SUCCESS', gateway: 'In-Game Balance' }
    ];
  });

  const [dailyMissions, setDailyMissions] = useState<any[]>([
    { id: 'm1', text: 'Win 3 Tournaments', target: 3, current: 1, rewardCoins: 250, rewardXp: 50, claimable: false, claimed: false },
    { id: 'm2', text: 'Solve in under 45 seconds', target: 1, current: 0, rewardCoins: 150, rewardXp: 30, claimable: false, claimed: false },
    { id: 'm3', text: 'Solve colors with 0 Undos', target: 1, current: 0, rewardCoins: 300, rewardXp: 60, claimable: false, claimed: false }
  ]);

  const updateInrWallet = (amount: number) => {
    setWalletInr(prev => {
      const next = parseFloat((prev + amount).toFixed(2));
      localStorage.setItem('tournament_inr', String(next));
      return next;
    });
  };

  const updateUsdWallet = (amount: number) => {
    setWalletUsd(prev => {
      const next = parseFloat((prev + amount).toFixed(2));
      localStorage.setItem('tournament_usd', String(next));
      return next;
    });
  };

  const updateXp = (amount: number) => {
    setXpPoints(prev => {
      const next = prev + amount;
      localStorage.setItem('tournament_xp', String(next));
      // Update Rank Level
      if (next > 1000) setPlayerRankName('Global Legend');
      else if (next > 700) setPlayerRankName('Master');
      else if (next > 450) setPlayerRankName('Diamond');
      else if (next > 250) setPlayerRankName('Gold');
      else if (next > 120) setPlayerRankName('Silver');
      else setPlayerRankName('Bronze');
      return next;
    });
  };

  // Gameplay Execution States
  const [tubes, setTubes] = useState<Tube[]>([]);
  const [selectedTubeId, setSelectedTubeId] = useState<number | null>(null);
  const [undoStack, setUndoStack] = useState<Tube[][]>([]);
  const [isPouring, setIsPouring] = useState<boolean>(false);
  const [pouringFromId, setPouringFromId] = useState<number | null>(null);
  const [pouringToId, setPouringToId] = useState<number | null>(null);
  const [pouringColor, setPouringColor] = useState<string | null>(null);
  
  // Game mode properties
  const [timeLeft, setTimeLeft] = useState<number>(90); // Time attack standard time
  const [isRevealed, setIsRevealed] = useState<boolean>(true); // For memory color mode
  const [revealedTubes, setRevealedTubes] = useState<number[]>([]); // Levels that are user-tapped to reveal in memory mode

  // Interface modifiers
  const [soundMuted, setSoundMuted] = useState<boolean>(isMuted());
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showWinModal, setShowWinModal] = useState<boolean>(false);
  const [activeHint, setActiveHint] = useState<{ from: number; to: number } | null>(null);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  
  // Simulated Rewarded Ads
  const [adState, setAdState] = useState<{
    isOpen: boolean;
    duration: number;
    rewardType: 'coins' | 'hint' | 'extra-tube' | 'bonus-5-levels' | null;
  }>({
    isOpen: false,
    duration: 0,
    rewardType: null,
  });

  // Load customizations and levels from localStorage
  useEffect(() => {
    const savedSkins = localStorage.getItem('unlocked_skins');
    const savedEffects = localStorage.getItem('unlocked_effects');
    const savedThemes = localStorage.getItem('unlocked_themes');
    const savedActiveSkin = localStorage.getItem('equipped_skin');
    const savedActiveEffect = localStorage.getItem('equipped_effect');
    const savedActiveTheme = localStorage.getItem('equipped_theme');
    
    if (savedSkins) setUnlockedSkins(JSON.parse(savedSkins));
    if (savedEffects) setUnlockedEffects(JSON.parse(savedEffects));
    if (savedThemes) setUnlockedThemes(JSON.parse(savedThemes));
    if (savedActiveSkin) setActiveSkin(savedActiveSkin);
    if (savedActiveEffect) setActiveEffect(savedActiveEffect);
    if (savedActiveTheme) setActiveTheme(savedActiveTheme);
  }, []);

  // Timer loop for Time Attack Mode
  useEffect(() => {
    let timerId: any = null;
    if (currentTab === 'game' && gameMode === 'time-attack' && !showWinModal && !adState.isOpen) {
      timerId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerId);
            playErrorSound();
            alert('Time is up! Re-initializing the level.');
            resetLevel();
            return 90;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [currentTab, gameMode, showWinModal, adState.isOpen, tubes]);

  // Memory mode temporal fade
  useEffect(() => {
    if (gameMode === 'memory' && currentTab === 'game') {
      setIsRevealed(true);
      const timer = setTimeout(() => {
        setIsRevealed(false);
      }, 4000); // Colors hidden after 4 seconds
      return () => clearTimeout(timer);
    }
  }, [level, gameMode, currentTab]);

  // Level setup logic
  const [movesCountInMatch, setMovesCountInMatch] = useState<number>(0);
  const loadGameLevel = (lvlNum: number, mode: GameMode) => {
    const freshTubes = generateLevel(lvlNum, mode === 'tournament' ? 'classic' : (mode as any));
    setTubes(freshTubes);
    setSelectedTubeId(null);
    setUndoStack([]);
    setActiveHint(null);
    setShowWinModal(false);
    setTimeLeft(90);
    setRevealedTubes([]);
    setMovesCountInMatch(0);
  };

  const joinTournamentRoom = (room: any) => {
    playTapSound();
    
    // Check wallet balance based on region/currency
    const isGlobal = room.region === 'GLOBAL';
    const balance = isGlobal ? walletUsd : walletInr;
    if (balance < room.entryFee) {
      playErrorSound();
      alert(`⛔ Insufficient Balance to enter this tournament room! Entry fee is ${room.entryCurrency}${room.entryFee}. Please deposit money in your wallet.`);
      setIsDepositOpen(true);
      setCurrentTab('wallet');
      return;
    }

    // Deduct entry fee
    if (isGlobal) {
      updateUsdWallet(-room.entryFee);
    } else {
      updateInrWallet(-room.entryFee);
    }

    // Add entry fee transaction record
    const feeTx = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'entry_fee',
      amount: -room.entryFee,
      currency: room.entryCurrency,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'SUCCESS',
      gateway: 'In-Game Balance'
    };
    setTransactions(prev => [feeTx, ...prev]);

    // Setup room
    setSelectedRoom(room);
    setTournamentState('matching');
    setMatchmakingTimer(5);
    setPlayerCompleted(false);
    setHasCheated(false);
    setCheatLogs([]);
    setPlayerProgress(0);
    setMatchTimer(0);
    setCurrentTab('game');
    setGameMode('tournament');

    // Generate simulated lobby competitors
    const namesIN = ['Rajesh 🇮🇳', 'Pooja 🇮🇳', 'Aarav 🇮🇳', 'Neha 🇮🇳', 'Vikram 🇮🇳', 'Kiran 🇮🇳', 'Ananya 🇮🇳', 'Rohan 🇮🇳', 'Sanya 🇮🇳'];
    const namesGlobal = ['Alex 🇺🇸', 'Emma 🇬🇧', 'Lucas 🌲', 'Yuki 🇯🇵', 'Hans 🇩🇪', 'Zara 🇿🇦', 'Chloe 🇨🇦', 'Liam 🇳🇿', 'Ivan 🇷🇺'];
    const pool = room.region === 'IN' ? namesIN : namesGlobal;
    
    // Pick 4 opponents
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const matched = shuffled.slice(0, 4).map((name, idx) => ({
      id: `opp-${idx}`,
      name,
      avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(name)}`,
      progress: 0,
      completed: false,
      isBot: true,
      region: room.region
    }));
    setOpponents(matched);
  };

  // Matchmaking Timer Countdown Side-Effect
  useEffect(() => {
    if (tournamentState !== 'matching') return;
    if (matchmakingTimer <= 0) {
      setTournamentState('playing');
      loadGameLevel(level, 'tournament');
      return;
    }

    const matchInterval = setInterval(() => {
      setMatchmakingTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(matchInterval);
  }, [tournamentState, matchmakingTimer]);

  const startNewGame = (mode: GameMode) => {
    setGameMode(mode);
    setCurrentTab('game');
    if (mode === 'quiz') {
      setQuizIndex(0);
      setQuizSelected(null);
      setQuizAnsweredCorrectly(null);
    } else if (mode === 'tournament') {
      setCurrentTab('tournament');
    } else {
      loadGameLevel(level, mode);
    }
  };

  const resetLevel = () => {
    playTapSound();
    loadGameLevel(level, gameMode);
  };

  const persistLevelUp = (nextLvl: number) => {
    setLevel(nextLvl);
    localStorage.setItem('water_sort_level', String(nextLvl));
  };

  const handleMuteToggle = () => {
    const isNowMuted = toggleMute();
    setSoundMuted(isNowMuted);
  };

  // Water Pouring Mechanics
  const handleTubeClick = (tubeId: number) => {
    if (isPouring) return;
    playTapSound();
    setActiveHint(null);

    // If Memory mode, clicking reveals this tube colors briefly for challenge
    if (gameMode === 'memory' && !isRevealed && !revealedTubes.includes(tubeId)) {
      setRevealedTubes(prev => [...prev, tubeId]);
      setTimeout(() => {
        setRevealedTubes(prev => prev.filter(id => id !== tubeId));
      }, 2000);
    }

    if (selectedTubeId === null) {
      // Select source tube
      const sourceTube = tubes.find(t => t.id === tubeId);
      if (!sourceTube || sourceTube.colors.length === 0) return;
      setSelectedTubeId(tubeId);
    } else {
      // Pour or re-select
      if (selectedTubeId === tubeId) {
        // Deselect
        setSelectedTubeId(null);
      } else {
        // Attempt pour from selectedTubeId to tubeId
        pourLiquid(selectedTubeId, tubeId);
      }
    }
  };

  const pourLiquid = (fromId: number, toId: number) => {
    const source = tubes.find(t => t.id === fromId);
    const dest = tubes.find(t => t.id === toId);

    if (!source || !dest) {
      setSelectedTubeId(null);
      return;
    }

    // Checking if dest has space
    if (dest.colors.length >= dest.capacity) {
      playErrorSound();
      setSelectedTubeId(null);
      return;
    }

    const sourceTopColor = source.colors[source.colors.length - 1];
    const destTopColor = dest.colors[dest.colors.length - 1];

    // Must match top color unless destination is empty
    if (dest.colors.length > 0 && sourceTopColor !== destTopColor) {
      playErrorSound();
      setSelectedTubeId(null);
      return;
    }

    // Record undo state before modifying
    const previousState = JSON.parse(JSON.stringify(tubes));
    setUndoStack(prev => [...prev, previousState]);

    // Count consecutive same-colored layers at the top of source
    let consecutiveCount = 0;
    for (let i = source.colors.length - 1; i >= 0; i--) {
      if (source.colors[i] === sourceTopColor) {
        consecutiveCount++;
      } else {
        break;
      }
    }

    const destEmptyCapacity = dest.capacity - dest.colors.length;
    const pourAmount = Math.min(consecutiveCount, destEmptyCapacity);

    // Liquid pouring transition animation
    setIsPouring(true);
    setPouringFromId(fromId);
    setPouringToId(toId);
    setPouringColor(sourceTopColor);
    playPourSound();

    setTimeout(() => {
      // Modify actual tubes state after pour delay
      setTubes(prevTubes => {
        return prevTubes.map(t => {
          if (t.id === fromId) {
            // Remove poured items
            return {
              ...t,
              colors: t.colors.slice(0, t.colors.length - pourAmount)
            };
          }
          if (t.id === toId) {
            // Push poured items
            const newColors = [...t.colors];
            for (let i = 0; i < pourAmount; i++) {
              newColors.push(sourceTopColor);
            }
            return {
              ...t,
              colors: newColors
            };
          }
          return t;
        });
      });

      // Increase move count for statistics
      setMovesCountInMatch(prev => {
        const next = prev + 1;
        // Anti-Cheat Engine Simulation
        const now = Date.now();
        if (lastActionTime > 0) {
          const gap = now - lastActionTime;
          if (gap < 120) {
            setHasCheated(true);
            const logMsg = `[Fair Play Rule API]: Suspicious activity detected. Extreme speed input (${gap}ms) flagged as abnormal speed hack protection rules!`;
            setCheatLogs(l => [...l, logMsg]);
          }
        }
        setLastActionTime(now);
        return next;
      });

      setIsPouring(false);
      setPouringFromId(null);
      setPouringToId(null);
      setPouringColor(null);
      setSelectedTubeId(null);
    }, 450);
  };

  // Simulated Real-Time Tournament Opponents Logic
  useEffect(() => {
    if (tournamentState !== 'playing' || playerCompleted) return;

    const opponentInterval = setInterval(() => {
      setOpponents(prevOpponents => {
        let anyFinished = false;
        const next = prevOpponents.map(opp => {
          if (opp.completed) {
            anyFinished = true;
            return opp;
          }
          // Base rate of completion depends on simulated bot stats
          const rate = Math.random() > 0.5 ? Math.floor(Math.random() * 8) + 2 : 0;
          const newProgress = Math.min(opp.progress + rate, 100);
          const isNowDone = newProgress >= 100;
          if (isNowDone) anyFinished = true;
          return {
            ...opp,
            progress: newProgress,
            completed: isNowDone,
            timeSec: isNowDone ? matchTimer : undefined
          };
        });

        // Update positions
        return next;
      });

      // Update matchTimer
      setMatchTimer(prev => prev + 1);
    }, 1000);

    return () => clearInterval(opponentInterval);
  }, [tournamentState, playerCompleted, matchTimer]);

  // Calculate current progress of the user based on correctly sorted colors
  useEffect(() => {
    if (tubes.length === 0) return;
    let correctTubes = 0;
    tubes.forEach(t => {
      if (t.colors.length === 0) {
        correctTubes += 0.5; // partial empty credit
        return;
      }
      const allMatching = t.colors.every(c => c === t.colors[0]);
      if (t.colors.length === 4 && allMatching) {
        correctTubes += 1.0;
      }
    });
    const maxPossible = tubes.length;
    const rawProgress = Math.min(Math.floor((correctTubes / (maxPossible - 1)) * 100), 99);
    setPlayerProgress(rawProgress);
  }, [tubes]);

  // Level Completion Check
  useEffect(() => {
    if (tubes.length === 0 || isPouring) return;

    const isFinished = tubes.every(t => {
      if (t.colors.length === 0) return true; // Empty tube is clean
      // Full tube with all exactly matching matching colors
      const isFull = t.colors.length === 4;
      const allMatching = t.colors.every(c => c === t.colors[0]);
      return isFull && allMatching;
    });

    if (isFinished) {
      playLevelCompleteSound();
      playCompleteSound();

      if (gameMode === 'tournament') {
        setPlayerCompleted(true);
        setPlayerProgress(100);
        
        // Calculate how many opponents finished before player
        const activeDone = opponents.filter(o => o.completed).length;
        const finalRank = activeDone + 1;
        setPlayerRankInMatch(finalRank);

        // Distribute Rewards based on rank placing and entry currency!
        const isGlobal = selectedRoom?.region === 'GLOBAL';
        const curSym = isGlobal ? '$' : '₹';
        let cashReward = 0;
        let coinBonus = 50;
        let xpBonus = 20;

        // Participation small rewards given to everyone (even losing players)
        if (finalRank === 1) {
          cashReward = selectedRoom ? parseFloat((selectedRoom.entryFee * 2.5).toFixed(1)) : 10;
          coinBonus = 300;
          xpBonus = 100;
        } else if (finalRank === 2) {
          cashReward = selectedRoom ? parseFloat((selectedRoom.entryFee * 1.5).toFixed(1)) : 5;
          coinBonus = 150;
          xpBonus = 60;
        } else if (finalRank <= 3) {
          cashReward = selectedRoom ? parseFloat((selectedRoom.entryFee * 0.8).toFixed(1)) : 2;
          coinBonus = 80;
          xpBonus = 40;
        } else {
          // Even losers get small participation rewards!
          cashReward = 0;
          coinBonus = 25; // small coins
          xpBonus = 10;   // XP
        }

        // Add to Wallet
        if (isGlobal) {
          updateUsdWallet(cashReward);
        } else {
          updateInrWallet(cashReward);
        }
        updateCoins(coinBonus);
        updateXp(xpBonus);

        // Record tournament history transaction
        const newTx = {
          id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
          type: 'winning_payout',
          amount: cashReward,
          currency: curSym,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: 'SUCCESS',
          gateway: 'Tournament Payout'
        };
        setTransactions(prev => [newTx, ...prev]);

        // Daily Mission Check triggers
        setDailyMissions(prev => {
          return prev.map(mission => {
            if (mission.id === 'm1' && finalRank === 1) {
              const nextCur = Math.min(mission.current + 1, mission.target);
              return { ...mission, current: nextCur, claimable: nextCur >= mission.target };
            }
            if (mission.id === 'm2' && matchTimer <= 45) {
              return { ...mission, current: 1, claimable: true };
            }
            if (mission.id === 'm3' && undoStack.length === 0) {
              return { ...mission, current: 1, claimable: true };
            }
            return mission;
          });
        });

        setTournamentState('celebration');

      } else {
        setShowWinModal(true);
        // Give Coins reward
        const levelCoins = 100 + level * 5;
        updateCoins(levelCoins);
      }
    }
  }, [tubes, isPouring]);

  const updateCoins = (amount: number) => {
    setCoins(prev => {
      const next = prev + amount;
      localStorage.setItem('water_sort_coins', String(next));
      return next;
    });
  };

  // Undo power-up
  const handleUndo = () => {
    if (undoStack.length === 0 || isPouring) return;
    playTapSound();
    const previous = undoStack[undoStack.length - 1];
    setTubes(previous);
    setUndoStack(prev => prev.slice(0, prev.length - 1));
  };

  // Trigger simulated rewarded ad popup
  const watchAd = (reward: 'coins' | 'hint' | 'extra-tube' | 'bonus-5-levels') => {
    playTapSound();
    setAdState({
      isOpen: true,
      duration: 5,
      rewardType: reward,
    });
  };

  // Ads counter runner
  useEffect(() => {
    let adInterval: any = null;
    if (adState.isOpen) {
      adInterval = setInterval(() => {
        setAdState(prev => {
          if (prev.duration <= 1) {
            clearInterval(adInterval);
            // Grant rewards
            executeAdReward(prev.rewardType);
            return { isOpen: false, duration: 0, rewardType: null };
          }
          return { ...prev, duration: prev.duration - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(adInterval);
  }, [adState.isOpen]);

  const executeAdReward = (type: 'coins' | 'hint' | 'extra-tube' | 'bonus-5-levels' | null) => {
    if (type === 'coins') {
      updateCoins(250);
    } else if (type === 'hint') {
      const hint = getHint(tubes);
      if (hint) {
        setActiveHint(hint);
        updateCoins(10); // free plus coins
      }
    } else if (type === 'extra-tube') {
      setTubes(prev => {
        const nextId = prev.length + 1;
         return [...prev, { id: nextId, colors: [], capacity: 4 }];
      });
    } else if (type === 'bonus-5-levels') {
      updateCoins(500);
      alert('🏆 5 Levels Marathon Completed! Claimed 500 Gold Coins Reward!');
    }
  };

  // Hint Logic
  const handleHint = () => {
    playTapSound();
    const hint = getHint(tubes);
    if (!hint) {
      alert('No moves available! Consider using Undo, adding an empty Tube, or Restarting.');
      return;
    }

    if (isVipActive) {
      setActiveHint(hint);
      return;
    }

    if (coins >= 50) {
      updateCoins(-50);
      setActiveHint(hint);
    } else {
      // watch ad instead
      watchAd('hint');
    }
  };

  // Shop item unlock/equip logic
  const buyOrEquipSkin = (skin: TubeSkin) => {
    playTapSound();
    if (unlockedSkins.includes(skin.id)) {
      setActiveSkin(skin.id);
      localStorage.setItem('equipped_skin', skin.id);
    } else {
      if (coins >= skin.price) {
        updateCoins(-skin.price);
        const updated = [...unlockedSkins, skin.id];
        setUnlockedSkins(updated);
        localStorage.setItem('unlocked_skins', JSON.stringify(updated));
        setActiveSkin(skin.id);
        localStorage.setItem('equipped_skin', skin.id);
      }
    }
  };

  const buyOrEquipEffect = (effect: LiquidEffect) => {
    playTapSound();
    if (unlockedEffects.includes(effect.id)) {
      setActiveEffect(effect.id);
      localStorage.setItem('equipped_effect', effect.id);
    } else {
      if (coins >= effect.price) {
        updateCoins(-effect.price);
        const updated = [...unlockedEffects, effect.id];
        setUnlockedEffects(updated);
        localStorage.setItem('unlocked_effects', JSON.stringify(updated));
        setActiveEffect(effect.id);
        localStorage.setItem('equipped_effect', effect.id);
      }
    }
  };

  const buyOrEquipTheme = (theme: BackgroundTheme) => {
    playTapSound();
    if (unlockedThemes.includes(theme.id)) {
      setActiveTheme(theme.id);
      localStorage.setItem('equipped_theme', theme.id);
    } else {
      if (coins >= theme.price) {
        updateCoins(-theme.price);
        const updated = [...unlockedThemes, theme.id];
        setUnlockedThemes(updated);
        localStorage.setItem('unlocked_themes', JSON.stringify(updated));
        setActiveTheme(theme.id);
        localStorage.setItem('equipped_theme', theme.id);
      }
    }
  };

  // Daily Spin Wheel
  const triggerDailySpin = () => {
    if (isSpinning) return;
    playTapSound();
    setIsSpinning(true);
    setSpinResult(null);

    setTimeout(() => {
      const rewardsList = ['+150 Coins', '+500 Coins', 'Classic Tube Royal Upgrade', '+50 Coins', 'Rainbow Chaos Skin', '+100 Coins'];
      const prize = rewardsList[Math.floor(Math.random() * rewardsList.length)];
      setSpinResult(prize);
      setIsSpinning(false);
      
      if (prize.includes('Coins')) {
        const val = parseInt(prize.replace(/\D/g, ''));
        updateCoins(val);
      } else {
        updateCoins(300); // fallback coin bonus for exotic items unlocked
      }
    }, 2500);
  };

  // Selected preset mappings
  const equippedThemePreset = THEMES.find(t => t.id === activeTheme) || THEMES[0];
  const equippedSkinPreset = TUBE_SKINS.find(s => s.id === activeSkin) || TUBE_SKINS[0];
  const equippedEffectPreset = LIQUID_EFFECTS.find(e => e.id === activeEffect) || LIQUID_EFFECTS[0];

  return (
    <div id="game-app-root" className={`min-h-screen ${equippedThemePreset.backgroundClass} py-8 px-4 flex flex-col justify-center items-center transition-all duration-300`}>
      
      {/* Outer game screen bezel mimicking a modern bezel phone frame with premium VIP golden border when active */}
      <div 
        id="smartphone-frame" 
        className={`relative w-full max-w-[430px] min-h-[780px] rounded-[50px] border-8 ${
          isVipActive 
            ? 'border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.3)] ring-4 ring-amber-400/30' 
            : 'border-slate-300'
        } bg-white text-neutral-900 shadow-2xl overflow-hidden flex flex-col`}
      >
        
        {/* Dynamic Notch / Camera cutout */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-36 bg-black rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-12 h-1 px-2 rounded-full bg-neutral-800"></div>
        </div>

        {/* Home Screen View */}
        {currentTab === 'home' && (
          <div className="flex-1 flex flex-col px-6 pt-12 pb-8 justify-between text-center overflow-y-auto">
            <div className="mt-6">
              <div className="flex justify-center mb-1">
                <span className={`p-3 rounded-full shadow-lg text-white ${isVipActive ? 'bg-gradient-to-tr from-amber-400 to-yellow-600 animate-bounce' : 'bg-gradient-to-tr from-amber-500 to-rose-500 animate-spin'}`}>
                  {isVipActive ? <Crown className="w-8 h-8 text-yellow-100" /> : <Sparkles className="w-8 h-8" />}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 bg-clip-text text-transparent flex items-center justify-center gap-2">
                {isVipActive && <Crown className="w-6 h-6 text-amber-500 animate-pulse" />} WATER SORT
              </h1>
              <p className="text-xs text-neutral-600 tracking-widest uppercase mt-1">
                {isVipActive ? '👑 Premium VIP Edition' : 'Puzzle Mobile Adventure'}
              </p>

              {/* VIP / Subscription & Referral Hub Quick Entrance */}
              <div 
                onClick={() => { playTapSound(); setShowPremiumHub(true); }}
                className="mt-4 p-3.5 rounded-2xl border border-amber-400 bg-gradient-to-tr from-amber-500/10 via-yellow-600/5 to-transparent flex flex-col items-stretch cursor-pointer hover:brightness-105 active:scale-[0.99] transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-xs font-black text-amber-600 flex items-center gap-1.5 uppercase tracking-wide">
                      <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-600 animate-pulse" /> Premium & Refer Hub
                    </span>
                    <p className="text-[10px] text-neutral-700 font-medium mt-1">
                      {subType === 'lifetime' && '👑 Lifetime Premium Pass Active!'}
                      {subType === 'monthly' && '⚡ $1/Month Subscription Active!'}
                      {isPremiumPromoActive && '🎁 1 Month Referral Ad-Free Active!'}
                      {isVipActive && subType === 'none' && !isPremiumPromoActive && '👑 VIP Beta Tester Access Active!'}
                      {(!isVipActive) && 'No Ads • Referral Bonuses • Pro Perks'}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-amber-700 bg-amber-400/20 px-2.5 py-1 rounded-lg border border-amber-300">
                    {(isVipActive || isPremiumPromoActive) ? 'MANAGE' : 'UPGRADE'}
                  </span>
                </div>
              </div>

              {/* Esports Multi-Wallet Header Indices */}
              <div className="mt-4 grid grid-cols-3 gap-1.5 px-1">
                <div 
                  onClick={() => { playTapSound(); setCurrentTab('wallet'); }}
                  className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl p-1.5 cursor-pointer flex flex-col items-center justify-center transition-all"
                >
                  <span className="text-[7px] text-emerald-600 font-black tracking-widest uppercase">UPI Wallet</span>
                  <span className="text-xs font-black font-mono text-emerald-800">₹{walletInr}</span>
                </div>

                <div 
                  onClick={() => { playTapSound(); setCurrentTab('wallet'); }}
                  className="bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl p-1.5 cursor-pointer flex flex-col items-center justify-center transition-all"
                >
                  <span className="text-[7px] text-blue-600 font-black tracking-widest uppercase">Intl USD</span>
                  <span className="text-xs font-black font-mono text-blue-800">${walletUsd}</span>
                </div>

                <div 
                  className="bg-amber-50 hover:bg-amber-100/60 border border-amber-200 rounded-xl p-1.5 flex flex-col items-center justify-center"
                >
                  <span className="text-[7px] text-amber-600 font-black tracking-widest uppercase">Gold Coins</span>
                  <span className="text-xs font-black font-mono text-amber-800">{coins}💰</span>
                </div>
              </div>

              {/* Player Esports Status Line */}
              <div className="mt-3 flex items-center justify-between px-2 text-[10px] text-neutral-600 font-semibold">
                <span>Rank: <b className="text-amber-700 font-black uppercase bg-amber-400/20 px-2 py-0.5 rounded border border-amber-305">{playerRankName}</b></span>
                <span>XP: <b className="text-pink-600 font-bold font-mono">{xpPoints} / 1500</b></span>
              </div>

            </div>

            {/* Game mode entries */}
            <div className="flex flex-col gap-2.5 my-3">
              <button 
                onClick={() => startNewGame('classic')}
                id="btn-play-classic"
                className="group relative flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold text-md shadow-lg hover:brightness-110 active:scale-98 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <Play className="w-4.5 h-4.5 fill-white" />
                  <div className="text-left">
                    <span className="flex items-center gap-1 font-bold text-sm">Classic Puzzle Solve Game <span className="text-[8px] bg-white/20 px-1.5 py-0.5 rounded-full font-mono uppercase">Standard</span></span>
                    <p className="text-[9px] opacity-75 font-normal">Play Level {level} (Sort colors & solve liquid puzzles!)</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>

              <button 
                onClick={() => startNewGame('tournament')}
                id="btn-play-tournament"
                className="group relative flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-md shadow-lg hover:brightness-110 active:scale-98 transition-all border border-indigo-400/20"
              >
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4.5 h-4.5 text-amber-300 fill-amber-300 animate-pulse" />
                  <div className="text-left">
                    <span className="flex items-center gap-1 font-extrabold text-sm text-yellow-100">
                      Color Clash Tournament 
                      <span className="bg-amber-400 text-[8px] text-neutral-900 px-1 py-0.5 rounded font-black animate-pulse">MULTIPLAYER</span>
                    </span>
                    <p className="text-[9px] opacity-90 font-normal text-white/90">Indian Rooms (₹) & Global Rooms ($) Live Matchmaking!</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>

              <button 
                onClick={() => startNewGame('quiz')}
                id="btn-play-quiz"
                className="group relative flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-white font-semibold text-xs shadow hover:brightness-110 transition-all border border-amber-300/35"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm">🎨</span>
                  <div className="text-left font-sans">
                    <span className="flex items-center gap-1 font-bold">Color Quiz Mode <span className="bg-red-500 text-[8px] tracking-wider text-white px-1 py-0.5 rounded font-bold">♾️ Unlimited</span></span>
                    <p className="text-[9px] text-amber-100 opacity-90">Infinite mixing & guess matching quiz!</p>
                  </div>
                </div>
                <ChevronRightIcon />
              </button>
            </div>

            {/* Quick footer icons tabs navigation */}
            <div className="grid grid-cols-4 gap-2 bg-neutral-100 border border-neutral-200 rounded-2xl p-2.5">
              <button onClick={() => setCurrentTab('shop')} className="flex flex-col items-center gap-1 text-neutral-700 hover:text-neutral-900 transition-all">
                <ShoppingBag className="w-5 h-5 text-pink-600" />
                <span className="text-[10px] font-semibold">Shop</span>
              </button>
              <button onClick={() => setCurrentTab('rewards')} className="flex flex-col items-center gap-1 text-neutral-700 hover:text-neutral-900 transition-all">
                <Gift className="w-5 h-5 text-amber-600" />
                <span className="text-[10px] font-semibold">Rewards</span>
              </button>
              <button onClick={() => setCurrentTab('leaderboard')} className="flex flex-col items-center gap-1 text-neutral-700 hover:text-neutral-900 transition-all">
                <Trophy className="w-5 h-5 text-indigo-600" />
                <span className="text-[10px] font-semibold">Leagues</span>
              </button>
              <button onClick={() => { playTapSound(); setShowSettings(true); }} className="flex flex-col items-center gap-1 text-neutral-700 hover:text-neutral-900 transition-all">
                <Settings className="w-5 h-5 text-slate-500" />
                <span className="text-[10px] font-semibold">Settings</span>
              </button>
            </div>
          </div>
        )}

        {/* Gameplay Area Screen */}
        {currentTab === 'game' && (
          <div className="flex-1 flex flex-col justify-between p-4 overflow-y-auto">
            
            {/* MATCHMAKING MULTIPLAYER LOADER */}
            {gameMode === 'tournament' && tournamentState === 'matching' && (
              <div className="flex-1 flex flex-col justify-center items-center py-12 text-center text-white space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-4 border-indigo-500 border-t-pink-500 animate-spin flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-yellow-300 animate-pulse" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 bg-pink-500 text-white font-mono text-xs px-2 py-0.5 rounded-full font-black animate-bounce">
                    {matchmakingTimer}s
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-black bg-gradient-to-r from-yellow-300 via-pink-400 to-rose-400 bg-clip-text text-transparent uppercase tracking-wider">
                    Searching Match Lobby...
                  </h3>
                  <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-widest font-mono">
                    Connecting to {selectedRoom?.playersCount} players pool
                  </p>
                </div>

                {/* Opponents matched stack */}
                <div className="w-full max-w-xs bg-black/40 border border-white/5 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px] font-bold text-zinc-400">
                    <span>PLAYERS LOADED</span>
                    <span className="text-emerald-400 animate-pulse">● MATCHED</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-left">
                    <div className="flex items-center gap-1.5 p-1.5 bg-indigo-500/10 rounded-lg">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      <span className="font-extrabold truncate text-white">You ({playerRankName})</span>
                    </div>
                    {opponents.map((opp, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 p-1.5 bg-white/5 rounded-lg">
                        <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                        <span className="truncate text-white/95">{opp.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[9px] text-zinc-500 max-w-xs">
                  🛡️ Anti-Cheat validation enabled. Speeds over human threshold (more than 8 moves/sec) will disqualify payout logs automatically inside tournament bounds.
                </div>
              </div>
            )}

            {/* TOURNAMENT CELEBRATION SCREEN */}
            {gameMode === 'tournament' && tournamentState === 'celebration' && (
              <div className="flex-1 flex flex-col justify-center items-center py-10 text-center text-white space-y-5">
                <div className="relative flex justify-center items-center">
                  <div className="absolute inset-0 bg-yellow-400/20 blur-2xl rounded-full scale-150 animate-pulse" />
                  <span className="text-6xl animate-bounce">👑</span>
                </div>

                {/* Trophy & Result card combo */}
                <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 border border-amber-400/40 rounded-3xl p-5 shadow-2xl relative overflow-hidden w-full max-w-sm">
                  {/* Confetti decoration */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-pink-500 to-yellow-400" />
                  
                  <span className="text-[9px] font-black text-amber-300 tracking-widest uppercase bg-amber-400/20 px-2.5 py-1 rounded-full border border-amber-400/20 inline-block">
                    {selectedRoom?.name} Completed!
                  </span>

                  <h3 className="text-2xl font-black mt-3 text-white tracking-tight flex items-center justify-center gap-1.5">
                    {playerRankInMatch === 1 ? '🥇 VICTORY 1st Place!' : 
                     playerRankInMatch === 2 ? '🥈 2nd Place Medal!' : 
                     playerRankInMatch === 3 ? '🥉 3rd Place Rank!' : 
                     `🏅 Finished Rank #${playerRankInMatch}`}
                  </h3>

                  <p className="text-[11px] text-zinc-400 mt-1 font-mono">
                    Time: {matchTimer} seconds • {movesCountInMatch} moves
                  </p>

                  {/* Anti-cheat disclaimer if applicable */}
                  {hasCheated && (
                    <div className="mt-2.5 p-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded text-[8px] text-yellow-300">
                      ⚠️ Speed alert flags recorded. Avoid super-fast automated tool clicks to protect clean leaderboard payout.
                    </div>
                  )}

                  {/* Rewards Distribution graphics */}
                  <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 bg-amber-400/10 border border-amber-400/35 rounded-2xl flex flex-col justify-center">
                      <span className="text-[7.5px] font-bold text-amber-200 uppercase">Esports Payout</span>
                      <span className="text-lg font-black font-mono text-yellow-400 leading-none mt-1">
                        {selectedRoom?.region === 'GLOBAL' ? '$' : '₹'}
                        {playerRankInMatch === 1 ? (selectedRoom ? parseFloat((selectedRoom.entryFee * 2.5).toFixed(1)) : 10) :
                         playerRankInMatch === 2 ? (selectedRoom ? parseFloat((selectedRoom.entryFee * 1.5).toFixed(1)) : 5) :
                         playerRankInMatch === 3 ? (selectedRoom ? parseFloat((selectedRoom.entryFee * 0.8).toFixed(1)) : 2) : 0}
                      </span>
                    </div>

                    <div className="p-2.5 bg-pink-500/10 border border-pink-500/25 rounded-2xl flex flex-col justify-center">
                      <span className="text-[7.5px] font-bold text-pink-300 uppercase block">XP & Coins Earnings</span>
                      <span className="text-sm font-black font-mono text-pink-400 mt-1">
                        +{playerRankInMatch === 1 ? '100' : playerRankInMatch === 2 ? '60' : '40'} XP
                      </span>
                    </div>
                  </div>

                  {/* Leaderboard comparisons */}
                  <div className="mt-4 p-2 bg-neutral-900 border border-white/5 rounded-xl text-[10px] space-y-1.5 text-left">
                    <span className="text-[8px] text-zinc-400 uppercase font-black">LOBBY FINISH TIMES:</span>
                    <div className="space-y-1 text-zinc-300 font-sans font-medium">
                      <div className="flex items-center justify-between text-yellow-300">
                        <span>You (Completed)</span>
                        <span>{matchTimer}s</span>
                      </div>
                      {opponents.map((opp, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[9px] text-zinc-400">
                          <span>{opp.name} {opp.completed ? '(Done)' : '(Solving...)'}</span>
                          <span>{opp.completed ? `${opp.timeSec}s` : `${opp.progress}%`}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      playTapSound();
                      setTournamentState('idle');
                      setCurrentTab('tournament');
                    }}
                    className="mt-5 w-full py-2 bg-gradient-to-r from-teal-400 to-emerald-500 hover:brightness-110 rounded-xl text-neutral-950 font-black text-xs uppercase"
                  >
                    CONTINUE TO TOURNAMENTS
                  </button>
                </div>
              </div>
            )}

            {/* STANDARDS ACTIVE GAME HEAD */}
            {!(gameMode === 'tournament' && (tournamentState === 'matching' || tournamentState === 'celebration')) && (
              <>
                {/* Header statistics bar */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mt-4">
                  <button 
                    onClick={() => { 
                      playTapSound(); 
                      if (gameMode === 'tournament') {
                        setTournamentState('idle');
                        setCurrentTab('tournament');
                      } else {
                        setCurrentTab('home'); 
                      }
                    }}
                    className="p-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 text-xs"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Leave
                  </button>
                  
                  <div className="text-center">
                    <span className="text-xs text-white/50 tracking-wider font-extrabold uppercase">
                      {gameMode === 'tournament' ? 'Arena Match' : 'LEVEL'}
                    </span>
                    <h3 className="text-md font-mono font-bold text-teal-300">
                      {gameMode === 'tournament' ? `#${selectedRoom?.difficulty} League` : `#${level}`}
                    </h3>
                  </div>

                  {/* Real-time counters or special mode label */}
                  <div className="flex items-center gap-1">
                    {gameMode === 'time-attack' ? (
                      <div className="flex items-center gap-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-1 rounded-lg text-xs font-mono">
                        <Timer className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                        <span>{timeLeft}s</span>
                      </div>
                    ) : gameMode === 'tournament' ? (
                      <div className="flex items-center gap-1 bg-pink-500/20 text-pink-300 border border-pink-500/30 px-2 py-1 rounded-lg text-xs font-mono font-black animate-pulse">
                        <Timer className="w-3 h-3 text-pink-400" />
                        <span>{matchTimer}s</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg text-xs text-amber-200">
                        <Coins className="w-3 h-3" />
                        <span className="font-mono">{coins}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tournament Real-Time Progress Arena Board */}
                {gameMode === 'tournament' && (
                  <div className="my-2 bg-neutral-950/40 border border-white/5 p-2 rounded-2xl">
                    <div className="flex justify-between items-center text-[9px] font-black text-pink-300 tracking-wider">
                      <span>👤 TOURNAMENT LIVE OPPONENTS SUMMARY</span>
                      <span className="text-emerald-400 font-mono tracking-wide">YOUR PROGRESS: {playerProgress}%</span>
                    </div>

                    <div className="mt-2 space-y-1.5">
                      {opponents.map((opp) => (
                        <div key={opp.id} className="flex items-center gap-2 text-[8px] font-mono justify-between text-white/95">
                          <span className="w-20 truncate">{opp.name}</span>
                          <div className="flex-1 bg-black/50 h-1.5 rounded-full overflow-hidden mx-1.5 border border-white/5">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${opp.completed ? 'bg-emerald-400' : 'bg-pink-500/80'}`} 
                              style={{ width: `${opp.progress}%` }}
                            />
                          </div>
                          <span className="w-10 text-right font-bold text-zinc-300">
                            {opp.completed ? '🏆 DONE' : `${opp.progress}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mode Instructions banner */}
                {gameMode !== 'quiz' && gameMode !== 'tournament' && (
                  <div className="my-2 bg-sky-400/10 border border-sky-400/20 p-2 rounded-xl text-[11px] text-sky-200 flex items-center justify-between text-center">
                    <span>Mode: <strong className="capitalize">{gameMode}</strong></span>
                    {gameMode === 'challenge' && <span>⚠️ Gray levels are hidden until reveal!</span>}
                    {gameMode === 'memory' && (
                      <span>
                        {isRevealed ? '🫣 Memorize colors quickly!' : '🔒 Mystery block memory challenge!'}
                      </span>
                    )}
                  </div>
                )}

            {gameMode === 'quiz' ? (
              <div className="flex-1 flex flex-col justify-between py-3">
                <div className="flex-1 flex flex-col gap-3 justify-center">
                  {/* Target Colour Header Card matching image perfectly */}
                  <div className="bg-[#FAF8F5] text-slate-800 rounded-3xl p-5 border border-slate-200 shadow-md flex flex-col items-center justify-center">
                    <span className="text-sm font-extrabold tracking-wide text-indigo-950 mb-3">Target Colour</span>
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-16 h-16 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.1)] border-4 border-white animate-pulse"
                        style={{ backgroundColor: getQuizQuestion(quizIndex).targetColor }}
                      />
                      <span 
                        className="text-3xl font-black tracking-tight"
                        style={{ color: getQuizQuestion(quizIndex).targetColor }}
                      >
                        {getQuizQuestion(quizIndex).targetName}
                      </span>
                    </div>
                  </div>

                  {/* Mixing Question Banner */}
                  <div className="bg-[#0C1E43] text-white rounded-t-2xl py-3 px-4 text-center font-bold text-sm tracking-wide shadow-sm flex items-center justify-center gap-2 border-b-2 border-amber-400/20">
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>{getQuizQuestion(quizIndex).question}</span>
                  </div>

                  {/* Options list matching the screenshot frame */}
                  <div className="bg-[#F8F5F0] rounded-b-2xl p-4 border border-t-0 border-slate-200/60 flex flex-col gap-2.5 shadow-sm">
                    {getQuizQuestion(quizIndex).options.map((opt) => {
                      const isSelected = quizSelected === opt.id;
                      const isCorrect = opt.id === getQuizQuestion(quizIndex).correctOptionId;
                      const showResult = quizAnsweredCorrectly !== null;

                      let optClass = "border-slate-200 bg-white text-slate-800 shadow-[0_2px_4px_rgba(0,0,0,0.02)]";
                      let badgeClass = "text-white";

                      if (opt.id === 'A') badgeClass = 'bg-[#39C139] shadow-[0_3px_0_#2A932A]';
                      if (opt.id === 'B') badgeClass = 'bg-[#8E44AD] shadow-[0_3px_0_#6C3483]';
                      if (opt.id === 'C') badgeClass = 'bg-[#F27F24] shadow-[0_3px_0_#B95F17]';
                      if (opt.id === 'D') badgeClass = 'bg-[#E91E63] shadow-[0_3px_0_#AD1457]';

                      if (showResult) {
                        if (isCorrect) {
                          optClass = "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400/50";
                        } else if (isSelected) {
                          optClass = "border-rose-400 bg-rose-50 text-rose-900";
                        } else {
                          optClass = "border-slate-100 bg-slate-50/50 opacity-40";
                        }
                      } else if (isSelected) {
                        optClass = "border-indigo-500 bg-indigo-50/70";
                      }

                      return (
                        <button
                          key={opt.id}
                          disabled={showResult}
                          onClick={() => {
                            playTapSound();
                            setQuizSelected(opt.id);
                            const isRight = opt.id === getQuizQuestion(quizIndex).correctOptionId;
                            setQuizAnsweredCorrectly(isRight);
                            if (isRight) {
                              playCompleteSound();
                              setCoins(prev => {
                                const nextCoins = prev + 100;
                                localStorage.setItem('water_sort_coins', String(nextCoins));
                                return nextCoins;
                              });
                            } else {
                              playErrorSound();
                            }
                          }}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-200 text-left active:scale-99 ${optClass}`}
                        >
                          <div className="flex items-center gap-3">
                            {/* Option pill badge like screenshot */}
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm text-center ${badgeClass}`}>
                              {opt.id}
                            </div>

                            {/* Color items combinations */}
                            <div className="flex items-center gap-2.5 text-slate-700 font-extrabold text-xs">
                              <span 
                                className="w-5 h-5 rounded-full border-2 border-slate-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)] inline-block" 
                                style={{ backgroundColor: opt.color1 }}
                              />
                              <span>{opt.color1Name}</span>
                              <span className="text-slate-400 font-bold font-mono">+</span>
                              <span 
                                className="w-5 h-5 rounded-full border-2 border-slate-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)] inline-block" 
                                style={{ backgroundColor: opt.color2 }}
                              />
                              <span>{opt.color2Name}</span>
                            </div>
                          </div>

                          {showResult && isCorrect && (
                            <span className="text-[9px] font-black bg-emerald-500 text-white px-2.5 py-1 rounded-full animate-bounce">CORRECT +100💰</span>
                          )}
                          {showResult && isSelected && !isCorrect && (
                            <span className="text-[9px] font-black bg-rose-500 text-white px-2.5 py-1 rounded-full">WRONG</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Score and Question Counter */}
                <div className="mt-2 flex items-center justify-between px-2 text-xs text-white/70">
                  <span className="font-bold">Progress: Question {quizIndex + 1} <span className="text-[10px] bg-white/20 px-1 py-0.5 rounded ml-1">♾️ Unlimited</span></span>
                  <span className="text-amber-300 font-mono font-bold">100 💰 Reward on Match</span>
                </div>
              </div>
            ) : (
              /* Main Tubes Grid stage */
              <div className="flex-1 flex flex-wrap justify-around items-center content-center gap-y-12 gap-x-4 max-h-[460px] py-4 bg-white/5 rounded-3xl border border-white/5 p-4 shadow-[inset_0_4px_30px_rgba(0,0,0,0.2)]">
                {tubes.map((tube) => {
                  const isSelected = selectedTubeId === tube.id;
                  const isHintSource = activeHint?.from === tube.id;
                  const isHintDest = activeHint?.to === tube.id;
                  
                  return (
                    <div 
                      key={tube.id}
                      onClick={() => handleTubeClick(tube.id)}
                      className="relative flex flex-col items-center cursor-pointer select-none group"
                      style={{ height: '170px' }}
                    >
                      {/* Tube Index marker */}
                      <span className="absolute -top-6 text-[10px] font-mono text-white/50">
                        T{tube.id}
                      </span>

                      {/* Tube Core Container */}
                      <div 
                        className={`relative w-12 h-36 flex flex-col-reverse justify-start overflow-hidden transition-all duration-300 ${equippedSkinPreset.className} 
                          ${isSelected ? '-translate-y-4 shadow-[0_12px_24px_rgba(255,255,255,0.2)] scale-102 border-teal-300/80 ring-2 ring-teal-400/30' : ''}
                          ${isHintSource ? 'ring-2 ring-yellow-400 animate-pulse scale-105 shadow-yellow-500/20' : ''}
                          ${isHintDest ? 'ring-2 ring-green-400 border-green-500/80 scale-105' : ''}
                        `}
                      >
                        {/* Glossy sheen reflect overlay */}
                        <div className={equippedSkinPreset.reflectionStyle} />

                        {/* Render liquid blocks bottom to top */}
                        {Array.from({ length: tube.capacity }).map((_, index) => {
                          const color = tube.colors[index];
                          // In challenge mode, grey out color unless it is the top color of the tube
                          const isTopColor = index === tube.colors.length - 1;
                          let displayColor = color;

                          if (color) {
                            if (gameMode === 'challenge' && !isTopColor) {
                              displayColor = '#52525b'; // zinc grey mystery block
                            }
                            if (gameMode === 'memory' && !isRevealed && !isTopColor && !revealedTubes.includes(tube.id)) {
                              displayColor = '#3f3f46'; // grey memory concealment block
                            }
                          }

                          return (
                            <div 
                              key={index}
                              className={`w-full relative transition-all duration-300 border-t border-white/10`}
                              style={{ 
                                height: `${100 / tube.capacity}%`,
                                backgroundColor: color ? displayColor : 'transparent'
                              }}
                            >
                              {color && (
                                <div className={`absolute inset-0 ${equippedEffectPreset.overlayClass}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active pouring color ribbon animation */}
            <AnimatePresence>
              {gameMode !== 'quiz' && isPouring && pouringFromId && pouringToId && pouringColor && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white/10 text-white/9 text-xs py-1 px-3 text-center border-t border-b border-teal-400/20 bg-teal-500/10 flex items-center justify-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
                  <span>Streaming colors...</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Actions & Powerups Shelf */}
            {gameMode === 'quiz' ? (
              <div className="flex flex-col gap-2 mt-4 border-t border-white/10 pt-3">
                {quizAnsweredCorrectly !== null ? (
                  <button
                    onClick={() => {
                      playTapSound();
                      setQuizIndex(prev => prev + 1);
                      setQuizSelected(null);
                      setQuizAnsweredCorrectly(null);
                    }}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-extrabold text-sm uppercase text-center shadow-lg transition-transform active:scale-98"
                  >
                    Next Question ➡️
                  </button>
                ) : (
                  <div className="text-center text-[11px] text-white/50 animate-pulse py-2">
                    Tap any mixture option to answer
                  </div>
                )}
                <button
                  onClick={() => {
                    playTapSound();
                    setCurrentTab('home');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/10 text-white/80 font-semibold text-xs text-center border border-white/10"
                >
                  Quit Quiz
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 mt-4 border-t border-white/10 pt-3">
                <button 
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/10 text-white text-xs hover:bg-white/15 disabled:opacity-40"
                >
                  <RotateCcw className="w-5 h-5 mb-1" />
                  <span>Undo ({undoStack.length})</span>
                </button>

                <button 
                  onClick={handleHint}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-orange-500/20 border border-orange-500/30 text-amber-200 text-xs hover:bg-orange-500/30"
                >
                  <HelpCircle className="w-5 h-5 mb-0.5 text-amber-300" />
                  <span className="text-[10px]">{isVipActive ? 'Hint (VIP FREE)' : 'Hint (-50💰)'}</span>
                </button>

                <button 
                  onClick={() => {
                    if (isVipActive) {
                      setTubes(prev => {
                        const nextId = prev.length + 1;
                        return [...prev, { id: nextId, colors: [], capacity: 4 }];
                      });
                      alert('👑 Extra tube added instantly for Royal VIP!');
                    } else {
                      watchAd('extra-tube');
                    }
                  }}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-teal-200 text-xs hover:bg-indigo-500/30"
                >
                  <PlusCircle className="w-5 h-5 mb-0.5 text-teal-300" />
                  <span className="text-[10px]">{isVipActive ? '+ Tube (VIP FREE)' : '+ Tube (Ad)'}</span>
                </button>

                <button 
                  onClick={resetLevel}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-200 text-xs"
                >
                  <RotateCcw className="w-5 h-5 mb-1 text-rose-400" />
                  <span>Restart</span>
                </button>
              </div>
            )}
            </>)}
          </div>
        )}

        {/* Shop View */}
        {currentTab === 'shop' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="mt-4 flex items-center justify-between border-b border-white/10 pb-3">
              <button 
                onClick={() => setCurrentTab('home')}
                className="p-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-md font-bold text-pink-300 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" /> Skins & Themes
              </h2>
              <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg text-xs text-amber-200 font-mono font-bold">
                <Coins className="w-3.5 h-3.5" /> {coins}
              </div>
            </div>

            {/* Shop Categories list */}
            <div className="mt-4 space-y-6">
              
              {/* Category 1: Tubes */}
              <div>
                <h4 className="text-xs uppercase tracking-widest text-white/50 mb-2">1. Tube Containers</h4>
                <div className="grid grid-cols-2 gap-2">
                  {TUBE_SKINS.map(skin => {
                    const isUnlocked = unlockedSkins.includes(skin.id);
                    const isEquipped = activeSkin === skin.id;
                    return (
                      <div 
                        key={skin.id}
                        onClick={() => buyOrEquipSkin(skin)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isEquipped ? 'border-pink-500 bg-pink-500/20' : isUnlocked ? 'border-white/20 bg-white/5' : 'border-neutral-800 bg-neutral-900/60'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-white block truncate">{skin.name}</span>
                          {isEquipped && <Check className="w-3.5 h-3.5 text-pink-400" />}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[10px] text-white/60">
                            {isUnlocked ? 'Owned' : `${skin.price} Coins`}
                          </span>
                          {!isUnlocked && (
                            <button className="px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-bold uppercase">
                              Unlock
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category 2: Liquid effects */}
              <div>
                <h4 className="text-xs uppercase tracking-widest text-white/50 mb-2">2. Color Liquids</h4>
                <div className="grid grid-cols-2 gap-2">
                  {LIQUID_EFFECTS.map(effect => {
                    const isUnlocked = unlockedEffects.includes(effect.id);
                    const isEquipped = activeEffect === effect.id;
                    return (
                      <div 
                        key={effect.id}
                        onClick={() => buyOrEquipEffect(effect)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isEquipped ? 'border-teal-500 bg-teal-500/20' : isUnlocked ? 'border-white/20 bg-white/5' : 'border-neutral-800 bg-neutral-900/60'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-white block truncate">{effect.name}</span>
                          {isEquipped && <Check className="w-3.5 h-3.5 text-teal-400" />}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[10px] text-white/60">
                            {isUnlocked ? 'Owned' : `${effect.price} Coins`}
                          </span>
                          {!isUnlocked && (
                            <button className="px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-bold uppercase">
                              Unlock
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category 3: Ambient Themes */}
              <div>
                <h4 className="text-xs uppercase tracking-widest text-white/50 mb-2">3. Relaxing Ambient Themes</h4>
                <div className="grid grid-cols-2 gap-2">
                  {THEMES.map(theme => {
                    const isUnlocked = unlockedThemes.includes(theme.id);
                    const isEquipped = activeTheme === theme.id;
                    return (
                      <div 
                        key={theme.id}
                        onClick={() => buyOrEquipTheme(theme)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isEquipped ? 'border-amber-500 bg-amber-500/20' : isUnlocked ? 'border-white/20 bg-white/5' : 'border-neutral-800 bg-neutral-900/60'
                        }`}
                      >
                        <span className="text-xs font-bold text-white block truncate">{theme.name}</span>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[10px] text-white/60">
                            {isUnlocked ? 'Owned' : `${theme.price} Coins`}
                          </span>
                          {!isUnlocked ? (
                            <button className="px-2 py-0.5 rounded bg-amber-500 text-black text-[9px] font-bold uppercase">
                              Buy
                            </button>
                          ) : (
                            isEquipped && <span className="text-[8px] bg-slate-800 text-white/70 px-1 rounded uppercase">Equipped</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Daily Reward / Spin Wheel View */}
        {currentTab === 'rewards' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="mt-4 flex items-center justify-between border-b border-white/10 pb-3">
              <button 
                onClick={() => setCurrentTab('home')}
                className="p-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-md font-bold text-amber-300 flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-300" /> Daily Bonus Spot
              </h2>
              <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg text-xs font-mono text-amber-200">
                💰 {coins}
              </div>
            </div>

            <div className="mt-4 text-center">
              <h3 className="text-sm font-bold text-indigo-200 mb-2">Lucky Reward Spin Wheel</h3>
              <p className="text-[10px] text-white/60 mb-4">Spin every day for gold, customization tools, or hints!</p>
              
              {/* Spinner core layout */}
              <div className="relative mx-auto w-48 h-48 rounded-full border-4 border-amber-300 bg-zinc-900 flex items-center justify-center overflow-hidden">
                <div 
                  className={`absolute w-full h-full border-4 inset-0 border-dashed rounded-full ring-2 ring-white/10 ${isSpinning ? 'animate-spin' : ''}`}
                  style={{ animationDuration: '0.8s' }}
                >
                  <div className="absolute top-2 left-1/2 w-2 h-10 bg-pink-500 rounded-full"></div>
                  <div className="absolute bottom-2 left-1/2 w-2 h-10 bg-cyan-400 rounded-full"></div>
                  <div className="absolute left-2 top-1/2 w-10 h-2 bg-yellow-400 rounded-full"></div>
                  <div className="absolute right-2 top-1/2 w-10 h-2 bg-teal-400 rounded-full"></div>
                </div>

                <button 
                  onClick={triggerDailySpin}
                  disabled={isSpinning}
                  className="z-10 w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-xs font-extrabold text-black active:scale-95 transition-all shadow-md outline-none"
                >
                  {isSpinning ? 'SPINNING' : 'SPIN FOR FREE!'}
                </button>
              </div>

              {spinResult && (
                <div className="mt-4 p-3 bg-amber-500/20 border border-amber-500/30 rounded-xl">
                  <span className="text-xs text-white/80 block">Congratulations! You won:</span>
                  <span className="text-sm font-extrabold text-amber-300 block mt-1">{spinResult}</span>
                </div>
              )}

              {/* Daily Checklist cards */}
              <div className="mt-6 space-y-2 text-left">
                <h4 className="text-xs uppercase tracking-widest text-white/50 mb-2">Claim Daily Gold Checklist</h4>
                <div onClick={() => { updateCoins(50); alert('Claimed 50 Daily Coins successfully!'); }} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all">
                  <div>
                    <span className="text-xs font-bold text-white block">Day 1: Spark of Sort</span>
                    <span className="text-[10px] text-white/60">Claim 50 Gold Coins</span>
                  </div>
                  <button className="px-3 py-1 bg-amber-400 text-slate-900 text-[10px] font-extrabold rounded-lg">CLAIM</button>
                </div>

                <div onClick={() => watchAd('coins')} className="p-3 bg-emerald-500/10 border border-emerald-500/15 rounded-xl flex items-center justify-between cursor-pointer hover:bg-emerald-500/15 transition-all">
                  <div>
                    <span className="text-xs font-bold text-emerald-300 block">Mega Bonus Video Spot</span>
                    <span className="text-[10px] text-white/60">Watch a 5-sec sponsor ad to claim 250 bonus coins!</span>
                  </div>
                  <span className="px-3 py-1 bg-amber-400 text-slate-800 text-[10px] font-extrabold rounded-lg flex items-center gap-1">Ad 💰</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard View Area */}
        {currentTab === 'leaderboard' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="mt-4 flex items-center justify-between border-b border-white/10 pb-3">
              <button 
                onClick={() => setCurrentTab('home')}
                className="p-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-md font-bold text-yellow-300 flex items-center gap-1.5 animate-pulse">
                <Trophy className="w-4 h-4 text-yellow-400" /> Sort Champions
              </h2>
              <span className="text-[10px] text-white/50 font-mono">Global Board</span>
            </div>

            {/* Arena board lists */}
            <div className="mt-4 space-y-2">
              <div className="p-3 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 rounded-xl flex items-center justify-between border border-amber-500/30">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-amber-300 text-sm">👑 #1</span>
                  <div>
                    <span className="font-bold text-amber-100 text-xs block">Vial_King_45</span>
                    <span className="text-[9px] text-white/50">Level 4,210 solved</span>
                  </div>
                </div>
                <span className="font-mono text-xs text-amber-200">124k pts</span>
              </div>

              {[
                { rank: 2, name: 'SortyMcsortFace', levels: 2100, points: '42k' },
                { rank: 3, name: 'LiquidPro_Delhi', levels: 1350, points: '29k' },
                { rank: 4, name: 'Aqua_Aura_99', levels: 980, points: '14k' },
                { rank: 5, name: 'karmvirkumar2006', levels: level, points: `${level * 29} (You)` },
              ].map((userObj) => (
                <div key={userObj.rank} className="p-2.5 bg-white/5 border border-white/5 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-white/40 text-xs">#{userObj.rank}</span>
                    <div>
                      <span className="font-semibold text-white/80 text-xs block">{userObj.name}</span>
                      <span className="text-[9px] text-white/40">Level {userObj.levels} solved</span>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-white/70">{userObj.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Events View Area */}
        {currentTab === 'events' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="mt-4 flex items-center justify-between border-b border-white/10 pb-3">
              <button 
                onClick={() => setCurrentTab('home')}
                className="p-1 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h2 className="text-md font-bold text-indigo-300 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-purple-400" /> Aqua Splash Events
              </h2>
              <span className="text-[10px] text-violet-300 font-mono">Summer 2026</span>
            </div>

            <div className="mt-4 p-4 bg-gradient-to-tr from-indigo-500/20 to-purple-500/10 rounded-2xl border border-indigo-500/20 text-center">
              <span className="px-2.5 py-0.5 bg-pink-500 text-white text-[9px] font-bold rounded-full uppercase inline-block mb-2">Active Challenge</span>
              <h3 className="text-sm font-bold text-white">Rainbow Splash Arena Run</h3>
              <p className="text-[11px] text-white/60 mt-1 max-w-xs mx-auto">Complete 5 levels with memory or challenge mode enabled to secure elite gold coins & custom neon skins!</p>
              
              {/* Event Progress bar */}
              <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden mt-4">
                <div className="bg-pink-500 h-full w-[40%]"></div>
              </div>
              <span className="text-[10px] text-white/50 block mt-1.5">Your progress: 2/5 levels solved</span>
              
              <button 
                onClick={() => setCurrentTab('home')}
                className="mt-4 w-full py-2 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-xl font-bold text-xs text-white shadow-md"
              >
                PLAY EVENT NOW
              </button>
            </div>
          </div>
        )}

        {/* Color Clash Tournament Lobby Selection */}
        {currentTab === 'tournament' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto text-left">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mt-4">
              <button 
                onClick={() => { playTapSound(); setCurrentTab('home'); }}
                className="p-1.5 px-3 rounded-lg bg-neutral-800 text-white text-xs flex items-center gap-1 hover:bg-neutral-700 transition-all font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Home
              </button>
              <div className="text-center">
                <h2 className="text-md font-extrabold tracking-wider bg-gradient-to-r from-yellow-300 via-pink-300 to-rose-300 bg-clip-text text-transparent flex items-center gap-1">
                  ⚔️ COLOR CLASH ARENA
                </h2>
                <span className="text-[8px] text-white/50 tracking-wider font-mono">Simulators Online • Fair Play Verified</span>
              </div>
              <button 
                onClick={() => { playTapSound(); setCurrentTab('wallet'); }}
                className="px-2 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-extrabold rounded-lg font-mono"
              >
                ₹{walletInr}
              </button>
            </div>

            {/* Region tab selection */}
            <div className="grid grid-cols-2 gap-2 bg-neutral-900 border border-white/10 rounded-xl p-1 mt-3">
              <button 
                onClick={() => { playTapSound(); setSelectedRegion('IN'); }}
                className={`py-2 px-3 rounded-lg text-xs font-black transition-all text-center flex items-center justify-center gap-1.5 ${
                  selectedRegion === 'IN' 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                🇮🇳 INDIAN ROOMS
              </button>
              <button 
                onClick={() => { playTapSound(); setSelectedRegion('GLOBAL'); }}
                className={`py-2 px-3 rounded-lg text-xs font-black transition-all text-center flex items-center justify-center gap-1.5 ${
                  selectedRegion === 'GLOBAL' 
                    ? 'bg-gradient-to-r from-pink-500 to-indigo-500 text-white shadow' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                🌍 GLOBAL ROOMS
              </button>
            </div>

            {/* Daily Missions Panel on Tournament page */}
            <div className="mt-3 p-3 bg-white/5 border border-white/5 rounded-2xl relative overflow-hidden">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black tracking-widest text-pink-300 uppercase flex items-center gap-1">
                  🎯 Daily Missions (XP Rewards)
                </h4>
                <span className="text-[7px] text-zinc-400 font-mono">Update 24h</span>
              </div>
              <div className="mt-2 space-y-2">
                {dailyMissions.map((m) => (
                  <div key={m.id} className="bg-black/20 p-2 rounded-lg text-[9px] flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-white leading-tight">{m.text}</p>
                      <p className="text-white/40 text-[8px] mt-0.5">Reward: +{m.rewardCoins}💰 • +{m.rewardXp}XP</p>
                    </div>
                    {m.claimed ? (
                      <span className="text-emerald-400 font-bold">✓ Claimed</span>
                    ) : m.claimable ? (
                      <button 
                        onClick={() => {
                          playCompleteSound();
                          updateCoins(m.rewardCoins);
                          updateXp(m.rewardXp);
                          setDailyMissions(prev => prev.map(item => item.id === m.id ? { ...item, claimed: true } : item));
                        }}
                        className="p-1 px-2 bg-pink-500 text-white rounded font-extrabold uppercase"
                      >
                        Claim
                      </button>
                    ) : (
                      <span className="font-mono text-zinc-500">{m.current}/{m.target}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Rooms Listings */}
            <h3 className="text-xs font-black text-amber-300 mt-4 mb-2 tracking-wider flex items-center justify-between">
              <span>ACTIVE AVAILABLE ROOMS</span>
              <span className="text-[8px] text-white/40 font-normal">Min matchmaking delay</span>
            </h3>

            <div className="space-y-3 pb-6">
              {[
                { id: 'r1', name: '5 Player Spar Match', playersCount: 5, entryFee: selectedRegion === 'IN' ? 5 : 1, entryCurrency: selectedRegion === 'IN' ? '₹' : '$', prizePool: selectedRegion === 'IN' ? '₹12.5' : '$2.5', winningPositions: 2, difficulty: 'Bronze' },
                { id: 'r2', name: '10 Player Battle Rooms', playersCount: 10, entryFee: selectedRegion === 'IN' ? 10 : 2, entryCurrency: selectedRegion === 'IN' ? '₹' : '$', prizePool: selectedRegion === 'IN' ? '₹25' : '$5', winningPositions: 4, difficulty: 'Silver' },
                { id: 'r3', name: '20 Player Elite Match', playersCount: 20, entryFee: selectedRegion === 'IN' ? 15 : 3, entryCurrency: selectedRegion === 'IN' ? '₹' : '$', prizePool: selectedRegion === 'IN' ? '₹45' : '$9', winningPositions: 7, difficulty: 'Gold' },
                { id: 'r4', name: '50 Player Grand Arena', playersCount: 50, entryFee: selectedRegion === 'IN' ? 20 : 4, entryCurrency: selectedRegion === 'IN' ? '₹' : '$', prizePool: selectedRegion === 'IN' ? '₹120' : '$24', winningPositions: 12, difficulty: 'Diamond' },
                { id: 'r5', name: '100 Player Legend Cup', playersCount: 100, entryFee: selectedRegion === 'IN' ? 30 : 5, entryCurrency: selectedRegion === 'IN' ? '₹' : '$', prizePool: selectedRegion === 'IN' ? '₹220' : '$40', winningPositions: 25, difficulty: 'Master' },
              ].map((room) => {
                const userBalance = selectedRegion === 'IN' ? walletInr : walletUsd;
                const canAfford = userBalance >= room.entryFee;
                
                return (
                  <div 
                    key={room.id}
                    className="p-3 bg-neutral-900 border border-white/10 rounded-2xl flex flex-col justify-between transition-all hover:border-indigo-400/40"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                      <div>
                        <span className="text-[7px] tracking-widest font-mono text-zinc-400 uppercase leading-none block">{room.difficulty} League Match</span>
                        <h4 className="text-xs font-black text-white leading-tight mt-0.5">{room.name}</h4>
                      </div>
                      <span className="text-[9px] bg-pink-500/20 text-pink-300 font-mono font-bold px-2 py-0.5 rounded">
                        👥 {room.playersCount} Players
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div>
                        <span className="text-[8px] text-white/40 block uppercase">Prize Pool Goal</span>
                        <span className="text-sm font-extrabold text-amber-300 font-mono">{room.prizePool}</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-white/40 block uppercase">Winners Positions</span>
                        <span className="text-[10px] text-white/80 font-bold block text-right font-mono">Top {room.winningPositions} players</span>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button 
                        onClick={() => joinTournamentRoom(room)}
                        className={`flex-1 py-2 text-xs font-black rounded-xl text-center shadow transition-all flex items-center justify-center gap-1 uppercase ${
                          canAfford 
                            ? 'bg-gradient-to-r from-amber-400 to-rose-400 hover:brightness-110 active:scale-98 text-neutral-950' 
                            : 'bg-neutral-800 text-white/50 cursor-pointer'
                        }`}
                      >
                        ⚔️ Enter Tournament Fee: {room.entryCurrency}{room.entryFee}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* Esports Secure UPI Wallet tab */}
        {currentTab === 'wallet' && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto text-left text-white">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mt-4">
              <button 
                onClick={() => { playTapSound(); setCurrentTab('home'); }}
                className="p-1.5 px-3 rounded-lg bg-neutral-800 text-white text-xs flex items-center gap-1 hover:bg-neutral-700 transition-all font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Home
              </button>
              <h2 className="text-md font-extrabold text-indigo-300 flex items-center gap-1">
                🏦 MULTIPLAYER WALLET
              </h2>
              <span className="text-[7px] bg-indigo-500 text-white px-1.5 py-0.5 rounded font-bold font-mono">SECURE</span>
            </div>

            {/* Cards wrapper */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 bg-neutral-900 border border-emerald-500/30 rounded-2xl">
                <span className="text-[8px] tracking-wider text-emerald-400 font-bold uppercase block">UPI INDIAN CARD</span>
                <span className="text-lg font-black font-mono text-white mt-1 block">₹{walletInr}</span>
                <span className="text-[7px] text-white/40 block mt-0.5">INR Currency Wallet</span>
              </div>
              <div className="p-3 bg-neutral-900 border border-indigo-500/30 rounded-2xl font-sans">
                <span className="text-[8px] tracking-wider text-indigo-300 font-bold uppercase block">GLOBAL WALLET</span>
                <span className="text-lg font-black font-mono text-white mt-1 block">${walletUsd}</span>
                <span className="text-[7px] text-white/40 block mt-0.5">USD Currency Wallet</span>
              </div>
            </div>

            {/* Form actions wrapper */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button 
                onClick={() => { playTapSound(); setIsDepositOpen(true); setIsWithdrawOpen(false); }}
                className={`py-2 px-3.5 rounded-xl font-bold font-sans text-xs uppercase text-center transition-all ${
                  isDepositOpen 
                    ? 'bg-emerald-500 text-white shadow-lg' 
                    : 'bg-emerald-500/20 border border-emerald-500/25 text-emerald-300'
                }`}
              >
                📥 Deposit UPI
              </button>
              <button 
                onClick={() => { playTapSound(); setIsWithdrawOpen(true); setIsDepositOpen(false); }}
                className={`py-2 px-3.5 rounded-xl font-bold font-sans text-xs uppercase text-center transition-all ${
                  isWithdrawOpen 
                    ? 'bg-rose-500 text-white shadow-lg' 
                    : 'bg-rose-500/20 border border-rose-500/25 text-rose-300'
                }`}
              >
                📤 Withdraw Cash
              </button>
            </div>

            {/* Deposit Box simulation */}
            {isDepositOpen && (
              <div className="mt-4 p-4 bg-neutral-900 border border-emerald-500/30 rounded-2xl space-y-3.5">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-[10px] font-black tracking-wiest text-emerald-400 uppercase">Interactive UPI & Card Deposit</span>
                  <button onClick={() => { playTapSound(); setIsDepositOpen(false); }} className="text-white/50 text-xs">✕</button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-white/60 block font-sans">Enter Deposit Amount:</label>
                  <div className="flex gap-2">
                    <span className="text-xs bg-black/40 border border-white/10 text-white font-mono px-3 py-2 rounded-lg flex items-center justify-center">
                      {selectedRegion === 'IN' ? '₹' : '$'}
                    </span>
                    <input 
                      type="number" 
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-500 font-mono text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {selectedRegion === 'IN' ? (
                    ['50', '100', '200'].map(val => (
                      <button 
                        key={val} 
                        onClick={() => setDepositAmount(val)}
                        className="py-1 bg-black/50 border border-white/10 rounded-lg text-[10px] font-mono hover:bg-neutral-800"
                      >
                        ₹{val}
                      </button>
                    ))
                  ) : (
                    ['5', '10', '25'].map(val => (
                      <button 
                        key={val} 
                        onClick={() => setDepositAmount(val)}
                        className="py-1 bg-black/50 border border-white/10 rounded-lg text-[10px] font-mono hover:bg-neutral-800"
                      >
                        ${val}
                      </button>
                    ))
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-white/60 block font-sans">Payment Channel Gateway:</label>
                  <div className="grid grid-cols-3 gap-1 bg-black/30 p-1 rounded-lg">
                    {['UPI', 'PayPal', 'Stripe'].map(ch => (
                      <button 
                        key={ch}
                        onClick={() => setPaymentGateway(ch)}
                        className={`py-1 text-[8px] font-extrabold rounded uppercase text-center ${
                          paymentGateway === ch ? 'bg-indigo-600 text-white' : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentGateway === 'UPI' && (
                  <div className="space-y-1">
                    <label className="text-[8px] text-white/50 block">UPI Address Link Identifier:</label>
                    <input 
                      type="text" 
                      value={upiIdInput} 
                      onChange={(e) => setUpiIdInput(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-[9px] font-mono text-white focus:outline-none"
                    />
                  </div>
                )}

                <button 
                  onClick={() => {
                    playTapSound();
                    const amt = parseFloat(depositAmount);
                    if (isNaN(amt) || amt <= 0) {
                      playErrorSound();
                      alert('Please enter a valid deposit amount!');
                      return;
                    }

                    // Success simulated transaction
                    if (selectedRegion === 'IN') {
                      updateInrWallet(amt);
                    } else {
                      updateUsdWallet(amt);
                    }

                    const txId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
                    const curSym = selectedRegion === 'IN' ? '₹' : '$';
                    const newTx = {
                      id: txId,
                      type: 'deposit',
                      amount: amt,
                      currency: curSym,
                      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
                      status: 'SUCCESS',
                      gateway: paymentGateway
                    };
                    setTransactions(prev => [newTx, ...prev]);

                    playCompleteSound();
                    alert(`✅ DEPOSIT CONFIRMED! Successfully added ${curSym}${amt} to your esports wallet balance via ${paymentGateway}! Ready to sorting!`);
                    setIsDepositOpen(false);
                  }}
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-black uppercase text-center shadow"
                >
                  🚀 Confirm Deposit Integration
                </button>
              </div>
            )}

            {/* Withdraw Box simulation */}
            {isWithdrawOpen && (
              <div className="mt-4 p-4 bg-neutral-900 border border-rose-500/30 rounded-2xl space-y-3.5">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-[10px] font-black tracking-wiest text-rose-400 uppercase">Withdraw Rewards Earnings</span>
                  <button onClick={() => { playTapSound(); setIsWithdrawOpen(false); }} className="text-white/50 text-xs">✕</button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-white/60 block">Enter Reward Cash Amount:</label>
                  <div className="flex gap-2">
                    <span className="text-xs bg-black/40 border border-white/10 text-white font-mono px-3 py-2 rounded-lg flex items-center justify-center">
                      {selectedRegion === 'IN' ? '₹' : '$'}
                    </span>
                    <input 
                      type="number" 
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-rose-500 font-mono text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] text-white/50 block">UPI ID Address or Account Linked Email:</label>
                  <input 
                    type="text" 
                    placeholder="gamer@upi or paypal@merchant.com"
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-[9px] text-white font-mono"
                  />
                </div>

                <button 
                  onClick={() => {
                    playTapSound();
                    const amt = parseFloat(withdrawAmount);
                    const bal = selectedRegion === 'IN' ? walletInr : walletUsd;
                    if (isNaN(amt) || amt <= 0) {
                      playErrorSound();
                      alert('Please enter a valid withdraw amount!');
                      return;
                    }
                    if (amt > bal) {
                      playErrorSound();
                      alert('⛔ Insufficient Balance to make this withdrawal request!');
                      return;
                    }

                    // Success simulated transaction
                    if (selectedRegion === 'IN') {
                      updateInrWallet(-amt);
                    } else {
                      updateUsdWallet(-amt);
                    }

                    const txId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
                    const curSym = selectedRegion === 'IN' ? '₹' : '$';
                    const newTx = {
                      id: txId,
                      type: 'withdraw',
                      amount: -amt,
                      currency: curSym,
                      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
                      status: 'SUCCESS',
                      gateway: 'UPI Instant Payout'
                    };
                    setTransactions(prev => [newTx, ...prev]);

                    playCompleteSound();
                    alert(`✅ WITHDRAWAL REQUESTED! Successfully requested instant payout of ${curSym}${amt}! Funds will hit your account instantly.`);
                    setIsWithdrawOpen(false);
                  }}
                  className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-xs font-black uppercase text-center shadow"
                >
                  📤 Request Instant Payout
                </button>
              </div>
            )}

            {/* Refer & Earn Promo Card */}
            <div className="mt-4 p-3 bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-purple-500/10 rounded-2xl border border-pink-400/30">
              <h4 className="text-[10px] font-black tracking-wider text-pink-300 uppercase flex items-center justify-between">
                <span>🔗 Refer & Earn Ad-Free Pass</span>
                <span className="text-[8px] bg-pink-500 text-white px-1.5 py-0.5 rounded font-bold uppercase">FREE STUFF</span>
              </h4>
              <p className="text-[9px] text-white/70 mt-1 leading-tight">
                Invite friends! You get **1 MONTH COMPLETE AD-FREE MEMBERSHIP** and **+1,000 Coins reward** for each user that joins using your custom code.
              </p>
              
              <div className="mt-2 text-center bg-black/30 border border-white/10 rounded-lg p-2.5 flex justify-between items-center">
                <span className="font-mono text-white text-xs font-bold tracking-widest">{referralCode}</span>
                <button 
                  onClick={() => { playTapSound(); setShowPremiumHub(true); }}
                  className="px-2 py-1 bg-pink-500 text-white text-[8px] font-black rounded uppercase"
                >
                  Manage Invites
                </button>
              </div>
            </div>

            {/* Transaction History Logs */}
            <h4 className="text-[10px] font-extrabold text-zinc-400 tracking-wider uppercase mt-4 block">
              Esports Transaction Records:
            </h4>
            
            <div className="mt-2 space-y-2 pb-6 text-[9px]">
              {transactions.map(tx => (
                <div key={tx.id} className="p-2 bg-neutral-900 border border-white/5 rounded-xl flex items-center justify-between font-mono">
                  <div>
                    <span className="text-zinc-500 font-bold block">{tx.id} • {tx.timestamp}</span>
                    <span className={`text-[8px] font-black uppercase inline-block mt-0.5 px-1 py-0.5 rounded ${
                      tx.type === 'winning_payout' ? 'bg-emerald-500/20 text-emerald-300' :
                      tx.type === 'deposit' ? 'bg-indigo-500/20 text-indigo-300' :
                      'bg-rose-500/20 text-rose-300'
                    }`}>
                      {tx.type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`font-black tracking-wide block ${tx.amount > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.currency}{Math.abs(tx.amount)}
                    </span>
                    <span className="text-[7px] text-zinc-500 block uppercase">{tx.gateway}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Settings Modal (Overlay Inside smartphone bounds) */}
        {showSettings && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col justify-center items-center p-6 text-center">
            <div className="w-full max-w-xs p-5 rounded-3xl bg-neutral-900 border border-white/10 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center justify-center gap-2 text-indigo-300">
                <Settings className="w-5 h-5 text-indigo-400" /> Game Settings
              </h3>

              <div className="space-y-4">
                {/* Sound trigger selector */}
                <div className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-xs text-white/80">Ambient Sound Synth</span>
                  <button 
                    onClick={handleMuteToggle}
                    className={`p-2 rounded-lg transition-all ${soundMuted ? 'bg-rose-500/20 text-rose-300' : 'bg-teal-500/20 text-teal-300'}`}
                  >
                    {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                {/* Level selection jump */}
                <div className="text-left p-2.5 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-[10px] text-white/50 uppercase tracking-wider block mb-1">Sandbox Level Selector</span>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      min="1" 
                      max="999999"
                      value={level} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val) && val > 0) persistLevelUp(val);
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white text-center font-mono font-bold"
                    />
                    <button 
                      onClick={() => {
                        playTapSound();
                        setShowSettings(false);
                        setCurrentTab('game');
                        loadGameLevel(level, gameMode);
                      }}
                      className="px-3 py-1 bg-indigo-500 rounded-lg text-xs font-bold text-white"
                    >
                      Jump
                    </button>
                  </div>
                </div>

                {/* Reset entire local storage progress */}
                <button 
                  onClick={() => {
                    if (confirm('Clear all your progress, unlocks, and coins?')) {
                      localStorage.clear();
                      setLevel(1);
                      setCoins(350);
                      setUnlockedSkins(['default']);
                      setUnlockedEffects(['normal']);
                      setUnlockedThemes(['zen']);
                      setActiveSkin('default');
                      setActiveEffect('normal');
                      setActiveTheme('zen');
                      setShowSettings(false);
                      setCurrentTab('home');
                      alert('Progress reset successfully.');
                    }
                  }}
                  className="w-full py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-bold transition-all"
                >
                  Reset Game Data
                </button>
              </div>

              <button 
                onClick={() => { playTapSound(); setShowSettings(false); }}
                className="mt-6 w-full py-2.5 bg-white/10 text-white hover:bg-white/15 rounded-xl font-bold text-xs"
              >
                Close Settings
              </button>
            </div>
          </div>
        )}

        {/* Subscription & Referral Hub modal */}
        {showPremiumHub && (
          <div className="absolute inset-0 bg-neutral-200/90 backdrop-blur-md z-50 flex flex-col justify-start p-6 text-center overflow-y-auto pt-14 text-neutral-800">
            <div className="w-full rounded-3xl bg-white border border-neutral-200 text-neutral-800 p-5 shadow-2xl space-y-4">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-amber-400/20 rounded-lg text-amber-700">
                    <Crown className="w-4 h-4 text-amber-600 fill-amber-500 animate-pulse" />
                  </span>
                  <div className="text-left font-sans">
                    <h3 className="text-sm font-black tracking-wide text-neutral-900">PRO MEMBERSHIP HUB</h3>
                    <p className="text-[9px] text-neutral-500 uppercase font-mono">Premium Plans & Invites</p>
                  </div>
                </div>
                <button 
                  onClick={() => { playTapSound(); setShowPremiumHub(false); }}
                  className="p-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-neutral-700 rounded-lg text-[10px] font-extrabold uppercase transition-all"
                >
                  ✕ Close
                </button>
              </div>

              {/* Benefits Banner */}
              <div className="p-3 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 rounded-2xl border border-amber-300 text-left space-y-1.5">
                <h4 className="text-[11px] font-black tracking-wide text-amber-700 flex items-center gap-1 uppercase">
                  ⭐ PRO PERKS UNLOCKED IMMEDIATELY:
                </h4>
                <ul className="text-[9px] text-neutral-700 space-y-1 pl-1 font-sans font-medium">
                  <li className="flex items-center gap-1.5">✓ <b>Pure Ads-Free Sorting:</b> Complete banner ads are hidden completely</li>
                  <li className="flex items-center gap-1.5">✓ <b>Infinite Free Assistant Hints:</b> Never pay coins of any levels</li>
                  <li className="flex items-center gap-1.5">✓ <b>Infinite Bonus Plus Tubes:</b> Get empty slot tubes without watching video ads</li>
                  <li className="flex items-center gap-1.5">✓ <b>Exclusive Gold Theme Border:</b> Hand-crafted premium game layout wrapper</li>
                </ul>
              </div>

              {/* subscription section */}
              <div className="space-y-3 text-left">
                <h4 className="text-[11px] font-black tracking-wider text-amber-700 uppercase">
                  Select Subscription Plan
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Monthly card */}
                  <div 
                    onClick={() => {
                      playCompleteSound();
                      setSubType('monthly');
                      setIsVipActive(true);
                      localStorage.setItem('water_sort_sub_type', 'monthly');
                      localStorage.setItem('water_sort_vip', 'true');
                      alert('⚡ monthly subscription activated! Thank you for supporting Water Sort! VIP perks enabled.');
                    }}
                    className={`p-3 rounded-2xl border cursor-pointer select-none transition-all flex flex-col justify-between h-[120px] ${
                      subType === 'monthly'
                        ? 'bg-amber-500/10 border-amber-400 shadow-[0_4px_12px_rgba(251,191,36,0.15)] scale-[1.02]' 
                        : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] bg-indigo-500/20 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded uppercase block w-max mb-1">
                        Monthly Pass
                      </span>
                      <h5 className="text-sm font-extrabold text-neutral-900">$1.00 USD</h5>
                      <span className="text-[8px] text-neutral-500 block mt-0.5">Billed every month</span>
                    </div>
                    <span className="text-[9px] font-black text-amber-700 text-right mt-2 uppercase text-xs">
                      {subType === 'monthly' ? 'ACTIVE 👑' : 'Subscribe ⚡'}
                    </span>
                  </div>

                  {/* Lifetime card */}
                  <div 
                    onClick={() => {
                      playCompleteSound();
                      setSubType('lifetime');
                      setIsVipActive(true);
                      localStorage.setItem('water_sort_sub_type', 'lifetime');
                      localStorage.setItem('water_sort_vip', 'true');
                      alert('💎 Lifetime VIP Membership Unleashed! Infinite access granted, premium credentials persistent!');
                    }}
                    className={`p-3 rounded-2xl border cursor-pointer select-none transition-all flex flex-col justify-between h-[120px] ${
                      subType === 'lifetime'
                        ? 'bg-amber-500/10 border-amber-400 shadow-[0_4px_12px_rgba(251,191,36,0.15)] scale-[1.02]' 
                        : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] bg-amber-500/20 text-amber-700 font-extrabold px-1.5 py-0.5 rounded uppercase block w-max mb-1">
                        Lifetime Pass
                      </span>
                      <h5 className="text-sm font-extrabold text-neutral-900">$10.00 USD</h5>
                      <span className="text-[8px] text-neutral-500 block mt-0.5">Pay once, own forever</span>
                    </div>
                    <span className="text-[9px] font-black text-amber-700 text-right mt-2 uppercase animate-pulse text-xs">
                      {subType === 'lifetime' ? 'ACTIVE 👑' : 'Own Now 💎'}
                    </span>
                  </div>

                </div>
              </div>

              {/* refer and earn section */}
              <div className="space-y-3 text-left border-t border-neutral-200 pt-4">
                <h4 className="text-[11px] font-black tracking-wider text-pink-600 flex items-center justify-between uppercase">
                  <span>Refer & Earn (Ad-Free Month)</span>
                  <span className="text-[8px] bg-pink-100 text-pink-600 border border-pink-200 px-1.5 py-0.5 rounded lowercase font-mono">1 month free</span>
                </h4>
                
                {/* User's Code Container */}
                <div className="bg-neutral-50 border border-neutral-200 p-2.5 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[8px] text-neutral-500 block uppercase tracking-wider">Your Personal Promo Code</span>
                    <span className="font-mono text-sm tracking-wider font-extrabold text-neutral-800">{referralCode}</span>
                  </div>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(referralCode).catch(() => {});
                      setCopiedReferral(true);
                      playCompleteSound();
                      setTimeout(() => setCopiedReferral(false), 2000);
                    }}
                    className="flex items-center gap-1 text-[9px] bg-neutral-200 hover:bg-neutral-300 active:scale-95 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-neutral-700 transition-all font-bold"
                  >
                    {copiedReferral ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-neutral-500" />}
                    <span>{copiedReferral ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Redeem Form */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-neutral-600 block">Got an invite? Enter Friend's Referral Code:</span>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. SORT-5274"
                      value={referralInput}
                      onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                      className="flex-1 bg-neutral-50 border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs text-neutral-800 uppercase font-mono tracking-wider focus:outline-none focus:ring-1 focus:ring-pink-500"
                    />
                    <button 
                      onClick={() => {
                        playTapSound();
                        const cleaned = referralInput.trim();
                        if (!cleaned.startsWith('SORT-') || cleaned.length < 6) {
                          playErrorSound();
                          alert('⛔ Invalid code format. Example format: SORT-1234');
                          return;
                        }
                        if (cleaned === referralCode) {
                          playErrorSound();
                          alert('⛔ You cannot use your own referral code!');
                          return;
                        }
                        
                        // Valid, activate premium promo!
                        setIsPremiumPromoActive(true);
                        setIsVipActive(true);
                        updateCoins(1000);
                        localStorage.setItem('water_sort_premium_promo', 'true');
                        localStorage.setItem('water_sort_vip', 'true');
                        alert('🎁 SUCCESS! Your invitation code is validated! Enjoy 1 Month Ad-free Premium Access with +1,000 Coins reward immediately!');
                        setReferralInput('');
                      }}
                      className="px-3 py-1.5 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg text-xs font-bold text-white shadow-md active:scale-95 transition-all text-center uppercase"
                    >
                      Redeem
                    </button>
                  </div>
                </div>

                {/* User invites counters & simulator */}
                <div className="bg-neutral-50 border border-neutral-200 p-2.5 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-neutral-600 flex items-center gap-1"><Users className="w-3.5 h-3.5 text-pink-500" /> Active Referrals:</span>
                    <span className="font-mono font-bold text-pink-600">{referralCount} Users Joined</span>
                  </div>

                  {/* Simulator option for preview */}
                  <button 
                    onClick={() => {
                      playCompleteSound();
                      const nextCount = referralCount + 1;
                      setReferralCount(nextCount);
                      localStorage.setItem('water_sort_referral_count', String(nextCount));
                      setIsPremiumPromoActive(true);
                      setIsVipActive(true);
                      updateCoins(500);
                      localStorage.setItem('water_sort_premium_promo', 'true');
                      localStorage.setItem('water_sort_vip', 'true');
                      alert(`🎉 Referral Simulator! Friend registered using your code ${referralCode}! Awarded +500 Gold Coins & 1 Month Ad-free!`);
                    }}
                    className="w-full py-1.5 bg-gradient-to-r from-teal-500/10 to-indigo-500/10 hover:brightness-105 rounded-lg text-[9px] font-bold text-teal-700 border border-teal-200 text-center uppercase transition-all"
                  >
                    ⚡ Test: Simulate Friend Joining
                  </button>
                </div>

              </div>

              {/* Sub management reset */}
              <div className="flex justify-between items-center text-[9px] text-white/40 border-t border-white/10 pt-4">
                <span>Secure Billing Managed via App Store</span>
                {(subType !== 'none' || isPremiumPromoActive) && (
                  <button 
                    onClick={() => {
                      playTapSound();
                      setSubType('none');
                      setIsPremiumPromoActive(false);
                      setIsVipActive(false);
                      localStorage.removeItem('water_sort_sub_type');
                      localStorage.removeItem('water_sort_premium_promo');
                      localStorage.setItem('water_sort_vip', 'false');
                      alert('Subscription active status reset back to default.');
                    }}
                    className="text-white/50 hover:underline cursor-pointer"
                  >
                    Cancel Subscription Plan
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* win Modal overlay inside mobile bounds */}
        {showWinModal && (
          <div className="absolute inset-0 bg-neutral-950/90 z-40 flex flex-col justify-center items-center p-6 text-center">
            <div className="p-6 rounded-3xl bg-neutral-900 border-2 border-emerald-500/30 text-white max-w-xs w-full shadow-2xl">
              <div className="flex justify-center mb-3">
                <span className="p-4 bg-emerald-500/20 text-emerald-400 rounded-full animate-bounce">
                  <Award className="w-10 h-10" />
                </span>
              </div>
              <h3 className="text-xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                LEVEL SOLVED!
              </h3>
              <p className="text-xs text-white/60 mt-1 uppercase tracking-wider">Perfect color sorting</p>

              {/* Reward and coins */}
              <div className="my-5 p-3.5 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center gap-3">
                <Coins className="w-6 h-6 text-amber-300 animate-pulse animate-bounce" />
                <div className="text-left">
                  <span className="text-[10px] text-white/50 block leading-tight">SOLVE BONUS</span>
                  <span className="text-md font-bold text-amber-300 font-mono">+{100 + level*5} COINS</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button 
                  onClick={() => {
                    playTapSound();
                    const currentCompleted = level;
                    const next = level + 1;
                    persistLevelUp(next);
                    if (currentCompleted % 5 === 0) {
                      loadGameLevel(next, gameMode);
                      watchAd('bonus-5-levels');
                    } else {
                      loadGameLevel(next, gameMode);
                    }
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 rounded-2xl text-xs font-extrabold text-white shadow-lg transition-all"
                >
                  NEXT LEVEL
                </button>

                <button 
                  onClick={() => watchAd('coins')}
                  className="w-full py-2.5 bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Coins className="w-4 h-4" /> Double Coins (Ad)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rewarded Ad Sponsor Overlay */}
        {adState.isOpen && (
          <div className="absolute inset-0 bg-neutral-950/95 z-[99] flex flex-col justify-between items-center p-6 text-center text-white">
            <div className="mt-12">
              <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded text-white/50 uppercase tracking-widest block mx-auto w-max mb-1">
                Sponsor Placement
              </span>
              <h3 className="text-sm font-semibold text-white/30">WATER RESCUE SORT</h3>
            </div>

            {/* Hilarious fake ad placeholder graphic */}
            <div className="my-6 p-6 rounded-3xl bg-neutral-900 border border-indigo-500/20 max-w-xs w-full flex-1 flex flex-col justify-center items-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-blue-500 flex items-center justify-center mb-4 shadow-lg animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-md font-extrabold text-white mb-2 leading-tight">Water Puzzle 3D: Real VIP Pour Master</h4>
              <p className="text-xs text-white/50 leading-relaxed px-4">Can you reach level 999? Pour real golden nectar liquid and win offline badges!</p>
              
              <div className="mt-6 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
                <span className="text-[10px] text-pink-400 font-mono tracking-wider">MOCK PLAYABLE VIDEO ACTIVE...</span>
              </div>
            </div>

            {/* Bottom countdown bar */}
            <div className="w-full bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] text-white/40 block leading-tight">REWARD AFTER</span>
                <span className="text-sm font-bold text-teal-300 font-mono">{adState.duration} seconds</span>
              </div>
              <span className="text-xs text-white/60">Skipping in {adState.duration}s</span>
            </div>
          </div>
        )}

        {/* Persistent Bottom Interactive Banner Ad */}
        {!isVipActive && (
          <div className="mt-auto bg-gradient-to-r from-yellow-500/10 via-amber-500/10 to-orange-500/10 border-t border-amber-500/20 p-2.5 flex items-center justify-between text-left relative z-20">
            {/* Tiny AD badge */}
            <span className="absolute top-1 right-2 text-[7px] font-bold text-amber-500/60 uppercase tracking-widest">Sponsored Ad</span>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-md shadow animate-bounce">
                👑
              </div>
              <div className="w-max max-w-[200px]">
                <h5 className="text-[10px] font-extrabold text-amber-300 leading-tight">Merge Liquid Tycoon 3D</h5>
                <p className="text-[8px] text-white/50 leading-tight">★ 4.9 • Can you solve absolute chaos? Play now!</p>
              </div>
            </div>
            <a 
              href="https://ai.studio/build" 
              target="_blank" 
              rel="noreferrer" 
              onClick={() => {
                playCompleteSound();
                updateCoins(200);
                alert("🎁 Thanks for clicking the banner ad! You received +200 bonus coins!");
              }}
              className="px-2.5 py-1.5 bg-gradient-to-r from-amber-400 to-rose-400 text-white font-black hover:scale-105 active:scale-95 text-[9px] uppercase rounded-lg shadow-md transition-all animate-pulse"
            >
              Play Ad
            </a>
          </div>
        )}

      </div>
    </div>
  );
}

// Sub-icons helpers
function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
    </svg>
  );
}
