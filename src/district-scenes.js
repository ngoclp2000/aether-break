// One environmental vignette per stage, arranged by campaign act.
export const DISTRICT_SCENES = [
  // The seal, its workers, and the rooms cut off during the night shift.
  ['Bàn trực ca đêm', 'dutyDesk', 'workroom', 1, 'Áo thợ vẫn treo sau bàn. Ca đêm gạch tên Định khỏi danh sách xuống hầm và ghi ba cái tên khác vào chỗ trống.'],
  ['Bản lề tháo ngược', 'holdingCage', 'chambers', -1, 'Bản lề quay về phía hành lang. Người bên trong không thể tháo cửa, nhưng thợ bảo trì có thể luồn vào từ rãnh chốt.'],
  ['Mốc áp suất đỏ', 'gauges', 'foundry', 1, 'Vạch đỏ cao hơn mực vận hành cũ. Ai đó từng chêm kim đồng hồ để ca sau tiếp tục bơm qua mức an toàn.'],
  ['Giá treo chìa kép', 'toolRack', 'court', -1, 'Một móc để chìa cổng, móc kia để chìa buồng khóa. Đội gác cuối trả lại chìa cổng rồi đem chìa buồng đi.'],
  ['Bảng dặn giữ im', 'openFrame', 'alley', -1, 'Mặt trong khung cửa bọc vải để giấu tiếng khóa. Vệt lau trên tường chỉ nơi từng treo sơ đồ thoát.'],
  ['Giường sát vách', 'evacKit', 'chambers', 1, 'Chăn được cuộn hướng ra cửa. Người trong buồng đã chuẩn bị rời đi trước khi khóa niêm phong đóng.'],
  ['Sàn nhận thang', 'hoist', 'shaft', -1, 'Rãnh sắt sâu dần về miệng hố. Tải cuối rất nặng, nhưng trong sổ điều độ chỉ ghi một đèn và bộ dây.'],
  ['Cột hộ vệ sứt góc', 'cityPier', 'court', 1, 'Mặt đá nứt ở phía sân. Đội hộ vệ đã hạ cột chắn lúc nhóm thợ vẫn còn ở bên dưới.'],

  // The working order of the archives shows exactly where evidence went missing.
  ['Bàn đọc có hai chỗ', 'readingDesk', 'archive', -1, 'Hai vết nến nằm ở hai đầu bàn. Bản lệnh cần người đọc và người kiểm, riêng tập hôm đó chỉ còn một dấu tay.'],
  ['Ngăn dành cho bản sao', 'indexDrawers', 'stacks', 1, 'Các ngăn được đánh lại thứ tự sau ca đêm. Một rãnh trống vừa khít với tập giấy đã bị rút ra.'],
  ['Máng sáp còn nóng', 'sealPress', 'workroom', -1, 'Sáp mới phủ kín dấu cũ trên cả xấp lệnh. Ở đáy máng vẫn còn một mẩu dấu mang ngày ký ban đầu.'],
  ['Bàn phân giấy ướt', 'readingDesk', 'stacks', 1, 'Tập bên trái phẳng, tập bên phải dính nước. Người sao hồ sơ đã chia chúng ra để giữ lại trang có chữ ký.'],
  ['Hộc tên bị nhổ', 'indexDrawers', 'archive', 1, 'Các dải gỗ còn vết đinh. Tên người bị nhổ khỏi ngăn theo cùng một cỡ dấu, như thể ai đó làm cả hàng trong một ca.'],
  ['Đế máy ghi giờ', 'gauges', 'workroom', -1, 'Kim nhỏ đứng trước nửa đêm. Chiếc đĩa dưới chân máy chạy sang ngày kế tiếp, đúng giờ cửa hầm bị khóa.'],
  ['Tay kéo cửa cuốn', 'hoist', 'alley', 1, 'Dây nằm phía người giữ hồ sơ. Khúc cuối bị cắt bằng dao ngay dưới tầm với của người ở hành lang.'],
  ['Tủ giữ bản gốc', 'sealPress', 'archive', -1, 'Vết sáp quanh chân tủ có hai màu. Người niêm phong lần cuối đã không dùng con dấu từng được đăng trong sổ.'],

  // Water keeps a visible record of the same network through eight locations.
  ['Bộ chia nước hồi', 'pipeBank', 'channel', 1, 'Một nhánh vặn ngược về trạm. Vạch phấn chỉ rằng các thợ có thể giữ nước trong mạch ngay khi chốt xả phía dưới đóng.'],
  ['Bậc rút bùn', 'cistern', 'basin', -1, 'Rễ quấn vào vạch nước thấp nhất. Người vét hồ từng dùng máng bùn bên hông để cứu cả luống, trước khi cửa xả bị khóa.'],
  ['Mối vá ống hồi', 'pipeBank', 'channel', -1, 'Miếng đồng lấy từ một nắp nồi ép quanh chỗ nứt. Rãnh tràn dưới chân vách dẫn nước về một bể phụ.'],
  ['Chân cầu có rãnh dây', 'scaffold', 'bridge', 1, 'Hai dây từng căng từ chốt giữ cầu tới trạm hiệu. Một dây mới được thay; dây còn lại mang vết cọ khi đoàn đi qua.'],
  ['Luống lọc qua rễ', 'filterBeds', 'garden', 1, 'Rễ giữ lại bùn xanh trong luống đầu. Phía bên kia tấm lọc, vách đá sạch đến tận vạch mực trên cùng.'],
  ['Bệ bơm của Định', 'pump', 'foundry', -1, 'Định khắc vị trí vòng đệm trên dầm. Tấm ván bên cạnh có số tải của thang hàng ở Đường Ống Đông.'],
  ['Tấm chia hai nhánh', 'sluiceWheel', 'channel', 1, 'Hai mũi khắc hướng về máng ngập và kho tời. Một đường ống nổi chạy thẳng đến Cửa Xả Sâu.'],
  ['Hốc nhận nước xả', 'cistern', 'basin', -1, 'Hai gờ trong hốc mang mực nước khác nhau. Thợ mở cửa có thể nhìn gờ thấp để biết nhánh phụ đã thông.'],

  // The high city reads as homes and trades before it reads as a battlefield.
  ['Bệ chuông thử', 'crackedBell', 'court', 1, 'Vành nhỏ mòn trước vành lớn. Người trực dùng nó thử tín hiệu mỗi sáng khi phố dưới còn chưa thức.'],
  ['Quầy cuộn dây', 'marketStall', 'alley', -1, 'Cuộn mới được giấu dưới lớp chậu sát vách. Một đầu dây kéo lên mái vẫn còn nguyên nút của người thợ đồng.'],
  ['Trục chuông tháo dở', 'hoist', 'foundry', 1, 'Vết dầu dưới hai gối đỡ còn mới. Mấy răng dự phòng được lật mặt lên để có thể lắp trong bóng tối.'],
  ['Mái ngói đổi hướng', 'roofEdge', 'roof', -1, 'Một vệt sứ sáng đứng ngược hàng. Người giữ đèn đổi vị trí tấm phản sáng để rọi sang cầu thay cho phố cũ.'],
  ['Quầy nước quảng trường', 'marketStall', 'court', -1, 'Những bình nhỏ gom trong bóng cột. Người phát nước đã để trống một lối đủ rộng cho hai người khiêng võng.'],
  ['Bàn đổi kênh', 'gauges', 'workroom', 1, 'Sợi dây thứ hai được nối thẳng qua cửa sổ hướng sông. Người truyền tin bỏ qua trạm trung chuyển lúc cầu bắt đầu rung.'],
  ['Còi có ba nấc', 'crackedBell', 'roof', 1, 'Nấc thứ ba chưa đánh bóng hết. Đó là nấc dành cho tín hiệu qua sương, được lắp thêm vào đêm cuối.'],
  ['Chân chuông rạn', 'crackedBell', 'court', -1, 'Vết rạn mở về phía dây giật. Chuông vẫn bắt được nhịp chậm để dẫn nhóm cuối, dù tai chuông đã nứt.'],

  // Evacuation preparations become landmarks that can be followed along the river.
  ['Cọc đếm đèn cầu', 'mooring', 'quay', 1, 'Mỗi cọc có một vết vôi thấp và một vết cao. Đèn được chuyển lên mốc cao khi người gác nhìn thấy nước dâng.'],
  ['Đò buộc dây kép', 'riverBoat', 'quay', -1, 'Nút đò còn mới và hai đầu dây kéo về hai cọc khác nhau. Người lái đã tính cách thả được đò từ cả hai bờ.'],
  ['Chỗ nghỉ chân dốc', 'evacKit', 'shelter', 1, 'Chăn được gấp sát vách, bình nước để phía ngoài. Dấu lõm trên chiếu đủ chỗ cho người bị thương nằm chờ đoàn.'],
  ['Kho ván cho nhịp phụ', 'scaffold', 'bridge', -1, 'Một bó ván ngắn được cưa đúng theo đoạn cầu mất. Vết dây cho thấy đã có người thử hạ chúng từ bờ này.'],
  ['Kiện chăn chưa buộc', 'evacKit', 'shelter', -1, 'Gói khô nhất nằm trên giá cao. Người giữ kho đã nhường phần chăn của mình cho chuyến đò cuối.'],
  ['Bàn nhận người qua sông', 'dutyDesk', 'quay', 1, 'Nửa trong sổ liệt kê chỗ ngủ, nửa ngoài ghi các tên chưa đến. Có người đợi tới cuối ca và chưa điền cột của mình.'],
  ['Khe đá dưới bậc kè', 'reedBank', 'quay', -1, 'Bùn ở dưới khe đã khô, còn nóc khe ẩm. Một tấm ván nằm ngược hướng nước, dấu hiệu có người từng dùng lối này.'],
  ['Cột chốt xích cuối', 'cityPier', 'bridge', 1, 'Cột còn hai đường cọ từ xích. Đường sâu hơn nằm phía đường về, để người trực giữ nhịp cầu tới lúc không còn ai bên kia.'],

  // The river gate is a system of linked mechanical rooms, not isolated locks.
  ['Giàn thử đối trọng', 'hoist', 'shaft', 1, 'Một hòn thử nhỏ còn trên sàn. Người điều tời từng kéo đầu bên kia xuống từng nấc để phanh không giật.'],
  ['Thanh dẫn qua giếng', 'scaffold', 'shaft', -1, 'Đường dầu vào giếng vẫn ấm. Ai đó đã thay mỡ ở bánh đầu để cụm tời giữ được nhịp khóa thêm một ca.'],
  ['Nêm hãm dính bụi sắt', 'furnaceMouth', 'foundry', 1, 'Chốt hãm mang vết kéo mới ở tay phụ. Người thợ nới chốt ở đó để tải lớn hạ xuống chậm hơn.'],
  ['Bệ đặt lệnh khóa', 'dutyDesk', 'alley', -1, 'Giấy lệnh đặt lên trên dấu phấn mở cửa. Mép giấy có vết rách từ một người từng giằng nó khỏi cọc.'],
  ['Mốc leo lên từ lòng sông', 'cityPier', 'court', 1, 'Mặt ngoài cột còn vết dép bùn. Đèn báo hạ thấp một nấc để soi những người leo từ dưới mép nước.'],
  ['Hộp nối hai cần', 'sluiceWheel', 'workroom', -1, 'Một cần nối vào đường xả, cần kia nối thẳng đến ngàm khóa. Dây dẫn mang hai vạch màu để tay trực khỏi gạt nhầm.'],
  ['Ray truyền lực', 'pipeBank', 'shaft', -1, 'Dây hồi âm buộc song song với ray, đủ xa để không mắc vào răng tời. Một nút trống đánh dấu chỗ đợi tín hiệu.'],
  ['Gờ đá giữ cửa sông', 'openFrame', 'basin', 1, 'Ở chân khung có nhiều vết đục cũ bên dưới lớp đá mới. Người dựng cửa thời đầu chừa sẵn một ngàm mở từ phía thành phố.'],
].map(([title, art, plan, side, line]) => ({ title, art, plan, side, line }));

export function readSceneNotes(saved) {
  return new Set((Array.isArray(saved) ? saved : []).filter(chapter =>
    Number.isInteger(chapter) && chapter >= 1 && chapter <= DISTRICT_SCENES.length));
}
