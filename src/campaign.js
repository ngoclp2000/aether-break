export const CHAPTERS = [
  { name: 'Trạm Phong Ấn', area: 'Khu giam giữ', waves: [
    ['slime', 'slime', 'guard'], ['guard', 'caster', 'guard'], ['boss'],
  ], loot: ['daggers', 'frost'] },
  { name: 'Hầm Hồ Sơ', area: 'Kho lưu trữ', waves: [
    ['hound', 'guard', 'caster'], ['hound', 'sniper', 'guard', 'hound'], ['warden', 'slime'],
  ], loot: ['spear', 'mine', 'crossbow'] },
  { name: 'Đường Bảo Trì', area: 'Đường ống phía đông', waves: [
    ['spore', 'hound', 'guard'], ['spore', 'sniper', 'mender', 'hound'], ['colossus', 'spore'],
  ], loot: ['fire', 'hammer', 'chain'] },
  { name: 'Tháp Chuông', area: 'Phố trên cao', waves: [
    ['sniper', 'guard', 'mender'], ['hound', 'caster', 'sniper', 'guard'], ['warden', 'mender'],
  ], loot: ['heal', 'staff', 'ward'] },
  { name: 'Cầu Ven Sông', area: 'Cổng sơ tán', waves: [
    ['guard', 'guard', 'sniper'], ['mender', 'spore', 'hound', 'sniper'], ['colossus', 'warden'],
  ], loot: ['scythe', 'blink'] },
  { name: 'Buồng Tời', area: 'Cửa chắn lòng sông', waves: [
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
  nera: {
    title: 'Những phòng bên cạnh',
    scenes: [
      ['Nera mượn đèn của người trực và đánh dấu những phòng chưa mở.', 'Cô kiểm tra từng phòng, rồi gửi người đã ra được về giếng kiểm áp.'],
      ['Nera tìm hồ sơ của nhóm từng trực cùng mình.', 'Những người biến đổi tự đọc lại tên mình cho cô ghi.'],
      ['Nera nghe cảnh báo về cầu thang phía tây và mở lối khác.', 'Cô đưa cả nhóm qua đường ống phía đông.'],
      ['Nera cần một người chuyển tín hiệu từ trạm lên tháp.', 'Cô nhờ Yến giữ một đài hiệu sáng đến khi có người báo đã qua cầu.'],
      ['Còn người đang đợi ở bến cũ khi mặt cầu bắt đầu rung.', 'Nera dừng lại đối chiếu tên trong đoàn với danh sách ở bến.'],
      ['Cơ cấu khóa lại chuyển động. Nera dẫn những người cuối rời buồng tời.', 'Trên phố cao, một người hỏi Nera họ sẽ ngủ ở đâu tối nay.'],
    ],
    choiceAt: 5, choices: ['Cùng nhóm sửa nhà trọ', 'Lập điểm đón ngoài cổng'],
    endings: ['Nera dựng lại nhà trọ cùng nhóm từng bị giam.', 'Nera lập điểm đón người trở về và cùng họ tìm chỗ ở trên phố cao.'],
  },
  iona: {
    title: 'Người đưa tin',
    scenes: [
      ['Iona xuống trạm nhận túi thư chưa gửi.', 'Cô chép lại tên người gửi để sau này tìm được gia đình họ.'],
      ['Con đường qua kho là lối ngắn nhất để đưa hồ sơ lên phố.', 'Iona tách hồ sơ thành hai túi để một bản vẫn đến nơi nếu bị chặn.'],
      ['Một trạm bảo trì có đường dây nối sang bờ đông.', 'Iona học tín hiệu của thợ trạm và thử gửi một lượt.'],
      ['Dưới tháp chuông, cô gặp những gia đình đã đợi nhiều năm.', 'Tín hiệu từ tháp tới được cả hai đầu cầu.'],
      ['Iona nhận chìa khóa buồng tời và một lá thư của nhóm cuối.', 'Tại chân cầu, cô phải chọn thứ cần đưa đến trước.'],
      ['Iona tìm đến lối chuyển thư dưới buồng tời.', 'Sau khi cuộc sơ tán kết thúc, cô quay lại quảng trường tìm người nhận.'],
    ],
    choiceAt: 4, choices: ['Đưa chìa khóa xuống trước', 'Gửi tín hiệu báo đường cho nhóm cuối'],
    endings: ['Chìa khóa tới kịp ca trực cuối. Iona mang thư tới quảng trường vào sáng hôm sau.', 'Tín hiệu giúp nhóm cuối đổi đường. Iona chuyển chìa khóa qua người gác bên bờ đông.'],
  },
  soren: {
    title: 'Chiếc khóa cuối',
    scenes: [
      ['Soren từng giữ chìa lối phụ. Đêm nay bản lệnh bảo ông khóa nốt đường đó.', 'Ông gài cửa mở đủ lâu để người trực trạm rời đi.'],
      ['Soren quay lại kho lấy bản lệnh mình từng nhận.', 'Ông tìm được chữ ký của chính mình dưới lệnh khóa đầu tiên.'],
      ['Soren theo đường ống tới gặp thợ bảo trì.', 'Hai van xả mở. Lính đổi ca nhận ra ông ở cổng phụ.'],
      ['Chỉ huy ca trực yêu cầu Soren bàn giao chùm chìa khóa.', 'Soren nghe người dưới quảng trường đọc các tên trong hồ sơ.'],
      ['Soren đứng cùng đoàn sơ tán ở chân cầu.', 'Ông đặt chìa khóa phụ vào tay một người từng bị ông chặn đường.'],
      ['Tại buồng tời, Soren nhận lệnh khóa lần cuối.', 'Lệnh đóng cửa vẫn còn trong túi ông khi người cuối rời trạm.'],
    ],
    choiceAt: 5, choices: ['Nộp cả lệnh có chữ ký của mình', 'Mang chìa khóa lên điểm đón người trở về'],
    endings: ['Soren đưa bản lệnh cho người ghi sổ và ở lại trả lời từng gia đình.', 'Soren dùng chìa khóa mở kho chứa chăn và nước trên phố cao.'],
  },

};

export function campaignEnding(choices) {
  if (choices.lyra === 1) return 'Chuông chưa reo. Cầu sập sớm và phố cao đón những người còn sống.';
  if (choices.vex === 1) return 'Sau cổng thành. Hồ sơ vẫn do hội đồng giữ và Nera ở lại với những người chưa được vào.';
  if (choices.kael === 1) return 'Lối về dang dở. Nhóm đầu đã qua cầu. Những gia đình trên phố cao vẫn tìm tên người ở đoàn cuối.';
  return 'Qua hết bờ. Cả đoàn trở về, hồ sơ được công khai. Khu ven sông chìm vĩnh viễn. Nera cùng nhóm của mình sửa lại một nhà trọ trên phố cao.';
}
