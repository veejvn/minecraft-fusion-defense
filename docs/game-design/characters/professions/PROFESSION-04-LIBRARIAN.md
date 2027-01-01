# Librarian — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-04-LIBRARIAN  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Librarian | Confirmed |
| Entity ID | `librarian` | Proposed |
| Recipe ID | `fusion_librarian` | Proposed |
| Nhóm | Hỗ trợ | Confirmed |
| Vai trò | Arcane Support | Confirmed |
| Job Site Block | Lectern | Confirmed |
| Normal attack | Enchanted Page | Confirmed |
| Passive | Enchanting Aura | Confirmed |
| Special Ability | Echo of Knowledge (`echo_of_knowledge`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Lectern → Librarian (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thủ thư ghi chép lại phép thuật của đồng đội rồi đọc lại. Librarian không tự mạnh — nó nhân đôi những gì đồng minh xung quanh làm được.

## 4. Ngoại hình

- **Base:** Classic Librarian Villager — mũ đọc sách đỏ, kính tròn, áo trắng viền đỏ.
- **Đạo cụ:** Sách enchant mở, phát sáng tím; vài trang giấy bay quanh khi dùng kỹ năng.
- **Bảng màu:** Đỏ sẫm, trắng giấy, tím enchant.
- **Hiệu ứng:** Trang sách tím bay vòng cung tới Enemy; Status được kéo dài hiện biểu tượng trang sách tím nhỏ trên Enemy; vùng 3×3 hiển thị mờ khi chọn Librarian.
- **Animation đề xuất:** Idle (lật trang), Attack (xé trang thổi đi), Skill (sách bay lên, chữ rune xoay quanh).
- **Silhouette:** Sách mở phát sáng trước ngực.

## 5. Vai trò chiến đấu và vị trí đặt

Khuếch đại đồng minh trong vùng 3×3. Đặt ở trung tâm cụm Defender có Status Effect mạnh (Farmer, Fletcher, Blaze…) hoặc có Special Ability đáng nhân đôi.

## 6. Đòn đánh thường — Enchanted Page

- Bắn trang sách **tự dẫn đường** vào Enemy gần Librarian nhất trong lane (`CLOSEST_TO_DEFENDER`).
- Sát thương nhỏ, không bao giờ trượt.

## 7. Nội tại — Enchanting Aura

- Status Effect mà **đồng minh đứng trong 3×3 quanh Librarian** gây lên Enemy có thời lượng **+50%**.
- Không kéo dài buff/Shield của đồng minh. Không áp cho Hooked (trạng thái của đòn câu).
- Nhiều Librarian phủ cùng một đồng minh: lấy mức mạnh nhất (không cộng dồn).

## 8. Kỹ năng đặc biệt — Echo of Knowledge

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: self`.
- Lặp lại **Special Ability gần nhất** mà **đồng minh đứng trong 3×3 quanh Librarian** đã kích hoạt, **ở mức `75%` sức mạnh** *(đã cân bằng Prototype; ban đầu là 100%)*, phát ra từ vị trí Librarian (lane, cột và Attack Damage gốc nhân `0.75`).
- "Trong 3×3" tính **tại thời điểm đồng minh dùng kỹ năng**; vẫn lặp được nếu Defender đó đã chết/Fusion sau đó.
- Bỏ qua Echo of Knowledge; không lặp kỹ năng kinh tế (Emerald Harvest, Grand Caravan) — Proposed, để bảo toàn kinh tế PGD-03.
- Kỹ năng lấy bản thân làm tâm (Pack Frenzy, Glacial Fortress, Infinity Volley…) áp lên **chính Librarian**.
- **Mặc định** khi chưa có kỹ năng hợp lệ: bắn **6 trang sách × 120% Attack Damage** vào Enemy trong lane của Librarian.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 270 | Bản cân bằng `/playtest` (khởi điểm 260) |
| Attack Damage | 24 | Bản cân bằng `/playtest` (khởi điểm 20) |
| Attack Speed | 0.85 /s | Bản cân bằng `/playtest` (khởi điểm 0.8 /s) |
| Attack Range | 7 ô | Trong lane, đạn tự dẫn |
| Armor | 0 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane, đạn tự dẫn |
| Kéo dài Status | +50% | Lấy mạnh nhất |
| Echo mặc định | 6 × 125% AD | Lặp skill đồng minh ở `75%` sức mạnh |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Nhân đôi kỹ năng mạnh nhất của cụm đồng minh; thưởng cho việc xếp đội hình khéo.
- **Yếu:** Gần như vô dụng khi đứng một mình; chiếm một ô trong cụm 3×3 vốn có giá trị cao; HP thấp.

## 11. Tương tác hệ thống

- **Fletcher:** lặp Infinity Volley sẽ buff chính Librarian (không có mũi tên) — người chơi nên tránh; cân nhắc khi chạy thử.
- **Cartographer:** lặp Charted Weakness làm mới `Charted` toàn bản đồ.
- **Mason:** lặp Stone Wall dựng tường tại cột phía trước Librarian; tường thuộc về Librarian (giới hạn 1 tường mỗi chủ).
- **Fusion:** Librarian bị Fusion không xóa Status đã được kéo dài.

## 12. Câu hỏi mở và tài liệu liên quan

- Có giới hạn Echo với kỹ năng toàn bản đồ (Solar Cataclysm, Absolute Zero) không.
- Kỹ năng tự-buff có nên đổi thành buff đồng minh 3×3 khi được Echo không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
