import { regionFor } from './regions.js';
import { STAGES } from './stages.js';

const chapterQuests = [
  {
    npc: 'Trực trạm Tâm', sprite: 'h_lyra', title: 'Những phòng còn khóa',
    brief: 'Hai khóa buồng giam còn nằm ở giếng kiểm áp và vọng gác. Mở được chúng, tôi mới dám bật tín hiệu vào sân Hộ Vệ.',
    report: 'Cửa buồng giam đã mở. Đợi người cuối cùng qua ngách rồi tôi sẽ phát tín hiệu.',
    locations: [['Giếng kiểm áp', 'Mở van buồng phía tây', 'well'], ['Vọng gác', 'Lấy chìa buồng phía đông', 'tower']],
    rescue: ['Lâm', 'Tôi nấp sau buồng đèn. Chỉ giúp tôi lối về chỗ trực trạm.'],
  },
  {
    npc: 'Thủ kho Mai', sprite: 'h_vex', title: 'Sổ còn nguyên dấu',
    brief: 'Bản lệnh ở hai kho. Lấy cả trang chữ ký lẫn trang giờ đóng dấu để họ khỏi chối.',
    report: 'Hai trang khớp nhau. Tôi sẽ giữ một bản sao và mở đường vào kho niêm phong.',
    locations: [['Phòng sổ cũ', 'Thu bản lệnh gốc', 'archive'], ['Kho niêm phong', 'Thu trang ghi giờ ký', 'archive']],
    rescue: ['Người chép sổ An', 'Tôi mang được danh sách mẫu. Làm ơn báo Mai rằng nó vẫn còn.'],
  },
  {
    npc: 'Thợ trạm Thu', sprite: 'h_kael', title: 'Mở lối bảo trì',
    brief: 'Đường ống vẫn ngập. Gạt hai van ở hồ lắng và trạm bơm để mở lối.',
    report: 'Áp suất xuống rồi. Tôi sẽ báo cho cả đoàn rằng lối phía đông thông.',
    locations: [['Hồ lắng', 'Gạt van xả', 'well'], ['Trạm bơm', 'Gạt van hồi', 'winch']],
    rescue: ['Thợ ống Phúc', 'Ống xả sắp vỡ. Tôi sẽ theo đường có đèn về trạm.'],
  },
  {
    npc: 'Gác chuông Yến', sprite: 'h_lyra', title: 'Tín hiệu qua phố cao',
    brief: 'Tháp chuông mất dây nối. Gắn lại dây từ hai đài hiệu để người ở cầu nhận được tin.',
    report: 'Đài nhận được tín hiệu rồi. Khi quân gác rút, chúng ta có thể kéo chuông.',
    locations: [['Đài hiệu Tây', 'Nối dây tháp phía tây', 'tower'], ['Đài hiệu Đông', 'Nối dây tháp phía đông', 'tower']],
    rescue: ['Người đưa tin Vân', 'Túi thư tôi còn nguyên. Chỉ tôi đường về tháp, tôi sẽ mang lời nhắn lên phố cao.'],
  },
  {
    npc: 'Người lái đò Bảo', sprite: 'h_vex', title: 'Dọn đường sơ tán',
    brief: 'Treo đèn ở hai bến để đoàn nhìn ra lối sang bờ, rồi báo tôi để tháo dây chắn cầu.',
    report: 'Hai bến đã có đèn. Khi dẹp xong quân chặn cầu, đoàn có thể đi.',
    locations: [['Bến Tây', 'Treo đèn sơ tán', 'dock'], ['Bến Đông', 'Treo đèn bờ đối diện', 'dock']],
    rescue: ['Em bé ở bến', 'Cháu chờ bà ở bến cũ. Chú Bảo có biết bà đã qua cầu chưa?'],
  },
  {
    npc: 'Người giữ tời Diệp', sprite: 'h_kael', title: 'Mở đường ra sông',
    brief: 'Lính hội đồng khóa hai cơ cấu. Nhả cả hai để cửa chắn không bị khóa từ một phía.',
    report: 'Hai chốt đã nhả. Tôi sẽ giữ cần điều khiển đến khi mọi người rời trạm.',
    locations: [['Khóa đối trọng', 'Nhả chốt đối trọng', 'winch'], ['Khóa cửa sông', 'Nhả chốt cửa sông', 'winch']],
    rescue: ['Người trực ca cuối', 'Tôi đã báo các phòng rời đi. Giờ chỉ tôi lối lên cầu với.'],
  },
];

// Each encounter is anchored to its own objective and alerts only its own squad.
const patrols = [
  [['guard', 'slime'], ['guard', 'caster'], ['guard', 'hound']],
  [['guard', 'hound'], ['guard', 'sniper', 'caster'], ['guard', 'hound']],
  [['spore', 'hound', 'guard'], ['guard', 'spore', 'mender'], ['hound', 'spore']],
  [['guard', 'sniper', 'caster'], ['guard', 'guard', 'mender'], ['guard', 'sniper']],
  [['guard', 'sniper', 'hound'], ['guard', 'spore', 'sniper'], ['guard', 'hound', 'sniper']],
  [['guard', 'spore', 'mender'], ['guard', 'sniper', 'hound'], ['guard', 'caster', 'hound']],
];

export function makeQuest(chapter) {
  const stage = STAGES[chapter - 1];
  const data = chapterQuests[stage.act];
  const [name, line] = data.rescue;
  const region = regionFor(chapter - 1);
  const teams = patrols[stage.act];
  const objectives = data.locations.map(([site, , kind], index) => ({
    ...region.objectives[index], name: site, action: stage.tasks[index], kind, done: false,
    defense: stage.defense === index, hold: 0, squad: `quest-${index}`, formation: teams[index],
  }));
  const contract = stage.contract ? {
    ...stage.contract, ...region.contract, name: stage.contract.title, action: stage.contract.objective,
    kind: 'archive', done: false, claimed: false, squad: 'contract', formation: teams[1],
  } : null;
  return {
    ...data, title: stage.mission, phase: 'offer', guide: region.guide, objectives, contract,
    brief: stage.leg === 0 ? data.brief : `${stage.tasks[0]}. Sau đó: ${stage.tasks[1]}. Xong cả hai thì báo lại cho tôi.`,
    report: stage.leg === 0 ? data.report : `Việc ở ${stage.name} đã xong. Khi khu vực an toàn, cổng dịch chuyển sẽ thông.`,
    rescue: { ...region.rescue, name, line, done: false, reported: false, squad: 'rescue', formation: teams[2] },
  };
}
