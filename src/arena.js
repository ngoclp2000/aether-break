import { SCENERY } from './art-library.js';
import { drawGround, pavingPattern, sceneryFor } from './world-materials.js';
import { segmentDistance } from './combat.js';
import { STAGES } from './stages.js';
import { WORLD, regionFor, bankX } from './regions.js';
import { DISTRICT_ART, districtFor } from './district-design.js';
import { populateNeighborhoods } from './district-neighborhoods.js';
import { paintEncounterGround, paintRoom, paintRoomWall, paintSealWorks, paintServiceRoute, paintStreetDetails, paintStreetStation } from './district-art.js';

export const VIEW = { width: 400, height: 760 };

const THEMES = [
  { floor: '#192e39', path: '#34444b', accent: '#65d8d2', prop: 'crystal', animal: 'moth' },
  { floor: '#272538', path: '#443b52', accent: '#e2ac77', prop: 'shelf', animal: 'moth' },
  { floor: '#233429', path: '#46533b', accent: '#c4de82', prop: 'fungus', animal: 'frog' },
  { floor: '#3b3040', path: '#5b4852', accent: '#ffc485', prop: 'tree', animal: 'butterfly' },
  { floor: '#23434a', path: '#765d49', accent: '#fbd089', prop: 'willow', animal: 'rabbit' },
  { floor: '#263b42', path: '#45555b', accent: '#7be6c0', prop: 'winch', animal: 'moth' },
];

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function randomFor(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function pixels(ctx) {
  return (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

function drawProp(rect, prop, accent) {
  const { x, y, kind } = prop;
  rect(x - 23, y - 5, 53, 14, '#11192399');
  if (kind === 'tree' || kind === 'willow') {
    rect(x - 6, y - 47, 12, 48, '#8b553b');
    rect(x - 10, y - 24, 6, 18, '#4f3a36');
    const canopy = kind === 'tree' ? '#bd677a' : '#487d63';
    rect(x - 25, y - 77, 50, 40, '#243d43');
    rect(x - 34, y - 67, 68, 24, canopy);
    rect(x - 22, y - 81, 45, 26, canopy);
    rect(x - 17, y - 79, 29, 8, accent);
    rect(x - 27, y - 62, 12, 5, accent);
    rect(x + 17, y - 52, 12, 9, '#233e41');
  } else if (kind === 'shelf' || kind === 'winch') {
    rect(x - 24, y - 45, 48, 46, '#171e29');
    rect(x - 22, y - 46, 44, 6, '#906b55');
    rect(x - 21, y - 40, 4, 39, '#b08968');
    rect(x + 17, y - 40, 4, 39, '#70574e');
    if (kind === 'shelf') {
      for (const row of [-35, -18]) {
        rect(x - 17, y + row, 35, 15, '#463541');
        for (let i = 0; i < 6; i++) rect(x - 16 + i * 5, y + row + i % 3, 4, 13 - i % 3, ['#ab706b', '#dba278', '#737fb0'][i % 3]);
        rect(x - 18, y + row + 14, 37, 4, '#aa795a');
      }
    } else {
      rect(x - 13, y - 32, 26, 23, '#625b53');
      rect(x - 9, y - 27, 18, 13, accent);
      rect(x - 3, y - 26, 6, 12, '#24373e');
      rect(x - 4, y - 11, 8, 11, '#966544');
    }
  } else if (kind === 'fungus') {
    rect(x - 8, y - 35, 15, 34, '#d7a587');
    rect(x - 25, y - 37, 50, 13, '#715b87');
    rect(x - 18, y - 46, 35, 18, '#ab7aac');
    rect(x - 9, y - 49, 18, 8, '#d29bb9');
    rect(x - 15, y - 41, 6, 5, accent);
    rect(x + 5, y - 37, 8, 5, '#ede0ad');
  } else {
    rect(x - 18, y - 8, 37, 11, '#4b6268');
    rect(x - 10, y - 39, 21, 34, '#387478');
    rect(x - 5, y - 46, 12, 15, accent);
    rect(x - 5, y - 34, 7, 24, accent);
    rect(x + 10, y - 20, 10, 15, '#469c95');
    rect(x - 19, y - 17, 11, 13, '#446076');
  }
}

const PROP_SCALE = {
  crystal: 72, shelf: 78, pipes: 69, winch: 78, fungus: 74, tree: 104, willow: 110,
  lantern: 64, crates: 55, barrels: 56, drain: 49, rubble: 66, gate: 82, portal: 73,
};

export function drawScenery(ctx, prop, accent) {
  const [fallback, sizeHint] = DISTRICT_ART[prop.kind] ?? [];
  const image = SCENERY[prop.kind] ?? SCENERY[fallback];
  if (!image) {
    drawProp(pixels(ctx), prop, accent);
    return;
  }
  const size = (sizeHint ?? PROP_SCALE[prop.kind] ?? 76) * (prop.scale ?? 1);
  const height = size * image.height / image.width;
  ctx.save();
  ctx.fillStyle = '#10171c80';
  ctx.beginPath();
  ctx.ellipse(prop.x + 4, prop.y, size * .32, size * .12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (prop.kind === 'lantern') {
    ctx.fillStyle = '#dda35b15';
    ctx.beginPath();
    ctx.ellipse(prop.x, prop.y - 22, 40, 41, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(Math.round(prop.x), Math.round(prop.y));
  if (prop.flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -size / 2, 5 - height, size, height);
  ctx.restore();
}

export function drawGroundDetails(ctx, camera, decorations = []) {
  for (const point of decorations) {
    const image = SCENERY[point.kind];
    if (!image || !inView(point, camera, 68)) continue;
    const height = point.size * image.height / image.width;
    ctx.save();
    ctx.globalAlpha = point.alpha;
    ctx.drawImage(image, Math.round(point.x - point.size / 2), Math.round(point.y - height / 2), point.size, height);
    ctx.restore();
  }
}

const WATER_TOP = 96;
const WATER_BOTTOM = 2420;

function riverWalls(bridges) {
  const limits = [WATER_TOP, ...bridges.flatMap(y => [y, y + 74]), WATER_BOTTOM];
  const walls = [];
  for (let i = 0; i < limits.length; i += 2) {
    for (let y = limits[i]; y < limits[i + 1]; y += 24) {
      walls.push({ x: bankX(y) + 12, y, width: 364, height: Math.min(24, limits[i + 1] - y), landmark: true });
    }
  }
  return walls;
}

function drawTerrain(rect, terrain, bridges) {
  if (terrain === 'reservoir') {
    rect(900, 925, 550, 340, '#4a6369');
    rect(914, 939, 522, 310, '#1e5663');
    for (let i = 0; i < 14; i++) {
      rect(938 + i * 24, 961 + (i * 37) % 255, 42, 3, '#63a3aa');
    }
    rect(1150, 925, 62, 340, '#485863');
    rect(1151, 925, 4, 340, '#8c9b9e');
    rect(1207, 925, 4, 340, '#8c9b9e');
  } else if (terrain === 'stacks') {
    for (const [x, y] of [[770,1640],[1380,1550],[1800,980],[1140,850]]) {
      rect(x - 125, y - 115, 250, 230, '#3e3143');
      for (let i = 0; i < 6; i++) {
        rect(x - 112, y - 92 + i * 31, 224, 9, '#6a4e54');
        rect(x - 106, y - 91 + i * 31, 180, 3, '#ad7662');
      }
    }
  } else if (terrain === 'canal') {
    for (const [x, y, width] of [[80,995,970],[790,1015,1660],[1260,1660,1130]]) {
      rect(x, y, width, 138, '#415951');
      rect(x + 7, y + 8, width - 14, 120, '#204a4e');
      for (let dx = 19; dx < width - 28; dx += 75) rect(x + dx, y + 28 + dx % 73, 36, 2, '#58a398');
      rect(x + width * .54, y - 4, 96, 146, '#7e7861');
      for (let dy = 5; dy < 140; dy += 14) rect(x + width * .54, y + dy, 96, 2, '#5a574d');
    }
  } else if (terrain === 'squares') {
    for (const [x, y] of [[650,1710],[1440,1150],[1890,1950],[1080,680]]) {
      rect(x - 160, y - 140, 320, 280, '#654d50');
      for (let i = -138; i < 143; i += 22) {
        rect(x + i, y - 130, 2, 260, '#967165');
        rect(x - 152, y + i * .8, 304, 2, '#967165');
      }
      rect(x - 66, y - 59, 132, 118, '#564a54');
      rect(x - 3, y - 43, 6, 86, '#bc8b78');
      rect(x - 43, y - 3, 86, 6, '#bc8b78');
    }
  } else if (terrain === 'banks') {
    for (let y = WATER_TOP; y < WATER_BOTTOM; y += 24) {
      const bank = bankX(y);
      rect(bank, y, 390, 24, '#346672');
      rect(bank + 28, y, 334, 24, '#2e5a66');
      rect(bank + 94, y, 196, 24, '#29515e');
      rect(bank, y, 13, 24, '#698c83');
      rect(bank + 374, y, 16, 24, '#698c83');
      rect(bank + 14, y + 11, 28 + y % 25, 2, '#77aaa281');
      rect(bank + 342 - y % 19, y + 17, 24 + y % 19, 2, '#77aaa281');
      rect(bank + 56 + y * 13 % 213, y + 4 + y % 6, 27 + y % 42, 2, '#81b5af51');
      if (y % 72 === 24) {
        rect(bank + 122 + y % 109, y + 15, 40 + y % 31, 2, '#78aba361');
        rect(bank + 61 + y % 50, y + 18, 12, 2, '#6da5a454');
      }
    }
    for (const y of bridges) {
      rect(940, y, 705, 74, '#745b47');
      for (let x = 945; x < 1640; x += 14) {
        rect(x, y + 5, 3, 64, '#493d38');
        rect(x + 4, y + 8, 1, 53, '#ad88614a');
        if (x % 42 === 21) {
          rect(x + 7, y + 13, 2, 3, '#3b3935');
          rect(x + 7, y + 57, 2, 3, '#3b3935');
        }
      }
      rect(942, y, 699, 4, '#d0a873');
      rect(942, y + 70, 699, 4, '#d0a873');
    }
  } else {
    for (const [x, y] of [[650,1520],[1760,1720],[1500,1050]]) {
      rect(x - 142, y - 119, 284, 238, '#49585b');
      rect(x - 131, y - 105, 262, 208, '#293a41');
      for (const dy of [-73,-36,1,38,75]) {
        rect(x - 119, y + dy, 238, 14, '#638279');
        rect(x - 114, y + dy + 3, 228, 3, '#7eb591');
      }
      rect(x - 10, y - 100, 20, 200, '#566763');
    }
  }
}

const DISTRICTS = {
  cells: ['#2f2939', '#6a4e63', 'grid'],
  furnace: ['#35262b', '#b96f50', 'stack'],
  barracks: ['#29363f', '#608393', 'flanks'],
  lanes: ['#333044', '#86658a', 'flanks'],
  shaft: ['#243849', '#6b93b1', 'ring'],
  courtyard: ['#353644', '#a48172', 'ring'],
  copyroom: ['#382d3c', '#a47b62', 'grid'],
  vault: ['#252b46', '#645ca0', 'ring'],
  clockwork: ['#383136', '#bd915f', 'stack'],
  pipes: ['#253b36', '#73a18b', 'flanks'],
  garden: ['#26392c', '#98ad75', 'isles'],
  roofs: ['#413442', '#aa777e', 'isles'],
  locks: ['#223a44', '#57b09b', 'stack'],
};

function wallSections(left, top, width, height, nearMainRoad) {
  const horizontal = width > height;
  const length = horizontal ? width : height;
  const thickness = horizontal ? height : width;
  const blocks = Math.ceil(length / 16);
  const unit = length / blocks;
  const sections = [];
  let start = 0;
  for (let block = 0; block <= blocks; block++) {
    const along = (block + .5) * unit;
    const across = thickness / 2;
    const point = { x: left + (horizontal ? along : across), y: top + (horizontal ? across : along) };
    if (block !== blocks && !nearMainRoad(point, 34 + across + unit / 2)) continue;
    const span = Math.round(block * unit) - Math.round(start * unit);
    if (span >= Math.min(36, length)) {
      const offset = Math.round(start * unit);
      sections.push(horizontal ? [left + offset, top, span, height] : [left, top + offset, width, span]);
    }
    start = block + 1;
  }
  return sections;
}

function buildDistrict(rect, region, occupied, seed, nearMainRoad) {
  const theme = DISTRICTS[region.terrain];
  if (!theme) return [];
  const [shade, edge, pattern] = theme;
  const layouts = {
    grid: [[-320,-230,195,33],[70,-230,230,33],[-300,115,195,33],[110,115,170,33],[-125,-90,33,160]],
    stack: [[-250,-280,55,178],[-57,-240,55,155],[128,-282,58,191],[-225,5,330,32],[-98,168,230,42]],
    flanks: [[-320,-222,35,310],[-188,-50,35,240],[144,-221,35,270],[285,-62,35,250],[0,30,106,44]],
    ring: [[-280,-216,190,35],[65,-216,190,35],[-280,-180,35,275],[220,-180,35,275],[-227,150,428,36]],
    isles: [[-326,-200,156,82],[130,-253,140,120],[-94,-60,168,102],[-305,137,170,86],[118,105,183,94]],
  };
  const walls = [];
  const anchors = [[630,930],[1780,1190],[1060,1860]];
  for (const [x, y] of anchors) {
    const cx = x + ((seed * 61) % 241 - 120), cy = y + ((seed * 89) % 211 - 105);
    rect(cx - 340, cy - 300, 680, 560, shade + '80');
    for (let dx = -320; dx < 300; dx += 64) {
      rect(cx + dx, cy - 300, 32, 3, edge + '78');
      rect(cx + dx + 18, cy + 259, 32, 3, edge + '78');
    }
    const sections = layouts[pattern].flatMap(([dx, dy, width, height]) => {
      const left = cx + dx, top = cy + dy;
      const obstructs = occupied.some(point => point.x > left - 105 && point.x < left + width + 105 &&
        point.y > top - 105 && point.y < top + height + 105);
      return obstructs ? [] : wallSections(left, top, width, height, nearMainRoad);
    });
    for (const [left, top, width, height] of sections) {
      rect(left + 6, top + 8, width, height, '#11192580');
      rect(left, top, width, height, edge);
      rect(left + 3, top + 3, width - 6, height - 6, shade);
      rect(left + 2, top + height - 7, width - 4, 7, '#151e27');
      rect(left + 2, top + 2, width - 4, 3, edge);
      if (width > height) {
        for (let i = 12; i < width - 12; i += 23) {
          rect(left + i, top + 4, 3, height - 11, edge + '65');
          rect(left + i + 3, top + 9 + i % 6, 8, 3, edge);
        }
      } else {
        for (let i = 12; i < height - 12; i += 23) {
          rect(left + 4, top + i, width - 8, 2, edge + '65');
          rect(left + 8, top + i + 2, 4, 7, edge);
        }
      }
      walls.push({ x: left, y: top, width, height, landmark: true });
    }
  }
  return walls;
}

export function createArena(chapter, landmarks = [], discovery = null) {
  const region = regionFor(chapter);
  const theme = THEMES[region.act];
  const district = DISTRICTS[region.terrain];
  const { camps, start, boss, paths, onward, backward } = region;
  const map = document.createElement('canvas');
  map.width = WORLD.width;
  map.height = WORLD.height;
  const ctx = map.getContext('2d');
  const rect = pixels(ctx);
  const random = randomFor(420 + chapter * 11);
  drawGround(ctx, WORLD.width, WORLD.height, region.act, chapter * 127 + 40);
  const occupied = [...camps, start, boss, onward, backward, region.guide, ...region.objectives, region.rescue, ...landmarks];
  const mainPaths = paths.slice(0, region.mainPaths);
  const roadSegments = paths.map(path => path.slice(1).map((end, i) => [path[i], end]));
  const mainSegments = roadSegments.slice(0, region.mainPaths).flat();
  const nearSegments = (point, margin, segments) => segments.some(([from, to]) => segmentDistance(point, from, to) < margin);
  const service = discovery ? [discovery.steps.at(-1), discovery.gate, discovery.exit] : [];
  const serviceSegments = service.slice(1).map((point, i) => [service[i], point]);
  const scene = districtFor(chapter, region, [...occupied, ...service], [...mainSegments, ...serviceSegments]);
  const reserved = [...occupied, ...(scene ? [scene, scene.note] : []), ...service];
  const roomSegments = scene?.lane.slice(1).map((point, i) => [scene.lane[i], point]) ?? [];
  const nearStreet = (point, margin) => nearSegments(point, margin, mainSegments);
  const protectLane = (point, margin) => nearStreet(point, margin) || nearSegments(point, margin, serviceSegments) || nearSegments(point, margin, roomSegments);
  if (!district && region.terrain !== 'banks') drawTerrain(rect, region.terrain, region.bridges);
  const walls = buildDistrict(rect, region, reserved, chapter, protectLane);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const paving = pavingPattern(ctx, region.act, theme.path);
  const roadWidth = region.act === 4 ? 52 : 57;
  const traceRoads = lanes => {
    ctx.beginPath();
    for (const points of lanes) {
      points.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    }
  };
  traceRoads(paths.slice(region.mainPaths));
  ctx.strokeStyle = theme.path + '60';
  ctx.lineWidth = 27;
  ctx.stroke();
  traceRoads(mainPaths);
  ctx.strokeStyle = '#15232f75';
  ctx.lineWidth = roadWidth + 5;
  ctx.stroke();
  ctx.strokeStyle = paving;
  ctx.lineWidth = roadWidth;
  ctx.stroke();
  if (region.terrain === 'banks') drawTerrain(rect, region.terrain, region.bridges);

  const { guide } = region;
  paintStreetDetails(ctx, region, scene);
  paintStreetStation(ctx, guide, scene);
  paintRoom(ctx, scene);
  paintSealWorks(ctx, region, discovery, scene);
  const wallPalette = scene?.palette ?? [theme.path, '#526367', '#182931', theme.accent];
  for (const shell of scene?.walls ?? []) {
    for (const section of wallSections(...shell, protectLane)) {
      const [x, y, width, height] = section;
      if (occupied.some(point => point.x > x - 48 && point.x < x + width + 48 &&
          point.y > y - 48 && point.y < y + height + 48)) continue;
      paintRoomWall(ctx, section, wallPalette);
      walls.push({ x, y, width, height, landmark: true });
    }
  }
  if (discovery) {
    paintServiceRoute(ctx, discovery, wallPalette);
    for (const wall of discovery.gate.walls) {
      for (const section of wallSections(wall.x, wall.y, wall.width, wall.height, nearStreet)) {
        const [x, y, width, height] = section;
        paintRoomWall(ctx, section, wallPalette);
        walls.push({ x, y, width, height, landmark: true });
      }
    }
    if (discovery.progress < discovery.steps.length) walls.push(discovery.gate.panel);
  }
  const props = (scene?.structures ?? []).filter(prop => canStand(prop.x, prop.y, walls, prop.radius));
  const propKinds = sceneryFor(region.act);
  const allSegments = [...roadSegments.flat(), ...serviceSegments, ...roomSegments];
  function place(x, y, kind, options = {}) {
    const point = { x, y };
    if (region.terrain === 'banks' && y > WATER_TOP - 40 && y < WATER_BOTTOM &&
        x > bankX(y) - 32 && x < bankX(y) + 422) return;
    if (reserved.some(anchor => Math.hypot(anchor.x - x, anchor.y - y) < 100) ||
        props.some(prop => Math.hypot(prop.x - x, prop.y - y) < 52) ||
        !canStand(x, y, walls, 25) || nearSegments(point, 49, allSegments)) return;
    const radius = { shelf: 23, winch: 23, barrels: 18, crates: 19, drain: 11, tree: 18, willow: 19,
      pipeBend: 23, valveArray: 24, ironBarricade: 26, cargoCart: 27, rooftop: 23, jetty: 21 }[kind] ?? 14;
    props.push({ x, y, kind, radius, flip: random() < .5, scale: .87 + random() * .25, ...options });
    return true;
  }
  // Give bends a recognisable silhouette from both directions.
  for (const path of mainPaths) {
    for (const [i, bend] of path.slice(1, -1).entries()) {
      const before = path[i], after = path[i + 2];
      if (Math.hypot(bend.x - before.x, bend.y - before.y) < 150 || Math.hypot(bend.x - after.x, bend.y - after.y) < 150) continue;
      const dx = Math.sign(bend.x - before.x) || -Math.sign(after.x - bend.x);
      const dy = Math.sign(bend.y - before.y) || -Math.sign(after.y - bend.y);
      place(bend.x + dx * 85, bend.y + dy * 85, 'lantern');
      place(bend.x + dx * 129 - dy * 24, bend.y + dy * 129 + dx * 24, propKinds[0]);
    }
  }
  // Follow buildings and paths in clusters, with quieter strips between the sites.
  for (const anchor of [guide, ...region.objectives, ...camps, region.rescue, boss]) {
    for (let i = 0; i < 12; i++) {
      const angle = random() * Math.PI * 2;
      const distance = 128 + random() * 204;
      const kind = propKinds[Math.floor(random() * propKinds.length)];
      place(Math.round(anchor.x + Math.cos(angle) * distance), Math.round(anchor.y + Math.sin(angle) * distance), kind);
    }
  }
  const { yards, decals } = populateNeighborhoods(ctx, region, chapter, reserved,
    (point, margin) => nearSegments(point, margin, allSegments), place, random);
  const habitats = props.filter(prop => ['lantern','fungus','willow','tree','reedBank','cistern','filterBeds'].includes(prop.kind));
  props.push(...walls);
  if (region.terrain === 'banks') props.push(...riverWalls(region.bridges));
  for (const point of landmarks) {
    if (!point.kind) continue;
    props.push({ x: point.x, y: point.y - 61, radius: 28, landmark: true });
  }
  for (const camp of [...camps, boss]) {
    paintEncounterGround(ctx, camp, scene, camp === boss);
  }
  for (const x of [12, WORLD.width - 24]) rect(x, 12, 12, WORLD.height - 24, '#88949753');
  for (const y of [12, WORLD.height - 24]) rect(12, y, WORLD.width - 24, 12, '#88949753');

  const fauna = Array.from({ length: 42 }, (_, i) => {
    const habitat = i < 3 ? guide : habitats[Math.floor(random() * habitats.length)] ?? start;
    const x = habitat.x + Math.round(40 * (random() - .5));
    const y = habitat.y + 29 + Math.round(45 * (random() - .5));
    return { x, y, homeX: x, homeY: y, phase: random() * Math.PI * 2,
      kind: habitat.kind === 'lantern' || region.act < 2 || region.act === 5 ? 'moth' : theme.animal };
  });
  return { map, props, fauna, camps, region, scene, yards, decals, accent: theme.accent };
}

export function cameraFor(actor, bounds = WORLD, view = VIEW) {
  return {
    ...view,
    x: Math.round(clamp(actor.x - view.width / 2, 0, bounds.width - view.width)),
    y: Math.round(clamp(actor.y - view.height / 2, 0, bounds.height - view.height)),
  };
}

export function inView(point, camera, margin = 145) {
  return point.x >= camera.x - margin && point.x <= camera.x + (camera.width ?? VIEW.width) + margin &&
    point.y >= camera.y - margin && point.y <= camera.y + (camera.height ?? VIEW.height) + margin;
}

export function canStand(x, y, props, radius = 10) {
  if (x < WORLD.edge || x > WORLD.width - WORLD.edge || y < WORLD.edge || y > WORLD.height - WORLD.edge) return false;
  return !props.some(prop => {
    if (prop.width) return x + radius > prop.x && x - radius < prop.x + prop.width &&
      y + radius > prop.y && y - radius < prop.y + prop.height;
    const dx = prop.x - x, dy = prop.y - y;
    return dx * dx + dy * dy < (prop.radius + radius) ** 2;
  });
}

export function traceWorld(origin, angle, distance, props, radius) {
  const end = { x: origin.x, y: origin.y };
  const steps = Math.max(1, Math.ceil(distance / 7));
  const dx = Math.cos(angle) * distance / steps;
  const dy = Math.sin(angle) * distance / steps;
  for (let i = 0; i < steps; i++) {
    if (!canStand(end.x + dx, end.y + dy, props, radius)) break;
    end.x += dx;
    end.y += dy;
  }
  return end;
}

export function moveInWorld(actor, dx, dy, props, radius = 10, record = null) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9));
  for (let step = 0; step < steps; step++) {
    const x = clamp(actor.x + dx / steps, WORLD.edge, WORLD.width - WORLD.edge);
    const y = clamp(actor.y + dy / steps, WORLD.edge, WORLD.height - WORLD.edge);
    if (canStand(x, actor.y, props, radius)) actor.x = x;
    if (canStand(actor.x, y, props, radius)) actor.y = y;
    if (record) record(actor.x, actor.y);
  }
}

export function updateFauna(fauna, player, tick) {
  for (const animal of fauna) {
    const angle = tick * .008 + animal.phase;
    const x = animal.homeX + Math.sin(angle) * 42;
    const y = animal.homeY + Math.cos(angle * .83) * 27;
    const distance = Math.hypot(player.x - animal.x, player.y - animal.y);
    const flee = distance < 63;
    const dir = flee ? Math.atan2(animal.y - player.y, animal.x - player.x) : Math.atan2(y - animal.y, x - animal.x);
    const speed = flee ? 1.7 : Math.min(.62, Math.hypot(x - animal.x, y - animal.y));
    animal.x = clamp(animal.x + Math.cos(dir) * speed, 24, WORLD.width - 24);
    animal.y = clamp(animal.y + Math.sin(dir) * speed, 24, WORLD.height - 24);
  }
}

export function drawFauna(ctx, fauna, camera, tick) {
  const rect = pixels(ctx);
  for (const animal of fauna) {
    if (!inView(animal, camera, 30)) continue;
    const { x, y, kind, phase } = animal;
    const beat = Math.sin(tick * .29 + phase);
    const image = SCENERY[kind];
    if (image) {
      const flying = kind === 'moth' || kind === 'butterfly';
      const size = flying ? 19 : kind === 'frog' ? 21 : 25;
      const width = flying ? Math.round(size * (.72 + Math.abs(beat) * .28)) : size;
      const lift = flying ? Math.round(5 + Math.sin(tick * .07 + phase) * 4) : Math.max(0, Math.round(beat * 3));
      ctx.drawImage(image, Math.round(x - width / 2), Math.round(y - size + 3 - lift), width, size);
      continue;
    }
    if (kind === 'rabbit') {
      const hop = Math.max(0, beat * 4);
      rect(x - 7, y + 3, 15, 4, '#11192380');
      rect(x - 5, y - 3 - hop, 11, 7, '#c7b49d');
      rect(x + 2, y - 8 - hop, 6, 7, '#d5c2ab');
      rect(x + 3, y - 13 - hop, 2, 6, '#e9d4b7');
      rect(x + 6, y - 12 - hop, 2, 4, '#b68482');
      rect(x + 6, y - 6 - hop, 2, 2, '#2c2631');
    } else if (kind === 'frog') {
      const hop = Math.max(0, beat * 3);
      rect(x - 6, y + 3, 13, 3, '#11192380');
      rect(x - 6, y - 3 - hop, 12, 7, '#8dbd64');
      rect(x - 5, y - 6 - hop, 3, 4, '#c9ee92');
      rect(x + 3, y - 6 - hop, 3, 4, '#c9ee92');
      rect(x - 3, y + 1 - hop, 6, 3, '#527e53');
    } else {
      const wing = 2 + Math.round(Math.abs(beat) * 4);
      const lift = Math.sin(tick * .07 + phase) * 4;
      const bright = kind === 'moth' ? '#8ee9d4' : '#ffc084';
      const dark = kind === 'moth' ? '#497e9f' : '#c270a0';
      rect(x - wing, y - 5 + lift, wing, 4, bright);
      rect(x + 2, y - 5 + lift, wing, 4, bright);
      rect(x - wing + 1, y - 1 + lift, wing - 1, 3, dark);
      rect(x + 2, y - 1 + lift, wing - 1, 3, dark);
      rect(x, y - 5 + lift, 2, 7, '#efe0be');
    }
  }
}

export function drawMap(ctx, camera, actor, camps, bossReady, quest, region, portals, guardsAt, field) {
  ctx.save();
  const rect = pixels(ctx);
  ctx.clearRect(0, 0, 84, 92);
  rect(0, 0, 84, 92, '#111c22ee');
  ctx.strokeStyle = '#9fb4be80';
  ctx.strokeRect(.5, .5, 83, 91);
  const x = value => 2 + value / WORLD.width * 80;
  const y = value => 2 + value / WORLD.height * 88;
  ctx.strokeStyle = '#405764';
  for (const path of region.paths) {
    ctx.beginPath();
    path.forEach((point, i) => i ? ctx.lineTo(x(point.x), y(point.y)) : ctx.moveTo(x(point.x), y(point.y)));
    ctx.stroke();
  }
  ctx.strokeStyle = '#677c8a';
  ctx.strokeRect(x(camera.x), y(camera.y), (camera.width ?? VIEW.width) / WORLD.width * 80, (camera.height ?? VIEW.height) / WORLD.height * 88);
  for (const camp of camps) rect(x(camp.x) - 2, y(camp.y) - 2, 4, 4, camp.clear ? '#678a81' : '#f99a71');
  if (!quest.expedition || ['duel', 'boss', 'extraction'].includes(quest.expedition.goal)) {
    const exit = quest.expedition?.goal === 'extraction' && quest.phase === 'return';
    rect(x(region.boss.x) - 3, y(region.boss.y) - 3, 6, 6, exit || bossReady ? '#f5cc7e' : '#708090');
  }
  for (const device of field.devices) {
    if (device.kind !== 'rack') rect(x(device.x) - 2, y(device.y) - 2, 4, 4, '#a5e6f5');
  }
  if (field.courier && !field.courier.used) rect(x(field.courier.x) - 2, y(field.courier.y) - 2, 4, 4, '#85efad');
  const trail = field.discovery;
  if (trail?.progress) {
    const revealed = trail.progress === 3 ? [trail.steps.at(-1), trail.exit] : [trail.steps[trail.progress]];
    if (revealed.length === 2) {
      ctx.save();
      ctx.strokeStyle = trail.accent + 'a0';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(x(revealed[0].x), y(revealed[0].y));
      ctx.lineTo(x(trail.gate.x), y(trail.gate.y));
      ctx.lineTo(x(revealed[1].x), y(revealed[1].y));
      ctx.stroke();
      ctx.restore();
    }
    for (const point of revealed) {
      ctx.save();
      ctx.translate(x(point.x), y(point.y));
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = trail.accent;
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }
  }
  if (quest.phase !== 'reported') {
    rect(x(quest.guide.x) - 2, y(quest.guide.y) - 2, 4, 4, '#f8dc8b');
    if (quest.phase === 'active') for (const point of quest.objectives) {
      if (!point.done && (quest.mode !== 'sequence' && quest.mode !== 'relay' || point === quest.objectives.find(entry => !entry.done))) rect(x(point.x) - 2, y(point.y) - 2, 4, 4, guardsAt(point) ? '#ff8d73' : '#f8dc8b');
    }
  }
  if (quest.contract && !quest.contract.linked && !quest.contract.claimed && quest.phase !== 'offer') {
    const target = quest.contract.done ? quest.guide : quest.contract;
    rect(x(target.x) - 3, y(target.y) - 3, 6, 6, '#aaead4');
  }
  if (!quest.rescue.done) rect(x(quest.rescue.x), y(quest.rescue.y), 3, 3, guardsAt(quest.rescue) ? '#ff8d73' : '#8ae7bd');
  for (const portal of portals) rect(x(portal.x) - 2, y(portal.y) - 3, 5, 6, '#cea0ff');
  rect(x(actor.x) - 2, y(actor.y) - 2, 5, 5, '#94f5ff');
  ctx.restore();
}

export function drawLandmark(ctx, point, active, guarded) {
  const p = pixels(ctx);
  const { x, y, kind } = point;
  const accent = guarded ? '#fc8e7a' : active ? '#f6cc7e' : '#79c7ab';
  const asset = {
    well: 'sluiceWheel', forge: 'furnaceMouth', press: 'sealPress', clock: 'gauges', pipes: 'pipeBank', archive: 'indexDrawers',
    fungus: 'filterBeds', lamp: 'lantern', winch: 'hoist', gate: 'gate', cells: 'holdingCage', dock: 'mooring',
  }[kind];
  if (SCENERY[asset] || SCENERY[DISTRICT_ART[asset]?.[0]]) {
    p(x - 40, y - 34, 80, 32, '#17262d');
    p(x - 36, y - 31, 72, 21, '#39464a');
    drawScenery(ctx, { x, y: y - 38, kind: asset, scale: DISTRICT_ART[asset] ? .71 : 1.24 }, accent);
    p(x - 15, y - 5, 30, 3, accent + 'ae');
    p(x - 25, y - 12, 3, 9, accent);
    p(x + 22, y - 12, 3, 9, accent);
    return;
  }
  p(x - 75, y - 28, 150, 36, '#0d17248c');
  p(x - 57, y - 31, 114, 25, '#354856');
  p(x - 52, y - 9, 104, 4, '#72878a');
  if (kind === 'well') {
    for (const [dx, dy, width, height, color] of [
      [-50,-81,100,46,'#5b6c6f'],[-45,-78,90,36,'#293a49'],
      [-36,-73,72,25,'#23585d'],[-31,-65,61,4,'#73bbc0'],
      [-7,-80,13,48,'#aa8662'],[-24,-45,48,9,'#80654f'],
    ]) p(x + dx, y + dy, width, height, color);
  } else if (kind === 'tower') {
    p(x - 36, y - 121, 72, 87, '#525562');
    for (let i = 0; i < 6; i++) {
      p(x - 37, y - 120 - i * 5, 74 - i * 7, 5, i % 2 ? '#835957' : '#5d404d');
    }
    p(x - 38, y - 123, 76, 7, '#bd8067');
    p(x - 23, y - 110, 46, 40, '#1e2937');
    p(x - 12, y - 104, 24, 18, '#d09453');
    p(x - 17, y - 88, 34, 7, '#ffbd78');
    p(x - 11, y - 63, 22, 28, '#27323c');
    p(x - 7, y - 60, 14, 6, accent);
  } else if (kind === 'gate' || kind === 'cells') {
    p(x - 48, y - 83, 96, 52, '#233340');
    for (let dx = -43; dx < 45; dx += 11) p(x + dx, y - 78, 5, 40, '#84969e');
    p(x - 50, y - 82, 100, 8, '#58727f');
    p(x - 10, y - 61, 20, 11, accent);
  } else if (kind === 'lamp') {
    p(x - 5, y - 90, 9, 61, '#646d80');
    p(x - 19, y - 94, 36, 10, '#596575');
    p(x - 13, y - 84, 25, 22, accent);
    p(x - 6, y - 78, 12, 9, '#fff0ae');
  } else if (kind === 'forge' || kind === 'press' || kind === 'clock') {
    p(x - 45, y - 86, 90, 53, '#434452');
    p(x - 38, y - 80, 76, 41, '#293949');
    if (kind === 'forge') {
      p(x - 19, y - 68, 38, 22, '#cf654d');
      p(x - 9, y - 61, 19, 10, '#ffb673');
    } else if (kind === 'clock') {
      p(x - 19, y - 76, 38, 34, '#a78d71');
      p(x - 2, y - 70, 5, 16, '#243642');
      p(x, y - 57, 13, 4, '#243642');
    } else {
      p(x - 26, y - 48, 52, 5, '#e2d4ad');
      p(x - 4, y - 79, 8, 33, accent);
      p(x - 20, y - 57, 40, 6, '#809aaa');
    }
  } else if (kind === 'pipes' || kind === 'fungus') {
    for (const dx of [-34, -6, 22]) {
      p(x + dx, y - 80, 12, 43, '#637e6b');
      p(x + dx - 4, y - 82, 20, 14, accent);
      p(x + dx - 2, y - 61, 16, 5, '#8da785');
    }
  } else if (kind === 'archive') {
    p(x - 54, y - 88, 108, 55, '#3c3545');
    p(x - 56, y - 91, 112, 9, '#9a7064');
    for (const dx of [-48, -14, 20]) {
      p(x + dx, y - 77, 27, 21, '#211d29');
      for (let i = 0; i < 5; i++) p(x + dx + i * 5 + 1, y - 75 + i % 3, 4, 17 - i % 3, ['#bc8069','#8e96c7','#caa275'][i % 3]);
      p(x + dx - 2, y - 57, 30, 3, '#b2826b');
    }
    p(x - 18, y - 47, 36, 7, accent);
  } else if (kind === 'dock') {
    p(x - 69, y - 76, 138, 38, '#23515c');
    for (let i = 0; i < 6; i++) p(x - 65 + i * 22, y - 70 + i % 2 * 10, 13, 2, '#6baab0');
    for (let i = 0; i < 8; i++) p(x - 32 + 8 * i, y - 70, 7, 42, i % 2 ? '#8f6e50' : '#a6875b');
    for (const dx of [-37, 32]) {
      p(x + dx, y - 72, 5, 43, '#594233');
      p(x + dx - 3, y - 83, 10, 12, accent);
    }
  } else {
    p(x - 57, y - 84, 114, 51, '#444951');
    p(x - 61, y - 86, 122, 7, '#80959a');
    for (const dx of [-34, 25]) {
      p(x + dx - 10, y - 74, 24, 31, '#1f2b34');
      p(x + dx - 7, y - 67, 18, 13, '#b38353');
      p(x + dx, y - 65, 5, 15, '#373032');
    }
    p(x - 13, y - 66, 25, 8, accent);
  }
  p(x - 17, y - 18, 34, 4, accent);
}

export function drawPortal(ctx, portal, tick) {
  const p = pixels(ctx);
  const { x, y } = portal;
  if (SCENERY.portal) {
    drawScenery(ctx, { x, y, kind: 'portal' }, '#c8a0ef');
    for (let i = 0; i < 8; i++) {
      const stream = (tick + i * 13) % 94;
      const offset = (i * 7 + Math.floor(stream / 12)) % 22;
      p(x - 11 + offset, y - 8 - stream * .46, 1 + (i % 2), 3, i % 3 ? '#d1adf885' : '#e7d0ffce');
    }
    p(x - 11, y + 2, 22, 2, '#c8a0ef');
    return;
  }
  p(x - 30, y + 5, 60, 8, '#161827');
  p(x - 25, y - 49, 8, 55, '#526173');
  p(x + 17, y - 49, 8, 55, '#526173');
  p(x - 22, y - 55, 44, 8, '#9f91bd');
  p(x - 17, y - 60, 34, 6, '#d5bae8');
  p(x - 17, y - 47, 34, 51, '#523875');
  for (let i = 0; i < 5; i++) {
    const shift = (tick * 2 + i * 11) % 48;
    p(x - 13 + (i * 13) % 23, y - 44 + shift, 5, 3, '#e0bdff');
  }
  p(x - 23, y + 5, 46, 4, '#c8a0ef');
}

export function drawExpedition(ctx, camera, devices, water, tick, ready) {
  const rect = pixels(ctx);
  for (const zone of water) {
    if (!inView(zone, camera)) continue;
    ctx.save();
    if (zone.dry) ctx.setLineDash([8, 6]);
    ctx.fillStyle = '#2e799158';
    ctx.strokeStyle = '#80d9e19e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
    if (!zone.dry) ctx.fill();
    ctx.stroke();
    ctx.clip();
    for (let i = 0; !zone.dry && i < 8; i++) {
      const shift = (tick / 4 + i * 27) % (zone.radius * 2);
      rect(zone.x - zone.radius + shift, zone.y + (i / 4 - .875) * zone.radius, 18, 2, '#abeaf57d');
    }
    ctx.restore();
  }
  for (const device of devices) {
    if (!inView(device, camera)) continue;
    const { x, y, kind, used } = device;
    if (kind === 'rack') {
      const { x: left, y: top, width, height } = device.barrier;
      rect(left - 3, top - 4, width + 6, height + 8, '#192728');
      for (let row = 0; row < height; row += 32) {
        rect(left, top + row, width, 30, '#706755');
        rect(left + 3, top + row + 3, width - 6, 21, '#89785c');
        rect(left + 3, top + row + 11, width - 6, 3, '#5b5345');
        rect(left + 4, top + row + 3, 4, 20, '#97a199');
        rect(left + width - 8, top + row + 3, 4, 20, '#97a199');
      }
      continue;
    }
    if (kind === 'lift') {
      rect(x - 32, y - 14, 64, 23, '#203939');
      rect(x - 29, y - 53, 7, 55, '#a3b4ac');
      rect(x + 22, y - 53, 7, 55, '#a3b4ac');
      rect(x - 29, y - 57, 58, 6, '#a3b4ac');
      rect(x - 21, y - 34, 42, 27, '#515f50');
      for (let dx = -17; dx <= 17; dx += 8) rect(x + dx, y - 28, 3, 18, '#b1b898');
      rect(x - 6, y - 62, 12, 5, '#adf2bc');
      continue;
    }
    if (kind === 'gate') {
      rect(x - 80, y - 21, 14, 38, '#706c63');
      rect(x + 67, y - 21, 14, 38, '#706c63');
      if (used) {
        rect(x - 61, y - 6, 122, 12, '#92c7b572');
      } else {
        rect(x - 76, y - 12, 152, 24, '#45464c');
        for (let dx = -64; dx <= 64; dx += 16) rect(x + dx, y - 11, 4, 22, '#9ca39b');
      }
      continue;
    }
    rect(x - 23, y + 6, 46, 10, '#10202a9c');
    rect(x - 15, y - 35, 30, 43, '#4f6d71');
    rect(x - 12, y - 38, 24, 10, '#a4c9bc');
    const powered = !used && (kind === 'decoy' || ready);
    rect(x - 7, y - 24, 14, 26, powered ? (kind === 'decoy' ? '#f2b974' : '#9cf4f0') : '#46606a');
    if (kind === 'conduit' && powered) {
      ctx.strokeStyle = '#8ce6e27c';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(x, y, 165, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

export function createTrialArena({ chapter, id, accent }) {
  const theme = THEMES[STAGES[chapter - 1].act];
  const map = document.createElement('canvas');
  map.width = 640;
  map.height = 760;
  const ctx = map.getContext('2d');
  const rect = pixels(ctx);
  drawGround(ctx, map.width, map.height, STAGES[chapter - 1].act, 75 + chapter);
  rect(35, 70, 570, 622, theme.floor + '55');
  if (id === 'thread') {
    rect(259, 119, 122, 484, accent + '15');
    for (const x of [260, 378]) rect(x, 119, 2, 484, accent + '6e');
    for (let y = 144; y <= 598; y += 24) rect(319, y, 2, 8, accent + '60');
  } else {
    ctx.strokeStyle = accent + '75';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(320, id === 'bronze' ? 308 : 405, id === 'bronze' ? 128 : 131, 0, Math.PI * 2);
    ctx.stroke();
    for (const x of [160, 476]) for (const y of [238, 536]) rect(x, y, 4, 4, accent + '99');
  }
  const bounds = [
    { x: 18, y: 68, width: 16, height: 628 },
    { x: 606, y: 68, width: 16, height: 628 },
    { x: 18, y: 68, width: 604, height: 16 },
    { x: 18, y: 681, width: 604, height: 16 },
  ];
  for (const field of bounds) {
    rect(field.x, field.y, field.width, field.height, '#506463');
    rect(field.x, field.y, field.width, 4, accent + '99');
    field.landmark = true;
  }
  for (const x of [58, 582]) for (const y of [129, 294, 459, 624]) {
    drawScenery(ctx, { x, y, kind: theme.prop }, accent);
  }
  return { map, props: bounds, fauna: [], camps: [], region: { start: { x: 320, y: 537 } } };
}
