import { STAGES } from './stages.js';

const point = ([x, y]) => ({ x, y });

export const WORLD = { width: 2560, height: 2720, edge: 28 };

// Coordinates are hand placed so encounters, objectives, and routes follow the geography.
const regions = [
  {
    start: [1280, 2420], guide: [1390, 2360], boss: [1240, 360],
    objectives: [[455, 2025], [2135, 1920]], rescue: [1770, 620],
    camps: [[1120,2100],[680,1680],[1830,1620],[430,1000],[1900,920],[1180,740]],
    paths: [[[1280,2420],[1100,2100],[680,1680],[430,1000],[1240,360]], [[455,2025],[680,1680],[1180,1480],[1830,1620],[2135,1920]], [[1180,1480],[1180,740],[1240,360]], [[1830,1620],[1900,920],[1770,620],[1240,360]]],
    terrain: 'reservoir',
  },
  {
    start: [320, 2290], guide: [395, 2220], boss: [2175, 495],
    objectives: [[690, 1380], [1920, 1910]], rescue: [940, 535],
    camps: [[430,1970],[1140,2160],[1740,2080],[840,1190],[1460,1120],[1820,715]],
    paths: [[[320,2290],[430,1970],[1140,1970],[1140,2160],[1740,2080],[1920,1910],[2050,1120],[2175,495]], [[430,1970],[430,1380],[690,1380],[840,1190],[1460,1190],[1460,1120],[2050,1120]], [[840,1190],[840,535],[940,535],[1820,535],[1820,715],[2175,495]]],
    terrain: 'stacks',
  },
  {
    start: [2100, 2280], guide: [2010, 2220], boss: [475, 510],
    objectives: [[1460, 2220], [2050, 790]], rescue: [760, 650],
    camps: [[1850,2070],[1240,2140],[780,1750],[1400,1510],[2020,1130],[1110,865]],
    paths: [[[2100,2280],[1850,2070],[1460,2220],[1240,2140],[780,1750],[580,1510],[475,510]], [[780,1750],[1400,1510],[2020,1130],[2050,790]], [[2020,1130],[1700,890],[1110,865],[760,650],[475,510]]],
    terrain: 'canal',
  },
  {
    start: [450, 1830], guide: [530, 1900], boss: [1800, 450],
    objectives: [[525, 755], [2050, 2050]], rescue: [1230, 470],
    camps: [[710,1620],[960,2210],[1750,2120],[2050,1370],[1150,1090],[710,895],[1720,750]],
    paths: [[[450,1830],[710,1620],[1150,1090],[1720,750],[1800,450]], [[710,1620],[960,2210],[1750,2120],[2050,2050],[2050,1370],[1720,750]], [[525,755],[710,895],[1150,1090],[1230,470],[1800,450]]],
    terrain: 'squares',
  },
  {
    start: [1770, 2380], guide: [1745, 2275], boss: [1810, 450],
    objectives: [[490, 1640], [2190, 930]], rescue: [615, 500],
    camps: [[1120,2150],[630,1480],[790,910],[2000,1850],[2150,1170],[1630,810],[1090,590]],
    paths: [[[1770,2380],[1120,2150],[630,1480],[490,1640]], [[630,1480],[790,910],[615,500],[1090,590],[1810,450]], [[1770,2380],[2000,1850],[2150,1170],[2190,930],[1630,810],[1810,450]], [[790,910],[1220,1040],[1630,810]]],
    terrain: 'banks',
  },
  {
    start: [1950, 2300], guide: [1870, 2205], boss: [1195, 455],
    objectives: [[405, 2110], [2210, 1360]], rescue: [495, 620],
    camps: [[1640,2080],[1100,2170],[570,1860],[610,1240],[1820,1420],[2130,990],[1120,790]],
    paths: [[[1950,2300],[1640,2080],[1100,2170],[405,2110],[570,1860],[610,1240],[495,620],[1195,455]], [[1640,2080],[1820,1420],[2210,1360],[2130,990],[1590,795],[1195,455]], [[610,1240],[1120,790],[1590,795]]],
    terrain: 'machinery',
  },
];

function routePoint([x, y], leg, river) {
  if (river || !leg) return { x, y };
  if ([1, 2, 5, 6].includes(leg)) x = WORLD.width - x;
  if ([2, 3, 6, 7].includes(leg)) y = WORLD.height - y;
  const shiftX = (leg % 3 - 1) * 44;
  const shiftY = (leg % 4 - 1) * 46;
  return { x: x + shiftX, y: y + shiftY };
}

export function regionFor(index) {
  const { act, leg, pattern, difficulty } = STAGES[index];
  const region = regions[act];
  const river = region.terrain === 'banks';
  const convert = coordinate => routePoint(coordinate, leg, river);
  const sites = region.camps.map(convert);
  const objectives = region.objectives.map(convert);
  let start = convert(region.start), boss = convert(region.boss);
  const guide = convert(region.guide), rescue = convert(region.rescue);
  const count = leg === 0 ? 3 : pattern === 'finale' ? 5 : difficulty < .48 ? 3 : 4;
  const campOffset = leg % sites.length;
  const camps = Array.from({ length: count }, (_, i) => sites[(campOffset + i) % sites.length]);
  const paths = region.paths.map(path => path.map(convert));
  if (river && leg) {
    start = { ...start, x: start.x + leg * 32, y: start.y + (leg % 2 ? 34 : -20) };
    boss = { ...boss, x: 1745 + leg * 62, y: boss.y - leg * 26 };
    if (leg % 2) objectives.reverse();
    paths.push([start, guide, camps[0]], [camps.at(-1), boss]);
  }
  const contract = river ? { x: 2150, y: 2295 - leg * 105 } : convert([1010 + (act % 3) * 325, 1740]);
  if (STAGES[index].contract) paths.push([start, contract]);
  return {
    ...region, start, boss, guide, rescue, objectives, contract, camps, paths,
    onward: { x: boss.x + 94, y: boss.y - 38 },
    backward: { x: start.x - 77, y: start.y + 43 },
    act,
  };
}
