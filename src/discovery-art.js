import { canStand, inView, drawScenery } from './arena.js';

const MARKS = {
  pipe: [[-13, -3, 26, 6], [-2, -5, 4, 10]],
  wax: [[-9, -2, 5, 4], [4, -3, 6, 6]],
  root: [[-15, -1, 29, 3], [-12, 3, 5, 3], [4, -5, 7, 2]],
  signal: [[-15, -1, 30, 2], [-3, -4, 6, 6]],
  rope: [[-12, -1, 23, 2], [-7, -3, 4, 4], [3, -3, 4, 4]],
  rail: [[-14, -5, 28, 2], [-14, 3, 28, 2], [1, -5, 3, 11]],
};

export function layoutDiscovery(trail, guide, props) {
  if (!trail) return;
  trail.links = trail.steps.map((to, index) => {
    const from = trail.steps[index - 1] ?? guide;
    const dx = to.x - from.x, dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const count = Math.max(1, Math.round(length / 30));
    return Array.from({ length: count - 1 }, (_, i) => {
      const t = (i + 1) / count;
      const curve = Math.sin(Math.PI * t) * (index % 2 ? -26 : 26);
      return {
        x: Math.round(from.x + dx * t - Math.sin(angle) * curve),
        y: Math.round(from.y + dy * t + Math.cos(angle) * curve),
        angle,
      };
    }).filter(point => canStand(point.x, point.y, props, 13));
  });
}

export function drawDiscoveryTrail(ctx, camera, trail, tick, layers) {
  if (!trail) return;
  // A faint mark branches off the main road. Reading a clue reveals the next leg.
  for (let i = 0; i <= Math.min(trail.progress, trail.links.length - 1); i++) {
    ctx.save();
    ctx.fillStyle = trail.accent;
    ctx.globalAlpha = i && i === trail.progress ? .58 : .24;
    for (const mark of trail.links[i]) {
      if (!inView(mark, camera, 20)) continue;
      ctx.save();
      ctx.translate(mark.x, mark.y);
      ctx.rotate(mark.angle);
      for (const rect of MARKS[trail.motif]) ctx.fillRect(...rect);
      ctx.restore();
    }
    ctx.restore();
  }
  const gate = trail.gate;
  const open = trail.progress === trail.steps.length;
  if (inView(gate, camera)) {
    const { x, y, opening } = gate;
    const half = opening / 2;
    layers.push([y, () => {
      ctx.fillStyle = '#17242e';
      ctx.fillRect(x - half - 3, y - 23, opening + 6, 8);
      ctx.fillStyle = '#697f7c';
      ctx.fillRect(x - half - 2, y - 22, opening + 4, 3);
      for (const dx of [-half - 4, half - 3]) {
        ctx.fillStyle = '#263339';
        ctx.fillRect(x + dx, y - 25, 8, 34);
        ctx.fillStyle = open ? trail.accent : '#ca996c';
        ctx.fillRect(x + dx + 3, y - 8, 3, 7);
      }
      if (!open) {
        ctx.fillStyle = '#182c35';
        ctx.fillRect(x - half + 4, y - 15, opening - 8, 24);
        ctx.fillStyle = '#637a7d';
        for (let dx = -half + 5; dx < half - 4; dx += 8) ctx.fillRect(x + dx, y - 16, 3, 24);
        ctx.fillStyle = '#98765a';
        ctx.fillRect(x - half + 4, y + 3, opening - 8, 4);
      } else {
        ctx.fillStyle = trail.accent + '5c';
        ctx.fillRect(x - half + 5, y + 8, opening - 10, 2);
        ctx.fillRect(x - half + 8, y - 3, opening - 16, 2);
      }
    }]);
  }
  for (const point of trail.steps) {
    if (!inView(point, camera)) continue;
    const active = trail.steps[trail.progress] === point;
    layers.push([point.y, () => {
      const { x, y, art: kind } = point;
      ctx.fillStyle = '#17282da0';
      ctx.fillRect(x - 32, y - 11, 64, 18);
      ctx.fillStyle = '#5b6d7060';
      ctx.fillRect(x - 29, y - 10, 58, 2);
      drawScenery(ctx, { x, y: y - 11, kind, scale: .87 }, trail.accent);
      if (active) {
        ctx.save();
        ctx.translate(x, y + 8);
        ctx.rotate(Math.PI / 4);
        ctx.globalAlpha = .78 + Math.sin(tick * .11) * .17;
        ctx.fillStyle = trail.accent;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }]);
  }
}
