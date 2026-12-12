**Repository path:** `docs/development/T-16-PHASE-6-PLAYTEST-AND-BALANCING-PLAN.md`  
**Project:** Minecraft Fusion Defense  
**Status:** **Completed & Verified (2026-12-12)** — Đã hoàn tất triển khai & kiểm chứng toàn bộ (`@mfd/game-data` 38/38, `@mfd/game` 286/286, `typecheck` 3/3, `build`, E2E `test:production` 6/6). Mở thử nghiệm trong `/playtest` với giá mặc định `50 EM` chỉnh live; giữ nguyên Campaign `/` 22 MVP (Gate G-0).  
**Tham chiếu thiết kế:** [T-16 Villager Profession Defenders Plan](T-16-VILLAGER-PROFESSION-DEFENDERS-PLAN.md) · [Villager Profession Defenders](../game-design/characters/VILLAGER_PROFESSION_DEFENDERS.md) · [T-16 Sprite Generation Plan](T-16-SPRITE-GENERATION-PLAN.md) · [T-16 Block Asset Generation Plan](T-16-BLOCK-ASSET-GENERATION-PLAN.md)  
**Authority:** [Documentation Policy](../DOCUMENTATION_POLICY.md). Chỉ số Prototype của 13 Profession Defender và giá thử nghiệm của 13 Job Site Block chỉ dùng để chạy thử trong `/playtest`; **không** ghi vào `GAME_BALANCING.md` hoặc đưa vào Campaign `/` trước khi Owner duyệt.

## 1. Mục tiêu

Nối hoàn chỉnh phần dữ liệu, core logic và 30 sprite mới của Phase 1–5 lên giao diện **Playtest Sandbox (`/playtest`)** và **Phaser Scene (`PlaytestScene`)**, giúp Owner trực tiếp:
- Mua / nhận **13 Job Site Block**, kéo thả lên **Villager** để Fusion thành **13 Profession Defender**.
- Quan sát đầy đủ **Tường đá Mason** (`stone_wall_intact` / `cracked` / `broken`), **Khối len Shepherd** (`wool_avalanche`), **Vùng dây leo Farmer** (`vinePatches`), **Mây thuốc Cleric** (`clouds`) và badge trạng thái mới ngay trên bàn cờ 5×10.
- Chỉnh live chỉ số Prototype (`HP`, `Damage`, `Attack Speed`, `Range`, `Armor`, khả năng & giá Block) trong modal **Balance** của `/playtest`.

### Trong phạm vi
- Expose dữ liệu Prototype đã kiểm chứng trong `@mfd/game-data` (`PROFESSION_PROTOTYPE_DATA`).
- Nâng cấp `PlaytestPresets`, `PlaytestController`, `PlaytestScene` (`@mfd/game`) và `/playtest` UI (`@mfd/web`).
- Unit test + Playwright E2E cho luồng `Villager + Job Site Block -> Profession`.

### Ngoài phạm vi
- Thay đổi roster MVP 22 Defenders của Campaign `/` (bảo vệ **Gate G-0**).
- Ghi chỉ số cân bằng chính thức vào `GAME_BALANCING.md` (chỉ làm sau khi Owner hoàn tất playtest).
- Triển khai điều kiện unlock Campaign cụ thể cho từng nghề (Gate G-4) vào `CampaignController` (để sau khi playtest/cân bằng xong).

## 2. Hiện trạng đầu vào (Phase 1–5 đã hoàn tất)

- `@mfd/game-data`: đã có `profession-defenders.json` (13 nghề Prototype), `job-site-blocks.json` (13 Block, `priceEmerald: null`), `profession-abilities.json` (13 Abilities), schema `schemas/profession.ts`, test `profession-data.test.ts` (`38/38` pass).
- `@mfd/game`: đã có `fuse-item`, Đợt A–E primitives (`Root`, `Seeded`, `Bleed`, `Hooked`, `Charted`, `Thorns`, Shield pool & Armor, `stone-wall`, `wool-avalanche`, `vine-patch`, `cloud`, `echo-of-knowledge`, `butcher-return`…) trong `BattleRuntime`, cùng `84` PNG đã đăng ký trong `asset-manifest.ts` (`JOB_SITE_BLOCK_SPRITE_ASSETS`, `DEFENDER_SPRITE_ASSETS`, `EFFECT_SPRITE_ASSETS`, `BASIC_ATTACK_VFX_BY_DEFENDER`).
- Khoảng trống hiện tại: `PlaytestController`, `PlaytestScene` và `/playtest` UI chưa nạp 13 Profession + 13 Job Site Block và chưa render các khối/vùng kỹ năng (`walls`, `vinePatches`, `clouds`, `wool_avalanche`).

## 3. Các bước triển khai chi tiết

### Bước 1 — Expose dữ liệu Prototype trong `@mfd/game-data`
- **Files:** `packages/game-data/src/mvp-dataset.ts`, `packages/game-data/src/index.ts`.
- Parse, validate (dùng `schemas/profession.ts`) và export riêng `PROFESSION_PROTOTYPE_DATA` gồm:
  - `professionDefenders` (13 nghề)
  - `jobSiteBlocks` (13 block)
  - `professionAbilities` (13 kỹ năng)
- Giữ `MVP_GAME_DATA` nguyên vẹn 22 Defenders / 16 Recipes / 22 Abilities để Campaign `/` và các bài test MVP không bị ảnh hưởng.

### Bước 2 — Mở rộng `PlaytestPresets` & `PlaytestController` (`@mfd/game`)
- **Files:** `packages/game/src/playtest/playtest-presets.ts`, `packages/game/src/playtest/playtest-controller.ts`.
- Nạp 13 Profession Defenders (đánh dấu `status: 'prototype'`, giữ đầy đủ cấu hình combat, passive và ability của Đợt A–E) cùng 13 `FusionItemRecipeDefinition` (`Villager + <blockId> -> <professionId>`) vào preset của Playtest.
- Thêm API trên `PlaytestController`:
  - `fuseJobSiteBlock(blockId: string, targetDefenderId: string): boolean` — gửi lệnh `fuse-item` lên `BattleRuntime` (hỗ trợ cả chế độ `Free` không trừ stock/Emerald lẫn chế độ kiểm tra giá Emerald).
  - `grantJobSiteBlocks(blockId?: string, count?: number): void` — cấp nhanh block để thử nghiệm trong sandbox.
- Mở rộng `PlaytestHudSnapshot` đọc trực tiếp từ `AbilityState`:
  - `walls` (tọa độ `lane`, `column`, `hp`, `maxHp`, `remainingTicks`)
  - `vinePatches` (`lane`, `column`, `remainingTicks`)
  - `clouds` (`lane`, `centerColumn`, `remainingTicks`)
  - `itemStock` (số lượng từng Job Site Block hiện có)
  - Các badge trạng thái mới: `ROOT`, `SEED`, `HOOK`, `BLEED xN`, `CHARTED`, `POISON`, `THORNS`, `SHIELD`, loại mũi tên Fletcher, dụng cụ Toolsmith.

### Bước 3 — Nâng cấp `PlaytestScene` trên bàn cờ 5×10 (`@mfd/game`)
- **File:** `packages/game/src/scenes/playtest-scene.ts`.
- Hỗ trợ tool & kéo-thả ngoài canvas với payload `{ kind: 'job-site-block'; blockId: string }`:
  - Hover lên ô có `Villager` → highlight viền vàng/xanh + nhãn `FUSE -> <Profession>`.
  - Hover lên ô trống hoặc Defender khác `Villager` → highlight đỏ báo không hợp lệ.
  - Thả lên `Villager` → gọi `controller.fuseJobSiteBlock(...)` kèm flash chuyển nghề.
- Render các khối và vùng kỹ năng từ snapshot:
  - **Tường đá Mason:** chọn sprite theo tỷ lệ HP: `stone_wall_intact` (`> 66%`), `stone_wall_cracked` (`33%–66%`), `stone_wall_broken` (`< 33%`) + thanh HP thu gọn.
  - **Khối len Shepherd (`wool_avalanche`):** render sprite `wool_avalanche.png` lăn dọc lane và xoay góc mượt theo vị trí.
  - **Vùng dây leo Farmer (`vinePatches`)** và **Mây thuốc 3×3 Cleric (`clouds`)** với overlay bán trong suốt dễ đọc, không che khuất Unit.

### Bước 4 — Nâng cấp giao diện `/playtest` (`@mfd/web`)
- **File:** `apps/web/components/game/playtest-host.tsx`.
- Trong modal **Spawn / T2** (và dải công cụ nhanh Playtest):
  - Thêm mục **13 Job Site Blocks** với icon `block_<id>.png` hỗ trợ click chọn hoặc kéo thả thẳng lên `Villager` trên bàn cờ.
  - Thêm mục **13 Profession Defenders (Prototype)** cho phép đặt nhanh khi bật `Rules: Free T1/T2` để test độc lập từng nghề.
- Trong modal **⚖ Balance**:
  - Bổ sung tab/nhóm chỉnh live chỉ số Prototype (`HP`, `Damage`, `Attack Speed`, `Range`, `Armor`) của 13 Profession và giá thử nghiệm `priceEmerald` của 13 Job Site Block (lưu trong `localStorage`, giữ tách biệt với preset Campaign mặc định).

### Bước 5 — Kiểm thử & Xác minh
- **Unit test (`packages/game/tests/playtest-controller.test.ts`):**
  - Kiểm tra `Villager + Job Site Block -> Profession` cho cả 13 cặp.
  - Kiểm tra từ chối sạch khi thả Job Site Block lên Defender khác không phải `Villager` (không mất block).
  - Kiểm tra snapshot phản ánh đúng `walls`, `vinePatches`, `clouds` khi kích hoạt kỹ năng của Mason, Farmer, Cleric.
- **Playwright E2E (`apps/web/tests/e2e/production-home.spec.cjs`):**
  - Xác nhận `/playtest` tải đủ PNG của Job Site Block & Profession (không lỗi 404/console) và thực hiện 1 luồng Fusion `Villager + Job Site Block`.
  - Xác nhận Campaign `/` giữ nguyên roster 22 Defenders.
- **Lệnh kiểm chứng cuối (PowerShell):**
  ```powershell
  pnpm --filter @mfd/game-data test; if ($LASTEXITCODE -eq 0) { pnpm --filter @mfd/game test }; if ($LASTEXITCODE -eq 0) { pnpm typecheck }; if ($LASTEXITCODE -eq 0) { pnpm build }; if ($LASTEXITCODE -eq 0) { pnpm --filter @mfd/web test:production }
  ```

## 4. Rủi ro cần theo dõi khi Owner playtest & cân bằng

Theo [VILLAGER_PROFESSION_DEFENDERS.md](../game-design/characters/VILLAGER_PROFESSION_DEFENDERS.md) §6 và [T-16 Plan](T-16-VILLAGER-PROFESSION-DEFENDERS-PLAN.md) §7:
- **Cleric + Armorer + Leatherworker** cộng dồn hồi phục + Armor + Shield cùng lúc.
- **Cartographer (`Charted`)** nhân sát thương trực tiếp cùng `vulnerable`.
- **Mason (`Stone Wall`)** dựng tường chắn cả cột 5 lane có thể làm nghẽn hoặc kéo dài quá mức ở Wave cuối.
- **Fisherman (`Deep Sea Catch`)** kéo 3 Enemy từ mọi lane về gần 1 điểm.

## 5. Quyết định đã được Owner chốt (2026-12-12)

1. **Giá Emerald thử nghiệm (`priceEmerald`) trong `/playtest`:** Đã chốt tạm **`50 EM`** mặc định cho toàn bộ 13 Job Site Block (có thể chỉnh live từng Block trong tab **Job Blocks (13)** của modal Balance; ở chế độ `Rules: Free T1/T2` luôn là `0 EM` / miễn phí). `job-site-blocks.json` tiếp tục giữ `null` (Prototype) cho đến khi Owner hoàn tất playtest.
2. **Phạm vi hiển thị:** Đã chốt **chỉ mở 13 Profession + 13 Job Site Block trong `/playtest`** trước; giữ nguyên Campaign `/` ở mức MVP (22 Defenders, 16 Recipes, 22 Abilities theo Gate G-0). Chỉ sau khi Owner cân bằng xong mới lập plan đưa vào Campaign `/` cùng điều kiện unlock (G-4).
