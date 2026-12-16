# PawPal

PawPal là thú cưng ảo cho Chrome. Bản đầu tập trung vào một người bạn dễ thương, nhắc nhở vừa phải và trò chuyện có tính cách.

## Quyết định cho MVP

- Tên sản phẩm: **PawPal**.
- Tên thú cưng mặc định: **Bông**.
- Bốn tính cách: **Động viên**, **Nhõng nhẽo**, **Mỉa mai nhẹ**, **Bình tĩnh**. Bản thử đầu dùng tính cách Động viên.
- Extension: TypeScript, Vite, Chrome Manifest V3; popup dùng React, Tailwind CSS v4 và shadcn/ui (Base UI). Mèo Bông chạy trên trang bằng content script và Shadow DOM.
- Backend dự kiến: Node.js + TypeScript; chọn nhà cung cấp model và nơi host trước khi bắt đầu phần backend.
- Lát cắt MVP: Bông hiện trên trang, nhận ra lúc người dùng nhàn rỗi, nhắc nhẹ và trả lời chat qua backend.

## Chạy trong môi trường phát triển

```sh
npm install
npm run build
```

Sau đó mở `chrome://extensions`, bật **Developer mode**, chọn **Load unpacked** và chọn thư mục `dist`.

Thêm component shadcn/ui bằng lệnh:

```sh
npx shadcn@latest add button
```

## Phạm vi hiện tại

Popup dùng React và shadcn/ui. Trên trang HTTP/HTTPS, mèo Bông chạy qua lại ở mép dưới màn hình, bấm để xem hoạt ảnh vui mừng và kéo để đổi vị trí. Chrome sẽ cảnh báo quyền chạy trên các trang web vì đây là cách để Bông tự xuất hiện trên trang.

## Ứng dụng desktop Windows

PawPal Desktop chạy Bông trên toàn desktop Windows trong cửa sổ trong suốt luôn nổi, kể cả khi chuyển workspace toàn màn hình. Mở [`desktop/README.md`](desktop/README.md) để chạy bản phát triển hoặc đóng gói app portable. Bản `.exe` đã build nằm ở `desktop/release/PawPal 0.1.0.exe`.
