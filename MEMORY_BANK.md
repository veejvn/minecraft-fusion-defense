# MEMORY_BANK — Minecraft Fusion Defense

**Cập nhật lần cuối:** 2026-11-30 (đồng bộ tài liệu theo trạng thái code tại commit `252164c`)  
**Nhánh Git hiện tại:** `main` (HEAD `252164c`: lưới 5×10, T-14 Emerald/Villager và T-15 `/editor` + Multi-Level đã nằm trong code; các thay đổi đồng bộ tài liệu ngày 2026-11-30 chưa commit)

---

## 1. Tổng hợp tài liệu & nguyên tắc dự án

- **Mô tả:** Game Tower Defense 2D Pixel Art side-view, single-player, Desktop Web (local internal testing), lấy cảm hứng từ Minecraft và Plants vs. Zombies.
- **Thẩm quyền tài liệu:** Toàn bộ Markdown trong `docs/` là nguồn tài liệu chính thức duy nhất (`docs/DOCUMENTATION_POLICY.md`). Các link Notion cũ chỉ mang tính lưu trữ lịch sử.
- **Quy tắc bất biến cho Agent:**
  - Mọi nội dung `Draft`, `Proposed`, `Prototype`, `TBD` đều chưa được phê duyệt; không tự ý biến thành giá trị mặc định trong code (đặc biệt các thông số balance, Wave config, Energy Item spawn rate/amount/distribution, Ability effect/cost/cooldown).
  - Các quyết định đã xác nhận cần bảo toàn: `docs/game-design/ENTITY_CATALOG.md`, `docs/game-design/FUSION_RECIPES.md`, `docs/game-design/ABILITY_CATALOG.md`, `docs/decisions/PGD-01-STEEL-GUARDIAN.md`, `docs/decisions/PGD-02/` (bao gồm quyết định G07 terminal priority ngày 2026-11-20: first valid resolved terminal event wins).
  - Giao diện React/Phaser: giữ Phaser browser-only bên trong Client Host (`apps/web/components/game/phaser-host.tsx`), không lộ runtime internals ra public API của `@mfd/web`.
  - Môi trường lệnh: dùng **PowerShell** và `pnpm`. Không tự commit/push khi chưa được yêu cầu.

### Phạm vi MVP đã xác nhận (`docs/product/ROADMAP.md`, `README.md`)
- **Level & Grid:** Grid 5 Rows × 10 Columns (đổi từ 5×9 ngày `2026-11-28`); Grassland là level đầu tiên của hệ thống Multi-Level Campaign (PGD-04, `/editor`, `packages/game-data/levels/campaign-levels.json`); English-only UI.
- **Thực thể & Fusion:** 5 Base Defenders chiến đấu (+ `villager` theo PGD-03), **15 Tier-2 Fusion Defenders** (+ `master_trader`; dữ liệu runtime: 22 Defenders / 16 Recipes / 22 Abilities) (mở rộng chính thức từ 7 lên toàn bộ 15 cặp ghép ngày `2026-11-23`), 4 Enemy Types (Zombie, Husk, Vindicator, Pillager — Owner đổi Spider sang Vindicator ngày 2026-11-21), **15 Fusion Recipes** (Fusion miễn phí mọi lane/khoảng cách, output tại Target Cell), **20 Special Abilities** (`ABILITY_CATALOG.md` Confirmed v2.2 — đã hoàn tất rà soát/refactor 6 kỹ năng `blizzard`, `inferno` lobbed arc, `wildfire_rush` 5 sói lửa 5 lane, `siege_volley`, `thermal_collapse` Sốc Nhiệt, `predator_mark` Vulnerable `+40%`).
- **Tài nguyên:** Emerald (đổi tên từ Energy, PGD-03 `2026-11-27`; sinh từ Villager/Master Trader, Village Supply Chest) dùng để Summon; Power Crystal (cap 5) dùng cho Special Abilities (`1` Crystal, `0s` cooldown).
- **Tiến độ & Unlock:** Starter Base: Iron Golem, Skeleton; Starter Recipes (3): Skeleton Sniper, Steel Guardian, Iron Ranger. Snow Golem (First Grassland Victory), Wolf (50 kills tích lũy trong trận Victory), Blaze (5 Grassland Victories); mọi Fusion Recipe tự mở khi cả 2 Base nguyên liệu mở. Replay Victory được cộng tiến độ, Defeat không cộng; Fusion optional cho điều kiện thắng.

---

## 2. Cấu trúc Workspace & Lệnh kiểm tra (PowerShell)

Monorepo sử dụng `pnpm@10.20.0` + Turborepo:
- `apps/web` (`@mfd/web`): Next.js + React Host (`apps/web/components/game/phaser-host.tsx`), Playwright E2E fixtures (`apps/web/tests/e2e`, `apps/web/tests/fixtures`).
- `packages/game` (`@mfd/game`): Phaser runtime & headless simulation engine (`src/core/`, `src/battlefield/`, `src/entities/`, `src/events/`, `src/systems/`, `src/scenes/`), unit tests trong `packages/game/tests/`.
- `packages/game-data` (`@mfd/game-data`): Zod schemas và runtime validation cho Game Data (`src/schemas/`, `src/mvp-dataset.ts`, JSON trong `abilities/`, `entities/`, `levels/`, `recipes/`; `tests/validation.test.ts`, `tests/mvp-dataset.test.ts`).
- `packages/config`, `packages/shared`: Hiện mới là scaffold (`.gitkeep`).

**Các lệnh chính (PowerShell):**
- `pnpm --filter @mfd/game test` — Chạy Vitest cho `@mfd/game`.
- `pnpm --filter @mfd/game-data test` — Chạy Vitest cho `@mfd/game-data`.
- `pnpm typecheck` — Chạy `tsc --noEmit` qua Turborepo cho `@mfd/game`, `@mfd/game-data`, `@mfd/web`.
- `pnpm build` — Build production toàn workspace.
- `pnpm --filter @mfd/web test:e2e` / `test:production` — Playwright browser tests.
- *(Lưu ý: Script `lint` ở root tồn tại nhưng chưa có cấu hình lint trong các package.)*

---

## 3. Trạng thái tiến độ theo lộ trình (`docs/product/ROADMAP.md` §3A)

| Task | Nội dung | Trạng thái tài liệu & code thực tế |
| --- | --- | --- |
| **T-02** | Phaser/React host foundation | Hoàn thành, giữ bằng chứng nghiệm thu trước đó (`docs/reports/T-02-*.md`). |
| **T-03** | Game Data foundation | Hoàn thành khung schema/validation (`packages/game-data`); dữ liệu production vẫn chờ duyệt đầy đủ (`docs/reports/T-03-*.md`). |
| **T-04** | Core simulation foundation | Đã nghiệm thu (`SimulationClock`, `TransactionEngine`, `EventQueue`, `EventScheduler`). |
| **T-05** | Battlefield 5×9, occupancy, Entity Registry, `BattleRuntime` | **Owner-accepted kỹ thuật** tại `3ee3d30` (`docs/reports/T-05-FINAL-ACCEPTANCE.md`). |
| **T-06** | Summon, Placement & Resources (Energy, Crystal, RNG, Pending Wave Rewards) | **Owner-accepted kỹ thuật (26/26 gates PASS):** Commit `147e8bd` (+ bổ sung test `battle-resources.test.ts` 21 tests), CI run `44850790552` **success**; báo cáo nghiệm thu `docs/reports/T-06-FINAL-ACCEPTANCE.md` và đã cập nhật `ROADMAP.md`. Production data (summon cost/cooldown, Energy item rate/amount/distribution, Wave 1–5 reward) vẫn giữ `TBD`. |
| **T-07** | Enemy movement, combat, targeting | **Owner-accepted kỹ thuật (20/20 gates PASS):** Code tại `7b7c37d` (push via `6b0ee0b`), CI run `44877738893` **success**; báo cáo nghiệm thu `docs/reports/T-07-FINAL-ACCEPTANCE.md` và đã cập nhật `ROADMAP.md`. Combat stats/behaviors vẫn `TBD` (dùng test fixtures). |
| **T-08** | Fusion mechanics | **Đã code & commit local tại `061d2ee`, nghiệm thu kỹ thuật local 19/20 PASS + AC-20 chờ push CI:** `docs/reports/T-08-FINAL-ACCEPTANCE.md`; 110/110 game tests (25 tests `battle-fusion.test.ts`), 25/25 game-data tests, typecheck & build PASS; chưa push lên GitHub nên AC-20 remote CI đang pending. Chỉ số combat của 7 Fusion Defenders vẫn `TBD` (dùng test fixtures). |
| **T-09** | Grassland 5 Waves, Victory/Defeat | **Đã code & commit local tại `3378dd7`, nghiệm thu kỹ thuật local 19/20 PASS + AC-20 chờ push CI:** `docs/reports/T-09-FINAL-ACCEPTANCE.md`; 126/126 game tests (16 tests `battle-waves.test.ts`), 25/25 game-data tests, typecheck & build PASS; chưa push lên GitHub nên AC-20 remote CI đang pending. Dữ liệu Wave 1–5 và reward vẫn `TBD` (dùng test fixtures). |
| **T-10** | Special abilities | **Đã code & commit local tại `0040ac5`, nghiệm thu kỹ thuật local 19/20 PASS + AC-20 chờ push CI; `ABILITY_CATALOG.md` đã nâng cấp Confirmed v2.0 (2026-11-21); đã hoàn tất `T-10B` 1-Lane Playtest Sandbox (`/playtest`):** `playtest-presets.ts`, `playtest-controller.ts`, `PlaytestScene`, `createPlaytestGame`, `PlaytestHost`, `/playtest`, `playtest-controller.test.ts`; phục vụ Owner chơi thử & tinh chỉnh chỉ số thực tế trước khi chốt `GAME_BALANCING.md` / `T-11`. |
| **T-11** | Save & Resume, persistent progression | **Đã code & commit tại `03c18ae`, nghiệm thu kỹ thuật local 19/20 PASS + AC-20 chờ push CI:** Kế hoạch v1.0 (`D-76`–`D-85 = A`), báo cáo nghiệm thu `docs/reports/T-11-FINAL-ACCEPTANCE.md`; 174/174 game tests (19 tests `battle-persistence.test.ts`), 25/25 game-data tests, typecheck, build & 6/6 E2E tests PASS. |
| **T-12** | UI, assets và playable integration | **Đã code & nghiệm thu kỹ thuật local 19/20 PASS + AC-20 chờ push CI:** `docs/reports/T-12-FINAL-ACCEPTANCE.md`; Plan v1.0 (`D-86`–`D-95 = A`), 47 PNG assets (`apps/web/public/assets/`), 15 Fusion Recipes / 20 Special Abilities v2.2, `CampaignController` + `GrasslandBattleScene` (`5×9`) + `GameShell` + Base Defender summon cooldowns (`4s/5s/7s/6s/8s`), `onToolChange` sync, kéo-thả HUD kèm ghost sprite & summon VFX, và layout responsive `100dvh`. |
| **T-13** | MVP QA & local acceptance | **Automated QA PASS / Chờ Owner chỉnh 2 điểm, cân bằng & chơi thử ký duyệt:** `docs/reports/T-13-MVP-QA-LOCAL-ACCEPTANCE.md`; bổ sung `packages/game/tests/mvp-qa-acceptance.test.ts` (`Base-only 5-Wave Victory`, `15 Fusion Recipes`, `20 Special Abilities`, `5-Victory Progression`) & mở rộng `production-home.spec.cjs` (viewport `1280×720` & `1366×768`, 0 broken PNGs, HUD drag-and-drop summon, `/playtest`, port tách biệt `3100`). Kiểm chứng PASS: `186/186` `@mfd/game`, `25/25` `@mfd/game-data`, `pnpm typecheck`, `pnpm build`, `6/6` `test:e2e`, `2/2` `test:production`. |
| **T-14** | Emerald Economy, Villager, Master Trader, Village Supply Chest ([PGD-03](docs/decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md)) | **Đã code** (commit `0fd4061`, 2026-11-28); `ROADMAP.md` ghi xác minh local bằng Vitest, typecheck, build và Playwright. Giá trị đã cân bằng nằm trong `packages/game-data` và được đồng bộ vào `GAME_BALANCING.md` §7.1 (2026-11-30). |
| **T-15** | Dev Stage Studio `/editor` + Multi-Level Campaign ([PGD-04](docs/decisions/PGD-04-LEVEL-EDITOR-MULTI-LEVEL.md)) | **Đã code** (commits `518b3ab`, `3f6133e`, `af8e169`, 2026-11-28); chưa có báo cáo nghiệm thu trong `docs/reports/`. |

---

## 4. Nhật ký thực thi (Execution Log)

### Phiên 2026-11-21..2026-11-23
- **Kiểm tra khởi đầu dự án:**
  - Xác nhận chưa có `MEMORY_BANK.md`; kiểm tra cây thư mục, `git status` (sạch tại `147e8bd`) và các tài liệu chính (`README.md`, `ROADMAP.md`, `DOCUMENTATION_POLICY.md`, `T-06-SUMMON-PLACEMENT-RESOURCES-IMPLEMENTATION-PLAN.md`, `T-05-FINAL-ACCEPTANCE.md`).
  - Đọc mã nguồn T-06 vừa commit tại `147e8bd`: `packages/game/src/core/battle-resources.ts`, `resource-rng.ts`, `resource-session.ts`, `packages/game/src/systems/battle-runtime.ts`, `packages/game/tests/battle-resources.test.ts`.
  - Phát hiện khoảng lệch giữa tài liệu và code: tài liệu T-06/Roadmap vẫn ghi trạng thái `NOT AUTHORIZED` / `26/26 gates PENDING`, trong khi code và test cho T-06 đã được commit lên `main` (`147e8bd`).
- **Kết quả kiểm chứng đã chạy trong phiên:**
  - `pnpm --filter @mfd/game test`: **PASS** — 8 test files, **126/126 tests** (`lifecycle-adapter.test.ts` 7, `create-game.test.ts` 4, `battle-fusion.test.ts` 25, `battle-combat.test.ts` 12, `battle-runtime.test.ts` 12, `battle-resources.test.ts` 21, `battle-waves.test.ts` 16, `simulation-foundation.test.ts` 29).
  - `pnpm --filter @mfd/game-data test`: **PASS** — 1 test file, **25/25 tests** (`validation.test.ts`).
  - `pnpm typecheck`: **PASS** — 3/3 packages (`@mfd/game-data`, `@mfd/game`, `@mfd/web`).
  - `pnpm build`: **PASS** — `@mfd/web` Next.js production build (`0 cached`).
  - Remote CI (`gh run list`): run `44877738893` trên `6b0ee0b` (T-07) đạt **success**; T-08 (`061d2ee`) và T-09 (working tree local) chưa push lên GitHub nên chưa có remote CI run.
  - Chưa chạy trong phiên: `@mfd/web` Playwright E2E/production tests (`apps/web` không thay đổi trong T-06–T-09).
- **Thay đổi file:**
  - Khởi tạo `MEMORY_BANK.md` theo yêu cầu Owner (commit `93e429e`, cập nhật tiếp trong phiên).
  - Xóa `docs/DOCUMENTATION_STATUS.md` và dọn liên kết trong 5 tài liệu hoạt động (commit `68d5142`).
  - Nghiệm thu T-06 (`docs/reports/T-06-FINAL-ACCEPTANCE.md`, commit `87507f0`).
  - Cập nhật đồng bộ đội hình Enemy MVP từ `Spider` sang `Vindicator` (reward `150/1`; Spider chuyển sang định hướng Defender tương lai, ngoài MVP) trên `docs/` và `.agents/skills/minecraft-gameplay-rules/SKILL.md` (commit `593d2a5`).
  - Lập kế hoạch T-07 v1.0 (`D-25`–`D-38 = A`), triển khai T-07 trong `packages/game` (commit `7b7c37d`), đẩy lên `main` (`6b0ee0b`) và đóng 20/20 gates PASS trong `docs/reports/T-07-FINAL-ACCEPTANCE.md` + `ROADMAP.md` sau khi CI run `44877738893` thành công.
  - Lập kế hoạch T-08 v1.0 (`D-39`–`D-48 = A`, commit `9751435` cho Draft v0.1), điều phối 4 subagents triển khai & kiểm toán độc lập T-08 (`packages/game/src/fusion/*`, `battle-state.ts`, `battle-runtime.ts`, `battle-fusion.test.ts`), và lập báo cáo nghiệm thu `docs/reports/T-08-FINAL-ACCEPTANCE.md` + đồng bộ `ROADMAP.md` (commit local `061d2ee`, chưa push).
  - Lập kế hoạch T-09 v1.0 (`D-49`–`D-58 = A`, commit `e276e21`), điều phối 4 subagents triển khai & kiểm toán độc lập T-09 (`packages/game/src/waves/*`, `battle-state.ts`, `battle-runtime.ts`, `battle-waves.test.ts`), và lập báo cáo nghiệm thu `docs/reports/T-09-FINAL-ACCEPTANCE.md` + đồng bộ `ROADMAP.md` (commit local `3378dd7`, chưa push).
  - Rà soát `docs/game-design/ABILITY_CATALOG.md`, `docs/decisions/PGD-01-STEEL-GUARDIAN.md`, `docs/decisions/PGD-02/systems/G08.md`, `G09.md`, `docs/decisions/PGD-02/contracts/G09-TECHNICAL-CONTRACT.md` và các phụ lục G09; lập và nâng cấp kế hoạch **T-10 Approved v1.0** tại `docs/development/archive/T-10-SPECIAL-ABILITIES-IMPLEMENTATION-PLAN.md` (commit `ddd6d4f`).
  - Điều phối 4 subagents triển khai & kiểm toán độc lập **T-10** (`packages/game/src/abilities/*`, tích hợp `battle-state.ts`, `combat-*`, `fusion-engine.ts`, `battle-runtime.ts`, `packages/game/tests/battle-abilities.test.ts`), chạy kiểm chứng (`148/148` `@mfd/game`, `25/25` `@mfd/game-data`, `pnpm typecheck`, `pnpm build` PASS) và lập báo cáo nghiệm thu `docs/reports/T-10-FINAL-ACCEPTANCE.md` + đồng bộ `docs/product/ROADMAP.md` (đang ở working tree local, chưa commit/push).
  - Theo xác nhận trực tiếp của Owner (`2026-11-21`), nâng cấp `docs/game-design/ABILITY_CATALOG.md` lên **Confirmed v2.0** (chốt 1 Power Crystal, 0s cooldown, UX kéo-thả Crystal, cơ chế 12 Special Abilities theo G09, mã lỗi & schema T-10; chỉ giữ VFX/Animation/UI Events ở T-12 là TBD) và đánh dấu **`DOCSYNC-01` RESOLVED** trong `docs/decisions/PGD-02/audits/GAP_REGISTER.md` (commit `0040ac5`).
  - Lập kế hoạch & triển khai **T-10B (One-Lane Playtest Sandbox tại `/playtest`)** (`D-69`–`D-75 = A`, `PlaytestController`, `PlaytestScene`, `PlaytestHost` với bố cục full-width & modal ẩn/hiện).
  - Lập kế hoạch **T-11 Approved v1.0** (`D-76`–`D-85 = A`) tại `docs/development/archive/T-11-SAVE-RESUME-PROGRESSION-IMPLEMENTATION-PLAN.md`, điều phối 4 subagents triển khai & kiểm toán độc lập `packages/game/src/persistence/*`, tích hợp `BattleRuntime` (sửa lỗi đồng bộ `EventScheduler.lastTick` khi khôi phục), viết 19 tests `packages/game/tests/battle-persistence.test.ts` (`174/174` `@mfd/game`, `25/25` `@mfd/game-data`, `typecheck` 3/3, `next build`, `6/6` Playwright E2E PASS), lập báo cáo nghiệm thu `docs/reports/T-11-FINAL-ACCEPTANCE.md` + đồng bộ `docs/product/ROADMAP.md` và commit tại `03c18ae`.
  - Kiểm kê toàn bộ asset hiện có, nâng cấp chính thức **8 Fusion Recipes Tier-2 còn lại** (tổng **15 Fusion Recipes / 20 Defenders / 20 Special Abilities** `Confirmed v2.2`) kèm rà soát/refactor 6 kỹ năng (`blizzard`, `inferno` lobbed arc, `wildfire_rush` 5 sói lửa 5 lane, `siege_volley`, `thermal_collapse` Sốc Nhiệt, `predator_mark` Vulnerable `+40%`).
  - Xác nhận đủ **47 Pixel-Art PNG assets** trong `apps/web/public/assets/` (20 Defenders, 4 Enemies, 2 Items, 4 Map Tiles, 17 Effects/VFX), chốt `D-86`–`D-95 = A` (`T-12 Approved v1.0`), và triển khai toàn bộ **`T-12` (`T-12.1`..`T-12.6`)**: mở rộng `AbilityEngine`/`ProgressionStore`, tạo `asset-manifest.ts`, `grassland-campaign-config.ts`, `campaign-controller.ts`, `GrasslandBattleScene`, `createCampaignGame`, nâng cấp `PlaytestScene`, xây dựng đầy đủ React Screen Stack (`MainMenuScreen`, `LevelSelectScreen`, `DefenderCollectionScreen`, `AchievementsScreen`, `SettingsModal`, `HowToPlayModal`, `BattleHudOverlay`, `CampaignHost`, `GameShell`), và cập nhật E2E Playwright.
  - **Vá UX/Gameplay từ playtest trực tiếp trên `localhost:3000`:**
    1. **Thời gian hồi triệu hồi Base Defender (Cooldown):** Bổ sung `summonCooldownSeconds` (`skeleton: 4s`, `snow_golem: 5s`, `iron_golem: 7s`, `wolf: 6s`, `blaze: 8s`), enforce `'summon-on-cooldown'` trong `BattleResources`, lưu/khôi phục qua `SnapshotCodec`, đóng băng khi Pause, và hiển thị màn che + bộ đếm giây trên `BattleHudOverlay`.
    2. **Sửa lỗi kẹt trạng thái chọn Defender cùng loại:** Đồng bộ `onToolChange` từ `GrasslandBattleScene` -> `createCampaignGame` -> `CampaignHost` -> `GameShell` mỗi khi scene reset tool về `select` sau summon, dùng Crystal hoặc chuột phải.
    3. **Kéo-thả Summon/Crystal kèm Ghost Preview & Summon VFX:** Bổ sung `onPointerDown` kéo-thả (`>= 8px`) từ thẻ HUD & nút Crystal với `64×64` cursor ghost + highlight xanh/đỏ & ghost sprite trên ô canvas (`setExternalDragAtClientPoint` / `dropExternalDragAtClientPoint`) và hiệu ứng vòng tròn `'summon'` khi triệu hồi thành công.
    4. **Responsive vừa khít `100dvh` cho màn hình nhỏ:** Thu gọn `GRID_ORIGIN_Y = 22`, `CELL_H = 132`, `Phaser.Scale.CENTER_BOTH` và đặt `.mfd-shell-battle` ở `100dvh; overflow: hidden` với `CampaignHost` co giãn `flex: 1; min-height: 0` cùng toast nổi không chiếm chiều cao dọc.
  - **Hoàn tất nghiệm thu `T-12` & `T-13` Automated MVP QA:**
    - Lập báo cáo nghiệm thu `docs/reports/T-12-FINAL-ACCEPTANCE.md` (20 gates) & báo cáo sẵn sàng QA `docs/reports/T-13-MVP-QA-LOCAL-ACCEPTANCE.md`, đồng bộ `docs/product/ROADMAP.md` §3A.
    - Viết `packages/game/tests/mvp-qa-acceptance.test.ts` (4 tests PASS: thắng 5 Waves Grassland chỉ dùng Base Defenders mở đầu không cần Fusion, xác minh đủ 15 Fusion Recipes, smoke test đủ 20 Special Abilities trong `BattleRuntime`, tích lũy unlock 5 trận thắng & cô lập Defeat).
    - Mở rộng `apps/web/tests/e2e/production-home.spec.cjs` thêm Test 2 ở màn hình `1366×768` (kiểm tra How to Play, Settings, 0 ảnh PNG hỏng trên cả 3 tab Collection, responsive `scrollHeight <= innerHeight`, kéo-thả thẻ Skeleton lên canvas và kiểm tra `/playtest`) và cấu hình `apps/web/tests/e2e/production.config.cjs` chạy cổng tách biệt `3100` để không đụng dev server `:3000`.
    - Kiểm chứng cuối cùng PASS toàn bộ: `186/186` `@mfd/game` (15 files), `25/25` `@mfd/game-data`, `pnpm typecheck` (`3/3`), `pnpm build`, `6/6` `test:e2e`, `2/2` `test:production`.
  - **Hoàn tất 2 điều chỉnh theo phản hồi playtest của Owner (`2026-11-23`):**
    1. **Hiển thị đòn đánh thường cho toàn bộ 20 Defender (`/` & `/playtest`):** Thêm `attackCount` vào `PlaytestDefenderView`/`PlaytestEnemyView` (`playtest-controller.ts`, `campaign-controller.ts`), tạo `packages/game/src/assets/basic-attack-vfx.ts` (`BASIC_ATTACK_VFX_BY_DEFENDER`, `BasicAttackVisualTracker`, `renderBasicAttackEffects`) và tích hợp vào cả `GrasslandBattleScene` & `PlaytestScene` (đạn thẳng, cầu lửa parabol cho `blaze`/`infernal_archon`, hiệu ứng chém/cào/cắn/dậm cận chiến, chuyển động lao tới/giật lùi và chớp trúng đòn trên Enemy).
    2. **Tắt spawn ngẫu nhiên Energy Orb & Power Crystal Item trên sân:** Bổ sung flag tùy chọn `enableRandomEnergyItems` & `enableRandomCrystalItems` trong `resource-session.ts` / `battle-resources.ts` (giữ mặc định `true` để tương thích 100% unit tests `T-06`/`T-11`, set `false` ở `grassland-campaign-config.ts` & `playtest-presets.ts` trong khi vẫn giữ `+50 EN / 3s`, thưởng trực tiếp/rơi đồ từ Enemy và Wave Reward Crystal). Đồng bộ `how-to-play-modal.tsx` và `docs/product/GAMEPLAY_MECHANICS.md` §4.3 & §5.2.
    - Kiểm chứng PASS sau chỉnh sửa: `188/188` `@mfd/game`, `25/25` `@mfd/game-data`, `pnpm typecheck` (`3/3`), `pnpm build`, `6/6` `test:e2e`, `2/2` `test:production`.
  - **Cập nhật cơ chế Dung hợp từ Shop, Găng Tay Dung Hợp & Xẻng (`2026-11-23`):**
    1. **Dung hợp trực tiếp từ thẻ mua (`summon-fuse`):** Chỉnh `fusion-state.ts`, `fusion-engine.ts`, `battle-runtime.ts`, `CampaignController` (`summonAndFuseDefender`, `getCardFusionOutputId`) và `GrasslandBattleScene` để kéo/chọn thẻ Base Defender thả lên Tier-1 tương thích trên sân sẽ trừ Energy + kích hoạt hồi chiêu thẻ đó và dung hợp thành Tier-2 ngay tại Target Cell (hiển thị preview vàng + sprite Tier-2).
    2. **Găng Tay Dung Hợp (`Fusion Glove`, 0 EN, 15s Game-Time CD):** Bỏ cơ chế tự kéo-thả dung hợp miễn phí ở chế độ `select`. Người chơi chọn hoặc kéo **Glove** trên HUD để **Di chuyển (`move-defender`)** sang ô trống hoặc **Dung hợp (`fuse`)** hai Defender trên sân; đóng băng khi Pause, lưu/khôi phục qua `snapshot-codec.ts` (`gloveCooldownUntilTick`).
    3. **Xẻng (`Shovel`, 0 EN, 0% hoàn, 0s CD):** Thêm nút **Shovel** trên HUD (click hoặc kéo-thả lên Defender) gọi `removeDefender` xóa ngay lập tức để giải phóng ô.
    4. **Tài sản hình ảnh chờ phiên tạo ảnh:** Khai báo `OPTIONAL_TOOL_SPRITE_ASSETS` (`fusion_glove.png`, `shovel.png`, 64×64) trong `asset-manifest.ts` và render icon SVG pixel tạm (bật `USE_GENERATED_TOOL_PNGS = true` trong `battle-hud-overlay.tsx` sau khi tạo ảnh xong); ghi spec chi tiết trong `docs/game-design/FUSION_RECIPES.md`.
    - Kiểm chứng PASS sau cập nhật: `189/189` `@mfd/game`, `25/25` `@mfd/game-data`, `pnpm typecheck` (`3/3`), `pnpm build`, `6/6` `test:e2e`, `2/2` `test:production`.
  - **Tích hợp 2 PNG công cụ `fusion_glove.png` & `shovel.png` (`2026-11-23`):**
    - Xác nhận `fusion_glove.png` và `shovel.png` trong `apps/web/public/assets/sprites/items/`, đưa vào `ITEM_SPRITE_ASSETS` / `ALL_GAME_ASSETS` (**49 PNGs**), cập nhật `asset-manifest.test.ts`, và bật `USE_GENERATED_TOOL_PNGS = true` trong `battle-hud-overlay.tsx`.
  - **Thiết kế lại `/playtest` đồng bộ 1-1 với bản chính `/` phục vụ Cân bằng Game (`2026-11-23`):**
    1. **Preset & Runtime Parity:** Bổ sung `summonCooldownSeconds` & `fusionGloveCooldownSeconds` vào `PlaytestPresetConfig` (`playtest-presets.ts`) và thêm `createCampaignPlaytestPreset()` trong `grassland-campaign-config.ts` với thông số Campaign y hệt `/` (giá 5 Base `50/75/100/100/125`, hồi chiêu `4s/5s/7s/6s/8s`, Glove `15s`, `GRASSLAND_CAMPAIGN_WAVES` 5 lane).
    2. **`PlaytestController` & `PlaytestScene` Parity:** Thêm `summonAndFuseDefender`, `moveDefender`, `getCardFusionOutputId`, `baseDefenderCards`, `gloveCooldown`, `lastToast` vào `PlaytestController`; viết lại `PlaytestScene` dùng `preloadGameAssets` (49 PNGs), lưới `5×9` chuẩn `GrasslandBattleScene` (hỗ trợ bật/tắt `5 Lanes` ↔ `1 Lane`), `BasicAttackVisualTracker`, đủ 20 VFX kỹ năng, kéo-thả HUD → Canvas kèm ghost `64×64` và preview hợp thể vàng.
    3. **UI `100dvh` & Live Balance Editor (`playtest-host.tsx`):** Giao diện 1 màn hình không cuộn giống `/`, HUD trên cùng giống hệt Campaign + thanh Playtest Lab gọn (`Mode: 5-Wave/Sandbox`, `5/1 Lanes`, `Rules: Campaign/Free T1-T2`, `+500 EN`, `+5 CR`, `+1 Tick`, `Reset`, `Coords`, `Spawn / T2`, `Balance`, `Log`), kèm Balance Editor cho 20 Defenders (kèm `Summon Cooldown`), 4 Enemies, Waves 1–5 + Glove CD + Crystal reward, và JSON Import/Export.
    - Kiểm chứng PASS sau chỉnh sửa: `190/190` `@mfd/game` (15 files), `25/25` `@mfd/game-data`, `pnpm typecheck` (`3/3`), `pnpm build`, `6/6` `test:e2e`, `2/2` `test:production` (gồm check `1366×768` zero-scroll & mở Balance Editor trên `/playtest`).
  - **Sửa VFX đòn đánh thường, lưu `localStorage` `/playtest` & cho phép kích hoạt 20 kỹ năng khi trống mục tiêu (`2026-11-23`..`2026-11-26`):**
    1. **VFX Đòn đánh thường (`basic-attack-vfx.ts`):** Expose `attackAnchorTick` lên snapshot để bắt đúng trường hợp `attackCount` reset về `1` khi chuyển sang Enemy mới, hỗ trợ đòn ngay tick spawn, giữ tọa độ kết liễu và reset theo tick.
    2. **Lưu Balance Preset trên `/playtest` (`playtest-host.tsx`):** Auto-save vào `localStorage` (`mfd_playtest_balance_preset_v1`) qua F5/reload và hiện hộp thoại cảnh báo xác nhận trước khi `Reset Campaign Defaults`.
    3. **Kích hoạt kỹ năng khi không có Enemy (`ability-engine.ts`, `playtest-presets.ts`, `ABILITY_CATALOG.md`):** Chuyển toàn bộ 20 Special Abilities (gồm `arrow_storm`, `inferno`, `meteor_arrow_rain`, `blizzard`, `earthquake`, `siege_volley`, v.v.) sang `requiresTarget: false` và cập nhật `fireCadenceShot` / `executeImmediateEffect` để bắn dọc Lane hoặc rơi về phía trước `(row, col + 3)` kể cả khi lane/sân đang trống (vẫn giữ cơ chế `requiresTarget: true` ở mức engine cho các test T-10).
    4. **4 điều chỉnh kỹ năng & đòn đánh theo yêu cầu Owner (`2026-11-26`):**
       - **Đòn đánh thường Snow Golem & Blaze:** Hỗ trợ `attackDamageType` & `basicAttackStatus` trong `CombatSession` / `CombatEngine` / `SnapshotCodec` (`'basic_attack'`); Snow Golem gây Slow (`-35%`, `2.5s`), Blaze gây Burn (`20% AD/s`, `3s`).
       - **Inferno (`blaze`):** Nâng lên **8 cầu lửa** (`interval: 0.18s`, `travel: 0.45s`), thêm `sourceId`/`totalTravelTicks` để cả 2 scene Phaser vẽ quỹ đạo parabol thực từ vị trí Blaze kèm vệt lửa.
       - **Earthquake (`iron_golem`):** Thêm phạm vi `same-lane-enemies-ahead` chỉ tác động Enemy phía trước mặt và vẽ vết nứt `vfx_earth_crack` trải dài hết phần Lane bên phải.
       - **Arrow Storm (`skeleton`):** Nâng lên **16 mũi tên** (`interval: 0.15s`); `loadSavedPlaytestPreset` luôn đồng bộ `abilities` + thuộc tính đòn đánh từ fallback mới.

---

### Phiên 2026-11-30 — Đồng bộ tài liệu
- Lưới 5×9 → 5×10 và các số liệu cũ (7 Recipe/12 Ability → 15 Recipe/20 Ability chiến đấu + 2 Ability kinh tế của PGD-03) được đồng bộ trong `docs/` (trừ `docs/reports/` và kế hoạch T-04..T-12 giữ nguyên làm bằng chứng lịch sử). Thêm ghi chú hậu baseline vào các tài liệu tổng quan; điền README §4 bằng lệnh đã xác minh.
- Quy ước (Owner, 2026-11-30): **dữ liệu trong `packages/game-data` là nguồn số liệu cân bằng; docs là bản khởi điểm**. Đã sinh lại các bảng Defender/Enemy/Ability/Wave/Emerald trong `GAME_BALANCING.md` §4–§10 từ JSON; cập nhật `ENTITY_CATALOG.md`, `LEVEL_DESIGN.md`, `ABILITY_CATALOG.md` (Blizzard slow -60%, Emerald Harvest +200, mọi Ability `requiresTarget: false`), `FUSION_RECIPES.md` (Glove 10s) và ghi chú cân bằng trong PGD-03.
- Kiểm chứng: `pnpm typecheck` PASS (3/3), `@mfd/game-data` 30/30, `@mfd/game` 206/206. Chưa chạy lại Playwright/build.

---

## 5. Kế hoạch cho phiên làm việc tiếp theo (Next Session Plan)

1. **Cân bằng Game Chính thức (`GAME_BALANCING.md` / `ENTITY_CATALOG.md`):**
   - Tinh chỉnh chỉ số Defender (chi phí Emerald, cooldown summon, HP/damage/attackSpeed/range), cooldown Găng Tay (`10s`, đã đồng bộ tài liệu), chỉ số Enemy, Wave 1–5 spawn pacing, nhịp Emerald (Villager/Chest) & Ability multipliers trong `playtest-presets.ts` / `grassland-campaign-config.ts`, sau đó chốt tài liệu từ `TBD` sang `Confirmed`.
2. **Manual Playthrough 5 Waves & Đóng cổng AC-20 trên Remote CI:**
   - Owner chơi thử trọn vẹn 5 Waves trên trình duyệt, nghiệm thu `T-13`, sau đó `git commit` + `git push` để kích hoạt & xác nhận GitHub Actions CI cho T-08–T-15.
