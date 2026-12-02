# Loạn Thế Meme v7.4 — Chân dung ChatGPT cho toàn bộ 248 tướng

- Phản hồi 02/12: ảnh tướng đang dùng chung → vẽ riêng bằng ChatGPT.
- ChatGPT vẽ 26 tấm (8 vị/tấm, tấm cuối 4) theo bảng phong cách lấy từ 44 chân dung huyền thoại bản 6.5; mỗi vị có trang phục đúng triều đại + nét riêng (tuổi, râu, vật cầm) — mô tả trong `artgen/v73/desc.py`, lệnh trong `artgen/v73/sheets.json`.
- `art73.py` chia tấm theo lưới 4 cột (vạch chia ở chỗ ít điểm ảnh nhất), bỏ mảnh vụn, cắt bán thân → `src/09o1_art73.js` (204 ảnh WebP 128 px, ~1,2 MB). Nay cả 248 tướng đều có chân dung vẽ tay (màn Generals, nút 🎖️, bảng tướng, huy hiệu trên bản đồ).
- Cách làm: một đoạn lệnh chạy trong tab ChatGPT tự gửi tấm kế tiếp khi tấm trước xong và giữ ảnh lại; Claude chỉ quay lại thu một lượt (theo yêu cầu tiết kiệm lượt dùng).
- Kiểm thử: gate_art (358/359 ảnh được dùng), gate_meta 132, gate_cmd 132, audit_screens 368 màn — đạt.
