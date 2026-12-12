# T-16 Block Assets — Ảnh ứng viên 13 Job Site Block & Khối kỹ năng

**Trạng thái:** **Đã duyệt & tích hợp đủ 17/17 sprite (2026-12-12)** — 13 Job Site Block copy vào `apps/web/public/assets/sprites/items/block_<id>.png` (`JOB_SITE_BLOCK_SPRITE_ASSETS`), 4 khối kỹ năng copy vào `apps/web/public/assets/effects/<id>.png` (`EFFECT_SPRITE_ASSETS`). Bảng tổng hợp 17 khối đặt cạnh 2 tham chiếu xem tại [compare-sheet-all-17.png](compare-sheet-all-17.png). Toàn bộ kế hoạch xem tại [T-16 Block Asset Generation Plan](../../../development/T-16-BLOCK-ASSET-GENERATION-PLAN.md).

| Đợt | Thư mục | Danh sách khối (`64×64 RGBA`) | Trạng thái |
|---|---|---|---|
| **Đợt B1** | [batch-1/](batch-1/README.md) | `barrel` *(seed)*, `composter`, `fletching_table`, `smithing_table` | **Đã duyệt (4/4)** |
| **Đợt B2** | [batch-2/](batch-2/README.md) | `blast_furnace`, `smoker`, `loom`, `cartography_table` | **Đã duyệt (4/4)** |
| **Đợt B3** | [batch-3/](batch-3/README.md) | `lectern`, `brewing_stand`, `grindstone`, `cauldron`, `stonecutter` | **Đã duyệt (5/5)** |
| **Đợt B4** | [batch-4/](batch-4/README.md) | `stone_wall_intact`, `stone_wall_cracked`, `stone_wall_broken`, `wool_avalanche` | **Đã duyệt (4/4)** |

Quy ước kiểm tra: mỗi đợt chạy `asset_report.py --expect-size 64x64 --require-alpha --max-colors 48 --json` và xuất `compare-sheet.png` đối chiếu cạnh `village_chest_closed.png`, `barrel.png` & `vfx_ice_block.png`.
