// Procedural Web Audio acoustic soundscape for Sunloom Garden (zero external audio files).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0, slideTo = null) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playPlant() {
      playTone(190, 0.09, 'triangle', 0.09, 0, 125);
      playTone(340, 0.07, 'sine', 0.05, 0.03, 420);
    },
    playWater() {
      playTone(520, 0.09, 'sine', 0.06, 0, 740);
      playTone(680, 0.11, 'sine', 0.05, 0.05, 920);
      playTone(430, 0.08, 'triangle', 0.04, 0.09, 590);
    },
    playHarvest() {
      playTone(523.25, 0.12, 'triangle', 0.08, 0);
      playTone(659.25, 0.13, 'triangle', 0.08, 0.055);
      playTone(783.99, 0.16, 'sine', 0.08, 0.11);
      playTone(1046.5, 0.22, 'sine', 0.06, 0.17);
    },
    playBuy() {
      playTone(620, 0.08, 'triangle', 0.06, 0, 720);
      playTone(840, 0.12, 'sine', 0.06, 0.06);
    },
    playOrder() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => playTone(n, 0.22, 'triangle', 0.07, idx * 0.065));
    },
    playNewDay(isRain) {
      if (isRain) {
        playTone(392.0, 0.28, 'sine', 0.06, 0);
        playTone(493.88, 0.3, 'sine', 0.06, 0.09);
        playTone(587.33, 0.34, 'triangle', 0.05, 0.18);
      } else {
        playTone(440.0, 0.22, 'triangle', 0.06, 0);
        playTone(554.37, 0.24, 'triangle', 0.06, 0.08);
        playTone(659.25, 0.32, 'sine', 0.07, 0.16);
      }
    },
    playSelect() {
      playTone(460, 0.05, 'sine', 0.04, 0, 520);
    },
    playDenied() {
      playTone(210, 0.11, 'sawtooth', 0.03, 0, 165);
    },
  };
}
