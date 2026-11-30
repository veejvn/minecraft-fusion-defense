**Repository path:** `docs/assets/ASSET_GUIDELINES.md`  
**Project:** Minecraft Fusion Defense  
**Status:** Draft v1.0 — nội dung Confirmed kế thừa tài liệu dự án; lịch trình, thông số kỹ thuật và lựa chọn chưa duyệt giữ Proposed/TBD.

**Current authority:** [Repository Documentation Policy](../DOCUMENTATION_POLICY.md). The 2026-11-03 Notion baseline is archival; confirmed decisions preserved in current repository documents remain valid. Draft/Proposed/Prototype/TBD remain unapproved.

## 1. Mục tiêu

**Confirmed:** basic Minecraft-style Pixel Art cho Base Defender, Enemy, Fusion Defender và battlefield Grassland; simple animations được chấp nhận. Placeholder-only không đáp ứng tiêu chí hình ảnh cuối Functional MVP. Sprite dimensions/frame counts và pipeline cụ thể vẫn TBD.

**Confirmed:** Functional MVP không bắt buộc SFX hoặc BGM; audio không phải acceptance blocker.

Pixel dimensions, atlas layout, source licensing/attribution policy và pipeline details vẫn Proposed/TBD.

## 2. Asset Categories

| Nhóm | Phạm vi MVP |
| --- | --- |
| Defender sprites | 5 Base + 15 Fusion Defenders chiến đấu; thêm `villager` và `master_trader` (PGD-03) |
| Enemy sprites | Zombie, Husk, Vindicator, Pillager |
| Battlefield | Grassland, 5×10 Grid, background/tiles |
| Effects | Combat, Fusion, 20 Special Abilities chiến đấu + `emerald_harvest`, `grand_caravan` (PGD-03) |
| UI assets | HUD, Energy, Power Crystal, controls |
| Audio | Optional/deferred; không bắt buộc SFX/BGM cho MVP |

## 3. Nguyên tắc (Proposed)

- Dùng technical IDs nhất quán với Entity, Ability và Fusion Catalogs.
- Tách source files (ví dụ Aseprite/Tiled) khỏi export dùng trong game về mặt quy trình; vị trí thư mục TBD.
- Asset phải có nguồn gốc và quyền sử dụng rõ ràng; không mặc định lấy trực tiếp tài sản Minecraft có bản quyền.
- Pixel Art giữ độ sắc nét khi hiển thị; scale/filtering settings TBD.
- Không tự đặt tên files/atlases hoặc tạo placeholder được coi là bản final.

## 4. Asset Pipeline (Proposed)

1. Xác nhận yêu cầu visual/audio và IDs liên quan.
2. Tạo hoặc nhận source asset.
3. Export theo specification đã duyệt.
4. Kiểm tra kích thước, animation, alignment và tính hợp lệ.
5. Tích hợp vào Phaser/React theo trách nhiệm tương ứng.
6. Ghi nhận trạng thái asset và quyền sử dụng.

## 5. Open Decisions

- Asset directory structure, naming, atlas/packing: TBD.
- Pixel density, reference resolution, palette và animation budget: TBD.
- Source licensing/attribution và acceptance checklist: TBD.
- Asset loading/preloading và fallback policy: TBD.

## 6. Tham chiếu

- [Technical Architecture — Minecraft Fusion Defense](../architecture/TECHNICAL_ARCHITECTURE.md)
- [Entity Catalog — Minecraft Fusion Defense](../game-design/ENTITY_CATALOG.md)
- [Ability Catalog — Minecraft Fusion Defense](../game-design/ABILITY_CATALOG.md)
