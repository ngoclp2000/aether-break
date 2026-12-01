import { HERO_POSES } from './art-library.js';

export const STRIDE = 112;
const GAIT = [1, 2, 3, 2];

export function heroPose(key, facing, distance, moving, dashing) {
  const side = Math.cos(facing);
  const vertical = Math.sin(facing);
  const direction = Math.abs(side) > Math.abs(vertical) ? 'east' : vertical < 0 ? 'north' : 'south';
  const frame = dashing ? 2 : moving ? GAIT[Math.floor(distance / (STRIDE / GAIT.length)) % GAIT.length] : 0;
  return {
    sprite: HERO_POSES[key]?.[`${direction}_${frame}`],
    mirrored: direction === 'east' && side < 0,
  };
}

// Actors are grounded by their feet; motion is rendered separately from the hitbox.
export function drawActor(ctx, sprite, actor, size, { facing = 0, mirrored = Math.cos(facing) < -.08, motion = 0, tick = 0, lean = 0, filter = '' } = {}) {
  const x = Math.round(actor.x);
  const y = Math.round(actor.y);
  const ground = Math.round(size * .21);
  const bounce = tick ? Math.round(Math.abs(Math.sin(tick * (motion ? .24 : .075))) * (motion ? 3 : 1)) : 0;

  ctx.save();
  ctx.fillStyle = '#10171d86';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + ground - 1, size * .30, size * .106, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y + ground - bounce);
  if (lean) ctx.rotate(lean);
  if (mirrored) ctx.scale(-1, 1);
  if (filter) ctx.filter = filter;
  ctx.drawImage(sprite, -size / 2, -size, size, size);
  ctx.restore();
}
