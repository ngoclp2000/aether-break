import { SCENERY } from './art-library.js';
import { drawGround, pavingPattern } from './world-materials.js';
import { segmentDistance } from './combat.js';
import { STAGES } from './stages.js';
import { WORLD, RIVER, regionFor, bankX, onRiver, routeSegments } from './regions.js';
import { DISTRICT_ART, districtFor } from './district-design.js';
import { paintNeighborhoods, planNeighborhoods } from './district-neighborhoods.js';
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

function riverWalls(bridges) {
  const limits = [RIVER.top, ...bridges.flatMap(y => [y, y + RIVER.bridgeWidth]), RIVER.bottom];
  const walls = [];
  for (let i = 0; i < limits.length; i += 2) {
    for (let y = limits[i]; y < limits[i + 1]; y += 12) {
      const height = Math.min(12, limits[i + 1] - y);
      const from = bankX(y), to = bankX(y + height);
      walls.push({ x: Math.min(from, to) + 8, y, width: RIVER.width - 16 + Math.abs(from - to), height, landmark: true });
    }
  }
  return walls;
}

function paintRiver(rect, bridges) {
  for (let y = RIVER.top; y < RIVER.bottom; y += 12) {
    const h = Math.min(12, RIVER.bottom - y);
    const bank = bankX(y);
    rect(bank - 5, y, RIVER.width + 10, h, '#253845');
    rect(bank, y, RIVER.width, h, '#346672');
    rect(bank + 28, y, RIVER.width - 56, h, '#2e5a66');
    rect(bank + 94, y, RIVER.width - 188, h, '#29515e');
    rect(bank, y, 10, h, '#698c83');
    rect(bank + RIVER.width - 10, y, 10, h, '#698c83');
    if (y % 24 === 0) {
      rect(bank + 14, y + 3, 28 + y % 25, 2, '#77aaa281');
      rect(bank + 342 - y % 19, y + 8, 24 + y % 19, 2, '#77aaa281');
      rect(bank + 56 + y * 13 % 213, y + 4 + y % 6, 27 + y % 42, 2, '#81b5af51');
    }
  }
  for (const y of bridges) {
    const height = RIVER.bridgeWidth;
    const bank = bankX(y + height / 2);
    const left = bank - 53;
    const width = RIVER.width + 106;
    rect(left - 9, y - 4, width + 18, height + 8, '#28353b');
    rect(left, y, width, height, '#745b47');
    for (let x = left + 5; x < left + width - 5; x += 14) {
      rect(x, y + 4, 3, height - 8, '#493d38');
      rect(x + 4, y + 8, 1, height - 21, '#ad88614a');
      rect(x + 7, y + 9, 2, 3, '#3b3935');
      rect(x + 7, y + height - 12, 2, 3, '#3b3935');
    }
    for (const edge of [y, y + height - 4]) rect(left, edge, width, 4, '#d0a873');
    for (const end of [left, left + width - 9]) {
      rect(end, y - 5, 9, height + 10, '#768883');
      rect(end + 2, y + 1, 2, height - 2, '#b1aaa0');
    }
  }
}

function paintDockLandings(rect, landmarks, bridges) {
  for (const { x, y, kind } of landmarks) {
    if (kind !== 'dock' || bridges.some(top => Math.abs(y - top - RIVER.bridgeWidth / 2) < 73)) continue;
    const bank = bankX(y);
    const east = x > bank;
    const shore = east ? bank + RIVER.width + 22 : bank - 22;
    const yard = x + (east ? -119 : 119);
    const left = Math.min(yard, shore), width = Math.abs(shore - yard);
    rect(left - 2, y - 24, width + 4, 48, '#283838');
    rect(left, y - 20, width, 40, '#78654e');
    for (let dx = 7; dx < width; dx += 12) {
      rect(left + dx, y - 17, 1, 34, '#50443b');
      rect(left + dx + 2, y - 12, 1, 22, '#b89a6b75');
    }
    for (const dy of [-20, 16]) {
      rect(left, y + dy, width, 3, '#af8a65');
      rect(shore - 3, y + dy - 4, 6, 10, '#3e3b3a');
    }
  }
}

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

export function createArena(chapter, landmarks = [], discovery = null, water = []) {
  const region = regionFor(chapter);
  const theme = THEMES[region.act];
  const { camps, start, boss, paths, onward, backward, guide, bridges } = region;
  const map = document.createElement('canvas');
  map.width = WORLD.width;
  map.height = WORLD.height;
  const ctx = map.getContext('2d');
  const rect = pixels(ctx);
  const random = randomFor(420 + chapter * 11);
  const mainPaths = paths.slice(0, region.mainPaths);
  const mainSegments = routeSegments(mainPaths);
  const roadSegments = routeSegments(paths);
  const occupied = [start, guide, ...region.objectives, region.rescue, ...camps, boss, onward, backward, ...landmarks];
  const approach = discovery ? [guide, ...discovery.steps] : [];
  const service = discovery ? [discovery.steps.at(-1), discovery.gate, discovery.exit] : [];
  const trailSegments = routeSegments([approach, service]);
  const roomAnchors = [...occupied, ...service, ...water];
  const scene = districtFor(chapter, region, roomAnchors, mainSegments, [...roadSegments, ...trailSegments]);
  const allSegments = [...roadSegments, ...trailSegments, ...routeSegments([scene?.lane ?? []])];
  const nearSegments = (point, margin, segments) => segments.some(([from, to]) => segmentDistance(point, from, to) < margin);
  const protectLane = (point, margin) => nearSegments(point, margin, allSegments);
  const wallPalette = scene?.palette ?? [theme.path, '#526367', '#182931', theme.accent];
  const walls = [];
  const missionSites = [...region.objectives, region.contract].filter(Boolean);
  for (const shell of scene?.walls ?? []) {
    for (const section of wallSections(...shell, protectLane)) {
      const [x, y, width, height] = section;
      if (roomAnchors.some(point => point.x > x - 45 && point.x < x + width + 45 &&
          point.y > y - 45 && point.y < y + height + 45)) continue;
      walls.push({ x, y, width, height, landmark: true });
    }
  }
  if (discovery) {
    for (const wall of discovery.gate.walls) {
      for (const [x, y, width, height] of wallSections(wall.x, wall.y, wall.width, wall.height,
        (point, margin) => nearSegments(point, margin, roadSegments))) {
        walls.push({ x, y, width, height, landmark: true });
      }
    }
  }
  for (const point of landmarks) {
    if (!point.kind || !missionSites.some(anchor => anchor.x === point.x && anchor.y === point.y)) continue;
    walls.push({ x: point.x, y: point.y - 42, radius: 26, landmark: true });
  }
  const barriers = landmarks.flatMap(point => point.barrier ? [point.barrier] : []);
  const river = bridges ? riverWalls(bridges) : [];
  const collision = [...walls, ...barriers, ...river];
  if (discovery && discovery.progress < discovery.steps.length) collision.push(discovery.gate.panel);
  const props = (scene?.structures ?? []).filter(prop => canStand(prop.x, prop.y, collision, prop.radius) &&
    !protectLane(prop, prop.radius + 31));
  const reserved = [...occupied, ...service, ...(scene ? [scene, scene.note] : [])];
  function place(x, y, kind, options = {}) {
    const point = { x, y };
    const radius = { lantern: 12, ironBarricade: 24, cargoCart: 23, tree: 18, willow: 19 }[kind] ?? 18;
    if (x < 70 || x > WORLD.width - 70 || y < 115 || y > WORLD.height - 65 ||
        (bridges && onRiver(point, 41)) || !canStand(x, y, collision, radius + 7) ||
        protectLane(point, radius + 39) ||
        water.some(pool => Math.hypot(pool.x - x, pool.y - y) < pool.radius + radius + 14) ||
        reserved.some(anchor => Math.hypot(anchor.x - x, anchor.y - y) < (anchor === boss ? 114 : camps.includes(anchor) ? 91 : 76)) ||
        props.some(prop => Math.hypot(prop.x - x, prop.y - y) < 58)) return false;
    props.push({ x, y, kind, radius, district: true, ...options });
    return true;
  }
  const wallSpans = [];
  function addWall(x, y, width, height) {
    for (const [left, top, w, h] of wallSections(x, y, width, height, protectLane)) {
      if (reserved.some(point => point.x > left - 64 && point.x < left + w + 64 &&
          point.y > top - 64 && point.y < top + h + 64) ||
          props.some(point => point.x > left - point.radius && point.x < left + w + point.radius &&
          point.y > top - point.radius && point.y < top + h + point.radius)) continue;
      const wall = { x: left, y: top, width: w, height: h, landmark: true };
      collision.push(wall);
      wallSpans.push(wall);
    }
  }
  const neighborhood = planNeighborhoods(region, landmarks, reserved, place, addWall);

  drawGround(ctx, WORLD.width, WORLD.height, region.act, chapter * 127 + 40);
  paintNeighborhoods(ctx, neighborhood);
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
  ctx.strokeStyle = '#17262d98';
  ctx.lineWidth = 34;
  ctx.stroke();
  ctx.strokeStyle = theme.path + 'bc';
  ctx.lineWidth = 28;
  ctx.stroke();
  traceRoads(mainPaths);
  ctx.strokeStyle = '#17252cd5';
  ctx.lineWidth = roadWidth + 12;
  ctx.stroke();
  ctx.strokeStyle = neighborhood.palette[1] + 'a5';
  ctx.lineWidth = roadWidth + 4;
  ctx.stroke();
  ctx.strokeStyle = paving;
  ctx.lineWidth = roadWidth;
  ctx.stroke();
  ctx.strokeStyle = neighborhood.palette[1] + '31';
  ctx.stroke();
  paintStreetDetails(ctx, region, scene);
  if (bridges) {
    paintRiver(rect, bridges);
    paintDockLandings(rect, landmarks, bridges);
  }

  paintStreetStation(ctx, guide, scene);
  paintRoom(ctx, scene);
  paintSealWorks(ctx, region, discovery, scene);
  if (discovery) paintServiceRoute(ctx, discovery, wallPalette);
  for (const { x, y, width, height } of [...walls, ...wallSpans]) {
    if (width) paintRoomWall(ctx, [x, y, width, height], wallPalette);
  }
  for (const camp of [...camps, boss]) paintEncounterGround(ctx, camp, scene, camp === boss);
  for (const x of [12, WORLD.width - 24]) rect(x, 12, 12, WORLD.height - 24, '#88949753');
  for (const y of [12, WORLD.height - 24]) rect(12, y, WORLD.width - 24, 12, '#88949753');

  const habitats = [guide, ...props.filter(prop => ['lantern', 'fungus', 'willow', 'tree', 'reedBank', 'cistern', 'filterBeds', 'planter'].includes(prop.kind))];
  const fauna = habitats.flatMap((habitat, i) => Array.from({ length: i ? 1 : 3 }, () => {
    const x = habitat.x + Math.round(40 * (random() - .5));
    const y = habitat.y + 29 + Math.round(45 * (random() - .5));
    return { x, y, homeX: x, homeY: y, phase: random() * Math.PI * 2,
      kind: !i || habitat.kind === 'lantern' ? 'moth' : theme.animal };
  }));
  return { map, props: [...props, ...collision], fauna, camps, region, scene, decals: neighborhood.decals, accent: theme.accent };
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
  if (region.bridges) {
    ctx.strokeStyle = '#234753';
    ctx.lineWidth = RIVER.width / WORLD.width * 80;
    ctx.beginPath();
    for (let yy = RIVER.top; yy <= RIVER.bottom; yy += 42) {
      const xx = x(bankX(yy) + RIVER.width / 2);
      if (yy === RIVER.top) ctx.moveTo(xx, y(yy));
      else ctx.lineTo(xx, y(yy));
    }
    ctx.stroke();
    for (const bridge of region.bridges) {
      const span = bankX(bridge + RIVER.bridgeWidth / 2);
      rect(x(span - 36), y(bridge) + .5, (RIVER.width + 72) * 80 / WORLD.width, 1, '#806d58');
    }
  }
  ctx.lineCap = 'round';
  const orderedPaths = [...region.paths.slice(region.mainPaths), ...region.paths.slice(0, region.mainPaths)];
  const branchCount = region.paths.length - region.mainPaths;
  for (const [index, path] of orderedPaths.entries()) {
    ctx.strokeStyle = index < branchCount ? '#405864' : '#91aeb2';
    ctx.lineWidth = index < branchCount ? 1 : 1.4;
    ctx.beginPath();
    path.forEach((point, i) => i ? ctx.lineTo(x(point.x), y(point.y)) : ctx.moveTo(x(point.x), y(point.y)));
    ctx.stroke();
  }
  ctx.strokeStyle = '#677c8a';
  ctx.lineWidth = 1;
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
