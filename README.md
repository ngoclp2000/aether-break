# AETHER BREAK

Game hành động RPG pixel 2D chạy trên trình duyệt. Chiến dịch **Bí mật bị chôn** kể lại đêm phong ấn sắp vỡ qua Kael, Vex và Lyra. Nera, Iona và Soren có các tuyến phụ chơi được ngay tại sảnh.

## Chạy game

Cần Node.js 20.19+ thuộc nhánh 20 hoặc Node.js 22.12+.

```bash
npm ci
npm run dev
```

Chạy `npm run build` để dựng bản phát hành, rồi `npm run preview` để kiểm tra đầu ra.

## Chiến dịch

Chọn nhân vật ở sảnh hoặc vào Bản đồ để chọn ải. Mỗi tuyến có 48 ải chia trong sáu hồi, lời dẫn trước và sau trận, cùng một quyết định làm thay đổi đoạn kết của nhân vật. Nhật ký lưu các đoạn kết và hiển thị kết cục chung khi hoàn thành ba tuyến chính. Các tuyến dùng chung địa điểm và kho đồ, còn tiến độ mở ải được lưu riêng.

Mỗi ải là một khu 2560 × 2720 với camera bám nhân vật, ba đến năm cụm địch tự do chọn thứ tự, minimap và một điểm boss. Mỗi ải có NPC, địa điểm và nhiệm vụ riêng. Có ải chỉ xử lý một điểm, ải mở chốt theo thứ tự, ải truy kích, ải nối tín hiệu tính giờ và ải phòng thủ. Mỗi mục tiêu và điểm giải cứu có đội canh riêng. Hạ cả đội để mở tương tác tại chỗ. Hoàn thành, quay lại báo NPC và dẹp các cụm địch để mở boss. NPC hộ tống đi theo đường nhân vật đã đi và phải tới trạm trước khi báo nhận vàng và mảnh Aether. Qua ải, chọn ra cổng dịch chuyển, tới cổng tím cạnh điểm boss và nhấn X để sang khu kế tiếp. Cổng đầu khu cho phép quay lại khu trước. Dẹp xong một cụm hồi 24% máu tối đa. Quái phát hiện nhân vật ở gần và có thể bỏ đuổi. Các khu có vật cản và động vật nhỏ di chuyển riêng.

Ba ải đầu dạy cơ chế ngay trong nhiệm vụ. Mở van ở Trạm Phong Ấn và báo Tâm để học Lốc Kiếm. Dãy Xà Lim có cổng chính và lối bảo trì, với đội canh khác nhau trước khi hộ tống Vệ. Lò Kiểm Áp kết bằng Gác Van Đồng. Dùng đòn cuối chuỗi hoặc Lốc Kiếm phá khiên. Khi vào trận, game giữ một điểm thử lại trong lượt chơi, bao gồm vũ khí đang cầm và các hiệu ứng lên cấp đã chọn.

Tám ải đầu có điều kiện vượt màn riêng. Trạm Phong Ấn mở đường sau khi báo NPC, Dãy Xà Lim yêu cầu đưa Vệ về trạm, Hành Lang Câm cho phép dụ lính rời chốt rồi lấy sơ đồ và thoát, còn Sân Hộ Vệ có cột choáng dùng một lần. Các trại địch trong hồi đầu có thể đi vòng để đổi đường. Nước làm quái ướt để Vòng Băng đóng băng quái thường. Song Đao gây thêm sát thương lên địch vừa vỡ khiên. Hộ tống Vân ở ải 25 mở lối đò tắt ở ải 33.

Ở ải 22, đưa thợ máy Định về Trạm Bơm Cũ để nhận Lõi Dội Va cho búa Soren và mở thang hàng ở ải 23. Trong Đường Ống Đông, giữ nhánh xả hoặc dẹp Lối kho tời. Nhánh xả cho phép dùng nước ngắt đòn của Khối Đá ở ải 24. Lối kho tời thưởng Dây Cung Xuyên Tuyến cho Iona và thêm một Trụ Khiên hộ vệ boss. Có thể chơi lại ải 23 để đổi lối của nhân vật đang chơi. Bản vẽ đã nhận dùng chung, có thể lắp hoặc tháo ở Túi đồ.

Địch trong cùng cụm báo động cho nhau và chia lượt tấn công. Lính Móc dùng đường kéo có báo trước. Mọt Đá tránh phần lớn sát thương trong lúc chui đất nhưng hở sau khi trồi lên. Thợ Mìn đánh vào vị trí đã đánh dấu. Trụ Khiên truyền hộ thuẫn qua một đường nối. Đòn xuyên có thể phá hộ thuẫn, còn đòn mạnh ngắt niệm hỗ trợ.

Sáu boss có ba pha ở các ngưỡng 65% và 30% máu. Đòn vòng cho phép né vào tâm hoặc ra ngoài, đòn theo làn có khoảng trống ở giữa, còn đòn dội có các điểm nổ trễ. Thanh vàng trên quái báo thời gian sơ hở sau đòn nặng. Các vùng báo của kỹ năng mới dùng cùng hình học với phần tính trúng đòn.

## Thử thách nhân vật

Sau khi một nhân vật vượt ải 3, 6 hoặc 8, vào Nhật ký để mở lần lượt thử thách của Soren, Nera và Iona. Mỗi trận dùng trang bị cấp 1 cho mượn. Hoàn thành để nhận huy hiệu trong Nhật ký và lưu thời gian tốt nhất trên trình duyệt.

## Điều khiển

| Thao tác | Bàn phím |
| --- | --- |
| Di chuyển | W, A, S, D |
| Tấn công | Giữ J |
| Lướt hoặc đỡ | Space |
| Đổi vũ khí | Q |
| Hai kỹ năng | E, R |
| Tuyệt kỹ riêng | F |
| Tương tác NPC hoặc vật thể | X |
| Tạm dừng | Esc |

Nhạc nền dùng các bản phối chiptune phát trực tiếp qua Web Audio, đổi theo menu, khu vực, ải và pha boss. Nhạc bắt đầu sau tương tác đầu tiên. Chỉnh riêng nhạc nền và hiệu ứng trong mục Âm thanh ở Sảnh hoặc menu tạm dừng. Đặt thanh về 0 để tắt. Trên điện thoại, xoay ngang để chơi. Game tạm dừng khi thiết bị xoay dọc. Trên cảm ứng, dùng joystick trái để di chuyển. Giữ và kéo nút đánh để vừa đánh liên tục vừa xoay hướng. Với chiêu định hướng, kéo nút chiêu rồi thả để tung theo mũi tên trên sân. Hỗ trợ ngắm ưu tiên mục tiêu gần hướng đang đẩy joystick. Khi thả joystick, chiêu giữ hướng cuối. Có thể tắt hỗ trợ trong bảng tạm dừng. Kael đổi thế Xung kích hoặc Phản công tại sảnh. Vex gây thêm sát thương từ sau lưng và khi đặt bẫy. Lyra gây thêm sát thương với các chiêu băng, sét và Aether.

## Tiến trình và trang bị

Lần vào ải đầu, người chơi có thể theo hướng dẫn của Trực trạm Tâm. Hướng dẫn phản hồi khi di chuyển, nói chuyện, dọn quái, mở van, nhận kỹ năng và đi qua cổng. Có thể bỏ qua ở bất kỳ bước nào hoặc chơi lại bằng nút **Hướng dẫn** ở Trạm trú. Hồ sơ đang chơi có thể dùng nút này để mở tour.

Mỗi nhân vật có lời mở đầu riêng. Cả 48 ải có lời dẫn khi đọc màn giới thiệu hoặc khi đi qua cổng. Các cuộc nói chuyện đầu chiến dịch có thể nghe lại. Tùy chọn **Tự phát lời dẫn** tắt phát tự động. Kịch bản nằm trong `src/story-script.js`. Giọng tiếng Việt được tổng hợp bằng Piper `vi_VN-vais1000-medium`, từ bộ dữ liệu VAIS-1000 theo CC BY 4.0. [Thông tin mô hình](https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD) · [Giấy phép CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Hạ quái, xử lý mục tiêu và vượt ải để nhận XP. Cấp, máu tối đa, hệ số sát thương và nội tại được lưu riêng cho sáu nhân vật, kể cả khi quay lại sảnh hoặc sang ải khác. Mỗi hai cấp được chọn một nội tại. Bản đồ hiện cấp đề xuất theo ải, còn đi lại ải thấp nhận ít XP hơn khi cấp nhân vật đã cao. Thử thách dùng nhân vật và trang bị chuẩn để giữ điều kiện so thời gian. Hồ sơ có trước bản này được chuyển cấp theo tiến độ từng tuyến và XP hành trình cũ của nhân vật đang chọn.

Trang bị nâng cấp dùng vàng và mảnh Aether. Các món mở khóa qua nhiệm vụ dùng chung, còn bộ đang lắp lưu riêng theo nhân vật. Túi đồ hiện sát thương, hồi chiêu, hồi máu hoặc lượng khiên theo cấp món. Tuyệt kỹ mở khi báo nhiệm vụ ải 8 của tuyến đó.

Trên cảm ứng, giữ joystick để di chuyển đồng thời chạm hoặc kéo nút chiêu bằng ngón khác. Đánh thường giữ để đánh tiếp, kéo để đổi hướng. Chiêu bấm gần cuối đòn hiện tại chờ tới khi có thể tung. Kỹ năng nặng và thế đỡ giảm tốc, còn đòn thường vẫn cho di chuyển.

Đội hình được phối theo khu vực và vị trí nhiệm vụ. Các ải thay phiên giữa truy đuổi, hộ tống, thoát qua cửa phụ, nối tín hiệu có hạn giờ, giữ điểm qua tiếp viện, đấu chỉ huy và đánh boss. Nhiệm vụ trang bị vẫn có đội canh riêng.

Tham khảo cách giữ nhiều con trỏ trong [Phaser Examples](https://github.com/phaserjs/examples/blob/master/public/3.86/src/input/multitouch/two%20touch%20inputs.js), bảng XP và trạng thái nhiệm vụ của [FLARE](https://github.com/flareteam/flare-game/tree/master/mods/empyrean_campaign) và mốc phát sự kiện trên timeline của [Godot](https://docs.godotengine.org/en/stable/tutorials/animation/animation_track_types.html#call-method-track). Dáng và sprite hiệu ứng từ [Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge) của dự án được ghép với vệt chém, sét và vệt đạn phát đúng nhịp gây sát thương.

## Hình ảnh và bản đồ

Bộ hình Aether Break được làm riêng. Các sprite được đóng thành atlas WebP trong `public/art/`. Ngoài nền và đạo cụ biến thể theo seed, cả 48 ải có một cụm cảnh soạn riêng với công trình, vật dụng và ghi chép gắn với nơi đó. Đứng gần để đọc bằng nút tương tác hoặc phím X. Mục **Ghi chép hiện trường** trong Nhật ký lưu những ghi chép đã tìm thấy. Nước, đèn, dấu niêm và bánh răng phản hồi khi hoàn thành mục tiêu.

Ven đường và giữa các tuyến có thêm cụm công trình theo từng hồi, như bệ van, kho hồ sơ, mái hiên và bến gỗ. Các đoạn nối có chi tiết nền thấp để giữ đường đi dễ nhìn. Bản đồ chừa khoảng quanh mục tiêu, chỗ giao tranh và cửa bảo trì khi đặt vật cản.

Đường ống, cọc đèn và vệt dây dẫn từ đường chính đến các phòng, bến và trạm. Ở các ải 1, 10, 18, 26, 34 và 42, hỏi NPC về **Lối phụ** để tìm manh mối đầu tiên. Đọc từng dấu tích và dẹp đội canh sẽ nhả chốt cửa trên bản đồ. Có thể đi qua cửa theo hai chiều, kể cả khi dẫn NPC. Trạng thái cửa và phát hiện được lưu khi quay lại ải.

[Kenney Tiny Dungeon](https://kenney.nl/assets/tiny-dungeon), [Tiny Swords của Pixel Frog](https://pixelfrog-assets.itch.io/tiny-swords) và [LPC Tile Atlas](https://opengameart.org/content/lpc-tile-atlas) là các kho tham khảo. Bộ hình trong game dùng atlas riêng.

Để thay atlas, chuẩn bị sheet pixel art lưới đều với nền magenta `#FF00FF`, sửa danh sách trong `scripts/art-layouts.json`, rồi tách nền và đóng atlas bằng Pillow.

```bash
python3 scripts/pack-art.py heroes.png scripts/art-layouts.json public/art/heroes.webp --group heroes
```

Các nhóm còn lại là `foes`, `props`, `residents` và `extras`. Có thể thêm tọa độ `boxes` cho từng sprite nếu sheet cần cắt lệch lưới. Mỗi nhân vật chơi được có một atlas đứng và bước riêng, với ba hàng nam, đông, bắc. Hướng tây lật hàng đông. Mỗi hàng gồm dáng đứng, bước chân thứ nhất, dáng chuyển chân và bước chân thứ hai. Trong trận, khung bước tiến theo quãng đường nhân vật thật sự đi được.

```bash
python3 scripts/pack-art.py kael-walk.png scripts/hero-walk-layout.json public/art/walk-kael.webp
python3 scripts/pack-art.py utility-sheet.png scripts/district-layouts.json public/art/utility.webp --group utility
```

Hai nhóm công trình mới là `utility` và `district`. Danh mục và ghi chép theo ải nằm trong `src/district-scenes.js`. Bố cục phòng, vị trí đạo cụ và lớp phản hồi nằm trong `src/district-design.js` và `src/district-art.js`.

[Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge) có thể chuẩn bị hướng nhìn, dáng và clip động tác từ một sprite gốc. Để đóng file PNG atlas trong suốt của Forge, đặt `keys` theo tên khung Aether Break cần, điền `grid` hoặc `boxes` theo vị trí khung xuất ra, rồi chạy `pack-art.py` với `--transparent`. Chọn `frame` bằng kích thước ô nguồn và `padding: 0` để giữ nguyên điểm đặt chân và bảng màu. Thời lượng và mốc sự kiện trong `animation.json` của Forge cần ánh xạ vào hệ thống animation của game nếu dùng cho đòn đánh hoặc chiêu mới.

### Thư viện sprite từ Agent Sprite Forge

Toàn bộ atlas xuất bản đi qua `assemble_frames.py` của [Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge). Dáng mới, biểu tượng trang bị, chiêu, hiệu ứng và đạo cụ dùng ảnh ImageGen làm đầu vào. `generate2dsprite.py` tách nền. `scale_frames.py` căn điểm chạm đất cho các dáng quái. Sáu nhân vật có thêm dáng ra đòn ngang. Sáu NPC có dáng cử động. Cả 18 loại quái và boss có clip chuẩn bị và tung đòn. Hiệu ứng và hoạt ảnh dùng nhịp combat sẵn có để đồng bộ khung hình với sát thương.

Nhóm sprite và mã băm atlas nằm trong `public/art/forge-library.json`. Dùng Agent Sprite Forge tại commit `25203d03900b46b444bdd72a75768c33d1895ad6`, Python 3.10 trở lên, NumPy, Pillow và SciPy. Thay `FORGE` bằng đường dẫn checkout. Lệnh sau tách các khung đã căn từ atlas rồi ráp lại và kiểm tra pixel.

```bash
python scripts/forge-atlases.py "$FORGE" repack
```

Khi có sheet mới, dùng lệnh `sheet` cùng tên bộ khung trong `art-source/forge-sheets.json`, rồi dùng `pack` để xuất atlas đúng nhóm. Nguồn combat đã căn nằm trong `art-source/forge-combat/`. Thay `OUTPUT` bằng thư mục xuất mới khi đóng lại clip.

```bash
python "$FORGE/skills/generate2dsprite/scripts/build_animation_clips.py" \
  --manifest art-source/forge-combat/clips.json --output-dir "$OUTPUT" --strict
python scripts/import-forge-combat.py "$FORGE" "$OUTPUT"
python scripts/forge-atlases.py "$FORGE" repack
```

Script nhập gọi tiếp `assemble_frames.py` của Forge, kiểm tra WebP giữ nguyên pixel và ghi lại revision cùng mã băm khung trong `public/art/forge-combat-source.json`.

## Mã nguồn

- `src/campaign.js` chứa sáu hồi, hội thoại và kết thúc. `src/stages.js` chứa 48 ải, mục tiêu và nhiệm vụ trang bị. `src/encounters.js` và `src/expedition.js` chứa đội hình theo khu vực và điều kiện hoàn thành.
- `src/game-data.js` chứa nhân vật, vũ khí và kỹ năng.
- `src/combat.js` chứa thời gian ra đòn, cấu hình địch và hình học hitbox.
- `src/sprites.js` và `src/arena.js` dựng sprite và nền đấu trường.
- `src/main.js` kết nối giao diện, tiến trình và vòng lặp Canvas 2D ở 60 nhịp mô phỏng mỗi giây.

Canvas 2D đảm nhiệm combat. Vite và Tailwind phục vụ phần dựng và bố cục.

Hồ sơ mới bắt đầu ở ải 1 với cấp 1. Game tiếp tục dùng ô lưu hiện tại để giữ tiến độ và trang bị đã kiếm.
