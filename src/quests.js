import { FIRST_SKILL_STAGE, CELLS_STAGE, PRESSURE_STAGE, CELL_ROUTES } from './early-expedition.js';
import { regionFor } from './regions.js';
import { PUMP_STATION, PIPE_JUNCTION, PUMP_ROUTES } from './pump-route.js';
import { STAGES } from './stages.js';
import { EXPEDITIONS } from './expedition.js';
import { STAGE_LAYOUTS } from './stage-layouts.js';

const reports = [
  'Tôi sẽ báo lối khu giam đã mở.',
  'Bản lệnh đã được chép lại. Kho sẽ mở khi sạch địch.',
  'Áp suất xuống rồi. Tôi sẽ báo lối đường ống đã thông.',
  'Đài nhận được tín hiệu. Chúng ta có thể kéo chuông khi quân gác rút.',
  'Hai bến đã có đèn. Cần dẹp nốt quân chặn cầu.',
  'Hai chốt đã nhả. Tôi sẽ giữ cần điều khiển.',
];

// Each encounter is anchored to its own objective and alerts only its own squad.
const patrols = [
  [['guard', 'slime'], ['guard', 'caster'], ['guard', 'hound']],
  [['guard', 'sapper'], ['hook', 'sniper', 'caster'], ['guard', 'hound']],
  [['spore', 'burrow', 'guard'], ['guard', 'spore', 'mender'], ['burrow', 'spore']],
  [['guard', 'sniper', 'caster'], ['guard', 'hook', 'aegis'], ['guard', 'sniper']],
  [['guard', 'sniper', 'hook'], ['guard', 'sapper', 'sniper'], ['aegis', 'hound', 'sniper']],
  [['guard', 'burrow', 'mender'], ['guard', 'sniper', 'sapper'], ['guard', 'aegis', 'hook']],
];

const residents = ['n_keeper', 'n_archivist', 'n_engineer', 'n_messenger', 'n_ferryman', 'n_mechanic'];
const fieldLines = {
  simple: 'Lối về an toàn ở chỗ người giữ trạm. Tôi sẽ đi cùng bạn.',
  sequence: 'Tôi biết đường qua các chốt, đưa tôi về chỗ người giữ trạm trước.',
  hunt: 'Tôi bị đội tuần ép vào góc này. Dẫn tôi về trạm.',
  relay: 'Tín hiệu đã tắt. Tôi cần mang lời nhắn về ngay.',
  defend: 'Tôi nghe một đợt tiếp viện đi qua. Cho tôi theo bạn về trạm.',
};

export function makeQuest(chapter) {
  const stage = STAGES[chapter - 1];
  const expedition = EXPEDITIONS[chapter];
  const { npc, escort, mode, landmarks } = STAGE_LAYOUTS[chapter - 1];
  const region = regionFor(chapter - 1);
  const teams = patrols[stage.act];
  const defenseIndex = stage.defense < 0 ? region.objectives.length - 1 : stage.defense;
  const objectives = region.objectives.map((point, index) => ({
    ...point, name: stage.tasks[index], action: stage.tasks[index], kind: landmarks[index], done: false,
    defense: mode === 'defend' && defenseIndex === index, hold: 0, hunt: mode === 'hunt',
    squad: `quest-${index}`, formation: teams[mode === 'hunt' ? 2 : index],
  }));
  if (chapter === FIRST_SKILL_STAGE) Object.assign(objectives[0], { formation: ['slime', 'slime'], kind: 'pipes' });
  if (chapter === CELLS_STAGE) CELL_ROUTES.forEach((route, index) => Object.assign(objectives[index], route));
  if (chapter === PRESSURE_STAGE) {
    objectives[0].formation = ['slime'];
    objectives[1].formation = ['guard'];
  }
  if (chapter === PIPE_JUNCTION) {
    Object.entries(PUMP_ROUTES).forEach(([id, route], index) => {
      Object.assign(objectives[index], { route: id, name: route.title, action: route.task,
        formation: route.guards, defense: id === 'water', kind: id === 'water' ? 'pipes' : 'gate' });
    });
  }
  const contract = stage.contract ? {
    ...stage.contract, ...region.contract, name: stage.contract.title, action: stage.contract.objective,
    kind: 'archive', linked: chapter === FIRST_SKILL_STAGE, done: false, claimed: false, squad: 'contract', formation: teams[1],
  } : null;
  const steps = objectives.map(point => point.action).join('. ');
  const instruction = {
    simple: 'Xử lý tại chỗ rồi quay lại báo tôi.',
    sequence: 'Làm đúng thứ tự. Điểm thứ hai mở khi điểm đầu xong.',
    hunt: 'Dẹp đội tuần ở dấu đỏ. Khi cả đội bị hạ, quay lại báo tôi.',
    relay: 'Từ lúc kích hoạt điểm đầu, bạn có 35 giây để tới bật điểm còn lại.',
    defend: 'Dẹp đội canh trước. Khi bắt đầu giữ điểm, đứng lại đánh tiếp viện rồi chờ cơ cấu ổn định.',
  }[mode];
  const mechanic = chapter === PUMP_STATION;
  return {
    npc, sprite: residents[stage.act], tint: (stage.index * 39) % 360, mode: [CELLS_STAGE, PIPE_JUNCTION].includes(chapter) ? 'simple' : mode,
    chapter, expedition, title: stage.mission, phase: 'offer', guide: region.guide, objectives, contract,
    brief: expedition?.briefing ?? (chapter === 1 ? `Van buồng phía tây bị khóa. ${steps}. ${instruction}` : `${steps}. ${instruction}`),
    report: stage.leg === 0 && mode !== 'simple' ? reports[stage.act] : `Việc ở ${stage.name} đã xong. Khi khu vực an toàn, cổng dịch chuyển sẽ thông.`,
    rescue: { ...region.rescue, name: mechanic ? 'Định' : escort,
      sprite: mechanic ? 'n_engineer' : residents[(stage.act + stage.leg + 2) % residents.length],
      tint: mechanic ? 26 : (stage.index * 29 + 64) % 360,
      line: mechanic ? 'Tôi có bản vẽ trong túi. Đưa tôi về trạm, tôi sẽ sửa thang hàng cho cả nhóm.' : fieldLines[mode], done: false, reported: false, squad: 'rescue', formation: teams[2] },
  };
}
