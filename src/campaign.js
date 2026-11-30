export const CHAPTERS = [
  { name: 'Trạm Phong Ấn', area: 'Khu giam giữ', colors: ['#1a3440', '#6adcd5'], waves: [
    ['slime', 'slime', 'guard'], ['guard', 'caster', 'guard'], ['boss'],
  ], loot: ['daggers', 'frost'] },
  { name: 'Hầm Hồ Sơ', area: 'Kho lưu trữ', colors: ['#35304a', '#a99aed'], waves: [
    ['hound', 'guard', 'caster'], ['hound', 'sniper', 'guard', 'hound'], ['warden', 'slime'],
  ], loot: ['spear', 'mine', 'crossbow'] },
  { name: 'Đường Bảo Trì', area: 'Đường ống phía đông', colors: ['#344031', '#a9d490'], waves: [
    ['spore', 'hound', 'guard'], ['spore', 'sniper', 'mender', 'hound'], ['colossus', 'spore'],
  ], loot: ['fire', 'hammer', 'chain'] },
  { name: 'Tháp Chuông', area: 'Phố trên cao', colors: ['#473348', '#f2a4cd'], waves: [
    ['sniper', 'guard', 'mender'], ['hound', 'caster', 'sniper', 'guard'], ['warden', 'mender'],
  ], loot: ['heal', 'staff', 'ward'] },
  { name: 'Cầu Ven Sông', area: 'Cổng sơ tán', colors: ['#3e342e', '#f0b36c'], waves: [
    ['guard', 'guard', 'sniper'], ['mender', 'spore', 'hound', 'sniper'], ['colossus', 'warden'],
  ], loot: ['scythe', 'blink'] },
  { name: 'Buồng Tời', area: 'Cửa chắn lòng sông', colors: ['#193944', '#8df3bb'], waves: [
    ['guard', 'spore', 'hound'], ['sniper', 'mender', 'caster', 'guard'], ['marshal', 'hound'],
  ], loot: ['relic', 'nova'] },
];

export const ROUTES = {
  kael: {
    title: 'Đường về',
    scenes: [
      ['Hồ sơ Lyra chuyển tới mang mã chuyến hộ tống cũ của Kael. Tên Nera nằm ở dòng cuối.', 'Hai nhịp ngắn, một nhịp dài vang lên sau cửa sắt. Nera đáp: “Anh còn chìa cho những phòng bên cạnh không?”'],
      ['Một người trực trạm nhờ Kael mang thư lên phố cao. Bà hỏi lá thư đầu tiên đã đến tay con mình chưa.', 'Kael tìm thấy lệnh hộ tống mình từng thi hành. Địa điểm đến bị đóng dấu đè bằng mã khu giam giữ.'],
      ['Nera lần đầu nghe sinh vật lên tiếng: “Bảo họ dừng lại. Bậc thứ ba sắp gãy.”', 'Bậc đá gãy đúng lúc đoàn dừng. Nera chỉ lối phía đông và dạy Kael tín hiệu của đội bảo trì.'],
      ['Binh lính nhận lệnh khóa cầu. Kael phải mở đường lên tháp để báo cho Lyra.', 'Người trực trạm phía đông đồng ý chuyển tín hiệu thay tiếng chuông nếu Kael phải rời cầu.'],
      ['Nhóm đầu đã lên cầu. Nera nghe tiếng nhóm cuối vọng dưới đường bảo trì.', 'Nera cầm đèn quay về phía cầu thang. Kael chỉ còn vài phút trước khi lính khóa lối.'],
      ['Lệnh khóa mới đã xuống buồng tời. Kael phải giữ lối cho Nera và những người còn lại.', 'Trên bờ, Nera tự đọc tên mình. Cô ở cùng những người từng bị giam, dù cổng thành có mở cho họ hay không.'],
    ],
    choiceAt: 4,
    choices: ['Cùng Nera đón nhóm cuối', 'Đưa nhóm đang chờ qua cầu'],
    endings: ['Nera dẫn cả đoàn ra theo lối phía đông. Tín hiệu qua trạm báo cho Lyra rằng cầu đã trống.', 'Kael kéo chuông đúng nhịp, đưa nhóm đầu sang bờ. Nhóm cuối vẫn kẹt dưới lối bảo trì khi nền đá lún.'],
  },
  vex: {
    title: 'Tên trong sổ',
    scenes: [
      ['Vex được thuê lấy sổ vận hành trước khi Lyra kịp sao chép nó.', 'Một mã trong sổ trùng với lệnh truy quét. Con dấu trên lệnh là dấu giả Vex từng làm.'],
      ['Vex đột nhập kho lưu trữ để tìm bản gốc, trước khi ca trực đổi người.', 'Lệnh truy quét được ký ba ngày trước thông báo mất tích gửi cho gia đình.'],
      ['Người vận chuyển hồ sơ bỏ chạy về lối bảo trì. Vex đi theo để lấy bản ghi giờ ký.', 'Chủ tịch đã ký lệnh khóa cửa từ trước khi hứa mở đường cho sinh vật.'],
      ['Chỉ huy ca trực giữ chìa khóa buồng tời. Ông muốn biết ai đã làm giả lệnh bắt người.', 'Vex có thể lấy chìa ngay nếu giao hồ sơ kín. Dưới quảng trường, các gia đình đang chờ nghe tên người mất tích.'],
      ['Lính hội đồng chặn điểm chuyển chìa bên cầu. Vex phải bảo đảm nó tới tay người đưa tin.', 'Chìa khóa đã sang bờ. Vex nghe người ta gọi những người trở về bằng tên trong sổ.'],
      ['Lính hội đồng tràn xuống buồng tời để thực hiện lệnh khóa. Vex giữ đường tới tay quay.', 'Người phụ nữ từng gửi thư đứng trước bàn ghi danh. Con bà nhận ra giọng bà từ cuối hàng.'],
    ],
    choiceAt: 3,
    choices: ['Đọc cả hai lệnh trước dân chúng', 'Giao kín hồ sơ để lấy chìa'],
    endings: ['Chỉ huy gửi chìa xuống buồng tời. Vex công khai cả tên mình trong hồ sơ. Người trở về có bằng chứng để được ghi danh.', 'Chìa xuống trạm sớm. Đến sáng, hội đồng vẫn giữ danh sách mất tích và nhiều người phải chờ ngoài cổng.'],
  },
  lyra: {
    title: 'Đến sáng',
    scenes: [
      ['Qua đường dây lẽ ra đã bị cắt, một người hỏi Lyra hôm nay là ngày bao nhiêu.', 'Hàng trăm cái tên nằm trong sổ vận hành. Nhiều người vẫn được ghi là đang trực.'],
      ['Lyra xuống kho tìm báo cáo đầu tiên về những người đã biến đổi.', 'Hội đồng biết họ vẫn nhớ tên và muốn ra ngoài. Biên bản đêm đó vẫn ghi quyết định giữ cửa đóng.'],
      ['Một người tình nguyện nối lời Lyra với sinh vật dưới lòng sông.', '“Lần trước ta đã chờ đến sáng. Lần này, mở cửa cho họ trước.”'],
      ['Lyra tìm đường truyền tín hiệu từ tháp chuông và lối bảo trì.', 'Chủ tịch chuyển xuống một lệnh khóa mới. Lính đã được cử vào buồng tời.'],
      ['Lyra mở cổng trạm. Một số người đi ngay, những người khác tự nguyện giữ phong ấn thêm một lúc.', 'Đoàn sơ tán qua cầu. Lyra xuống giữ một trạm và chờ tín hiệu xác nhận người cuối cùng.'],
      ['Lính hội đồng tràn vào buồng tời. Sinh vật nghe tiếng cơ cấu khóa chuyển động.', 'Cửa chắn đã trong tầm tay. Lyra nghe tiếng hiệu từ đường hầm phía đông.'],
    ],
    choiceAt: 5,
    choices: ['Chờ xác nhận cả cầu và hầm đã trống', 'Mở cửa ngay trước khi lính khóa lại'],
    endings: ['Sinh vật chờ người cuối cùng rời trạm rồi đi theo lòng sông. Cây cầu và khu ven sông chìm. Phố cao vẫn đứng.', 'Sinh vật ra được lòng sông, nhưng cầu lún khi đoàn sơ tán chưa qua hết. Phố cao tiếp nhận người sống sót trong đêm.'],
  },
};

export function campaignEnding(choices) {
  if (choices.lyra === 1) return 'Chuông chưa reo. Cầu sập sớm và phố cao đón những người còn sống.';
  if (choices.vex === 1) return 'Sau cổng thành. Hồ sơ vẫn do hội đồng giữ và Nera ở lại với những người chưa được vào.';
  if (choices.kael === 1) return 'Lối về dang dở. Nhóm đầu đã qua cầu. Những gia đình trên phố cao vẫn tìm tên người ở đoàn cuối.';
  return 'Qua hết bờ. Cả đoàn trở về, hồ sơ được công khai. Khu ven sông chìm vĩnh viễn. Nera cùng nhóm của mình sửa lại một nhà trọ trên phố cao.';
}
