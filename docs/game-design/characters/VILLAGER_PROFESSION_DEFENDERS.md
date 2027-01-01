# Villager Profession Defenders

**Project:** Minecraft Fusion Defense  
**Document status:** Design Draft — cơ chế của cả 13 Profession đã được Owner xác nhận (`Confirmed`, 2026-12-02); chỉ số và ngoại hình chi tiết trong từng hồ sơ là `Proposed — Prototype`, chờ Owner cân bằng qua playtest.  
**Scope:** Tổng quan và chỉ mục hệ thống 13 Profession Defender. Thiết kế chi tiết của từng nghề nằm trong hồ sơ riêng (§2). Đây là nội dung tương lai, không tự động mở rộng roster MVP hiện hành.

**Documentation authority:** [Documentation Policy](../../DOCUMENTATION_POLICY.md). Việc ghi một quyết định vào tài liệu không biến các mục Proposed/TBD thành quyết định đã duyệt.

## 1. Mục tiêu và phạm vi

Phát triển hệ thống **13 Profession Defender** dựa trên 13 nghề Villager có Job Site Block trong Minecraft. Thay vì sản xuất Emerald, các Profession Defender tham gia chiến đấu hoặc hỗ trợ chiến đấu.

- **Confirmed:** Phạm vi gồm toàn bộ 13 nghề Villager có Job Site Block.
- **Confirmed:** Job Site Block là thành phần Fusion với Villager để tạo Profession Defender (Villager + Job Site Block, Fusion miễn phí).
- **Confirmed:** Profession Defender không sản xuất Emerald.
- **Confirmed:** Master Trader là công thức Fusion cố định (`fixed`), không tính là Profession thứ 14 (xem §5).
- **TBD:** Cách người chơi nhận Job Site Block trong trận.

## 2. Danh sách và chỉ mục hồ sơ

| # | Profession | Job Site Block | Nhóm | Vai trò | Bản sắc cơ chế | Hồ sơ |
|---:|---|---|---|---|---|---|
| 1 | Farmer | Composter | Đòn đánh | Control | Gieo `Seeded` rồi nảy mầm `Root`; vùng dây leo trên mọi lane | [PROFESSION-01](professions/PROFESSION-01-FARMER.md) |
| 2 | Fisherman | Barrel | Đòn đánh | Lockdown / Displacement | Móc giữ 1 Enemy bất động; kéo Enemy gần căn cứ nhất về lane mình | [PROFESSION-02](professions/PROFESSION-02-FISHERMAN.md) |
| 3 | Fletcher | Fletching Table | Đòn đánh | Ranged Damage | Global Focus; mỗi Fletcher một loại mũi tên cố định (quay lúc Fusion) | [PROFESSION-03](professions/PROFESSION-03-FLETCHER.md) |
| 4 | Librarian | Lectern | Hỗ trợ | Arcane Support | Kéo dài Status Effect; lặp lại Special Ability của đồng minh 3×3 | [PROFESSION-04](professions/PROFESSION-04-LIBRARIAN.md) |
| 5 | Cleric | Brewing Stand | Hỗ trợ | Healer | Hồi HP đồng minh thấp máu nhất; mây thuốc trước mặt | [PROFESSION-05](professions/PROFESSION-05-CLERIC.md) |
| 6 | Armorer | Blast Furnace | Hỗ trợ | Mitigation / Retaliation | Armor bị động; kỹ năng Thorns + khuếch đại Armor | [PROFESSION-06](professions/PROFESSION-06-ARMORER.md) |
| 7 | Weaponsmith | Grindstone | Đòn đánh | Melee Hunter | Chém mọi Enemy trong tầm; mạnh dần khi hạ Enemy; lao săn rồi quay về | [PROFESSION-07](professions/PROFESSION-07-WEAPONSMITH.md) |
| 8 | Toolsmith | Smithing Table | Đòn đánh | Melee Utility / Tool Support | Dụng cụ đổi theo thời gian; chia hiệu ứng dụng cụ cho đồng minh 3×3 | [PROFESSION-08](professions/PROFESSION-08-TOOLSMITH.md) |
| 9 | Butcher | Smoker | Đòn đánh | Executioner | Kết liễu dưới ngưỡng, dao nảy; dao lớn bay hết lane rồi quay về | [PROFESSION-09](professions/PROFESSION-09-BUTCHER.md) |
| 10 | Leatherworker | Cauldron | Hỗ trợ | Shield Support | Shield ưu tiên người bị đánh, mất dần; kỹ năng nạp đầy và giữ Shield | [PROFESSION-10](professions/PROFESSION-10-LEATHERWORKER.md) |
| 11 | Shepherd | Loom | Đòn đánh | Lane Pushback / Bleed | Cắt hai nhát gây `Bleed`; khối Wool lăn cuốn Enemy lùi một đoạn | [PROFESSION-11](professions/PROFESSION-11-SHEPHERD.md) |
| 12 | Cartographer | Cartography Table | Hỗ trợ | Scout / Spotter | Báo trước lane và loại Enemy; `Charted` tăng sát thương đòn trực tiếp | [PROFESSION-12](professions/PROFESSION-12-CARTOGRAPHER.md) |
| 13 | Mason | Stonecutter | Đòn đánh | Builder / Column Specialist | Gạch vòng cung vỡ mảnh theo cột; tường đá chắn cả cột 5 lane | [PROFESSION-13](professions/PROFESSION-13-MASON.md) |

## 3. Quy ước thiết kế chung (Confirmed)

### 3.1. Vai trò và chọn mục tiêu

- Profession Defender đảm nhiệm chiến đấu trực tiếp hoặc hỗ trợ chiến đấu; hiệu ứng hỗ trợ đồng minh theo phạm vi/khu vực (`Area`).
- Kỹ năng đặc biệt **không yêu cầu bước chọn mục tiêu thứ hai** (ô, lane hay đồng minh) sau khi người chơi dùng Power Crystal; mọi vị trí/mục tiêu được tự động xác định.
- Mọi kỹ năng đặc biệt dùng quy ước hiện hành: 1 Power Crystal, cooldown 0s, `requiresTarget: false`.

### 3.2. Quan hệ đòn đánh thường — nội tại

- **Nhóm Đòn đánh** (Farmer, Fisherman, Fletcher, Weaponsmith, Toolsmith, Butcher, Shepherd, Mason): **đòn đánh thường mô tả cách ra đòn**, **nội tại quyết định khả năng/hiệu ứng của đòn đánh đó**.
- **Nhóm Hỗ trợ** (Librarian, Cleric, Armorer, Leatherworker, Cartographer): nội tại ở dạng buff/aura/tiện ích.

### 3.3. Phân biệt nhóm hỗ trợ phòng thủ

Cleric, Armorer và Leatherworker tác động ba bước khác nhau của Damage Pipeline (`Armor → … → Shield → HP`): Armorer giảm *mỗi đòn* (Armor), Leatherworker hấp thụ bằng lớp HP tạm (Shield), Cleric hồi phục *sau* khi nhận sát thương (HP).

### 3.4. Ngoại hình

Mọi Profession dùng ngoại hình Classic Villager của nghề tương ứng kèm đạo cụ riêng; Defender không mang Job Site Block trên người. Visual brief chi tiết nằm trong từng hồ sơ.

### 3.5. Trạng thái quyết định

- **Confirmed:** Owner đã trực tiếp lựa chọn hoặc xác nhận.
- **Proposed — Prototype:** Giá trị khởi điểm do thiết kế đưa ra để chạy thử; Owner cân bằng sau playtest.
- **TBD:** Chưa có đủ thông tin hoặc chưa được quyết định.

## 4. Bảng chỉ số đề xuất (Prototype — Đã cân bằng cho `/playtest`)

Giá trị cân bằng thử nghiệm trong `/playtest`, cùng thang với Fusion Tier 2 hiện hành (`GAME_BALANCING.md` §5.2 & §5.4). Chi tiết hiệu ứng nằm trong từng hồ sơ.

| Profession | Block Price (EM) | HP | Damage | Attack Speed (/s) | Attack Range (ô) | Armor | Targeting |
|---|---:|---:|---:|---:|---|---:|---|
| Farmer | 75 | 300 | 22 | 1.0 | 5 | 0 | `CLOSEST_TO_DEFENDER` |
| Fisherman | 100 | 350 | 28 | 0.95 | 4 | 3 | `CLOSEST_TO_DEFENDER` |
| Fletcher | 150 | 220 | 26 | 1.05 | Toàn bản đồ | 0 | `CLOSEST_TO_BASE` (toàn bản đồ) |
| Librarian | 125 | 270 | 24 | 0.85 | 7 | 0 | `CLOSEST_TO_DEFENDER` |
| Cleric | 100 | 290 | 18 | 0.8 | 4 | 0 | `CLOSEST_TO_DEFENDER` |
| Armorer | 100 | 380 | 25 | 0.8 | 4 | 4 | `CLOSEST_TO_DEFENDER` |
| Weaponsmith | 125 | 460 | 38 | 0.85 | 1.5 | 5 | Mọi Enemy trong tầm |
| Toolsmith | 100 | 440 | 35 | 1.0 | 1.3 | 5 | `CLOSEST_TO_DEFENDER` |
| Butcher | 125 | 320 | 36 | 0.9 | 4 | 2 | Ưu tiên dưới ngưỡng kết liễu |
| Leatherworker | 75 | 320 | 22 | 1.0 | 2.2 | 2 | `CLOSEST_TO_DEFENDER` |
| Shepherd | 100 | 360 | 16 ×2 | 0.9 | 2 | 3 | `CLOSEST_TO_DEFENDER` |
| Cartographer | 75 | 250 | 24 | 0.95 | 9 | 0 | Xa căn cứ nhất trong lane |
| Mason | 125 | 380 | 32 | 0.8 | 5 (vòng cung) | 4 | `CLOSEST_TO_DEFENDER` |

## 5. Master Trader — Fusion cố định

- **Confirmed:** Master Trader là Fusion cố định (Villager + Villager), không phải Profession Defender và không có lựa chọn nhánh nghề.
- **Scope note:** Master Trader thuộc hệ thống Economy Defender hiện hành; chi tiết kinh tế nằm trong tài liệu quyết định và catalog tương ứng.

## 6. Công việc tiếp theo (Proposed)

1. Chạy thử với chỉ số Prototype; Owner cân bằng và ghi các giá trị đã duyệt vào `GAME_BALANCING.md`.
2. Theo dõi các điểm rủi ro cân bằng: cộng dồn đầy đủ của Cleric khi đi cùng Armorer/Leatherworker; `Charted` nhân với `vulnerable`; tường đá cả cột của Mason; Deep Sea Catch kéo 3 Enemy.
3. Bổ sung cơ chế mới vào kiến trúc: thực thể vật cản (tường đá, Slime của Oozing), trạng thái mới (`Seeded`, `Root`, `Bleed`, `Charted`, Hooked, `Thorns`), vòng quay mũi tên khi Fusion Fletcher, chu kỳ dụng cụ của Toolsmith.
4. Quyết định cách người chơi nhận Job Site Block.

## 7. Tài liệu liên quan

- [Documentation Policy](../../DOCUMENTATION_POLICY.md)
- [Entity Catalog](../ENTITY_CATALOG.md)
- [Fusion Recipes](../FUSION_RECIPES.md)
- [Ability Catalog](../ABILITY_CATALOG.md)
- [Game Balancing](../GAME_BALANCING.md)
- [PGD-03 — Emerald Economy, Villager & Master Trader](../../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md)

---

**End of document — Villager Profession Defenders.**
