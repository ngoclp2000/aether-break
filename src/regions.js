import { openingSites, FIRST_SKILL_STAGE, CELLS_STAGE } from './early-expedition.js';
import { STAGES } from './stages.js';
import { STAGE_LAYOUTS } from './stage-layouts.js';

export const WORLD = { width: 2560, height: 2720, edge: 28 };
export const RIVER = { top: 0, bottom: WORLD.height, width: 390, bridgeWidth: 74 };
export const bankX = y => Math.round(1110 + Math.sin(y / 290) * 143);

const columns = [380, 820, 1800, 2210];
const rows = [384, 842, 1328, 1830, 2320];
const squares = columns.flatMap((_, col) => rows.map((_, row) => String.fromCharCode(65 + col) + (row + 1)));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const east = point => point.x >= 1280;

export function onRiver({ x, y }, margin = 0) {
  return y > RIVER.top - margin && y < RIVER.bottom + margin &&
    x > bankX(y) - margin && x < bankX(y) + RIVER.width + margin;
}

function makePoint(code, seed) {
  return {
    x: columns[code.charCodeAt(0) - 65] + (seed % 123 - 61),
    y: rows[Number(code[1]) - 1] + ((seed * 7) % 137 - 68),
  };
}

export function routeSegments(paths) {
  return paths.flatMap(path => path.slice(1).map((to, i) => [path[i], to]));
}

export function nearestJunction(point, segments) {
  let nearest;
  for (const [from, to] of segments) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const t = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / (dx * dx + dy * dy || 1)));
    const x = from.x + t * dx, y = from.y + t * dy;
    const gap = Math.hypot(point.x - x, point.y - y);
    if (!nearest || gap < nearest.gap) nearest = { x, y, gap };
  }
  return nearest;
}

function onBank(point, isEast, margin) {
  const bank = bankX(point.y);
  return isEast ? Math.max(point.x, bank + RIVER.width + margin) : Math.min(point.x, bank - margin);
}

function bankRoad(from, to, isEast) {
  const steps = Math.ceil(Math.abs(to.y - from.y) / 80);
  const road = [from];
  for (let i = 1; i < steps; i++) {
    const x = from.x + (to.x - from.x) * i / steps;
    const y = from.y + (to.y - from.y) * i / steps;
    road.push({ x: onBank({ x, y }, isEast, 58), y });
  }
  road.push(to);
  return road.filter((point, i) => !i || i === road.length - 1 ||
    Math.abs((point.x - road[i - 1].x) * (road[i + 1].y - point.y) -
      (point.y - road[i - 1].y) * (road[i + 1].x - point.x)) > 1);
}

function roadBetween(from, to, bridges, elbows = false) {
  if (bridges) {
    if (east(from) === east(to)) return bankRoad(from, to, east(from));
    const cost = y => Math.max(from.y - y, to.y - y, y - from.y, y - to.y) +
      .32 * Math.abs(y - (from.y + to.y) / 2);
    const y = bridges.map(top => top + RIVER.bridgeWidth / 2).reduce((a, b) => cost(a) <= cost(b) ? a : b);
    const shore = side => ({ x: bankX(y) + (side ? RIVER.width + 65 : -65), y });
    return [...bankRoad(from, shore(east(from)), east(from)), ...bankRoad(shore(east(to)), to, east(to))];
  }
  const dx = to.x - from.x, dy = to.y - from.y;
  if (!elbows || Math.min(Math.abs(dx), Math.abs(dy)) < 145) return [from, to];
  const bevel = Math.min(96, Math.abs(dx) / 3, Math.abs(dy) / 3);
  if (Math.abs(dx) > Math.abs(dy)) return [from,
    { x: to.x - Math.sign(dx) * bevel, y: from.y },
    { x: to.x, y: from.y + Math.sign(dy) * bevel }, to];
  return [from, { x: from.x, y: to.y - Math.sign(dy) * bevel },
    { x: from.x + Math.sign(dx) * bevel, y: to.y }, to];
}

function placeCamps(count, candidates, opening, segments, anchors) {
  const camps = opening ? [opening.nearbyCamp] : [];
  const options = candidates.map(point => ({ point, junction: nearestJunction(point, segments) }));
  // Guard courts branch off the main itinerary, beyond the NPC and mission guards' space.
  while (camps.length < count) {
    const optionsWithScore = options.flatMap(({ point, junction }) => {
      const separation = Math.min(...[...anchors, ...camps].map(anchor => distance(point, anchor)));
      if (separation < 260 || junction.gap < 145) return [];
      const score = Math.min(690, separation) * .43 - Math.abs(junction.gap - 285) * .8;
      return [{ point, score }];
    });
    const best = optionsWithScore.reduce((a, b) => !a || b.score > a.score ? b : a, null);
    // The fixed district grid also provides a fallback on unusually long, straight routes.
    const next = best?.point ?? options.find(({ point }) => !camps.includes(point)).point;
    camps.push(next);
  }
  return camps;
}

export function regionFor(index) {
  const stage = STAGES[index];
  const { terrain, slots, mode, landmarks } = STAGE_LAYOUTS[index];
  const bridges = terrain === 'banks'
    ? [[610, 1150, 1880, 2300], [768, 1540, 2170], [535, 1320, 2015], [920, 1780, 2275]][stage.leg % 4]
    : null;
  const pointAt = (code, i) => makePoint(code, index * 79 + i * 43);
  const [start, originalBoss, left, right, originalRescue] = slots.map(pointAt);
  const dx = east(start) ? -91 : 91;
  const guide = { x: start.x + dx, y: start.y - 68 };
  const opening = openingSites(index + 1, guide);
  const boss = opening?.boss ?? originalBoss;
  const rescue = opening?.rescue ?? originalRescue;
  const rawObjectives = opening?.objectives ?? (mode === 'simple' || mode === 'hunt' ? [left] : [left, right]);
  const objectives = rawObjectives.map((point, i) => {
    if (!bridges || landmarks[i] !== 'dock') return point;
    return { ...point, x: bankX(point.y) + (east(point) ? RIVER.width + 181 : -181) };
  });
  const onward = { x: boss.x + (east(boss) ? 85 : -85), y: boss.y - 38 };
  const backward = { x: start.x - dx, y: start.y + 43 };
  const cells = index + 1 === CELLS_STAGE;
  const connect = (from, to) => roadBetween(from, to, bridges, !opening && !['garden', 'roofs'].includes(terrain));
  const itinerary = [start, guide, ...(cells ? [] : objectives), boss, onward];
  const paths = itinerary.slice(1).map((point, i) => connect(itinerary[i], point));
  if (cells) paths.splice(1, 1, ...objectives.flatMap(point => [connect(guide, point), connect(point, rescue)]), connect(rescue, boss));
  const mainPaths = paths.length;
  const spine = routeSegments(paths);
  const drySpine = bridges ? spine.filter(([from, to]) => east(from) === east(to)) : spine;
  const junctionFor = (point, segments) => nearestJunction(point,
    bridges ? segments.filter(([from]) => east(from) === east(point)) : segments) ?? nearestJunction(point, segments);
  const connectBranch = (point, segments) => {
    const { x, y } = junctionFor(point, segments);
    paths.push(roadBetween({ x, y }, point, bridges));
  };
  const remaining = squares.filter(code => !slots.includes(code)).map((code, i) => pointAt(code, i + 5));
  const contractSites = remaining.filter(point => distance(point, guide) >= 335
    && [boss, rescue, ...objectives].every(anchor => distance(point, anchor) > 250));
  const contract = stage.contract
    ? index + 1 === FIRST_SKILL_STAGE ? objectives[0] : contractSites.reduce((best, point) =>
      distance(point, guide) < distance(best, guide) ? point : best)
    : null;
  const count = stage.leg === 0 ? 2 : stage.pattern === 'finale' ? 5 : stage.difficulty < .5 ? 3 : 4;
  const candidates = remaining.filter(point => !bridges || !onRiver(point, 155));
  for (const [from, to] of drySpine) {
    const length = distance(from, to);
    if (length < 230) continue;
    for (const t of (length > 370 ? [.32, .68] : [.5])) {
      for (const side of [-1, 1]) {
        const point = {
          x: Math.round(from.x + t * (to.x - from.x) - side * 260 * (to.y - from.y) / length),
          y: Math.round(from.y + t * (to.y - from.y) + side * 260 * (to.x - from.x) / length),
        };
        if (point.x > 175 && point.x < WORLD.width - 175 && point.y > 200 && point.y < WORLD.height - 150 &&
            (!bridges || east(point) === east(from) && !onRiver(point, 155))) candidates.push(point);
      }
    }
  }
  const camps = placeCamps(count, candidates, opening, drySpine, [guide, boss, rescue, ...objectives, ...(contract ? [contract] : [])]);
  paths.push(connect(backward, start));
  if (bridges) {
    const midpoint = RIVER.bridgeWidth / 2;
    for (const side of [-1, 1]) {
      const landings = bridges.map(top => ({
        x: bankX(top + midpoint) + (side < 0 ? -80 : RIVER.width + 80), y: top + midpoint,
      }));
      paths.push(landings.slice(1).reduce((path, point) => [
        ...path, ...bankRoad(path.at(-1), point, side > 0).slice(1),
      ], [landings[0]]));
      const junction = junctionFor(landings[0], drySpine);
      paths.push(roadBetween(junction, landings[0], bridges));
    }
  }
  if (!cells) connectBranch(rescue, drySpine);
  if (contract && index + 1 !== FIRST_SKILL_STAGE) connectBranch(contract, drySpine);
  for (const camp of camps) connectBranch(camp, drySpine);
  return { start, boss, guide, rescue, objectives, contract, camps, paths, mainPaths, terrain, bridges, act: stage.act, onward, backward };
}
