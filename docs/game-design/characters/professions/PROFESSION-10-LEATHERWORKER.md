# Leatherworker — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-10-LEATHERWORKER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Leatherworker | Confirmed |
| Entity ID | `leatherworker` | Proposed |
| Recipe ID | `fusion_leatherworker` | Proposed |
| Nhóm | Hỗ trợ | Confirmed |
| Vai trò | Shield Support | Confirmed |
| Job Site Block | Cauldron | Confirmed |
| Normal attack | Leather Lash | Confirmed |
| Passive | Padded Layer | Confirmed |
| Special Ability | Cauldron Dip (`cauldron_dip`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Cauldron → Leatherworker (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ thuộc da lót đệm cho đồng đội đang hứng đòn. Lớp đệm mỏng dần theo thời gian; nhúng vạc (kỹ năng) làm mới toàn bộ và giữ đệm không mòn.

## 4. Ngoại hình

- **Base:** Classic Leatherworker Villager — tạp dề da nâu, găng tay da.
- **Đạo cụ:** Roi da cuộn; tấm da thuộc vắt vai.
- **Bảng màu:** Nâu da, be, xanh nước (vạc).
- **Hiệu ứng:** Shield hiển thị như lớp da nâu viền quanh đồng minh, mờ dần khi mất dần; Cauldron Dip: nước bắn tung 3×3, lớp da chuyển xanh đậm trong thời gian kỹ năng.
- **Animation đề xuất:** Idle (căng tấm da), Attack (quất roi), Skill (múc nước từ vạc tạt ra xung quanh).
- **Silhouette:** Tấm da thuộc lớn trên vai.

## 5. Vai trò chiến đấu và vị trí đặt

Cấp Shield hấp thụ sát thương cho đồng minh 3×3. Đặt cạnh/sau tuyến đầu đang bị đánh.

## 6. Đòn đánh thường — Leather Lash

- Quất roi da tầm ngắn (2 ô) vào Enemy gần Leatherworker nhất trong lane.

## 7. Nội tại — Padded Layer

- Mỗi **3 giây** cấp **40 Shield** cho một đồng minh trong 3×3: **ưu tiên đồng minh đang bị tấn công** (trúng đòn trong 2 giây gần nhất); nếu không có thì chọn đồng minh có ít Shield nhất. Đồng hạng: thấp % HP hơn.
- Shield từ Padded Layer cộng dồn tới tối đa **120** trên mỗi đồng minh.
- **Mất dần:** sau 3 giây không bị đánh, Shield này giảm **5/giây**.

## 8. Kỹ năng đặc biệt — Cauldron Dip

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: ally-3x3`.
- Đồng minh trong 3×3 nhận **Shield lớn = 30% Max HP** của chính họ, tồn tại 8 giây (không mất dần, hết 8 giây thì biến mất).
- **Fresh Leather:** nạp Shield Padded Layer của mọi đồng minh trong vùng lên mức tối đa (120) và **dừng mất dần trong 8 giây**.
- Shield hấp thụ theo quy tắc Shield Oldest-First hiện hành.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 320 | |
| Attack Damage | 20 | |
| Attack Speed | 1.0 /s | |
| Attack Range | 2 ô | |
| Armor | 2 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Padded Layer | 40 Shield / 3s, trần 120, mất 5/s sau 3s | |
| Cauldron Dip | Shield 30% Max HP 8s; nạp đầy + khóa mất dần 8s | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Chặn burst lớn (Shield hấp thụ trước HP); ưu tiên đúng người đang bị đánh.
- **Yếu:** Shield mòn dần nên kém khi giao tranh thưa; không hồi HP; hiệu quả phụ thuộc số đồng minh 3×3.

## 11. Tương tác hệ thống

- **Armorer:** Thorns vẫn kích hoạt khi đòn bị Shield hấp thụ.
- **Cleric:** Cleric hồi HP, Leatherworker giữ HP không bị mất — bộ đôi phòng thủ.
- **Mason:** không cấp Shield cho tường đá.
- **Frost Guardian, Steel Guardian:** Shield từ nguồn khác cộng song song theo quy tắc Shield hiện hành.

## 12. Câu hỏi mở và tài liệu liên quan

- Trần 120 có cần tính theo % Max HP để công bằng với tank HP lớn không.
- Có cần hiển thị số Shield trên thanh máu không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
