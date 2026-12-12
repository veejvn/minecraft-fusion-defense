**Repository path:** `docs/development/T-16-SPRITE-GENERATION-PLAN.md`
**Project:** Minecraft Fusion Defense
**Status:** **Đã hoàn tất & tích hợp đủ 13/13 sprite Profession Defender (2026-12-12)** vào `apps/web/public/assets/sprites/defenders/`, `DEFENDER_SPRITE_ASSETS`, `BASIC_ATTACK_VFX_BY_DEFENDER` và `asset-manifest.test.ts` (35 Defenders / 84 tổng assets).
**Liên quan:** [T-16 Villager Profession Defenders Plan](T-16-VILLAGER-PROFESSION-DEFENDERS-PLAN.md) (Phase 5) · [T-16 Block Asset Generation Plan](T-16-BLOCK-ASSET-GENERATION-PLAN.md) · [Sprite Guidelines](../assets/SPRITE_GUIDELINES.md) · [Asset Guidelines](../assets/ASSET_GUIDELINES.md) · [Documentation Policy](../DOCUMENTATION_POLICY.md)

> Quy trình tham chiếu: skill `.agents/skills/create-game-assets`. Tài liệu này là đầu vào cho bước tạo ảnh. Không tự coi asset là đạt khi chưa có Owner duyệt.

## 1. Mục tiêu

Tạo sprite Defender cho đủ **13 Profession** trong T-16. Đầu ra là PNG 64×64 RGBA, đặt cạnh các Defender hiện có mà không lệch phong cách.

Việc chia theo đợt để Owner duyệt từng lô, như các đợt code. Đợt sau chỉ bắt đầu khi đợt trước đã được duyệt (hoặc đã chốt chỉnh sửa), để giữ tính nhất quán phong cách.

Ngoài phạm vi: animation (idle, attack, skill), ảnh effect, và sprite các khối (13 Job Site Block + khối kỹ năng tường đá/len đã tách thành kế hoạch riêng tại [T-16 Block Asset Generation Plan](T-16-BLOCK-ASSET-GENERATION-PLAN.md)). Các mục animation/VFX chưa được chốt trong [Sprite Guidelines](../assets/SPRITE_GUIDELINES.md).

## 2. Tham chiếu bắt buộc (đọc trước khi tạo)

Các sprite hiện có là chuẩn phong cách. Mở và so sánh các file sau trước khi viết prompt:

- `apps/web/public/assets/sprites/defenders/villager.png` (dáng Classic Villager, nghề tương đương)
- `apps/web/public/assets/sprites/defenders/master_trader.png`
- `apps/web/public/assets/sprites/defenders/skeleton.png`
- `apps/web/public/assets/sprites/defenders/steel_guardian.png`

Từ Đợt 2 trở đi, thêm vào danh sách tham chiếu: **seed đã duyệt của Đợt 1** (sprite Shepherd hoặc Mason được Owner chọn) để giữ đồng bộ phong cách giữa các nghề.

Các ứng viên v1 (16×16) và v2 đã bị loại và xóa khỏi repo vì phẳng, thiếu outline và tông bóng, và đầu quá to. Ứng viên v3 của Đợt 1 đã bị xóa; Đợt 1 làm lại từ đầu.

## 3. Khung kỹ thuật (khóa, không thương lượng)

| Hạng mục | Giá trị |
|---|---|
| Kích thước | 64×64 px, RGBA, nền trong suốt (alpha thật, không nền checkerboard) |
| Số màu | ≤ 48 màu, mục tiêu khoảng 25–40 |
| Góc nhìn | Side-view nghiêng 3/4, mặt quay về phía **phải** (Owner đã xác nhận, khớp với Defender hiện có) |
| Tỉ lệ | Đầu (kể cả mũ) chiếm khoảng 30–35% chiều cao; nhân vật cao khoảng 50–56 px; cân đối với villager |
| Baseline | Đế hai chân nằm trên cùng một đường ngang, căn giữa dưới (bottom-center) |
| Outline | 1 px, màu tối (gần `#1d1420`), bao quanh toàn bộ silhouette |
| Bóng | 3–4 tông mỗi vật liệu, ánh sáng từ trái trên; cạnh phải và hem dưới tối hơn |
| Lề an toàn | Nội dung cách mép canvas ≥ 2 px (không cắt cạnh) |
| Cạnh pixel | Pixel cứng, không anti-alias, không pixel lẻ rời rạc |
| Phóng | Không phóng nội suy; nếu vẽ ở 32×32 thì phóng nearest ×2 |

## 4. Visual brief 13 nghề (rút từ hồ sơ §4, dùng trong prompt)

Entity ID là trạng thái **Proposed** trong hồ sơ. Tên file sprite theo Entity ID; nếu Owner đổi ID, đổi tên file theo.

| # | Nghề (Entity ID) | Job Site Block (tham chiếu, không làm sprite) | [BRIEF] dùng trong prompt | Silhouette chính | Nguồn |
|---|---|---|---|---|---|
| 1 | Farmer (`farmer`) | Composter | Áo nâu, tạp dề vàng nhạt, mũ rơm rộng vành. Đạo cụ: túi hạt giống đeo hông; tay phải ném hạt. Bảng: nâu đất, vàng rơm, xanh lá mầm. | Mũ rơm vành rộng | [PROFESSION-01](../game-design/characters/professions/PROFESSION-01-FARMER.md) §4 |
| 2 | Fisherman (`fisherman`) | Barrel | Mũ vải xô, áo xanh biển, ủng cao su. Đạo cụ: cần câu gỗ dài chéo qua người, dây trắng, phao đỏ-trắng. Bảng: xanh biển, nâu gỗ, đỏ phao. | Cần câu chéo qua người | [PROFESSION-02](../game-design/characters/professions/PROFESSION-02-FISHERMAN.md) §4 |
| 3 | Fletcher (`fletcher`) | Fletching Table | Mũ có cắm lông vũ, áo nâu đỏ. Đạo cụ: cung gỗ, ống tên sau lưng, đầu mũi tên mặc định màu trắng. Bảng: nâu gỗ, đỏ đất. | Lông vũ trên mũ + ống tên | [PROFESSION-03](../game-design/characters/professions/PROFESSION-03-FLETCHER.md) §4 |
| 4 | Librarian (`librarian`) | Lectern | Mũ đọc sách đỏ, kính tròn, áo trắng viền đỏ. Đạo cụ: sách enchant mở trước ngực, bìa và trang tím nhạt. Bảng: đỏ sẫm, trắng giấy, tím enchant. | Sách mở trước ngực | [PROFESSION-04](../game-design/characters/professions/PROFESSION-04-LIBRARIAN.md) §4 |
| 5 | Cleric (`cleric`) | Brewing Stand | Áo choàng tím dài, viền vàng. Đạo cụ: bình thuốc đỏ giơ cao trong tay; vài bình nhỏ ở thắt lưng. Bảng: tím, vàng, đỏ thuốc. | Áo choàng dài, bình giơ cao | [PROFESSION-05](../game-design/characters/professions/PROFESSION-05-CLERIC.md) §4 |
| 6 | Armorer (`armorer`) | Blast Furnace | Mặt nạ hàn đen vuông che mặt, tạp dề da sẫm. Đạo cụ: kẹp sắt dài cầm thỏi sắt nung đỏ. Bảng: đen than, xám sắt, cam đỏ kim loại nóng. | Mặt nạ vuông, kẹp dài | [PROFESSION-06](../game-design/characters/professions/PROFESSION-06-ARMORER.md) §4 |
| 7 | Weaponsmith (`weaponsmith`) | Grindstone | Miếng che một mắt, tạp dề da đen. Đạo cụ: rìu sắt sáng bóng, cán quấn da, vác trên vai. Bảng: đen, nâu da, bạc thép. | Rìu lớn vác vai, miếng che mắt | [PROFESSION-07](../game-design/characters/professions/PROFESSION-07-WEAPONSMITH.md) §4 |
| 8 | Toolsmith (`toolsmith`) | Smithing Table | Tạp dề đen, găng tay. Đạo cụ: búa cầm tay; thắt lưng có cuốc, rìu, xẻng. Bảng: đen, nâu gỗ, xám sắt. | Thắt lưng dụng cụ nổi bật | [PROFESSION-08](../game-design/characters/professions/PROFESSION-08-TOOLSMITH.md) §4 |
| 9 | Butcher (`butcher`) | Smoker | Tạp dề trắng (vài vết bẩn), băng đô đỏ. Đạo cụ: dao chặt thịt bản rộng; vài dao nhỏ giắt tạp dề. Bảng: trắng tạp dề, đỏ băng đô, xám thép. | Dao chặt thịt bản rộng | [PROFESSION-09](../game-design/characters/professions/PROFESSION-09-BUTCHER.md) §4 |
| 10 | Leatherworker (`leatherworker`) | Cauldron | Tạp dề da nâu, găng tay da. Đạo cụ: roi da cuộn; tấm da thuộc vắt vai. Bảng: nâu da, be, xanh nước. | Tấm da thuộc lớn trên vai | [PROFESSION-10](../game-design/characters/professions/PROFESSION-10-LEATHERWORKER.md) §4 |
| 11 | Shepherd (`shepherd`) | Loom | Áo nâu, mũ vải, tay áo trắng len. Đạo cụ: kéo xén lông lớn giơ ngang; vài sợi len trắng vướng trên vai. Bảng: nâu, trắng len, đỏ (chỉ vết Bleed nhỏ). | Kéo xén lông giơ ngang | [PROFESSION-11](../game-design/characters/professions/PROFESSION-11-SHEPHERD.md) §4 |
| 12 | Cartographer (`cartographer`) | Cartography Table | Kính một mắt, áo trắng viền nâu. Đạo cụ: bản đồ cuộn trong tay, la bàn đeo cổ. Bảng: trắng giấy, nâu da, vàng đồng, đỏ dấu X. | Bản đồ mở trước người | [PROFESSION-12](../game-design/characters/professions/PROFESSION-12-CARTOGRAPHER.md) §4 |
| 13 | Mason (`mason`) | Stonecutter | Tạp dề đá xám, găng tay xám. Đạo cụ: viên gạch đá giơ cao trên vai; bay xây nhỏ giắt thắt lưng. Bảng: xám đá, nâu, trắng bụi. | Viên gạch giơ cao trên vai | [PROFESSION-13](../game-design/characters/professions/PROFESSION-13-MASON.md) §4 |

Lưu ý khi viết [BRIEF]:
- Chỉ mô tả trạng thái đứng yên. Hiệu ứng (hạt, vệt, Bleed, Hooked, Charted…) không vẽ vào sprite.
- Fletcher: sprite mặc định dùng đầu mũi tên trắng. Các biến thể màu theo loại mũi tên là câu hỏi mở (§10).
- Librarian: sách có tông tím nhạt để gợi enchant, không vẽ ánh sáng phát quang.

## 5. Prompt (theo khối của skill)

Dùng khối này cho từng sprite. Thay `[NAME]` và `[BRIEF]` theo §4:

```text
ROLE/PURPOSE: production Defender sprite for a Minecraft-style tower defense game, Grassland battlefield
SUBJECT: a Classic [NAME] Villager, [BRIEF], standing idle, arms relaxed except the held prop
VIEW: side view, three-quarter turn, facing right, full body, feet on one baseline
ART DIRECTION: basic Minecraft pixel art, hard pixel edges, 1 px dark outline around the silhouette,
  3–4 value tones per material, light from upper-left, darker right side and hem,
  no anti-aliasing, no gradients, no noise
GAME-SCALE READ: the held prop and the villager's silhouette must read at 64×64 on a grass background;
  head about one third of total height
TECHNICAL OUTPUT: 64×64 px, RGBA, transparent background (true alpha), single sprite, no frame grid
LOCKS: match the proportions, outline weight, shading style and palette roles of the reference
  sprites villager.png and master_trader.png; keep the robe shape classic villager
EXCLUDE: text, labels, border frames, mockup chrome, scenery, shadows on the ground, multiple characters,
  cropped edges, signatures, watermarks
```

Thêm vào sau khối trên: đính kèm `villager.png` làm ảnh tham chiếu. Từ Đợt 2, đính kèm thêm seed Đợt 1 đã duyệt.

## 6. Quy trình theo đợt

| Đợt | Nghề | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Shepherd, Mason | **Đã duyệt & tích hợp (2/2)** | `apps/web/public/assets/sprites/defenders/{shepherd,mason}.png` |
| 2 | Farmer, Fisherman, Fletcher, Librarian | **Đã duyệt & tích hợp (4/4)** | `apps/web/public/assets/sprites/defenders/{farmer,fisherman,fletcher,librarian}.png` |
| 3 | Cleric, Armorer, Weaponsmith, Toolsmith | **Đã duyệt & tích hợp (4/4)** | `apps/web/public/assets/sprites/defenders/{cleric,armorer,weaponsmith,toolsmith}.png` |
| 4 | Butcher, Leatherworker, Cartographer | **Đã duyệt & tích hợp (3/3)** | `apps/web/public/assets/sprites/defenders/{butcher,leatherworker,cartographer}.png` |

Mỗi đợt thực hiện theo các bước sau:

1. **Seed (chỉ Đợt 1):** tạo 4–6 ứng viên Shepherd bằng prompt trên. Chọn một seed mạnh nhất theo §7 (không phải mẫu đẹp nhất riêng lẻ).
2. **Sinh ứng viên:** mỗi nghề trong đợt tạo ảnh qua `image-generator` (`generate_image`) dùng prompt §5, đổi `[NAME]` và `[BRIEF]`. Đính kèm `villager.png`, `master_trader.png` và seed Đợt 1 đã duyệt (`shepherd.png`).
3. **Chuẩn hóa deterministic (Pillow):** vì `generate_image` xuất `.jpg` nền trắng trong thư mục artifact, cần chạy script Pillow để: flood-fill tách nền trắng (lưu ý kiểm tra và đục luôn các lỗ trắng khép kín bên trong dây cung/tay cầm nếu có), scale `NEAREST` về chiều cao ~53 px (baseline đặt tại `y = 59`, lề ≥ 2 px), quantize `MEDIANCUT` ≤ 34 màu không dither, giữ alpha nhị phân `{0, 255}` ở kích thước `64×64 RGBA`.
4. **Kiểm tra kỹ thuật** (từ thư mục gốc repo):

```bash
python .agents/skills/create-game-assets/scripts/asset_report.py <file.png> \
  --expect-size 64x64 --require-alpha --max-colors 48 --json
```

Loại ứng viên có bất kỳ `problems` nào, hoặc `content_bounds` chạm mép (0 hoặc 63).

5. **Contact sheet:** dựng sheet gồm ứng viên của đợt cùng tham chiếu (villager, master_trader, skeleton, và seed Đợt 1 nếu có):

```bash
python .agents/skills/create-game-assets/scripts/build_preview_sheet.py \
  <refs and candidates> --out docs/assets/candidates/T-16/<batch>/compare-sheet.png \
  --columns 5 --cell-size 224
```

6. **Đánh giá** theo §7. Ghi kết quả vào `docs/assets/candidates/T-16/<batch>/README.md`.
7. **Trình Owner duyệt** sheet và các file đã chọn của đợt. Không tích hợp khi chưa có duyệt. Đợt sau chỉ mở khi đợt này được duyệt hoặc chốt chỉnh sửa.

Thư mục đầu ra theo đợt: `docs/assets/candidates/T-16/batch-1/` … `batch-4/`. Đợt 1 sẽ tạo thư mục `batch-1/` khi bắt đầu.

## 7. Tiêu chí chấp nhận (cả bốn đều phải đạt)

- **Cohesion:** outline cùng độ dày và màu với villager; bóng cùng hướng sáng; mật độ chi tiết tương đương; không nổi bật hơn so với master_trader khi đặt cạnh.
- **Gameplay read:** đọc được ở kích thước thật 64×64 trên nền cỏ; đạo cụ đặc trưng (cung, kéo, gạch, rìu, dao…) nhận ra ngay mà không cần phóng to.
- **Kỹ thuật:** đạt toàn bộ `asset_report.py`; alpha thật; không cắt mép; không chữ, không khung.
- **Phân biệt:** silhouette của nghề không trùng với nghề khác trong cùng đợt, và không trùng với nghề ở đợt trước. Kiểm tra lại trên contact sheet tổng 13 nghề trước khi tích hợp đợt cuối.

Nếu có vấn đề về cohesion, quay lại seed và chỉnh bằng một biến mỗi lần. Không viết lại prompt tổng quát.

## 8. Tích hợp sau khi Owner duyệt (không làm trước)

Chỉ thực hiện khi có duyệt rõ ràng, và tích hợp theo từng đợt đã duyệt:

1. Copy file đã duyệt vào `apps/web/public/assets/sprites/defenders/<entity_id>.png`.
2. Thêm entry vào `DEFENDER_SPRITE_ASSETS` trong `packages/game/src/assets/asset-manifest.ts`, cùng khuôn với `master_trader` (`key: 'mfd-def-<id>'`, `width: 64`, `height: 64`, `category: 'defender'`).
3. Cập nhật `packages/game/tests/asset-manifest.test.ts`. Số liệu hiện tại đã kiểm tra trên mã: `DEFENDER_SPRITE_ASSETS` 22, `ALL_GAME_ASSETS` 54. Mỗi đợt tăng theo số sprite được tích hợp:
   - Đủ 13 nghề: `DEFENDER_SPRITE_ASSETS` 22 → 35; `ALL_GAME_ASSETS` 54 → 67.
   - Thêm `getDefenderAsset('<entity_id>')` cho từng nghề đã tích hợp.
4. Chạy `pnpm typecheck` và `npx vitest run` trong `packages/game`.
5. Ghi provenance (công cụ, ngày, prompt, file seed) theo [provenance.md](../../.agents/skills/create-game-assets/references/provenance.md) vào thư mục ứng viên của đợt.

Không commit trong bước này trừ khi có ủy quyền riêng.

## 9. Đầu ra cần có

Với mỗi đợt:
- Thư mục `docs/assets/candidates/T-16/<batch>/` gồm: ứng viên đã chọn, `compare-sheet.png`, `README.md` (trạng thái, kết quả QA, provenance).
- Báo cáo ngắn: seed nào được chọn, vì sao, các vấn đề còn lại, và câu hỏi cho Owner.

Khi xong cả 4 đợt: contact sheet tổng 13 nghề để kiểm tra phân biệt và đồng bộ.

## 10. Câu hỏi mở cho Owner

1. **Đợt 1:** bắt đầu lại Đợt 1 qua Antigravity theo §5 và §6? Ứng viên v3 đã bị xóa vì chưa đạt cohesion (đầu, bóng, dáng 3/4).
2. **Entity ID:** cả 13 ID đang ở trạng thái Proposed. Chốt trước khi đặt tên file.
3. **Fletcher:** sprite có cần biến thể đầu mũi tên theo loại (Poison xanh, Flame cam, Firework nhiều màu) hay chỉ một sprite mặc định?
4. **Hướng tạo ảnh:** Antigravity là bên tạo ảnh chính. Pipeline vẽ pixel trong repo chỉ dùng để kiểm chứng và làm nháp, không dùng làm asset cuối.
5. **Liên kết runtime:** chưa xác minh cách profession JSON trong `packages/game-data` tham chiếu sprite khi chạy. Cần kiểm tra trước khi tích hợp đợt đầu.
