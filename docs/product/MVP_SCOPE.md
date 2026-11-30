**Đường dẫn repository:** `docs/product/MVP_SCOPE.md`  
**Dự án:** Minecraft Fusion Defense  
**Trạng thái:** Draft v1.0 — phạm vi Confirmed được kế thừa từ tài liệu nguồn; các mục chưa chốt vẫn TBD.  
**Mục đích:** Xác định ranh giới triển khai MVP để AI Agent bắt đầu coding mà không mở rộng tính năng hoặc tự chốt Game Balancing.

**Decision references:** [Documentation Policy](../DOCUMENTATION_POLICY.md), [PGD-01 Steel Guardian](../decisions/PGD-01-STEEL-GUARDIAN.md), and confirmed decisions in the current repository catalogs. Historical Notion links are archival only; Draft/Proposed/Prototype/TBD remain unapproved.

**Cập nhật hậu baseline (đồng bộ 2026-11-30):** Lưới chiến trường là 5 × 10 (2026-11-28); nội dung chiến đấu là 15 Fusion Recipes / 20 Special Abilities (2026-11-23); [PGD-03](../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md) (2026-11-27) đổi tài nguyên triệu hồi từ Energy sang Emerald và thêm Villager / Master Trader / Village Supply Chest; [PGD-04](../decisions/PGD-04-LEVEL-EDITOR-MULTI-LEVEL.md) (2026-11-28) thêm Dev Stage Studio (`/editor`) và Multi-Level Campaign (không còn "Grassland duy nhất"; Grassland là level đầu tiên). Các đoạn bên dưới còn dùng từ "Energy" hoặc số liệu baseline cũ được thay thế bởi các quyết định trên.

## 1. Mục tiêu MVP

**Confirmed — 03/11/2026:** Functional MVP cho internal testing trên Desktop Web (PC/laptop), chạy Local only; single-player Campaign Grassland duy nhất, 5 Waves, Grid 5 × 10 (điều chỉnh 28/11/2026 từ 5 × 9), beginner-friendly và English-only UI/instructions/messages. Không yêu cầu Mobile/Tablet, Endless, Survival, Sandbox/Test mode hoặc online Preview/Staging/Production.

**Confirmed:** basic Minecraft-style Pixel Art cho Base Defender, Enemy, Fusion Defender và battlefield Grassland; simple animations được chấp nhận. Placeholder-only không đáp ứng tiêu chí hình ảnh cuối Functional MVP. Sprite dimensions/frame counts và pipeline cụ thể vẫn TBD.

**Confirmed:** Functional MVP không bắt buộc SFX hoặc BGM; audio không phải acceptance blocker.

## 2. In Scope — Phạm vi triển khai

| Hạng mục | Functional MVP | Trạng thái |
| --- | --- | --- |
| Platform | Desktop Web PC/laptop, Local only, internal testing | Confirmed |
| Campaign / difficulty / language | Grassland, 5 Waves, 5 × 10, beginner-friendly, English-only | Confirmed |
| Content | 5 Base Defenders, 4 Enemy types, 15 approved Fusion Defenders/Recipes, 20 Confirmed Special Abilities (cập nhật 23/11/2026) | Confirmed scope & ability mechanics |
| Fusion | Miễn phí, mọi Lane/khoảng cách, Output tại Target; 100% own Max HP, no inherited status effects, attack khi có target | Confirmed |
| Resources | Energy/Crystal values và delivery theo Gameplay Mechanics / Game Balancing | Confirmed cho các thông số đã liệt kê |
| Navigation | Main Menu, Level Selection, Settings, Achievements, Defender Collection | Confirmed |
| Instructions | Basic in-game instructions; không interactive tutorial | Confirmed |
| Persistence | Save & Resume trận sau reload/close và permanent unlock progression riêng | Confirmed; implementation TBD |
| Visual / audio | Basic Minecraft-style Pixel Art, simple animations; không yêu cầu SFX/BGM | Confirmed |
| Acceptance | Manual campaign playthrough + core automated tests | Confirmed; chi tiết test TBD |

### 2.1. Mười lăm Fusion Recipes (Confirmed 2026-11-23)

| Inputs (không phân biệt thứ tự) | Output |
| --- | --- |
| Skeleton + Skeleton | Skeleton Sniper |
| Iron Golem + Iron Golem | Steel Guardian |
| Iron Golem + Skeleton | Iron Ranger |
| Snow Golem + Snow Golem | Ice Golem |
| Iron Golem + Snow Golem | Frost Guardian |
| Snow Golem + Skeleton | Frostbite Ranger |
| Wolf + Wolf | Alpha Wolf |
| Iron Golem + Wolf | Ironfang Guardian |
| Skeleton + Wolf | Bonefang Hunter |
| Snow Golem + Wolf | Frostfang |
| Blaze + Blaze | Infernal Archon |
| Iron Golem + Blaze | Magma Colossus |
| Snow Golem + Blaze | Steam Warden |
| Blaze + Skeleton | Inferno Archer |
| Blaze + Wolf | Flame Fang |

**Confirmed:** engine Fusion data-driven không có Tier ceiling cố định. Nội dung MVP phê duyệt đầy đủ **15 Recipe Tier-1 + Tier-1 → Tier-2** (mở rộng chính thức từ 7 lên 15 công thức ngày `2026-11-23`); Tier-2/cao hơn chỉ được làm input khi có Recipe tương lai được chủ dự án phê duyệt. Hiện không có nội dung Tier cao hơn được duyệt; không tự thêm Recipe hoặc Entity.

### 2.2. Danh mục 20 Special Abilities (Confirmed 2026-11-23)

| Defender | Ability ID |
| --- | --- |
| Snow Golem | `blizzard` |
| Iron Golem | `earthquake` |
| Skeleton | `arrow_storm` |
| Wolf | `pack_frenzy` |
| Blaze | `inferno` |
| Skeleton Sniper | `piercing_barrage` |
| Steel Guardian (`steel_guardian`) | `iron_bastion` |
| Iron Ranger (`iron_ranger`) | `siege_volley` |
| Ice Golem | `absolute_zero` |
| Frost Guardian | `glacial_fortress` |
| Frostbite Ranger (`frostbite_ranger`) | `glacier_barrage` |
| Alpha Wolf | `alpha_howl` |
| Ironfang Guardian (`ironfang_guardian`) | `guardian_charge` |
| Bonefang Hunter (`bonefang_hunter`) | `predator_mark` |
| Frostfang (`frostfang`) | `winter_pounce` |
| Infernal Archon (`infernal_archon`) | `solar_cataclysm` |
| Magma Colossus (`magma_colossus`) | `eruption` |
| Steam Warden (`steam_warden`) | `thermal_collapse` |
| Inferno Archer | `meteor_arrow_rain` |
| Flame Fang | `wildfire_rush` |

Danh mục là phạm vi MVP đã xác nhận; không suy diễn rằng mọi giá trị Damage, Duration, Radius, Cost hoặc Cooldown đã được chốt.

### 2.3. Progression và Save & Resume

**Confirmed:** Save & Resume trận đang chơi sau browser reload/close; persistent unlock progression giữa các trận là dữ liệu riêng. Cơ chế lưu, schema snapshot, thời điểm ghi và implementation cụ thể vẫn TBD.

**Confirmed — Product Design 03/11/2026:** Iron Golem và Skeleton mở từ đầu; Snow Golem mở sau First Grassland Victory; Wolf sau 50 Enemy kills tích lũy qua các trận Victory; Blaze sau 5 Grassland Victories tích lũy. Replay Victory được cộng tiến độ, Defeat không cộng; unlock vĩnh viễn, không cấp reward trùng. Recipe mở từ đầu: Skeleton Sniper và Steel Guardian. Ice Golem mở khi Snow Golem unlock; Frost Guardian khi Iron Golem và Snow Golem unlock; Alpha Wolf khi Wolf unlock; Inferno Archer khi Blaze và Skeleton unlock; Flame Fang khi Blaze và Wolf unlock. Fusion optional cho Grassland Victory: có thể thắng bằng Base Defenders, không thêm Fusion count vào điều kiện thắng. UI/tracking implementation vẫn TBD.

## 3. Out of Scope — Không triển khai trong MVP

- Mobile/Tablet; Endless, Survival, Sandbox/Test mode; nhiều Campaign/Level/Biome ngoài Grassland.
- Online deployment (Preview/Staging/Production), multiplayer và hệ thống online cạnh tranh.
- Interactive tutorial, audio bắt buộc, Base HP/Lives.
- Defender, Enemy, Ability hoặc Recipe ngoài nội dung đã được phê duyệt.

**Confirmed:** engine Fusion data-driven không có Tier ceiling cố định. Nội dung MVP ban đầu phê duyệt 7 Recipe Tier-1 + Tier-1 → Tier-2 (mở rộng lên 15 Recipe ngày 23/11/2026, cộng `fusion_master_trader` theo PGD-03); Tier-2/cao hơn chỉ được làm input khi có Recipe tương lai được chủ dự án phê duyệt. Hiện không có nội dung Tier cao hơn được duyệt; không tự thêm Recipe hoặc Entity.

Không tự đưa ý tưởng ngoài MVP vào Roadmap.

## 4. Quy ước kỹ thuật đã xác nhận

- Tech Stack định hướng: pnpm/Turborepo, Next.js + React, Phaser 3, TypeScript, Tailwind/shadcn, Zod, Vitest, Playwright; Tiled và Aseprite cho quy trình asset.
- Thiết kế data-driven; không Hardcode chỉ số cân bằng và Wave Composition vào gameplay logic.
- Attack Speed dùng **attacks/second**.
- Attack Range dùng **Cells**.
- Move Speed dùng **Cells/second**.
- Mục tiêu hiệu năng: 60 FPS; kiến trúc simulation fixed timestep.
- Phân chia package/module và cấu trúc triển khai chi tiết thuộc `TECHNICAL_ARCHITECTURE.md`, `GAME_ENGINE_ARCHITECTURE.md` và `DATA_ARCHITECTURE.md`, chưa tự chốt tại đây.

## 5. MVP Acceptance Criteria

**Confirmed:** manual playthrough toàn bộ Grassland 5 Waves và automated tests cho core gameplay (Fusion, resources, combat, Victory/Defeat, Save & Resume). Coverage, cases/harness/fixtures, browser/OS matrix và CI gates vẫn Coding Planning TBD.

**Confirmed:** basic Minecraft-style Pixel Art cho Base Defender, Enemy, Fusion Defender và battlefield Grassland; simple animations được chấp nhận. Placeholder-only không đáp ứng tiêu chí hình ảnh cuối Functional MVP. Sprite dimensions/frame counts và pipeline cụ thể vẫn TBD.

**Confirmed:** Main Menu, Level Selection, Settings, Achievements và Defender Collection; basic in-game instructions, không cần interactive tutorial.

**Confirmed:** Save & Resume trận đang chơi sau browser reload/close; persistent unlock progression giữa các trận là dữ liệu riêng. Cơ chế lưu, schema snapshot, thời điểm ghi và implementation cụ thể vẫn TBD.

- [ ] Local Desktop Web chạy được Campaign Grassland 5 × 10, 5 Waves.
- [ ] Summon, combat, resources, 15 Fusion Recipes (+ `fusion_master_trader`) và 22 Ability theo cấu hình được duyệt.
- [ ] Event Queue / terminal result theo Gameplay Mechanics.
- [ ] Achievements/unlocks chỉ ghi nhận khi Victory; replay Victory cộng tiến độ tích lũy; Defeat không cộng.
- [ ] Save & Resume sau browser reload/close và persistent progression được kiểm chứng.
- [ ] UI/instructions/messages English-only; có basic instructions.
- [ ] Basic pixel art đạt yêu cầu; không dùng placeholder-only làm visual final.
- [ ] Manual playthrough và core automated tests có bằng chứng.

Checklist là tiêu chí chưa được kiểm chứng bằng gameplay trong nhiệm vụ sync tài liệu; không chứng minh build hoặc test đã đạt.

## 6. Open Decisions / Blockers

| Nhóm | Nội dung chưa chốt |
| --- | --- |
| Product Design | Initial unlocks/mapping, Fusion optional, Steel Guardian IDs/names/identity đã Confirmed; Achievement UI/tracking và Steel Guardian effect mechanics còn TBD |
| Coding Planning | Combat stats/costs; Wave composition/timing/reward amounts; Energy Item amount/spawn rate; Ability effects/area/cost/cooldown/commit/rollback |
| Coding Planning | Save schema/storage/autosave/resume details; UI; exact event generation order/edge cases; tick/update details không được baseline chốt |
| Coding Planning | Sprite dimensions/frames; test cases/coverage/harness; 0-based indexing và Loading/Ready approval status |

Energy/Crystal caps, passive Energy, Enemy rewards, Item lifetimes và Fusion output HP/status/readiness đã Confirmed, không còn TBD. Chi tiết implementation vẫn chưa được tự phê duyệt.

## 7. Nguyên tắc triển khai

1. **Markdown under `docs/` in this repository is the sole authoritative project documentation**; see [Documentation Policy](../DOCUMENTATION_POLICY.md).
2. Chỉ coi nội dung có nhãn **Confirmed** là quyết định đã chốt; **Draft/Proposed/Prototype/TBD** không được tự nâng cấp.
3. Nếu tính năng phụ thuộc vào một quyết định chưa chốt, AI Agent phải nêu câu hỏi rõ ràng và chờ chủ dự án xác nhận.
4. Không mở rộng MVP chỉ vì Tech Stack hoặc thư viện hỗ trợ sẵn.
5. Tài liệu này xác định **phạm vi**, không thay thế GDD, Gameplay Mechanics, Entity Catalog, Fusion Recipes, Ability Catalog, Level Design hay Game Balancing.

## 8. Tài liệu tham chiếu

- [GDD — Minecraft Fusion Defense](GDD.md)
- [Gameplay Mechanics — Minecraft Fusion Defense](GAMEPLAY_MECHANICS.md)
- [Entity Catalog — Minecraft Fusion Defense](../game-design/ENTITY_CATALOG.md)
- [Fusion Recipes — Minecraft Fusion Defense](../game-design/FUSION_RECIPES.md)
- [Ability Catalog — Minecraft Fusion Defense](../game-design/ABILITY_CATALOG.md)
- [Level Design — Minecraft Fusion Defense](../game-design/LEVEL_DESIGN.md)
- [Game Balancing — Minecraft Fusion Defense](../game-design/GAME_BALANCING.md)
