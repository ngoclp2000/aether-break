import { FIRST_SKILL_STAGE, CELLS_STAGE, PRESSURE_STAGE } from './early-expedition.js';
import { PUMP_STATION, PIPE_JUNCTION, DEEP_SLUICE } from './pump-route.js';
import { STAGES } from './stages.js';

const scripted = {
  [FIRST_SKILL_STAGE]: { goal: 'report', status: 'Mở đường khỏi trạm', briefing: 'Hạ hai quái canh van rồi mở van. Về báo Tâm để nhận và lắp chiêu Lốc Kiếm.' },
  [CELLS_STAGE]: { goal: 'rescue', status: 'Đưa Vệ về trạm', briefing: 'Qua cổng chính có lính khiên hoặc vòng theo lối bảo trì có pháp sư bắn xa. Mở một cửa, tìm Vệ rồi dẫn về chỗ Huyền.' },
  [PRESSURE_STAGE]: { goal: 'boss', terrain: 'sluice', status: 'Hạ Gác Van Đồng', briefing: 'Xả van phụ, giữ van chính qua đợt tiếp viện rồi báo Nghi. Dùng Lốc Kiếm phá khiên của Gác Van Đồng khi nó giơ khiên.' },
  4: { goal: 'duel', status: 'Truy lệnh thay ca', briefing: 'Thu lệnh thay ca và báo lại. Tên cầm đầu sẽ xuất hiện ở điểm màu vàng. Hạ hắn để mở lối.' },
  5: { goal: 'extraction', terrain: 'decoy', status: 'Lấy sơ đồ rồi thoát', briefing: 'Đến hộp sơ đồ và mang nó tới cổng thoát. Gõ ống đồng để dụ lính rời chốt, hoặc hạ đội canh để lấy sơ đồ.' },
  6: { goal: 'report', terrain: 'wet', status: 'Giữ cửa thoát hiểm', briefing: 'Gỡ niêm phong rồi giữ cửa qua một đợt tiếp viện. Vũng nước giúp Vòng Băng đóng băng quái thường.' },
  7: { goal: 'report', terrain: 'shortcut', status: 'Mở thang hoặc khởi động tời', briefing: 'Chọn mở thang kiểm tra hoặc bật tời. Chỉ cần một lối thông là có thể quay lại báo.' },
  8: { goal: 'boss', terrain: 'conduit', status: 'Hạ Hộ Vệ', briefing: 'Bật đài tín hiệu và mở cổng kiểm soát để gọi Hộ Vệ. Khi nó đứng trong vùng phong ấn, bật cột để làm nó lộ sơ hở.' },
  [PUMP_STATION]: { goal: 'rescue', status: 'Cứu thợ máy Định', briefing: 'Khởi động mô-tơ, nối ống với bể phụ và đưa Định về trạm. Định có bản vẽ Lõi Dội Va cho búa Soren và có thể sửa thang hàng ở ải sau.' },
  [PIPE_JUNCTION]: { goal: 'report', status: 'Chọn một đường qua trạm', briefing: 'Chọn giữ nhánh xả trong Đường ống ngập hoặc hạ Trụ Khiên ở Lối kho tời. Giữ nhánh xả mở hộc nước ở ải sau. Chọn kho tời nhận bản vẽ Dây Cung Xuyên Tuyến cho Iona.' },
  [DEEP_SLUICE]: { goal: 'boss', status: 'Hạ Khối Đá ở Cửa Xả', briefing: 'Mở hai chốt rồi báo lại để đánh Khối Đá Thức Giấc. Nếu đã thông đường ống, dùng hộc xả để ghìm boss. Nếu đi kho tời, tìm và hạ Trụ Khiên bảo vệ boss.' },
};

// Completion rules by district. Story-specific expeditions below take precedence.
const fieldRoutes = [
  [['report'], ['extraction', 'decoy'], ['duel'], ['report'], ['extraction'], ['rescue'], ['extraction', 'decoy'], ['boss']],
  [['report', 'sluice'], ['extraction', 'wet'], ['report', 'sluice'], ['extraction', 'wet'], ['duel', 'wet'], ['rescue'], ['report'], ['boss']],
  [['rescue'], ['extraction', 'decoy'], ['report'], ['report'], ['duel'], ['rescue'], ['extraction'], ['boss']],
  [['report'], ['extraction', 'wet'], ['rescue', 'wet'], ['report'], ['duel'], ['rescue', 'wet'], ['extraction', 'wet'], ['boss']],
  [['report'], ['duel'], ['report'], ['extraction', 'decoy'], ['extraction'], ['rescue'], ['report'], ['boss']],
];
const endings = {
  report: ['Báo lại người giữ trạm', 'Xong việc thì báo lại để mở cổng.'],
  extraction: ['Đến cửa rút lui', 'Xử lý mục tiêu rồi tiến thẳng đến cửa rút lui được đánh dấu.'],
  rescue: ['Đưa người về trạm', 'Mở đường, tìm người bị kẹt rồi dẫn họ về trạm. Có đội chặn gần lối về.'],
  duel: ['Hạ chỉ huy tiền đồn', 'Báo lại để buộc chỉ huy ra khỏi chốt, rồi hạ hắn.'],
  boss: ['Hạ boss giữ lối', 'Báo lại người giao việc, sau đó đến điểm boss.'],
};
export const EXPEDITIONS = {
  ...Object.fromEntries(fieldRoutes.flat().map(([goal, terrain], index) => {
    const stage = STAGES[index + 8];
    const [status, line] = endings[goal];
    return [stage.index + 1, {
      goal, terrain, status, ambush: goal === 'rescue',
      briefing: `${stage.mission}. ${line}`,
    }];
  })),
  ...scripted,
};

export const COURIER_RESCUE = 25;
export const COURIER_RETURN = 33;

export function missionOutcome(expedition, quest, state) {
  if (expedition?.goal === 'extraction') return Boolean(quest.extracted);
  if (quest.phase !== 'reported') return false;
  if (expedition?.goal === 'rescue' && !quest.rescue.done) return false;
  if (expedition?.goal === 'report' || expedition?.goal === 'rescue') return true;
  return state.bossReady && !state.enemies.some(enemy => {
    if (enemy.hp <= 0) return false;
    if (expedition) return enemy.camp === null;
    return enemy.camp !== quest.rescue.squad && enemy.camp !== quest.contract?.squad;
  });
}

export function stageDevices(expedition, region, quest) {
  const [first, second] = quest.objectives;
  if (!expedition) return [];
  if (quest.chapter === CELLS_STAGE) {
    const x = quest.guide.x + 22, y = quest.guide.y - 304;
    return [{ x, y, kind: 'rack', barrier: { x: x - 16, y: y - 64, width: 32, height: 128, landmark: true } }];
  }
  if (expedition.terrain === 'decoy') {
    const direction = first.x < 1200 ? 1 : -1;
    return [{ x: first.x + direction * 175, y: first.y + 114, kind: 'decoy', label: 'Gõ ống đồng' }];
  }
  if (expedition.terrain === 'conduit') {
    const direction = region.boss.x < 1200 ? 1 : -1;
    return [{ x: region.boss.x + direction * 147, y: region.boss.y + 104, kind: 'conduit', label: 'Kích hoạt cột phong ấn' }];
  }
  if (expedition.terrain === 'sluice' || expedition.terrain === 'shortcut') {
    return [first, second].filter(Boolean).map(point => ({ x: point.x, y: point.y + 125, kind: 'gate' }));
  }
  return [];
}

export function waterZones(expedition, quest) {
  if (!expedition || !['sluice', 'wet'].includes(expedition.terrain)) return [];
  return quest.objectives.map((point, index) => ({
    x: point.x + (index ? -24 : 38), y: point.y + 125, radius: 90,
  }));
}
