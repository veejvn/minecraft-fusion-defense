# T-16 — Villager Profession Defenders: Implementation Plan

**Project:** Minecraft Fusion Defense  
**Status:** APPROVED PLAN (Owner, 2026-12-05) — Phase 0 hoàn tất: G-0 đến G-5 đã được Owner trả lời (xem §2). Phase 1 có thể bắt đầu khi Owner cho phép triển khai code/data.  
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

**Phase 0 — Quyết định.** Owner trả lời G-0 đến G-5. Cập nhật tài liệu thiết kế nếu có thay đổi. Không sửa code.

**Phase 1 — Data và schema.** Thêm 13 entity, recipe và ability ở trạng thái Prototype trong `packages/game-data`. Mỗi entry có trường trạng thái để phân biệt Prototype và Confirmed. Test schema và validation.

**Phase 2 — Fusion với Job Site Block.** Mở rộng mô hình input theo G-2. Giữ nguyên hành vi Fusion hiện tại cho Defender-Defender. Test cả hai đường; đảm bảo Master Trader (Villager + Villager) không bị ảnh hưởng.

**Phase 3 — Nguyên tố cơ chế.** Thêm từng nhóm nguyên tố ở §4 kèm unit test cho lifecycle, stacking và trường hợp lỗi (như yêu cầu trong `AGENTS.md`).

**Phase 4 — Triển khai Profession theo đợt.** Mỗi đợt là một commit có test riêng:
- Đợt A: Farmer, Fisherman, Fletcher (thiết kế đã Confirmed đầy đủ cơ chế).
- Đợt B: Cleric, Armorer, Leatherworker (kiểm tra ba bước Damage Pipeline không chồng lấn).
- Đợt C: Weaponsmith, Toolsmith, Butcher.
- Đợt D: Librarian, Cartographer.
- Đợt E: Shepherd, Mason (cần thực thể vật cản và đẩy lùi).

**Phase 5 — Ngoại hình.** Sprite theo visual brief của từng hồ sơ. Lưu ảnh ứng viên để Owner duyệt trước khi coi là đạt (theo `AGENTS.md`).

**Phase 6 — Playtest và cân bằng.** Chạy sandbox với chỉ số Prototype. Owner cân bằng; giá trị đã duyệt được ghi vào `GAME_BALANCING.md`. Theo dõi các rủi ro đã nêu trong tài liệu thiết kế §6.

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
