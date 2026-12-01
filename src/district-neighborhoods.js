import { onRiver, routeSegments, WORLD } from './regions.js';

const MATERIAL = [
  ['#3d5056', '#74878a', '#1d2e35', '#b8b09b', 'stone'],
  ['#51414c', '#8b6970', '#2d2635', '#c6a389', 'tiles'],
  ['#41534a', '#708478', '#263a35', '#aec795', 'metal'],
  ['#58464a', '#8b6c63', '#332830', '#dbc08c', 'tiles'],
  ['#5c5143', '#92795b', '#2d3839', '#c4b68e', 'wood'],
  ['#465961', '#748e94', '#25373f', '#b0c4bb', 'metal'],
];

const SITES = {
  well: ['metal', 268, 184, [[-113,-49,'pipeBend'],[114,-49,'gauges']], 'grateBridge'],
  pipes: ['metal', 271, 185, [[-112,-49,'valveArray'],[113,-45,'toolRack']], 'cableConduit'],
  forge: ['metal', 286, 194, [[-116,-56,'toolBench'],[115,-47,'cargoCart'],[118,58,'barrels']], 'longRails'],
  winch: ['rail', 265, 190, [[-111,-55,'scaffold'],[112,-46,'cargoCart']], 'longRails'],
  press: ['tiles', 265, 176, [[-109,-55,'toolBench'],[110,-44,'archiveCrates']], 'paperSeal'],
  archive: ['tiles', 273, 181, [[-111,-53,'archiveAlcove'],[111,-54,'archiveCrates']], 'paperSeal'],
  clock: ['metal', 265, 181, [[-109,-53,'toolBench'],[113,-45,'cableConduit']], 'grateBridge'],
  lamp: ['tiles', 238, 168, [[-100,-56,'streetBench'],[104,-47,'planter']], 'ragStep'],
  tower: ['stone', 264, 184, [[-111,-49,'lantern'],[112,-52,'brokenWall']], 'ragStep'],
  gate: ['stone', 293, 172, [[-115,-45,'ironBarricade'],[115,-45,'ironBarricade']], 'mossFoundation'],
  cells: ['stone', 259, 178, [[-104,-56,'openFrame'],[109,-45,'lantern']], 'mossFoundation'],
  dock: ['wood', 284, 171, [[-112,-54,'ropeNet'],[117,-46,'barrels']], 'siltPlanks'],
  fungus: ['garden', 270, 192, [[-107,-60,'filterBeds'],[106,-49,'reedBank'],[119,53,'fungus']], 'mossFoundation'],
};

const FRONTAGES = [
  ['metal', 'pipeBend', 'toolBench', 'grateBridge', 'barrels'],
  ['tiles', 'indexDrawers', 'archiveCrates', 'paperSeal', 'readingDesk'],
  ['garden', 'filterBeds', 'fungus', 'mossFoundation', 'reedBank'],
  ['tiles', 'marketStall', 'rainBarrels', 'ragStep', 'planter'],
  ['wood', 'streetBench', 'willow', 'siltPlanks', 'rainBarrels'],
  ['rail', 'cargoCart', 'toolBench', 'longRails', 'scaffold'],
];

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function slab(ctx, x, y, w, h, color, corner = 14) {
  ctx.beginPath();
  ctx.moveTo(x + corner, y);
  ctx.lineTo(x + w - corner, y);
  ctx.lineTo(x + w, y + corner);
  ctx.lineTo(x + w, y + h - corner);
  ctx.lineTo(x + w - corner, y + h);
  ctx.lineTo(x + corner, y + h);
  ctx.lineTo(x, y + h - corner);
  ctx.lineTo(x, y + corner);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintSite(ctx, point, layout, palette) {
  const [finish, width, height] = layout;
  const [floor, trim, dark, light] = palette;
  const x = Math.round(point.x - width / 2);
  const y = Math.round(point.y - height * .6);
  slab(ctx, x + 3, y + 7, width, height, dark + 'dc');
  slab(ctx, x, y, width, height, trim);
  slab(ctx, x + 4, y + 4, width - 8, height - 8, floor);
  ctx.save();
  ctx.clip();
  const rowHeight = finish === 'wood' ? 12 : finish === 'metal' || finish === 'rail' ? 33 : 27;
  if (finish === 'garden') {
    for (const side of [-1, 1]) {
      const bed = point.x + side * (width / 2 - 35) - 17;
      block(ctx, bed, y + 16, 34, height - 29, dark);
      for (let i = 22; i < height - 17; i += 12) {
        block(ctx, bed + (i % 24 ? 4 : 9), y + i, 19, 3, trim + '96');
        block(ctx, bed + 20, y + i - 4, 6, 2, light + '65');
      }
    }
  } else {
    for (let row = 0; row < height; row += rowHeight) {
      const stride = finish === 'wood' ? 80 : 50;
      block(ctx, x, y + row, width, 2, dark + 'a4');
      for (let col = row % (rowHeight * 2) ? 13 : 38; col < width; col += stride) {
        block(ctx, x + col, y + row, 2, rowHeight, dark + '86');
        block(ctx, x + col + 4, y + row + 4, finish === 'wood' ? 13 : 22, 1, light + '32');
      }
    }
  }
  if (finish === 'metal' || finish === 'rail') {
    for (const offset of [24, width - 27]) {
      block(ctx, x + offset - 3, y + 11, 8, height - 22, dark);
      block(ctx, x + offset, y + 12, 2, height - 24, light + '90');
      for (let row = 18; row < height - 14; row += 24) block(ctx, x + offset - 5, y + row, 12, 2, trim);
    }
  }
  if (finish === 'court') {
    ctx.strokeStyle = light + '80';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, width * .21, height * .19, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (const side of [-1, 1]) {
      block(ctx, point.x + side * (width * .26) - 12, point.y - 2, 24, 4, light + 'a0');
    }
  }
  for (const edge of [11, width - 32]) {
    block(ctx, x + edge, y + 8, 21, 3, light + '8c');
    block(ctx, x + edge, y + height - 11, 21, 3, light + '8c');
  }
  ctx.restore();
}

export function planNeighborhoods(region, landmarks, occupied, place, addWall) {
  const palette = MATERIAL[region.act];
  const surface = palette[4];
  const sites = [];
  const decals = [];
  const fits = (point, width, height) => {
    const left = point.x - width / 2, right = point.x + width / 2;
    const top = point.y - height * .6, bottom = point.y + height * .4;
    if (left < 56 || right > WORLD.width - 56 || top < 74 || bottom > WORLD.height - 56) return false;
    if (!region.bridges) return true;
    for (let y = top; y <= bottom + 12; y += 12) {
      if (onRiver({ x: left, y }, 21) || onRiver({ x: right, y }, 21)) return false;
    }
    return true;
  };
  function site(point, layout, scale = .78) {
    if (!fits(point, layout[1], layout[2])) return false;
    const [, , , props, mark] = layout;
    sites.push({ point, layout });
    for (const [dx, dy, kind] of props) {
      place(point.x + dx, point.y + dy, kind, { scale, flip: dx > 0 });
    }
    if (mark) decals.push({ x: point.x - 32, y: point.y + 42, kind: mark, size: 68, alpha: .42 });
    if (['archive', 'cells', 'gate', 'press'].includes(point.kind)) {
      addWall(point.x - layout[1] / 2 + 8, point.y - layout[2] * .6, layout[1] - 16, 18);
    }
    return true;
  }
  const { guide, boss, rescue } = region;
  site(guide, [surface, 216, 139, [[-106,-53,'dutyDesk'],[106,-54,'lantern']]], .62);
  const missionSites = [...region.objectives, region.contract].filter(Boolean);
  for (const point of landmarks) {
    if (SITES[point.kind] && missionSites.some(anchor => anchor.x === point.x && anchor.y === point.y)) {
      site(point, SITES[point.kind]);
    }
  }
  site(rescue, [surface, 213, 155, [[-102,-54,'lantern'],[107,-47, region.bridges ? 'evacKit' : 'brokenWall']]]);
  for (const camp of region.camps) {
    const cover = region.act === 2 ? 'reedBank' : region.bridges ? 'rainBarrels' : 'ironBarricade';
    const path = region.paths.find(lane => lane.at(-1) === camp);
    const approach = path?.at(-2) ?? guide;
    const side = approach.x <= camp.x ? 1 : -1;
    site(camp, [surface, 222, 165, [[side * 109,-47,cover],[side * 106,56,'crates'],[-side * 97,-65,'lantern']]], .66);
  }
  site(boss, ['court', 316, 242, [[-142,-91,'lantern'],[141,-91,'lantern'],[-139,61,'brokenWall'],[139,61,'brokenWall']]], .75);
  site(region.onward, [surface, 113, 89, []]);
  site(region.backward, [surface, 108, 78, []]);

  // Only give long streets a frontage, with an apron pointing back to the road.
  const frontages = [];
  const [finish, large, support, mark, extra] = FRONTAGES[region.act];
  for (const [from, to] of routeSegments(region.paths.slice(0, region.mainPaths))) {
    if (frontages.length >= 5) break;
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (length < 365) continue;
    const dx = (to.x - from.x) / length, dy = (to.y - from.y) / length;
    const candidates = [0.52, .36, .70].flatMap(t => [-1, 1].map(side => {
      const entrance = { x: from.x + dx * length * t, y: from.y + dy * length * t };
      const point = { x: entrance.x - dy * side * 142, y: entrance.y + dx * side * 142 };
      return { point, entrance, side };
    }));
    for (const { point, entrance, side } of candidates) {
      const far = anchor => Math.hypot(point.x - anchor.x, point.y - anchor.y) > 221;
      if (![...occupied, ...frontages].every(far) || !fits(point, 223, 141)) continue;
      if (!place(point.x - 36, point.y - 27, large, { scale: .78, flip: side < 0 })) continue;
      place(point.x + 51, point.y + 12, support, { scale: .67, flip: side > 0 });
      place(point.x + 53, point.y - 52, extra, { scale: .69, flip: side > 0 });
      if (!['garden', 'wood'].includes(finish)) addWall(point.x - 100, point.y - 87, 151, 18);
      frontages.push(point);
      sites.push({ point, layout: [finish, 223, 141], entrance });
      decals.push({ x: point.x - 39, y: point.y + 34, kind: mark, size: 79, alpha: .51 });
      break;
    }
  }
  return { sites, decals, palette };
}

export function paintNeighborhoods(ctx, { sites, palette }) {
  for (const { point, layout, entrance } of sites) {
    if (entrance) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = palette[1] + 'a0';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(entrance.x, entrance.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.restore();
    }
    paintSite(ctx, point, layout, palette);
  }
}
