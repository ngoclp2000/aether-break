// Durations are simulation ticks at 60 Hz.
export const COMBO = [
  { windup: 5, active: 3, recovery: 9, arc: 0.76, power: 0.85, knockback: 4 },
  { windup: 6, active: 3, recovery: 10, arc: 0.95, power: 1, knockback: 7 },
  { windup: 10, active: 4, recovery: 15, arc: 1.12, power: 1.55, knockback: 15 },
];

export const FOES = {
  slime: { spr: 'm_slime', hp: 68, size: 30, speed: 1.25, reach: 43, damage: 12, windup: 26, recovery: 35, xp: 12 },
  guard: { spr: 'm_skel', hp: 105, size: 34, speed: 0.9, reach: 61, damage: 17, windup: 32, recovery: 45, xp: 20 },
  caster: { spr: 'm_skel', hp: 62, size: 30, speed: 0.85, reach: 235, damage: 14, windup: 38, recovery: 60, xp: 18 },
  boss: { spr: 'm_boss', hp: 465, size: 64, speed: 0.95, reach: 175, damage: 28, windup: 44, recovery: 65, xp: 45 },
};

export const WAVES = [
  ['slime', 'guard', 'slime', 'caster'],
  ['guard', 'caster', 'slime', 'guard', 'caster'],
  ['boss'],
];

export function inArc(origin, target, angle, range, halfArc, radius = 0) {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (distance > range + radius) return false;
  if (distance <= radius) return true;
  const spread = Math.acos(Math.max(-1, Math.min(1,
    (dx * Math.cos(angle) + dy * Math.sin(angle)) / distance)));
  return spread <= halfArc + Math.asin(radius / distance);
}

export function segmentDistance(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return Math.hypot(point.x - start.x, point.y - start.y);
  const t = Math.max(0, Math.min(1,
    ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return Math.hypot(point.x - start.x - t * dx, point.y - start.y - t * dy);
}
