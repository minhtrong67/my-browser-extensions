<div align="center">

<img src="icons/icon128.png" alt="SmartShot" width="96" height="96" />

# SmartShot — Chụp Màn Hình

**Chụp vùng hiển thị, toàn trang hoặc vùng chọn và lưu thành ảnh PNG.**
Miễn phí, mã nguồn mở, xử lý 100% trên máy.

![Version](https://img.shields.io/badge/version-1.5.0-0060AB)
![Manifest](https://img.shields.io/badge/Manifest-V3-0060AB)
![Design](https://img.shields.io/badge/design-Material%203%20Expressive-0060AB)
![License](https://img.shields.io/badge/license-MIT-0060AB)

[English](README.md) · [Tiếng Việt](README.vi.md)

</div>

---

## Ảnh minh hoạ

| Chụp · Sáng | Cài đặt · Sáng | Chụp · Tối · Tiếng Việt | Cài đặt · Tối · Tiếng Việt |
|---|---|---|---|
| ![Popup](screenshots/popup-light.png) | ![Settings](screenshots/settings-light.png) | ![Popup dark](screenshots/popup-dark-vi.png) | ![Settings dark](screenshots/settings-dark-vi.png) |

## Tính năng

- **Chụp**: vùng hiển thị, toàn trang (tự cuộn và ghép liền mạch), vùng chọn có hiển thị kích thước. Ảnh PNG được lưu thẳng vào thư mục Downloads mặc định.
- **Phím tắt**: `Alt+Shift+V` vùng hiển thị, `Alt+Shift+F` toàn trang, `Alt+Shift+S` vùng chọn (đổi tại `chrome://extensions/shortcuts`; popup luôn hiển thị phím hiện tại).
- **Ảnh chụp gần đây**: 10 ảnh mới nhất kèm ảnh thu nhỏ; bấm vào để **hiện tệp trong thư mục**. Nút **Xoá** có thông báo **Hoàn tác**.
- **Cài đặt** (ngay trong popup): chủ đề Sáng/Tối/Hệ thống, ngôn ngữ English/Tiếng Việt/Hệ thống, lối tắt tới trang phím tắt, mục Giới thiệu gồm phiên bản, tác giả **minhtrong67** và AI hỗ trợ **Claude Sonnet 5.5**.
- **Thiết kế**: Material 3 Expressive (màu tonal, hình dạng biến đổi, chuyển động lò xo), dùng font hệ thống, icon Material Symbols.
- **Riêng tư**: không theo dõi, không gọi mạng, quyền tối thiểu.

## Cài đặt

1. Tải `download/SmartShot-Setup.zip` và giải nén vào một thư mục cố định.
2. Mở `chrome://extensions`, bật **Chế độ nhà phát triển**.
3. Chọn **Tải tiện ích đã giải nén** và trỏ tới thư mục vừa giải nén.
4. Ghim SmartShot lên thanh công cụ.

> Yêu cầu Chrome / Edge / Brave **109+**.

## Phát triển

```bash
npm install
npm run build:assets   # icon Material Symbols, icon extension
npm run pack           # đóng gói zip
```

## Hạn chế đã biết

- Trang cuộn bên trong một khung con (không phải cuộn cả trang) chỉ chụp được một khung hình.
- Không chụp được trang `chrome://…` và Web Store.

## Tác giả

**minhtrong67**, với sự hỗ trợ của AI **Claude Sonnet 5.5**. Giấy phép [MIT](LICENSE).
