import { attackZones } from './combat.js';

const TAU = Math.PI * 2;
const DANGER = '#ff8669';
const READY = '#fff0bf';
const SHOT = '#d4b4ff';
const WARD = '#7de6fa';
const HEAL = '#a8f3b2';
const OUTLINE = '#142027';

function outline(ctx, color, width = 2) {
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = width + 2;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function marker(ctx, x, y, angle, size, color) {
  ctx.beginPath();
  ctx.moveTo(x - Math.cos(angle - .7) * size, y - Math.sin(angle - .7) * size);
  ctx.lineTo(x, y);
  ctx.lineTo(x - Math.cos(angle + .7) * size, y - Math.sin(angle + .7) * size);
  outline(ctx, color);
}

function lineCue(ctx, start, end, width, color, progress) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  if (length < 2) return;
  const angle = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, -width);
  ctx.arc(length, 0, width, -Math.PI / 2, Math.PI / 2);
  ctx.arc(0, 0, width, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  ctx.globalAlpha = .11 + .16 * progress;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = .83;
  outline(ctx, color, 1.5);
  ctx.globalAlpha = .95;
  for (const step of [ .36, .66, .94 ]) {
    marker(ctx, length * step, 0, 0, Math.min(12, length * .16), step <= progress ? READY : color);
  }
  ctx.restore();
}

function circleCue(ctx, zone, color, progress, delayed) {
  const { center: { x, y }, radius, inner } = zone;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  if (inner) {
    ctx.moveTo(x + inner, y);
    ctx.arc(x, y, inner, 0, TAU);
  }
  ctx.fillStyle = color;
  ctx.globalAlpha = delayed ? .06 : .11 + .15 * progress;
  ctx.fill('evenodd');
  ctx.globalAlpha = delayed ? .65 : .9;
  ctx.setLineDash(delayed ? [5, 5] : []);
  outline(ctx, color, 2);
  ctx.setLineDash([]);
  if (progress <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, radius, -Math.PI / 2, TAU * progress - Math.PI / 2);
  ctx.strokeStyle = READY;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

export function drawAttackCue(ctx, enemy) {
  const attack = enemy.attack;
  const { angle, end, time, style, reach, duration, rage, target } = attack;
  const progress = 1 - time / duration;
  const color = progress > .82 ? READY : DANGER;
  const zones = attackZones(enemy, attack);
  ctx.save();
  if (zones.length) {
    for (const zone of zones) {
      if (zone.shape === 'line') lineCue(ctx, zone.start, zone.end, zone.width, color, progress);
      else circleCue(ctx, zone, zone.delay ? DANGER : color, zone.delay ? 0 : progress, Boolean(zone.delay));
    }
  } else if (style === 'ward' || style === 'heal') {
    const supportColor = style === 'ward' ? WARD : HEAL;
    lineCue(ctx, enemy, target, 3, supportColor, progress);
    circleCue(ctx, { center: target, radius: 27 }, supportColor, progress, false);
  } else if (style === 'slam' || style === 'pool') {
    const zone = { center: style === 'pool' ? end : enemy, radius: style === 'pool' ? (rage ? 64 : 54) : reach + 9 };
    circleCue(ctx, zone, color, progress, false);
  } else if (style === 'sweep') {
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, reach, -.82, .82);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = .13 + .18 * progress;
    ctx.fill();
    ctx.globalAlpha = .92;
    outline(ctx, color);
    ctx.beginPath();
    ctx.arc(0, 0, reach, -.82, -.82 + 1.64 * progress);
    ctx.strokeStyle = READY;
    ctx.stroke();
    marker(ctx, reach * .76, 0, 0, 12, color);
  } else if (style === 'charge') {
    lineCue(ctx, enemy, end, enemy.size * .44 + 6, color, progress);
  } else {
    const cross = style === 'cross';
    const rays = cross ? [0, TAU / 4, TAU / 2, 3 * TAU / 4]
      : style === 'shot' ? [0] : rage ? [-.54, -.27, 0, .27, .54] : [-.27, 0, .27];
    const length = cross ? reach : reach + 40;
    for (const ray of rays) {
      const direction = angle + ray;
      const end = { x: enemy.x + Math.cos(direction) * length, y: enemy.y + Math.sin(direction) * length };
      lineCue(ctx, enemy, end, cross ? 24 : 5, cross ? color : SHOT, progress);
    }
  }
  ctx.restore();
}

export function drawDelayedCue(ctx, zone, wait) {
  ctx.save();
  circleCue(ctx, zone, DANGER, 1 - wait / zone.delay, true);
  ctx.restore();
}

export function drawGuardCue(ctx, enemy) {
  const broken = enemy.guardBreak > 0;
  const radius = enemy.size / 2 + 5;
  const color = broken ? '#ffd38d' : '#a6edff';
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.facing);
  ctx.lineJoin = 'bevel';
  ctx.beginPath();
  if (broken) {
    ctx.globalAlpha = Math.min(1, enemy.guardBreak / 15);
    ctx.arc(0, 0, radius, -1, -.32);
    ctx.moveTo(radius * Math.cos(.32), radius * Math.sin(.32));
    ctx.arc(0, 0, radius, .32, 1);
  } else {
    ctx.arc(0, 0, radius - 4, -1, 1);
    ctx.arc(0, 0, radius + 4, 1, -1, true);
    ctx.closePath();
    ctx.fillStyle = '#204455';
    ctx.fill();
  }
  outline(ctx, color, 2);
  ctx.translate(radius + 1, 0);
  ctx.rotate(-enemy.facing);
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.lineTo(6, -5);
  ctx.lineTo(5, 2);
  ctx.lineTo(0, 6);
  ctx.lineTo(-5, 2);
  ctx.closePath();
  ctx.fillStyle = '#233542';
  ctx.fill();
  outline(ctx, color, 1.5);
  if (broken) {
    ctx.beginPath();
    ctx.moveTo(1, -5);
    ctx.lineTo(-1, 0);
    ctx.lineTo(2, 0);
    ctx.lineTo(0, 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWardCue(ctx, enemy, remaining) {
  const radius = enemy.size * .64;
  ctx.save();
  ctx.globalAlpha = .78;
  ctx.beginPath();
  ctx.moveTo(enemy.x, enemy.y);
  ctx.lineTo(enemy.wardSource.x, enemy.wardSource.y);
  ctx.setLineDash([3, 5]);
  outline(ctx, WARD, 1.5);
  ctx.setLineDash([]);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = i * TAU / 6 - Math.PI / 2;
    ctx.lineTo(enemy.x + Math.cos(angle) * radius, enemy.y + Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fillStyle = '#4bbfd524';
  ctx.fill();
  outline(ctx, WARD, 2);
  ctx.beginPath();
  ctx.arc(enemy.x, enemy.y, radius + 3, -Math.PI / 2, TAU * remaining - Math.PI / 2);
  ctx.strokeStyle = '#cdfaff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
