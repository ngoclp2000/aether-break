// Durations are simulation ticks at 60 Hz.
export const COMBO = [
  { windup: 5, active: 3, recovery: 9, arc: 0.76, power: 0.85, knockback: 4 },
  { windup: 6, active: 3, recovery: 10, arc: 0.95, power: 1, knockback: 7 },
  { windup: 10, active: 4, recovery: 15, arc: 1.12, power: 1.55, knockback: 15 },
];

export const FOES = {
  slime: { spr: 'm_slime', hp: 68, size: 30, speed: 1.25, reach: 43, damage: 12, windup: 26, recovery: 35, xp: 12 },
  guard: { spr: 'm_skel', hp: 105, size: 34, speed: 0.9, reach: 61, damage: 17, windup: 32, recovery: 45, xp: 20 },
  caster: { attackStyle: 'shot', spr: 'm_skel', hp: 62, size: 30, speed: 0.85, reach: 235, damage: 14, windup: 38, recovery: 60, xp: 18 },
  boss: { name: 'Hộ Vệ Trạm Phong Ấn', attackStyle: 'charge', spr: 'm_boss', hp: 465, size: 64, speed: 0.95, reach: 175, damage: 28, windup: 44, recovery: 65, xp: 45 },
  hound: { spr: 'm_hound', hp: 49, size: 25, speed: 2.05, reach: 92, damage: 13, windup: 23, recovery: 38, xp: 15, attackStyle: 'charge', tint: 'hue-rotate(295deg)' },
  sniper: { spr: 'm_sniper', hp: 74, size: 31, speed: .8, reach: 270, damage: 20, windup: 47, recovery: 73, xp: 23, attackStyle: 'shot', tint: 'hue-rotate(35deg)' },
  spore: { spr: 'm_spore', hp: 81, size: 33, speed: .85, reach: 135, damage: 15, windup: 42, recovery: 75, xp: 21, attackStyle: 'pool', tint: 'hue-rotate(55deg)' },
  mender: { spr: 'm_mender', hp: 82, size: 29, speed: .75, reach: 230, damage: 0, windup: 52, recovery: 100, xp: 25, attackStyle: 'heal', tint: 'hue-rotate(110deg) saturate(2.4)' },
  warden: { name: 'Đội Trưởng Khóa Hầm', spr: 'm_boss', hp: 340, size: 53, speed: 1.12, reach: 174, damage: 23, windup: 43, recovery: 73, xp: 45, attackStyle: 'volley', tint: 'hue-rotate(275deg)' },
  colossus: { name: 'Khối Đá Thức Giấc', spr: 'm_colossus', hp: 420, size: 65, speed: .75, reach: 129, damage: 28, windup: 51, recovery: 71, xp: 50, attackStyle: 'slam', tint: 'saturate(.45)' },
  marshal: { name: 'Chỉ Huy Buồng Tời', spr: 'm_boss', hp: 620, size: 67, speed: 1.22, reach: 185, damage: 31, windup: 45, recovery: 65, xp: 70, attackStyle: 'cycle', tint: 'hue-rotate(335deg) saturate(1.7)' },
};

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
