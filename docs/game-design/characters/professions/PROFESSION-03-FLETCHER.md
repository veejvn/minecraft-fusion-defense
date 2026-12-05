# Fletcher — Profession Defender

**Project:** Minecraft Fusion Defense  
**Document ID:** PROFESSION-03-FLETCHER  
**Status:** Thiết kế cơ chế **Confirmed** (Owner, 2026-12-02) · Chỉ số và ngoại hình chi tiết **Proposed — Prototype** (chờ Owner cân bằng qua playtest)  
**Tổng quan:** [Villager Profession Defenders](../VILLAGER_PROFESSION_DEFENDERS.md)

> Các con số trong hồ sơ là giá trị khởi điểm để chạy thử, không phải giá trị đã duyệt.

## 1. Thông tin định danh

| Trường | Giá trị | Trạng thái |
|---|---|---|
| Tên hiển thị | Fletcher | Confirmed |
| Entity ID | `fletcher` | Proposed |
| Recipe ID | `fusion_fletcher` | Proposed |
| Nhóm | Đòn đánh | Confirmed |
| Vai trò | Ranged Damage | Confirmed |
| Job Site Block | Fletching Table | Confirmed |
| Normal attack | Precision Arrow | Confirmed |
| Passive | Enchanted Arrow | Confirmed |
| Special Ability | Infinity Volley (`infinity_volley`) | Confirmed / ID Proposed |

## 2. Cách tạo

Villager + Fletching Table → Fletcher (Fusion, 0 Energy, 0 Power Crystal). Ngay khi Fusion hoàn tất, **vòng quay mũi tên** chạy trên UI để chọn loại mũi tên của Fletcher này. Cách nhận Job Site Block: **TBD**.

## 3. Ý tưởng thiết kế

Thợ làm tên với tầm nhìn toàn chiến trường. Mỗi Fletcher là một "lô tên" riêng — người chơi không biết trước mình nhận loại nào, tạo khoảnh khắc thú vị mỗi lần dung hợp.

## 4. Ngoại hình

- **Base:** Classic Fletcher Villager — mũ có cắm lông vũ, áo nâu đỏ.
- **Đạo cụ:** Cung gỗ, ống tên sau lưng; **đầu mũi tên trong ống mang màu của loại mũi tên** đang sở hữu (ví dụ Poison xanh lá, Flame cam, Firework nhiều màu).
- **Bảng màu:** Nâu gỗ, đỏ đất, màu nhấn theo loại mũi tên.
- **Hiệu ứng:** Mũi tên thường màu trắng; mũi tên hiệu ứng có vệt màu và hạt (particle) theo loại.
- **Vòng quay:** Bánh xe 12 ô biểu tượng mũi tên, quay ~1.5 giây khi Fusion xong rồi dừng ở loại được chọn.
- **Animation đề xuất:** Idle (kiểm tra lông tên), Attack (kéo cung), Skill (bắn liên thanh, ống tên phát sáng).
- **Silhouette:** Lông vũ trên mũ + ống tên.

## 5. Vai trò chiến đấu và vị trí đặt

Sát thương tầm xa toàn bản đồ. Vị trí đặt gần như không quan trọng (Global Focus), nên phù hợp đặt ở cột sau cùng, an toàn nhất.

## 6. Đòn đánh thường — Precision Arrow

- Bắn Enemy **gần căn cứ nhất trên cả 5 lane** (Global Focus, `CLOSEST_TO_BASE` toàn bản đồ).
- Nếu sát thương của các mũi tên đang bay đã đủ hạ mục tiêu, Fletcher kế tiếp nhắm Enemy gần căn cứ thứ hai.

## 7. Nội tại — Enchanted Arrow

- Mỗi Fletcher có **một loại mũi tên cố định** suốt trận, quay ngẫu nhiên khi Fusion, **12 loại tỉ lệ đều nhau**.
- **Mỗi phát thứ 4** là mũi tên mang hiệu ứng; các phát còn lại là tên thường.

| Mũi tên | Hiệu ứng (Prototype) |
|---|---|
| Harming | +100% Attack Damage tức thì |
| Spectral | Phát sáng 5s; nếu Enemy bị hạ khi đang phát sáng, bắn ra 3 mũi tên ma vào 3 Enemy gần nhất, mỗi mũi 50% AD (Soul Burst) |
| Piercing | Xuyên Enemy đầu tiên, trúng thêm 1 Enemy phía sau cùng lane (100% AD) |
| Poison | 10% AD mỗi giây trong 5s |
| Weakness | Enemy gây ít hơn 30% sát thương trong 4s |
| Wind Charged | Nổ gió bán kính 1 ô, đẩy các Enemy trong vùng lùi 1 ô về phía spawn |
| Weaving | Mạng nhện tại ô Enemy bị trúng trong 4s; Enemy đi qua bị chậm 50% |
| Flame | Burn 25% AD mỗi giây trong 4s |
| Slowness | Làm chậm 40% trong 3s |
| Punch | Đẩy Enemy bị trúng lùi 0.5 ô về phía spawn |
| Oozing | Nếu Enemy chết trong 5s sau khi trúng, sinh 1 Slime nhỏ (60 HP, 6s) chặn đường; Slime không chiếm ô lưới |
| Firework | Nổ bán kính 1 ô, 80% AD cho mọi Enemy trong vùng |

## 8. Kỹ năng đặc biệt — Infinity Volley

- **Chi phí:** 1 Power Crystal · Cooldown 0s · `requiresTarget: false` · `targetScope: self`.
- Trong **12 giây** (dài để phát huy sức mạnh): tốc độ đánh **+60%**, **mọi phát** đều mang hiệu ứng mũi tên của Fletcher.
- Vẫn dùng Global Focus.

## 9. Chỉ số đề xuất (Prototype)

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| Max HP | 220 | Mỏng, nên đặt phía sau |
| Attack Damage | 30 | |
| Attack Speed | 1.1 /s | |
| Attack Range | Toàn bản đồ | Global Focus |
| Armor | 0 | |
| Targeting | `CLOSEST_TO_BASE` (toàn bản đồ) | |
| N (phát hiệu ứng) | 4 | |
| Infinity Volley | 12s, +60% AS, mọi phát có hiệu ứng | |

## 10. Điểm mạnh và điểm yếu

- **Mạnh:** Luôn bắn Enemy nguy hiểm nhất ở bất kỳ lane nào; mỗi Fletcher có thể mang một vai trò khác nhau.
- **Yếu:** HP thấp; sát thương từng phát vừa phải; loại mũi tên ngẫu nhiên có thể không hợp đội hình.

## 11. Tương tác hệ thống

- **Librarian:** kéo dài hiệu ứng mũi tên (Poison, Weakness, Slowness, Flame…) khi Fletcher đứng trong 3×3.
- **Fisherman:** Wind Charged/Punch không đẩy Enemy đang `Hooked`.
- **Mason (Stone Wall):** mũi tên bay qua tường (không bị chặn) — Proposed; Firework không gây sát thương lên tường.
- **Cartographer:** mũi tên là đòn đánh trực tiếp nên được `Charted` tăng; Poison/Flame (theo thời gian) không được tăng.

## 12. Câu hỏi mở và tài liệu liên quan

- Fletcher tạo bằng cách khác ngoài Fusion (nếu có) có quay không.
- Có cần "bảo hiểm" chống trùng loại khi người chơi có nhiều Fletcher không.
- Slime của Oozing có cần hiển thị HP không.

**Liên quan:** [Ability Catalog](../../ABILITY_CATALOG.md) · [Game Balancing](../../GAME_BALANCING.md) · [Entity Catalog](../../ENTITY_CATALOG.md)
