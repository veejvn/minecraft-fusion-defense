**Repository path:** `docs/development/T-16-BLOCK-ASSET-GENERATION-PLAN.md`  
**Project:** Minecraft Fusion Defense  
**Status:** **Đã hoàn tất & tích hợp đủ 17/17 sprite (2026-12-12)** — 13 Job Site Block (`sprites/items/block_<id>.png`, `JOB_SITE_BLOCK_SPRITE_ASSETS`) + 4 khối kỹ năng (`effects/<id>.png`, `EFFECT_SPRITE_ASSETS`) đã vào `asset-manifest.ts` và pass `asset-manifest.test.ts`.  
**Liên quan:** [T-16 Villager Profession Defenders Plan](T-16-VILLAGER-PROFESSION-DEFENDERS-PLAN.md) (G-1, G-2, Phase 5) · [T-16 Sprite Generation Plan](T-16-SPRITE-GENERATION-PLAN.md) · [Sprite Guidelines](../assets/SPRITE_GUIDELINES.md) · [Asset Guidelines](../assets/ASSET_GUIDELINES.md) · [Documentation Policy](../DOCUMENTATION_POLICY.md)

> Quy trình tham chiếu: skill `.agents/skills/create-game-assets`. Tài liệu này là đầu vào cho phiên tạo ảnh chuyên biệt. Không tự coi asset là đạt hoặc tích hợp vào runtime khi chưa có Owner duyệt.

## 1. Mục tiêu và phạm vi

Tạo bộ sprite **64×64 RGBA** đồng bộ phong cách cho **17 khối** phục vụ hệ thống 13 Profession Villager trong T-16:

1. **13 Job Site Block** (item riêng mua bằng Emerald để Fusion với `Villager`, theo G-1 & G-2):
   - `composter`, `barrel`, `fletching_table`, `lectern`, `brewing_stand`, `blast_furnace`, `grindstone`, `smithing_table`, `smoker`, `cauldron`, `loom`, `cartography_table`, `stonecutter`.
2. **4 sprite khối kỹ năng** (render trực tiếp trên bàn cờ Grassland 5×10):
   - **Tường đá Mason (3 mức hư hại theo % HP còn lại):** `stone_wall_intact` (`> 66%` HP), `stone_wall_cracked` (`33%–66%` HP), `stone_wall_broken` (`< 33%` HP), bám theo [PROFESSION-13-MASON.md](../game-design/characters/professions/PROFESSION-13-MASON.md) §4 & §8.
   - **Khối len lăn Shepherd:** `wool_avalanche` (cuộn len trắng lớn lăn dọc lane cuốn Enemy lùi 3 ô), bám theo [PROFESSION-11-SHEPHERD.md](../game-design/characters/professions/PROFESSION-11-SHEPHERD.md) §4 & §8.

**Ngoài phạm vi:** animation nhiều frame (sụp tường/vụn bụi), VFX hạt (`Shatter` / `Bleed` / khói), Slime của Oozing, và tích hợp code UI shop Job Site Block trước khi Phase 1–4 yêu cầu.

## 2. Tham chiếu bắt buộc (đọc trước khi tạo)

Mở và đối chiếu trực tiếp các file sau trước khi viết prompt cho `image-generator`:

- `apps/web/public/assets/sprites/items/village_chest_closed.png` — **chuẩn góc khối 3/4 isometric**, kích thước `64×64`, `28` màu, `bounds [9, 16, 55, 59]`, outline tối `1 px`, sáng trên-trái.
- `apps/web/public/assets/sprites/items/emerald.png` & `power_crystal.png` — chuẩn độ tương phản và độ đọc của icon khi thu nhỏ trên HUD/thẻ shop (`20–24 px`).
- `apps/web/public/assets/effects/vfx_ice_block.png` — chuẩn khối kỹ năng `64×64` đặt trên ô cỏ bàn cờ 5×10.

Từ **Đợt B2** trở đi, đính kèm thêm **seed đã duyệt của Đợt B1** (`docs/assets/candidates/T-16-blocks/batch-1/barrel.png`) để giữ đồng nhất góc khối, độ dày viền và mật độ chi tiết giữa toàn bộ 17 khối.

## 3. Khung kỹ thuật (khóa, không thương lượng)

| Hạng mục | 13 Job Site Block | 3 trạng thái Tường đá Mason | Khối len lăn Shepherd |
|---|---|---|---|
| Kích thước & Format | `64×64 px`, PNG RGBA | `64×64 px`, PNG RGBA | `64×64 px`, PNG RGBA |
| Alpha | Nền trong suốt thật (`alpha` chỉ `{0, 255}`), không nền trắng/checkerboard | Như bên | Như bên |
| Số màu | `<= 48` màu (mục tiêu `20–34` màu) | `<= 48` màu (mục tiêu `18–30` màu) | `<= 48` màu (mục tiêu `16–28` màu) |
| Góc nhìn | 3/4 isometric nhẹ như `village_chest_closed.png` (thấy mặt trên, mặt trước, cạnh trái) | Chính diện hơi nghiêng 3/4 hướng cản cột từ phải qua | Tròn-vuông 3/4 isometric |
| Tỉ lệ & Căn lề | Rộng/cao khối ~`44–48 px`, đáy tại `y = 58–59`, lề an toàn `>= 2 px` | Cao `50–54 px`, rộng `44–48 px`, đáy tại `y = 59`, **khóa cứng cùng silhouette ngoài & baseline** giữa 3 mức HP để không nhảy hình | Đường kính `46–50 px`, **căn tâm đúng `(32, 32)`** để code Phaser xoay đều khi lăn |
| Outline & Bóng | `1 px` tối (`#1d1420` hoặc `#0f172a`), sáng từ trên-trái, 3–4 tông/vật liệu, cạnh pixel cứng (không anti-alias, không gradient mượt) | Như bên | Như bên |

## 4. Visual brief 17 khối (dùng trong prompt)

| # | ID đề xuất | Nhóm | Nghề liên kết | `[BRIEF]` chi tiết tạo hình & đọc ở cỡ nhỏ (24 px & 64 px) | Bảng màu chính | Lưu ý tách nền |
|---|---|---|---|---|---|---|
| 1 | `barrel` *(Seed)* | Block | Fisherman | Thùng gỗ hình trụ-hộp dựng đứng, thanh gỗ dọc kết hợp 2 đai sắt tối chạy ngang, mặt trên có nút đậy tròn nhỏ lệch góc | Nâu gỗ ấm, xám sắt tối | Khối đặc, khớp trực tiếp góc `village_chest_closed.png` |
| 2 | `composter` | Block | Farmer | Thùng ủ gỗ hở miệng trên (viền khung gỗ dày tạo lòng rỗng ở trên), mặt hông có các thanh gỗ ngang xếp bậc, bên trong miệng là lớp đất/phân mùn xanh-nâu | Nâu gỗ nhạt, nâu đất, xanh mầm | Giữ miệng hở không lẫn vào nền |
| 3 | `fletching_table` | Block | Fletcher | Bàn chế tạo gỗ bạch dương sáng, mặt trên đặt hình bia ngắm/bản khắc mũi tên trắng-đỏ, mặt trước treo công cụ khắc lông và cung nhỏ | Vàng kem gỗ bạch dương, nâu gỗ, đỏ/trắng bia | Khối hộp gọn, họa tiết mặt trên & trước phải rõ ở 24 px |
| 4 | `smithing_table` | Block | Toolsmith | Bàn rèn hai tầng: mặt trên và viền trên là khối sắt xám đậm bóng kim loại có búa/kìm chạm nổi, thân dưới là khung gỗ nâu sẫm viền đinh tán | Xám sắt đậm, xanh xám nhạt, nâu gỗ tối | Khối hộp đặc |
| 5 | `blast_furnace` | Block | Armorer | Lò luyện kim đá trơn xám tối kết cấu khối giáp sắt vuông vức, giữa mặt trước có cửa lò vòm thấp phát sáng cam-đỏ than hồng ấm, phía trên ống xả tối | Đá xám đậm, sắt đen, cam-vàng than hồng | Phân biệt silhouette với `smoker` (khối vuông vức, kim loại dày) |
| 6 | `smoker` | Block | Butcher | Lò hun khói kết hợp khung gỗ nâu sậm bọc quanh đá xám, miệng lò chính diện có hốc lửa cam, hai bên sườn đá đục lỗ thoát khói sẫm | Nâu gỗ cháy, xám đá, cam lửa | Đọc rõ khung gỗ chéo/viền quanh đá |
| 7 | `loom` | Block | Shepherd | Khung cửi gỗ với mặt trước là khung sợi dọc căng chỉ trắng-kem và con thoi ngang, phía trên có cuộn chỉ màu nhô nhẹ | Nâu gỗ, trắng kem sợi dệt, xám nhạt | Giữ phần khung chỉ trắng tách biệt nền bằng viền 1 px khép kín |
| 8 | `cartography_table` | Block | Cartographer | Bàn gỗ tối đặt tấm bản đồ cuộn mở rộng chiếm trọn mặt trên (kèm vết mực xanh/nâu và đường nét chữ thập), mặt trước có khe chứa cuộn giấy và la bàn nhỏ | Nâu gỗ đậm, vàng giấy bản đồ, xanh mực, đỏ dấu X | Đảm bảo viền 1 px bao kín phần bản đồ trắng-vàng trên mặt bàn |
| 9 | `lectern` | Block | Librarian | Giá đọc sách gỗ có chân trụ hẹp ở giữa, đế vuông, và mặt nghiêng trên đỉnh đặt cuốn sách bìa đỏ-nâu đang mở trang trắng | Nâu gỗ sồi, đỏ bìa sách, trắng trang giấy | **Lỗ hở dưới chân đế/bàn nghiêng:** tách sạch nền giữa cạnh bàn nghiêng và chân trụ |
| 10 | `brewing_stand` | Block | Cleric | Đế đá 3 chân mỏng, trụ đồng vàng vươn lên với 3 tay đỡ uốn cong treo 2–3 bình thủy tinh nhỏ đựng thuốc đỏ/tím (không phát sáng mờ) | Xám đá, vàng đồng rực, đỏ/tím thuốc | **Nhiều khe hở giữa 3 tay đỡ và đế:** phải đục sạch toàn bộ nền trắng bên trong khung |
| 11 | `grindstone` | Block | Weaponsmith | Bánh xe đá tròn xám dày nằm giữa hai thanh kẹp gỗ nâu hình chữ Y/khung tam giác ngắn | Xám đá sáng, nâu gỗ, đen trục | **Khe tam giác dưới bánh đá / chân gỗ:** tách nền sạch ở khoảng trống dưới gầm |
| 12 | `cauldron` | Block | Leatherworker | Vạc sắt đúc dày màu xám đen, 4 chân ngắn kê sát đáy, miệng mở bên trên chứa mặt nước xanh lam trong | Xám sắt than, xanh nước lam, viền đen | **Khe giữa 2 chân trước-sau ở đáy:** tách nền trắng gọn giữa các chân |
| 13 | `stonecutter` | Block | Mason | Đế phiến đá thấp màu xám sáng, chính giữa mặt trên nhô thẳng đứng lưỡi cưa đĩa thép có răng cưa rõ nét | Xám đá nhạt, xám thép sắc, viền tối | **Lưỡi cưa nhô cao:** đọc rõ hình bán nguyệt có răng ở cả cỡ 24 px |
| 14 | `stone_wall_intact` | Kỹ năng | Mason | Bức tường gạch đá Stone Brick nguyên vẹn xếp so le 3–4 hàng, đầu tường có rãnh răng cưa nhẹ dạng thành lũy, bám rêu xám nhẹ ở chân | Xám đá 3 tông, vữa xám đậm | Khóa silhouette chuẩn làm gốc cho trạng thái 2 & 3 |
| 15 | `stone_wall_cracked` | Kỹ năng | Mason | Giữ **nguyên 100% đường bao ngoài & màu đá** của `stone_wall_intact`, thêm 2–3 đường nứt tối sắc nét chạy xéo và 1–2 viên gạch hơi sứt nhỏ ở góc trên | Như trên + đen rãnh nứt | Tuyệt đối không xê dịch baseline/chiều rộng-cao |
| 16 | `stone_wall_broken` | Kỹ năng | Mason | Giữ **nguyên khung nền/chân tường** của `stone_wall_intact`, mảng tường giữa nứt toác sâu, khuyết 2–3 khối gạch trên đỉnh và lòi cạnh đá vỡ sắc, mảnh vụn nhỏ sát chân | Như trên + xám sáng lõi đá vỡ | Không rời rạc mất khối; vẫn chắn rõ ô tường 50 px |
| 17 | `wool_avalanche` | Kỹ năng | Shepherd | Cuộn khối len trắng cừu khổng lồ dạng cầu-hộp pixel (xoắn tròn lớp len bồng bềnh từ ngoài vào tâm, viền ngoài có gợn bông đều), 1 px dark outline | Trắng kem, xám ấm bóng len, be nhạt | Căn **chính tâm `(32, 32)`** đường kính ~48 px; không có viền trắng sót do nền lẫn len |

## 5. Khung Prompt (theo khối của skill)

### Mẫu A — Cho 13 Job Site Block (dùng `village_chest_closed.png` + từ Đợt B2 kèm `barrel.png`)

```text
ROLE/PURPOSE: production UI icon and drag-to-fuse block item for a Minecraft-style tower defense game
SUBJECT: an isometric pixel-art [NAME] workstation block, [BRIEF]
VIEW: three-quarter isometric cube view matching the perspective of village_chest_closed.png (top face, front face, left face visible)
ART DIRECTION: basic Minecraft pixel art, hard pixel edges, 1 px dark outline (#1d1420) around the entire outer silhouette, 3–4 value tones per material, light from upper-left, darker right face and bottom edge, no anti-aliasing, no gradients, no noise
GAME-SCALE READ: crisp iconic block silhouette and focal detail must stay readable at both 24x24 HUD shop size and 64x64 battlefield drag preview
TECHNICAL OUTPUT: 64x64 px target on pure solid white or transparent background, single centered block with >= 6 px margin, no ground shadow
LOCKS: strictly match the cube angle, 1 px dark outline weight, pixel density, and shading contrast of village_chest_closed.png (and barrel.png once approved)
EXCLUDE: text, labels, border frames, ground shadow, floating particles, multiple blocks, Villager character, cropped edges
```

### Mẫu B — Cho 4 Khối kỹ năng (`stone_wall_*` và `wool_avalanche`, kèm `vfx_ice_block.png` + `village_chest_closed.png`)

```text
ROLE/PURPOSE: production battlefield skill obstacle / projectile sprite for a Minecraft-style tower defense game on a 5x10 Grassland grid
SUBJECT: [NAME], [BRIEF]
VIEW: [3/4 front-facing defensive barricade block for stone_wall / centered circular-boxy rolling wool boulder for wool_avalanche]
ART DIRECTION: basic Minecraft pixel art, hard pixel edges, 1 px dark outline (#1d1420) around silhouette, 3–4 value tones per material, light from upper-left, no anti-aliasing, no smooth gradients, no blur
GAME-SCALE READ: reads clearly over dark/light green grass tiles at 64x64 without blending into the ground
TECHNICAL OUTPUT: 64x64 px target on pure solid white or transparent background, single centered object, no ground shadow
LOCKS: match pixel density and outline weight of vfx_ice_block.png and village_chest_closed.png
EXCLUDE: text, labels, UI chrome, ground shadow, dust particles, characters, cropped edges
```

*(Với `stone_wall_cracked` và `stone_wall_broken`, ưu tiên truyền `stone_wall_intact.png` đã chuẩn hóa làm ảnh **edit/reference** để khóa nguyên đường bao và tỉ lệ.)*

## 6. Quy trình theo đợt (`docs/assets/candidates/T-16-blocks/`)

| Đợt | Thư mục đầu ra | Danh sách sprite | Trạng thái | Ghi chú |
|---|---|---|---|---|
| **Đợt B1 (Seed)** | `batch-1/` | `barrel` *(seed)*, `composter`, `fletching_table`, `smithing_table` | **Đã duyệt & tích hợp (4/4)** | Copy vào `sprites/items/block_<id>.png` |
| **Đợt B2** | `batch-2/` | `blast_furnace`, `smoker`, `loom`, `cartography_table` | **Đã duyệt & tích hợp (4/4)** | Copy vào `sprites/items/block_<id>.png` |
| **Đợt B3** | `batch-3/` | `lectern`, `brewing_stand`, `grindstone`, `cauldron`, `stonecutter` | **Đã duyệt & tích hợp (5/5)** | Copy vào `sprites/items/block_<id>.png` |
| **Đợt B4 (Kỹ năng)** | `batch-4/` | `stone_wall_intact`, `stone_wall_cracked`, `stone_wall_broken`, `wool_avalanche` | **Đã duyệt & tích hợp (4/4)** | Copy vào `effects/<id>.png`; xem `compare-sheet-all-17.png` |

Mỗi đợt thực hiện tuần tự 6 bước (theo kinh nghiệm chuẩn hóa từ T-16 character sprites):

1. **Sinh ảnh qua `image-generator`** (`generate_image`), không dùng script vẽ tay làm asset cuối.
2. **Chuẩn hóa deterministic (Pillow):**
   - `generate_image` lưu `.jpg` nền trắng vào artifact directory -> viết script Python: flood-fill tách nền trắng từ 4 góc **kèm kiểm tra/đục sạch mọi đảo trắng khép kín** bên trong khe (`brewing_stand`, `grindstone`, `cauldron`, `lectern`, các kẽ của `loom`/`stone_wall`).
   - Scale `NEAREST` khớp kích thước §3 (Job Site Block cao ~`46 px`, baseline `y = 58–59`; `stone_wall_*` cao `52 px`, baseline `y = 59`; `wool_avalanche` rộng/cao `48 px`, căn tâm `(32, 32)`).
   - Quantize `MEDIANCUT` tối đa `32` màu (không dither), alpha nhị phân `{0, 255}`.
3. **Kiểm tra kỹ thuật** (PowerShell, từ thư mục gốc repo):
   ```powershell
   python .agents/skills/create-game-assets/scripts/asset_report.py docs/assets/candidates/T-16-blocks/<batch>/*.png --expect-size 64x64 --require-alpha --max-colors 48 --json
   ```
   Loại/chỉnh ngay nếu có bất kỳ `problems` nào hoặc `content_bounds` chạm `0`/`63`.
4. **Dựng Contact Sheet** (gồm ref `village_chest_closed.png`, `vfx_ice_block.png`, `barrel.png` và các ứng viên đợt):
   ```powershell
   python .agents/skills/create-game-assets/scripts/build_preview_sheet.py apps/web/public/assets/sprites/items/village_chest_closed.png apps/web/public/assets/effects/vfx_ice_block.png docs/assets/candidates/T-16-blocks/<batch>/*.png --out docs/assets/candidates/T-16-blocks/<batch>/compare-sheet.png --columns 4 --cell-size 224
   ```
5. **Kiểm tra trực quan** `compare-sheet.png` bằng `read_file` ở cả 24 px tinh thần icon HUD và phóng to trên nền caro.
6. **Ghi `README.md`** trong từng `batch-N/` (bảng QA `asset_report.py`, đánh giá §7, provenance) và cập nhật `docs/assets/candidates/T-16-blocks/README.md`, trình Owner duyệt từng đợt trước khi mở đợt tiếp theo.

## 7. Tiêu chí chấp nhận

- **Cohesion:** Độ dày viền `1 px`, hướng sáng trên-trái, góc khối 3/4 và độ sắc pixel của 13 block đồng bộ với `village_chest_closed.png`; 4 khối kỹ năng đồng bộ với `vfx_ice_block.png` và tường/cỏ bàn cờ.
- **Gameplay read:** Khi thu nhỏ xuống ~`22×22 px` trên thanh shop/HUD (đặc biệt trên điện thoại), vẫn phân biệt được ngay 13 block; trên nền cỏ xanh đậm/nhạt của bàn cờ 5×10, `stone_wall_*` và `wool_avalanche` nổi khối rõ rệt không lẫn màu nền.
- **Kỹ thuật:** Đạt 100% `asset_report.py` (`64×64 RGBA`, alpha thật `{0, 255}`, `<= 48` màu, không cắt mép, không chữ/bóng đổ mặt đất, không đọng nền trắng trong khe).
- **Phân biệt:** Không bị nhầm lẫn hình dáng giữa các block cùng chất liệu (gỗ: `barrel` vs `composter` vs `loom` vs `cartography_table`; kim loại/đá tối: `blast_furnace` vs `smoker` vs `cauldron` vs `smithing_table`). Đánh giá lại trên `compare-sheet-all-17.png` trước khi tích hợp.

## 8. Tích hợp sau khi Owner duyệt (chưa làm trước)

Chỉ thực hiện khi có lệnh duyệt từ Owner (và có thể tách theo nhu cầu của Phase 1–4):

1. Đặt 13 Job Site Block vào `apps/web/public/assets/sprites/items/` (theo quy ước đặt tên đã chốt ở §9) và 4 khối kỹ năng vào `apps/web/public/assets/effects/`.
2. Khai báo entry vào `ITEM_SPRITE_ASSETS` (hoặc export `BLOCK_SPRITE_ASSETS` riêng) và `EFFECT_SPRITE_ASSETS` trong [asset-manifest.ts](../../packages/game/src/assets/asset-manifest.ts).
3. Cập nhật test đếm asset trong `packages/game/tests/asset-manifest.test.ts` (khi đủ cả 17 khối: `ALL_GAME_ASSETS` tăng thêm `+17` so với mốc hiện tại).
4. Chạy xác minh:
   ```powershell
   pnpm typecheck; if ($LASTEXITCODE -eq 0) { pnpm --filter @mfd/game test }
   ```
5. Không commit/push khi chưa có yêu cầu riêng.

## 9. Câu hỏi mở cho Owner (trước bước tích hợp, không chặn tạo ứng viên)

1. **Quy ước đường dẫn & tên file lúc tích hợp:** Đặt 13 Job Site Block vào `apps/web/public/assets/sprites/items/block_<id>.png` (chung nhóm `ITEM_SPRITE_ASSETS` vì G-2 chốt là *item riêng*) hay tạo thư mục mới `apps/web/public/assets/sprites/blocks/<id>.png`? *(Trong lúc tạo ứng viên tạm lưu gọn bằng `<id>.png` trong `docs/assets/candidates/T-16-blocks/`).*
2. **Tường đá Mason:** Game có dùng đủ cả **3 trạng thái hư hại** (`intact`, `cracked`, `broken`) hay gộp 2 trạng thái (`intact` + `cracked`)? *(Kế hoạch đề xuất tạo đủ 3 mức theo `PROFESSION-13-MASON.md` §4.)*
3. **Khối len Shepherd (`wool_avalanche`):** Dùng **1 sprite căn tâm rồi xoay bằng tween/angle của Phaser** khi lăn dọc lane, hay cần thêm frame vệt lăn? *(Đề xuất 1 sprite căn tâm `(32, 32)` để Phaser xoay mượt và gọn manifest.)*
