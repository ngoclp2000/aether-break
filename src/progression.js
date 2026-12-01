export const STARTER_WEAPONS = {
  kael: 'training', vex: 'shivs', lyra: 'wand', nera: 'trident', iona: 'bow', soren: 'maul',
};

export const BLESSINGS = {
  momentum: ['Thế Tiến Công', 'Lướt hoặc đỡ chuẩn cường hóa đòn thường kế tiếp trong 2 giây.'],
  edge: ['Đòn Kết', 'Đòn cuối chuỗi chém rộng hơn, hoặc bắn thêm hai phát chéo.'],
  tempo: ['Dẫn Chiêu', 'Đòn cuối chuỗi trúng đích rút 1,2 giây hồi của cả hai kỹ năng.'],
  ward: ['Giữ Thế', 'Đòn cuối chuỗi trúng đích tạo lá chắn 22 máu. Hồi hiệu ứng sau 8 giây.'],
  harvest: ['Hút Lực', 'Kết liễu hồi 9 máu. Hồi hiệu ứng sau 2 giây.'],
  focus: ['Tụ Lực', 'Kỹ năng và tuyệt kỹ gây thêm 9% sát thương.'],
  footwork: ['Bộ Pháp', 'Di chuyển linh hoạt hơn trong lúc ra đòn.'],
  vigor: ['Thể Lực', 'Tăng 12 máu tối đa.'],
  armor: ['Hộ Thân', 'Giảm 10% sát thương nhận vào.'],
  heal: ['Hồi Sức', 'Hồi 45 máu và tăng 8 máu tối đa vĩnh viễn. Tăng tối đa ba lần.'],
};

export const DRAFT_SUMMARIES = {
  momentum: { icon: 'w_sword', text: 'Sau lướt/đỡ chuẩn · Đòn sau +30%' },
  edge: { icon: 's_spin', text: 'Đòn cuối chuỗi · Quét rộng', ranged: 'Phát cuối chuỗi · Bắn tỏa' },
  tempo: { icon: 's_bolt', text: 'Đòn cuối trúng · Hồi chiêu −1,2 giây' },
  ward: { icon: 'm_aegis', text: 'Đòn cuối trúng · Khiên 22 HP / 8 giây' },
  harvest: { icon: 'w_scythe', text: 'Kết liễu · Hồi 9 HP / 2 giây' },
  focus: { icon: 's_chain', text: 'Kỹ năng · Sát thương +9%' },
  footwork: { icon: 's_blink', text: 'Ra đòn · Tốc độ di chuyển +10 điểm %' },
  vigor: { icon: 's_heal', text: 'Máu tối đa +12' },
  armor: { icon: 's_ward', text: 'Sát thương nhận vào −10%' },
  heal: { icon: 's_heal', text: 'Hồi 45 HP · Máu tối đa +8 vĩnh viễn' },
};

export function draftChoices(picked, level, hasSkill) {
  const choices = Object.keys(BLESSINGS).filter(id => id !== 'heal' && !picked.has(id) && (id !== 'tempo' || hasSkill));
  const cursor = (level - 2) % Math.max(1, choices.length);
  return [...choices.slice(cursor), ...choices.slice(0, cursor)].slice(0, 2).concat('heal');
}

export const MAX_RANK = 24;
const rankThresholds = Array.from({ length: MAX_RANK }, (_, index) => 46 * index + 14 * index * (index + 1));

export function recommendedRank(chapter) {
  return 1 + Math.floor((MAX_RANK - 1) * (Math.min(47, Math.max(0, chapter - 1)) / 47) ** .68);
}
export function rankProgress(total) {
  const index = rankThresholds.findLastIndex(threshold => total >= threshold);
  const floor = rankThresholds[Math.max(0, index)];
  const next = rankThresholds[index + 1];
  return { level: index + 1, xp: next ? total - floor : 1, goal: next ? next - floor : 1 };
}
export function readJourney(saved, cleared, legacyXp = 0) {
  const oldFloor = rankThresholds[recommendedRank(cleared + 1) - 1];
  const xp = Math.min(rankThresholds.at(-1), Number.isFinite(saved?.xp)
    ? Math.max(0, Math.floor(saved.xp)) : Math.max(oldFloor, Math.floor(legacyXp * .28)));
  const budget = Math.floor(rankProgress(xp).level / 2);
  const perks = [...new Set(Array.isArray(saved?.perks) ? saved.perks : [])]
    .filter(id => id !== 'heal' && Object.hasOwn(BLESSINGS, id)).slice(0, budget);
  const vitality = Number.isInteger(saved?.vitality) ? Math.max(0, Math.min(3, budget - perks.length, saved.vitality)) : 0;
  const spent = Math.min(budget, Math.max(perks.length + vitality, Number.isInteger(saved?.spent) ? saved.spent : budget));
  return { xp, perks, vitality, spent };
}
export function addJourneyXp(journey, amount) {
  const before = journey.xp;
  journey.xp = Math.min(rankThresholds.at(-1), before + Math.max(0, Math.round(amount)));
  return journey.xp - before;
}
export function journeyStats(hero, journey) {
  const { level } = rankProgress(journey.xp);
  return {
    maxHp: hero.hp + (level - 1) * Math.round(hero.hp * .032) + journey.vitality * 8
      + (journey.perks.includes('vigor') ? 12 : 0),
    atkMult: hero.atk * (1 + (level - 1) * .019),
  };
}
export function journeyXpFor(stage, journey, enemyXp, firstClear) {
  const over = rankProgress(journey.xp).level - recommendedRank(stage.index + 1);
  const repeatScale = over <= 2 ? 1 : over <= 5 ? .5 : .2;
  return enemyXp ? Math.max(1, Math.round(enemyXp * (.4 + stage.act * .035) * repeatScale))
    : firstClear ? (stage.index === 0 ? 58 : 43 + stage.index * 3) : Math.round(19 * repeatScale);
}
export function threatStats(enemy, stage, trial) {
  if (trial) return {
    health: Math.round(enemy.hp * (1 + stage.difficulty * .58)),
    damage: Math.round(enemy.damage * (1 + stage.difficulty * .36)),
  };
  return {
    health: Math.round(enemy.hp * (1 + stage.act * .102 + stage.leg * .017)),
    damage: Math.round(enemy.damage * (1 + stage.act * .072 + stage.leg * .011)),
  };
}
