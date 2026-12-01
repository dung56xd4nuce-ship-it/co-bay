# Loạn Thế Meme v7.2 — 5 ô tướng · tướng đi theo quân · nút tướng gọn

## Phản hồi của anh Dũng (01/12)
1. Chỉ mang được 2 tướng, chưa có chỗ mở thêm.
2. Tướng giao cho đạo quân nhưng "đứng yên một chỗ", không đi theo đạo quân.
3. Các ô chân dung tướng chiếm nhiều chỗ — gom thành 1 biểu tượng, chạm mới hiện hết.

## Nguyên nhân mục 2
Tướng đi theo đạo quân khi hành quân (đã kiểm). Nhưng khi đạo quân **vào trại / làng** thì quân nhập vào trại và tướng ở lại trại; sau đó trại xuất quân đi thì tướng **không đi theo** → nhìn như tướng đứng yên ở làng (đúng ảnh anh chụp).

## Thay đổi
### Mở tới 5 ô tướng
- Màn Generals: thẻ "General slot N of 5" mở lần lượt: ô 2 = 400 xu, ô 3 = 800, ô 4 = 1 300, ô 5 = 2 000.
- Vào trận mang đủ số tướng đã chọn (trước bị khoá cứng 2).

### Tướng đi theo quân
- Cứ điểm có tướng xuất một đạo quân mang **từ một nửa số quân trở lên** → tướng đi theo đạo đó.
- Tướng **Thủ thành** ở lại giữ cứ điểm, trừ khi cứ điểm xuất **hết** quân.
- Xuất đạo nhỏ (dưới một nửa) → tướng ở lại.
- Giữ nguyên: đạo quân nhập đạo khác → tướng sang đạo mới; đạo bị diệt → tướng thoát về cứ điểm gần nhất.

### Nút tướng gọn
- HUD chỉ còn **1 nút 🎖️** (chân dung tướng đầu + số tướng) cạnh 📣 và 🎒.
- Chạm → bảng danh sách: chân dung, tên, cấp, tài năng, **đang ở đâu** ("leading 630 Spearmen" / "at your capital" / "riding 12s"), nút ghim 📍 để nhảy tới tướng.
- Chạm một dòng → chạm đạo quân / cứ điểm để giao. Chạm ra ngoài bảng → đóng.
- Trên bản đồ: tối đa 2 chân dung mỗi chỗ, nhiều hơn thì 1 chân dung + "+N".
- Máy dọc hẹp: bảng dịch sang trái cho đủ chỗ, chữ dài tự thu nhỏ / cắt "…".

## Kiểm thử
- `test/gate_cmd.mjs` (132 mục, chạm thật Android/iOS ngang + dọc): mua ô 3 và mang 3 tướng, 1 nút có số "3", bảng tướng, chạm ra ngoài đóng bảng, đạo nhỏ không kéo tướng, giao tướng bằng chạm, tướng đi cùng đạo khi hành quân, Hành quân theo đại quân còn Thủ thành ở lại, 📍 tìm tướng, đạo có tướng vào làng rồi làng xuất quân → tướng ra theo, nhập đạo / bị diệt, lưu/tải, thẻ quốc gia.
