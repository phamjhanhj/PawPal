# PawPal

PawPal là thú cưng ảo cho Chrome. Bản đầu tập trung vào một người bạn dễ thương, nhắc nhở vừa phải và trò chuyện có tính cách.

## Quyết định cho MVP

- Tên sản phẩm: **PawPal**.
- Tên thú cưng mặc định: **Bông**.
- Bốn tính cách: **Động viên**, **Nhõng nhẽo**, **Mỉa mai nhẹ**, **Bình tĩnh**. Bản thử đầu dùng tính cách Động viên.
- Extension: TypeScript, Vite, Chrome Manifest V3; popup dùng React, Tailwind CSS v4 và shadcn/ui (Base UI). Widget trang web dùng content script và Shadow DOM.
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

Popup hiện dùng React và shadcn/ui. Widget Bông xuất hiện trên trang HTTP/HTTPS trong Shadow DOM, có thể kéo thả và thu gọn. Chrome sẽ cảnh báo quyền chạy trên các trang web vì đây là cách để widget tự xuất hiện trên trang.
