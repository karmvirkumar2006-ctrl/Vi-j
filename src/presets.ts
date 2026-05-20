import { TubeSkin, LiquidEffect, BackgroundTheme } from './types';

export const TUBE_SKINS: TubeSkin[] = [
  {
    id: 'default',
    name: 'Classic Glass',
    price: 0,
    className: 'rounded-b-[40px] border-[3px] border-white/80 bg-white/20 shadow-[inset_0_4px_12px_rgba(255,255,255,0.5),0_8px_32px_rgba(0,0,0,0.05)] backdrop-blur-[4px]',
    reflectionStyle: 'absolute left-2 top-0 bottom-6 w-1.5 bg-gradient-to-b from-white/40 to-transparent rounded',
  },
  {
    id: 'flask',
    name: 'Science Beaker',
    price: 150,
    className: 'rounded-b-2xl border-2 border-slate-300/40 bg-zinc-700/10 shadow-[0_8px_32px_0_rgba(255,255,255,0.05)] rounded-t-lg',
    reflectionStyle: 'absolute right-2 top-2 bottom-10 w-1.5 bg-gradient-to-l from-white/30 to-transparent rounded',
  },
  {
    id: 'square',
    name: 'Minimal Prism',
    price: 300,
    className: 'rounded-none border-x-2 border-b-2 border-sky-200/30 bg-sky-900/10 shadow-[inset_0_0_12px_rgba(255,255,255,0.15)]',
    reflectionStyle: 'absolute left-3 top-1 bottom-4 w-1 bg-white/20',
  },
  {
    id: 'goblet',
    name: 'Royal Goblet',
    price: 600,
    className: 'rounded-b-[40px] rounded-t-md border-x-2 border-b-4 border-amber-300/40 bg-amber-500/5 shadow-[0_6px_20px_rgba(251,191,36,0.1)]',
    reflectionStyle: 'absolute left-4 top-2 bottom-8 w-1.5 bg-gradient-to-r from-amber-200/50 to-transparent rounded',
  },
  {
    id: 'neon',
    name: 'Cyber Core',
    price: 1000,
    className: 'rounded-b-3xl border-2 border-cyan-400/60 bg-black/45 shadow-[0_0_15px_rgba(6,182,212,0.3)]',
    reflectionStyle: 'absolute left-1.5 top-1 bottom-6 w-1 bg-cyan-200/60 rounded blur-[0.5px]',
  },
  {
    id: 'gold-royal',
    name: '👑 Gold Royal Imperial',
    price: 2500,
    className: 'rounded-b-[45px] rounded-t-xl border-[3.5px] border-amber-400 bg-gradient-to-tr from-amber-500/10 via-amber-300/10 to-yellow-400/20 shadow-[0_8px_30px_rgba(251,191,36,0.3),inset_0_4px_16px_rgba(251,191,36,0.4)]',
    reflectionStyle: 'absolute left-2.5 top-0 bottom-8 w-2 bg-gradient-to-r from-amber-100/65 to-transparent rounded blur-[1px]',
  }
];

export const LIQUID_EFFECTS: LiquidEffect[] = [
  {
    id: 'normal',
    name: 'Standard Gloss',
    price: 0,
    overlayClass: 'bg-gradient-to-r from-white/20 via-transparent to-black/10',
  },
  {
    id: 'neon-glow',
    name: 'Neon Luminescence',
    price: 250,
    overlayClass: 'shadow-[inset_0_0_10px_rgba(255,255,255,0.6)] saturate-150 brightness-110 animate-pulse',
  },
  {
    id: 'sparkle',
    name: 'Magic Sparkle',
    price: 500,
    overlayClass: 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/35 via-transparent to-black/15 saturate-125 font-semibold text-white/10 before:content-["✨"] before:absolute before:text-[10px] before:top-1 before:right-2 before:animate-ping',
  },
  {
    id: 'lava',
    name: 'Volcanic Core',
    price: 900,
    overlayClass: 'shadow-[inset_inset_0_-8px_16px_rgba(0,0,0,0.4)] brightness-95 border-t-2 border-orange-400',
  },
  {
    id: 'golden-glitter',
    name: '✨ Starry Gold Lux',
    price: 1800,
    overlayClass: 'shadow-[inset_0_0_15px_rgba(251,191,36,0.6)] brightness-110 saturate-200 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-yellow-100/35 via-transparent to-amber-900/25 before:content-["⭐"] before:absolute before:text-[9px] before:top-2 before:left-3 before:animate-pulse',
  }
];

export const THEMES: BackgroundTheme[] = [
  {
    id: 'minimalism',
    name: 'Clean Minimalism',
    price: 0,
    backgroundClass: 'bg-gradient-to-br from-slate-50 to-blue-50 text-slate-700',
    cardClass: 'bg-white/90 border border-slate-200/50 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.05)] rounded-[24px]',
  },
  {
    id: 'gold-lux-theme',
    name: '🏆 Galactic Gold VIP',
    price: 2000,
    backgroundClass: 'bg-gradient-to-br from-neutral-900 via-yellow-950/45 to-neutral-950 text-amber-200',
    cardClass: 'bg-neutral-900/90 border-2 border-amber-400/40 shadow-[0_12px_40px_rgba(251,191,36,0.15)] rounded-[26px]',
  },
  {
    id: 'zen',
    name: 'Zen Lavender',
    price: 50,
    backgroundClass: 'bg-gradient-to-br from-indigo-900 via-purple-950 to-slate-900 text-slate-100',
    cardClass: 'bg-white/5 border border-white/10 backdrop-blur-md',
  },
  {
    id: 'cyberpunk',
    name: 'Midnight Cyber',
    price: 200,
    backgroundClass: 'bg-gradient-to-br from-neutral-950 via-slate-900 to-indigo-950 text-cyan-200',
    cardClass: 'bg-neutral-900/80 border border-pink-500/30 backdrop-blur-lg',
  },
  {
    id: 'oasis',
    name: 'Emerald Oasis',
    price: 400,
    backgroundClass: 'bg-gradient-to-br from-emerald-950 via-teal-950 to-neutral-900 text-teal-100',
    cardClass: 'bg-emerald-950/40 border border-emerald-500/20 backdrop-blur-md',
  },
  {
    id: 'sunset',
    name: 'Sunset Symphony',
    price: 750,
    backgroundClass: 'bg-gradient-to-br from-rose-950 via-amber-950 to-stone-900 text-amber-200',
    cardClass: 'bg-stone-900/60 border border-rose-500/20 backdrop-blur-md',
  },
  {
    id: 'classic-blue',
    name: 'Classic Arcade',
    price: 1500,
    backgroundClass: 'bg-gradient-to-b from-blue-950 via-sky-950 to-slate-950 text-sky-200',
    cardClass: 'bg-blue-950/50 border border-sky-400/30 backdrop-blur-sm',
  }
];
