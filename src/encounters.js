// Each roster introduces a distinct problem before it combines related roles.
const opening = [
  [['slime', 'slime'], ['slime', 'guard'], ['slime'], ['guard'], ['slime']],
  [['guard', 'hound'], ['caster', 'slime'], ['hound', 'slime'], ['caster'], ['guard']],
  [['sapper', 'slime'], ['guard', 'slime'], ['hound', 'caster'], ['guard', 'sapper'], ['slime']],
  [['hook', 'guard'], ['caster', 'hound'], ['hook', 'slime'], ['guard', 'caster'], ['guard']],
  [['sniper', 'guard'], ['aegis', 'caster'], ['hound', 'sniper'], ['hook', 'guard'], ['caster']],
  [['spore', 'hound'], ['mender', 'guard'], ['spore', 'slime'], ['hound', 'mender'], ['guard']],
  [['burrow', 'spore'], ['hook', 'caster'], ['hound', 'burrow'], ['aegis', 'guard'], ['spore']],
  [['aegis', 'guard', 'hook'], ['sapper', 'hound'], ['sniper', 'caster'], ['burrow', 'spore'], ['guard', 'mender']],
];

// Vanguard, pursuit, ranged, area denial and support, in local district order.
const districts = [
  ['guard', 'hound', 'caster', 'sapper', 'aegis'],
  ['hook', 'hound', 'sniper', 'sapper', 'aegis'],
  ['guard', 'burrow', 'caster', 'spore', 'mender'],
  ['guard', 'hook', 'sniper', 'sapper', 'aegis'],
  ['hook', 'hound', 'sniper', 'spore', 'mender'],
  ['guard', 'burrow', 'caster', 'sapper', 'aegis'],
];
const shapes = [[0, 2], [1, 3], [0, 4], [1, 2, 3], [0, 2, 4], [1, 3, 4], [0, 1, 2], [0, 3, 4]];
const secondary = { camp: 0, objective: 2, rescue: 3, contract: 1, reinforce: 4 };
const veterans = {
  guard: { label: 'Lính Khiên Dội Đất', tint: 'sepia(.35) saturate(1.7)', moves: ['sweep', 'slam'], from: 6 },
  caster: { label: 'Pháp Sư Tam Xạ', tint: 'hue-rotate(40deg)', moves: ['shot', 'volley'], from: 5 },
  sapper: { label: 'Thợ Mìn Dội Âm', tint: 'hue-rotate(320deg) saturate(1.3)', moves: ['bomb', 'echo'], from: 11 },
};

export function veteranFor(stage, kind, camp, index) {
  const variant = veterans[kind];
  if (!variant || stage.index + 1 < variant.from) return;
  // Only some squads get a veteran. Companions keep their standard moves.
  const squad = typeof camp === 'number' ? camp : camp === 'quest-0' ? 0 : -1;
  if (stage.index + 1 === variant.from && squad === 1) return variant;
  if (squad >= 0 && (stage.index + squad * 2 + index) % 4 === 0) return variant;
}

export function formationFor(stage, site, slot = 0) {
  const n = secondary[site] + slot;
  if (stage.act === 0) return opening[stage.leg][n % 5].slice();
  const locals = districts[stage.act];
  const shape = shapes[(stage.leg + n * 3 + stage.act) % shapes.length];
  const group = shape.map(role => locals[role]);
  if (site === 'camp' && stage.act >= 3 && (stage.leg + slot) % 3 === 2) group.push(locals[(stage.leg + slot) % 2]);
  return group;
}
