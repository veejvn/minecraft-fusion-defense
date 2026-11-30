# Magma Colossus — Tier 2 Fusion Defender (Confirmed)

**Project:** Minecraft Fusion Defense  
**Document ID:** T2-MAGMA-COLOSSUS  
**Entity ID:** `magma_colossus`  
**Recipe ID:** `fusion_magma_colossus`  
**Tier:** 2 (MVP Confirmed)  
**Status:** **CONFIRMED — ĐÃ ĐƯỢC OWNER PHÊ DUYỆT (2026-11-23)**  
**Tên Defender:** Magma Colossus  
**Phạm vi:** Nội dung MVP chính thức (1 trong 15 Tier-2 Fusion Defenders đã xác nhận).

> **Quyết định Owner (2026-11-23):** Đã nâng cấp lên chính thức theo cơ chế Eruption đã chốt. Tự động unlock khi **Blaze** unlock (`5` Grassland Victories tích lũy).

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Magma Colossus | **Confirmed** |
| Entity ID | `magma_colossus` | **Confirmed** |
| Recipe ID | `fusion_magma_colossus` | **Confirmed** |
| Tier | 2 | **Confirmed** |
| Nguyên liệu | Iron Golem (`iron_golem`) + Blaze (`blaze`) | **Confirmed** |
| Unlock rule | Tự động mở khi Blaze unlock (Iron Golem mở từ đầu) | **Confirmed** |
| Combat role | Heavy Melee / Fire Area Damage — đấu sĩ hạng nặng gây áp lực cận chiến với chủ đề nhiệt/dung nham. | **Confirmed** |
| Normal attack | Molten Slam | **Confirmed** |
| Special Ability | Eruption (`1` Power Crystal, `0s` cooldown, `same-lane-enemies`: gây ngay `3.5×` Attack Damage hệ Fire xuyên giáp + Burn `30%` AD/s trong `5s` dọc cùng Lane, đồng thời tự tạo Shield `30%` Max HP) | **Confirmed** |
| Ability ID | `eruption` | **Confirmed** |

## 2. Công thức Fusion

**Công thức đề xuất:** Iron Golem (iron_golem) + Blaze (blaze) → **Magma Colossus**

- Công thức này thuộc nhóm 8 công thức Tier 2 được Owner xác nhận ngày 2026-11-23 (15 Recipes Confirmed).
- Thuộc danh sách 15 Fusion Recipes MVP đã xác nhận (xem `FUSION_RECIPES.md`).
- Chưa có quyết định về unlock condition, recipe enablement hoặc thời điểm đưa vào game.
- Thứ tự hai nguyên liệu không làm thay đổi ý tưởng output; quy tắc vận hành cuối cùng vẫn cần tuân theo Fusion system khi được phê duyệt.

## 3. Ý tưởng thiết kế và chủ đề kết hợp

Một khối chiến binh khổng lồ bọc giáp sắt, bên trong phát sáng như lõi dung nham của Blaze.

**Design pillar:** Defender cần thể hiện được cả hai nguồn nguyên liệu trong cùng một bản sắc mới, thay vì chỉ là một Base Defender được tăng kích thước hoặc chỉ số.

## 4. Ngoại hình và đặc điểm nhận diện

Thân hình Golem nặng nề, các khe nứt dung nham phát sáng chạy dọc giáp; lõi ngực và khớp tay có ánh cam/đỏ. Giữ dáng đứng vững, nắm đấm lớn để nhấn mạnh sức nặng; tránh biến thành Blaze bay lơ lửng.

**Yêu cầu đọc hình ảnh:**
- Nhận diện được ngay ở kích thước sprite gameplay.
- Có ít nhất một đặc điểm thị giác đại diện cho mỗi nguyên liệu.
- Silhouette không gây nhầm lẫn với các Fusion Defender đã có.
- Các chi tiết trang trí không được ngụ ý một gameplay mechanic chưa được phê duyệt.

## 5. Vai trò chiến đấu

**Vai trò đề xuất:** Heavy Melee / Fire Area Damage — đấu sĩ hạng nặng gây áp lực cận chiến với chủ đề nhiệt/dung nham.

Đây là định hướng để tạo chỗ đứng riêng trong đội hình, không phải xác nhận về chỉ số hoặc hiệu quả chiến đấu. Cần so sánh với các Defender Tier 1 và Tier 2 hiện hành trước khi chốt vai trò cuối.

## 6. Đòn đánh thường

Molten Slam — nện tay xuống khu vực trước mặt, tạo cảm giác dung nham bắn tóe. Hình dạng vùng đánh và sát thương diện rộng chưa chốt.

Các thuộc tính chưa được quyết định:
- Damage value và damage type.
- Attack speed, attack range và projectile speed (nếu có).
- Targeting strategy và cách xử lý khi có nhiều mục tiêu.
- Có áp dụng status effect hoặc tương tác đặc biệt hay không.

**Trạng thái:** Proposed concept; toàn bộ thông số thực thi TBD.

## 7. Kỹ năng đặc biệt

Eruption — giải phóng năng lượng lõi tạo một đợt phun trào lửa/dung nham. Lane, vùng ảnh hưởng, Burn, thời lượng và số lần sát thương TBD.

**Ability ID đề xuất:** eruption

Tên và ý tưởng trên chỉ là bản nháp. Đây chưa phải Ability Definition và đã được đưa vào danh mục 20 Special Abilities MVP đã xác nhận (`ABILITY_CATALOG.md` Confirmed v2.2).

Các trường cần Owner duyệt trước khi đặc tả:
- powerCrystalCost, cooldownSeconds.
- requiresTarget, targetScope.
- Loại Effect, damage/status/shield/buff nếu có.
- Phạm vi, duration, cadence, stacking/refresh và lifecycle.
- Điều kiện từ chối kích hoạt và hành vi khi Owner chết hoặc bị Fusion.

## 8. Điểm mạnh dự kiến

Silhouette mạnh, dễ đọc vai trò hạng nặng; kết hợp rõ Iron Golem và Blaze; có tiềm năng tạo nhánh Fire thiên về cận chiến thay vì xạ kích.

## 9. Điểm yếu và giới hạn cần giữ

Có thể chồng lấn với Inferno Archer/Flame Fang về Burn hoặc với Steel Guardian về vai trò cận chiến nặng; cần xác định dấu ấn riêng.

Điểm yếu cần có ý nghĩa gameplay thực tế, không chỉ là mô tả trang trí. Không tự gán nhược điểm như chi phí cao, cooldown dài hoặc tốc độ chậm khi chưa có thông số được duyệt.

## 10. Tương tác với hệ thống gameplay

Không giả định miễn nhiễm Fire, Armor, Burn hoặc sát thương xuyên giáp chỉ dựa trên chủ đề dung nham. Normal attack và Ability phải khai báo rõ targetScope, damage type và status nếu sau này được duyệt. Fusion Output theo quy tắc chung.

**Các nguyên tắc đã có của dự án vẫn được giữ nguyên:**
- Grid MVP là 5 Lane × 10 Columns.
- Mỗi Defender chiếm một Grid Cell; targeting được cấu hình theo từng Defender.
- Fusion miễn phí, không tiêu Energy hoặc Power Crystal.
- Fusion Output bắt đầu ở 100% Max HP của chính nó, không kế thừa status effect tích cực/tiêu cực từ hai nguyên liệu và có thể tấn công khi có target hợp lệ.
- Không có Tier ceiling cố định trong engine, nhưng mọi Recipe mới cần Owner phê duyệt trước khi trở thành nội dung game.

Các nguyên tắc trên không có nghĩa công thức Draft này đã được bật hoặc được thêm vào MVP.

## 11. Thông số TBD và quyết định cần Owner xác nhận

Magma Colossus ưu tiên burst hay sustained damage; Molten Slam là một ô hay vùng; Eruption tác động cùng Lane hay nhiều Lane; có Burn không; có chống chịu nguyên tố không.

| Hạng mục | Trạng thái |
|---|---|
| Max HP | TBD |
| Attack Damage | TBD |
| Attack Speed | TBD |
| Attack Range | TBD |
| Targeting strategy | TBD |
| Summon Energy cost (nếu có cách mở/sử dụng trong tương lai) | TBD |
| Normal attack effect | Proposed |
| Special Ability effect | Proposed |
| Power Crystal cost / cooldown | TBD |
| Unlock condition | TBD |
| Sprite dimensions / animation frames / VFX | TBD |
| Có thuộc MVP hay không | Chưa được phê duyệt |

Không được suy ra hoặc điền giá trị từ Defender khác. Khi có xung đột với quyết định hiện hành, dừng và hỏi Owner.

## 12. Tiêu chí hoàn thiện hồ sơ và tài liệu liên quan

- [ ] Owner phê duyệt công thức Fusion và trạng thái roster.
- [ ] Owner phê duyệt vai trò và trade-off gameplay.
- [ ] Ngoại hình có silhouette/visual brief đủ rõ để tạo concept art.
- [ ] Normal attack có targeting, damage type và quy tắc hit được xác định.
- [ ] Special Ability có Effect Definition tương thích Ability system.
- [ ] Tất cả thông số cần thiết được quyết định hoặc tiếp tục ghi TBD một cách có chủ đích.
- [ ] Đánh giá trùng lặp vai trò với các Defender đã duyệt.
- [ ] Chỉ sau khi có phê duyệt riêng mới đồng bộ vào catalog, recipe data, ability data, progression, tests hoặc MVP scope.

**Câu hỏi thiết kế đang mở:** Magma Colossus ưu tiên burst hay sustained damage; Molten Slam là một ô hay vùng; Eruption tác động cùng Lane hay nhiều Lane; có Burn không; có chống chịu nguyên tố không.

**Tài liệu liên quan:** [Entity Catalog](../ENTITY_CATALOG.md) · [Fusion Recipes](../FUSION_RECIPES.md) · [Ability Catalog](../ABILITY_CATALOG.md)

---

**Kết thúc hồ sơ — Magma Colossus — DRAFT / NOT APPROVED**
