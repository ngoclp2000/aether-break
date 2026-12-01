export const DISCOVERIES = {
  1: {
    name: 'Ba nhịp trong vách', accent: '#b1ded0', motif: 'pipe',
    hint: 'Tìm chiếc đèn ba vạch phía nam trạm. Người bảo trì dùng nó để chỉ đường về.',
    steps: [
      [925, 2331, 'lantern', 'Xem đèn ba vạch', 'Ba vạch trên chân đèn trùng với dấu trên ống đồng phía tây nam.'],
      [606, 2391, 'pipes', 'Lần theo ống đồng', 'Ống đi lên phía bắc rồi mất sau bức vách. Có vết tay trên các thùng dự phòng.'],
      [534, 2206, 'crates', 'Mở thùng của ca đêm', 'Trong thùng có tên ba người tự nhận ở lại giữ bơm. Phía sau hộc là cửa bảo trì về gần van chính.'],
    ],
    exit: [602, 1986], gate: [566, 2091, 161, 94], guards: ['slime'],
  },
  10: {
    name: 'Bản sao thứ tư', accent: '#e0c5a2', motif: 'wax',
    hint: 'Một kệ ở phía tây bắc chỗ tôi có gáy sổ bị xoay ngược.',
    steps: [
      [1986, 1594, 'shelf', 'Rút gáy sổ ngược', 'Cuốn sổ rỗng ruột. Mảnh giấy bên trong dẫn tới máy dập cũ ở phía tây bắc.'],
      [1875, 1380, 'winch', 'Đối khớp dấu dập', 'Dấu dập chỉ tủ niêm phong gần cửa phía đông bắc. Có lính lục hồ sơ ở đó.'],
      [2079, 1252, 'shelf', 'Mở tủ bản sao', 'Bản sao thứ tư ghi tên những người biến mất sau ca đêm. Tủ trượt sang bên, mở đường ra phòng phía đông.'],
    ],
    exit: [2121, 954], gate: [2095, 1091, 132, 124], guards: ['guard', 'caster'],
  },
  18: {
    name: 'Rễ giữ đường nước', accent: '#c8da90', motif: 'root',
    hint: 'Nấm mọc theo vệt ẩm ở phía đông bắc trạm. Dưới đó còn một nhánh ống cũ.',
    steps: [
      [672, 1663, 'fungus', 'Xem vệt rễ', 'Rễ bám vào đường xả bùn. Ống nối với van đồng phía đông nam.'],
      [782, 1910, 'pipes', 'Xả nhánh bùn', 'Mực nước hạ, lộ cửa thu bùn về phía đông nam. Nghe có tiếng quái động dưới đó.'],
      [954, 2080, 'drain', 'Mở cửa thu bùn', 'Tìm được dấu thợ từng cứu khu vườn bằng một đường nước phụ. Cửa này dẫn xuống sát mục tiêu phía nam.'],
    ],
    exit: [964, 2241], gate: [959, 2160, 132, 128], guards: ['spore', 'burrow'],
  },
  26: {
    name: 'Đèn cho người về muộn', accent: '#efc18f', motif: 'signal',
    hint: 'Tìm chân đèn phía đông bắc. Người trực mái từng để một bản chỉ đường ở đó.',
    steps: [
      [536, 2160, 'lantern', 'Đọc dấu đèn mái', 'Một dây tín hiệu rơi xuống hướng đông nam, gần tời kéo cờ.'],
      [668, 2252, 'winch', 'Kéo lại dây tín hiệu', 'Đèn trên vọng gác phía đông bắc đã sáng. Đội canh phát hiện tín hiệu và đang tới.'],
      [899, 2039, 'lantern', 'Kiểm tra vọng gác', 'Sổ trực ghi tuyến đèn đưa người về nhà trong đêm sơ tán. Cầu dây đã hạ sang mái kế bên.'],
    ],
    exit: [953, 1823], gate: [926, 1932, 103, 138], guards: ['guard', 'sniper'],
  },
  34: {
    name: 'Dây neo cuối cùng', accent: '#88d0d8', motif: 'rope',
    hint: 'Có dây neo mới buộc vào thùng gần bờ phía đông nam. Xem ai đã đánh dấu nó.',
    steps: [
      [544, 2322, 'barrels', 'Xem nút dây neo', 'Dây còn ướt. Vệt kéo chạy về điểm neo cũ ở phía bắc.'],
      [657, 2010, 'winch', 'Thu dây đò', 'Dây kéo hé một ván kè phía đông. Bên kia ván có thùng hàng bị bỏ lại.'],
      [960, 2070, 'crates', 'Kiểm tra thùng bên kè', 'Danh sách ghi cả những người chưa kịp qua sông. Sau tấm ván sát chân kè có cửa đi tắt lên bến.'],
    ],
    exit: [994, 1879], gate: [977, 1971, 113, 129], guards: ['hound', 'hook'],
  },
  42: {
    name: 'Nhịp của bánh tời', accent: '#9cc8e7', motif: 'rail',
    hint: 'Có một bánh tời còn chạy phía đông bắc buồng trực. Nó phát tiếng sau mỗi nhịp khóa.',
    steps: [
      [553, 1646, 'winch', 'Nghe nhịp bánh tời', 'Bánh thứ ba kẹt. Một ống dầu chạy hướng nam tới trạm tiếp dầu.'],
      [650, 1952, 'pipes', 'Nối đường dầu', 'Tời đã nhả khóa. Tìm thanh chắn nứt ở phía tây nam.'],
      [568, 2135, 'rubble', 'Gỡ thanh chắn nứt', 'Vết khắc trên thanh chắn ghi thời điểm người thợ cuối cùng đổi chiều tời. Giếng tải đã mở.'],
    ],
    exit: [668, 2304], gate: [612, 2219, 122, 143], guards: ['burrow', 'aegis'],
  },
};

export function readDiscoveries(saved) {
  return Object.fromEntries(Object.keys(DISCOVERIES).flatMap(chapter => {
    const progress = saved?.[chapter];
    return Number.isInteger(progress) && progress > 0 && progress <= 3 ? [[chapter, progress]] : [];
  }));
}

export function makeDiscovery(chapter, progress = 0) {
  const spec = DISCOVERIES[chapter];
  if (!spec) return null;
  const steps = spec.steps.map(([x, y, art, label, line], index) => ({
    x, y, art, label, line, index, squad: index === 2 ? 'discovery' : null,
  }));
  const [x, y, left, right] = spec.gate;
  const opening = 64;
  const wall = (x, width) => ({ x, y: y - 10, width, height: 20, landmark: true });
  const gate = {
    x, y, opening,
    walls: [wall(x - left, left - opening / 2), wall(x + opening / 2, right - opening / 2)],
    panel: wall(x - opening / 2, opening),
  };
  return {
    ...spec, steps, progress, gate,
    exit: { x: spec.exit[0], y: spec.exit[1] },
  };
}

export function discoveryInteraction(trail) {
  const point = trail?.steps[trail.progress];
  return point ? { kind: 'trace', point, label: point.label } : null;
}
