import { ACTS } from './campaign.js';

export const STAGES_PER_ACT = 8;

// Per-stage name, mission, first objective, second objective, and encounter pattern.
const acts = [
  [
    ['Trạm Phong Ấn','Những phòng còn khóa','Mở van buồng phía tây','Lấy chìa buồng phía đông','scout'],
    ['Dãy Xà Lim','Điểm danh qua song sắt','Đối chiếu tên trên cửa','Gỡ then cửa phụ','breach'],
    ['Lò Kiểm Áp','Giữ đường ống sống','Đóng van hồi áp','Giữ van chính tới khi ổn định','defend'],
    ['Trạm Gác Đông','Thay ca giữa đêm','Thu lệnh thay ca','Mở ngăn chìa khóa','ranged'],
    ['Hành Lang Câm','Đèn cho đoàn sau','Châm đèn ở ngã ba','Dựng lại biển thoát hiểm','flank'],
    ['Buồng Cách Ly','Người còn trong buồng','Gỡ khóa niêm phong','Giữ cửa cho nhóm cuối','defend'],
    ['Hố Kiểm Tra','Lối tắt dưới trạm','Mở thang kiểm tra','Giật cầu dao thang','breach'],
    ['Sân Hộ Vệ','Chìa khóa tầng trên','Giữ đài tín hiệu mặt đất','Mở cổng kiểm soát','finale'],
  ],
  [
    ['Hầm Hồ Sơ','Sổ còn nguyên dấu','Thu bản lệnh gốc','Thu trang ghi giờ ký','scout'],
    ['Kho Bản Sao','Bản thứ hai','Lấy bản sao lệnh hộ tống','Đối chiếu dấu chìm','ranged'],
    ['Phòng Triện','Người giữ con dấu','Thu bản dập con dấu','Mở hòm triện khóa kép','breach'],
    ['Lối Kệ Dọc','Thông tin trước khi niêm phong','Giữ máy sao đang chạy','Tách tập hồ sơ cần mang','defend'],
    ['Phòng Danh Bộ','Tên đã bị xóa','Lấy sổ danh bộ','Tìm trang bị xé','flank'],
    ['Kho Giờ Ký','Tập lệnh lúc nửa đêm','Đọc đồng hồ đóng lệnh','Giữ bàn ghi giờ ca trực','defend'],
    ['Gác Hồ Sơ','Lối thoát qua khung sắt','Nâng cửa cuốn','Thu bản chỉ đường cửa phụ','ranged'],
    ['Kho Niêm Phong','Chứng cứ còn lại','Giữ bản gốc trước khi chuyển','Mở tủ lệnh cấp hội đồng','finale'],
  ],
  [
    ['Đường Bảo Trì','Mở lối bảo trì','Gạt van xả','Gạt van hồi','scout'],
    ['Hồ Lắng Bắc','Nước rút chậm','Mở máng bùn','Soi mốc mực nước','flank'],
    ['Ống Hồi Tây','Ống nứt','Khóa nhánh bị rò','Giữ bơm chạy đến khi áp hạ','defend'],
    ['Cầu Dẫn Nước','Thử cầu trước đoàn','Đóng chốt cầu phía tây','Đóng chốt cầu phía đông','ranged'],
    ['Vườn Bào Tử','Dọn lối thở','Thay lõi lọc ống gió','Mở cửa thông gió','breach'],
    ['Trạm Bơm Cũ','Giữ nhịp bơm','Giữ mô-tơ chính tới khi khởi động','Nối ống sang bể phụ','defend'],
    ['Đường Ống Đông','Đường vòng cho đoàn','Đóng van cuối','Đánh dấu lối thoát','flank'],
    ['Cửa Xả Sâu','Áp suất về không','Giữ chốt xả cuối','Mở cổng đường ống','finale'],
  ],
  [
    ['Tháp Chuông','Tín hiệu qua phố cao','Nối dây tháp phía tây','Nối dây tháp phía đông','scout'],
    ['Ngõ Thợ Đồng','Cáp bị cắt','Thu cáp dự phòng','Nối qua mái ngõ','ranged'],
    ['Sân Bánh Răng','Kéo lại chuông','Bôi trục chuông','Lắp bánh răng dẫn','breach'],
    ['Phố Mái Ngói','Ánh đèn đổi hướng','Đổi hướng đài hiệu đường mái','Giữ đài cho tới khi nhận hồi âm','defend'],
    ['Quảng Trường Trên','Đưa lời chứng lên cao','Mở cửa gác quảng trường','Bật đèn đón người đưa tin','flank'],
    ['Phòng Truyền Tin','Tín hiệu tới hai bờ','Giữ bộ phát nguồn','Chỉnh kênh báo ở đầu cầu','defend'],
    ['Đài Hiệu Đỉnh','Chuông dự phòng','Mở còi dự phòng','Đối chiếu tín hiệu cầu','ranged'],
    ['Chân Đại Chuông','Người nghe đã đến','Giữ cáp đại chuông','Kéo chốt báo sơ tán','finale'],
  ],
  [
    ['Cầu Ven Sông','Dọn đường sơ tán','Treo đèn bờ phía tây','Treo đèn bờ đối diện','scout'],
    ['Bến Đò Cũ','Đường sang bờ','Tháo dây neo chặn lối','Nâng đèn cũ ở bến','flank'],
    ['Dốc Bờ Tây','Đón nhóm đầu','Gỡ rào ở chân dốc','Giữ điểm tập kết đến khi đoàn qua','defend'],
    ['Nhịp Cầu Gãy','Sang bằng nhịp phụ','Hạ cầu ván','Cố định cọc giữ dây','ranged'],
    ['Kho Ven Nước','Đồ cho nhóm cuối','Lấy chăn và bình nước','Mở hộp đèn dự phòng','breach'],
    ['Bến Sơ Tán Đông','Người chưa về','Giữ đèn bờ đông','Đối chiếu danh sách người đã qua','defend'],
    ['Lối Kè Nứt','Mặt cầu rung','Mở cửa ở chân kè','Đặt tín hiệu đổi hướng','flank'],
    ['Cổng Bờ Đối Diện','Kéo chuông khi trống cầu','Giữ đài đếm người','Nhả xích sơ tán cuối','finale'],
  ],
  [
    ['Buồng Tời','Mở đường ra sông','Nhả chốt đối trọng','Nhả chốt cửa sông','scout'],
    ['Giếng Đối Trọng','Dây tời căng','Khóa puli rơi','Tháo giá chặn dây','breach'],
    ['Phòng Hãm','Phanh tay quay','Nới phanh phụ','Giữ cơ cấu khi phanh hạ','defend'],
    ['Ngách Cửa Phụ','Lệnh khóa mới','Thu lệnh của đội gác','Mở rãnh dẫn xích','ranged'],
    ['Sân Đá Lòng Sông','Người trực ca cuối','Gỡ thanh chắn lối','Bật đèn báo đường lên','flank'],
    ['Buồng Hai Cần','Hai chốt cùng lúc','Giữ cần xả áp','Nhả cần khóa chính','defend'],
    ['Đường Trục Tời','Chờ tín hiệu cầu','Chỉnh đường dây tới trạm','Giữ bộ hãm khi đợi hồi âm','defend'],
    ['Cửa Sông Aether','Đến lúc mở cửa','Giữ khóa đối trọng cuối','Xác nhận lối thoát đã thông','finale'],
  ],
];

const kits = [
  [['spin', 'Quyển luyện xoay kiếm', 'Thu quyển luyện chiêu Lốc Kiếm khỏi rương ca trực'],
    ['daggers', 'Song đao của ca đổi gác', 'Thu lại cặp song đao của người gác đã bỏ vị trí'],
    ['bolt', 'Phiến thuật thiên lôi', 'Lấy lại phiến dẫn sét trong hòm cách điện'],
    ['frost', 'Bản vẽ vòng băng', 'Tìm phiến khắc vòng băng trong hòm niêm phong'],
    ['gun', 'Súng thất lạc trong hành lang', 'Thu lại súng lôi điện ở kho đèn'],
    ['sword', 'Đại kiếm trong buồng khóa', 'Lấy đại kiếm khỏi giá vũ khí bị niêm phong']],
  [null, ['spear', 'Thương của thủ kho', 'Lấy lại cây thương trong kho quân cụ'], null,
    ['mine', 'Mẫu bẫy dội âm', 'Thu cơ cấu bẫy còn nguyên kíp'], null, ['crossbow', 'Nỏ của đội khóa hầm', 'Thu chiếc nỏ bị giữ làm vật chứng']],
  [['fire', 'Lõi hỏa cầu', 'Thu lõi lửa khỏi kho phụ tùng'], null, null, ['hammer', 'Búa thông van', 'Lấy búa phá cửa từ bệ dụng cụ'], null,
    ['chain', 'Dây dẫn tia sét', 'Thu bó dây dẫn còn giữ điện Aether']],
  [null, ['heal', 'Sổ thuốc của người gác', 'Lấy sổ thuốc ở chỗ trú dưới tháp'], null, ['staff', 'Trượng của thợ chuông', 'Thu trượng đo mạch từ trạm bị chiếm'], null,
    ['ward', 'Mảnh khuôn khiên', 'Tìm khuôn khiên và kiểm tra vòng giữ lực']],
  [null, ['scythe', 'Liềm của người vét lưới', 'Lấy lại lưỡi liềm bị thu ở bến'], null, null,
    ['blink', 'Đường bước qua bóng', 'Thu phù bản ghi lối nhảy ngắn']],
  [null, null, ['relic', 'Kiếm của người giữ lời', 'Thu thanh kiếm giấu dưới đối trọng'], null, null, null,
    ['nova', 'Tâm mạch chưa vỡ', 'Thu lõi Aether trước khi cơ cấu khóa đóng']],
];

const additions = {
  scout: [], breach: ['guard'], defend: ['hound'], ranged: ['caster'],
  flank: ['hound'], finale: ['guard', 'caster'],
};
const regionThreats = ['hook', 'sapper', 'burrow', 'aegis', 'hook', 'burrow'];
const finalFoes = [
  ['guard','boss','hook','warden','boss','colossus','warden','boss'],
  ['guard','warden','sapper','warden','colossus','warden','colossus','warden'],
  ['spore','colossus','burrow','warden','colossus','warden','colossus','colossus'],
  ['guard','bell','aegis','colossus','bell','marshal','bell','bell'],
  ['hound','tide','hook','colossus','tide','marshal','colossus','tide'],
  ['guard','warden','spore','colossus','warden','marshal','colossus','marshal'],
];

export const STAGES = acts.flatMap((stages, act) => stages.map(([name, mission, left, right, pattern], leg) => {
  const index = act * STAGES_PER_ACT + leg;
  const [intro, squad, boss] = ACTS[act].waves;
  const contract = kits[act][leg];
  const formation = finalFoes[act][leg];
  const threat = regionThreats[act];
  const defense = pattern === 'defend' || pattern === 'finale' ? [left, right].findIndex(task => task.startsWith('Giữ')) : -1;
  return {
    index, act, leg, name, area: ACTS[act].name, mission,
    tasks: [left, right], defense, pattern,
    contract: contract && { item: contract[0], title: contract[1], objective: contract[2] },
    waves: [
      [...intro.slice(0, leg < 2 && act === 0 ? 2 : 3), ...additions[pattern].slice(0, 1)],
      [...squad.slice(0, leg < 4 ? 2 : 3), ...additions[pattern], ...(leg >= 2 ? [threat] : [])],
      leg === STAGES_PER_ACT - 1 ? [...boss] : [formation, ...(leg > 1 ? [intro[leg % intro.length]] : [])],
    ],
    difficulty: index / (acts.length * STAGES_PER_ACT - 1),
  };
}));

export function choiceStage(route) {
  return (route.choiceAt + 1) * STAGES_PER_ACT;
}

export function stageScene(route, stage, ending) {
  if (stage.leg === 0 && !ending) return route.scenes[stage.act][0];
  if (stage.leg === STAGES_PER_ACT - 1 && ending) return route.scenes[stage.act][1];
  if (ending) return `“${stage.mission}” đã xong. Người gác đã ghi dấu ${stage.name} vào tuyến đường.`;
  return `Chặng tiếp theo đi qua ${stage.name}. Tìm người giữ trạm để nhận nhiệm vụ “${stage.mission}”.`;
}
