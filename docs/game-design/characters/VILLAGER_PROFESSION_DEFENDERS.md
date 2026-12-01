# Villager Profession Defenders

**Project:** Minecraft Fusion Defense  
**Document status:** Design Draft — phần được Owner xác nhận được đánh dấu `Confirmed`; mọi đề xuất/chưa có quyết định được đánh dấu `Proposed` hoặc `TBD`.  
**Scope:** Ý tưởng mở rộng hệ thống Villager Profession thành các Defender chiến đấu/hỗ trợ chiến đấu. Đây là tài liệu thiết kế nội dung tương lai, không tự động mở rộng roster MVP hiện hành.

**Documentation authority:** [Documentation Policy](../../DOCUMENTATION_POLICY.md). Việc ghi một quyết định vào tài liệu không biến các mục Proposed/TBD thành quyết định đã duyệt.

## 1. Mục tiêu và phạm vi

Phát triển hệ thống **13 Profession Defender** dựa trên 13 nghề Villager có Job Site Block trong Minecraft. Thay vì sản xuất Emerald, các Profession Defender tham gia chiến đấu hoặc hỗ trợ chiến đấu: gây sát thương, khống chế Enemy, hồi máu, buff đồng minh hoặc gây bất lợi cho Enemy.

- **Confirmed:** Phạm vi thiết kế bao gồm toàn bộ 13 nghề Villager có Job Site Block.
- **Confirmed:** Job Site Block là thành phần được sử dụng trong Fusion với Villager để tạo Profession Defender.
- **Confirmed:** Profession Defender không sản xuất Emerald; vai trò chuyển sang chiến đấu hoặc hỗ trợ chiến đấu.
- **Confirmed:** Master Trader là công thức Fusion cố định (`fixed`), không phải một nhánh Profession có lựa chọn.
- **Confirmed:** Hệ thống có 13 Profession Defender; Master Trader được xem là kết quả Fusion cố định riêng, không tính là Profession thứ 14.

## 2. Danh sách 13 Profession

| # | Profession | Job Site Block | Trạng thái thiết kế |
|---:|---|---|---|
| 1 | Farmer | Composter | Đã rà soát; thiết kế cơ bản Confirmed |
| 2 | Fisherman | Barrel | Đã rà soát; thiết kế cơ bản Confirmed |
| 3 | Fletcher | Fletching Table | Đã rà soát; thiết kế cơ bản Confirmed |
| 4 | Librarian | Lectern | Chưa rà soát |
| 5 | Cleric | Brewing Stand | Giữ lại trong Giai đoạn 1; chi tiết cần tiếp tục rà soát |
| 6 | Armorer | Blast Furnace | Giữ lại trong Giai đoạn 1; chi tiết cần tiếp tục rà soát |
| 7 | Weaponsmith | Grindstone | Đang chờ thiết kế/Owner review |
| 8 | Toolsmith | Smithing Table | Chưa rà soát |
| 9 | Butcher | Smoker | Chưa rà soát |
| 10 | Leatherworker | Cauldron | Giữ lại trong Giai đoạn 1; chi tiết cần tiếp tục rà soát |
| 11 | Shepherd | Loom | Chưa rà soát |
| 12 | Cartographer | Cartography Table | Chưa rà soát |
| 13 | Mason | Stonecutter | Chưa rà soát |

Thứ tự rà soát đã thống nhất sau Fletcher: Weaponsmith → Toolsmith → Butcher → Librarian → Cleric → Armorer → Leatherworker → Shepherd → Cartographer → Mason. Farmer và Fisherman đã được rà soát trước Fletcher.

## 3. Quy ước thiết kế chung

### 3.1. Vai trò và chiến trường

- **Confirmed:** Profession Defender có thể đảm nhiệm chiến đấu trực tiếp hoặc hỗ trợ chiến đấu.
- **Confirmed:** Các hiệu ứng hỗ trợ đồng minh được định hướng theo phạm vi/khu vực (`Area`).
- **Confirmed:** Cách chọn mục tiêu kỹ năng theo định hướng kết hợp (`Hybrid`): một số kỹ năng tự động chọn mục tiêu, một số kỹ năng do người chơi lựa chọn.
- **TBD:** Chỉ số HP, sát thương, tốc độ đánh, tầm đánh, thời gian hiệu ứng, cooldown, chi phí và các hệ số cân bằng.
- **TBD:** Quy tắc ưu tiên mục tiêu cụ thể cho từng Profession, trừ các quy tắc đã được ghi rõ trong từng thiết kế bên dưới.

### 3.2. Ngoại hình và Job Site Block

Job Site Block là vật liệu/thành phần Fusion tương ứng. Không mặc định rằng Defender phải mang Job Site Block trên người hoặc có một bản thu nhỏ gắn trên lưng. Ngoại hình từng Profession cần được Owner duyệt riêng.

### 3.3. Trạng thái quyết định

- **Confirmed:** Owner đã trực tiếp lựa chọn hoặc xác nhận.
- **Proposed:** Ý tưởng đang được đưa ra để thảo luận, chưa phải quyết định.
- **TBD:** Chưa có đủ thông tin hoặc chưa được quyết định.
- Các thông số gameplay chưa được Owner chọn không được tự ý chuyển thành giá trị cố định.

## 4. Profession Defender đã rà soát

### 4.1. Farmer Defender

**Status:** Design concept Confirmed theo quyết định Owner.

- **Job Site Block:** Composter.
- **Vai trò:** Control.
- **Ngoại hình:** Classic Farmer Villager. Không mang Composter thu nhỏ phía sau; Composter chỉ là Job Site Block dùng trong Fusion.
- **Đòn đánh thường — Seed Shot:** Ném hạt giống gây sát thương nhỏ; có thể tạo dây leo làm chậm Enemy.
- **Nội tại — Rooted Ground:** Enemy bị làm chậm tích lũy hiệu ứng Root. Khi đạt ngưỡng, Enemy bị trói chân trong thời gian ngắn. Enemy lớn/Boss có thể bị giảm tốc thay vì bất động hoàn toàn.
- **Kỹ năng đặc biệt — Harvest Growth:** Tạo các vùng cây trồng/dây leo tồn tại trong một khoảng thời gian. Vùng xuất hiện ngẫu nhiên trên cả 5 lane; Enemy đi vào vùng chịu hiệu ứng khống chế.
- **Confirmed targeting:** Harvest Growth xuất hiện ngẫu nhiên ở cả 5 lane.
- **Confirmed stacking:** Rooted Ground tích lũy cộng dồn (stack).
- **TBD:** Số vùng, thời gian tồn tại, ngưỡng Root, thời lượng trói chân, xác suất/nhịp tạo vùng và các thông số cân bằng.

### 4.2. Fisherman Defender

**Status:** Design concept Confirmed theo quyết định Owner.

- **Job Site Block:** Barrel.
- **Vai trò:** Displacement / Control.
- **Ngoại hình:** Classic Fisherman Villager, có cần câu; không bắt buộc mang Barrel trên người.
- **Đòn đánh thường — Fishing Hook:** Quăng cần câu móc Enemy và giật khiến Enemy khựng/mất đà, gián đoạn chuyển động; **không thay đổi vị trí Enemy**. Có thể gây sát thương nhỏ.
- **Nội tại — Strong Line:** Các lần câu trúng cùng một Enemy tích lũy trạng thái Hooked. Khi đạt ngưỡng, hiệu quả khống chế tăng lên. Enemy lớn/Boss kháng một phần.
- **Kỹ năng đặc biệt — Deep Sea Catch:** Chọn ngẫu nhiên một số Enemy nguy hiểm trong nhóm Enemy ở cả 5 lane, kéo chúng về lane mà Fisherman đang đứng và tập hợp tại vị trí cách Fisherman 2 ô. Gây sát thương nhỏ và tạo điều kiện cho sát thương diện rộng từ đồng minh.
- **Confirmed targeting:** Deep Sea Catch chọn từ nhóm Enemy nguy hiểm trên cả 5 lane.
- **Confirmed stacking:** Strong Line tích lũy Hooked trên cùng Enemy.
- **Confirmed positioning:** Enemy được tập hợp tại lane Fisherman, cách Fisherman 2 ô; không kéo Enemy về gần căn cứ.
- **TBD:** Số lượng Enemy được kéo, định nghĩa/xếp hạng mức độ nguy hiểm, thời lượng khựng, ngưỡng Hooked, sát thương và mức kháng của Enemy lớn/Boss.

### 4.3. Fletcher Defender

**Status:** Design concept Confirmed theo quyết định Owner.

- **Job Site Block:** Fletching Table.
- **Vai trò:** Ranged Damage.
- **Ngoại hình:** Classic Fletcher Villager, sử dụng cung và ống tên; không bắt buộc mang Fletching Table trên người.
- **Đòn đánh thường — Precision Arrow:** Bắn Enemy gần căn cứ nhất trong toàn bộ 5 lane. Mọi Fletcher áp dụng cùng quy tắc Global Focus; do đó nhiều Fletcher có thể đồng loạt nhắm vào một Enemy duy nhất.
- **Nội tại — Enchanted Arrow:** Ngẫu nhiên một phát bắn trở thành mũi tên mang hiệu ứng đặc biệt. Cơ chế chọn hiệu ứng là Random Effect. Các loại hiệu ứng cụ thể vẫn là Proposed cho tới khi Owner duyệt danh sách.
- **Kỹ năng đặc biệt — Arrow Rain:** Tạo mưa tên trên nhiều lane được chọn ngẫu nhiên trong tổng số 5 lane, gây sát thương diện rộng.
- **Confirmed targeting:** Precision Arrow dùng Global Focus (Enemy gần căn cứ nhất toàn chiến trường); không giới hạn mục tiêu theo lane Fletcher đang đứng.
- **Confirmed randomness:** Enchanted Arrow dùng Random Effect.
- **Confirmed ability coverage:** Arrow Rain xuất hiện trên nhiều lane ngẫu nhiên trong 5 lane.
- **Proposed effect examples (chưa duyệt):** Poison, Slowness, Harming và Spectral. Đây chỉ là ví dụ để tiếp tục thiết kế, không phải danh sách hiệu ứng đã khóa.
- **TBD:** Cách xử lý khi nhiều Enemy đồng hạng về khoảng cách tới căn cứ; định nghĩa chính xác “gần căn cứ nhất”; xác suất Enchanted Arrow; danh sách và cơ chế từng hiệu ứng; số lane/đợt/tần suất Arrow Rain và thông số sát thương.

## 5. Các Profession chưa hoàn thiện

Các mục dưới đây chưa có thiết kế được Owner duyệt trong tài liệu này. Không xem những ý tưởng thảo luận ban đầu là quyết định cuối cùng.

| Profession | Job Site Block | Trạng thái |
|---|---|---|
| Weaponsmith | Grindstone | Chờ Owner lựa chọn phong cách đánh, nội tại, kỹ năng và ngoại hình |
| Toolsmith | Smithing Table | Chưa rà soát |
| Butcher | Smoker | Chưa rà soát |
| Librarian | Lectern | Chưa rà soát |
| Cleric | Brewing Stand | Được giữ lại; cần hoàn thiện/rà soát chi tiết |
| Armorer | Blast Furnace | Được giữ lại; cần hoàn thiện/rà soát chi tiết |
| Leatherworker | Cauldron | Được giữ lại; cần hoàn thiện/rà soát chi tiết |
| Shepherd | Loom | Chưa rà soát |
| Cartographer | Cartography Table | Chưa rà soát |
| Mason | Stonecutter | Chưa rà soát |

## 6. Master Trader — Fusion cố định

- **Confirmed:** Master Trader là Fusion cố định, không phải Profession Defender và không có lựa chọn nhánh nghề.
- **Confirmed:** Công thức Villager + Villager → Master Trader đã được ghi nhận trong tài liệu kinh tế/Fusion hiện hành của dự án.
- **Scope note:** Master Trader thuộc hệ thống Economy Defender hiện hành; tài liệu này chỉ ghi nhận mối quan hệ để tránh nhầm Master Trader là Profession thứ 14. Các chi tiết kinh tế có thẩm quyền vẫn nằm trong tài liệu quyết định và catalog tương ứng.

## 7. Các nguyên tắc tránh trùng lặp vai trò

Đây là định hướng thiết kế để đánh giá khi phát triển các Profession còn lại, không thay thế quyết định Owner:

- Farmer: khống chế bằng vùng cây trồng/dây leo và tích lũy Root.
- Fisherman: khống chế nhịp di chuyển bằng móc câu và tập hợp mục tiêu.
- Fletcher: sát thương tầm xa với Global Focus và mưa tên đa lane.
- Cleric, Armorer và Leatherworker đều được giữ lại; khi hoàn thiện cần phân biệt rõ cơ chế hồi máu, gia tăng phòng thủ/giảm sát thương và lớp bảo vệ/Shield để tránh ba nghề trở thành cùng một kiểu hỗ trợ.
- Weaponsmith và các nghề gây sát thương khác cần có bản sắc riêng, không chỉ thay đổi hình ảnh/vũ khí nhưng giữ nguyên cơ chế.

## 8. Công việc tiếp theo

Tiếp tục quy trình tuần tự, mỗi Profession cần được Owner lựa chọn và duyệt trước khi chuyển sang nghề kế tiếp:

1. Weaponsmith
2. Toolsmith
3. Butcher
4. Librarian
5. Cleric
6. Armorer
7. Leatherworker
8. Shepherd
9. Cartographer
10. Mason

Sau khi hoàn thiện đủ 13 Profession, thực hiện một lượt rà soát tổng thể về vai trò, mức độ trùng lặp, tương tác giữa các kỹ năng và cân bằng đội hình. Không tự đặt chỉ số cuối cùng trong giai đoạn ý tưởng.

## 9. Tài liệu liên quan

- [Documentation Policy](../../DOCUMENTATION_POLICY.md)
- [Entity Catalog](../ENTITY_CATALOG.md)
- [Fusion Recipes](../FUSION_RECIPES.md)
- [Ability Catalog](../ABILITY_CATALOG.md)
- [Game Balancing](../GAME_BALANCING.md)
- [PGD-03 — Emerald Economy, Villager & Master Trader](../../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md)

---

**End of document — Villager Profession Defenders.**
