// Tiny WebAudio conservatory: plucked strings for cards, a soft bell for
// blooms, a low thud for blows. Everything is synthesised — no audio files,
// no network — and the whole thing stays silent until the first click,
// which is also what browsers require before an AudioContext may start.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A pentatonic ladder, so random card plays still sound like one instrument.
const LADDER = [262, 294, 330, 392, 440, 523, 587, 659, 784];
let step = 0;

export const sfx = {
  plant() { tone(196, { type: 'triangle', dur: 0.18, gain: 0.1, slide: -60 }); },
  tool() { tone(LADDER[step++ % LADDER.length], { type: 'triangle', dur: 0.22, gain: 0.09 }); },
  rite() { [392, 523, 659].forEach((f, i) => tone(f, { dur: 0.5, gain: 0.06, delay: i * 0.07 })); },
  bloom() { [659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.6, gain: 0.07, delay: i * 0.06 })); },
  pollinate() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { dur: 0.7, gain: 0.07, delay: i * 0.05 })); },
  hurt() { tone(110, { type: 'sawtooth', dur: 0.2, gain: 0.05, slide: -50 }); },
  blocked() { tone(180, { type: 'square', dur: 0.09, gain: 0.03 }); },
  heal() { tone(523, { dur: 0.4, gain: 0.06, slide: 130 }); },
  draw() { tone(880, { type: 'triangle', dur: 0.07, gain: 0.025 }); },
  endTurn() { tone(330, { type: 'triangle', dur: 0.16, gain: 0.06, slide: -80 }); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.9, gain: 0.08, delay: i * 0.11 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.8, gain: 0.07, delay: i * 0.16 })); },
  pick() { tone(LADDER[(step += 2) % LADDER.length], { dur: 0.3, gain: 0.07 }); },
};
