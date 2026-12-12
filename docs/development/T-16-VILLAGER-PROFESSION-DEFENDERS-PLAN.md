# T-16 — Villager Profession Defenders: Implementation Plan

**Project:** Minecraft Fusion Defense  
**Status:** **PHASES 1–5 IMPLEMENTED & VERIFIED LOCALLY (2026-12-12)** — Phase 0 (G-0..G-5), Phase 1 (Data/Schema), Phase 2 (Item Fusion), Phase 3 (Core Primitives), Phase 4 (Đợt A–E) và Phase 5 (30 sprites đã tích hợp vào `apps/web/public/assets/` & `asset-manifest.ts`) đều đã hoàn tất và pass kiểm thử cục bộ (`38/38` game-data, `283/283` game, `typecheck` 3/3, `build` 1/1). Chuyển tiếp sang **Phase 6** (nối UI/HUD Playtest & Scene render + cân bằng).  
**Tham chiếu thiết kế:** [Villager Profession Defenders](../game-design/characters/VILLAGER_PROFESSION_DEFENDERS.md) và 13 hồ sơ trong [professions/](../game-design/characters/professions/)  
**Authority:** [Documentation Policy](../DOCUMENTATION_POLICY.md). Các giá trị `Proposed — Prototype` chỉ dùng để chạy thử; không được ghi thành giá trị cuối cùng trước khi Owner cân bằng qua playtest.

## 1. Mục tiêu

Đưa 13 Profession Defender vào runtime theo đúng thiết kế đã được Owner xác nhận về cơ chế (2026-12-02), để có thể chạy thử, playtest và cân bằng.

Trong phạm vi:
- Dữ liệu 13 Profession Defender trong `packages/game-data` (entity, ability, recipe), đánh dấu trạng thái Prototype.
- Cơ chế Fusion Villager + Job Site Block (sau khi Owner chốt cách nhận Job Site Block).
- Các nguyên tố cơ chế mới mà thiết kế yêu cầu (xem §4).
- Sprite và ngoại hình theo visual brief trong từng hồ sơ.
- Test tự động và playtest sandbox.

Ngoài phạm vi:
- Master Trader và kinh tế Emerald (đã xong ở T-14).
- Cân bằng chính thức; ghi vào `GAME_BALANCING.md` chỉ sau khi Owner duyệt.
- Thay đổi MVP roster (xem Gate G-0).

## 2. Cổng phê duyệt (Owner decisions)

Không bắt đầu Phase 1 trở đi khi các cổng dưới đây chưa được Owner trả lời.

| ID | Câu hỏi | Vì sao cần | Trạng thái |
|---|---|---|---|
| G-0 | Profession Defender là nội dung sau MVP, hay mở rộng MVP roster? | `MVP_SCOPE.md` và tài liệu thiết kế ghi đây là nội dung tương lai. Nếu đưa vào MVP, phải cập nhật scope và acceptance. | **Đóng — Sau MVP** (Owner, 2026-12-05). MVP roster không đổi. |
| G-1 | Người chơi nhận Job Site Block bằng cách nào trong trận? | Mục TBD §6.4 trong tài liệu thiết kế. Ảnh hưởng trực tiếp đến cách tạo item. | **Đóng — Mua bằng Emerald** (Owner, 2026-12-05). Cần định nghĩa giá và vị trí shop ở Phase 1. |
| G-2 | Job Site Block là item riêng hay một loại Defender-card? | Fusion hiện tại (`fusion-session.ts`) chỉ nhận hai Defender definition, chưa có khái niệm item làm input. | **Đóng — Item riêng** (Owner, 2026-12-05). Fusion Defender-Defender giữ nguyên. |
| G-3 | Có đưa 13 bộ chỉ số Prototype (§4 của tài liệu thiết kế) vào runtime ngay không? | Cần để playtest; phải ghi rõ đây không phải Confirmed. | **Đóng — Có, chạy thử** (Owner, 2026-12-05). Ghi trạng thái Prototype trong game-data. |
| G-4 | Mức unlock của từng Profession (có khóa theo tiến độ campaign hay luôn mở trong sandbox)? | Tài liệu thiết kế chưa ghi. Ảnh hưởng đến Save/Progression (T-11). | **Đóng — Khóa theo campaign** (Owner, 2026-12-05). Cần thiết kế điều kiện unlock và tích hợp T-11; điều kiện cụ thể còn mở. |
| G-5 | Danh sách hiệu ứng của Enchanted Arrow (Fletcher) và cách xử lý khi đồng hạng khoảng cách | Mục Proposed/TBD trong hồ sơ PROFESSION-03. | **Đóng một phần** (Owner, 2026-12-05): hiệu ứng ban đầu là Poison, Slowness, Harming. Đồng hạng khoảng cách: Enemy có `position` nhỏ hơn được chọn; thứ tự tie-break thứ cấp chưa chốt. |

## 3. Hiện trạng kỹ thuật (đã kiểm tra)

- **Fusion:** `FusionRecipeDefinition` có `inputDefenderIds: [string, string]` và `outputDefenderId` (`packages/game/src/fusion/fusion-session.ts`). Job Site Block không phải Defender nên cần thay đổi mô hình input (G-2). Fusion hiện là miễn phí và không giới hạn khoảng cách, phù hợp với thiết kế.
- **Ability:** `AbilityDefinition` gồm `effects` và `targetScope` (`packages/game/src/abilities/ability-session.ts`). Các archetype hiện có (12 archetype từ T-10) chưa bao gồm trạng thái `Seeded`, `Root`, `Bleed`, `Charted`, `Hooked`, `Thorns`, Shield, Armor, cũng như vật cản và thực thể mới.
- **Data:** `packages/game-data` có các thư mục `entities/`, `abilities/`, `recipes/`, `levels/`, cùng schema validation và test.
- **Sprite:** `apps/web/public/assets/sprites/defenders/villager.png` đã có. Cần thêm 13 bộ ngoại hình theo `SPRITE_GUIDELINES.md`.

## 4. Nguyên tố cơ chế mới cần thêm

Mỗi nguyên tố được làm một lần và dùng chung cho nhiều Profession:

| Nhóm | Nguyên tố | Dùng bởi |
|---|---|---|
| Trạng thái | `Seeded`, `Root` (cộng dồn), `Bleed`, `Hooked`, `Charted`, `Thorns`, `Marked` | Farmer, Shepherd, Fisherman, Cartographer, Armorer, Butcher |
| Phòng thủ | Armor (giảm mỗi đòn), Shield (HP tạm, có tổng lượng), HP hồi phục | Armorer, Leatherworker, Cleric |
| Thực thể | Vật cản đá (Mason), Slime (Oozing), Wool block lăn (Shepherd), Woolly Decoy, vùng khói | Mason, Shepherd, Butcher |
| Kỹ năng | Lặp lại Special Ability của đồng minh 3×3 (Librarian), dụng cụ đổi theo chu kỳ (Toolsmith) | Librarian, Toolsmith |
| Đạn | Mũi tên có hiệu ứng ngẫu nhiên, dao bay và quay về, cung tròn cột | Fletcher, Butcher, Mason |

Đây là danh sách để thiết kế kiến trúc. Chỉ tạo nguyên tố nào Profession đã được duyệt cần đến.

## 5. Các giai đoạn

**Phase 0 — Quyết định (Hoàn tất, 2026-12-05).** Owner trả lời G-0 đến G-5. Đã cập nhật tài liệu thiết kế.

**Phase 1 — Data và schema (Hoàn tất).** Đã thêm 13 Profession Defenders (`profession-defenders.json`), 13 Job Site Blocks (`job-site-blocks.json`), 13 Abilities (`profession-abilities.json`), schema Zod (`schemas/profession.ts`) và test (`profession-data.test.ts`, `8/8` pass) ở trạng thái Prototype trong `packages/game-data`.

**Phase 2 — Fusion với Job Site Block (Hoàn tất).** Đã mở rộng `fusion-session.ts` / `fusion-engine.ts` / `fusion-state.ts` hỗ trợ `fuse-item` (`Villager + Job Site Block`), giữ nguyên hành vi Fusion Defender–Defender và Master Trader (`battle-profession-fusion.test.ts`, `11/11` pass).

**Phase 3 — Nguyên tố cơ chế (Hoàn tất).** Đã triển khai và viết unit test đầy đủ cho `Root`/`Seeded`, `Bleed`, `Hooked`/displacement, `Charted`, `Thorns`, Shield pool & Armor, Enchanted Arrow, Đạn vòng cung/quay về, Tường đá (`stone-wall`), `Wool Avalanche`, `Lingering Brew`, `Echo of Knowledge`.

**Phase 4 — Triển khai Profession theo đợt (Hoàn tất Đợt A–E).**
- Đợt A: Farmer, Fisherman, Fletcher (pass `battle-harvest-growth`, `battle-root-seeded`, `battle-fishing-hook`, `battle-deep-sea-catch`, `battle-fletcher`).
- Đợt B: Cleric, Armorer, Leatherworker (pass `battle-profession-b`).
- Đợt C: Weaponsmith, Toolsmith, Butcher (pass `battle-profession-c`).
- Đợt D: Librarian, Cartographer (pass `battle-profession-d`).
- Đợt E: Shepherd, Mason (pass `battle-profession-e`, tường đá lưu trong trạng thái ability để không phá occupancy).

**Phase 5 — Ngoại hình (Hoàn tất & Đã tích hợp, 2026-12-12).** Đã hoàn thành và Owner duyệt đủ **13 Profession sprite + 13 Job Site Block + 4 khối kỹ năng (`stone_wall_*`, `wool_avalanche`)**, tích hợp vào `apps/web/public/assets/`, `asset-manifest.ts` (`84` PNGs) và `basic-attack-vfx.ts` (`35` Defenders). Kế hoạch chi tiết: [T-16-SPRITE-GENERATION-PLAN.md](T-16-SPRITE-GENERATION-PLAN.md) & [T-16-BLOCK-ASSET-GENERATION-PLAN.md](T-16-BLOCK-ASSET-GENERATION-PLAN.md).

**Phase 6 — Playtest và cân bằng (Hoàn tất tích hợp & kiểm thử, 2026-12-12; chờ Owner cân bằng chỉ số).** Đã mở hoàn chỉnh **13 Profession Defenders + 13 Job Site Blocks (`50 EM` mặc định chỉnh live)** trong **`/playtest`** và `PlaytestScene` (render Stone Wall, Vine Patches, Lingering Brew Cloud, Wool Avalanche, kéo thả & click Block lên Villager) theo [T-16-PHASE-6-PLAYTEST-AND-BALANCING-PLAN.md](T-16-PHASE-6-PLAYTEST-AND-BALANCING-PLAN.md), đồng thời giữ nguyên Campaign `/` ở mức MVP 22 Defenders (Gate G-0). Sau khi Owner cân bằng xong sẽ ghi chỉ số duyệt vào `GAME_BALANCING.md` và lập plan mở khóa cho Campaign (`G-4`).

**Phase 7 — Báo cáo nghiệm thu.** Viết `docs/reports/T-16-FINAL-ACCEPTANCE.md` theo mẫu T-13.

## 6. Kiểm thử

- `pnpm --filter @mfd/game-data test` — schema và validation của dữ liệu mới.
- `pnpm --filter @mfd/game test` — unit test cho Fusion, nguyên tố cơ chế, từng Profession.
- `pnpm typecheck` — cả hai workspace.
- `pnpm --filter @mfd/web test:e2e` — ít nhất một luồng Fusion Villager + Job Site Block và một Profession chạy trong battle.
- Không tuyên bố pass lint vì chưa có cấu hình lint.

## 7. Rủi ro

- Cleric, Armorer và Leatherworker cộng dồn cùng nhau có thể quá mạnh (đã nêu trong tài liệu thiết kế).
- `Charted` nhân với `vulnerable` có thể làm sát thương vượt ngưỡng.
- Tường đá cả cột của Mason có thể chặn toàn bộ lane.
- Deep Sea Catch kéo 3 Enemy có thể làm sai lệch nhịp wave.
- Thêm 13 Profession làm tăng số lượng test và độ phức tạp của Save/Resume (T-11).

## 8. Không làm trong T-16

- Không tự đặt giá trị Confirmed cho chỉ số, cooldown hoặc chi phí.
- Không thay đổi MVP roster nếu G-0 chưa được Owner xác nhận.
- Không commit hoặc push khi chưa có yêu cầu rõ ràng.
- Không thêm Profession thứ 14; Master Trader là Fusion cố định.
