# Cartographer — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-12-CARTOGRAPHER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Cartographer | Confirmed |
| Entity ID | `cartographer` | Proposed |
| Recipe ID | `fusion_cartographer` | Proposed |
| Nhóm | Hỗ trợ | Confirmed |
| Vai trò | Scout / Spotter | Confirmed |
| Job Site Block | Cartography Table | Confirmed |
| Normal attack | Compass Needle | Confirmed |
| Passive | Explorer's Map | Confirmed |
| Special Ability | Charted Weakness (`charted_weakness`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Cartography Table → Cartographer (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Người vẽ bản đồ làm trinh sát: biết trước kẻ địch đến từ đâu và là ai, rồi chỉ điểm để "pháo" của đồng đội bắn chuẩn hơn.

## 4. Ngoại hình

- **Base:** Classic Cartographer Villager — kính một mắt, áo trắng viền nâu.
- **Đạo cụ:** Bản đồ cuộn trong tay, la bàn đeo cổ.
- **Bảng màu:** Trắng giấy, nâu da, vàng đồng (la bàn), đỏ dấu X.
- **Hiệu ứng:** Kim la bàn bay thẳng; Enemy `Charted` có dấu **X đỏ** trên đầu; cảnh báo spawn là cờ nhỏ + biểu tượng loại Enemy ở mép phải lane.
- **Animation đề xuất:** Idle (xem bản đồ), Attack (búng kim la bàn), Skill (trải bản đồ lớn, dấu X hiện khắp chiến trường).
- **Silhouette:** Bản đồ mở rộng trước người.

## 5. Vai trò chiến đấu và vị trí đặt

Trinh sát và khuếch đại sát thương trực tiếp toàn đội. Vị trí đặt không quan trọng với kỹ năng; đặt ở cột sau, an toàn.

## 6. Đòn đánh thường — Compass Needle

- Bắn kim la bàn tầm xa vào **Enemy xa căn cứ nhất trong lane** (Enemy vừa vào trận).
- Sát thương nhỏ.

## 7. Nội tại — Explorer's Map

- Báo trên UI **lane và loại Enemy** kế tiếp sẽ xuất hiện, sớm **5 giây**.
- Enemy xuất hiện ở lane đã được báo vào trận với **`Charted` 4 giây**.
- Nhiều Cartographer: không cộng dồn thời gian báo (một cảnh báo chung).

## 8. Kỹ năng đặc biệt — Charted Weakness

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: all-enemies`.
- Đánh dấu **`Charted` 8 giây** lên mọi Enemy đang có trên 5 lane (không đánh dấu Enemy xuất hiện sau đó).
- **`Charted`:** Enemy nhận **+25% sát thương từ đòn đánh trực tiếp** — đòn thường và kỹ năng dạng đánh (chém, bắn, ném, va chạm…). Không tăng sát thương theo thời gian (Burn, Bleed, Poison, mây, vùng).
- Enemy lớn/Boss: `Charted` chỉ +12%.
- Cộng dồn với `vulnerable` (Predator Mark) theo phép nhân, áp sau `vulnerable` trong Damage Pipeline — Proposed.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 240 | |
| Attack Damage | 22 | |
| Attack Speed | 0.9 /s | |
| Attack Range | 9 ô | |
| Armor | 0 | |
| Targeting | Xa căn cứ nhất trong lane | |
| Cảnh báo spawn | 5s, lane + loại Enemy | |
| `Charted` | +25% đòn trực tiếp (Boss +12%); nội tại 4s, kỹ năng 8s | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Khuếch đại toàn đội khi kết hợp với lượt xả kỹ năng; thông tin giúp người chơi chuẩn bị đúng lane.
- **Yếu:** Tự thân sát thương rất thấp; vô dụng nếu đội hình chủ yếu gây sát thương theo thời gian.

## 11. Tương tác hệ thống

- **Fletcher, Weaponsmith, Butcher, Mason:** hưởng lợi nhiều nhất (sát thương trực tiếp).
- **Shepherd, Blaze, Poison/Flame của Fletcher:** không được tăng phần sát thương theo thời gian.
- **Armorer:** Thorns không tính là đòn trực tiếp.
- **Librarian:** Echo Charted Weakness làm mới `Charted` toàn bản đồ.

## 12. Câu hỏi mở và tài liệu liên quan

- Phép nhân với `vulnerable` có tạo đột biến sát thương quá lớn khi đi cùng Bonefang Hunter không.
- Cảnh báo 5 giây có cần ẩn khi chưa có Cartographer trên sân (hiện: chỉ hiện khi có).

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
