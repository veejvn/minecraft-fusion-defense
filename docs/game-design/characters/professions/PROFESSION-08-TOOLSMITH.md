# Toolsmith — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-08-TOOLSMITH  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Toolsmith | Confirmed |
| Entity ID | `toolsmith` | Proposed |
| Recipe ID | `fusion_toolsmith` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Melee Utility / Tool Support | Confirmed |
| Job Site Block | Smithing Table | Confirmed |
| Normal attack | Hammer Strike | Confirmed |
| Passive | Tool Belt | Confirmed |
| Special Ability | Smithing Share (`smithing_share`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Smithing Table → Toolsmith (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ làm dụng cụ thay dụng cụ theo nhịp, và có thể "phát dụng cụ" cho cả đội trong một khoảng ngắn. Người chơi canh thời điểm dùng kỹ năng theo dụng cụ đang cầm.

## 4. Ngoại hình

- **Base:** Classic Toolsmith Villager — tạp dề đen, găng tay.
- **Đạo cụ:** Búa cầm tay; thắt lưng có cuốc, rìu, xẻng — dụng cụ đang dùng sáng lên trên thắt lưng.
- **Bảng màu:** Đen, nâu gỗ, xám sắt; màu nhấn theo dụng cụ (Pickaxe xanh lam, Axe cam, Shovel vàng nâu).
- **UI:** Biểu tượng dụng cụ hiện tại + vòng đếm thời gian còn lại phía trên Toolsmith.
- **Hiệu ứng:** Đồng minh dưới Smithing Share có biểu tượng dụng cụ nhỏ trên đầu, đổi theo chu kỳ.
- **Animation đề xuất:** Idle (xoay búa), Attack (đập búa), Swap (rút dụng cụ mới khỏi thắt lưng), Skill (tung dụng cụ cho đồng đội).
- **Silhouette:** Thắt lưng dụng cụ nổi bật.

## 5. Vai trò chiến đấu và vị trí đặt

Cận chiến tiện ích và hỗ trợ theo vùng. Đặt tuyến đầu giữa cụm Defender đánh nhanh để Smithing Share có nhiều đòn được "trang bị".

## 6. Đòn đánh thường — Hammer Strike

- Đập búa cận chiến vào Enemy gần Toolsmith nhất trong lane (`CLOSEST_TO_DEFENDER`).
- Hiệu ứng cú búa theo dụng cụ đang cầm (xem §7).

## 7. Nội tại — Tool Belt

- Chu kỳ **theo thời gian**: mỗi dụng cụ **5 giây**, thứ tự Pickaxe → Axe → Shovel → lặp lại (chu kỳ 15 giây). Chu kỳ chạy liên tục kể cả khi không có Enemy.

| Dụng cụ | Hiệu ứng cú đánh |
|---|---|
| Pickaxe | Sát thương ×3 vào Shield của Enemy |
| Axe | +50% sát thương lên Enemy còn ≥ 60% Max HP |
| Shovel | Khựng 0.4 giây (Boss 0.2 giây) |

## 8. Kỹ năng đặc biệt — Smithing Share

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: ally-3x3`.
- Trong **8 giây**, đòn đánh thường của mọi đồng minh trong 3×3 quanh Toolsmith mang hiệu ứng của **dụng cụ Toolsmith đang cầm tại thời điểm đòn trúng** (đổi theo chu kỳ).
- Đòn diện rộng/xuyên của đồng minh áp hiệu ứng lên mọi mục tiêu trúng.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 420 | Tuyến đầu |
| Attack Damage | 32 | |
| Attack Speed | 1.0 /s | |
| Attack Range | 1.2 ô | |
| Armor | 5 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Chu kỳ dụng cụ | 5s mỗi loại | |
| Smithing Share | 8s, đồng minh 3×3 | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Biến cụm Defender đánh nhanh thành nguồn khựng/sát thương thêm; linh hoạt theo thời điểm.
- **Yếu:** Pickaxe chưa có giá trị khi chưa có Enemy mang Shield; đòi hỏi người chơi canh chu kỳ.

## 11. Tương tác hệ thống

- **Weaponsmith, Wolf, Alpha Wolf:** đánh nhanh/diện rộng nên hưởng lợi nhiều nhất từ Smithing Share.
- **Alpha Wolf (Alpha Howl):** không trùng — Smithing Share không tăng sát thương/tốc đánh trực tiếp.
- **Librarian:** Echo Smithing Share chia dụng cụ cho đồng minh 3×3 quanh Librarian theo chu kỳ của Toolsmith gốc.

## 12. Câu hỏi mở và tài liệu liên quan

- Khựng của Shovel có tính là Stun (chặn kỹ năng) hay chỉ ngắt di chuyển.
- Có cần thêm Enemy mang Shield để Pickaxe có ý nghĩa trong MVP.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
