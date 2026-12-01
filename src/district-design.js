import { segmentDistance } from './combat.js';
import { DISTRICT_SCENES } from './district-scenes.js';
import { nearestJunction, onRiver, WORLD } from './regions.js';

export const DISTRICT_ART = {
  dutyDesk: ['crates', 132], sluiceWheel: ['winch', 147], pipeBank: ['pipes', 152],
  openFrame: ['gate', 149], pump: ['winch', 150], toolRack: ['shelf', 112],
  riverBoat: ['barrels', 148], hoist: ['winch', 168], gauges: ['pipes', 126],
  scaffold: ['crates', 142], furnaceMouth: ['winch', 154], cistern: ['drain', 136],
  readingDesk: ['shelf', 128], indexDrawers: ['shelf', 154], sealPress: ['winch', 136],
  roofEdge: ['rubble', 160], marketStall: ['crates', 141], evacKit: ['barrels', 125],
  mooring: ['barrels', 105], reedBank: ['willow', 125], filterBeds: ['fungus', 151],
  holdingCage: ['gate', 139], crackedBell: ['winch', 151], cityPier: ['rubble', 155],
  pipeBend: ['pipes', 121], valveArray: ['winch', 131], grateBridge: ['drain', 82],
  floodedRim: ['drain', 99], ironBarricade: ['rubble', 110], cableConduit: ['pipes', 94],
  toolBench: ['crates', 115], cargoCart: ['crates', 140], brokenWall: ['rubble', 128],
  mossFoundation: ['rubble', 100], longRails: ['pipes', 105], aetherSeep: ['crystal', 86],
  archiveAlcove: ['shelf', 132], archiveCrates: ['crates', 98], fallenRack: ['shelf', 119],
  paperSeal: ['rubble', 73], planter: ['tree', 108], rooftop: ['roofEdge', 141],
  streetBench: ['lantern', 124], rainBarrels: ['barrels', 111], jetty: ['mooring', 137],
  siltPlanks: ['reedBank', 99], ropeNet: ['barrels', 95], ragStep: ['rubble', 84],
};

const PALETTES = [
  ['#334951', '#4e6265', '#1c3038', '#74bbc0'],
  ['#453745', '#705052', '#2b2739', '#d9aa88'],
  ['#354b44', '#587367', '#213833', '#92cbb1'],
  ['#563f43', '#795957', '#392e3c', '#f4cb8c'],
  ['#57483b', '#84634f', '#28393b', '#b6cdb0'],
  ['#384b55', '#5d7479', '#243641', '#98c3d2'],
];

// Room shapes put the art on the back wall and leave a readable entrance.
const PLANS = {
  workroom: { floor: 'brick', size: [226, 158], walls: [[-113,-95,226,19],[-113,-70,16,97]], props: [[-68,-49,'toolRack',.72],[76,19,'crates',.94]] },
  chambers: { floor: 'brick', size: [237, 165], walls: [[-118,-94,236,22],[65,-91,19,102]], props: [[-74,-45,'gate',.86],[79,20,'lantern',.87]] },
  foundry: { floor: 'plate', size: [260, 174], walls: [[-129,-99,170,22],[108,-75,21,94]], props: [[-89,-39,'pipeBank',.70],[82,-32,'toolRack',.73],[105,22,'barrels',.74]] },
  court: { floor: 'flags', size: [252, 185], walls: [], props: [[-101,-37,'cityPier',.66],[99,-40,'lantern',.84],[-86,37,'rubble',.83]] },
  alley: { floor: 'brick', size: [193, 215], walls: [[-96,-118,18,183],[78,-118,18,121]], props: [[-65,-52,'lantern',.81],[60,29,'crates',1]] },
  shaft: { floor: 'rail', size: [238, 205], walls: [[-116,-112,172,23],[98,-112,20,102]], props: [[-72,-63,'scaffold',.70],[78,-23,'gauges',.66],[-87,38,'lantern',.68]] },
  archive: { floor: 'flags', size: [251, 170], walls: [[-125,-97,250,20]], props: [[-86,-42,'indexDrawers',.72],[79,-29,'readingDesk',.69],[104,26,'crates',.74]] },
  stacks: { floor: 'wood', size: [232, 192], walls: [[-116,-105,20,148],[96,-106,20,94]], props: [[-74,-53,'shelf',1.13],[74,7,'indexDrawers',.68],[-75,39,'crates',.74]] },
  channel: { floor: 'channel', size: [262, 185], walls: [[-131,-102,209,20]], props: [[-87,-29,'pipes',1.17],[82,-23,'cistern',.74],[103,27,'lantern',.76]] },
  basin: { floor: 'basin', size: [291, 186], walls: [[-144,-105,254,20]], props: [[-100,-41,'pipeBank',.67],[113,-20,'rubble',.89],[109,49,'lantern',.81],[-53,76,'drain',1.14]] },
  garden: { floor: 'garden', size: [258, 194], walls: [], props: [[-84,-62,'fungus',1.34],[88,-37,'filterBeds',.60],[109,33,'drain',.74]] },
  bridge: { floor: 'wood', size: [259, 136], walls: [], props: [[-106,-43,'scaffold',.68],[92,-39,'mooring',.85],[-102,42,'barrels',.81]] },
  roof: { floor: 'terrace', size: [251, 172], walls: [[-126,-97,190,21]], props: [[-84,-50,'roofEdge',.81],[93,-36,'lantern',.90],[105,34,'crates',.75]] },
  quay: { floor: 'quay', size: [253, 168], walls: [], props: [[-93,-39,'mooring',.81],[91,-22,'reedBank',.76],[-86,43,'barrels',.84]] },
  shelter: { floor: 'wood', size: [224, 159], walls: [[-111,-92,221,18]], props: [[-70,-37,'evacKit',.73],[73,22,'barrels',.93],[-72,34,'lantern',.7]] },
};

const near = (point, anchors, gap) => anchors.some(anchor => Math.hypot(point.x - anchor.x, point.y - anchor.y) < gap);
export function districtFor(chapter, region, anchors, streets, blockedRoutes) {
  const spec = DISTRICT_SCENES[chapter];
  if (!spec) return null;
  const { guide } = region;
  const plan = PLANS[spec.plan];
  const [main] = region.paths.slice(1);
  const toward = main?.find(point => Math.hypot(point.x - guide.x, point.y - guide.y) > 44) ?? region.objectives[0];
  const length = Math.hypot(toward.x - guide.x, toward.y - guide.y) || 1;
  const dx = (toward.x - guide.x) / length, dy = (toward.y - guide.y) / length;
  const candidates = chapter === 0 ? [{ x: 1047, y: 2228 }] : [];
  for (const [along, aside] of [[140,146],[85,174],[235,131],[130,-151],[50,-176],[-135,124],[280,-135],[320,188],[-110,-173]]) {
    candidates.push({ x: guide.x + dx * along - dy * aside * spec.side, y: guide.y + dy * along + dx * aside * spec.side });
  }
  const byGuide = ([from, to]) => Math.min(Math.hypot(from.x - guide.x, from.y - guide.y), Math.hypot(to.x - guide.x, to.y - guide.y));
  for (const [from, to] of [...streets].sort((a, b) => byGuide(a) - byGuide(b))) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 260) continue;
    for (const along of [135, .57 * length, length - 125]) {
      for (const side of [spec.side, -spec.side]) {
        candidates.push({ x: from.x + (dx * along - dy * side * 186) / length,
          y: from.y + (dy * along + dx * side * 186) / length });
      }
    }
  }
  for (const radius of [275, 380, 500, 620]) {
    for (const [dx, dy] of [[.7,-.7],[-.7,-.7],[-1,0],[1,0],[.7,.7],[-.7,.7],[0,-1],[0,1]]) {
      candidates.push({ x: guide.x + dx * radius * spec.side, y: guide.y + dy * radius });
    }
  }
  const [width, height] = plan.size;
  const safe = point => {
    const left = point.x - width / 2 - 15, right = point.x + width / 2 + 15;
    const top = point.y - height / 2 - 35, bottom = point.y + height / 2 + 20;
    if (left < 56 || right > WORLD.width - 56 || top < 80 || bottom > WORLD.height - 50) return false;
    if (anchors.some(anchor => anchor.x > left - 35 && anchor.x < right + 35 &&
        anchor.y > top - 32 && anchor.y < bottom + 32)) return false;
    for (let y = top; y <= bottom + 24; y += 24) {
      for (let x = left; x <= right + 24; x += 24) {
        const edge = { x: Math.min(x, right), y: Math.min(y, bottom) };
        if (region.bridges && onRiver(edge, 16) ||
            blockedRoutes.some(([from, to]) => segmentDistance(edge, from, to) < 31)) return false;
      }
    }
    return true;
  };
  const spot = candidates.find(safe);
  if (!spot) return null;
  const x = Math.round(spot.x), y = Math.round(spot.y);
  const note = { x, y: y + 42, title: spec.title, line: spec.line };
  const structures = [[0,-8,spec.art,1], ...plan.props].map(([adx, ay, kind, scale], index) => ({
    x: x + adx * spec.side, y: y + ay, kind, scale, radius: index === 0 ? 24 : 16, district: true,
  })).filter((prop, index) => index === 0 || (!region.bridges || !onRiver(prop, 36)) && !near(prop, anchors, 68) &&
    !blockedRoutes.some(([from, to]) => segmentDistance(prop, from, to) < 41));
  const walls = plan.walls.map(([wx, wy, width, height]) => [
    spec.side === 1 ? x + wx : x - wx - width, y + wy, width, height,
  ]);
  const palette = PALETTES[region.act];
  const entrance = { x, y: y + plan.size[1] / 2 - 3 };
  const porch = { x, y: entrance.y + 27 };
  const sameBank = streets.filter(([from, to]) => (from.x < 1280) === (x < 1280) && (to.x < 1280) === (x < 1280));
  const street = nearestJunction(porch, region.bridges ? sameBank : streets);
  if (!street) return { x, y, note, plan, structures, walls, palette, lane: [], chapter, act: region.act, side: spec.side };
  const corner = { x: street.x, y: porch.y };
  const lane = Math.abs(street.x - x) > width / 2 + 24 ? [street, corner, porch, entrance] : [street, porch, entrance];
  return { x, y, note, plan, structures, walls, palette, lane, chapter, act: region.act, side: spec.side };
}
