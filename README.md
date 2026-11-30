# AETHER BREAK

Repo khởi đầu cho game hành động pixel 2D chạy trên trình duyệt. Game mẫu lấy giao diện, sprite và cơ chế combat từ bản phác thảo `ai_studio_code.html`.

## Chạy game

Cần Node.js 20.19+ thuộc nhánh 20 hoặc Node.js 22.12+.

```bash
npm ci
npm run dev
```

Mở địa chỉ Vite in trong terminal. Để kiểm tra bản build, chạy `npm run build` rồi `npm run preview`.

## Chơi thử

Chọn nhân vật và trang bị ở sảnh, chọn ải trong bản đồ rồi bấm nút bắt đầu. Vượt đợt quái để chọn nâng cấp, sau đó đánh boss. Thanh phía trên cho phép mở trực tiếp chín màn hình của bản phác thảo.

| Thao tác | Bàn phím |
| --- | --- |
| Di chuyển | W, A, S, D |
| Tấn công | Giữ J |
| Lướt | Space |
| Đổi vũ khí | Q |
| Kỹ năng 1 và 2 | E và R |
| Tuyệt kỹ | F |

Trên màn hình cảm ứng, dùng joystick và các nút trong trận.

## Mã nguồn

- `index.html` chứa bố cục chín màn hình.
- `src/main.js` xử lý điều hướng, trang bị, combat Canvas 2D và điều khiển.
- `src/game-data.js` chứa chỉ số nhân vật, vũ khí và kỹ năng.
- `src/sprites.js` dựng sprite từ các ma trận pixel.
- `src/styles.css` và `tailwind.config.cjs` chứa kiểu dáng và cấu hình giao diện.

Cửa hàng, rương và bảng xếp hạng dùng dữ liệu mô phỏng từ bản phác thảo.

## Combat tại Trạm Phong Ấn

- Kael đổi giữa **Xung kích** và **Phản công** ở sảnh. Space hoặc nút phòng thủ thực hiện hành động của thế đánh đã chọn.
- Giữ J hoặc nút đánh để nối chuỗi ba đòn cận chiến. Đòn thứ ba ra chậm hơn, đẩy lùi mạnh và xuyên khiên. Di chuyển để hướng đòn. Khi đứng yên, nhân vật ưu tiên mục tiêu gần trong tầm.
- Xung kích gây sát thương một lần lên mỗi mục tiêu trên đường lướt. Phản công có cửa sổ đỡ chuẩn 8 nhịp ở 60 Hz. Đỡ chuẩn cường hóa đòn cận chiến kế tiếp trong khoảng hai giây, còn đỡ muộn giảm sát thương.
- Ba đợt địch gồm slime, lính khiên, pháp sư bắn xa và Hộ vệ Trạm Phong Ấn. Vùng quạt báo đòn gần, đường mảnh báo đạn phép và dải rộng báo đường lao của boss.
- XP trong trận mở lựa chọn buff. Khi trận kết thúc, vàng và XP hành trình được cộng theo kết quả. Vàng nâng vũ khí hoặc kỹ năng trong kho. Cấp hành trình tăng máu tối đa, tối đa thêm 50 máu.
- Vàng, XP, cấp đồ và bộ trang bị được lưu trên trình duyệt. Cửa hàng và bảng xếp hạng vẫn là bản mô phỏng.

`src/combat.js` chứa thông số, đội hình địch và hình học hitbox. `src/arena.js` vẽ nền trạm. Canvas 2D chạy combat ở 60 nhịp mô phỏng mỗi giây, còn Vite và Tailwind phục vụ phần dựng và giao diện. Phaser phù hợp nếu các ải sau cần hệ thống scene, tilemap và pipeline asset dùng chung.
