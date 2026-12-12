# Mason — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-13-MASON  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Mason | Confirmed |
| Entity ID | `mason` | Proposed |
| Recipe ID | `fusion_mason` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Builder / Column Specialist | Confirmed |
| Job Site Block | Stonecutter | Confirmed |
| Normal attack | Stone Brick Toss | Confirmed |
| Passive | Shatter | Confirmed |
| Special Ability | Stone Wall (`stone_wall`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Stonecutter → Mason (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ xây đá làm việc theo chiều dọc: gạch vỡ văng sang lane bên cạnh, và khi cần thì dựng nguyên một bức tường chắn ngang chiến trường.

## 4. Ngoại hình

- **Base:** Classic Mason Villager — tạp dề đá xám, găng tay.
- **Đạo cụ:** Viên gạch đá trên tay, bay xây nhỏ giắt thắt lưng.
- **Bảng màu:** Xám đá, nâu, trắng bụi.
- **Hiệu ứng:** Gạch bay **vòng cung cao, xoay tròn và rơi bụi** (phân biệt với cầu lửa vòng cung của Blaze); khi trúng vỡ thành 2 mảnh văng lên/xuống; tường đá Stone Brick xám có vết nứt tăng dần theo HP mất, sụp thành bụi khi hết thời hạn.
- **Animation đề xuất:** Idle (gõ gạch), Attack (ném vòng cung), Skill (đập bay xây xuống đất, tường mọc lên cả cột).
- **Silhouette:** Viên gạch giơ cao trên vai.

## 5. Vai trò chiến đấu và vị trí đặt

Sát thương theo chiều dọc và chặn đường toàn chiến trường. Đặt sau tuyến đầu (gạch bay qua đầu đồng minh và qua tường); vị trí cột của Mason quyết định nơi tường mọc.

## 6. Đòn đánh thường — Stone Brick Toss

- Ném gạch **vòng cung** tầm trung (5 ô) vào Enemy gần Mason nhất trong lane; bay qua đầu đồng minh và qua tường đá.

## 7. Nội tại — Shatter

- Gạch trúng Enemy vỡ thành mảnh, gây **50% Attack Damage** lên Enemy **cùng cột** (lệch tối đa 0.5 ô) ở **hai lane kề**.

## 8. Kỹ năng đặc biệt — Stone Wall

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: column-ahead`.
- Dựng tường đá **chắn cả cột qua 5 lane** tại **cột gần nhất phía trước Mason** mà ô trên lane của Mason còn trống.
- Mỗi ô tường là một khối riêng: **400 HP, 0 Armor**; ô vỡ không làm sập các ô khác.
- Ô trong cột đang có Defender hoặc Enemy đứng: bỏ qua, không dựng tường ở ô đó.
- Tường tồn tại **15 giây** rồi tự sụp.
- Tường chiếm ô: không thể triệu hồi hay làm đích Fusion vào ô tường.
- **Quyết định (Owner):** Tường chặn **mọi** Enemy, kể cả `IGNORE_DEFENDER`. Enemy không `STOP_AND_ATTACK` đứng chờ trước tường tới khi tường sập và không phá tường.
- Enemy `STOP_AND_ATTACK` dừng phá tường; Pillager coi tường là mục tiêu hợp lệ.
- Mỗi Mason tối đa **1 bức tường**; dùng lại khi tường còn đứng sẽ **hồi đầy HP các ô còn lại và làm mới 15 giây**.
- Tường **không chặn** đòn bắn của Defender.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 380 | |
| Attack Damage | 30 | |
| Attack Speed | 0.8 /s | |
| Attack Range | 5 ô (vòng cung) | |
| Armor | 4 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Shatter | 50% AD, hai lane kề cùng cột | |
| Stone Wall | 5 ô × 400 HP, 15s | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Mua thời gian cho cả 5 lane một lúc; Shatter đánh được Enemy dàn hàng ngang.
- **Yếu:** Tường chiếm ô và có thể chặn chỗ triệu hồi của chính người chơi; sát thương đơn lẻ vừa phải.

## 11. Tương tác hệ thống

- **Shepherd:** khối len dừng ở tường; Enemy bị cuốn dồn sát tường.
- **Butcher:** dao lớn bay xuyên tường, không gây sát thương tường.
- **Fisherman:** Enemy bị kéo không được đặt vào ô tường.
- **Cleric, Armorer, Leatherworker:** không hồi/cộng Armor/cấp Shield cho tường.
- **Fletcher (Firework):** không gây sát thương tường.
- **Librarian:** Echo Stone Wall dựng tường thuộc về Librarian.

## 12. Câu hỏi mở và tài liệu liên quan

- ~~Kỹ thuật: cần thực thể vật cản (obstacle) trong grid/simulation.~~ Đã giải quyết ở Đợt E: tường lưu trong trạng thái ability, không vào occupancy; chặn di chuyển Enemy, triệu hồi, di chuyển Defender và đích đặt của Deep Sea Catch.
- Tường cả cột 5 lane có quá mạnh ở Wave 5 không; cân nhắc HP theo Wave.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
