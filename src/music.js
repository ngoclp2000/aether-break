// Eight steps per bar. Each row contains a bass offset and a hand-written melody.
const menus = {
  lobby: [62, 82, 'triangle', [[0, [7, null, 14, null, 12, 10, null, 7]], [-4, [5, null, 9, 12, null, 9, 5, null]], [-2, [7, null, 10, null, 14, null, 12, 10]], [-5, [9, null, 7, 5, null, 2, null, null]]]],
  stages: [57, 98, 'square', [[0, [12, 7, null, 10, 12, null, 15, 10]], [3, [14, null, 12, 10, null, 7, 10, null]], [-2, [10, 5, null, 7, 10, null, 12, 7]], [-5, [9, null, 7, 4, 2, null, null, null]]]],
  armory: [55, 110, 'triangle', [[0, [12, null, 12, 7, null, 15, 14, null]], [5, [17, null, 12, 10, 12, null, 10, null]], [3, [15, 10, null, 7, 10, null, 12, null]], [-2, [10, 14, null, 7, null, 10, 5, null]]]],
  shop: [60, 102, 'sine', [[0, [16, 19, null, 24, null, 19, 16, null]], [5, [17, 21, null, 24, 26, null, 21, null]], [2, [17, null, 21, 17, 14, null, 12, null]], [7, [14, 19, null, 17, 11, null, null, null]]]],
  rank: [64, 68, 'sine', [[0, [12, null, null, 7, null, 10, null, null]], [-4, [8, null, 12, null, null, 15, null, null]], [-7, [5, null, 12, null, 9, null, null, null]], [-5, [7, null, 11, null, 2, null, null, null]]]],
  victory: [62, 94, 'triangle', [[0, [12, null, 16, 19, 24, null, null, null]], [5, [21, null, 19, null, 17, null, null, null]]]],
  defeat: [57, 62, 'sine', [[0, [12, null, null, 7, null, 3, null, null]], [-2, [5, null, null, 2, null, null, null, null]]]],
};

const areas = [
  [57, 88, 'triangle', [[0, [12, null, 15, null, 7, null, 10, 7]], [-2, [10, null, 14, 12, null, 5, null, null]], [-5, [7, 10, null, 14, 12, null, 7, null]], [-3, [9, null, 5, 7, null, 3, null, null]]]],
  [62, 94, 'sine', [[0, [7, 12, null, 13, null, 7, 10, null]], [-4, [8, null, 13, null, 15, 10, null, null]], [-2, [5, null, 10, 12, null, 14, 10, null]], [-5, [7, null, 6, 2, null, 6, null, null]]]],
  [55, 103, 'triangle', [[0, [7, null, 12, 15, null, 10, 12, null]], [3, [10, 15, null, 17, 19, null, 15, null]], [5, [12, null, 17, 15, 12, null, 10, null]], [-2, [10, null, 14, 12, null, 7, 5, null]]]],
  [64, 90, 'sine', [[0, [19, null, 24, null, 26, null, 21, null]], [4, [23, null, 24, 28, null, 23, 19, null]], [5, [21, null, 29, null, 24, null, 21, 17]], [7, [19, null, 26, 23, null, 14, null, null]]]],
  [60, 106, 'triangle', [[0, [12, null, 19, 17, null, 15, 12, null]], [-2, [10, 14, null, 17, null, 14, 7, null]], [-5, [7, null, 12, 19, null, 15, 14, null]], [-3, [9, null, 12, 15, 12, null, 9, null]]]],
  [54, 112, 'square', [[0, [12, 13, null, 19, 18, null, 15, null]], [1, [13, null, 16, 19, null, 13, 8, null]], [-2, [10, null, 16, 13, 10, null, 8, null]], [-5, [7, null, 12, 10, null, 7, 3, null]]]],
];

const bosses = {
  pressure: [50, 136, 'triangle', [0, 0, 7, null, 6, 7, 12, null]],
  boss: [49, 145, 'square', [0, 7, 12, null, 11, 7, 13, 12]],
  warden: [53, 150, 'triangle', [7, null, 7, 12, 15, 14, 12, null]],
  colossus: [45, 131, 'square', [0, null, 5, 6, 7, null, 13, 12]],
  marshal: [48, 152, 'square', [0, 12, 13, 0, 7, 6, 15, 13]],
  bell: [53, 139, 'triangle', [12, null, 19, 18, 12, null, 23, 22]],
  tide: [51, 142, 'triangle', [5, 7, 12, null, 10, 12, 14, null]],
};

const trials = {
  bronze: [55, 111, 'triangle', areas[5][3]],
  frost: [65, 100, 'sine', areas[2][3]],
  thread: [60, 121, 'triangle', areas[4][3]],
};

export function musicScore({ screen, chapter = 1, trial, boss, phase = 1 }) {
  if (boss) {
    const [root, tempo, wave, motif] = bosses[boss] ?? bosses.boss;
    const bars = [0, -2, 1, -5].map((bass, bar) => [
      bass, motif.map((note, i) => note === null ? (phase === 3 && i > 3 ? 17 + bass : null) : note + (bar === 2 ? 3 : bass)),
    ]);
    return { root, tempo: tempo + (phase - 1) * 10, wave, bars, drive: 2 + phase, variant: phase };
  }
  const leg = (chapter - 1) % 8;
  const act = Math.floor((chapter - 1) / 8);
  const [root, tempo, wave, bars] = menus[screen] ?? trials[trial] ?? areas[act] ?? areas[0];
  if (menus[screen]) return { root, tempo, wave, bars, drive: screen === 'armory' || screen === 'stages' ? 1 : 0, variant: 0 };
  if (trials[trial]) return { root, tempo, wave, bars, drive: 2, variant: 3 };
  return { root: root + [0, 2, -2, 3, -1, 0, 2, 1][leg], tempo: tempo + leg * 2, wave, bars, drive: leg >= 5 ? 2 : 1, variant: leg };
}
