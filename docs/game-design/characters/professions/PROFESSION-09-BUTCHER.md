# Butcher — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-09-BUTCHER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Butcher | Confirmed |
| Entity ID | `butcher` | Proposed |
| Recipe ID | `fusion_butcher` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Executioner | Confirmed |
| Job Site Block | Smoker | Confirmed |
| Normal attack | Cleaver Toss | Confirmed |
| Passive | Prime Cut | Confirmed |
| Special Ability | Butcher's Return (`butchers_return`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Smoker → Butcher (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Đồ tể dọn dẹp chiến trường: dao luôn tìm kẻ địch sắp chết, kết liễu rồi nảy sang con kế tiếp.

## 4. Ngoại hình

- **Base:** Classic Butcher Villager — tạp dề trắng (vài vết bẩn), băng đô đỏ.
- **Đạo cụ:** Dao chặt thịt lớn; vài con dao nhỏ giắt tạp dề.
- **Bảng màu:** Trắng tạp dề, đỏ băng đô, xám thép.
- **Hiệu ứng:** Dao bay xoáy; khi kết liễu có nhát "chặt" đỏ và dao nảy có vệt đỏ; Enemy dưới ngưỡng kết liễu có biểu tượng dao nhỏ trên đầu. Kỹ năng: dao lớn xoay tít bay hết lane rồi quay về.
- **Animation đề xuất:** Idle (lau dao), Attack (ném dao), Skill (xoay người ném dao lớn, đưa tay bắt dao quay về).
- **Silhouette:** Dao chặt thịt bản rộng.

## 5. Vai trò chiến đấu và vị trí đặt

Kết liễu tầm trung. Đặt sau tuyến đầu; mạnh khi đứng cùng Defender gây sát thương diện rộng làm nhiều Enemy cùng tụt máu.

## 6. Đòn đánh thường — Cleaver Toss

- Ném dao tầm trung, **ưu tiên Enemy đang dưới ngưỡng kết liễu** trong tầm (nhiều Enemy: chọn HP thấp nhất).
- Không có Enemy dưới ngưỡng: chọn Enemy gần Butcher nhất.

## 7. Nội tại — Prime Cut

- Dao trúng **Enemy thường dưới 20% Max HP** → kết liễu ngay.
- Enemy lớn/Boss không bị kết liễu; dưới 20% Max HP nhận **+50% sát thương** từ dao.
- Mỗi lần kết liễu, dao **nảy** sang Enemy gần nhất trong bán kính 2 ô (mọi lane) và áp Prime Cut lần nữa; tối đa **3 lần nảy** mỗi lần ném. Dao nảy gây 100% Attack Damage.

## 8. Kỹ năng đặc biệt — Butcher's Return

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: same-lane-all`.
- Ném dao lớn bay thẳng **hết chiều dài lane** (tốc độ 10 ô/giây) rồi **quay về**.
- Trúng mọi Enemy trên đường, **cả lượt đi và lượt về** (mỗi Enemy tối đa 2 lần), mỗi lần **200% Attack Damage** và áp Prime Cut.
- Dao lớn **không nảy** khi kết liễu.
- Dao bay xuyên qua tường đá của Mason, không gây sát thương lên tường.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 300 | |
| Attack Damage | 35 | |
| Attack Speed | 0.9 /s | |
| Attack Range | 4 ô | |
| Armor | 0 | |
| Targeting | Ưu tiên dưới ngưỡng → gần nhất | Trong lane |
| Ngưỡng kết liễu | 20% Max HP | Boss: +50% dmg |
| Dao nảy | Tối đa 3 lần, bán kính 2 ô | |
| Butcher's Return | 200% AD mỗi lần trúng, 2 lượt | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Dọn sạch Enemy yếu máu nhanh; chuỗi nảy liên hoàn trong giao tranh đông.
- **Yếu:** Kém khi Enemy còn đầy máu; phụ thuộc đồng minh làm Enemy tụt máu trước; không kết liễu Boss.

## 11. Tương tác hệ thống

- **Fisherman, Shepherd:** gom/đẩy Enemy về một chỗ giúp dao nảy liên hoàn.
- **Cartographer:** dao là đòn đánh trực tiếp nên được `Charted` tăng.
- **Kinh tế:** không thay đổi phần thưởng Crystal/Emerald khi kết liễu (PGD-03).

## 12. Câu hỏi mở và tài liệu liên quan

- Dao nảy sang lane khác có gây khó đọc trên màn hình không.
- Ngưỡng 20% có khiến Butcher quá mạnh ở Wave 5 (nhiều Enemy cùng tụt máu) không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [PGD-03](../../../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md)
