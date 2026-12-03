/**
 * Музыкальная шкатулка. «В лесу родилась ёлочка», музыка Л. Бекмана (1905),
 * общественное достояние. Звук синтезируется на лету через Web Audio:
 * аудиофайлов нет, поэтому страница остаётся лёгкой и работает офлайн.
 */

export const SONG_TITLE = "«В лесу родилась ёлочка»";
export const BEAT = 0.6;
export const BAR = BEAT * 3;
const LEVEL = 0.5;

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

type ChordName = "C" | "G" | "G7" | "F";
type Chord = {
  bass: number;
  /** Две верхние ноты аккорда на слабые доли */
  dyad: [number, number];
  /** Тихое «дыхание» под мелодией */
  pad: number[];
  /** Искорка на долгой ноте */
  glint: number;
};

const CHORDS: Record<ChordName, Chord> = {
  C: { bass: 48, dyad: [64, 67], pad: [48, 55, 64], glint: 84 },
  G: { bass: 55, dyad: [62, 67], pad: [55, 62, 67], glint: 86 },
  G7: { bass: 55, dyad: [62, 65], pad: [55, 62, 65], glint: 86 },
  F: { bass: 53, dyad: [69, 72], pad: [53, 60, 69], glint: 84 },
};

/** [нота, длительность в долях, второй голос для второго куплета] */
type Note = [midi: number, beats: number, second?: number];
type Bar = { chords: [ChordName, ChordName, ChordName]; notes: Note[] };

/** До мажор, размер 3/4. Мелодия — по нотам песни, аккомпанемент — вальсовый. */
export const SONG: Bar[] = [
  // В ле-су ро-ди-лась ё-лоч-ка
  { chords: ["C", "C", "C"], notes: [[79, 1, 76], [76, 1, 72], [76, 1, 72]] },
  { chords: ["G", "G", "G"], notes: [[74, 1, 71], [76, 1, 72], [72, 1, 69]] },
  { chords: ["C", "C", "C"], notes: [[79, 1, 76], [79, 2, 76]] },
  // в ле-су о-на рос-ла
  { chords: ["C", "C", "C"], notes: [[79, 1, 76], [76, 1, 72], [76, 1, 72]] },
  { chords: ["G7", "G7", "G7"], notes: [[77, 1, 74], [74, 1, 71], [79, 2, 74]] },
  // зи-мой и ле-том ё-лоч-ка
  { chords: ["C", "C", "C"], notes: [[79, 1, 76], [81, 1, 72], [81, 1, 72]] },
  { chords: ["F", "F", "F"], notes: [[77, 1, 74], [77, 1, 74], [76, 1, 72]] },
  { chords: ["G", "C", "C"], notes: [[74, 1, 71], [72, 2, 69]] },
  // зе-лё-на-я бы-ла
  { chords: ["C", "C", "C"], notes: [[79, 1, 76], [76, 1, 72], [76, 1, 72]] },
  { chords: ["G", "G", "C"], notes: [[74, 1, 71], [76, 1, 72], [72, 2, 76]] },
];

const INTRO = [60, 64, 67, 72, 76, 79];
const OUTRO = [72, 76, 79, 84];
const OUTRO_TIMES = [0, 0.62, 1.28, 2.0];

/** Вступление + песня + кода + такт тишины */
export const LOOP_BARS = 1 + SONG.length + 2;

export type Engine = {
  master: GainNode;
  scheduleBar: (bar: number, time: number, verse: number) => void;
  boom: (time: number, power: number) => void;
};

/** Хвост реверберации: затухающий шум, который со временем темнеет */
function impulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let smoothed = 0;
    for (let i = 0; i < length; i++) {
      const x = i / length;
      smoothed += (Math.random() * 2 - 1 - smoothed) * (0.55 - 0.4 * x);
      data[i] = smoothed * (1 - x) ** 3.2 * Math.min(1, i / 400);
    }
  }
  return buffer;
}

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function createEngine(ctx: BaseAudioContext): Engine {
  const master = ctx.createGain();
  master.gain.value = LEVEL;

  // Мягкий ограничитель: страхует от перегруза, когда сходятся музыка и салют
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.knee.value = 9;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;

  const bus = ctx.createGain();
  const dry = ctx.createGain();
  dry.gain.value = 0.9;
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx, 2.4);

  bus.connect(dry).connect(master);
  bus.connect(reverb).connect(wet).connect(master);
  master.connect(limiter).connect(ctx.destination);

  const noise = noiseBuffer(ctx);

  const partial = (dest: AudioNode, freq: number, level: number, time: number, dur: number) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = level;
    osc.connect(gain).connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  };

  /** Язычок шкатулки: основной тон и быстро гаснущие обертоны */
  const tine = (time: number, midi: number, velocity: number) => {
    const freq = hz(midi);
    const dur = Math.min(2.6, Math.max(0.8, 2.3 - (midi - 60) * 0.03));
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.004);
    env.gain.exponentialRampToValueAtTime(velocity * 0.32, time + 0.11);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-0.45, Math.min(0.45, (midi - 70) / 36));
      env.connect(pan).connect(bus);
    } else {
      env.connect(bus);
    }

    partial(env, freq, 1, time, dur);
    partial(env, freq * 2, 0.28, time, dur * 0.5);
    partial(env, freq * 4.02, 0.1, time, dur * 0.2);
  };

  const pad = (time: number, midis: number[], dur: number) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1000;
    filter.Q.value = 0.2;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(0.02, time + Math.min(0.4, dur * 0.4));
    env.gain.setValueAtTime(0.02, time + dur);
    env.gain.linearRampToValueAtTime(0, time + dur + 0.6);
    filter.connect(env).connect(bus);
    for (const midi of midis) {
      for (const cents of [-5, 5]) {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = hz(midi);
        osc.detune.value = cents;
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.65);
      }
    }
  };

  /** Разрыв салюта: глухой удар и короткое потрескивание */
  const boom = (time: number, power: number) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, time);
    filter.frequency.exponentialRampToValueAtTime(140, time + 0.8);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(0.4 * power, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 1);
    src.connect(filter).connect(env).connect(bus);
    src.start(time, Math.random() * 0.8, 1.1);

    const thump = ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(130, time);
    thump.frequency.exponentialRampToValueAtTime(42, time + 0.3);
    const thumpEnv = ctx.createGain();
    thumpEnv.gain.setValueAtTime(0.0001, time);
    thumpEnv.gain.exponentialRampToValueAtTime(0.5 * power, time + 0.01);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.4);
    thump.connect(thumpEnv).connect(bus);
    thump.start(time);
    thump.stop(time + 0.45);

    for (let i = 0; i < 7; i++) {
      const at = time + 0.12 + Math.random() * 0.6;
      const tick = ctx.createBufferSource();
      tick.buffer = noise;
      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 3500;
      const tickEnv = ctx.createGain();
      tickEnv.gain.setValueAtTime(0.05 * power, at);
      tickEnv.gain.exponentialRampToValueAtTime(0.0001, at + 0.035);
      tick.connect(highpass).connect(tickEnv).connect(bus);
      tick.start(at, Math.random() * 1.9, 0.05);
    }
  };

  const scheduleBar = (bar: number, time: number, verse: number) => {
    if (bar === 0) {
      // Вступление: восходящее арпеджио
      pad(time, CHORDS.C.pad, BAR);
      tine(time, CHORDS.C.bass, 0.3);
      INTRO.forEach((midi, i) => tine(time + (i * BEAT) / 2, midi, 0.3 + i * 0.035));
      return;
    }

    const index = bar - 1;
    if (index === SONG.length) {
      // Кода: то же арпеджио, чуть замедляясь
      pad(time, CHORDS.C.pad, BAR);
      tine(time, CHORDS.C.bass, 0.3);
      OUTRO.forEach((midi, i) => tine(time + OUTRO_TIMES[i], midi, 0.44 - i * 0.04));
      return;
    }
    if (index > SONG.length) return; // такт тишины

    const { chords, notes } = SONG[index];

    let beat = 0;
    for (const [midi, beats, second] of notes) {
      const at = time + beat * BEAT;
      tine(at, midi, beats > 1 ? 0.5 : 0.46);
      tine(at + 0.006, midi + 12, 0.11);
      if (verse % 2 === 1 && second) tine(at + 0.014, second, 0.25);
      if (beats > 1) tine(at + BEAT, CHORDS[chords[Math.min(2, beat + 1)]].glint, 0.15);
      beat += beats;
    }

    // Вальсовый аккомпанемент: бас на сильную долю, две ноты на слабые
    for (let k = 0; k < 3; k++) {
      const chord = CHORDS[chords[k]];
      const at = time + k * BEAT;
      if (k === 0 || chords[k] !== chords[k - 1]) tine(at, chord.bass, k === 0 ? 0.32 : 0.26);
      if (k > 0) {
        tine(at + 0.008, chord.dyad[0], 0.19);
        tine(at + 0.022, chord.dyad[1], 0.19);
      }
    }

    let from = 0;
    for (let k = 1; k <= 3; k++) {
      if (k === 3 || chords[k] !== chords[from]) {
        pad(time + from * BEAT, CHORDS[chords[from]].pad, (k - from) * BEAT);
        from = k;
      }
    }
  };

  return { master, scheduleBar, boom };
}

/* ---------- Управление в браузере ---------- */

let ctx: AudioContext | null = null;
let engine: Engine | null = null;
let timer = 0;
let playing = false;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export const isSupported = () =>
  typeof window !== "undefined" &&
  Boolean(window.AudioContext ?? (window as AudioWindow).webkitAudioContext);

export async function startMusic(): Promise<boolean> {
  if (!ctx) {
    const Constructor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Constructor) return false;
    // На iPhone беззвучный режим по умолчанию глушит звук. Раз музыку включили вручную — играем
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    ctx = new Constructor();
  }
  if (!engine) engine = createEngine(ctx);

  if (ctx.state !== "running") {
    try {
      // Без жеста пользователя браузер не даст звук — не ждём дольше секунды
      await Promise.race([ctx.resume(), new Promise((resolve) => window.setTimeout(resolve, 1000))]);
    } catch {
      return false;
    }
    // Состояние могло измениться, пока ждали — проверяем заново
    if ((ctx.state as AudioContextState) !== "running") return false;
  }
  if (playing) return true;
  playing = true;

  const now = ctx.currentTime;
  engine.master.gain.cancelScheduledValues(now);
  engine.master.gain.setValueAtTime(engine.master.gain.value, now);
  engine.master.gain.linearRampToValueAtTime(LEVEL, now + 0.7);

  let bar = 0;
  let verse = 0;
  let next = now + 0.15;
  const tick = () => {
    if (!ctx || !engine) return;
    // Расписание с запасом: звук готовится чуть заранее, поэтому не прерывается
    while (next < ctx.currentTime + 0.75) {
      engine.scheduleBar(bar, next, verse);
      next += BAR;
      if (++bar >= LOOP_BARS) {
        bar = 0;
        verse++;
      }
    }
  };
  tick();
  timer = window.setInterval(tick, 170);
  return true;
}

export function stopMusic() {
  if (!ctx || !engine || !playing) return;
  playing = false;
  window.clearInterval(timer);

  const now = ctx.currentTime;
  engine.master.gain.cancelScheduledValues(now);
  engine.master.gain.setValueAtTime(engine.master.gain.value, now);
  engine.master.gain.linearRampToValueAtTime(0, now + 0.35);

  // После затухания отключаем всё, что уже было поставлено в очередь
  const finished = engine;
  window.setTimeout(() => {
    // Если за это время музыку включили снова — ничего не трогаем
    if (playing) return;
    finished.master.disconnect();
    if (engine === finished) engine = null;
    void ctx?.suspend();
  }, 500);
}

/** Вкладка ушла в фон — музыка молчит; вернулась — продолжает с того же места */
export function suspendMusic() {
  if (playing) void ctx?.suspend();
}

export function resumeMusic() {
  if (playing) void ctx?.resume();
}

/** Звук салюта — только когда музыка включена */
export function boom(delay: number, power: number) {
  if (ctx && engine && playing) engine.boom(ctx.currentTime + delay, power);
}

/** Прогон песни без звука — для проверки уровня и строя */
export async function renderOffline(seconds: number): Promise<AudioBuffer> {
  const rate = 44100;
  const offline = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  const offlineEngine = createEngine(offline);
  const bars = Math.ceil(seconds / BAR);
  for (let bar = 0; bar < bars; bar++) {
    offlineEngine.scheduleBar(bar % LOOP_BARS, 0.1 + bar * BAR, Math.floor(bar / LOOP_BARS));
  }
  return offline.startRendering();
}
