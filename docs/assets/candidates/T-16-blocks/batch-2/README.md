# T-16 Block Assets — Đợt B2: Blast Furnace, Smoker, Loom, Cartography Table

**Trạng thái:** **Đã được Owner duyệt (4/4)** ([compare-sheet.png](compare-sheet.png)) ngày `2026-12-12`. **Chưa tích hợp** vào `apps/web/public/assets/` hay `asset-manifest.ts`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

Chạy từ thư mục gốc repo:

```powershell
python .agents/skills/create-game-assets/scripts/asset_report.py docs/assets/candidates/T-16-blocks/batch-2/*.png --expect-size 64x64 --require-alpha --max-colors 48 --json
```

| File | Kích thước | Mode | Dung lượng | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---:|---|---|---|
| [blast_furnace.png](blast_furnace.png) | 64×64 PNG | RGBA | `2308 B` | `28` | `[11, 13, 52, 59]` | `0..255` (2620 transparent) | `[]` (PASS) |
| [smoker.png](smoker.png) | 64×64 PNG | RGBA | `2717 B` | `26` | `[12, 13, 52, 59]` | `0..255` (2655 transparent) | `[]` (PASS) |
| [loom.png](loom.png) | 64×64 PNG | RGBA | `2543 B` | `25` | `[11, 13, 52, 59]` | `0..255` (2618 transparent) | `[]` (PASS) |
| [cartography_table.png](cartography_table.png) | 64×64 PNG | RGBA | `2938 B` | `25` | `[12, 13, 52, 59]` | `0..255` (2657 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 4 khối giữ khớp 1:1 góc `1:1 isometric`, kích thước (`40–41 × 46 px`), đáy `y = 58` (`bottom = 59`), viền `1 px` (`#1d1420`) và hướng sáng trên-trái với seed `barrel.png` của Đợt B1.
- **Gameplay read:** Khi thu nhỏ về `24×24` HUD shop trên nền tối `#1e293b`, các chi tiết chính đọc rõ không bị bết: `blast_furnace` (khối đá xám-đen góc sắt vuông vức + cửa lò cam-đỏ), `smoker` (khung gỗ nâu đậm nổi bật quanh đá xám + lửa cam), `loom` (hai cuộn chỉ đỏ/xanh trên đỉnh + lưới sợi kem-trắng), `cartography_table` (tấm bản đồ giấy sáng có dấu `X` đỏ trên mặt bàn gỗ sẫm).
- **Kỹ thuật:** Alpha thật `{0, 255}` hoàn chỉnh, không ăn nhầm vào sợi chỉ kem của `loom` hay mặt bản đồ sáng của `cartography_table`, không chạm mép (`[11..52, 13..59]`), không bóng đổ hay chữ thừa.
- **Phân biệt:** `blast_furnace` vs `smoker` tách bạch rõ về màu khung (sắt đen-xám vuông vức vs khung gỗ nâu bọc đá); `loom` vs `cartography_table` khác hẳn mặt đỉnh (cuộn len đỏ/lam vs bản đồ biển xanh-dấu X đỏ).

## 3. Provenance

- **Ngày tạo:** 2026-12-07
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo Mẫu Prompt A (§5) của [T-16 Block Asset Generation Plan](../../../development/T-16-BLOCK-ASSET-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `docs/assets/candidates/T-16-blocks/batch-1/barrel.png` (seed Đợt B1 đã duyệt)
  - `apps/web/public/assets/sprites/items/village_chest_closed.png`
  - `apps/web/public/assets/sprites/items/emerald.png`
  - `apps/web/public/assets/sprites/items/power_crystal.png`
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng (`--hole-mode none` cho khối hộp đặc để bảo toàn tuyệt đối chỉ kem `loom` và bản đồ `cartography_table`) -> scale `NEAREST` (`--height 46 --max-width 48 --baseline 58`) -> quantize `MEDIANCUT` tối đa 32 màu, gom viền rất tối về `#1d1420`, alpha nhị phân `{0, 255}` -> kiểm chứng với `asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `blast_furnace_v2_1796599586869.jpg`
  - `smoker_1796599572926.jpg`
  - `loom_1796599565763.jpg`
  - `cartography_table_1796599570021.jpg`
