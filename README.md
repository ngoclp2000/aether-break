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

Cửa hàng, rương và bảng xếp hạng dùng dữ liệu mô phỏng từ bản phác thảo. Trạng thái phiên hiện tại được lưu trong bộ nhớ và đặt lại khi tải trang.
