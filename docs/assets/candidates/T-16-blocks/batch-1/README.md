# T-16 Block Assets — Đợt B1: Barrel (Seed), Composter, Fletching Table, Smithing Table

**Trạng thái:** **Hoàn tất 4/4 ứng viên Đợt B1 — Chờ Owner duyệt** ([compare-sheet.png](compare-sheet.png)). **Chưa tích hợp** vào `apps/web/public/assets/` hay `asset-manifest.ts` và chưa chuyển sang Đợt B2–B4 trước khi Owner duyệt.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

Chạy từ thư mục gốc repo:

```powershell
python .agents/skills/create-game-assets/scripts/asset_report.py docs/assets/candidates/T-16-blocks/batch-1/*.png --expect-size 64x64 --require-alpha --max-colors 48 --json
```

| File | Kích thước | Mode | Dung lượng | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---:|---|---|---|
| [barrel.png](barrel.png) *(Seed)* | 64×64 PNG | RGBA | `2790 B` | `28` | `[12, 13, 51, 59]` | `0..255` (2679 transparent) | `[]` (PASS) |
| [composter.png](composter.png) | 64×64 PNG | RGBA | `2935 B` | `27` | `[12, 13, 52, 59]` | `0..255` (2657 transparent) | `[]` (PASS) |
| [fletching_table.png](fletching_table.png) | 64×64 PNG | RGBA | `2494 B` | `30` | `[11, 13, 52, 59]` | `0..255` (2608 transparent) | `[]` (PASS) |
| [smithing_table.png](smithing_table.png) | 64×64 PNG | RGBA | `1862 B` | `25` | `[12, 13, 52, 59]` | `0..255` (2694 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 4 khối dùng chung một bộ kích thước (`39–41 × 46 px`), cùng đáy `y = 58` (`bottom = 59` khớp `village_chest_closed.png`), cùng viền `1 px` tối (`#1d1420`), cùng hướng sáng trên-trái và góc `1:1 isometric` nhất quán với `barrel.png` và `vfx_ice_block.png`. *(Lưu ý: góc này là isometric 1:1 đối xứng như `vfx_ice_block.png`, hơi cân xứng hơn góc 3/4 lệch phải của `village_chest_closed.png`.)*
- **Gameplay read:** Khi thu nhỏ về cỡ HUD shop `24×24` trên nền tối `#1e293b`, cả 4 khối phân biệt tức thì: `barrel` (đai sắt tối + nút đậy), `composter` (miệng hở đất xanh-nâu + thanh gỗ ngang), `fletching_table` (gỗ bạch dương sáng + bia đỏ-trắng + cung/tên), `smithing_table` (nắp sắt tối khắc búa/kìm + thân gỗ sẫm).
- **Kỹ thuật:** Alpha thật hoàn chỉnh, không ăn nhầm vào phần trắng kem của bia ngắm / mặt gỗ `fletching_table`, không chạm mép (`[11..52, 13..59]`), không bóng đổ hay chữ thừa.
- **Phân biệt:** Hai khối cùng tông gỗ sồi (`barrel` vs `composter`) phân biệt ngay nhờ hình trụ-đai sắt vs thùng hở miệng xếp thanh ngang.

## 3. Provenance

- **Ngày tạo:** 2026-12-06 (`barrel`), 2026-12-07 (`composter`, `fletching_table`, `smithing_table`)
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo Mẫu Prompt A (§5) của [T-16 Block Asset Generation Plan](../../../development/T-16-BLOCK-ASSET-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `docs/assets/candidates/T-16-blocks/batch-1/barrel.png` (seed Đợt B1, dùng cho 3 khối sau)
  - `apps/web/public/assets/sprites/items/village_chest_closed.png`
  - `apps/web/public/assets/sprites/items/emerald.png`
  - `apps/web/public/assets/sprites/items/power_crystal.png`
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng -> scale `NEAREST` (`--height 46 --max-width 48 --baseline 58`) -> quantize `MEDIANCUT` tối đa 32 màu, gom viền rất tối về `#1d1420`, alpha nhị phân `{0, 255}` -> kiểm chứng với `.agents/skills/create-game-assets/scripts/asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `barrel_seed_1796569751269.jpg`
  - `composter_1796598659662.jpg`
  - `fletching_table_v3_1796598700879.jpg`
  - `smithing_table_v2_1796598683344.jpg`
