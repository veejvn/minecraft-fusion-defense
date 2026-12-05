# Armorer — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-06-ARMORER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Armorer | Confirmed |
| Entity ID | `armorer` | Proposed |
| Recipe ID | `fusion_armorer` | Proposed |
| Nhóm | Hỗ trợ | Confirmed |
| Vai trò | Mitigation / Retaliation | Confirmed |
| Job Site Block | Blast Furnace | Confirmed |
| Normal attack | Hot Ingot | Confirmed |
| Passive | Forged Plating | Confirmed |
| Special Ability | Blast Forge (`blast_forge`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Blast Furnace → Armorer (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ rèn giáp gia cố đồng đội bằng tấm giáp (phòng thủ bị động), và khi cần thì nung đỏ giáp để mọi đòn đánh vào đồng minh dội ngược lại kẻ địch (phản công chủ động).

## 4. Ngoại hình

- **Base:** Classic Armorer Villager — mặt nạ hàn đen che mặt, tạp dề da sẫm.
- **Đạo cụ:** Kẹp sắt dài cầm thỏi sắt nung đỏ.
- **Bảng màu:** Đen than, xám sắt, cam đỏ kim loại nóng.
- **Hiệu ứng:** Thỏi sắt bay để lại vệt cam; đồng minh có Forged Plating viền xám bạc mảnh; khi Blast Forge, viền chuyển đỏ cam và có gai kim loại lóe lên mỗi lần phản sát thương.
- **Animation đề xuất:** Idle (quạt lò), Attack (ném thỏi sắt), Skill (đập búa xuống đe, sóng nhiệt lan 3×3).
- **Silhouette:** Mặt nạ hàn vuông, kẹp dài.

## 5. Vai trò chiến đấu và vị trí đặt

Giảm sát thương mỗi đòn cho cụm đồng minh 3×3 và phản sát thương khi kích kỹ năng. Đặt ngay sau hoặc cạnh tuyến đầu để 3×3 phủ được tank.

## 6. Đòn đánh thường — Hot Ingot

- Ném thỏi kim loại nung đỏ tầm trung vào Enemy gần Armorer nhất trong lane.
- Chỉ gây sát thương (không Burn).

## 7. Nội tại — Forged Plating

- Đồng minh trong 3×3 quanh Armorer (kể cả Armorer) được **+6 Armor**.
- Nhiều Armorer phủ cùng đồng minh: lấy mức mạnh nhất.

## 8. Kỹ năng đặc biệt — Blast Forge

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: ally-3x3`.
- Trong **8 giây**, đồng minh trong 3×3:
  - Armor từ Forged Plating được **khuếch đại ×2** (+6 → +12). Khuếch đại áp lên mức Forged Plating đang hiệu lực trên đồng minh.
  - Nhận **`Thorns` 30%**: mỗi đòn Enemy đánh vào đồng minh, kẻ tấn công nhận lại 30% **sát thương gốc** (trước Armor). Áp cho mọi đòn, kể cả Pillager tầm xa; vẫn kích hoạt khi đòn bị Shield hấp thụ.
- Sát thương Thorns **bỏ qua Armor** của Enemy.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 400 | Đứng gần tuyến đầu |
| Attack Damage | 25 | |
| Attack Speed | 0.8 /s | |
| Attack Range | 4 ô | |
| Armor | 6 | Cộng thêm từ chính Forged Plating |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Forged Plating | +6 Armor, 3×3 | |
| Blast Forge | 8s, Armor ×2, Thorns 30% | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Rất hiệu quả trước nhiều đòn nhỏ, nhanh (Vindicator, Zombie); Thorns biến tuyến đầu thành nguồn sát thương.
- **Yếu:** Armor phẳng kém tác dụng trước đòn rất lớn; không hồi máu; giá trị phụ thuộc số đồng minh trong 3×3.

## 11. Tương tác hệ thống

- **Cleric, Leatherworker:** bổ trợ ba lớp phòng thủ (Armor → Shield → HP).
- **Mason:** Forged Plating không áp cho tường đá.
- **Cartographer:** Thorns không được tính là đòn đánh trực tiếp (không được `Charted` tăng) — Proposed.

## 12. Câu hỏi mở và tài liệu liên quan

- Công thức Armor trong Damage Pipeline (giảm phẳng hay theo %) quyết định giá trị thực của +6 Armor.
- Thorns có cần trần sát thương mỗi đòn không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
