import { openingSites, FIRST_SKILL_STAGE, CELLS_STAGE } from './early-expedition.js';
import { STAGES } from './stages.js';
import { STAGE_LAYOUTS } from './stage-layouts.js';

export const WORLD = { width: 2560, height: 2720, edge: 28 };

const columns = [380, 820, 1800, 2210];
const rows = [384, 842, 1328, 1830, 2320];
const squares = columns.flatMap((_, col) => rows.map((_, row) => String.fromCharCode(65 + col) + (row + 1)));
export const bankX = y => Math.round(1110 + Math.sin(y / 290) * 143);

function makePoint(code, seed) {
  return {
    x: columns[code.charCodeAt(0) - 65] + (seed % 123 - 61),
    y: rows[Number(code[1]) - 1] + ((seed * 7) % 137 - 68),
  };
}

function connect(from, to, river, bias) {
  const oppositeBanks = (from.x < 1280) !== (to.x < 1280);
  if (river && oppositeBanks) {
    const at = river.reduce((best, y) => Math.abs(y + 37 - (from.y + to.y) / 2) < Math.abs(best + 37 - (from.y + to.y) / 2) ? y : best) + 37;
    const east = from.x > to.x;
    return [from, { x: east ? 1690 : 890, y: at }, { x: east ? 890 : 1690, y: at }, to];
  }
  if (!bias) return [from, to];
  return [from, bias === 1 ? { x: from.x, y: to.y } : { x: to.x, y: from.y }, to];
}

export function regionFor(index) {
  const stage = STAGES[index];
  const layout = STAGE_LAYOUTS[index];
  const { terrain, slots, mode } = layout;
  const bridges = terrain === 'banks'
    ? [[610, 1150, 1880, 2300], [768, 1540, 2170], [535, 1320, 2015], [920, 1780, 2275]][stage.leg % 4]
    : null;
  const pointAt = (code, i) => makePoint(code, index * 79 + i * 43);
  const [start, originalBoss, left, right, originalRescue] = slots.map(pointAt);
  const dx = start.x < 1280 ? 91 : -91;
  const guide = { x: start.x + dx, y: start.y - 68 };
  const opening = openingSites(index + 1, guide);
  const boss = opening?.boss ?? originalBoss;
  const rescue = opening?.rescue ?? originalRescue;
  const objectives = opening?.objectives ?? (mode === 'simple' || mode === 'hunt' ? [left] : [left, right]);
  const remaining = squares.filter(code => !slots.includes(code));
  const contract = stage.contract ? pointAt(remaining.splice((index * 3 + 2) % remaining.length, 1)[0], 5) : null;
  if (index + 1 === FIRST_SKILL_STAGE && contract) Object.assign(contract, objectives[0]);
  const count = stage.leg === 0 ? 2 : stage.pattern === 'finale' ? 5 : stage.difficulty < .5 ? 3 : 4;
  const camps = Array.from({ length: count }, (_, i) => {
    const head = (index * 5 + i * 4) % remaining.length;
    return pointAt(remaining.splice(head, 1)[0], 6 + i);
  });
  if (opening) {
    const closest = camps.reduce((best, camp, i) => Math.hypot(camp.x - guide.x, camp.y - guide.y) <
      Math.hypot(camps[best].x - guide.x, camps[best].y - guide.y) ? i : best, 0);
    camps[closest] = opening.nearbyCamp;
  }
  const cells = index + 1 === CELLS_STAGE;
  const storyRoute = [start, guide, ...(cells ? [rescue] : objectives), boss];
  const paths = [];
  for (let i = 1; i < storyRoute.length; i++) {
    paths.push(connect(storyRoute[i - 1], storyRoute[i], bridges, (index + i) % 3));
  }
  if (cells) {
    paths.splice(1, 1, ...objectives.flatMap(point => [connect(guide, point, bridges, 1), connect(point, rescue, bridges, 2)]));
  }
  const mainPaths = paths.length;
  for (const [i, camp] of camps.entries()) {
    paths.push(connect(camp, storyRoute[1 + i % (storyRoute.length - 1)], bridges, (index + i) % 3));
  }
  paths.push(connect(rescue, boss, bridges, index % 3));
  if (contract && index + 1 !== FIRST_SKILL_STAGE) paths.push(connect(guide, contract, bridges, index % 3));
  return {
    start, boss, guide, rescue, objectives, contract, camps, paths, mainPaths, terrain, bridges, act: stage.act,
    onward: { x: boss.x + (boss.x < 1280 ? -85 : 85), y: boss.y - 38 },
    backward: { x: start.x - dx, y: start.y + 43 },
  };
}
