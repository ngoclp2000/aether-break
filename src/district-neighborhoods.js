import { bankX, WORLD } from './regions.js';

const FRONTAGES = [
  [
    ['#3b4549', 'aetherSeep', 'pipeBend', 'toolBench'],
    ['#3d494e', 'grateBridge', 'valveArray', 'ironBarricade'],
    ['#514843', 'mossFoundation', 'brokenWall', 'cargoCart'],
  ], [
    ['#50414a', 'paperSeal', 'archiveAlcove', 'archiveCrates'],
    ['#48414b', 'mossFoundation', 'fallenRack', 'shelf'],
    ['#55464a', 'paperSeal', 'indexDrawers', 'toolBench'],
  ], [
    ['#3b4d46', 'floodedRim', 'valveArray', 'filterBeds'],
    ['#3c4949', 'grateBridge', 'pipeBend', 'ironBarricade'],
    ['#445043', 'mossFoundation', 'reedBank', 'fungus'],
  ], [
    ['#5d4747', 'ragStep', 'rooftop', 'planter'],
    ['#534749', 'paperSeal', 'streetBench', 'marketStall'],
    ['#5a4a49', 'mossFoundation', 'rainBarrels', 'brokenWall'],
  ], [
    ['#615244', 'siltPlanks', 'jetty', 'ropeNet'],
    ['#4a5146', 'ragStep', 'rainBarrels', 'evacKit'],
    ['#4e5347', 'siltPlanks', 'streetBench', 'willow'],
  ], [
    ['#3d4d55', 'longRails', 'cargoCart', 'hoist'],
    ['#444d52', 'cableConduit', 'gauges', 'toolBench'],
    ['#494b4d', 'grateBridge', 'furnaceMouth', 'ironBarricade'],
  ],
];

const onWater = (region, { x, y }, margin) => region.terrain === 'banks' &&
  y > 96 && y < 2420 && x > bankX(y) - margin && x < bankX(y) + 390 + margin;

function paintPad(ctx, x, y, color, plan) {
  const w = plan === 1 ? 80 : 94;
  const h = plan === 2 ? 44 : 36;
  ctx.fillStyle = color + 'ad';
  ctx.fillRect(x - w, y - h, w * 2, h * 2);
  ctx.fillRect(x - w + 13, y - h - 10, w, 11);
  ctx.fillRect(x - w + 23, y + h, w + 28, 8);
  ctx.fillStyle = '#17262c50';
  ctx.fillRect(x - w + 2, y + h + 6, w * 2 - 16, 5);
  ctx.fillRect(x - w + 3, y - h + 11, 3, h * 2 - 17);
  ctx.fillStyle = '#b7a38a42';
  for (let i = -w + 13; i < w - 18; i += 26) {
    ctx.fillRect(x + i, y - h + 2, 16, 2);
    ctx.fillRect(x - i - 5, y + h - 6, 12, 2);
  }
}

export function populateNeighborhoods(ctx, region, chapter, reserved, nearRoad, place, random) {
  const yards = [], decals = [];
  const theme = FRONTAGES[region.act];
  const openEdge = ({ x, y }, gap) => !reserved.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < gap ** 2);
  function yard(x, y, plan, side, waterfront = false) {
    const center = { x: Math.round(x), y: Math.round(y) };
    if (x < 115 || x > WORLD.width - 115 || y < 120 || y > WORLD.height - 100 ||
        onWater(region, center, 95) || !openEdge(center, 124) || nearRoad(center, 85) ||
        yards.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < 155 ** 2)) return;
    const [floor, ground, large, small] = theme[region.terrain === 'banks' && !waterfront && plan === 0 ? 1 : plan];
    const built = place(center.x - side * 30, center.y - 20, large, { district: true, scale: .96 });
    const support = place(center.x + side * 52, center.y + 16, small, { district: true, scale: .76 });
    if (!built && !support) return;
    yards.push(center);
    paintPad(ctx, center.x, center.y, floor, plan);
    decals.push({ x: center.x + side * 16, y: center.y + 30, kind: ground, size: 92, alpha: .75 });
  }

  if (region.terrain === 'banks') {
    for (let y = 335 + chapter % 4 * 46; y < 2260; y += 344) {
      yard(bankX(y) - 130, y, 0, -1, true);
      yard(bankX(y + 95) + 519, y + 95, 0, 1, true);
    }
  }

  // Alternate the frontages so there are recognizable places on both sides of a route.
  for (const [pathIndex, path] of region.paths.entries()) {
    for (let leg = 1; leg < path.length; leg++) {
      const start = path[leg - 1], end = path[leg];
      const dx = end.x - start.x, dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      for (let d = 148, count = 0; d < length - 108; d += 219, count++) {
        const sign = (chapter + pathIndex + leg + count) % 2 ? 1 : -1;
        const x = start.x + (dx * d - dy * sign * 136) / length;
        const y = start.y + (dy * d + dx * sign * 136) / length;
        yard(x, y, (chapter + pathIndex + count) % theme.length, sign);
      }
    }
  }

  // Fill the districts between roads with small landmarks and low-contrast ground details.
  for (let y = 190, row = 0; y < WORLD.height - 100; y += 252, row++) {
    for (let x = 180, col = 0; x < WORLD.width - 110; x += 248, col++) {
      const side = (row + col) % 2 ? 1 : -1;
      const plan = (chapter + col + 2 * row) % theme.length;
      const px = x + (random() - .5) * 94, py = y + (random() - .5) * 87;
      yard(px, py, plan, side);
      const point = { x: px + side * 80, y: py + (row % 2 ? 91 : -87) };
      if (!onWater(region, point, 26) && openEdge(point, 95) && !nearRoad(point, 34)) {
        decals.push({ ...point, kind: theme[plan][1], size: 61 + random() * 32, alpha: .46 });
      }
    }
  }
  return { yards, decals };
}
