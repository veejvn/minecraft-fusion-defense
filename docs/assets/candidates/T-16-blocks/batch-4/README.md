# T-16 Block Assets — Đợt B4: Khối kỹ năng (Tường đá Mason & Khối len Shepherd)

**Trạng thái:** **Đã duyệt (4/4) — Owner duyệt ngày 2026-12-12**. **Chưa tích hợp** vào `apps/web/public/assets/` hay `asset-manifest.ts`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

| File | Kích thước | Mode | Dung lượng | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Trạng thái |
|---|---|---|---:|---:|---|---|---|
| [stone_wall_intact.png](stone_wall_intact.png) | 64×64 PNG | RGBA | `2907 B` | `27` | `[10, 8, 53, 60]` | `0..255` (2165 transparent) | `[]` (PASS) |
| [stone_wall_cracked.png](stone_wall_cracked.png) | 64×64 PNG | RGBA | `3531 B` | `25` | `[10, 8, 53, 60]` | `0..255` (2176 transparent) | `[]` (PASS) |
| [stone_wall_broken.png](stone_wall_broken.png) | 64×64 PNG | RGBA | `3089 B` | `24` | `[3, 19, 60, 61]` | `0..255` (2579 transparent) | `[]` (PASS) |
| [wool_avalanche.png](wool_avalanche.png) | 64×64 PNG | RGBA | `2616 B` | `22` | `[8, 8, 56, 56]` | `0..255` (2324 transparent) | `[]` (PASS) |

## 2. Đánh giá trực quan ([compare-sheet.png](compare-sheet.png) & [compare-sheet-all-17.png](../compare-sheet-all-17.png))

- **`stone_wall_intact.png`:** Tường gạch đá Stone Brick 4 hàng so le có rãnh thành lũy trên đỉnh và rêu xám-xanh nhẹ ở chân, cao `52 px` (`[10, 8, 53, 60]`), baseline `y = 59`, nổi khối sắc nét trên nền cỏ Grassland và đồng bộ góc với `village_chest_closed.png`.
- **`stone_wall_cracked.png`:** Biên tập trực tiếp từ `stone_wall_intact`, giữ nguyên khít từng pixel kích thước và vị trí `[10, 8, 53, 60]` với các vết nứt chéo sâu, sứt góc trên trái và khe vữa tối rõ rệt ở 64×64 (~50% HP).
- **`stone_wall_broken.png`:** Biên tập trực tiếp từ `stone_wall_intact` theo cùng tỷ lệ pixel `16:1`, sụp mảng gạch hàng trên thành dáng răng cưa, lộ vết nứt cấu trúc sâu và vụn đá rải quanh chân đế (`[3, 19, 60, 61]`, `57×42`, đáy tường chính giữ nguyên hàng baseline `y = 59`), đọc cực rõ trạng thái sắp vỡ (~20% HP) trên nền cỏ.
- **`wool_avalanche.png`:** Khối len trắng cừu xoắn tròn đường kính `48×48`, **căn chính tâm tuyệt đối `(32, 32)`** (`[8, 8, 56, 56]`), viền `1 px #1d1420` sạch hoàn toàn nhờ tách nền `#FF00FF`, xoay đều bằng tween góc trong Phaser.

## 3. Provenance

- **Ngày tạo:** 2026-12-12
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`, chế độ `1-shot`), theo Mẫu Prompt B (§5) của [T-16 Block Asset Generation Plan](../../../development/T-16-BLOCK-ASSET-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `stone_wall_intact` & `wool_avalanche`: `apps/web/public/assets/effects/vfx_ice_block.png`, `apps/web/public/assets/sprites/items/village_chest_closed.png`
  - `stone_wall_cracked` & `stone_wall_broken`: bản chuẩn hóa `stone_wall_intact_ref_512.png` (xuất từ `stone_wall_intact.png` trên nền `#FFFFFF`)
- **Chuẩn hóa deterministic:** Pillow tách nền (`#FFFFFF` cho bộ `stone_wall_*`, `#FF00FF` cho `wool_avalanche`) -> scale `NEAREST` (`52 px` baseline `59` cho `intact`/`cracked`; giữ nguyên tỷ lệ `16:1` `57×42` baseline `60` cho `broken` để khớp chân tường `y = 59`; `48×48` căn tâm `(32, 32)` cho `wool_avalanche`) -> quantize `MEDIANCUT` (`<= 28` màu), gom viền rất tối về `#1d1420`, alpha nhị phân `{0, 255}`.
- **Ảnh gốc tham khảo (artifact):**
  - `stone_wall_intact_1797069800097.jpg` *(1-shot)*
  - `stone_wall_cracked_1797070749734.jpg` *(1-shot)*
  - `stone_wall_broken_1797070754011.jpg` *(1-shot)*
  - `wool_avalanche_1797069796645.jpg` *(1-shot)*
