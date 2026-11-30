# Loạn Thế Meme v7.1 — Tướng cầm quân + thẻ quốc gia

## Phản hồi của anh Dũng
- "Chưa thấy có tính năng chọn tướng trong game, không biết các tướng đang được sử dụng cho đạo nào."
- "Cần có thêm thông tin quốc gia của đạo quân đối phương khi ấn vào."

## Thay đổi
### Chọn tướng dễ thấy hơn
- Hộp **BATTLE** có thêm hàng **🎖️ GENERALS**: chân dung + tên tướng đang mang (hoặc "none chosen yet"). Chạm → màn Generals; Back → về lại hộp BATTLE.
- Màn Generals ghi rõ cách dùng trong trận.

### Tướng cầm từng đạo quân
- Vào trận tướng đóng ở **kinh đô** (thông báo đầu trận nói rõ).
- Góc trái dưới (cạnh 📣 và 🎒) có **chân dung từng tướng**. Chạm chân dung → chạm một đạo quân / cứ điểm của ta → tướng sang chỉ huy nơi đó. Chạm chân dung lần nữa → máy quay nhảy tới chỗ tướng.
- Trên bản đồ: chân dung viền vàng cạnh đạo quân / cứ điểm có tướng. Chọn đạo quân: thẻ dưới đáy ghi "🎖️ Tên tướng · …".
- Đổi chỗ xong phải chờ 20 giây (vòng đếm trên chân dung).
- Đạo quân nhập đạo khác / vào trại → tướng đi theo. Đạo quân bị diệt / cứ điểm mất → tướng thoát về cứ điểm/trại gần nhất (không chết), có thông báo.
- Lưu/tải ván giữ đúng chỗ tướng.

### Tài năng theo nơi tướng đứng (tăng mạnh hơn vì chỉ còn tác dụng một chỗ)
| Tài năng | Tác dụng | Cấp 1 → 5 |
|---|---|---|
| Attack | đạo quân ông cầm đánh mạnh hơn | +10% → +22% |
| Defence | trại/cứ điểm ông giữ thủ vững hơn | +15% → +31% |
| March | đạo quân ông cầm đi nhanh hơn | +10% → +22% |
| Sight | tầm nhìn quanh ông | +35% → +75% |
| Pathfinder | bộ binh ông cầm qua rừng (cấp 3+: cả núi) không chậm | — |
| Field medic | thắng trận: cứu lại một phần quân đã mất | 15% → 35% |
| Recruiting | toàn cõi: trại/trang trại ra quân nhanh hơn | +8% → +20% |
| Treasury | toàn cõi: thêm xu | +15% → +35% |

### Thẻ quốc gia
- Không chọn gì, chạm đạo quân / cứ điểm nước khác → thẻ dưới đáy (viền màu nước đó): tên nước (+ nền văn minh nếu là bộ lạc/phe), quan hệ (đồng minh / kẻ thù / đang đánh ta), quân số + binh chủng, đạo quân đang đi đâu, số trại/cứ điểm, binh chủng tinh nhuệ, địa hình sở trường. Chạm thẻ → nhảy tới đó.
- Đang chọn quân rồi chạm mục tiêu nước khác: bảng lệnh có dòng tên nước + quan hệ.
- Làng trung lập: "Neutral … · no nation".

## Kiểm thử
- `test/gate_cmd.mjs` (88 mục, chạm thật trên Android/iOS ngang + dọc): hàng GENERALS, giao tướng, thời gian chờ, hai tướng một đạo, tìm tướng, nhập đạo/bị diệt, lưu/tải, thẻ quốc gia (trận 1v1 và Đại chiến), bảng lệnh có tên nước, không đè nút HUD.
- `test/gate_meta.mjs` cập nhật: đo từng tài năng chỉ có hiệu lực đúng nơi tướng đứng.
