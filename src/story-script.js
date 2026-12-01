export const PROLOGUE = 'Phố cao tin rằng những cánh cửa dưới lòng sông giữ quái vật. Đêm nay, từ sau một cánh cửa, có người gõ ba nhịp rồi gọi tên người gác.';

export const HERO_MOTIVES = {
  kael: 'Lyra gửi cho Kael danh sách một chuyến hộ tống cũ. Tên Nera ở dòng cuối. Anh nhận ra nét chữ của mình trên lệnh đưa họ đi.',
  vex: 'Một người thuê Vex lấy sổ vận hành và dặn đừng mở nó ra. Cánh cửa dẫn xuống trạm mang đúng kiểu con dấu anh từng làm giả.',
  lyra: 'Trên đường dây lẽ ra đã bị cắt, Lyra nghe một người hỏi hôm nay là ngày bao nhiêu. Cô mang theo cuốn sổ để ghi câu trả lời.',
  nera: 'Nera nhận ra các vạch khắc trên cửa. Từng phòng có một người đã hẹn sẽ chờ cô. Cô mượn đèn của người trực và quay vào.',
  iona: 'Iona nhận một túi thư bị trả lại. Ngoài bì ghi người gửi đã mất tích. Dưới đường hầm, một trong những người ấy vẫn đợi hồi âm.',
  soren: 'Lệnh cuối của ca trực bảo Soren khóa lối phụ. Ông mang chùm chìa khóa xuống trạm. Vẫn có người chưa bước qua cửa.',
};

const beats = [
  [
    'Dưới Trạm Phong Ấn, ánh đèn cuối còn sáng. Người trực tên Tâm đứng cạnh cầu dao, lắng nghe tiếng gõ từ buồng phía tây.',
    'Trên song sắt có những cái tên viết bằng than. Vệ đáp lại khi nghe gọi tên, rồi chỉ về phía lối bảo trì.',
    'Kim đồng hồ chạm vạch đỏ. Một thợ máy từng để lại vết sơn ở đó, đúng tầm mắt của người trực cuối.',
    'Ca gác đã đổi từ lâu. Tờ lệnh còn trên bàn, với một giờ khóa cửa viết đè lên giờ cũ.',
    'Ống đồng mang âm thanh đi xa hơn tiếng chân. Trong chiếc hộp cuối hành lang có sơ đồ một lối ra chưa được niêm.',
    'Những người trong buồng tự đếm xem ai đã ra. Người cuối cùng giữ tay trên cánh cửa để ai đến sau còn tìm được lối.',
    'Thang sắt chỉ đủ chỗ cho một người. Trên thành giếng, người thợ tời đã khắc tên những người ông hứa đưa lên.',
    'Đài tín hiệu sáng một lần rồi chập chờn. Hộ Vệ thức dậy khi ánh sáng chạm tới bậc cuối của sân.',
  ],
  [
    'Sau cửa kho là hai sổ danh bộ. Một sổ ghi giờ nhận người. Sổ kia dành cho những người chưa được phép trở về.',
    'Người sao lệnh đã để lại một bản thứ hai. Dưới vệt mực chìm là dấu của ca trực đêm phong ấn.',
    'Hòm triện có hai ổ khóa. Người giữ chìa vừa nghe tiếng động và đang gọi đội gác từ đầu kho.',
    'Máy sao lệnh rung đến mức bàn gỗ dịch khỏi nền. Các tờ cuối chỉ còn một lần in trước khi trục gãy.',
    'Một trang danh bộ bị xé khỏi gáy. Vết chì sót lại đủ để người quen nhận ra vài cái tên.',
    'Đồng hồ trong kho dừng trước nửa đêm. Người ghi giờ biết vì sao, nhưng cửa chốt phía sau bà đã khóa.',
    'Cửa cuốn kho chỉ mở đến ngang vai. Một lối thoát cũ được đánh dấu bên dưới lớp bụi sát nền.',
    'Người giữ bản gốc đợi ở tủ lệnh. Từ sâu trong kho, đội khóa hầm đang tiến về phía tiếng máy sao.',
  ],
  [
    'Đường ống phía đông từng đưa nước sạch lên phố. Giờ các vạch sơn chỉ hướng của một dòng nước chảy ngược.',
    'Ở hồ lắng, vết bùn mới nằm trên mốc mực nước cũ. Ai đó vừa đi qua và còn để đèn bên máng.',
    'Mỗi nhịp bơm đẩy thêm nước qua đoạn ống nứt. Thợ trạm đang giữ nhánh hồi bằng một chiếc khóa tay.',
    'Cầu dẫn nước rung theo từng nhịp máy. Chỉ khi hai chốt đóng đúng lúc, các tấm ván mới nằm yên.',
    'Bào tử che kín cửa thông gió. Đằng sau lớp lọc vẫn còn tiếng người gõ lên ống.',
    'Định quay lại nối mô tơ rồi bị chặn sau trạm bơm. Anh vẫn giữ bản vẽ thang hàng trong túi áo.',
    'Kho tời còn khô, còn lối đường ống đã ngập đến bậc thứ hai. Cả hai đều dẫn tới cùng một cửa xả.',
    'Đối trọng dưới Cửa Xả Sâu đã rời vị trí. Từ chỗ nó đứng, có thể nghe tiếng nước sông đập vào vách.',
  ],
  [
    'Trên phố cao, Yến chờ một tín hiệu từ dưới hầm. Cô đã buộc hai dây vào tháp để giữ đường truyền qua đêm.',
    'Đường cáp trong ngõ đã bị cắt sát mái. Người thợ đồng giấu đoạn dây dự phòng ở chân một ống khói.',
    'Bánh răng dẫn còn nằm cạnh trục chuông. Trên nó là dấu dầu mới, như thể người thợ vừa rời đi.',
    'Đèn mái phải quay về đúng bờ trước khi người dưới cầu nhìn thấy. Bên kia vẫn tắt đèn chờ hiệu.',
    'Ở quảng trường, vài gia đình đã mang theo thư cũ. Họ đứng sát chân cổng để nghe người đưa tin quay về.',
    'Bộ phát chỉ còn đủ lực cho một lượt truyền. Hai đầu cầu cần nhận được cùng một lời báo.',
    'Một còi dự phòng giấu dưới giá đèn. Hồi âm đầu tiên sẽ cho biết người gác bên cầu còn ở vị trí.',
    'Chuông lớn đứng im trên trục đã nóng. Dưới chân tháp, đội gác giữ lối cuối dẫn vào phòng máy.',
  ],
  [
    'Hai bờ sông còn tối. Người lái đò chỉ nhớ được vị trí bến nhờ những chiếc đèn treo ngang vai.',
    'Ở bến cũ, dây neo đã thắt nút mới. Người thợ để lại một đèn dầu bên trên bậc bị ngập.',
    'Đoàn đầu đang chờ dưới chân dốc. Họ mang theo cả những người đã kiệt sức sau đường hầm dài.',
    'Giữa hai nhịp cầu còn một khoảng trống. Đội sửa cầu cột sẵn dây vào mấy tấm ván cuối.',
    'Trong kho ven nước là chăn, bình và một hộp đèn bỏ dở. Nhóm cuối cần đến được đây trước lúc cầu rung.',
    'Bến phía đông ghi tên từng người bước xuống đò. Trong danh sách vẫn còn những dòng trống chờ người về.',
    'Vết nứt chạy từ chân kè lên đường cầu. Ai đó đặt một chiếc đèn quay ngược để báo đoàn đổi hướng.',
    'Người đếm đoàn giữ tay trên dây chuông. Ông còn chờ một dấu hiệu từ bậc cuối phía đối diện.',
  ],
  [
    'Dưới buồng tời, người thợ đã đánh dấu cần nào nhả đối trọng. Sợi xích còn căng từ phía cửa sông.',
    'Ròng rọc rơi làm lệch cả giá dây. Nếu kéo cần lúc này, xích sẽ cuốn vào trục.',
    'Phanh phụ đã nới, còn cơ cấu chính đang trượt. Người trực phòng hãm kê một thanh sắt dưới bàn đạp.',
    'Lệnh khóa mới tới qua cửa ngách. Trên mép giấy còn vệt ướt từ tay người vừa mang lệnh xuống.',
    'Dưới Sân Đá còn người trực ca cuối. Tín hiệu từ đèn trên vách là thứ duy nhất chỉ lối đi lên.',
    'Hai cần cùng rung khi nước chạm bệ xả. Người vận hành đã buộc dây đánh dấu bên nào phải giữ trước.',
    'Đường dây tới trạm lúc rõ lúc rè. Qua từng nhịp máy, người giữ trục vẫn chờ tiếng đèn hiệu trả lời.',
    'Cửa sông đã ở trong tầm tay. Tiếng xích nhấc lên giữa khoảng lặng, khi mọi người còn đợi tin từ bên kia cầu.',
  ],
];

export function chapterStory(chapter) {
  const line = beats[Math.floor((chapter - 1) / 8)]?.[(chapter - 1) % 8];
  return line ? { id: 'stage-' + String(chapter).padStart(2, '0'), line } : null;
}

export const GUIDE_REPLIES = {
  west: 'Tôi giữ đèn ở đây để họ biết còn người chờ. Mở van phía tây trước. Khi nghe ba nhịp gõ, đợi một nhịp rồi đáp lại.',
  cleared: 'Van đã mở. Nhìn dấu khắc trên cán kiếm này. Một vòng quét có thể đẩy lùi cả nhóm đang vây quanh. Thử một lần rồi theo dấu tím ra cổng.',
};
