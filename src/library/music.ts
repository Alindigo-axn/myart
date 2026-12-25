import track from "./music.mp3";

/* The track of the film, going on in the collection after it. The file starts
   where the film starts, so a second of the film is a second of the file, and
   from the drop on it turns in a loop of sixteen bars (109 bpm). */

const LOOP = [11.03, 46.245] as const;
const LEVEL = 0.7;

let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let source: AudioBufferSourceNode | null = null;
let buffer: Promise<AudioBuffer> | null = null;
let wanted = false;
let muted = false;
let rest = 0;

const open = () => {
  if (ctx) return ctx;
  ctx = new AudioContext();
  gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);
  // Browsers keep a page silent until it is touched; any touch will do.
  const wake = () => apply();
  for (const e of ["pointerup", "keydown", "touchend"]) window.addEventListener(e, wake, { passive: true });
  document.addEventListener("visibilitychange", () => apply());
  return ctx;
};

const apply = (fade = 0.25) => {
  if (!ctx || !gain) return;
  const on = wanted && !muted && !document.hidden;
  window.clearTimeout(rest);
  if (on && ctx.state !== "running") void ctx.resume().catch(() => {});
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(on ? LEVEL : 0, ctx.currentTime, fade / 3);
  if (!on) rest = window.setTimeout(() => void ctx?.suspend(), fade * 1000 + 300);
};

export const music = {
  /** Fetches and decodes the track ahead of time. */
  prepare() {
    const c = open();
    buffer ??= fetch(track)
      .then((r) => r.arrayBuffer())
      .then((b) => c.decodeAudioData(b));
    return buffer;
  },
  /** Plays, or goes on. `at` is the second of the film to join in at; `joined`
      runs at the moment the track is really sounding. */
  play(at: number = LOOP[0], joined?: () => void) {
    wanted = true;
    if (source) {
      apply();
      return;
    }
    const asked = performance.now();
    music
      .prepare()
      .then((b) => {
        if (source || !ctx || !gain) return;
        source = ctx.createBufferSource();
        source.buffer = b;
        source.loop = true;
        [source.loopStart, source.loopEnd] = LOOP;
        source.connect(gain);
        source.start(0, at + (performance.now() - asked) / 1000);
        apply(joined ? 0.03 : 0.25);
        joined?.();
      })
      .catch(() => {});
  },
  pause() {
    wanted = false;
    apply(0.5);
  },
  get muted() {
    return muted;
  },
  set muted(value: boolean) {
    muted = value;
    apply();
  },
};
