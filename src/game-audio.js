import { musicScore } from './music.js';
import { effects, monsterVoices } from './sound-design.js';

const FLOOR = .0001;
const DEFAULTS = { music: 55, effects: 70 };
const clampVolume = (value, fallback) => Number.isFinite(value) ? Math.round(Math.max(0, Math.min(100, value))) : fallback;
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

export function readAudioSettings(profile) {
  return {
    music: clampVolume(profile.audio?.music, DEFAULTS.music),
    effects: clampVolume(profile.audio?.effects, profile.soundOn === false ? 0 : DEFAULTS.effects),
  };
}

let levels = DEFAULTS;
let ctx, master, musicBus, fxBus, noise;
let scene, active, timer;
let visible = true, ducked = false;
let playingVoices = 0;
const lastEffect = new Map();

function slide(param, target, now, seconds = .12) {
  param.cancelScheduledValues(now);
  param.setTargetAtTime(target, now, seconds);
}

function createAudio(Audio) {
  stopMusic();
  ctx = new Audio();
  playingVoices = 0;
  lastEffect.clear();
  master = ctx.createGain();
  musicBus = ctx.createGain();
  fxBus = ctx.createGain();
  const smooth = ctx.createBiquadFilter();
  smooth.type = 'lowpass';
  smooth.frequency.value = 3400;
  musicBus.connect(smooth);
  smooth.connect(master);
  fxBus.connect(master);
  master.connect(ctx.destination);
  master.gain.value = visible ? .75 : 0;
  musicBus.gain.value = levels.music / 100 * (ducked ? .45 : 1);
  fxBus.gain.value = levels.effects / 100;
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .75), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  ctx.onstatechange = reconcile;
}

export async function unlockAudio() {
  if (!visible || (!levels.music && !levels.effects)) return false;
  try {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!ctx || ctx.state === 'closed') {
      if (!Audio) return false;
      createAudio(Audio);
    }
    const context = ctx;
    // A resume without user activation may stay pending. A later gesture must
    // be able to call resume again while the browser grants activation.
    if (context.state !== 'running') await context.resume();
    reconcile();
    return visible && context === ctx && context.state === 'running';
  } catch {
    return false;
  }
}

export function configureAudio(settings) {
  levels = settings;
  if (!ctx) return;
  slide(fxBus.gain, levels.effects / 100, ctx.currentTime, .04);
  duckMusic(ducked);
  reconcile();
}
export function duckMusic(below) {
  ducked = below;
  if (ctx) slide(musicBus.gain, levels.music / 100 * (below ? .45 : 1), ctx.currentTime);
}
export function setAudioVisible(show) {
  const returning = show && !visible;
  visible = show;
  if (ctx) slide(master.gain, show ? .75 : 0, ctx.currentTime, .03);
  reconcile();
  if (returning && ctx && ctx.state !== 'running' && ctx.state !== 'closed') unlockAudio();
}
export function setMusic(cue) {
  const key = [cue.screen, cue.chapter, cue.trial, cue.boss, cue.phase].join('/');
  if (scene?.key === key) return false;
  scene = { key, score: musicScore(cue) };
  reconcile();
  return true;
}

function voice(output, at, wave, from, to, duration, level, attack = .012, sustain = 0) {
  if (playingVoices >= 52) return;
  const context = ctx;
  const envelope = ctx.createGain();
  let source, filter;
  if (wave === 'noise') {
    source = ctx.createBufferSource();
    source.buffer = noise;
    filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .74;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);
    source.connect(filter);
    filter.connect(envelope);
  } else {
    source = ctx.createOscillator();
    source.type = wave;
    source.frequency.setValueAtTime(from, at);
    if (from !== to) source.frequency.exponentialRampToValueAtTime(to, at + duration);
    source.connect(envelope);
  }
  envelope.connect(output);
  envelope.gain.setValueAtTime(FLOOR, at);
  envelope.gain.exponentialRampToValueAtTime(Math.max(FLOOR, level), at + Math.min(attack, duration / 2));
  if (sustain) envelope.gain.exponentialRampToValueAtTime(Math.max(FLOOR, level * sustain), at + duration * .7);
  envelope.gain.exponentialRampToValueAtTime(FLOOR, at + duration);
  playingVoices++;
  source.onended = () => {
    if (context === ctx) playingVoices--;
    source.disconnect();
    filter?.disconnect();
    envelope.disconnect();
  };
  source.start(at);
  source.stop(at + duration);
}

function arrangementStep(track) {
  const { score, node, at, step } = track;
  const { root, bars, drive, wave, variant } = score;
  const beat = step % 8;
  const [bass, melody] = bars[Math.floor(step / 8) % bars.length];
  const note = melody[beat];
  const tick = 30 / score.tempo;
  if (note !== null) {
    const hz = frequency(root + note);
    voice(node, at, wave, hz, hz, tick * (drive > 2 ? .76 : 1.35), wave === 'square' ? .041 : .091, .022, .44);
    if (beat % 2 === 0 && drive < 3) voice(node, at + .11, 'sine', hz, hz, .24, .032);
  }
  if (beat === 0 || (beat % 2 === 0 && drive >= 2) || (beat === 4 && drive)) {
    const hz = frequency(root + bass - 12 + (beat === 6 && variant % 2 ? 7 : 0));
    voice(node, at, 'triangle', hz, hz, tick * (drive > 2 ? .86 : 2.8), drive > 2 ? .108 : .083, .026, .38);
  }
  if (beat === 0 || (beat === 4 && drive >= 3)) {
    for (const interval of [0, 7]) {
      const hz = frequency(root + bass + interval);
      voice(node, at, 'sine', hz, hz, tick * (drive > 2 ? 2.4 : 6.8), .035, .16, .55);
    }
  }
  if (drive && (beat === 0 || (drive >= 2 && beat === 4) || (drive >= 4 && beat === 6))) {
    voice(node, at, 'sine', 102, 46, .16, drive > 2 ? .24 : .13);
  }
  if (drive >= 2 && (beat === 2 || beat === 6)) voice(node, at, 'noise', 1900, 580, .105, drive > 2 ? .16 : .07);
  if (drive >= 3 && (beat % 2 || drive === 5)) voice(node, at, 'noise', 6500, 3100, .047, .08);
  if (drive >= 4 && (beat === 1 || beat === 5)) {
    const hz = frequency(root + bass + 19 + (beat === 5 ? variant : 0));
    voice(node, at, 'triangle', hz, hz, .12, .065);
  }
  track.step++;
  track.at += tick;
}

function schedule() {
  if (!active || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (active.at < now) active.at = now + .025;
  while (active.at < now + .16) arrangementStep(active);
}
function stopMusic() {
  if (timer) clearInterval(timer);
  timer = undefined;
  if (!active) return;
  const { node } = active;
  active = undefined;
  slide(node.gain, 0, ctx.currentTime, .052);
  setTimeout(() => node.disconnect(), 390);
}
function reconcile() {
  if (!visible || !levels.music || ctx?.state !== 'running' || !scene) {
    stopMusic();
    return;
  }
  if (active?.key === scene.key) return;
  stopMusic();
  const node = ctx.createGain();
  const now = ctx.currentTime;
  node.gain.value = 0;
  node.connect(musicBus);
  slide(node.gain, 1, now, .09);
  active = { ...scene, node, step: 0, at: now + .055 };
  schedule();
  timer = setInterval(schedule, 60);
}

export function playSound(group, id, { scale = 1, pitch = 1, source, listener } = {}) {
  if (!visible || !levels.effects || ctx?.state !== 'running' || playingVoices > 48) return;
  const tune = group === 'monster' ? (monsterVoices[id] ? [monsterVoices[id]] : null) : effects[group]?.[id];
  if (!tune) return;
  let gain = scale;
  if (source && listener) {
    const distance = Math.hypot(source.x - listener.x, source.y - listener.y);
    if (distance > 520) return;
    gain *= 1 - distance / 600;
  }
  const now = ctx.currentTime;
  const channel = group === 'impact' && id !== 'break' ? 'impact' : group + '/' + id;
  if (now < (lastEffect.get(channel) ?? -1) + .065) return;
  lastEffect.set(channel, now);
  for (const [wave, from, to, length, volume, delay = 0] of tune) {
    voice(fxBus, now + delay + .008, wave, from * pitch, to * pitch, length, volume * gain, .006);
  }
}
