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
