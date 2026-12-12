# T-16 Phase 5 — Đợt 3: Cleric, Armorer, Weaponsmith, Toolsmith

**Trạng thái:** **Hoàn tất 4/4 ứng viên Đợt 3 — Chờ Owner duyệt** (`compare-sheet.png`). **Chưa tích hợp** vào `apps/web/public/assets/sprites/defenders/` hay `DEFENDER_SPRITE_ASSETS`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

| File | Kích thước | Mode | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---|---|---|
| `cleric.png` | 64×64 PNG | RGBA | 24 | `[13, 7, 51, 60]` | `0..255` (2987 transparent) | `[]` (PASS) |
| `armorer.png` | 64×64 PNG | RGBA | 22 | `[10, 7, 54, 60]` | `0..255` (3018 transparent) | `[]` (PASS) |
| `weaponsmith.png` | 64×64 PNG | RGBA | 23 | `[8, 7, 55, 60]` | `0..255` (2929 transparent) | `[]` (PASS) |
| `toolsmith.png` | 64×64 PNG | RGBA | 23 | `[13, 7, 51, 60]` | `0..255` (3014 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 4 nghề giữ chuẩn chiều cao 53 px, đầu ~1/3 chiều cao, baseline tại `y = 59` (bottom pixel = 59), viền tối `1 px` (`#1d1420`), hướng sáng trái-trên giống `villager.png`, `master_trader.png`, `shepherd.png`, `mason.png`.
- **Gameplay read:** Đạo cụ và silhouette từng nghề tách biệt rõ ở `64×64` (Cleric: áo choàng tím viền vàng + bình thuốc đỏ giơ cao + 2 bình nhỏ bên thắt lưng; Armorer: mặt nạ hàn vuông đen + kẹp sắt gắp thỏi sắt nóng đỏ cam; Weaponsmith: miếng che 1 mắt + rìu chiến bạc vác vai cán quấn da; Toolsmith: tạp dề đen + búa cầm tay + thắt lưng treo cuốc, rìu, xẻng).
- **Kỹ thuật:** Alpha thật hoàn chỉnh (đã tách sạch nền trắng cả lỗ khép kín trong gọng kẹp sắt của Armorer và vòng quai búa/dụng cụ của Toolsmith), không chạm mép canvas (`[8..55, 7..60]`), không chữ hay khung thừa.
- **Phân biệt:** Không trùng silhouette hay mảng màu chủ đạo giữa cả 4 nghề Đợt 3 lẫn Đợt 1 và Đợt 2.

## 3. Provenance

- **Ngày tạo:** 2026-12-06
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo khung prompt §5 của [T-16 Sprite Generation Plan](../../../development/T-16-SPRITE-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `apps/web/public/assets/sprites/defenders/villager.png`
  - `apps/web/public/assets/sprites/defenders/master_trader.png`
  - `docs/assets/candidates/T-16/shepherd.png`
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng + đục lỗ nền khép kín -> scale `NEAREST` khớp chiều cao 53 px, baseline `y = 59` -> quantize `MEDIANCUT` tối đa 34 màu, alpha nhị phân `{0, 255}` -> kiểm chứng với `.agents/skills/create-game-assets/scripts/asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `cleric_1796568754186.jpg`
  - `armorer_v2_1796568789805.jpg`
  - `weaponsmith_sprite_1796568755061.jpg`
  - `toolsmith_refined_1796568799498.jpg`
