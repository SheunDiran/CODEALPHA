let sharedAudioCtx: AudioContext | null = null;
let lastPlayedAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function isAtelierSoundMuted(): boolean {
  try {
    return localStorage.getItem('dw_sound_muted') === 'true';
  } catch {
    return false;
  }
}

export function setAtelierSoundMuted(muted: boolean): void {
  try {
    localStorage.setItem('dw_sound_muted', muted ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

/**
 * Plays the warm DIRAN WEARS editorial atelier chime.
 * Returns true if audio is actively running, or false if blocked by browser autoplay policy.
 */
export async function playAtelierChime(force: boolean = false): Promise<boolean> {
  if (!force && isAtelierSoundMuted()) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  const nowMs = Date.now();
  if (!force && nowMs - lastPlayedAt < 1200) {
    return ctx.state === 'running';
  }

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
  } catch {
    return false;
  }

  if (ctx.state !== 'running') {
    return false;
  }

  lastPlayedAt = nowMs;

  try {
    const start = ctx.currentTime + 0.02;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.28, start);
    master.connect(ctx.destination);

    // Warm Cmaj9 / editorial glass-harp arpeggio
    const notes = [
      { freq: 261.63, delay: 0, dur: 2.2, amp: 0.22 },    // C4 warm foundation
      { freq: 392.0, delay: 0.08, dur: 2.1, amp: 0.2 },   // G4
      { freq: 523.25, delay: 0.16, dur: 2.2, amp: 0.24 }, // C5
      { freq: 659.25, delay: 0.24, dur: 2.3, amp: 0.2 },  // E5
      { freq: 783.99, delay: 0.34, dur: 2.4, amp: 0.16 }, // G5
      { freq: 987.77, delay: 0.44, dur: 2.6, amp: 0.12 }  // B5 shimmer
    ];

    notes.forEach(({ freq, delay, dur, amp }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start + delay);

      gain.gain.setValueAtTime(0.0001, start + delay);
      gain.gain.linearRampToValueAtTime(amp, start + delay + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + delay + dur);

      osc.connect(gain);
      gain.connect(master);

      osc.start(start + delay);
      osc.stop(start + delay + dur + 0.05);
    });

    return true;
  } catch {
    return false;
  }
}
