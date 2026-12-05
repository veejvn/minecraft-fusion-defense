# Cleric — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-05-CLERIC  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Cleric | Confirmed |
| Entity ID | `cleric` | Proposed |
| Recipe ID | `fusion_cleric` | Proposed |
| Nhóm | Hỗ trợ | Confirmed |
| Vai trò | Healer | Confirmed |
| Job Site Block | Brewing Stand | Confirmed |
| Normal attack | Splash Harming | Confirmed |
| Passive | Regeneration Aura | Confirmed |
| Special Ability | Lingering Brew (`lingering_brew`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Brewing Stand → Cleric (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thầy tu pha chế thuốc đứng sau tuyến đầu: chăm người bị thương nặng nhất và ném thuốc vào điểm nóng giao tranh.

## 4. Ngoại hình

- **Base:** Classic Cleric Villager — áo choàng tím, viền vàng.
- **Đạo cụ:** Bình thuốc đỏ cầm tay, dây đeo vài bình nhỏ ở thắt lưng.
- **Bảng màu:** Tím, vàng, đỏ thuốc.
- **Hiệu ứng:** Bình Harming vỡ thành vệt tím sẫm; tia hồi máu (hạt đỏ-hồng) nối Cleric với đồng minh đang được hồi; mây Lingering Brew màu hồng phủ 3×3.
- **Animation đề xuất:** Idle (lắc bình), Attack (ném bình), Skill (giơ bình lớn rồi ném vòng cung).
- **Silhouette:** Áo choàng dài, bình thuốc giơ cao.

## 5. Vai trò chiến đấu và vị trí đặt

Hồi phục HP. Đặt **ngay sau Defender phòng thủ** trong cùng lane: tank ở ô thứ 1 phía trước Cleric, mây kỹ năng tâm ở ô thứ 2.

## 6. Đòn đánh thường — Splash Harming

- Ném bình vào Enemy gần Cleric nhất trong lane, nổ vùng bán kính 0.5 ô.
- Sát thương nhỏ lên **mọi loại Enemy** trong vùng nổ.

## 7. Nội tại — Regeneration Aura

- Mỗi giây hồi **12 HP** cho **đồng minh thấp máu nhất** (theo % Max HP) trong 3×3 quanh Cleric; chọn lại mục tiêu mỗi giây.
- Không hồi vượt Max HP; đồng minh đầy máu không được chọn.
- Nhiều Cleric chọn cùng một đồng minh: lượng hồi **cộng dồn đầy đủ**.
- Không hồi cho tường đá của Mason.

## 8. Kỹ năng đặc biệt — Lingering Brew

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: area-3x3-two-cells-ahead`.
- Ném bình vào **ô thứ 2 phía trước Cleric** (về phía spawn, cùng lane); mây **3×3** quanh ô đó tồn tại **6 giây**.
- Mỗi giây: đồng minh trong mây hồi **25 HP**; Enemy trong mây nhận **50% Attack Damage**.
- Ô đích ngoài lưới: dời về cột 10.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 280 | |
| Attack Damage | 15 | |
| Attack Speed | 0.7 /s | |
| Attack Range | 4 ô | |
| Armor | 0 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Hồi nội tại | 12 HP/s, 1 mục tiêu | |
| Lingering Brew | 6s, +25 HP/s đồng minh, 50% AD/s Enemy | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Giữ tuyến đầu sống lâu; mây kỹ năng vừa hồi vừa gây sát thương đúng chỗ giao tranh.
- **Yếu:** Không giảm sát thương tức thì (thua burst lớn); hồi một mục tiêu nên khó cứu nhiều đồng minh cùng lúc; phụ thuộc vị trí đứng sau tank.

## 11. Tương tác hệ thống

- **Armorer, Leatherworker:** ba lớp phòng thủ khác bước (Armor → Shield → HP); cộng dồn Cleric có thể tạo tuyến đầu rất bền — cần theo dõi khi chạy thử.
- **Librarian:** không kéo dài mây (mây là vùng, không phải Status trên Enemy).
- **Cartographer:** sát thương của mây là theo thời gian nên không được `Charted` tăng.

## 12. Câu hỏi mở và tài liệu liên quan

- Có cần trần hồi máu khi nhiều Cleric cộng dồn.
- Hồi theo % Max HP thay vì số cố định có công bằng hơn cho Defender HP lớn không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
