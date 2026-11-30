export const STARTER_WEAPONS = {
  kael: 'training', vex: 'shivs', lyra: 'wand', nera: 'trident', iona: 'bow', soren: 'maul',
};

export const BLESSINGS = {
  momentum: ['Thế Tiến Công', 'Lướt hoặc đỡ chuẩn cường hóa đòn thường kế tiếp trong 2 giây.'],
  edge: ['Đòn Kết', 'Đòn cuối chuỗi chém rộng hơn, hoặc bắn thêm hai phát chéo.'],
  tempo: ['Dẫn Chiêu', 'Đòn cuối chuỗi trúng đích rút 1,2 giây hồi của cả hai kỹ năng.'],
  ward: ['Giữ Thế', 'Đòn cuối chuỗi trúng đích tạo lá chắn 22 máu. Hồi hiệu ứng sau 8 giây.'],
  harvest: ['Hút Lực', 'Kết liễu hồi 9 máu. Hồi hiệu ứng sau 2 giây.'],
  heal: ['Hồi Sức', 'Hồi ngay 45 máu và tăng 10 máu tối đa cho ải này.'],
};

export const DRAFT_SUMMARIES = {
  momentum: { icon: 'w_sword', text: 'Sau lướt/đỡ chuẩn · Đòn sau +30%' },
  edge: { icon: 's_spin', text: 'Đòn cuối chuỗi · Quét rộng', ranged: 'Phát cuối chuỗi · Bắn tỏa' },
  tempo: { icon: 's_bolt', text: 'Đòn cuối trúng · Hồi chiêu −1,2 giây' },
  ward: { icon: 'm_aegis', text: 'Đòn cuối trúng · Khiên 22 HP / 8 giây' },
  harvest: { icon: 'w_scythe', text: 'Kết liễu · Hồi 9 HP / 2 giây' },
  heal: { icon: 's_heal', text: 'Hồi 45 HP · Máu tối đa +10' },
};

export function draftChoices(picked, level, hasSkill) {
  const choices = Object.keys(BLESSINGS).filter(id => id !== 'heal' && !picked.has(id) && (id !== 'tempo' || hasSkill));
  const cursor = (level - 2) % Math.max(1, choices.length);
  return [...choices.slice(cursor), ...choices.slice(0, cursor)].slice(0, 2).concat('heal');
}
