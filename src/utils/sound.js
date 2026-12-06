let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", startOffset = 0, volume = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = ctx.currentTime + startOffset;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function playCorrectSound(muted) {
  if (muted) return;
  playTone(523.25, 0.14, "sine", 0, 0.08);
  playTone(659.25, 0.2, "sine", 0.09, 0.08);
}

export function playIncorrectSound(muted) {
  if (muted) return;
  playTone(280, 0.16, "triangle", 0, 0.08);
  playTone(210, 0.22, "triangle", 0.11, 0.07);
}

export function playTickSound(muted) {
  if (muted) return;
  playTone(880, 0.05, "sine", 0, 0.03);
}

export function playCompleteSound(muted) {
  if (muted) return;
  playTone(523.25, 0.16, "sine", 0, 0.08);
  playTone(659.25, 0.16, "sine", 0.1, 0.08);
  playTone(783.99, 0.26, "sine", 0.2, 0.09);
}
