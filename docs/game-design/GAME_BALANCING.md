**Đường dẫn trong repository:** `docs/game-design/GAME_BALANCING.md`  
**Dự án:** Minecraft Fusion Defense  
**Phiên bản:** Draft v1.0 — Chưa chốt thông số  
**Ngôn ngữ:** Tiếng Việt; giữ nguyên tên riêng và định danh kỹ thuật bằng tiếng Anh.

**Current authority:** [Repository Documentation Policy](../DOCUMENTATION_POLICY.md). The 2026-11-03 Notion baseline is archival; confirmed decisions preserved in current repository documents remain valid. Draft/Proposed/Prototype/TBD remain unapproved.

## 1. Mục đích

Tài liệu quản lý toàn bộ thông số Game Balancing của MVP, cách đánh giá và quy trình phê duyệt. **Theo yêu cầu của chủ dự án, mọi giá trị chưa được xác nhận đều giữ `TBD`; không tự chọn số liệu, kể cả khi đã có Prototype hoặc ví dụ từ bản nháp cũ.**

Tài liệu này không thay thế các quy tắc gameplay đã xác nhận trong `GDD.md` và `GAMEPLAY_MECHANICS.md`.

### 1.1. Quy ước trạng thái

- **Confirmed:** Quy tắc hoặc thông số đã được chủ dự án xác nhận.
- **TBD:** Chưa được xác nhận; không có giá trị chính thức.
- **Draft:** Phương án thiết kế cần duyệt, không được coi là quyết định.
- **Prototype:** Số liệu thử nghiệm cũ, không được tự động chuyển thành Confirmed.
- **N/A:** Không áp dụng theo thiết kế; chỉ sử dụng khi có cơ sở xác nhận.

**Quy tắc quản trị:** Không tự điền giá trị số cho `TBD`. Không dùng `0`, `null` hoặc giá trị mặc định để ngầm thay thế quyết định chưa chốt. Không xuất file cấu hình Runtime từ các bảng chưa hoàn chỉnh.

## 2. Phạm vi và cơ chế đã xác nhận

| Hạng mục | Giá trị / Quy tắc | Trạng thái |
| --- | --- | --- |
| Level MVP | 1 Grassland Level | Confirmed |
| Grid | 5 Rows × 10 Columns | Confirmed |
| Số Waves | 5 | Confirmed |
| Base Defenders | 5 | Confirmed |
| Fusion Defenders | 7 | Confirmed |
| Enemy Types | 4 | Confirmed |
| Hướng Enemy | Spawn từ Right, di chuyển về Left | Confirmed |
| Defeat | Enemy xâm nhập căn cứ là thua ngay | Confirmed |
| Base HP / Lives | Không sử dụng | Confirmed |
| Victory | Hoàn thành 5 Waves và không còn Enemy | Confirmed |
| Energy | Tự sinh theo thời gian; thu thập Energy Items; dùng để Summon | Confirmed |
| Power Crystal | Nhận từ Wave Rewards và Power Crystal Items; dùng cho Special Ability | Confirmed |
| Fusion Cost | 0 Energy, 0 Power Crystal | Confirmed |
| Fusion Range / Lane | Không giới hạn khoảng cách hoặc Lane | Confirmed |
| Fusion Output | Target Cell; Source trống; tiêu thụ hai input; 100% own Max HP, no inherited statuses, attack ngay khi valid target | Confirmed |
| Fusion Tier | Engine không có fixed Tier ceiling; chỉ các Tier-1 + Tier-1 → Tier-2 Recipes đã duyệt (15 pairwise + `fusion_master_trader`) cho content hiện tại | Confirmed |
| Pause | Đóng băng gameplay simulation và timers | Confirmed |

Các cơ chế Confirmed là ràng buộc thiết kế, **không phải các giá trị để tối ưu bằng Balance**.

## 3. Nguyên tắc và quy trình phê duyệt Balance

1. Tập hợp thông số cần thiết, giữ `TBD` nếu chưa được xác nhận.
2. Chủ dự án quyết định giá trị hoặc cho phép tạo phương án Prototype cụ thể.
3. Ghi nhận người xác nhận, ngày xác nhận, lý do và tài liệu liên quan.
4. Chỉ khi đã Confirmed mới cập nhật cấu hình Balance chính thức.
5. Playtest và ghi nhận kết quả; nếu cần thay đổi, mở đề xuất mới thay vì âm thầm sửa giá trị.

**Mẫu Decision Log:**

| Decision ID | Hạng mục | Giá trị được duyệt | Trạng thái | Người duyệt | Ngày |
| --- | --- | --- | --- | --- | --- |
| TBD | TBD | TBD | Chưa duyệt | TBD | TBD |

Không ghi giá trị giả vào Decision Log.

## 4. Base Defender Balancing

### 4.1. Thông số Base Defender (đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30). Các giá trị TBD/Prototype trước đây được thay thế. Villager (kinh tế) thuộc cùng bảng này; Master Trader nằm ở §5.2.

| Defender | HP | Damage | Attack Speed (/s) | Attack Range (ô) | Armor | Summon Cost (Emerald) | Summon Cooldown (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Villager | 100 | 0 | 1 | 0 | 0 | 50 | 5 |
| Iron Golem | 450 | 20 | 0.6 | 1.1 | 5 | 50 | 10 |
| Snow Golem | 250 | 20 | 0.8 | 3 | 0 | 75 | 5 |
| Skeleton | 100 | 25 | 1 | 9 | 0 | 100 | 5 |
| Wolf | 200 | 35 | 1.5 | 1.5 | 0 | 150 | 5 |
| Blaze | 180 | 50 | 0.8 | 9 | 0 | 200 | 8 |

**Đơn vị cần thống nhất trước khi chốt:** HP và Damage theo đơn vị Game; Attack Speed theo **attacks/second (đòn đánh mỗi giây) — Confirmed**; Attack Range theo **Cells (số ô) — Confirmed**; Summon Cooldown theo seconds/milliseconds.

### 4.2. Targeting và Attack Behavior (đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30).

| Defender | Targeting Strategy | Special Ability | Trạng thái |
| --- | --- | --- | --- |
| Villager | `CLOSEST_TO_DEFENDER` | `emerald_harvest` | Confirmed (2026-11-30) |
| Iron Golem | `CLOSEST_TO_DEFENDER` | `earthquake` | Confirmed (2026-11-30) |
| Snow Golem | `CLOSEST_TO_DEFENDER` | `blizzard` | Confirmed (2026-11-30) |
| Skeleton | `CLOSEST_TO_DEFENDER` | `arrow_storm` | Confirmed (2026-11-30) |
| Wolf | `CLOSEST_TO_DEFENDER` | `pack_frenzy` | Confirmed (2026-11-30) |
| Blaze | `CLOSEST_TO_DEFENDER` | `inferno` | Confirmed (2026-11-30) |
| Steel Guardian | `CLOSEST_TO_DEFENDER` | `iron_bastion` | Confirmed (2026-11-30) |
| Frost Guardian | `CLOSEST_TO_DEFENDER` | `glacial_fortress` | Confirmed (2026-11-30) |
| Ice Golem | `CLOSEST_TO_DEFENDER` | `absolute_zero` | Confirmed (2026-11-30) |
| Skeleton Sniper | `CLOSEST_TO_BASE` | `piercing_barrage` | Confirmed (2026-11-30) |
| Iron Ranger | `CLOSEST_TO_DEFENDER` | `siege_volley` | Confirmed (2026-11-30) |
| Frostbite Ranger | `CLOSEST_TO_DEFENDER` | `glacier_barrage` | Confirmed (2026-11-30) |
| Ironfang Guardian | `CLOSEST_TO_DEFENDER` | `guardian_charge` | Confirmed (2026-11-30) |
| Magma Colossus | `CLOSEST_TO_DEFENDER` | `eruption` | Confirmed (2026-11-30) |
| Steam Warden | `CLOSEST_TO_DEFENDER` | `thermal_collapse` | Confirmed (2026-11-30) |
| Frostfang | `CLOSEST_TO_DEFENDER` | `winter_pounce` | Confirmed (2026-11-30) |
| Bonefang Hunter | `CLOSEST_TO_DEFENDER` | `predator_mark` | Confirmed (2026-11-30) |
| Infernal Archon | `CLOSEST_TO_BASE` | `solar_cataclysm` | Confirmed (2026-11-30) |
| Inferno Archer | `CLOSEST_TO_BASE` | `meteor_arrow_rain` | Confirmed (2026-11-30) |
| Flame Fang | `CLOSEST_TO_DEFENDER` | `wildfire_rush` | Confirmed (2026-11-30) |
| Alpha Wolf | `CLOSEST_TO_DEFENDER` | `alpha_howl` | Confirmed (2026-11-30) |
| Master Trader | `CLOSEST_TO_DEFENDER` | `grand_caravan` | Confirmed (2026-11-30) |

**Lưu ý:** Các Targeting Strategy và số liệu trong tài liệu Prototype trước đây không tự động trở thành giá trị chính thức.

## 5. Fusion Defender Balancing

### 5.1. Các công thức đã xác nhận

| Recipe | Inputs | Fusion Output | Fusion Cost |
| --- | --- | --- | --- |
| `fusion_skeleton_sniper` | Skeleton + Skeleton | Skeleton Sniper | 0 |
| `fusion_steel_guardian` | Iron Golem + Iron Golem | Steel Guardian | 0 |
| `fusion_iron_ranger` | Iron Golem + Skeleton | Iron Ranger | 0 |
| `fusion_ice_golem` | Snow Golem + Snow Golem | Ice Golem | 0 |
| `fusion_frost_guardian` | Iron Golem + Snow Golem | Frost Guardian | 0 |
| `fusion_frostbite_ranger` | Snow Golem + Skeleton | Frostbite Ranger | 0 |
| `fusion_alpha_wolf` | Wolf + Wolf | Alpha Wolf | 0 |
| `fusion_ironfang_guardian` | Iron Golem + Wolf | Ironfang Guardian | 0 |
| `fusion_bonefang_hunter` | Skeleton + Wolf | Bonefang Hunter | 0 |
| `fusion_frostfang` | Snow Golem + Wolf | Frostfang | 0 |
| `fusion_infernal_archon` | Blaze + Blaze | Infernal Archon | 0 |
| `fusion_magma_colossus` | Iron Golem + Blaze | Magma Colossus | 0 |
| `fusion_steam_warden` | Snow Golem + Blaze | Steam Warden | 0 |
| `fusion_inferno_archer` | Blaze + Skeleton | Inferno Archer | 0 |
| `fusion_flame_fang` | Blaze + Wolf | Flame Fang | 0 |
| `fusion_master_trader` | Villager + Villager | Master Trader | 0 |

Thứ tự Inputs không ảnh hưởng Recipe. Fusion được phép giữa hai Defender ở bất kỳ Cell/Lane hợp lệ nào.

### 5.2. Chỉ số Fusion (đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; cập nhật ngày 2027-01-01). `master_trader` (HP 300, không chiến đấu, sinh `2 × 45 = 90 EM / 8s`) xem §7.1.

| Fusion Defender | HP | Damage | Attack Speed (/s) | Attack Range (ô) | Armor | Targeting | Đòn thường (Element / On-hit) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Steel Guardian | 900 | 45 | 0.8 | 1.2 | 10 | `CLOSEST_TO_DEFENDER` | Physical + Stun `0.6s` |
| Frost Guardian | 750 | 38 | 0.75 | 2 | 6 | `CLOSEST_TO_DEFENDER` | Ice + Slow `-40%` (`2.5s`) |
| Ice Golem | 420 | 35 | 1.1 | 7 | 2 | `CLOSEST_TO_DEFENDER` | Ice + Slow `-45%` (`2.5s`) |
| Skeleton Sniper | 260 | 56 | 0.9 | 9 | 0 | `CLOSEST_TO_BASE` | Physical |
| Iron Ranger | 420 | 105 | 0.45 | 8 | 6 | `CLOSEST_TO_DEFENDER` | Physical |
| Frostbite Ranger | 280 | 42 | 1 | 8 | 2 | `CLOSEST_TO_DEFENDER` | Ice + Slow `-35%` (`2.5s`) |
| Ironfang Guardian | 720 | 52 | 1.2 | 1.5 | 8 | `CLOSEST_TO_DEFENDER` | Physical |
| Magma Colossus | 820 | 58 | 0.75 | 1.5 | 8 | `CLOSEST_TO_DEFENDER` | Fire + Burn `25% AD/s` (`3s`) |
| Steam Warden | 560 | 46 | 1 | 3.5 | 4 | `CLOSEST_TO_DEFENDER` | Fire + Burn `25% AD/s` (`3s`) |
| Frostfang | 380 | 46 | 1.6 | 1.5 | 2 | `CLOSEST_TO_DEFENDER` | Ice + Slow `-35%` (`2s`) |
| Bonefang Hunter | 340 | 46 | 1.75 | 1.8 | 2 | `CLOSEST_TO_DEFENDER` | Physical |
| Infernal Archon | 340 | 72 | 1 | 9 | 0 | `CLOSEST_TO_BASE` | Fire + Burn `25% AD/s` (`3s`) |
| Inferno Archer | 300 | 52 | 1.2 | 9 | 0 | `CLOSEST_TO_BASE` | Fire + Burn `25% AD/s` (`3s`) |
| Flame Fang | 400 | 50 | 1.7 | 1.5 | 2 | `CLOSEST_TO_DEFENDER` | Fire + Burn `30% AD/s` (`3s`) |
| Alpha Wolf | 450 | 55 | 1.7 | 1.5 | 2 | `CLOSEST_TO_DEFENDER` | Physical |
| Master Trader | 300 | 0 | 1 | 0 | 0 | `CLOSEST_TO_DEFENDER` | Economy (`2 × 45 EM / 8s`) |

**Confirmed:** Fusion Output bắt đầu ở 100% Max HP của chính nó, không kế thừa status effects tích cực hoặc tiêu cực từ input, có thể tấn công ngay khi có target hợp lệ. Không cộng chỉ số hai input.

**Confirmed:** engine Fusion data-driven không có Tier ceiling cố định. Nội dung MVP ban đầu phê duyệt 7 Recipe Tier-1 + Tier-1 → Tier-2 (mở rộng lên 15 Recipe ngày 23/11/2026, cộng `fusion_master_trader` theo PGD-03); Tier-2/cao hơn chỉ được làm input khi có Recipe tương lai được chủ dự án phê duyệt. Hiện không có nội dung Tier cao hơn được duyệt; không tự thêm Recipe hoặc Entity.

HP, Damage, Attack Speed/Range và Targeting lấy theo bảng đã cân bằng ở trên; Attack Rules chi tiết xem `ABILITY_CATALOG.md`.

### 5.3. Cân bằng giá trị Fusion

Fusion không tiêu Energy/Power Crystal nhưng tiêu thụ **hai Defender đang có trên sân**, và chỉ giữ lại một Fusion Defender tại Target Cell. Đây là chi phí cơ hội chiến thuật đã xác nhận từ cơ chế tiêu thụ hai Inputs.

Cần đánh giá qua Playtest: sức mạnh Output so với hai Inputs; khả năng mất phòng thủ ở Source Cell; thời điểm Fusion; vai trò chiến thuật của từng Recipe. **Không đặt trước tỷ lệ sức mạnh, hệ số nâng cấp hoặc công thức cộng chỉ số.**

### 5.4. Villager Profession Defenders & Job Site Blocks (`Prototype — Đã cân bằng cho /playtest`, giữ tách biệt khỏi Campaign `/` theo Gate G-0)

Nguồn: `packages/game-data/entities/profession-defenders.json`, `packages/game-data/entities/job-site-blocks.json`, `packages/game-data/abilities/profession-abilities.json` & `packages/game/src/playtest/profession-playtest-defs.ts` (trạng thái `prototype`, chỉ mở trong `/playtest` cho đến khi Owner nghiệm thu mở khóa Campaign ở Gate G-4).

| Profession | Job Site Block (EM) | Tổng EM (gồm Villager 50) | HP | Damage | Attack Speed (/s) | Attack Range (ô) | Armor | Nội tại & Kỹ năng (`1` Crystal / `0s` CD) |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | --- |
| Farmer | Composter (`75`) | 125 | 300 | 22 | 1.0 | 5 | 0 | Seeded `3` stack → Root `2s`; `Harvest Growth` (Root `2s`, patch `6s`) |
| Fisherman | Barrel (`100`) | 150 | 350 | 28 | 0.95 | 4 | 3 | Hook giữ `2.2s` (`1.5×` release); `Deep Sea Catch` (kéo 3, `120% AD`) |
| Fletcher | Fletching Table (`150`) | 200 | 220 | 26 | 1.05 | Toàn sân | 0 | Global Focus; `Infinity Volley` (`+60% AS`, Enchanted `10s`) |
| Librarian | Lectern (`125`) | 175 | 270 | 24 | 0.85 | 7 | 0 | Enchanting Aura `×1.5`; `Echo of Knowledge` (lặp skill `3×3` ở **`75%`** sức mạnh, fallback `6` trang `125% AD`) |
| Cleric | Brewing Stand (`100`) | 150 | 290 | 18 | 0.8 | 4 | 0 | Regen Aura `12 HP / 2s`; `Lingering Brew` (heal `20 HP/s`, dmg `60% AD/s`, `6s`) |
| Armorer | Blast Furnace (`100`) | 150 | 380 | 25 | 0.8 | 4 | 4 | Forged Plating `+3` Armor (`3×3`); `Blast Forge` (×2 Plating + `35%` Thorns `8s`) |
| Weaponsmith | Grindstone (`125`) | 175 | 460 | 38 | 0.85 | 1.5 | 5 | Cleave + Bloodthirst (`+12% AS/stack`, tối đa 5, `6s`); `Hunt & Return` (`400% AD` AoE) |
| Toolsmith | Smithing Table (`100`) | 150 | 440 | 35 | 1.0 | 1.3 | 5 | Tool Belt (xoay mỗi `4s`); `Smithing Share` (`3×3` `8s`) |
| Butcher | Smoker (`125`) | 175 | 320 | 36 | 0.9 | 4 | 2 | Prime Cut (kết liễu `<20% HP`, nảy 3 lần); `Butcher's Return` (`200% AD` khứ hồi) |
| Leatherworker | Cauldron (`75`) | 125 | 320 | 22 | 1.0 | 2.2 | 2 | Padded Layer (`+18` Shield / `3.5s`, tối đa `54`); `Cauldron Dip` (`25% MaxHP` Shield + refill `54`, `8s`) |
| Shepherd | Loom (`100`) | 150 | 360 | 16 ×2 | 0.9 | 2 | 3 | Bleed (`3 dmg/stack/s`, `×2` khi đi); `Wool Avalanche` (đẩy 3 ô, `120% AD`, boss `300%`) |
| Cartographer | Cartography Table (`75`) | 125 | 250 | 24 | 0.95 | 9 | 0 | Explorer's Map (`Charted 4s`); `Charted Weakness` (`+25%` dmg trực tiếp toàn sân `8s`) |
| Mason | Stonecutter (`125`) | 175 | 380 | 32 | 0.8 | 5 | 4 | Shatter (`50% AD` theo cột); `Stone Wall` (cả cột `320 HP`, `12s`) |

## 6. Enemy Balancing (đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30). Theo PGD-03, `energyReward = 0` (không thưởng Emerald khi Enemy chết); các giá trị Energy 50/100/150/200 trước đây không còn hiệu lực.

| Enemy | HP | Damage | Attack Speed (/s) | Attack Range (ô) | Move Speed (ô/s) | Armor | Emerald khi chết | Crystal reward | Crystal drop chance | Behavior |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Zombie | 200 | 20 | 1 | 0 | 0.35 | 0 | 0 | 1 | 0% | `STOP_AND_ATTACK` |
| Husk | 300 | 25 | 0.7 | 0 | 0.25 | 5 | 0 | 1 | 10% | `STOP_AND_ATTACK` |
| Vindicator | 220 | 40 | 1.2 | 0 | 0.65 | 0 | 0 | 1 | 35% | `STOP_AND_ATTACK` |
| Pillager | 200 | 15 | 0.9 | 3 | 0.35 | 0 | 0 | 1 | 40% | `STOP_AND_ATTACK` |

**Confirmed — 03/11/2026:** Energy reward cộng trực tiếp; mỗi Crystal reward tạo Item tại vị trí Enemy chết kể cả khi storage đầy. Item lifetime 10 giây Game Time, không collect trong Pause. Reward fields là integer không âm cấu hình riêng trong Enemy Definition.

Move Speed dùng Cells/second; Attack Speed dùng attacks/second, Range dùng Cells.

## 7. Energy Economy

| Thông số | Giá trị | Trạng thái |
| --- | --- | --- |
| `initialEnergy` | 0 | Confirmed |
| Energy tại gameplay t=0 | +50 direct credit ngay lập tức | Confirmed |
| Passive Energy | +50 mỗi 3 giây Game Time sau t=0 | Confirmed |
| `maxEnergy` | Unlimited | Confirmed |
| `energyItemAmount` | TBD | Chưa chốt |
| `energyItemSpawnRate` | TBD | Chưa chốt |
| `energyItemLifetimeMs` | 10000 | Confirmed — 10 giây Game Time |
| Vị trí Energy Item | Ngẫu nhiên hợp lệ, không bắt buộc snap Grid | Theo thiết kế hiện có; phân phối chi tiết TBD |
| Summon Cost / Cooldown từng Base Defender | TBD | Chưa chốt |
| Fusion Energy Cost | 0 | Confirmed |

Passive Energy cộng trực tiếp, không spawn Item. Pause dừng timer và cấm collect. Không có Energy cap/overflow policy cần chốt cho Functional MVP. Tên field/rate representation và scheduler implementation vẫn Coding Planning TBD.

> **Cập nhật kinh tế mới (`Confirmed — 2026-11-27`, triển khai ở T-14):** Chủ dự án đã phê duyệt chuyển đổi kinh tế triệu hồi sang **Emerald (`EM`)**: khởi đầu `100 EM`, tắt `+50/3s` và thưởng khi quái chết (`energyReward = 0`, giữ `crystalDropChance`), thay bằng **Villager (`50 EM / 5s CD`, `25 EM / 8s`, lứa đầu `4s`)**, **Master Trader (`2 × 25 EM / 8s`)** và **Village Supply Chest (`+25 EM / 10s`, bấm mở tại căn cứ)**. Chi tiết xem tại [PGD-03](../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md) và [T-14 Plan](../development/T-14-EMERALD-VILLAGER-ECONOMY-PLAN.md).

### 7.1. Kinh tế Emerald hiện tại (đã cân bằng — thay thế bảng Energy trên)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30).

| Thông số | Giá trị |
| --- | --- |
| Emerald khởi đầu (`initialEmeralds`) | 100 |
| Passive Energy (+50/3s) | Tắt (`enablePassiveEnergy: false`) |
| Emerald khi Enemy chết | 0 (mọi Enemy) |
| Village Supply Chest | +50 Emerald mỗi 10s (bấm để nhận, tối đa 1 lượt chờ) |
| Villager | 50 EM, CD 5s, 100 HP; lứa đầu sau 4s, rồi 1×50 = 50 EM / 8s |
| Master Trader (Villager + Villager) | 300 HP; lứa đầu sau 4s, rồi 2×45 = 90 EM / 8s |
| Emerald Harvest (Villager) / Grand Caravan (Master Trader) | +200 EM (4 item) / +250 EM (10 item), 1 Power Crystal |
| Fusion Glove cooldown | 10s |
| Random Energy/Crystal Item trên sân (Campaign) | Tắt |

## 8. Power Crystal Economy

| Thông số | Giá trị | Trạng thái |
| --- | --- | --- |
| `initialPowerCrystal` | 0 | Confirmed |
| `maxPowerCrystal` | 5 | Confirmed |
| Random Power Crystal Item Amount | 1 Crystal/Item | Confirmed |
| Random spawn interval | First attempt 30–60 giây Game Time, các attempt tiếp theo cách 30–60 giây ngẫu nhiên | Confirmed |
| `powerCrystalItemLifetimeMs` | 10000 | Confirmed |
| Wave 1–5 Reward Amount | TBD theo từng Wave | Chưa chốt |
| Fusion Power Crystal Cost | 0 | Confirmed |

**Confirmed:** Power Crystal bắt đầu 0, storage cap 5. Wave Reward vượt sức chứa vào Pending Wave Reward không có cap riêng; claim thủ công từng phần khi có chỗ, không claim trong Pause, pending bị hủy khi Victory/Defeat. Crystal Item có lifetime 10 giây Game Time; khi storage đầy, không collect Item và timer không bị reset. Item vẫn được tạo khi storage đầy.

**Confirmed:** random Power Crystal spawn độc lập: attempt đầu sau ngẫu nhiên 30–60 giây Game Time; mỗi attempt kế tiếp cách ngẫu nhiên 30–60 giây. Mỗi attempt thành công tạo một Item trị giá 1 Crystal tại cell ngẫu nhiên không có Defender; không có cell hợp lệ thì bỏ qua attempt. Không có cap riêng cho số Item cùng tồn tại; nhiều Item được phép trùng cell. Summon lên cell có Item được phép: auto-collect oldest-first đến giới hạn storage, Item dư giữ timer gốc; Item còn lại sau khi Defender bị loại bỏ. Click Item được ưu tiên hơn click Defender.

**Cân bằng hiện tại (Grassland, `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30)):** Power Crystal Wave Reward theo Wave 1–5 = `[0,0,0,1,1]`; Crystal drop chance khi Enemy chết: Zombie 0%, Husk 10%, Vindicator 35%, Pillager 40% (mỗi lần rớt 1 Crystal). Random Crystal Item tắt trong Campaign (`enableRandomCrystalItems: false`).

Không tự đặt Ability Cost, Wave Reward amounts hoặc thuật toán chọn phân phối ngẫu nhiên ngoài khoảng thời gian/cell rules đã xác nhận.

## 9. Special Ability Balancing (đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30). AD = Attack Damage của Defender sở hữu; mọi Ability tốn `1` Power Crystal, `0s` cooldown, `requiresTarget: false`. Mô tả cơ chế chi tiết xem `ABILITY_CATALOG.md`.

| Defender | Ability ID | Power Crystal Cost | Cooldown (s) | Target Scope | Damage / Effect (đã cân bằng) |
| --- | --- | --- | --- | --- | --- |
| Snow Golem | `blizzard` | 1 | 0 | `same-lane-enemies` | instant-damage 100% AD [slow -60% 5s] |
| Iron Golem | `earthquake` | 1 | 0 | `same-lane-enemies-ahead` | instant-damage 300% AD [stun 2s] |
| Skeleton | `arrow_storm` | 1 | 0 | `same-lane-enemy-in-range` | multihit-projectile 100% AD ×16 |
| Wolf | `pack_frenzy` | 1 | 0 | `self` | status [buff +100% AS +50% AD 8s] |
| Blaze | `inferno` | 1 | 0 | `same-lane-enemies` | multihit-falling-area 125% AD ×8 [burn 25% AD/s 5s] |
| Skeleton Sniper | `piercing_barrage` | 1 | 0 | `self` | projectile 600% AD |
| Ice Golem | `absolute_zero` | 1 | 0 | `all-enemies` | status [freeze 4s] |
| Frost Guardian | `glacial_fortress` | 1 | 0 | `self` | shield Shield 50% MaxHP |
| Flame Fang | `wildfire_rush` | 1 | 0 | `first-enemy-per-lane` | instant-damage 250% AD [burn 50% AD/s 6s] |
| Inferno Archer | `meteor_arrow_rain` | 1 | 0 | `area-3x3-closest-enemy` | multihit-falling-area 100% AD ×8 [burn 25% AD/s 5s] |
| Alpha Wolf | `alpha_howl` | 1 | 0 | `ally-3x3` | status [buff +100% AS +50% AD 8s] |
| Steel Guardian | `iron_bastion` | 1 | 0 | `ally-3x3` | shield Shield 100% MaxHP; redirect redirect 50%/8s |
| Iron Ranger | `siege_volley` | 1 | 0 | `same-lane-enemy-in-range` | projectile 450% AD +20% MaxHP mục tiêu [stun 1s] |
| Ironfang Guardian | `guardian_charge` | 1 | 0 | `self` | projectile 350% AD [stun 1.5s] |
| Magma Colossus | `eruption` | 1 | 0 | `same-lane-enemies` | instant-damage 350% AD [burn 30% AD/s 5s]; shield Shield 30% MaxHP |
| Frostbite Ranger | `glacier_barrage` | 1 | 0 | `self` | projectile 300% AD [freeze 2.5s] [slow -50% 5s] |
| Frostfang | `winter_pounce` | 1 | 0 | `front-3-cells` | instant-damage 250% AD [slow -50% 4s] |
| Steam Warden | `thermal_collapse` | 1 | 0 | `area-3x3-self` | instant-damage 250% AD [slow -50% 5s] |
| Bonefang Hunter | `predator_mark` | 1 | 0 | `highest-hp-same-lane` | status [buff +50% AS 6s]; status [vulnerable +40% dmg nhận 6s]; instant-damage 250% AD |
| Infernal Archon | `solar_cataclysm` | 1 | 0 | `all-enemies` | instant-damage 250% AD [burn 30% AD/s 5s] |
| Villager | `emerald_harvest` | 1 | 0 | `self` | resource-burst +200 EM (4 item) |
| Master Trader | `grand_caravan` | 1 | 0 | `self` | resource-burst +250 EM (10 item) |

Tên Ability và liên kết Defender lấy từ `ABILITY_CATALOG.md` (Confirmed v2.2); số liệu hiệu ứng ở bảng trên là giá trị đã cân bằng.

**Đã chốt (2026-11-**Đã chốt (2026-11-26/30):** mọi Ability `1` Power Crystal, `0s` cooldown, không cần mục tiêu; hình dạng AOE, quy tắc cộng dồn/làm mới và status effect được mô tả trong `ABILITY_CATALOG.md` §2, §8.culty và Spawn Balancing

### 10.1. Bảng 5 Waves (Grassland — đã cân bằng)

Nguồn: `packages/game-data` (dữ liệu đã cân bằng qua playtest; Owner xác nhận ngày 2026-11-30) (`levels/campaign-levels.json`, level `grassland`, seed `20261123`, `laneMode: sequential`).

| Wave | Enemy Composition | Enemy Count | Allowed Rows (Lanes) | Spawn Interval (theo group) | Initial Delay | Next Wave Delay | Power Crystal Reward |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5 Zombie | 5 | 0,1,2,3,4 | 5s | 10s | 5s | 0 |
| 2 | 4 Zombie, 2 Husk | 6 | 0,1,2,3,4 | 2.5s / 4s | 0s | 5s | 0 |
| 3 | 3 Zombie, 2 Husk, 2 Pillager | 7 | 0,1,2,3,4 | 2.2s / 3.5s / 4s | 0s | 5s | 0 |
| 4 | 3 Husk, 2 Vindicator, 2 Pillager | 7 | 0,1,2,3,4 | 2.8s / 3.5s / 3.5s | 0s | 5s | 1 |
| 5 | 5 Zombie, 3 Husk, 3 Vindicator, 2 Pillager | 13 | 0,1,2,3,4 | 1.5s / 3s / 3s / 3.5s | 0s | 4s | 1 |

**Confirmed:** Có 5 Waves, sử dụng 4 Enemy Types trong phạm vi MVP. Thứ tự xuất hiện, số lượng, thời điểm Spawn, Lane và Reward của từng Wave lấy theo bảng đã cân bằng ở trên.

### 10.2. Các yếu tố cần đánh giá

- Mật độ Enemy theo thời gian và số Lane bị gây áp lực.
- Tương quan tốc độ Enemy với Attack Range và Damage của Defender.
- Khả năng tích lũy Energy trước khi Wave tăng độ khó.
- Khả năng sử dụng Fusion và Special Ability khi áp lực tăng.
- Khoảng nghỉ giữa Waves, nếu được duyệt.
- Khả năng chiến thắng bằng nhiều chiến thuật hợp lệ.

Đây là **danh sách tiêu chí đánh giá**, không phải quyết định về hệ số hoặc mức độ khó.

## 11. Công thức và chỉ số phân tích (chưa phê duyệt làm quy tắc Game)

Các chỉ số dưới đây là công cụ **phân tích Playtest**, không bắt buộc dùng trong Runtime và không tự xác lập giá trị cân bằng:

- **DPS lý thuyết:** `Damage × AttacksPerSecond`, chỉ có ý nghĩa với đòn đánh gây sát thương đều, chưa tính Armor, AOE, Miss, Status Effects hoặc thời gian không có mục tiêu.
- **Time To Defeat Enemy:** thời gian từ lúc Enemy vào vùng có thể tấn công đến khi bị loại; đo bằng Playtest hoặc mô phỏng.
- **Energy Affordability Time:** thời gian cần để người chơi tích lũy đủ Energy Summon một Defender.
- **Wave Clear Time:** thời gian từ bắt đầu Wave đến khi Spawn Groups hoàn tất và không còn Enemy.
- **Base Breach Rate:** tỷ lệ lần thử có ít nhất một Enemy vượt Base Boundary.
- **Ability Usage Rate:** số lần Ability được kích hoạt hợp lệ theo Wave.
- **Fusion Usage Rate:** số Fusion hợp lệ theo Wave/Session.

**Chưa chốt:** Ngưỡng mục tiêu của các Metrics, tỷ lệ thắng mong muốn, thời lượng Level và tiêu chuẩn độ khó.

## 12. Kế hoạch Playtest và thu thập dữ liệu

### 12.1. Dữ liệu cần ghi nhận

| Metric | Định nghĩa | Target |
| --- | --- | --- |
| Victory Rate | Số trận Victory / tổng trận hợp lệ | TBD |
| Average Level Duration | Thời gian Simulation trung bình mỗi trận | TBD |
| Wave Clear Time | Thời gian hoàn thành mỗi Wave | TBD |
| Base Breach Rate | Tỷ lệ trận kết thúc do Enemy vượt căn cứ | TBD |
| Energy Income / Spend | Energy thu và chi theo Wave | TBD |
| Power Crystal Income / Spend | Power Crystal thu và chi theo Wave | TBD |
| Defender Pick Rate | Tần suất Summon từng Defender | TBD |
| Fusion Recipe Usage | Số lần sử dụng từng Recipe | TBD |
| Ability Usage | Số lần kích hoạt từng Ability | TBD |
| Enemy Damage / Kills | Hiệu quả chiến đấu theo Entity | TBD |

### 12.2. Mẫu ghi nhận Playtest

| Session ID | Build | Wave Reached | Result | Duration | Notes |
| --- | --- | --- | --- | --- | --- |
| TBD | TBD | TBD | TBD | TBD | TBD |

**Đề xuất quy trình:** Chạy cùng một bộ cấu hình đã được duyệt; ghi nhận Replay/Seed nếu Game Engine hỗ trợ; tổng hợp số liệu; chỉ đề xuất điều chỉnh sau khi xác định nguyên nhân; xin xác nhận trước khi sửa Balance.

## 13. Data-driven Balance và Validation

### 13.1. Cấu trúc dữ liệu

Các thông số sau khi được xác nhận nên được quản lý qua Definition/Configuration có Schema Validation: `defenders`, `fusionDefenders`, `enemies`, `abilities`, `resources`, `waves`, `level`.

**Không tạo JSON Runtime chứa các giá trị giả.** `TBD` trong tài liệu là trạng thái quản trị thiết kế, không phải một kiểu giá trị được Game Engine tự hiểu.

### 13.2. Kiểm tra trước khi triển khai

- Tất cả Entity/Ability/Recipe IDs phải tham chiếu hợp lệ.
- Các thông số bắt buộc phải được chủ dự án xác nhận trước khi dùng làm cấu hình Balance chính thức.
- Các giá trị như HP, Damage, Duration, Cooldown, Count và Reward phải có kiểu dữ liệu/đơn vị hợp lệ theo Schema đã duyệt.
- Không dùng số âm ở Field chỉ chấp nhận số không âm.
- Không thêm điều kiện Fusion Cost/Range/Lane trái với quyết định đã xác nhận.
- Không thêm Base HP hoặc Lives.
- Không tự thay `TBD` bằng 0 hoặc Default.

## 14. Edge Cases và rủi ro Balance

- Fusion có thể làm trống Source Cell ở Lane khác, tạo lỗ hổng phòng thủ.
- Vindicator hoặc Enemy có hành vi đặc biệt có thể làm thay đổi giá trị Tank/Range; hành vi cụ thể vẫn TBD.
- Enemy tầm xa có thể thay đổi tương quan Defender, cần kiểm tra sau khi chốt hành vi Pillager.
- Energy Item xuất hiện ngẫu nhiên có thể tạo khác biệt giữa các lượt chơi.
- Wave Reward Power Crystal và Item Spawn có thể tạo lượng Ability Usage không đồng đều.
- Buff/Slow/Freeze/Burn/Shield có thể gây tương tác khó dự đoán nếu chưa chốt quy tắc cộng dồn.
- Khi Enemy vượt Base Boundary, Defeat xảy ra ngay; không cân bằng bằng cách bổ sung Base HP.

Các mục này là **rủi ro cần kiểm thử**, không phải cơ chế mới được phê duyệt.

## 15. Danh sách quyết định cần chủ dự án chốt

### Nhóm A — Đơn vị và mô hình chiến đấu

1. **Đã chốt:** Attack Speed biểu diễn bằng **attacks/second**; không còn là câu hỏi mở.
2. **Đã chốt:** Attack Range dùng **Cells**; Move Speed dùng **Cells/second**. Giá trị từng Entity vẫn TBD.
3. Targeting Strategy, Attack Type và Behavior chính thức của từng Entity?
4. Có Armor/Resistance hoặc Damage Type ngoài các Effect đã mô tả không?

### Nhóm B — Defender và Fusion

5. HP, Damage, Attack Speed, Range, Summon Energy Cost, Summon Cooldown của 5 Base Defenders?
6. HP, Damage, Attack Speed, Range và Attack Rules của 15 Fusion Defenders (+ Master Trader)?
7. HP Output = 100% own Max HP, không inherited statuses và có thể attack ngay khi valid target đã Confirmed. Fusion interaction cooldown/animation và chi tiết implementation còn TBD.

### Nhóm C — Enemy

8. HP, Damage, Attack Speed, Range, Move Speed của 4 Enemies? Death rewards đã Confirmed ở mục 6.
9. Enemy Interaction Behavior chính thức của Zombie, Husk, Vindicator và Pillager?

### Nhóm D — Resources

10. Energy Item Amount/Spawn Rate và chi tiết implementation? Initial/passive Energy, lifetime và Unlimited cap đã Confirmed ở mục 7.
11. Chi tiết implementation resource chưa chốt? Initial Crystal/cap, random interval/amount/lifetime và Pending Wave Reward đã Confirmed ở mục 8.
12. Power Crystal Reward amount của từng Wave? Overflow delivery đã Confirmed; không tự đặt amount.

### Nhóm E — Special Abilities

13. Power Crystal Cost và Cooldown cho từng Ability?
14. Hiệu ứng, Damage, Duration, Targeting/Area và Status Stacking của từng Ability?

### Nhóm F — Level và độ khó

15. Enemy Composition, Count, Allowed Rows và Spawn Schedule cho 5 Waves?
16. Thời gian nghỉ giữa Waves, thời lượng Level mục tiêu và độ khó mong muốn?
17. Ngưỡng đánh giá Playtest: Victory Rate, Wave Clear Time, Base Breach Rate?

**Không cần chốt toàn bộ ngay.** Có thể phê duyệt theo từng nhóm; mọi mục còn lại tiếp tục giữ TBD.

## 16. Acceptance Criteria cho tài liệu Balance

- [ ] Tất cả 5 Base Defenders có dòng thông số rõ ràng.
- [ ] Tất cả 15 Fusion Defenders (+ Master Trader) có dòng thông số rõ ràng.
- [ ] Tất cả 4 Enemies có dòng thông số rõ ràng.
- [ ] Tất cả 22 Special Abilities (20 chiến đấu + `emerald_harvest`, `grand_caravan`) có dòng Cost/Cooldown/Effect.
- [ ] Cả 5 Waves có bảng Composition/Spawn/Reward.
- [ ] Các thông số chưa được xác nhận đều là TBD.
- [ ] Không sử dụng số Prototype như thông số chính thức.
- [ ] Quy tắc Fusion miễn phí, không giới hạn Lane/Distance, Output tại Target Cell được giữ nguyên.
- [ ] Không bổ sung Base HP/Lives.
- [ ] Energy và Power Crystal được quản lý độc lập.
- [ ] Có Decision Log và danh sách nội dung cần chủ dự án duyệt.
- [ ] Không xuất cấu hình Runtime khi các Field bắt buộc vẫn TBD.

## 17. Tài liệu liên quan

- `docs/product/GDD.md`
- `docs/product/GAMEPLAY_MECHANICS.md`
- `docs/game-design/ENTITY_CATALOG.md`
- `docs/game-design/FUSION_RECIPES.md`
- `docs/game-design/ABILITY_CATALOG.md`
- `docs/game-design/LEVEL_DESIGN.md`
- `docs/architecture/DATA_ARCHITECTURE.md`
- `docs/development/TESTING_STRATEGY.md`

---

**Kết thúc tài liệu — `GAME_BALANCING.md` — Draft v1.0 (chưa chốt thông số)**
