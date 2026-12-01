// Durations are simulation ticks at 60 Hz.
export const COMBO = [
  { windup: 5, active: 3, recovery: 9, arc: 0.76, power: 0.85, knockback: 4 },
  { windup: 6, active: 3, recovery: 10, arc: 0.95, power: 1, knockback: 7 },
  { windup: 10, active: 4, recovery: 15, arc: 1.12, power: 1.55, knockback: 15 },
];

export const FOES = {
  slime: { spr: 'm_slime', hp: 68, size: 30, speed: 2.35, reach: 49, damage: 14, windup: 22, recovery: 32, xp: 12, approachTicks: 9 },
  pressure: { name: 'Gác Van Đồng', spr: 'm_pressure', tint: 'sepia(.5)', hp: 246, size: 49, speed: 1.42, reach: 170, damage: 20, windup: 50, recovery: 64, xp: 40 },
  guard: { spr: 'm_skel', hp: 105, size: 34, speed: 2.5, reach: 74, damage: 20, windup: 31, recovery: 49, xp: 20, approachTicks: 12 },
  caster: { attackStyle: 'shot', spr: 'm_caster', hp: 62, size: 30, speed: 1.2, reach: 275, damage: 16, windup: 34, recovery: 50, xp: 18 },
  boss: { name: 'Hộ Vệ Trạm Phong Ấn', attackStyle: 'charge', spr: 'm_boss', hp: 465, size: 64, speed: 1.55, reach: 220, damage: 28, windup: 44, recovery: 65, xp: 45 },
  hound: { spr: 'm_hound', hp: 49, size: 25, speed: 4.9, reach: 125, damage: 16, windup: 25, recovery: 42, xp: 15, attackStyle: 'charge', tint: 'hue-rotate(295deg)' },
  sniper: { spr: 'm_sniper', hp: 74, size: 31, speed: 1.12, reach: 345, damage: 23, windup: 43, recovery: 59, xp: 23, attackStyle: 'shot', tint: 'hue-rotate(35deg)' },
  spore: { spr: 'm_spore', hp: 81, size: 33, speed: 1.12, reach: 205, damage: 16, windup: 36, recovery: 63, xp: 21, attackStyle: 'pool', tint: 'hue-rotate(55deg)' },
  mender: { spr: 'm_mender', hp: 82, size: 29, speed: 1.27, reach: 230, damage: 8, windup: 44, recovery: 90, xp: 25, attackStyle: 'heal', tint: 'hue-rotate(110deg) saturate(2.4)' },
  warden: { name: 'Đội Trưởng Khóa Hầm', spr: 'm_warden', hp: 340, size: 53, speed: 1.62, reach: 240, damage: 23, windup: 43, recovery: 73, xp: 45, attackStyle: 'volley', tint: 'hue-rotate(275deg)' },
  colossus: { name: 'Khối Đá Thức Giấc', spr: 'm_colossus', hp: 420, size: 65, speed: 1.25, reach: 148, damage: 28, windup: 51, recovery: 71, xp: 50, attackStyle: 'slam', tint: 'saturate(.45)' },
  marshal: { name: 'Chỉ Huy Buồng Tời', spr: 'm_marshal', hp: 620, size: 67, speed: 1.65, reach: 245, damage: 31, windup: 45, recovery: 65, xp: 70, attackStyle: 'cycle', tint: 'hue-rotate(335deg) saturate(1.7)' },
  hook: { label: 'Lính Móc', spr: 'm_hook', hp: 93, size: 33, speed: 1.6, reach: 190, damage: 18, windup: 38, recovery: 66, xp: 22, attackStyle: 'hook' },
  burrow: { label: 'Mọt Đá', spr: 'm_burrow', hp: 87, size: 34, speed: 1.42, reach: 180, damage: 21, windup: 42, recovery: 69, xp: 23, attackStyle: 'burrow' },
  sapper: { label: 'Thợ Mìn', spr: 'm_sapper', hp: 71, size: 31, speed: 1.35, reach: 255, damage: 22, windup: 38, recovery: 72, xp: 24, attackStyle: 'bomb' },
  aegis: { label: 'Trụ Khiên', spr: 'm_aegis', hp: 90, size: 30, speed: 1.1, reach: 170, damage: 10, windup: 37, recovery: 85, xp: 27, attackStyle: 'ward' },
  bell: { name: 'Vệ Binh Đại Chuông', spr: 'm_bell', hp: 530, size: 63, speed: 1.4, reach: 240, damage: 27, windup: 50, recovery: 79, xp: 62 },
  tide: { name: 'Kẻ Chặn Hai Bờ', spr: 'm_tide', hp: 570, size: 65, speed: 1.53, reach: 235, damage: 29, windup: 47, recovery: 73, xp: 68 },
};

const BOSS_PATTERNS = {
  pressure: [['charge', 'slam'], ['slam', 'charge'], ['charge', 'slam']],
  boss: [['charge', 'slam'], ['charge', 'ring', 'slam'], ['charge', 'ring', 'volley']],
  warden: [['volley', 'sweep'], ['volley', 'lanes', 'sweep'], ['hook', 'lanes', 'volley']],
  colossus: [['slam', 'pool'], ['burrow', 'ring', 'pool'], ['cross', 'burrow', 'ring']],
  bell: [['ring', 'sweep'], ['echo', 'ring', 'volley'], ['echo', 'cross', 'ring']],
  tide: [['pool', 'charge'], ['lanes', 'charge', 'ring'], ['lanes', 'echo', 'charge']],
  marshal: [['charge', 'volley', 'slam'], ['cross', 'hook', 'lanes'], ['echo', 'cross', 'ring', 'volley']],
};
const ATTACKS = {
  charge: { reach: 235, punishment: 46 },
  slam: { reach: 134, punishment: 36 },
  cross: { reach: 172, punishment: 38 },
  volley: { reach: 275 },
  pool: { reach: 225 },
  heal: { reach: 158, support: true },
  ward: { reach: 170, support: true },
  hook: { reach: 205, width: 16, punishment: 36 },
  burrow: { reach: 190, radius: 59, punishment: 46 },
  bomb: { reach: 255, radius: 62, punishment: 24 },
  ring: { reach: 219, inner: 82, punishment: 49 },
  echo: { reach: 222, radius: 51, punishment: 48 },
  lanes: { reach: 255, width: 21, punishment: 51 },
};

export function bossPhase(enemy) {
  if (!BOSS_PATTERNS[enemy.kind]) return 0;
  const ratio = enemy.hp / enemy.maxHp;
  return ratio <= .30 ? 3 : ratio <= .65 ? 2 : 1;
}

export function enemyAttackSpec(enemy) {
  const phase = bossPhase(enemy);
  const pattern = phase ? BOSS_PATTERNS[enemy.kind][phase - 1] : enemy.veteran?.moves;
  const style = pattern ? pattern[(enemy.turn ?? 0) % pattern.length] : enemy.attackStyle ?? 'sweep';
  const tuning = enemy.veteran && style === 'slam' ? { reach: 89, punishment: 39 }
    : ATTACKS[style] ?? { reach: style === 'sweep' && enemy.boss ? 104 : enemy.reach };
  const punishment = tuning.punishment ?? 0;
  return {
    ...tuning, style, phase, punishment,
    approachTicks: style === 'sweep' ? (enemy.approachTicks ?? 0) : 0,
    reach: style === 'charge' && enemy.kind === 'hound' ? 142 :
      enemy.kind === 'pressure' ? Math.min(tuning.reach, style === 'charge' ? 167 : 103) : tuning.reach,
    duration: Math.max(26, enemy.windup - Math.max(0, phase - 1) * 4) + (enemy.veteran && style !== pattern[0] ? 10 : 0),
    recovery: Math.max(punishment + 12, 35, enemy.recovery - Math.max(0, phase - 1) * 5),
    rage: phase === 3,
  };
}

const offset = (point, angle, distance) => ({
  x: point.x + Math.cos(angle) * distance,
  y: point.y + Math.sin(angle) * distance,
});

export function attackZones(enemy, attack) {
  const origin = { x: enemy.x, y: enemy.y };
  const { style, angle, end, reach, radius, width } = attack;
  if (style === 'burrow' || style === 'bomb') return [{ shape: 'circle', center: end, radius }];
  if (style === 'ring') return [{ shape: 'ring', center: origin, radius: reach, inner: attack.inner }];
  if (style === 'hook') return [{ shape: 'line', start: origin, end, width }];
  if (style === 'echo') return [
    { shape: 'circle', center: end, radius },
    ...[-1, 1].map((side, index) => ({
      shape: 'circle', center: offset(end, angle + side * Math.PI / 2, 96), radius, delay: 24 + index * 17,
    })),
  ];
  if (style === 'lanes') return [-92, 0, 92].map(distance => {
    const start = offset(origin, angle + Math.PI / 2, distance);
    return { shape: 'line', start, end: offset(start, angle, reach), width };
  });
  return [];
}

export function zoneContains(zone, target) {
  if (zone.shape === 'line') return segmentDistance(target, zone.start, zone.end) <= zone.width;
  const gap = Math.hypot(target.x - zone.center.x, target.y - zone.center.y);
  return gap <= zone.radius && (zone.shape !== 'ring' || gap >= zone.inner);
}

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
