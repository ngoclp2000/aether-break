export const TRIALS = {
  bronze: {
    hero: 'soren', chapter: 3, title: 'Tiếng nứt của đồng', medal: 'Phá Đồng', seconds: 85, accent: '#f3be87',
    summary: 'Phá khiên rồi hạ Gác Van',
    brief: 'Phá khiên Gác Van Đồng bằng cú chốt chuỗi của chùy, rồi hạ nó.',
    goal: 'Phá khiên Gác Van', weapon: 'maul',
    foes: [{ kind: 'pressure', x: 320, y: 308 }],
  },
  frost: {
    hero: 'nera', chapter: 6, title: 'Đóng băng hai nhịp', medal: 'Băng Triều', seconds: 45, accent: '#a4eff1',
    summary: 'Đóng băng hai quái cùng lúc',
    brief: 'Dụ hai quái vào vũng nước rồi đóng băng cả hai bằng một lần dùng Vòng Băng.',
    goal: 'Đóng băng bằng một Vòng Băng', weapon: 'trident', skill: 'frost',
    water: { x: 320, y: 405, radius: 118 },
    foes: [{ kind: 'slime', x: 263, y: 365 }, { kind: 'slime', x: 377, y: 365 }],
  },
  thread: {
    hero: 'iona', chapter: 8, title: 'Một đường tên', medal: 'Tên Xuyên Tuyến', seconds: 50, accent: '#d4bdff',
    summary: 'Bắn xuyên hai lính bằng một mũi',
    brief: 'Dùng phát thứ ba của Cung Gỗ Dẻ để một mũi xuyên trúng hai lính trên cùng đường bắn.',
    goal: 'Một mũi xuyên trúng hai lính', weapon: 'bow', forged: true,
    foes: [{ kind: 'guard', x: 320, y: 365 }, { kind: 'guard', x: 320, y: 290 }, { kind: 'guard', x: 320, y: 215 }],
  },
};

export const trialOpen = (trial, records) => Object.values(records).some(record => record.cleared >= trial.chapter);
export const trialTime = ticks => (ticks / 60).toFixed(1).replace('.', ',') + ' giây';

export function readTrialMedals(saved) {
  return Object.fromEntries(Object.keys(TRIALS).flatMap(id => {
    const ticks = saved?.[id];
    return Number.isInteger(ticks) && ticks > 0 && ticks <= TRIALS[id].seconds * 60 ? [[id, ticks]] : [];
  }));
}

export function trialOutcome(trial, tick, enemies, health) {
  if (health <= 0) return { win: false, reason: 'defeat' };
  if (trial.best >= trial.target && (trial.id !== 'bronze' || !enemies.length)) return { win: true };
  if (tick >= trial.seconds * 60) return { win: false, reason: 'time' };
  if (!enemies.length) return { win: false, reason: 'missed' };
  return null;
}
