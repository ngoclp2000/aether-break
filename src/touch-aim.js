// Stay inside the player's intended direction and prefer a clear line close to its center.
export function targetInCone(origin, enemies, angle, range, clearPath, halfAngle = Math.PI / 4) {
  const facingX = Math.cos(angle), facingY = Math.sin(angle);
  let best = null, bestScore = Infinity;
  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const dx = enemy.x - origin.x, dy = enemy.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (!distance || distance > range) continue;
    const offset = Math.abs(Math.atan2(dy * facingX - dx * facingY, dx * facingX + dy * facingY));
    const score = offset / halfAngle * .72 + distance / range * .28;
    if (offset > halfAngle || score >= bestScore || !clearPath(enemy, distance)) continue;
    best = enemy;
    bestScore = score;
  }
  return best;
}

// Use the initial contact as the center so touching the edge of a button is still a tap.
export function draggedAim(startX, startY, x, y) {
  const dx = x - startX, dy = y - startY;
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance) || distance < 10) return null;
  const scale = Math.min(1, 13 / distance);
  return { angle: Math.atan2(dy, dx), x: dx * scale, y: dy * scale };
}

export function easeAim(current, desired) {
  const offset = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
  if (Math.abs(offset) < .015) return desired;
  return current + Math.max(-.42, Math.min(.42, offset * .35));
}
