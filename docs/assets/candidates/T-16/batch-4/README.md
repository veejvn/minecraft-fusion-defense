# T-16 Phase 5 — Đợt 4: Butcher, Leatherworker, Cartographer

**Trạng thái:** **Hoàn tất 3/3 ứng viên Đợt 4 — Chờ Owner duyệt** (`compare-sheet.png` và `../compare-sheet-all-13.png`). **Chưa tích hợp** vào `apps/web/public/assets/sprites/defenders/` hay `DEFENDER_SPRITE_ASSETS`.

## 1. Kết quả kiểm tra kỹ thuật (`asset_report.py`)

| File | Kích thước | Mode | Số màu (`<= 48`) | Content Bounds | Alpha (`min..max`) | Problems |
|---|---|---|---:|---|---|---|
| `butcher.png` | 64×64 PNG | RGBA | 24 | `[12, 7, 51, 60]` | `0..255` (2975 transparent) | `[]` (PASS) |
| `leatherworker.png` | 64×64 PNG | RGBA | 25 | `[8, 7, 55, 60]` | `0..255` (2694 transparent) | `[]` (PASS) |
| `cartographer.png` | 64×64 PNG | RGBA | 28 | `[16, 7, 48, 60]` | `0..255` (3062 transparent) | `[]` (PASS) |

## 2. Đánh giá theo tiêu chí chấp nhận (§7)

- **Cohesion:** Cả 3 nghề giữ chuẩn chiều cao 53 px, đầu ~1/3 chiều cao, baseline tại `y = 59` (bottom pixel = 59), viền tối `1 px` (`#1d1420`), hướng sáng trái-trên giống `villager.png`, `master_trader.png`, `shepherd.png`.
- **Gameplay read:** Từng nghề nhận diện tức thì ở kích thước 64×64 (Butcher: băng đô đỏ + tạp dề trắng + 2 dao nhỏ giắt thắt lưng + dao chặt thịt bản rộng; Leatherworker: tạp dề/găng tay da + tấm da thuộc lớn vắt vai + roi da cuộn + bình nước xanh nhẹ bên hông; Cartographer: kính một mắt + áo trắng viền nâu + la bàn đồng trước ngực + bản đồ mở đánh dấu X đỏ).
- **Kỹ thuật:** Alpha thật hoàn chỉnh (không ăn nhầm vào tạp dề trắng của Butcher hay áo trắng/giấy của Cartographer, tách sạch vòng roi da của Leatherworker), không chạm mép canvas (`[8..55, 7..60]`), không chữ hay khung thừa.
- **Phân biệt tổng thể (13/13):** Đã đối chiếu trên [compare-sheet-all-13.png](../compare-sheet-all-13.png), silhouette và bảng màu của cả 13 nghề phân biệt rõ ràng khi đặt cạnh `villager.png` và `master_trader.png`.

## 3. Provenance

- **Ngày tạo:** 2026-12-06
- **Công cụ sinh ảnh:** Antigravity `image-generator` (`generate_image`), theo khung prompt §5 của [T-16 Sprite Generation Plan](../../../development/T-16-SPRITE-GENERATION-PLAN.md).
- **Ảnh tham chiếu đầu vào:**
  - `apps/web/public/assets/sprites/defenders/villager.png`
  - `apps/web/public/assets/sprites/defenders/master_trader.png`
  - `docs/assets/candidates/T-16/shepherd.png`
- **Chuẩn hóa deterministic:** Pillow flood-fill tách nền trắng + đục lỗ nền khép kín -> scale `NEAREST` khớp chiều cao 53 px, baseline `y = 59` -> quantize `MEDIANCUT` tối đa 34 màu, alpha nhị phân `{0, 255}` -> kiểm chứng với `.agents/skills/create-game-assets/scripts/asset_report.py` và `build_preview_sheet.py`.
- **Ảnh gốc tham khảo (artifact, chưa chuẩn hóa):**
  - `butcher_defender_sprite_1796568891048.jpg`
  - `leatherworker_1796568885939.jpg`
  - `cartographer_1796569044374.jpg`
