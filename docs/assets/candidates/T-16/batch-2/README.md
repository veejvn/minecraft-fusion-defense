# T-16 Phase 5 — Đợt 2: Farmer, Fisherman, Fletcher, Librarian

**Trạng thái:** **Đã hoàn tất đủ 4/4 ứng viên Đợt 2** (`fisherman.png`, `fletcher.png`, `librarian.png` đã được Owner duyệt từ 2026-12-05; `farmer.png` đã bổ sung xong sau khi khôi phục quota và đang **chờ Owner duyệt**). **Chưa tích hợp** vào `apps/web/public/assets/sprites/defenders/` hay `DEFENDER_SPRITE_ASSETS`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

| File | Kích thước | Mode | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---|---|---|
| `farmer.png` | 64×64 PNG | RGBA | 26 | `[16, 7, 48, 60]` | `0..255` (3106 transparent) | `[]` (PASS) |
| `fisherman.png` | 64×64 PNG | RGBA | 31 | `[11, 7, 53, 60]` | `0..255` (3051 transparent) | `[]` (PASS) |
| `fletcher.png` | 64×64 PNG | RGBA | 29 | `[11, 7, 53, 60]` | `0..255` (3024 transparent) | `[]` (PASS) |
| `librarian.png` | 64×64 PNG | RGBA | 28 | `[16, 7, 47, 60]` | `0..255` (3143 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 4 sprite (`farmer`, `fisherman`, `fletcher`, `librarian`) bám sát chiều cao ~53 px, đầu ~1/3 chiều cao, baseline tại `y = 59` (bottom pixel = 59), viền tối `1 px` (`#1d1420`), hướng sáng trái-trên giống `villager.png`, `master_trader.png`, `shepherd.png`, `mason.png`.
- **Gameplay read:** Đạo cụ đặc trưng đọc rõ ở kích thước 64×64 trên nền cỏ và trong ô `compare-sheet.png` (Farmer: mũ rơm rộng vành + tạp dề vàng nhạt + túi hạt giống nảy mầm xanh; Fisherman: cần câu chéo + phao đỏ-trắng + mũ vải; Fletcher: lông vũ trên mũ + ống tên sau lưng + cung/mũi tên đầu trắng; Librarian: mũ đỏ + kính tròn + áo trắng viền đỏ + sách enchant tím nhạt).
- **Kỹ thuật:** Alpha thật hoàn chỉnh (tách sạch nền trắng kể cả vùng khép kín bên trong dây cung của Fletcher), không chạm mép canvas (`bounds` nằm gọn trong `[11..53, 7..60]`), không chữ hay khung thừa.
- **Phân biệt:** Hình dáng tổng thể (`silhouette`) và bảng màu tách biệt rõ ràng giữa cả 4 nghề lẫn so với `shepherd.png` và `mason.png`.

## 3. Provenance

- **Ngày tạo:** 2026-12-05 (`fisherman`, `fletcher`, `librarian`); 2026-12-06 (`farmer`)
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo khung prompt §5 của [T-16 Sprite Generation Plan](../../../development/T-16-SPRITE-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `apps/web/public/assets/sprites/defenders/villager.png`
  - `apps/web/public/assets/sprites/defenders/master_trader.png`
  - `docs/assets/candidates/T-16/shepherd.png` (seed Đợt 1 đã duyệt)
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng -> scale `NEAREST` khớp chiều cao 53 px, baseline `y = 59` -> quantize `MEDIANCUT` tối đa 34 màu, alpha nhị phân `{0, 255}` -> kiểm chứng với `.agents/skills/create-game-assets/scripts/asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `farmer_sprite_v2_1796568619387.jpg`
  - `fisherman_raw_1796486397429.jpg`
  - `fletcher_raw_1796486400842.jpg`
  - `librarian_raw_1796486410168.jpg`
