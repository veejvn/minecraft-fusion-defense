**Repository path:** `README.md`  
**Project:** Minecraft Fusion Defense  
**Status:** Draft v1.0 — nội dung Confirmed kế thừa tài liệu dự án; lịch trình, thông số kỹ thuật và lựa chọn chưa duyệt giữ Proposed/TBD.

**Documentation authority:** Markdown under [`docs/`](docs/DOCUMENTATION_POLICY.md) is the sole authoritative project documentation. See the [Entity](docs/game-design/ENTITY_CATALOG.md), [Fusion](docs/game-design/FUSION_RECIPES.md), [Ability](docs/game-design/ABILITY_CATALOG.md), [Villager Profession Defenders](docs/game-design/VILLAGER_PROFESSION_DEFENDERS.md) catalogs/design documents and [PGD-01](docs/decisions/PGD-01-STEEL-GUARDIAN.md). Historical Notion links are archival only.

## 1. Giới thiệu

**Minecraft Fusion Defense** là dự án game Tower Defense 2D Pixel Art side-view, single-player dành cho Desktop Web, lấy cảm hứng từ Minecraft và Plants vs. Zombies. Người chơi triệu hồi Defenders, thu thập tài nguyên, kết hợp Defenders bằng Fusion và chống lại các đợt Enemy.

**Project status:** current project decisions are documented under `docs/`; gameplay balance values (Defender/Enemy/Ability/Wave/economy) are taken from the balanced game data in `packages/game-data` (Owner confirmed 2026-11-30) and documented in `docs/game-design/GAME_BALANCING.md`.

## 2. MVP Overview

- Một Grassland Level, Grid 5 Rows × 10 Columns, 5 Waves.
- 5 Base Defenders chiến đấu, 15 Tier-2 Fusion Defenders, 4 Enemy Types. Theo [PGD-03](docs/decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md) (2026-11-27) có thêm Villager (Base, kinh tế) và Master Trader (Fusion Tier-2, kinh tế): dữ liệu runtime hiện có 6 Base / 16 Fusion Defenders.
- 15 Fusion Recipes chiến đấu (+ `fusion_master_trader` = 16), 20 Special Abilities chiến đấu (`ABILITY_CATALOG.md` Confirmed v2.2) + `emerald_harvest`, `grand_caravan` = 22.
- Emerald (đổi tên từ Energy theo PGD-03) dùng Summon; Power Crystal dùng Abilities. Hệ thống nhiều màn Campaign và `/editor` theo [PGD-04](docs/decisions/PGD-04-LEVEL-EDITOR-MULTI-LEVEL.md).
- Nội dung hiện tại: Tier-1 + Tier-1 → Tier-2 Recipes (15 pairwise của 5 Base Defenders + `villager + villager`); engine không có Tier ceiling. Fusion miễn phí, mọi Lane/distance, Output tại Target Cell; full own HP/no inherited statuses/attack-ready.
- Pause, Victory và Defeat theo gameplay rules đã xác nhận.

**Confirmed — 03/11/2026:** Functional MVP cho internal testing trên Desktop Web (PC/laptop), chạy Local only; single-player Campaign Grassland duy nhất, 5 Waves, Grid 5 × 10 (điều chỉnh 28/11/2026 từ 5 × 9), beginner-friendly và English-only UI/instructions/messages. Không yêu cầu Mobile/Tablet, Endless, Survival, Sandbox/Test mode hoặc online Preview/Staging/Production.

**Confirmed:** Main Menu, Level Selection, Settings, Achievements và Defender Collection; basic in-game instructions, không cần interactive tutorial.

**Confirmed:** Save & Resume trận đang chơi sau browser reload/close; persistent unlock progression giữa các trận là dữ liệu riêng. Cơ chế lưu, schema snapshot, thời điểm ghi và implementation cụ thể vẫn TBD.

**Confirmed — Product Design 03/11/2026:** Iron Golem và Skeleton mở từ đầu; Snow Golem mở sau First Grassland Victory; Wolf sau 50 Enemy kills tích lũy qua các trận Victory; Blaze sau 5 Grassland Victories tích lũy. Replay Victory được cộng tiến độ, Defeat không cộng; unlock vĩnh viễn, không cấp reward trùng. Recipe mở từ đầu: Skeleton Sniper và Steel Guardian. Ice Golem mở khi Snow Golem unlock; Frost Guardian khi Iron Golem và Snow Golem unlock; Alpha Wolf khi Wolf unlock; Inferno Archer khi Blaze và Skeleton unlock; Flame Fang khi Blaze và Wolf unlock. Fusion optional cho Grassland Victory: có thể thắng bằng Base Defenders, không thêm Fusion count vào điều kiện thắng. UI/tracking implementation vẫn TBD.

**Confirmed:** basic Minecraft-style Pixel Art cho Base Defender, Enemy, Fusion Defender và battlefield Grassland; simple animations được chấp nhận. Placeholder-only không đáp ứng tiêu chí hình ảnh cuối Functional MVP. Sprite dimensions/frame counts và pipeline cụ thể vẫn TBD.

**Confirmed:** Functional MVP không bắt buộc SFX hoặc BGM; audio không phải acceptance blocker.

**Confirmed:** manual playthrough toàn bộ Grassland 5 Waves và automated tests cho core gameplay (Fusion, resources, combat, Victory/Defeat, Save & Resume). Coverage, cases/harness/fixtures, browser/OS matrix và CI gates vẫn Coding Planning TBD.

## 3. Tech Stack

pnpm, Turborepo, Next.js, React, Phaser 3, TypeScript, Tailwind CSS, shadcn/ui, Zod, Vitest, Playwright; Tiled và Aseprite cho level/pixel art.

Không có backend trong phạm vi MVP hiện tại. Chi tiết cấu trúc packages còn Proposed/TBD.

## 4. Getting Started

Yêu cầu: pnpm `10.20.0` (được pin trong `package.json`), Node.js 24 (phiên bản CI).

```powershell
pnpm install
pnpm dev          # Next.js app (http://localhost:3000; /playtest, /editor)
pnpm typecheck
pnpm build
pnpm start        # sau khi build
```

Kiểm thử: `pnpm --filter @mfd/game test`, `pnpm --filter @mfd/game-data test`, `pnpm --filter @mfd/web test:e2e`, `pnpm --filter @mfd/web test:production`. Script `lint` ở root tồn tại nhưng chưa có cấu hình lint trong các package. Ngày 2026-11-30: `pnpm typecheck`, `@mfd/game` (206/206) và `@mfd/game-data` (30/30) đã được chạy và pass; e2e/production chưa chạy lại.

## 5. Tài liệu dự án

- [GDD](docs/product/GDD.md)
- [MVP Scope](docs/product/MVP_SCOPE.md)
- [Technical Architecture](docs/architecture/TECHNICAL_ARCHITECTURE.md)
- [Development Workflow](docs/development/DEVELOPMENT_WORKFLOW.md)
- [Testing Strategy](docs/development/TESTING_STRATEGY.md)
- [Villager Profession Defenders](docs/game-design/VILLAGER_PROFESSION_DEFENDERS.md) — thiết kế 13 Profession Defender; các mục Proposed/TBD chờ Owner duyệt.
- [Documentation Policy](docs/DOCUMENTATION_POLICY.md)

The repository `docs/` directory is authoritative. A historical `Synced` label does not imply Owner approval.

## 6. Trạng thái và quyết định chưa chốt

Schema, project structure, asset specifications, deployment và testing policies vẫn có phần TBD/Proposed. AI Agent phải hỏi chủ dự án trước khi chốt các lựa chọn này.

## 7. Open Decisions

- Local setup instructions và scripts đã kiểm chứng: TBD.
- Licensing, contribution policy và release channel: TBD.
- Link demo, screenshots và production URL: chưa có thông tin xác nhận.
