const HEROES = [
  { id: 'kael', spr: 'h_kael', name: 'KAEL', role: 'VANGUARD', hp: 160, spd: 3.55, atk: 1.15, glow: '#38BDF8' },
  { id: 'vex', spr: 'h_vex', name: 'VEX', role: 'PHANTOM', hp: 115, spd: 4.25, atk: 1.05, glow: '#A855F7' },
  { id: 'lyra', spr: 'h_lyra', name: 'LYRA', role: 'ARCANIST', hp: 130, spd: 3.8, atk: 1.0, glow: '#FACC15' },
  { id: 'nera', spr: 'h_nera', name: 'NERA', role: 'WAVEKEEPER', hp: 143, spd: 3.9, atk: 1.03, glow: '#5ef2cb' },
  { id: 'iona', spr: 'h_iona', name: 'IONA', role: 'PATHFINDER', hp: 122, spd: 4.15, atk: 1.07, glow: '#ffbd73' },
  { id: 'soren', spr: 'h_soren', name: 'SOREN', role: 'GATEKEEPER', hp: 176, spd: 3.35, atk: 1.03, glow: '#a9bbff' }
];
const WEAPONS = [
  { id: 'training', spr: 'w_training', name: 'Kiếm Tập Sự', starter: 'kael', lv: 1, dmg: 34, range: 78, cd: 20, type: 'melee', color: '#d9c499', rarity: 'border-amber-400/60' },
  { id: 'shivs', spr: 'w_daggers', name: 'Dao Kép Hẻm Tối', lv: 1, dmg: 24, range: 61, cd: 13, type: 'melee', starter: 'vex', style: 'swift', color: '#c29bff', rarity: 'border-purple-400/60' },
  { id: 'wand', spr: 'w_staff', name: 'Trượng Tĩnh Điện', lv: 1, dmg: 25, range: 265, cd: 23, type: 'ranged', starter: 'lyra', style: 'pulse', color: '#8ee7ff', rarity: 'border-cyan-400/60' },
  { id: 'trident', spr: 'w_spear', name: 'Đinh Ba Triều Cạn', lv: 1, dmg: 29, range: 112, cd: 22, type: 'melee', starter: 'nera', style: 'thrust', color: '#6ef2cc', rarity: 'border-cyan-400/60' },
  { id: 'bow', spr: 'w_crossbow', name: 'Cung Gỗ Dẻ', lv: 1, dmg: 24, range: 350, cd: 23, type: 'ranged', starter: 'iona', style: 'volley', color: '#ffc481', rarity: 'border-amber-400/60' },
  { id: 'maul', spr: 'w_hammer', name: 'Chùy Gác Cổng', lv: 1, dmg: 39, range: 74, cd: 27, type: 'melee', starter: 'soren', style: 'heavy', color: '#b8c7ff', rarity: 'border-indigo-400/60' },
  { id: 'sword', spr: 'w_sword', name: 'Đại Kiếm Hỏa Ngục', lv: 1, dmg: 38, range: 82, cd: 22, type: 'melee', color: '#f77622', rarity: 'border-amber-400/60' },
  { id: 'daggers', spr: 'w_daggers', name: 'Song Đao Bóng Đêm', lv: 1, dmg: 22, range: 60, cd: 11, type: 'melee', color: '#a855f7', rarity: 'border-purple-400/60' },
  { id: 'gun', spr: 'w_gun', name: 'Súng Lôi Điện', lv: 1, dmg: 26, range: 350, cd: 15, type: 'ranged', color: '#2ce8f5', rarity: 'border-cyan-400/60' },
  { id: 'spear', spr: 'w_spear', name: 'Thương Huyết Long', lv: 1, dmg: 30, range: 105, cd: 17, type: 'melee', color: '#e43b44', rarity: 'border-rose-400/60' },
  { id: 'crossbow', spr: 'w_crossbow', name: 'Nỏ Xuyên Thành', lv: 1, dmg: 31, range: 325, cd: 28, type: 'ranged', effect: 'piercing', color: '#d2a6ff', rarity: 'border-purple-400/60' },
  { id: 'hammer', spr: 'w_hammer', name: 'Búa Cửa Chắn', lv: 1, dmg: 51, range: 75, cd: 32, type: 'melee', effect: 'breaker', color: '#fbbf63', rarity: 'border-amber-400/60' },
  { id: 'staff', spr: 'w_staff', name: 'Trượng Dẫn Mạch', lv: 1, dmg: 23, range: 260, cd: 18, type: 'ranged', effect: 'blast', color: '#89e8ff', rarity: 'border-cyan-400/60' },
  { id: 'scythe', spr: 'w_scythe', name: 'Liềm Triều Đen', lv: 1, dmg: 33, range: 99, cd: 25, type: 'melee', effect: 'sweep', color: '#c5a3fc', rarity: 'border-purple-400/60' },
  { id: 'relic', spr: 'w_relic', name: 'Kiếm Lời Thề', lv: 1, dmg: 41, range: 91, cd: 23, type: 'melee', effect: 'leech', color: '#b0f29a', rarity: 'border-emerald-400/60' },
];
const SKILLS = [
  { id: 'spin', spr: 's_spin', name: 'Lốc Kiếm', lv: 1, cd: 4.5, color: '#2ce8f5', rarity: 'border-cyan-400/60' },
  { id: 'bolt', spr: 's_bolt', name: 'Thiên Lôi', lv: 1, cd: 5.5, color: '#fee761', rarity: 'border-amber-400/60' },
  { id: 'fire', spr: 's_fire', name: 'Hỏa Cầu Nổ', lv: 1, cd: 4.0, color: '#f77622', rarity: 'border-rose-400/60' },
  { id: 'heal', spr: 's_heal', name: 'Hồi Phục', lv: 1, cd: 8.0, color: '#63c74d', rarity: 'border-emerald-400/60' },
  { id: 'frost', spr: 's_spin', name: 'Vòng Băng', lv: 1, cd: 6, color: '#8df4ff', rarity: 'border-cyan-400/60' },
  { id: 'mine', spr: 's_fire', name: 'Bẫy Dội Âm', lv: 1, cd: 6.5, color: '#f3a8aa', rarity: 'border-rose-400/60' },
  { id: 'chain', spr: 's_bolt', name: 'Sét Dẫn Mạch', lv: 1, cd: 5, color: '#f9dc92', rarity: 'border-amber-400/60' },
  { id: 'ward', spr: 's_heal', name: 'Khiên Phong Ấn', lv: 1, cd: 9, color: '#84e9b6', rarity: 'border-emerald-400/60' },
  { id: 'blink', spr: 's_spin', name: 'Bước Qua Bóng', lv: 1, cd: 6.5, color: '#c9aafb', rarity: 'border-purple-400/60' },
  { id: 'nova', spr: 's_fire', name: 'Vỡ Mạch Aether', lv: 1, cd: 10, color: '#ffa84f', rarity: 'border-amber-400/60' },
];

export { HEROES, WEAPONS, SKILLS };
