let audioCtx: AudioContext | null = null;
let muted = false;

function getAudioContext() {
  if (muted) return null;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const toggleMute = () => {
  muted = !muted;
  if (muted && audioCtx) {
    audioCtx.close().then(() => {
      audioCtx = null;
    });
  }
  return muted;
};

export const isMuted = () => muted;

export const playTapSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);

  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

  osc.start();
  osc.stop(ctx.currentTime + 0.08);
};

export const playPourSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Simulate multiple bubbles pouring
  const playBubble = (delay: number, pitch: number) => {
    setTimeout(() => {
      const ctxActive = getAudioContext();
      if (!ctxActive) return;

      const osc = ctxActive.createOscillator();
      const gain = ctxActive.createGain();

      osc.connect(gain);
      gain.connect(ctxActive.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, ctxActive.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch + 180, ctxActive.currentTime + 0.12);

      gain.gain.setValueAtTime(0.08, ctxActive.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctxActive.currentTime + 0.12);

      osc.start();
      osc.stop(ctxActive.currentTime + 0.12);
    }, delay);
  };

  playBubble(0, 220);
  playBubble(60, 260);
  playBubble(120, 240);
  playBubble(180, 280);
};

export const playCompleteSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const playNote = (pitch: number, start: number, duration: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + start);
    
    gain.gain.setValueAtTime(0.0, ctx.currentTime + start);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);

    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration);
  };

  // Play a major pentatonic chord progression
  playNote(261.63, 0, 0.4); // C4
  playNote(329.63, 0.1, 0.4); // E4
  playNote(392.00, 0.2, 0.4); // G4
  playNote(523.25, 0.3, 0.6); // C5
  playNote(659.25, 0.4, 0.8); // E5
};

export const playErrorSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, ctx.currentTime);
  osc.frequency.setValueAtTime(120, ctx.currentTime + 0.08);

  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

  osc.start();
  osc.stop(ctx.currentTime + 0.2);
};

export const playLevelCompleteSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Sparkly sound sweep
  for (let i = 0; i < 8; i++) {
    const delay = i * 0.08;
    const frequency = 400 + i * 150;
    setTimeout(() => {
      const activeCtx = getAudioContext();
      if (!activeCtx) return;
      const osc = activeCtx.createOscillator();
      const gain = activeCtx.createGain();
      osc.connect(gain);
      gain.connect(activeCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, activeCtx.currentTime);
      gain.gain.setValueAtTime(0.06, activeCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, activeCtx.currentTime + 0.15);
      osc.start();
      osc.stop(activeCtx.currentTime + 0.15);
    }, delay * 1000);
  }
};
