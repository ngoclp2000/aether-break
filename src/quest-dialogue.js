const localVoices = [
  'Hồi trước, mỗi buồng chỉ có một số. Tôi chép tên người vào sổ riêng để biết mình đang mở cửa cho ai.',
  'Lệnh gốc được giữ ở đây, còn bản sao đưa lên phố cao. Có những cái tên chỉ xuất hiện trên một bản.',
  'Đường ống vốn dẫn nước sạch lên phố. Sau đêm niêm phong, người ta cho dòng nước chảy ngược xuống hầm.',
  'Chuông lớn từng gọi thợ đổi ca. Giờ bọn tôi dùng nó báo cho cả phố biết lúc nào nên rời nhà.',
  'Người gác trên cầu đếm từng chuyến đò. Tôi đếm người. Hai con số ấy đã lệch từ chuyến đầu.',
  'Tay quay ở cửa sông đã được thay ba lần. Vết khắc của thợ cũ vẫn nằm ở mặt dưới cần tời.',
];
const scenes = {
  1: ['Tôi còn nghe tiếng gõ từ buồng phía tây. Giúp tôi mở đường vào xem.', 'Có người gõ ba nhịp, rồi đợi. Tôi đáp lại bằng cán đèn để họ biết ngoài này còn người.'],
  2: ['Vệ vẫn ở trong dãy buồng. Cổng chính gần hơn, còn lối bảo trì ít lính hơn. Mở một lối rồi đưa Vệ về đây.', 'Vệ nhận ra từng người qua tiếng bước chân. Khi hành lang im hẳn, cậu ấy lại bắt đầu gọi tên.'],
  3: ['Kim áp suất cứ nhích lên. Nếu bơm chính vỡ, Gác Van Đồng sẽ chặn chúng ta ở lối ra.', 'Thợ cũ để lại vạch sơn trên ống. Màu đỏ là mực nước của lần họ suýt mất cả trạm.'],
  4: ['Đội gác vừa đổi ca. Tôi cần xem lệnh để biết ai giữ chìa khóa.', 'Họ đổi tuyến đi sau khi có người thử đếm nhịp còi. Tờ lệnh mới chỉ viết tay.'],
  5: ['Sơ đồ ở trong hộp của lính gác. Lấy được nó thì ra cửa phụ.', 'Ống đồng chạy dọc hành lang. Thợ bảo trì từng gõ vào đó để báo nhau từ phòng này sang phòng kia.'],
  6: ['Nhóm cuối đang chờ phía sau cửa cách ly. Họ cần thời gian để ra hết.', 'Nước bắt đầu tràn từ ca trước. Ai vượt qua cửa cũng để lại dấu ủng ướt trên nền.'],
  7: ['Có hai cách lên. Làm thông thang kiểm tra hoặc khởi động tời.', 'Thang được đóng cho một người đi. Tời mới là thứ có thể đưa cả nhóm lên cùng một chuyến.'],
  8: ['Bên kia cửa là Hộ Vệ. Đưa nó vào vòng sáng, rồi bật cột phong ấn.', 'Cột phong ấn còn sáng vì nó ăn điện từ mạch dưới sàn. Chúng ta chỉ còn đủ một lần kích hoạt.'],
  22: ['Định còn mắc kẹt phía sau trạm bơm. Khởi động mô-tơ rồi đưa anh ấy về.', 'Định từng dùng búa để nghe chỗ rỗng trong ống. Bản vẽ anh ấy giữ được làm từ cái búa đó.'],
  23: ['Đường ngập hoặc kho tời đều tới Cửa Xả Sâu. Tôi chỉ cần bạn mở được một lối.', 'Kho tời có lối đi khô, nhưng lính gác đã dồn thùng hàng thành hành lang hẹp. Đường ống thì còn ngập từ đêm trước.'],
  24: ['Mở hai chốt rồi về báo tôi. Khối Đá đang nằm ngay dưới cửa xả.', 'Khối Đá vốn là đối trọng giữ cửa. Đêm nó đứng dậy, nước sông tràn qua khe dưới chân nó.'],
};

export function guideLines(chapter, stage) {
  return scenes[chapter] ?? [`Tôi cần người lo việc ở ${stage.name}. Bạn muốn nghe rõ đường đi trước không?`, localVoices[stage.act]];
}

export function fieldHint(quest) {
  const remaining = quest.objectives.filter(point => !point.done);
  if (quest.phase === 'return') {
    if (quest.expedition?.goal === 'rescue' && !quest.rescue.done) {
      return `Hạ đội canh, tìm ${quest.rescue.name} rồi dẫn về đây. Người được hộ tống sẽ bám đường bạn đi.`;
    }
    if (quest.expedition?.goal === 'extraction') return 'Đến cửa rút lui được đánh dấu vàng trên bản đồ nhỏ.';
    return 'Quay lại báo với tôi để mở chặng sau.';
  }
  if (quest.phase === 'reported') return 'Xem nhắc việc phía trên. Khi lối mở, cổng tím sẽ dẫn sang khu tiếp theo.';
  const notes = {
    simple: 'Xử lý đội canh trước khi dùng cơ cấu.',
    sequence: 'Mở các điểm theo đúng thứ tự trên bản đồ.',
    hunt: 'Tìm dấu đỏ và hạ hết đội tuần ở đó.',
    relay: `Bật điểm sau trong vòng ${quest.relaySeconds} giây.`,
    defend: 'Ở trong vòng sáng khi giữ điểm. Hạ tiếp viện để bộ đếm chạy tiếp.',
  };
  return `${remaining.map(point => point.action).join('. ')}. ${notes[quest.mode]}`;
}
