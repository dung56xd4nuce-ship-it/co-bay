# Loạn Thế Meme v7.5 — Theo góp ý đợt thử kín (Testers Community, 8/12/2026)

- ⭐ Nút **Rate** ở màn hình chính: trên app Android mở trang game trong ứng dụng Google Play (không có thì mở trình duyệt); bản web mở trang Google Play; app iOS ẩn nút (chưa có trên App Store).
- 📤 Nút **Share**: app Android mở bảng chia sẻ của máy với lời giới thiệu + đường dẫn Google Play; web/iOS dùng chia sẻ của trình duyệt, không có thì chép đường dẫn.
- ↩ **Nút Back Android**: không còn thoát ngay. Hộp thoại → đóng; màn phụ (Battle, Armory, How to play, Conquest…) → quay lại; trong trận → tạm dừng, Back lần nữa → chơi tiếp; ở màn hình chính → hỏi "Exit the game?" (Exit / Cancel).
- Mã: `ltm-src/src/09s_apptools.js`, plugin gốc `android/.../AppToolsPlugin.java`, MainActivity chặn Back.
- Mô tả cửa hàng dài hơn, có từ khóa (`docs/STORE_LISTING.md`).
- Kiểm thử: `tests/gate_apptools.mjs` (Pixel 7 + iPhone 14 Pro, ngang + dọc), chạy tự động trên GitHub Actions (`test-game.yml`).
