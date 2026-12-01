import assert from 'node:assert/strict';
import { canStand, createArena } from '../src/arena.js';
import { makeDiscovery } from '../src/discoveries.js';
import { stageDevices, waterZones } from '../src/expedition.js';
import { pumpField } from '../src/pump-route.js';
import { makeQuest } from '../src/quests.js';
import { bankX, regionFor, RIVER, WORLD } from '../src/regions.js';
import { STAGES } from '../src/stages.js';

const context = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
globalThis.document = { createElement: () => ({ getContext: () => context }) };

const unit = 16;
const width = Math.floor((WORLD.width - WORLD.edge * 2) / unit) + 1;
const height = Math.floor((WORLD.height - WORLD.edge * 2) / unit) + 1;
const gx = x => Math.round((x - WORLD.edge) / unit);
const gy = y => Math.round((y - WORLD.edge) / unit);
const indexNear = ({ x, y }) => gy(y) * width + gx(x);
const offsets = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function pathsFrom(impassable, origin) {
  const steps = new Uint16Array(width * height);
  const next = [indexNear(origin)];
  steps[next[0]] = 1;
  for (let i = 0; i < next.length; i++) {
    const curr = next[i];
    const x = curr % width, y = Math.floor(curr / width);
    for (const [dx, dy] of offsets) {
      const adjacent = (y + dy) * width + x + dx;
      if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height ||
          steps[adjacent] || impassable[adjacent] ||
          dx && dy && (impassable[curr + dx] || impassable[curr + dy * width])) continue;
      steps[adjacent] = steps[curr] + 1;
      next.push(adjacent);
    }
  }
  return steps;
}

for (const stage of STAGES) {
  const chapter = stage.index + 1;
  const region = regionFor(stage.index);
  const quest = makeQuest(chapter);
  const discovery = makeDiscovery(chapter);
  const field = pumpField(chapter, region, 'water', true);
  const devices = [...stageDevices(quest.expedition, region, quest), ...field.devices];
  for (const gate of devices.filter(device => device.kind === 'gate')) {
    gate.barrier = { x: gate.x - 76, y: gate.y - 12, width: 152, height: 24 };
  }
  const missionSites = [...quest.objectives, ...(quest.contract && !quest.contract.linked ? [quest.contract] : [])];
  const landmarks = [...missionSites, quest.guide, quest.rescue, ...devices, ...(discovery?.steps ?? [])];
  if (field.mechanic) landmarks.push(field.mechanic);
  const arena = createArena(stage.index, landmarks, discovery, [...waterZones(quest.expedition, quest), ...field.water]);
  const { props, scene } = arena;
  assert.ok(scene?.lane.length, `Ải ${chapter} needs a story room connected to a street`);
  if (discovery) landmarks.push(discovery.exit);
  const destinations = [
    ...landmarks, ...region.camps, region.boss, region.onward, region.backward, scene.note,
  ];
  const impassable = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!canStand(WORLD.edge + x * unit, WORLD.edge + y * unit, props, 14)) impassable[y * width + x] = 1;
    }
  }
  assert.ok(!impassable[indexNear(region.start)], `Ải ${chapter} spawn must be clear`);
  const reached = pathsFrom(impassable, region.start);
  for (const point of destinations) {
    assert.ok(canStand(point.x, point.y, props, 10) || devices.includes(point),
      `Ải ${chapter} blocked destination at ${point.x}, ${point.y}`);
    const near = [indexNear(point), ...offsets.map(([x, y]) =>
      indexNear({ x: point.x + x * unit * 2, y: point.y + y * unit * 2 }))];
    assert.ok(near.some(index => reached[index]), `Ải ${chapter} unreachable destination at ${point.x}, ${point.y}`);
  }
  if (quest.mode === 'relay') {
    const [from, to] = quest.objectives;
    const route = pathsFrom(impassable, from);
    const steps = Math.min(...[indexNear(to), ...offsets.map(([x, y]) =>
      indexNear({ x: to.x + x * unit, y: to.y + y * unit }))].map(index => route[index]).filter(Boolean));
    assert.ok(Number.isFinite(steps) && (steps - 1) * Math.SQRT2 * unit < 3.35 * 60 * quest.relaySeconds,
      `Ải ${chapter} relay must be reachable in time with the slowest hero`);
  }
  if (discovery) {
    const { x, y, panel } = discovery.gate;
    assert.ok(!canStand(x, y, props), `Ải ${chapter} shortcut should begin closed`);
    assert.ok(canStand(x, y, props.filter(prop => prop !== panel)), `Ải ${chapter} shortcut must open`);
  }
  for (const y of region.bridges ?? []) {
    const center = y + RIVER.bridgeWidth / 2;
    const bank = bankX(center);
    for (let x = bank - 55; x <= bank + RIVER.width + 55; x += 12) {
      assert.ok(canStand(x, center, props), `Ải ${chapter} bridge at ${y} is obstructed`);
    }
    assert.ok(!canStand(bankX(y - 32) + RIVER.width / 2, y - 32, props), `Ải ${chapter} water blocks movement`);
  }
}
console.log(`Checked navigation, portals, encounters, mission sites and story rooms on ${STAGES.length} maps, including river crossings and shortcut gates.`);
