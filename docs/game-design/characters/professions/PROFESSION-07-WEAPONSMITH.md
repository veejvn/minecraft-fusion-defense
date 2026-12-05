# Weaponsmith — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-07-WEAPONSMITH  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Weaponsmith | Confirmed |
| Entity ID | `weaponsmith` | Proposed |
| Recipe ID | `fusion_weaponsmith` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Melee Hunter | Confirmed |
| Job Site Block | Grindstone | Confirmed |
| Normal attack | Honed Cleave | Confirmed |
| Passive | Bloodthirst | Confirmed |
| Special Ability | Hunt & Return (`hunt_and_return`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Grindstone → Weaponsmith (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ rèn vũ khí kiêm thợ săn cận chiến: càng hạ nhiều kẻ địch càng chém nhanh, và có thể lao đi săn con mồi lớn nhất rồi trở về vị trí.

## 4. Ngoại hình

- **Base:** Classic Weaponsmith Villager — miếng che một mắt, tạp dề da đen.
- **Đạo cụ:** Rìu sắt sáng bóng, cán quấn da.
- **Bảng màu:** Đen, nâu da, bạc thép, điểm nhấn đỏ (khi có Bloodthirst).
- **Hiệu ứng:** Nhát chém tạo vệt cung bạc phủ vùng tầm đánh; mỗi stack Bloodthirst làm mắt và lưỡi rìu ánh đỏ đậm hơn; Hunt & Return để lại vệt mờ đường lao.
- **Animation đề xuất:** Idle (mài rìu), Attack (chém ngang), Skill (lao vụt — nhát bổ từ trên xuống — lao về).
- **Silhouette:** Rìu lớn vác vai, miếng che mắt.

## 5. Vai trò chiến đấu và vị trí đặt

Sát thương cận chiến diện rộng trong tầm. Đặt tuyến đầu ở lane có Enemy dồn cục; mạnh dần trong giao tranh kéo dài.

## 6. Đòn đánh thường — Honed Cleave

- Chém cận chiến nặng, trúng **mọi Enemy trong tầm đánh** (1.5 ô, cùng lane).

## 7. Nội tại — Bloodthirst

- Mỗi Enemy bị Weaponsmith hạ (đòn thường hoặc kỹ năng) cho **1 stack: +15% tốc độ đánh**.
- Tối đa **5 stack** (+75%); thời lượng **5 giây**, mỗi lần hạ làm mới toàn bộ.

## 8. Kỹ năng đặc biệt — Hunt & Return

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: highest-hp-same-lane`.
- Lao tới Enemy có **HP hiện tại cao nhất** trong lane (đồng hạng: gần căn cứ hơn), mất 0.3 giây.
- Tung nhát chém lớn **400% Attack Damage** lên mục tiêu và mọi Enemy trong bán kính 1 ô cùng lane.
- Lao về ô cũ (0.3 giây). Trong lúc lao, Weaponsmith không bị nhắm.
- Lane không có Enemy: chém lớn tại chỗ (vẫn tốn Crystal, theo quy ước `requiresTarget: false`).
- Ô cũ bị chiếm trong lúc lao: không xảy ra (ô vẫn thuộc Weaponsmith). Bị hạ giữa chừng: hủy kỹ năng.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 450 | Tuyến đầu |
| Attack Damage | 40 | |
| Attack Speed | 0.8 /s | Tối đa 1.4 /s với 5 stack |
| Attack Range | 1.5 ô | Trúng mọi Enemy trong tầm |
| Armor | 4 | |
| Targeting | Mọi Enemy trong tầm | |
| Bloodthirst | +15% AS/stack, tối đa 5, 5s | |
| Hunt & Return | 400% AD, bán kính 1 ô | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Xử lý Enemy dồn cục; kỹ năng săn được Enemy trâu nhất ở xa trong lane.
- **Yếu:** Chỉ một lane; chậm khởi động khi chưa có stack; HP vừa phải cho một Defender đứng đầu.

## 11. Tương tác hệ thống

- **Toolsmith (Smithing Share):** mỗi nhát Honed Cleave trúng nhiều Enemy đều mang hiệu ứng dụng cụ.
- **Fisherman:** Enemy bị gom về giúp Weaponsmith tích stack nhanh.
- **Cleric:** hồi máu giúp Weaponsmith trụ tuyến đầu.
- **Phân biệt:** khác Frostfang/Ironfang Guardian (luôn quay về ô cũ) và Bonefang Hunter (không đánh dấu).

## 12. Câu hỏi mở và tài liệu liên quan

- Hạ Enemy bằng Thorns/hiệu ứng của đồng minh có tính cho Bloodthirst không (hiện: không).
- Boss có bị nhát chém lớn khống chế không (hiện: không có khống chế).

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
