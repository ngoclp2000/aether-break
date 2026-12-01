import { FORGE_FRAMES } from './art-library.js';
import CLIPS from './forge-combat-clips.json' with { type: 'json' };

const ENEMY_ART = {
  slime: { impactSize: 66 },
  pressure: { impactSize: 122 },
};

function clipFrame(clip, tick) {
  const frame = clip.frames.find(({ end }) => tick < end);
  return frame ? FORGE_FRAMES[frame.name] : undefined;
}

export function forgeEnemyPose(enemy, tick, guarded, reducedMotion) {
  if (!Object.hasOwn(ENEMY_ART, enemy.kind)) return;
  const name = enemy.kind;
  if (enemy.attack) {
    const { duration, time } = enemy.attack;
    const clip = CLIPS[`${name}-tell`];
    const elapsed = Math.min(clip.ticks - 1, (duration - time) / duration * clip.ticks);
    return clipFrame(clip, reducedMotion ? clip.ticks - 1 : elapsed);
  }
  const release = CLIPS[`${name}-release`];
  const age = tick - (enemy.artRelease ?? -Infinity);
  if (enemy.travel || age < release.ticks) return clipFrame(release, enemy.travel || reducedMotion ? 0 : age);
  if (guarded && CLIPS[`${name}-guard`]) return clipFrame(CLIPS[`${name}-guard`], 0);
}

export function noteEnemyRelease(enemy, tick) {
  if (Object.hasOwn(ENEMY_ART, enemy.kind)) enemy.artRelease = tick;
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

export function drawForgeImpact(ctx, effect, tick, reducedMotion) {
  const pose = clipFrame(effect.clip, reducedMotion ? 0 : tick - effect.start);
  if (!pose) return;
  const { x, y, size } = effect;
  // Ground FX use the centre of the registered frame as their impact point.
  ctx.drawImage(pose, Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
