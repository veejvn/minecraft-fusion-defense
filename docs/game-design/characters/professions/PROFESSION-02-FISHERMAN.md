# Fisherman — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-02-FISHERMAN  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Fisherman | Confirmed |
| Entity ID | `fisherman` | Proposed |
| Recipe ID | `fusion_fisherman` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Lockdown / Displacement | Confirmed |
| Job Site Block | Barrel | Confirmed |
| Normal attack | Fishing Hook | Confirmed |
| Passive | Hooked | Confirmed |
| Special Ability | Deep Sea Catch (`deep_sea_catch`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Barrel → Fisherman (Fusion, 0 Energy, 0 Power Crystal). Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Ngư dân quăng câu giữ chặt một kẻ địch nguy hiểm, rồi giật mạnh. Kỹ năng "kéo lưới" gom Enemy về lane của mình — vị trí đặt Fisherman là bài toán chiến thuật của người chơi.

## 4. Ngoại hình

- **Base:** Classic Fisherman Villager — mũ vải xô, áo xanh biển, ủng cao su.
- **Đạo cụ:** Cần câu gỗ dài, dây câu trắng, phao đỏ-trắng.
- **Bảng màu:** Xanh biển, nâu gỗ, đỏ phao.
- **Hiệu ứng:** Dây câu căng thành đường thẳng tới Enemy bị móc; Enemy `Hooked` có biểu tượng móc câu và rung nhẹ. Kỹ năng: lưới cá lớn quét ngang chiến trường.
- **Animation đề xuất:** Idle (lắc phao), Cast (vung cần), Hold (ghì cần), Yank (giật ngược), Skill (quăng lưới).
- **Silhouette:** Cần câu dài chéo qua người.

## 5. Vai trò chiến đấu và vị trí đặt

Khóa một Enemy nguy hiểm khỏi chiến đấu hoàn toàn, và gom Enemy nhiều lane về một chỗ cho AoE. Đặt ở cột càng cao thì điểm gom càng xa căn cứ; đặt ở cột thấp thì kỹ năng có thể kéo Enemy lại gần căn cứ (chủ đích thiết kế).

## 6. Đòn đánh thường — Fishing Hook

- Quăng móc vào Enemy gần Fisherman nhất trong lane trong tầm.
- Giữ Enemy **2.5 giây**, rồi **giật lại**: gây **150% Attack Damage** và thả Enemy tại chỗ.
- Sau khi thả, Fisherman chờ hết nhịp đánh (1 giây) rồi quăng móc mới.
- Mỗi Fisherman giữ tối đa **1 Enemy**; khi dây còn giữ, Fisherman không đánh Enemy khác.
- Dây bị thả sớm nếu Enemy chết hoặc Fisherman bị hạ/Fusion.

## 7. Nội tại — Hooked

- Enemy bị móc **bất động hoàn toàn**: không di chuyển, không tấn công, không dùng kỹ năng.
- Enemy lớn/Boss chỉ bị giữ **1 giây** rồi giật đứt dây (không có cú giật sát thương).

## 8. Kỹ năng đặc biệt — Deep Sea Catch

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: closest-to-base-all-lanes`.
- Chọn **3 Enemy gần căn cứ nhất** trên cả 5 lane, kéo về lane của Fisherman tại ô **cách Fisherman 2 ô** (phía spawn); Enemy thứ 2 và 3 xếp ở các ô kế tiếp về phía spawn.
- Gây **100% Attack Damage** cho mỗi Enemy bị kéo.
- Khi tới điểm tập hợp, mọi Enemy bị kéo chịu **`Hooked` 1.5 giây** (Boss 0.75 giây).
- Ô đích có Defender: Enemy đứng ở ô trống gần nhất phía spawn. Ô đích ngoài lưới: dùng cột 10.
- Enemy đang bị móc vẫn có thể bị kéo; dây câu giữ nguyên.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 350 | |
| Attack Damage | 30 | Cú giật 45 |
| Attack Speed | 1.0 /s | Nhịp chờ sau mỗi lần thả |
| Attack Range | 4 ô | |
| Armor | 2 | |
| Targeting | `CLOSEST_TO_DEFENDER` | Trong lane |
| Thời gian giữ | 2.5s (Boss 1s) | |
| Deep Sea Catch | 3 Enemy, 100% AD, Hooked 1.5s | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Vô hiệu hóa hoàn toàn một Enemy (Vindicator, Pillager); kỹ năng tạo combo AoE rất mạnh.
- **Yếu:** Chỉ giữ một mục tiêu; đặt sai cột thì kỹ năng kéo Enemy về gần căn cứ; sát thương tổng thấp.

## 11. Tương tác hệ thống

- **Shepherd (Wool Avalanche):** Enemy đang bị móc bị cuốn lùi thì dây đứt.
- **Fletcher (Wind Charged/Punch):** không đẩy Enemy đang `Hooked`.
- **Librarian:** thời gian giữ của Fishing Hook không được kéo dài (Hooked là trạng thái của đòn đánh, không phải Status Effect thông thường) — Proposed.
- **Mason (Stone Wall):** Enemy bị kéo không được đặt vào ô tường; dùng ô trống gần nhất.

## 12. Câu hỏi mở và tài liệu liên quan

- Có cần giới hạn số Fisherman cùng móc một Enemy không (hiện: mỗi Enemy chỉ bị một móc tại một thời điểm — Proposed).
- 3 Enemy cho Deep Sea Catch có quá mạnh ở Wave 5 không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
