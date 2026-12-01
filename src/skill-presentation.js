// The same cast data drives the inspector, action timing and confirmed-hit FX.
export const SKILL_CASTS = {
  spin: { windup: 8, recovery: 12, damage: 68, radius: 101 },
  bolt: { windup: 15, recovery: 11, damage: 79, radius: 64 },
  fire: { windup: 10, recovery: 13, damage: 79, radius: 69 },
  heal: { windup: 19, recovery: 12, heal: 38, radius: 60 },
  frost: { windup: 12, recovery: 13, damage: 48, radius: 111 },
  mine: { windup: 7, recovery: 9, damage: 95, radius: 77 },
  chain: { windup: 10, recovery: 13, damage: 63 },
  ward: { windup: 8, recovery: 9, shield: 42, radius: 46 },
  blink: { windup: 6, recovery: 9, damage: 68, radius: 64 },
  nova: { windup: 27, recovery: 16, damage: 119, radius: 162 },
};
export function skillNumbers(item) {
  const spec = SKILL_CASTS[item.id];
  const rank = item.lv - 1;
  return {
    cd: Math.round(item.cd * (1 - rank * .012) * 100) / 100,
    damage: spec.damage && Math.round(spec.damage * (1 + rank * .105)),
    heal: spec.heal && spec.heal + rank * 6,
    shield: spec.shield && spec.shield + rank * 7,
  };
}

const shapes = {
  spin: 'wings', bolt: 'strike', fire: 'burst', heal: 'petals', frost: 'ice', mine: 'burst',
  chain: 'arc', ward: 'shield', blink: 'shade', nova: 'glyph', melee: 'blade', ranged: 'shot',
  dash: 'shade', ult: 'wings', shadow: 'shade', storm: 'strike', tide: 'wings', barrage: 'shot', bulwark: 'shield',
};

export function castFlash(events, action, origin, radius, end) {
  const shape = action.type === 'melee' && action.style === 'thrust' ? 'shot' : shapes[action.type];
  if (!shape) return false;
  const life = action.signature ? 26 : action.finisher ? 17 : shape === 'blade' ? 12 : 19;
  events.push({
    x: origin.x, y: origin.y, angle: action.angle ?? 0, radius, end, shape, life, max: life,
    arc: action.arc ?? .55, color: action.color, heavy: action.signature || action.finisher,
  });
  return true;
}

function polygon(ctx, radius, sides, rotate = 0) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = rotate + i * Math.PI * 2 / sides;
    const x = Math.round(Math.cos(angle) * radius);
    const y = Math.round(Math.sin(angle) * radius);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function lightning(ctx, x, y, branches) {
  const length = Math.hypot(x, y);
  const dx = y / Math.max(1, length);
  const dy = -x / Math.max(1, length);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let i = 1; i < branches; i++) {
    const shift = (i % 2 ? 1 : -1) * (i % 3 + 2) * 2;
    ctx.lineTo(Math.round(x * i / branches + dx * shift), Math.round(y * i / branches + dy * shift));
  }
  ctx.lineTo(x, y);
}

function crescent(ctx, radius, start, span, thickness) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, start, start + span);
  ctx.quadraticCurveTo(
    Math.cos(start + span * .58) * (radius - thickness * 2.4),
    Math.sin(start + span * .58) * (radius - thickness * 2.4),
    Math.cos(start) * radius, Math.sin(start) * radius,
  );
  ctx.closePath();
  ctx.fill();
}
function shards(ctx, radius, count, stretch, spin = 0) {
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count + spin;
    const x = Math.cos(angle), y = Math.sin(angle);
    const base = radius * (i % 2 ? .57 : .70);
    const tip = radius * (i % 2 ? .86 : 1.05);
    ctx.beginPath();
    ctx.moveTo(Math.round(x * base - y * 3), Math.round(y * base + x * 3));
    ctx.lineTo(Math.round(x * tip), Math.round(y * tip));
    ctx.lineTo(Math.round(x * base + y * stretch), Math.round(y * base - x * stretch));
    ctx.closePath();
    ctx.fill();
  }
}

export function drawCastFlash(ctx, fx, reducedMotion) {
  const { shape, radius, arc, heavy } = fx;
  const t = reducedMotion ? .42 : 1 - fx.life / fx.max;
  const r = Math.max(8, Math.round(radius * (.47 + .53 * Math.min(1, t * 1.8))));
  ctx.save();
  ctx.translate(Math.round(fx.x), Math.round(fx.y));
  ctx.globalAlpha = Math.min(.94, fx.life / fx.max * 1.32);
  ctx.strokeStyle = ctx.fillStyle = fx.color;
  ctx.lineJoin = 'bevel';
  ctx.lineWidth = heavy ? 6 : 4;
  if (shape === 'blade' || shape === 'wings') {
    const reach = shape === 'blade' ? radius * (.87 + .13 * t) : r;
    const angle = shape === 'blade' ? fx.angle - arc + t * arc * .68 : fx.angle + t * 1.65;
    const span = shape === 'blade' ? arc * 1.32 : 1.87;
    crescent(ctx, reach, angle, span, heavy ? 15 : 8);
    if (shape === 'wings') crescent(ctx, reach, angle + Math.PI, span, 9);
    ctx.strokeStyle = '#fff4d9';
    ctx.lineWidth = heavy ? 2.8 : 1.65;
    ctx.beginPath();
    ctx.arc(0, 0, reach - 1, angle + span * .12, angle + span * .77);
    if (shape === 'wings') {
      const start = angle + Math.PI + span * .12;
      ctx.moveTo(Math.cos(start) * (reach - 1), Math.sin(start) * (reach - 1));
      ctx.arc(0, 0, reach - 1, start, angle + Math.PI + span * .77);
    }
    ctx.stroke();
  } else if (shape === 'strike' || shape === 'arc') {
    const x = fx.end ? fx.end.x - fx.x : r * .22;
    const y = fx.end ? fx.end.y - fx.y : -Math.min(156, radius * 1.8);
    lightning(ctx, x, y, shape === 'arc' ? 5 : 6);
    ctx.stroke();
    ctx.strokeStyle = '#fffbe5';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    if (shape === 'strike') {
      ctx.strokeStyle = fx.color;
      polygon(ctx, r * .82, 6);
      ctx.stroke();
    }
  } else if (shape === 'shot' || shape === 'shade') {
    const travel = fx.end ? Math.hypot(fx.end.x - fx.x, fx.end.y - fx.y) : radius;
    const direction = fx.end ? Math.atan2(fx.end.y - fx.y, fx.end.x - fx.x) : fx.angle;
    ctx.rotate(direction);
    ctx.beginPath();
    ctx.moveTo(travel * .10, 0);
    ctx.lineTo(travel * .6, -5 - t * 3);
    ctx.lineTo(travel, 0);
    ctx.lineTo(travel * .6, 5 + t * 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff4d9';
    ctx.fillRect(Math.round(travel * .42), -1, Math.round(travel * .48), 2);
  } else if (shape === 'burst') {
    shards(ctx, r * 1.12, 10, 6, t * .45);
    ctx.strokeStyle = '#fff4db';
    ctx.lineWidth = 2.6;
    polygon(ctx, r * .40, 6, Math.PI / 6);
    ctx.stroke();
  } else if (shape === 'petals') {
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      const x = Math.round(Math.cos(angle) * r * .75), y = Math.round(Math.sin(angle) * r * .75 - t * 10);
      ctx.fillRect(x - 1, y - 5, 3, 11);
      ctx.fillRect(x - 5, y - 1, 11, 3);
    }
  } else {
    const sides = shape === 'shield' ? 6 : 8;
    polygon(ctx, r, sides, Math.PI / sides);
    ctx.stroke();
    ctx.strokeStyle = '#fff4db';
    ctx.lineWidth = 1.5;
    polygon(ctx, r * (shape === 'shield' ? .84 : .56), sides, Math.PI / sides);
    ctx.stroke();
    if (shape === 'ice') shards(ctx, r * .89, 8, 5, Math.PI / 8);
    if (shape === 'glyph') {
      ctx.strokeStyle = fx.color;
      polygon(ctx, r * .78, 4, Math.PI / 4);
      ctx.stroke();
      shards(ctx, r, 8, 6);
    }
  }
  if (!reducedMotion && shape !== 'arc' && !fx.end) {
    ctx.fillStyle = fx.color;
    for (let i = 0; i < (heavy ? 10 : 5); i++) {
      const a = (shape === 'blade' ? fx.angle - fx.arc + i * fx.arc / 2 : i * 2.4) + t * .2;
      const spread = r * (.73 + (i % 3) * .14 + t * .22);
      const size = i % 3 ? 2 : 3;
      ctx.fillRect(Math.round(Math.cos(a) * spread), Math.round(Math.sin(a) * spread), size, size);
    }
  }
  ctx.restore();
}

export function drawCastCharge(ctx, action, center) {
  const progress = action.age / action.windup;
  ctx.save();
  ctx.translate(Math.round(center.x), Math.round(center.y));
  ctx.strokeStyle = ctx.fillStyle = action.color;
  ctx.globalAlpha = .22 + progress * .43;
  ctx.lineWidth = 1.5;
  polygon(ctx, action.radius, action.type === 'ward' || action.type === 'bolt' ? 6 : 8, Math.PI / 8);
  ctx.stroke();
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    ctx.fillRect(Math.round(Math.cos(angle) * action.radius) - 2, Math.round(Math.sin(angle) * action.radius) - 2, 4, 4);
  }
  ctx.restore();
}

export function drawShotTrail(ctx, shot) {
  if (shot.hostile) {
    ctx.fillStyle = shot.color;
    ctx.fillRect(Math.round(shot.x) - 3, Math.round(shot.y) - 3, 7, 7);
    return;
  }
  const fire = shot.type === 'fire';
  ctx.save();
  ctx.translate(Math.round(shot.x), Math.round(shot.y));
  ctx.rotate(Math.atan2(shot.vy, shot.vx));
  ctx.fillStyle = shot.color;
  ctx.globalAlpha = .5;
  ctx.fillRect(fire ? -31 : -21, -2, fire ? 25 : 18, 4);
  ctx.globalAlpha = 1;
  ctx.fillRect(-8, fire ? -4 : -2, 13, fire ? 8 : 4);
  ctx.fillStyle = '#fff4de';
  ctx.fillRect(-4, -1, fire ? 8 : 6, 2);
  ctx.restore();
}
