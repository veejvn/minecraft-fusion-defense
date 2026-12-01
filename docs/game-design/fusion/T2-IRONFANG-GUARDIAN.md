# Ironfang Guardian — Tier 2 Fusion Defender (Confirmed)

**Project:** Minecraft Fusion Defense  
**Document ID:** T2-IRONFANG-GUARDIAN  
**Entity ID:** `ironfang_guardian`  
**Recipe ID:** `fusion_ironfang_guardian`  
**Tier:** 2 (MVP Confirmed)  
**Status:** **CONFIRMED — ĐÃ ĐƯỢC OWNER PHÊ DUYỆT (2026-11-23)**  
**Tên Defender:** Ironfang Guardian  
**Phạm vi:** Nội dung MVP chính thức (1 trong 15 Tier-2 Fusion Defenders đã xác nhận).

> **Quyết định Owner (2026-11-23):** Đã nâng cấp lên chính thức: *Ironfang Guardian có kỹ năng thả chó sói (`guardian_charge`) lao cắn xuyên suốt hết Lane bắt đầu từ vị trí của nó.* Tự động unlock khi **Wolf** unlock (`50` Enemy kills tích lũy trong các trận Victory).

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Ironfang Guardian | **Confirmed** |
| Entity ID | `ironfang_guardian` | **Confirmed** |
| Recipe ID | `fusion_ironfang_guardian` | **Confirmed** |
| Tier | 2 | **Confirmed** |
| Nguyên liệu | Iron Golem (`iron_golem`) + Wolf (`wolf`) | **Confirmed** |
| Unlock rule | Tự động mở khi Wolf unlock (Iron Golem mở từ đầu) | **Confirmed** |
| Combat role | Armored Melee / Disruption — đấu sĩ cận chiến có giáp, bền bỉ và có khả năng thả sói càn quét dọc Lane. | **Confirmed** |
| Normal attack | Ironfang Bite | **Confirmed** |
| Special Ability | Guardian Charge (`1` Power Crystal, `0s` cooldown, `same-lane` proactive: thả một con sói sắt lao chạy hết Lane bắt đầu từ vị trí của Ironfang Guardian, cắn xuyên mọi Enemy trên đường đi gây `350%` Attack Damage vật lý + `1.5s` Stun) | **Confirmed** |
| Ability ID | `guardian_charge` | **Confirmed** |

## 2. Công thức Fusion

**Công thức đề xuất:** Iron Golem (iron_golem) + Wolf (wolf) → **Ironfang Guardian**

- Công thức này thuộc nhóm 8 công thức Tier 2 được Owner xác nhận ngày 2026-11-23 (15 Recipes Confirmed).
- Thuộc danh sách 15 Fusion Recipes MVP đã xác nhận (xem `FUSION_RECIPES.md`).
- Chưa có quyết định về unlock condition, recipe enablement hoặc thời điểm đưa vào game.
- Thứ tự hai nguyên liệu không làm thay đổi ý tưởng output; quy tắc vận hành cuối cùng vẫn cần tuân theo Fusion system khi được phê duyệt.

## 3. Ý tưởng thiết kế và chủ đề kết hợp

Một thú hộ vệ dạng sói kết hợp sức mạnh cơ khí và giáp sắt của Iron Golem với bản năng săn đuổi của Wolf.

**Design pillar:** Defender cần thể hiện được cả hai nguồn nguyên liệu trong cùng một bản sắc mới, thay vì chỉ là một Base Defender được tăng kích thước hoặc chỉ số.

## 4. Ngoại hình và đặc điểm nhận diện

Thân hình bốn chân cơ bắp, các mảng giáp sắt ôm vai, ngực và sống lưng; hàm và móng vuốt nổi bật. Giữ tai, mõm và tư thế sói để không nhầm với Steel Guardian. Bảng màu xám thép, nâu/xám lông và điểm sáng kim loại.

**Yêu cầu đọc hình ảnh:**
- Nhận diện được ngay ở kích thước sprite gameplay.
- Có ít nhất một đặc điểm thị giác đại diện cho mỗi nguyên liệu.
- Silhouette không gây nhầm lẫn với các Fusion Defender đã có.
- Các chi tiết trang trí không được ngụ ý một gameplay mechanic chưa được phê duyệt.

## 5. Vai trò chiến đấu

**Vai trò đề xuất:** Armored Melee / Disruption — đấu sĩ cận chiến có giáp, thiên về áp sát và làm gián đoạn đội hình địch.

Đây là định hướng để tạo chỗ đứng riêng trong đội hình, không phải xác nhận về chỉ số hoặc hiệu quả chiến đấu. Cần so sánh với các Defender Tier 1 và Tier 2 hiện hành trước khi chốt vai trò cuối.

## 6. Đòn đánh thường

Ironfang Bite — cú cắn cận chiến mạnh, nhấn vào hàm răng kim loại. Hiệu ứng Stun/Knockback chưa được xác nhận.

Các thuộc tính chưa được quyết định:
- Damage value và damage type.
- Attack speed, attack range và projectile speed (nếu có).
- Targeting strategy và cách xử lý khi có nhiều mục tiêu.
- Có áp dụng status effect hoặc tương tác đặc biệt hay không.

**Trạng thái:** Proposed concept; toàn bộ thông số thực thi TBD.

## 7. Kỹ năng đặc biệt

Guardian Charge — lao nhanh về phía trước để va chạm mục tiêu. Đường lao, số mục tiêu bị ảnh hưởng, khả năng đẩy lùi và điều kiện chọn mục tiêu TBD.

**Ability ID đề xuất:** guardian_charge

Tên và ý tưởng trên chỉ là bản nháp. Đây chưa phải Ability Definition và đã được đưa vào danh mục 20 Special Abilities MVP đã xác nhận (`ABILITY_CATALOG.md` Confirmed v2.2).

Các trường cần Owner duyệt trước khi đặc tả:
- powerCrystalCost, cooldownSeconds.
- requiresTarget, targetScope.
- Loại Effect, damage/status/shield/buff nếu có.
- Phạm vi, duration, cadence, stacking/refresh và lifecycle.
- Điều kiện từ chối kích hoạt và hành vi khi Owner chết hoặc bị Fusion.

## 8. Điểm mạnh dự kiến

Kết hợp trực quan giữa sức mạnh phòng thủ và tốc độ săn mồi; có thể lấp khoảng trống giữa Wolf cơ động và Defender chống chịu.

## 9. Điểm yếu và giới hạn cần giữ

Cần tránh trở thành bản nâng cấp thuần chỉ số của Wolf hoặc trùng chức năng khống chế của Steel Guardian.

Điểm yếu cần có ý nghĩa gameplay thực tế, không chỉ là mô tả trang trí. Không tự gán nhược điểm như chi phí cao, cooldown dài hoặc tốc độ chậm khi chưa có thông số được duyệt.

## 10. Tương tác với hệ thống gameplay

Dự kiến là melee Defender; tầm đánh, lane targeting và khả năng di chuyển khỏi ô Grid chưa được quyết định. Không tự mặc định Defender có thể rời ô hoặc lao qua nhiều ô chỉ vì Ability tên Charge. Fusion Output tuân thủ quy tắc HP/status/readiness chung.

**Các nguyên tắc đã có của dự án vẫn được giữ nguyên:**
- Grid MVP là 5 Lane × 10 Columns.
- Mỗi Defender chiếm một Grid Cell; targeting được cấu hình theo từng Defender.
- Fusion miễn phí, không tiêu Energy hoặc Power Crystal.
- Fusion Output bắt đầu ở 100% Max HP của chính nó, không kế thừa status effect tích cực/tiêu cực từ hai nguyên liệu và có thể tấn công khi có target hợp lệ.
- Không có Tier ceiling cố định trong engine, nhưng mọi Recipe mới cần Owner phê duyệt trước khi trở thành nội dung game.

Các nguyên tắc trên không có nghĩa công thức Draft này đã được bật hoặc được thêm vào MVP.

## 11. Thông số TBD và quyết định cần Owner xác nhận

Ironfang Guardian là Tank hay Bruiser; giáp có giảm sát thương không; Guardian Charge có di chuyển vị trí thật hay chỉ là hoạt ảnh/đòn đánh; Bite có gây khống chế không; khác biệt chính so với Flame Fang và Alpha Wolf.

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

**Câu hỏi thiết kế đang mở:** Ironfang Guardian là Tank hay Bruiser; giáp có giảm sát thương không; Guardian Charge có di chuyển vị trí thật hay chỉ là hoạt ảnh/đòn đánh; Bite có gây khống chế không; khác biệt chính so với Flame Fang và Alpha Wolf.

**Tài liệu liên quan:** [Entity Catalog](../ENTITY_CATALOG.md) · [Fusion Recipes](../FUSION_RECIPES.md) · [Ability Catalog](../ABILITY_CATALOG.md)

---

**Kết thúc hồ sơ — Ironfang Guardian — DRAFT / NOT APPROVED**
