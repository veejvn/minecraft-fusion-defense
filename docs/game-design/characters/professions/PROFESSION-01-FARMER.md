# Farmer — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-01-FARMER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Farmer | Confirmed |
| Entity ID | `farmer` | Proposed |
| Recipe ID | `fusion_farmer` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Control | Confirmed |
| Job Site Block | Composter | Confirmed |
| Normal attack | Seed Shot | Confirmed |
| Passive | Rooted Ground | Confirmed |
| Special Ability | Harvest Growth (`harvest_growth`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Composter → Farmer (Fusion, 0 Energy, 0 Power Crystal). Cách người chơi nhận Job Site Block: **TBD** (thuộc thiết kế hệ thống Profession chung).

## 3. Ý tưởng thiết kế

Người nông dân gieo hạt lên kẻ địch; hạt tích dần rồi nảy mầm trói chân. Bản sắc khống chế *tích dần rồi bùng phát*, không dùng Slow để tách khỏi dòng băng (Snow Golem, Ice Golem, Frostbite Ranger).

## 4. Ngoại hình

- **Base:** Classic Farmer Villager — mũ rơm rộng vành, áo nâu, tạp dề vàng nhạt.
- **Đạo cụ:** Túi hạt giống đeo hông; tay phải ném hạt.
- **Bảng màu:** Nâu đất, vàng rơm, xanh lá mầm.
- **Hiệu ứng:** Hạt xanh nhỏ bay thẳng; Enemy có `Seeded` mọc chồi nhỏ trên đầu (1–4 chồi theo stack); khi nảy mầm, dây leo quấn quanh chân Enemy.
- **Animation đề xuất:** Idle (vuốt mũ), Attack (vung tay ném), Cast (cắm cuốc xuống đất, mặt đất mọc dây leo).
- **Silhouette:** Mũ rơm vành rộng là điểm nhận diện chính.

## 5. Vai trò chiến đấu và vị trí đặt

Khống chế tầm trung trong lane của mình. Đặt ở hàng giữa (cột 3–5) để kịp tích `Seeded` trước khi Enemy chạm tuyến đầu. Phối hợp tốt với Defender diện rộng: Enemy bị Root đứng yên thành mục tiêu cố định.

## 6. Đòn đánh thường — Seed Shot

- Ném hạt giống theo đường thẳng vào Enemy gần Farmer nhất trong lane (`CLOSEST_TO_DEFENDER`).
- Gây sát thương nhỏ và cộng **1 stack `Seeded`**. Không gây Slow.

## 7. Nội tại — Rooted Ground

- Khi `Seeded` trên một Enemy đạt **4 stack**, hạt nảy mầm: Enemy bị **`Root` 2 giây**, `Seeded` về 0.
- `Root`: không di chuyển nhưng **vẫn tấn công** nếu có mục tiêu trong tầm.
- `Seeded` tồn tại 6 giây, mỗi lần trúng làm mới thời lượng; nhiều Farmer cùng cộng vào **một bộ đếm chung** trên Enemy.
- Enemy lớn/Boss: Root giảm 50% thời lượng.

## 8. Kỹ năng đặc biệt — Harvest Growth

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: first-enemy-per-lane`.
- Mọc **một vùng dây leo 1 ô trên mỗi lane trong cả 5 lane**, ở ô ngay trước Enemy đầu tiên của lane (ngẫu nhiên lệch 0–1 ô về phía spawn).
- Lane không có Enemy: vùng mọc ở cột ngẫu nhiên 6–9.
- Vùng tồn tại 6 giây. Enemy bước vào bị **`Root` 1.5 giây** ngay; mỗi Enemy chỉ bị Root một lần bởi cùng một vùng.
- Vùng không cộng `Seeded`.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 300 | Mỏng hơn Defender tuyến đầu |
| Attack Damage | 18 | Sát thương phụ, giá trị nằm ở khống chế |
| Attack Speed | 1.0 /s | 4 phát → 1 Root mỗi ~4 giây |
| Attack Range | 5 ô | Tầm trung |
| Armor | 0 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Ngưỡng `Seeded` | 4 stack | |
| Thời lượng `Seeded` | 6s | Làm mới khi trúng |
| Root (nội tại) | 2s (Boss 1s) | |
| Vùng Harvest Growth | 1 ô × 5 lane, 6s, Root 1.5s | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Khống chế đều trên toàn chiến trường bằng kỹ năng; Root giữ Enemy đứng yên cho AoE.
- **Yếu:** Sát thương thấp; Root không ngăn Enemy đang đứng đánh Defender (vì Enemy vẫn tấn công được); một Farmer khó tích kịp trước Vindicator nhanh.

## 11. Tương tác hệ thống

- **Librarian:** kéo dài `Root` của Farmer đứng trong 3×3.
- **Fisherman / Shepherd:** Enemy bị gom hoặc cuốn về có thể dính vùng dây leo.
- **Cartographer:** `Charted` không ảnh hưởng `Seeded`/`Root` (chỉ tăng sát thương trực tiếp).
- **Fusion:** Farmer bị Fusion không xóa `Seeded`/`Root` đã gắn trên Enemy.

## 12. Câu hỏi mở và tài liệu liên quan

- Cách nhận Composter trong trận.
- `Root` có làm mới khi đang bị Root (cùng nguồn làm mới, khác nguồn lấy dài nhất?).
- Kích thước vùng 1 ô có đủ dễ trúng không khi chạy thử.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
