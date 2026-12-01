import { FORGE_FRAMES } from './art-library.js';
import CLIPS from './forge-combat-clips.json' with { type: 'json' };

const ENEMY_ART = {
  slime: { impactSize: 66 },
  pressure: { impactSize: 122 },
};
const SKILL_SIZE = { spin: 116, bolt: 96, fire: 102, heal: 80, frost: 120, mine: 108, chain: 64,
  ward: 78, blink: 80, nova: 136, finisher: 64, dash: 52 };

function clipFrame(clip, tick) {
  const frame = clip.frames.find(({ end }) => tick < end);
  return frame ? FORGE_FRAMES[frame.name] : undefined;
}

export function forgeEnemyPose(enemy, tick, guarded, reducedMotion) {
  const name = enemy.kind;
  const release = CLIPS[`${name}-release`];
  if (!release) return;
  if (enemy.attack) {
    const { duration, time } = enemy.attack;
    const clip = CLIPS[`${name}-tell`];
    const elapsed = Math.min(clip.ticks - 1, (duration - time) / duration * clip.ticks);
    return clipFrame(clip, reducedMotion ? clip.ticks - 1 : elapsed);
  }
  const age = tick - (enemy.artRelease ?? -Infinity);
  if (enemy.travel || age < release.ticks) return clipFrame(release, enemy.travel || reducedMotion ? 0 : age);
  if (guarded && CLIPS[`${name}-guard`]) return clipFrame(CLIPS[`${name}-guard`], 0);
}

export function noteEnemyRelease(enemy, tick) {
  if (CLIPS[`${enemy.kind}-release`]) enemy.artRelease = tick;
}

export function addForgeImpact(effects, enemy, tick, attack) {
  const art = ENEMY_ART[enemy.kind];
  if (!art) return;
  const clip = CLIPS[`${enemy.kind}-impact`];
  const along = attack && enemy.kind === 'slime' ? attack.reach * .64 : 0;
  effects.push({
    x: enemy.x + (along ? Math.cos(attack.angle) * along : 0),
    y: enemy.y + (along ? Math.sin(attack.angle) * along : 0),
    clip, start: tick, size: art.impactSize,
  });
}

export function addSkillSprite(effects, type, origin, tick) {
  const size = SKILL_SIZE[type];
  if (!size) return;
  effects.push({ x: origin.x, y: origin.y, start: tick, size, sprite: `fx-${type}`, ticks: 15 });
}

export function liveForgeImpact(effect, tick) {
  return tick - effect.start < (effect.clip?.ticks ?? effect.ticks);
}

export function drawForgeImpact(ctx, effect, tick, reducedMotion) {
  const age = reducedMotion ? 0 : tick - effect.start;
  const pose = effect.clip ? clipFrame(effect.clip, age) : FORGE_FRAMES[effect.sprite];
  if (!pose) return;
  const { x, y, size } = effect;
  if (effect.sprite) {
    const progress = age / effect.ticks;
    const span = size * (.85 + progress * .20);
    ctx.save();
    ctx.globalAlpha = .72 * (1 - progress);
    ctx.drawImage(pose, Math.round(x - span / 2), Math.round(y - span / 2), span, span);
    ctx.restore();
    return;
  }
  // Ground FX use the centre of the registered frame as their impact point.
  ctx.drawImage(pose, Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
