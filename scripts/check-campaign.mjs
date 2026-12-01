import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { STAGES } from '../src/stages.js';
import { EXPEDITIONS, missionOutcome } from '../src/expedition.js';
import { formationFor, veteranFor } from '../src/encounters.js';
import { FOES, enemyAttackSpec } from '../src/combat.js';
import { makeQuest } from '../src/quests.js';
import { HEROES, SKILLS } from '../src/game-data.js';
import { SKILL_CASTS, skillNumbers } from '../src/skill-presentation.js';
import { MAX_RANK, addJourneyXp, journeyStats, journeyXpFor, rankProgress, readJourney } from '../src/progression.js';
import { HERO_MOTIVES, chapterStory } from '../src/story-script.js';
import { offerTutorial } from '../src/tutorial.js';

const rosters = new Set();
const openingEnemies = new Set();
const patterns = new Set();
const journey = readJourney(null, 0);
const levels = [];

for (const stage of STAGES) {
  const chapter = stage.index + 1;
  const quest = makeQuest(chapter);
  assert.ok(EXPEDITIONS[chapter]?.goal, `Missing campaign goal at ải ${chapter}`);
  assert.equal(missionOutcome(quest.expedition, quest, { enemies: [] }), false);
  const formation = ['camp', 'objective', 'rescue', 'contract', 'reinforce'].map(site =>
    [0, 1, 2].map(slot => formationFor(stage, site, slot)));
  rosters.add(JSON.stringify(formation));
  for (const kind of formation.flat(Infinity)) {
    assert.ok(FOES[kind], `Unknown creature ${kind}`);
    if (chapter <= 8) openingEnemies.add(kind);
    const veteran = veteranFor(stage, kind, 1, 0);
    if (veteran) {
      const enemy = { ...FOES[kind], kind, veteran, turn: 1 };
      const attack = enemyAttackSpec(enemy);
      assert.equal(attack.style, veteran.moves[1]);
      patterns.add(veteran.label);
    }
  }
  // Model one camp plus the mission guards and objectives on a first clear.
  for (const kind of [...formation[0][0], ...quest.objectives.flatMap(point => point.formation)]) {
    addJourneyXp(journey, journeyXpFor(stage, journey, FOES[kind].xp, false));
  }
  for (const point of quest.objectives) {
    addJourneyXp(journey, journeyXpFor(stage, journey, 20 + stage.act * 3, false));
  }
  addJourneyXp(journey, journeyXpFor(stage, journey, 0, true));
  levels.push(rankProgress(journey.xp).level);
}

assert.equal(rosters.size, STAGES.length);
assert.ok(openingEnemies.size >= 10);
assert.equal(patterns.size, 3);
assert.equal(levels[0], 2);
assert.ok(levels[15] >= 8 && levels[15] <= 13);
assert.ok(levels.at(-1) >= 19 && levels.at(-1) <= MAX_RANK);
assert.ok(journeyXpFor(STAGES[0], journey, FOES.guard.xp, false)
  < journeyXpFor(STAGES[0], readJourney(null, 0), FOES.guard.xp, false));

const saved = { xp: 150, perks: ['focus'], vitality: 0, spent: 1 };
const migrated = readJourney(JSON.parse(JSON.stringify(saved)), 4, 1400);
assert.deepEqual(migrated, saved);
assert.deepEqual(journeyStats(HEROES[0], migrated), journeyStats(HEROES[0], saved));
assert.ok(readJourney(null, 12).xp > readJourney(null, 0).xp);
for (const item of SKILLS) {
  assert.ok(SKILL_CASTS[item.id]?.windup);
  assert.ok(skillNumbers({ ...item, lv: 10 }).cd < skillNumbers(item).cd);
}
console.log(`Checked ${rosters.size} stage rosters, ${openingEnemies.size} opening creature types and ${patterns.size} veteran patterns.`);
console.log(`First-clear XP model at ải 1, 8, 16, 24, 32, 40, 48: ${[0, 7, 15, 23, 31, 39, 47].map(index => levels[index]).join(', ')}.`);

const narration = new Set(readdirSync(new URL('../src/narration/', import.meta.url)));
const beats = STAGES.map(stage => chapterStory(stage.index + 1));
assert.equal(new Set(beats.map(beat => beat.line)).size, STAGES.length);
for (const beat of beats) assert.ok(narration.has(beat.id + '.mp3'), `Missing voice clip ${beat.id}`);
for (const hero of HEROES) {
  assert.ok(HERO_MOTIVES[hero.id]);
  assert.ok(narration.has(`opening-${hero.id}.mp3`));
}
assert.equal(offerTutorial(1, null, false), true);
assert.equal(offerTutorial(1, null, true), false);
assert.equal(offerTutorial(1, 'skipped', false), false);
assert.equal(offerTutorial(1, 'complete', true, true), true);
console.log(`Checked narrated openings for ${HEROES.length} characters and ${beats.length} chapter stories.`);
