# T-16 Block Assets — Đợt B3: Lectern, Brewing Stand, Grindstone, Cauldron, Stonecutter

**Trạng thái:** **Đã được Owner duyệt (5/5)** ([compare-sheet.png](compare-sheet.png)) ngày `2026-12-12`. **Chưa tích hợp** vào `apps/web/public/assets/` hay `asset-manifest.ts`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

Chạy từ thư mục gốc repo:

```powershell
python .agents/skills/create-game-assets/scripts/asset_report.py docs/assets/candidates/T-16-blocks/batch-3/*.png --expect-size 64x64 --require-alpha --max-colors 48 --json
```

| File | Kích thước | Mode | Dung lượng | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---:|---|---|---|
| [lectern.png](lectern.png) | 64×64 PNG | RGBA | `2100 B` | `28` | `[13, 13, 51, 59]` | `0..255` (3049 transparent) | `[]` (PASS) |
| [brewing_stand.png](brewing_stand.png) | 64×64 PNG | RGBA | `1987 B` | `23` | `[10, 13, 53, 59]` | `0..255` (3143 transparent) | `[]` (PASS) |
| [grindstone.png](grindstone.png) | 64×64 PNG | RGBA | `2133 B` | `26` | `[11, 13, 53, 59]` | `0..255` (2968 transparent) | `[]` (PASS) |
| [cauldron.png](cauldron.png) | 64×64 PNG | RGBA | `2458 B` | `29` | `[12, 13, 52, 59]` | `0..255` (2710 transparent) | `[]` (PASS) |
| [stonecutter.png](stonecutter.png) | 64×64 PNG | RGBA | `2261 B` | `28` | `[12, 23, 52, 59]` | `0..255` (3134 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 5 khối giữ khớp góc `1:1 isometric`, bề ngang footprint ~`38–43 px`, đáy tại `y = 58` (`bottom = 59`), viền `1 px` tối (`#1d1420`) và hướng sáng trên-trái với seed `barrel.png` của Đợt B1 (`stonecutter` giữ đế ngang `40 px` khớp `barrel.png` và thấp tự nhiên ở phần nửa khối + lưỡi cưa đứng).
- **Gameplay read:** Khi thu nhỏ về `24×24` HUD shop trên nền tối `#1e293b`, toàn bộ 5 khối nhận diện ngay lập tức: `lectern` (giá gỗ chữ T + sách mở bìa đỏ trang trắng), `brewing_stand` (trụ vàng chữ T + 3 bình thuốc đỏ/tím), `grindstone` (bánh đá xám tròn giữa 2 chân gỗ), `cauldron` (vạc sắt 4 chân có lòng nước xanh lam), `stonecutter` (phiến đá thấp + lưỡi cưa đĩa thép có răng nhô lên).
- **Kỹ thuật:** Alpha thật `{0, 255}` hoàn chỉnh; đã đục sạch nền trắng ở lỗ khép kín dưới khe tam giác chân `grindstone`, các kẽ tay đỡ `brewing_stand`, gầm chân `cauldron`, khe dưới bàn nghiêng `lectern` (mà vẫn bảo toàn nguyên vẹn trang sách kem-trắng của `lectern`).
- **Phân biệt:** Không nhầm lẫn giữa các khối đá/kim loại (`cauldron` lòng nước xanh vs `grindstone` bánh đá dọc vs `stonecutter` đế thấp lưỡi cưa đứng).

## 3. Provenance

- **Ngày tạo:** 2026-12-12
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo Mẫu Prompt A (§5) của [T-16 Block Asset Generation Plan](../../../development/T-16-BLOCK-ASSET-GENERATION-PLAN.md). Từ `cauldron` và `stonecutter` đã áp dụng quy tắc gọi `generate_image` tối đa 1 lần duy nhất (`1-shot`) để tiết kiệm quota.
- **Ảnh tham chiếu đầu vào:**
  - `docs/assets/candidates/T-16-blocks/batch-1/barrel.png` (seed Đợt B1 đã duyệt)
  - `apps/web/public/assets/sprites/items/village_chest_closed.png`
  - `apps/web/public/assets/sprites/items/emerald.png`
  - `apps/web/public/assets/sprites/items/power_crystal.png`
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng + đục lỗ nền trắng khép kín (`--hole-mode auto` cho `brewing_stand`, `grindstone`, `cauldron`; `--hole-mode none` để bảo vệ trang sách trắng `lectern` và phiến `stonecutter`) -> scale `NEAREST` (`baseline 58`) -> quantize `MEDIANCUT` tối đa 32 màu, gom viền rất tối về `#1d1420`, alpha nhị phân `{0, 255}` -> kiểm chứng với `asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `lectern_v2_1797068844949.jpg`
  - `brewing_stand_final_1797068962096.jpg`
  - `grindstone_v2_1797068916215.jpg`
  - `cauldron_1797069237588.jpg` *(1-shot)*
  - `stonecutter_1797069222545.jpg` *(1-shot)*
