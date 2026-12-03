# 07 — Danh sách bài học (curriculum)

> Cập nhật: 2026-12-04 · Quy trình: video nguồn → Claude phân tích + dựng media → nhập bản nháp → chủ team duyệt → Đăng.

## Quy trình làm 1 bài

1. Thả video nguồn (và file `.srt` nếu có) vào `content/sources/<ten>.mp4`.
2. Claude viết `content/lessons/<ten>/lesson.json`: các bước, thông số, thời điểm cắt, vị trí khoanh nút.
3. Dựng media: `pnpm lesson:build <ten>` → `content/lessons/<ten>/assets/`.
4. Nhập bản nháp: `pnpm lesson:import <ten>` → in ra link xem và link sửa.
5. Chủ team mở link xem (có nhãn "Bản nháp"), góp ý → Claude sửa → bấm **Đăng bài** trong trang sửa.

Video nguồn và media **không** đưa lên GitHub (repo công khai). Mỗi bài ghi nguồn kênh gốc ở phần mô tả.

## Khung level

| Level           | Nhóm kỹ năng                                   |
| --------------- | ---------------------------------------------- |
| 1 — Cơ bản      | Cắt ghép, bắt nhịp, chữ, nhạc                  |
| 2 — Chuyển động | Keyframe, lia cam, zoom theo beat, chuyển cảnh |
| 3 — Nâng cao    | Mặt nạ, lớp phủ, tốc độ, màu                   |

Tạo level thật ở **Quản trị → Lộ trình**, rồi xếp bài vào level trong trang sửa bài.

## Danh sách

| #   | Bài                             | Nguồn                  | Level đề xuất | Trạng thái           |
| --- | ------------------------------- | ---------------------- | ------------- | -------------------- |
| 1   | Lia cam theo nhịp nhạc từ 1 ảnh | TikTok @tapeditcapcut3 | 2             | Chờ duyệt (bản nháp) |
