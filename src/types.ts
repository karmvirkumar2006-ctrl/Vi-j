export type GameMode = 'classic' | 'quiz' | 'tournament';

export interface TournamentRoom {
  id: string;
  name: string;
  region: 'IN' | 'GLOBAL';
  entryFee: number;
  entryCurrency: '₹' | '$';
  playersCount: 5 | 10 | 20 | 50 | 100;
  prizePool: string;
  winningPositions: number;
  difficulty: 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Master' | 'Global Legend';
}

export interface OpponentState {
  id: string;
  name: string;
  avatar: string;
  progress: number; // 0 to 100%
  completed: boolean;
  timeSec?: number;
  rank?: number;
  isBot: boolean;
  region: string;
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'entry_fee' | 'winning_payout';
  amount: number;
  currency: '₹' | '$';
  timestamp: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  gateway: string;
}

export interface Tube {
  id: number;
  colors: string[]; // Bottom to top. E.g., ['#FF1493', '#1E90FF', '#32CD32']
  capacity: number;
}

export interface LevelConfig {
  id: number;
  initialTubes: string[][]; // Array of string arrays
  targetTubesCount: number; // usually initial + 2 empty
}

export interface TubeSkin {
  id: string;
  name: string;
  price: number;
  className: string; // Tailwind styling for glass tube borders, shapes
  reflectionStyle: string;
}

export interface LiquidEffect {
  id: string;
  name: string;
  price: number;
  overlayClass: string;
}

export interface BackgroundTheme {
  id: string;
  name: string;
  price: number;
  backgroundClass: string;
  cardClass: string;
}

export interface GameHistory {
  tubes: Tube[];
  scoreChange?: number;
}
