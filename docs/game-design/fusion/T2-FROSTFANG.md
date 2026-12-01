# Frostfang — Tier 2 Fusion Defender (Confirmed)

**Project:** Minecraft Fusion Defense  
**Document ID:** T2-FROSTFANG  
**Entity ID:** `frostfang`  
**Recipe ID:** `fusion_frostfang`  
**Tier:** 2 (MVP Confirmed)  
**Status:** **CONFIRMED — ĐÃ ĐƯỢC OWNER PHÊ DUYỆT (2026-11-23)**  
**Tên Defender:** Frostfang  
**Phạm vi:** Nội dung MVP chính thức (1 trong 15 Tier-2 Fusion Defenders đã xác nhận).

> **Quyết định Owner (2026-11-23):** Đã nâng cấp lên chính thức: *Frostfang có tầm kỹ năng `3` ô phía trước (`front-3-cells`), gây thêm sát thương mạnh nếu kẻ địch đang chịu hiệu ứng băng giá (`Slow` hoặc `Freeze`).* Tự động unlock khi cả **Snow Golem** và **Wolf** unlock.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Frostfang | **Confirmed** |
| Entity ID | `frostfang` | **Confirmed** |
| Recipe ID | `fusion_frostfang` | **Confirmed** |
| Tier | 2 | **Confirmed** |
| Nguyên liệu | Snow Golem (`snow_golem`) + Wolf (`wolf`) | **Confirmed** |
| Unlock rule | Tự động mở khi cả Snow Golem và Wolf unlock | **Confirmed** |
| Combat role | Fast Melee / Cryo Executioner — cận chiến tốc độ cao, kết liễu mục tiêu đang chịu hiệu ứng băng giá. | **Confirmed** |
| Normal attack | Frost Bite | **Confirmed** |
| Special Ability | Winter Pounce (`1` Power Crystal, `0s` cooldown, `front-3-cells`: đánh bùng nổ băng trong phạm vi `3` ô phía trước trên cùng Lane gây `250%` Attack Damage hệ Ice, tăng lên `400%` Attack Damage (`+60%` bonus) nếu Enemy đang chịu `Slow` hoặc `Freeze`, đồng thời gắn `Slow -50%` trong `4s`) | **Confirmed** |
| Ability ID | `winter_pounce` | **Confirmed** |

## 2. Công thức Fusion

**Công thức đề xuất:** Snow Golem (snow_golem) + Wolf (wolf) → **Frostfang**

- Công thức này thuộc nhóm 8 công thức Tier 2 được Owner xác nhận ngày 2026-11-23 (15 Recipes Confirmed).
- Thuộc danh sách 15 Fusion Recipes MVP đã xác nhận (xem `FUSION_RECIPES.md`).
- Chưa có quyết định về unlock condition, recipe enablement hoặc thời điểm đưa vào game.
- Thứ tự hai nguyên liệu không làm thay đổi ý tưởng output; quy tắc vận hành cuối cùng vẫn cần tuân theo Fusion system khi được phê duyệt.

## 3. Ý tưởng thiết kế và chủ đề kết hợp

Một con sói băng giá kết hợp tốc độ săn mồi của Wolf và năng lượng lạnh của Snow Golem.

**Design pillar:** Defender cần thể hiện được cả hai nguồn nguyên liệu trong cùng một bản sắc mới, thay vì chỉ là một Base Defender được tăng kích thước hoặc chỉ số.

## 4. Ngoại hình và đặc điểm nhận diện

Sói bốn chân với bộ lông trắng xanh, tinh thể băng ở vai và sống lưng, hơi lạnh quanh mõm; móng vuốt và răng có ánh xanh. Giữ thân hình linh hoạt, nhẹ hơn Ironfang Guardian.

**Yêu cầu đọc hình ảnh:**
- Nhận diện được ngay ở kích thước sprite gameplay.
- Có ít nhất một đặc điểm thị giác đại diện cho mỗi nguyên liệu.
- Silhouette không gây nhầm lẫn với các Fusion Defender đã có.
- Các chi tiết trang trí không được ngụ ý một gameplay mechanic chưa được phê duyệt.

## 5. Vai trò chiến đấu

**Vai trò đề xuất:** Fast Melee / Freeze Control — cận chiến tốc độ cao thiên về khống chế lạnh.

Đây là định hướng để tạo chỗ đứng riêng trong đội hình, không phải xác nhận về chỉ số hoặc hiệu quả chiến đấu. Cần so sánh với các Defender Tier 1 và Tier 2 hiện hành trước khi chốt vai trò cuối.

## 6. Đòn đánh thường

Frost Bite — cắn mục tiêu, có ý tưởng gây Slow hoặc Freeze. Loại status và điều kiện áp dụng chưa chốt.

Các thuộc tính chưa được quyết định:
- Damage value và damage type.
- Attack speed, attack range và projectile speed (nếu có).
- Targeting strategy và cách xử lý khi có nhiều mục tiêu.
- Có áp dụng status effect hoặc tương tác đặc biệt hay không.

**Trạng thái:** Proposed concept; toàn bộ thông số thực thi TBD.

## 7. Kỹ năng đặc biệt

Winter Pounce — bật vồ tới mục tiêu, tạo một đợt băng giá khi tiếp đất. Khoảng cách, vùng tác động và việc có thay đổi vị trí Grid hay không TBD.

**Ability ID đề xuất:** winter_pounce

Tên và ý tưởng trên chỉ là bản nháp. Đây chưa phải Ability Definition và đã được đưa vào danh mục 20 Special Abilities MVP đã xác nhận (`ABILITY_CATALOG.md` Confirmed v2.2).

Các trường cần Owner duyệt trước khi đặc tả:
- powerCrystalCost, cooldownSeconds.
- requiresTarget, targetScope.
- Loại Effect, damage/status/shield/buff nếu có.
- Phạm vi, duration, cadence, stacking/refresh và lifecycle.
- Điều kiện từ chối kích hoạt và hành vi khi Owner chết hoặc bị Fusion.

## 8. Điểm mạnh dự kiến

Ngoại hình dễ nhận diện; kết hợp tốc độ Wolf và chủ đề băng; tạo nhánh khống chế cận chiến khác với các Golem.

## 9. Điểm yếu và giới hạn cần giữ

Có nguy cơ trùng Flame Fang/Alpha Wolf về melee và trùng Ice Golem về Freeze; cần trade-off rõ giữa tốc độ, sát thương và khống chế.

Điểm yếu cần có ý nghĩa gameplay thực tế, không chỉ là mô tả trang trí. Không tự gán nhược điểm như chi phí cao, cooldown dài hoặc tốc độ chậm khi chưa có thông số được duyệt.

## 10. Tương tác với hệ thống gameplay

Không tự suy ra Defender có thể di chuyển khỏi ô Grid hoặc nhảy qua Lane. Pounce có thể chỉ là hoạt ảnh/đòn đánh; quyết định di chuyển thực tế TBD. Freeze phải xét quy tắc miễn nhiễm hiện hành nếu được Owner duyệt. Fusion Output theo quy tắc chung.

**Các nguyên tắc đã có của dự án vẫn được giữ nguyên:**
- Grid MVP là 5 Lane × 10 Columns.
- Mỗi Defender chiếm một Grid Cell; targeting được cấu hình theo từng Defender.
- Fusion miễn phí, không tiêu Energy hoặc Power Crystal.
- Fusion Output bắt đầu ở 100% Max HP của chính nó, không kế thừa status effect tích cực/tiêu cực từ hai nguyên liệu và có thể tấn công khi có target hợp lệ.
- Không có Tier ceiling cố định trong engine, nhưng mọi Recipe mới cần Owner phê duyệt trước khi trở thành nội dung game.

Các nguyên tắc trên không có nghĩa công thức Draft này đã được bật hoặc được thêm vào MVP.

## 11. Thông số TBD và quyết định cần Owner xác nhận

Frostfang dùng Slow hay Freeze; có bị giới hạn bởi freeze resistance/immunity; Winter Pounce có đổi cell; vai trò chính là DPS hay control; khác biệt với Flame Fang và Alpha Wolf.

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

**Câu hỏi thiết kế đang mở:** Frostfang dùng Slow hay Freeze; có bị giới hạn bởi freeze resistance/immunity; Winter Pounce có đổi cell; vai trò chính là DPS hay control; khác biệt với Flame Fang và Alpha Wolf.

**Tài liệu liên quan:** [Entity Catalog](../ENTITY_CATALOG.md) · [Fusion Recipes](../FUSION_RECIPES.md) · [Ability Catalog](../ABILITY_CATALOG.md)

---

**Kết thúc hồ sơ — Frostfang — DRAFT / NOT APPROVED**
