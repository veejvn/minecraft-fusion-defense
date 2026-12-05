# Shepherd — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-11-SHEPHERD  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Shepherd | Confirmed |
| Entity ID | `shepherd` | Proposed |
| Recipe ID | `fusion_shepherd` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Lane Pushback / Bleed | Confirmed |
| Job Site Block | Loom | Confirmed |
| Normal attack | Shear Snip | Confirmed |
| Passive | Bleeding Cut | Confirmed |
| Special Ability | Wool Avalanche (`wool_avalanche`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Loom → Shepherd (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Người chăn cừu với chiếc kéo sắc: những vết cắt nhỏ làm kẻ địch chảy máu, càng chạy càng mất máu. Khi nguy cấp, cuộn len khổng lồ lăn dọc lane cuốn kẻ địch lùi lại — và chính lúc bị cuốn đi là lúc chúng chảy máu nhiều nhất.

## 4. Ngoại hình

- **Base:** Classic Shepherd Villager — áo nâu, mũ vải, ống tay trắng.
- **Đạo cụ:** Kéo xén lông lớn; vài sợi len trắng vướng trên vai.
- **Bảng màu:** Nâu, trắng len, đỏ (Bleed).
- **Hiệu ứng:** Hai vệt cắt chéo nhanh; Enemy có `Bleed` nhỏ giọt đỏ (giọt dày hơn khi di chuyển); kỹ năng: khối len trắng tròn lớn lăn dọc lane, Enemy dính len bị cuốn lùi.
- **Animation đề xuất:** Idle (bóp kéo), Attack (hai nhát cắt), Skill (đẩy cuộn len lăn đi).
- **Silhouette:** Kéo xén lông giơ ngang.

## 5. Vai trò chiến đấu và vị trí đặt

Gây sát thương theo thời gian và đẩy lùi cả lane để mua thời gian. Đặt tuyến đầu ở lane bị áp lực cao.

## 6. Đòn đánh thường — Shear Snip

- Cắt nhanh **hai nhát liên tiếp** vào Enemy gần Shepherd nhất trong lane (`CLOSEST_TO_DEFENDER`), tầm 1.2 ô.
- Mỗi nhát gây sát thương thấp và cộng `Bleed`.

## 7. Nội tại — Bleeding Cut

- Mỗi nhát cắt cộng **1 stack `Bleed`**, tối đa **10 stack**, tồn tại 5 giây (làm mới khi trúng).
- Mỗi stack gây **3 sát thương/giây**; **×2 khi Enemy đang di chuyển** (kể cả bị đẩy lùi, cuốn đi).
- Bleed không bị Armor giảm (sát thương theo thời gian).

## 8. Kỹ năng đặc biệt — Wool Avalanche

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: same-lane-enemies-ahead`.
- Khối len lăn từ ô Shepherd dọc lane về phía spawn (tốc độ 8 ô/giây, hết lane).
- Mỗi Enemy bị chạm bị **cuốn lùi 3 ô** về phía spawn (dừng ở cột 10 nếu chạm biên), chịu 50% Attack Damage.
- Enemy lớn/Boss (kháng đẩy lùi) không bị cuốn, thay vào đó nhận **300% Attack Damage**.
- Trong lúc bị cuốn, Enemy được tính là đang di chuyển (Bleed ×2).
- Enemy đang bị Fisherman móc bị cuốn đi và dây câu đứt.
- Gặp tường đá của Mason: khối len dừng ở tường; Enemy bị cuốn dồn sát tường.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 330 | |
| Attack Damage | 14 mỗi nhát (×2) | |
| Attack Speed | 0.9 /s | Mỗi lượt 2 nhát |
| Attack Range | 1.2 ô | |
| Armor | 2 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| `Bleed` | 3 dmg/s/stack, tối đa 10, 5s, ×2 khi di chuyển | |
| Wool Avalanche | Cuốn lùi 3 ô, 50% AD; Boss 300% AD | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Mua thời gian cho cả lane; Bleed tích lũy rất mạnh trước Enemy chạy nhanh (Vindicator).
- **Yếu:** Sát thương tức thì thấp; Enemy đứng yên đánh Defender chỉ mất máu chậm; đẩy lùi kéo dài thời gian Wave.

## 11. Tương tác hệ thống

- **Farmer:** Enemy bị cuốn lùi có thể đi lại qua vùng dây leo.
- **Butcher:** Bleed làm Enemy tụt xuống ngưỡng kết liễu.
- **Librarian:** kéo dài `Bleed`.
- **Cartographer:** Bleed là sát thương theo thời gian nên không được `Charted` tăng; cú cuốn 50% AD thì được tăng.

## 12. Câu hỏi mở và tài liệu liên quan

- Đẩy lùi 3 ô có làm Wave quá dài không khi có nhiều Shepherd.
- Định nghĩa chung "kháng đẩy lùi" cho Enemy/Boss tương lai.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
