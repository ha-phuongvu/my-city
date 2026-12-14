import { BELL } from "../constants/bell.constants";

type Recording = { buffer: AudioBuffer; at: number[] };

let audio: AudioContext | null = null;
let recording: Recording | null = null;
let asked = false;

function fetchBell(context: AudioContext) {
  if (asked) return;
  asked = true;
  fetch(BELL.sound)
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
    .then((bytes) => context.decodeAudioData(bytes))
    .then((whole) => {
      const from = Math.max(
        0,
        Math.floor((BELL.strikes[0] - BELL.lead - BELL.cut) * whole.sampleRate),
      );
      const cut = context.createBuffer(
        whole.numberOfChannels,
        whole.length - from,
        whole.sampleRate,
      );
      for (let c = 0; c < whole.numberOfChannels; c++)
        cut.getChannelData(c).set(whole.getChannelData(c).subarray(from));
      recording = { buffer: cut, at: BELL.strikes.map((t) => t - from / whole.sampleRate) };
    })
    .catch(() => {
      asked = false;
    });
}

function wake() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    fetchBell(audio);
  } catch {
    audio = null;
  }
}

function stroke(context: AudioContext, t0: number) {
  const out = context.createGain();
  out.gain.value = BELL.volume;
  out.connect(context.destination);
  BELL.partials.forEach(([times, loud, long], i) => {
    const shifts = BELL.beating.includes(i) ? [0, BELL.beat] : [0];
    for (const shift of shifts) {
      const tone = context.createOscillator();
      const level = context.createGain();
      const length = BELL.ring * long;
      tone.type = "sine";
      tone.frequency.value = BELL.note * times + shift;
      level.gain.setValueAtTime(0, t0);
      level.gain.linearRampToValueAtTime(loud / (shift ? 2 : 1), t0 + BELL.attack);
      level.gain.exponentialRampToValueAtTime(BELL.quiet, t0 + length);
      tone.connect(level);
      level.connect(out);
      tone.start(t0);
      tone.stop(t0 + length + BELL.start);
    }
  });
}

function ring(context: AudioContext, { buffer, at }: Recording, strokes: number, t0: number) {
  const last = at.length - 1;
  const out = context.createGain();
  out.gain.value = BELL.gain;
  out.connect(context.destination);
  let t = t0;
  for (let i = 0; i < strokes; i++) {
    const end = i === strokes - 1;
    const k = end ? last : i % last;
    const from = at[k] - BELL.lead;
    const length = end ? buffer.duration - from : at[k + 1] - at[k];
    const source = context.createBufferSource();
    const level = context.createGain();
    source.buffer = buffer;
    source.connect(level);
    level.connect(out);
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(1, t + BELL.lead);
    if (!end) {
      level.gain.setValueAtTime(1, t + BELL.lead + length);
      level.gain.linearRampToValueAtTime(0, t + BELL.lead + length + BELL.fade);
    }
    source.start(t, from, end ? buffer.duration - from : BELL.lead + length + BELL.fade);
    t += length;
  }
}

function toll(strokes: number) {
  if (!audio || audio.state !== "running" || document.hidden) return;
  const t0 = audio.currentTime + BELL.start;
  if (recording) ring(audio, recording, strokes, t0);
  else for (let i = 0; i < strokes; i++) stroke(audio, t0 + i * BELL.strike);
}

export function startBell(): () => void {
  window.addEventListener("pointerdown", wake, true);
  window.addEventListener("keydown", wake, true);
  let hour = new Date().getHours();
  const timer = setInterval(() => {
    const now = new Date();
    if (now.getHours() === hour) return;
    hour = now.getHours();
    if (now.getMinutes() === 0) toll(hour % 12 || 12);
  }, BELL.check);
  return () => {
    clearInterval(timer);
    window.removeEventListener("pointerdown", wake, true);
    window.removeEventListener("keydown", wake, true);
  };
}
