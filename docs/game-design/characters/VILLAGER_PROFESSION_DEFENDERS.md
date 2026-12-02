# Villager Profession Defenders

**Project:** Minecraft Fusion Defense  
**Document status:** Design Draft — thiết kế của cả 13 Profession đã được Owner xác nhận (`Confirmed`, 2026-12-02); thông số gameplay vẫn `TBD`.  
**Scope:** Ý tưởng mở rộng hệ thống Villager Profession thành các Defender chiến đấu/hỗ trợ chiến đấu. Đây là tài liệu thiết kế nội dung tương lai, không tự động mở rộng roster MVP hiện hành.

**Documentation authority:** [Documentation Policy](../../DOCUMENTATION_POLICY.md). Việc ghi một quyết định vào tài liệu không biến các mục Proposed/TBD thành quyết định đã duyệt.

## 1. Mục tiêu và phạm vi

Phát triển hệ thống **13 Profession Defender** dựa trên 13 nghề Villager có Job Site Block trong Minecraft. Thay vì sản xuất Emerald, các Profession Defender tham gia chiến đấu hoặc hỗ trợ chiến đấu.

- **Confirmed:** Phạm vi thiết kế bao gồm toàn bộ 13 nghề Villager có Job Site Block.
- **Confirmed:** Job Site Block là thành phần được sử dụng trong Fusion với Villager để tạo Profession Defender.
- **Confirmed:** Profession Defender không sản xuất Emerald.
- **Confirmed:** Master Trader là công thức Fusion cố định (`fixed`), không tính là Profession thứ 14 (xem §5).

## 2. Danh sách 13 Profession

| # | Profession | Job Site Block | Nhóm | Vai trò | Bản sắc cơ chế |
|---:|---|---|---|---|---|
| 1 | Farmer | Composter | Đòn đánh | Control | Gieo `Seeded` rồi nảy mầm `Root`; vùng dây leo trên mọi lane |
| 2 | Fisherman | Barrel | Đòn đánh | Lockdown / Displacement | Móc giữ 1 Enemy bất động hoàn toàn; kéo Enemy gần căn cứ nhất về lane mình |
| 3 | Fletcher | Fletching Table | Đòn đánh | Ranged Damage | Global Focus; mỗi Fletcher một loại mũi tên cố định (quay lúc Fusion) |
| 4 | Librarian | Lectern | Hỗ trợ | Arcane Support | Kéo dài Status Effect của đồng minh; lặp lại Special Ability của đồng minh 3×3 |
| 5 | Cleric | Brewing Stand | Hỗ trợ | Healer | Hồi HP cho đồng minh thấp máu nhất; mây thuốc trước mặt hồi đồng minh và gây sát thương Enemy |
| 6 | Armorer | Blast Furnace | Hỗ trợ | Mitigation / Retaliation | Armor bị động; kỹ năng Thorns + khuếch đại Armor |
| 7 | Weaponsmith | Grindstone | Đòn đánh | Melee Hunter | Chém mọi Enemy trong tầm; mạnh dần khi hạ Enemy; lao săn rồi quay về |
| 8 | Toolsmith | Smithing Table | Đòn đánh | Melee Utility / Tool Support | Búa luân phiên dụng cụ; chia sẻ hiệu ứng dụng cụ cho đồng minh 3×3 |
| 9 | Butcher | Smoker | Đòn đánh | Executioner | Dao nhắm Enemy máu thấp, kết liễu dưới ngưỡng; dao lớn bay hết lane rồi quay về |
| 10 | Leatherworker | Cauldron | Hỗ trợ | Shield Support | Shield mất dần theo thời gian; kỹ năng nạp đầy và giữ Shield |
| 11 | Shepherd | Loom | Đòn đánh | Lane Pushback / Bleed | Cắt hai nhát gây `Bleed`; khối Wool lăn cuốn Enemy lùi một đoạn |
| 12 | Cartographer | Cartography Table | Hỗ trợ | Scout / Spotter | Báo trước lane và loại Enemy sắp xuất hiện; `Charted` tăng sát thương đòn đánh trực tiếp |
| 13 | Mason | Stonecutter | Đòn đánh | Builder / Column Specialist | Gạch vỡ mảnh theo cột; tường đá chắn cả cột 5 lane |

## 3. Quy ước thiết kế chung

### 3.1. Vai trò và chọn mục tiêu

- **Confirmed:** Profession Defender đảm nhiệm chiến đấu trực tiếp hoặc hỗ trợ chiến đấu; hiệu ứng hỗ trợ đồng minh theo phạm vi/khu vực (`Area`).
- **Confirmed:** Kỹ năng đặc biệt **không yêu cầu bước chọn mục tiêu thứ hai** (ô, lane hay đồng minh) sau khi người chơi dùng Power Crystal; mọi vị trí/mục tiêu được tự động xác định.
- **TBD:** Chỉ số HP, sát thương, tốc độ đánh, tầm đánh, thời gian hiệu ứng, cooldown, chi phí và các hệ số cân bằng.

### 3.2. Quan hệ đòn đánh thường — nội tại

- **Confirmed — nhóm Đòn đánh** (Farmer, Fisherman, Fletcher, Weaponsmith, Toolsmith, Butcher, Shepherd, Mason): **đòn đánh thường mô tả cách ra đòn** (ném, bắn, chém, quăng…), **nội tại quyết định khả năng/hiệu ứng của đòn đánh đó**.
- **Confirmed — nhóm Hỗ trợ** (Librarian, Cleric, Armorer, Leatherworker, Cartographer): nội tại ở dạng buff/aura/tiện ích.

### 3.3. Phân biệt nhóm hỗ trợ phòng thủ

Cleric, Armorer và Leatherworker tác động ba bước khác nhau của Damage Pipeline (`Armor → … → Shield → HP`): Armorer giảm *mỗi đòn* (Armor), Leatherworker hấp thụ bằng lớp HP tạm (Shield), Cleric hồi phục *sau* khi nhận sát thương (HP).

### 3.4. Ngoại hình và Job Site Block

Job Site Block là thành phần Fusion; Defender không mang Job Site Block trên người. Mọi Profession dùng ngoại hình Classic Villager của nghề tương ứng kèm đạo cụ được ghi trong từng thiết kế.

### 3.5. Trạng thái quyết định

- **Confirmed:** Owner đã trực tiếp lựa chọn hoặc xác nhận.
- **Proposed:** Ý tưởng đang được đưa ra để thảo luận, chưa phải quyết định.
- **TBD:** Chưa có đủ thông tin hoặc chưa được quyết định. Các thông số gameplay chưa được Owner chọn không được tự ý chuyển thành giá trị cố định.

## 4. Thiết kế từng Profession

Tất cả thiết kế dưới đây có trạng thái **Confirmed (2026-12-02)**.

### 4.1. Farmer — Composter

- **Vai trò:** Control.
- **Ngoại hình:** Classic Farmer Villager.
- **Đòn đánh thường — Seed Shot:** Ném hạt giống gây sát thương nhỏ và gieo một stack `Seeded` lên Enemy. Không gây Slow.
- **Nội tại — Rooted Ground:** Khi `Seeded` trên một Enemy đạt ngưỡng, hạt nảy mầm thành dây leo gây `Root` lên Enemy đó.
- **Kỹ năng đặc biệt — Harvest Growth:** Mọc một vùng dây leo trên **mỗi lane trong cả 5 lane**; vị trí vùng trong từng lane là ngẫu nhiên, phía trước Enemy đầu tiên của lane. Enemy bước vào vùng bị `Root` ngay.
- **Quy tắc:**
  - `Seeded` chỉ được tích từ Seed Shot; vùng Harvest Growth trói chân trực tiếp, không cộng `Seeded`.
  - `Root` chặn di chuyển nhưng Enemy **vẫn tấn công được** nếu có mục tiêu trong tầm — phân biệt với `freeze`/`stun`.
  - Mỗi Enemy chỉ bị Root một lần bởi cùng một vùng Harvest Growth.
  - Enemy lớn/Boss vẫn bị Root nhưng thời lượng rút ngắn theo tỉ lệ kháng.
- **TBD:** Ngưỡng `Seeded`, thời gian tồn tại và giới hạn stack `Seeded`, nhiều Farmer có cộng chung bộ đếm không, thời lượng Root, tỉ lệ kháng của Boss, kích thước và thời gian tồn tại của vùng, vị trí vùng khi lane không có Enemy.

### 4.2. Fisherman — Barrel

- **Vai trò:** Lockdown / Displacement.
- **Ngoại hình:** Classic Fisherman Villager, cầm cần câu.
- **Đòn đánh thường — Fishing Hook:** Quăng móc câu dính vào một Enemy. Sau một khoảng thời gian giữ, Fisherman **giật lại** cần câu: gây sát thương lên Enemy rồi thả Enemy tại chỗ. Lượt sau Fisherman quăng móc mới.
- **Nội tại — Hooked:** Enemy bị móc dính bất động hoàn toàn: **không di chuyển, không tấn công** trong suốt thời gian bị giữ.
- **Kỹ năng đặc biệt — Deep Sea Catch:** Chọn các Enemy gần căn cứ nhất trên cả 5 lane, kéo về lane của Fisherman và tập hợp tại vị trí cách Fisherman 2 ô; gây sát thương nhỏ. Khi tới điểm tập hợp, mọi Enemy bị kéo chịu `Hooked` ngắn (bất động hoàn toàn), tạo thời gian cho sát thương diện rộng của đồng minh.
- **Quy tắc:**
  - Mỗi Fisherman giữ tối đa **1 Enemy**; khi dây còn giữ, Fisherman không quăng thêm và không đánh Enemy khác.
  - Dây được thả khi hết thời gian giữ (giật lại), hoặc khi Enemy bị móc hay Fisherman bị hạ.
  - Enemy lớn/Boss bị giữ trong thời gian ngắn hơn rồi giật đứt dây.
  - Điểm tập hợp cách Fisherman 2 ô có thể kéo Enemy lại gần căn cứ khi Fisherman đứng ở cột thấp — đây là chủ đích: người chơi phải cân nhắc vị trí đặt Fisherman.
- **TBD:** Thời gian giữ, sát thương cú giật, tầm quăng và quy tắc chọn mục tiêu của Fishing Hook, thời gian giữ Boss; số Enemy Deep Sea Catch kéo, cách sắp xếp khi điểm tập hợp có Defender hoặc nằm ngoài lưới, Enemy đang bị móc có bị kéo đi không, sát thương của Deep Sea Catch.

### 4.3. Fletcher — Fletching Table

- **Vai trò:** Ranged Damage.
- **Ngoại hình:** Classic Fletcher Villager, dùng cung và ống tên.
- **Đòn đánh thường — Precision Arrow:** Bắn Enemy gần căn cứ nhất trong toàn bộ 5 lane (Global Focus).
- **Nội tại — Enchanted Arrow:** Mỗi Fletcher sở hữu **một loại mũi tên hiệu ứng cố định** suốt trận. Cứ mỗi N phát bắn, Fletcher bắn ra một mũi tên mang hiệu ứng đó; các phát còn lại là tên thường.
- **Kỹ năng đặc biệt — Infinity Volley:** Trong một khoảng thời gian **dài** (đủ để phát huy sức mạnh, dài hơn các kỹ năng buff ngắn thông thường), Fletcher bắn nhanh hơn và **mọi phát bắn** đều mang hiệu ứng mũi tên của Fletcher đó. Vẫn dùng Global Focus.
- **Quy tắc:**
  - Loại mũi tên được xác định ngẫu nhiên một lần khi Fusion tạo Fletcher, kèm **hiệu ứng vòng quay** trên UI; sau đó không đổi.
  - Khi sát thương của các mũi tên đang bay đã đủ hạ mục tiêu, Fletcher kế tiếp chuyển sang Enemy gần căn cứ thứ hai (tránh bắn thừa).
- **Bộ mũi tên (12 loại):**

  | Mũi tên | Hiệu ứng (định hướng) |
  |---|---|
  | Harming | Sát thương tức thì cộng thêm |
  | Spectral | Enemy phát sáng; nếu bị hạ khi còn phát sáng sẽ bắn ra mũi tên ma tới các Enemy gần nhất (Soul Burst) |
  | Piercing | Xuyên qua Enemy đầu tiên, trúng thêm Enemy phía sau cùng lane |
  | Poison | Sát thương theo thời gian |
  | Weakness | Giảm sát thương Enemy gây ra trong thời gian ngắn |
  | Wind Charged | Nổ luồng gió đẩy các Enemy gần đó lùi về phía spawn |
  | Weaving | Tạo mạng nhện tại ô Enemy bị trúng, Enemy đi qua bị vướng |
  | Flame | Gây Burn |
  | Slowness | Làm chậm |
  | Punch | Đẩy Enemy bị trúng lùi một quãng ngắn về phía spawn |
  | Oozing | Enemy chết khi còn hiệu ứng nổ ra Slime nhỏ chặn đường |
  | Firework | Pháo hoa nổ khi trúng, gây sát thương diện rộng nhỏ quanh mục tiêu |

- **TBD:** Giá trị N; tỉ lệ xuất hiện từng loại trong vòng quay; cường độ/thời lượng từng hiệu ứng; Fletcher tạo ra bằng cách khác ngoài Fusion có quay không; Wind Charged/Punch có làm Enemy đang bị Fisherman móc rời chỗ không; Weaving trói chân hay chỉ làm chậm; thực thể Slime của Oozing (HP, thời gian tồn tại, có chiếm ô không); bán kính nổ của Firework và có gây sát thương lên tường đá của Mason không; thời lượng và tốc độ bắn của Infinity Volley; cách xác định "sát thương đang bay đã đủ" với hiệu ứng theo thời gian.

### 4.4. Weaponsmith — Grindstone

- **Vai trò:** Melee Hunter.
- **Ngoại hình:** Classic Weaponsmith Villager (miếng che mắt, tạp dề), cầm rìu sắt sáng bóng; phong thái thợ săn cận chiến.
- **Đòn đánh thường — Honed Cleave:** Chém cận chiến nặng, trúng **mọi Enemy trong tầm đánh** của Weaponsmith.
- **Nội tại — Bloodthirst:** Mỗi Enemy bị Weaponsmith hạ cho một stack tăng tốc độ đánh trong thời gian ngắn; stack cộng dồn.
- **Kỹ năng đặc biệt — Hunt & Return:** Lao tới Enemy có HP cao nhất trong lane của mình (bất kể khoảng cách), tung một nhát chém lớn quanh mục tiêu rồi **quay về ô cũ**.
- **Bản sắc:** Khác Frostfang (Winter Pounce) và Ironfang Guardian (Guardian Charge) ở chỗ luôn quay về ô cũ; khác Bonefang Hunter ở chỗ không dùng cơ chế đánh dấu.
- **TBD:** Tầm đánh của Honed Cleave; sát thương; lượng tăng tốc đánh mỗi stack, số stack tối đa, thời lượng; Enemy bị hạ bởi Hunt & Return có cộng Bloodthirst không; quy tắc đồng hạng HP; bán kính và sát thương nhát chém lớn; Weaponsmith có bị đánh trong lúc lao đi không; xử lý khi lane không có Enemy, khi ô cũ bị chiếm hoặc Weaponsmith bị hạ giữa chừng.

### 4.5. Toolsmith — Smithing Table

- **Vai trò:** Melee Utility / Tool Support.
- **Ngoại hình:** Classic Toolsmith Villager (tạp dề đen), đeo thắt lưng dụng cụ có búa, cuốc, rìu.
- **Đòn đánh thường — Hammer Strike:** Đập búa cận chiến vào Enemy gần Toolsmith nhất trong lane (`CLOSEST_TO_DEFENDER`).
- **Nội tại — Tool Belt:** Luân phiên dụng cụ theo **chu kỳ thời gian** cố định — mỗi dụng cụ được dùng trong một khoảng thời gian rồi đổi sang dụng cụ kế tiếp (Pickaxe → Axe → Shovel → lặp lại); dụng cụ đang cầm quyết định hiệu ứng của cú búa: *Pickaxe* — sát thương gấp bội vào Shield của Enemy; *Axe* — sát thương thêm vào Enemy HP cao; *Shovel* — gây khựng ngắn.
- **Kỹ năng đặc biệt — Smithing Share:** Trong thời gian ngắn, đòn đánh thường của mọi đồng minh trong vùng 3×3 quanh Toolsmith mang **hiệu ứng của dụng cụ Toolsmith đang cầm**, thay đổi theo chu kỳ Tool Belt.
- **Bản sắc:** Tiện ích chia sẻ hiệu ứng dụng cụ; không tăng sát thương/tốc đánh trực tiếp (không trùng Alpha Howl). Vì chu kỳ chạy theo thời gian, người chơi canh thời điểm dùng Smithing Share theo dụng cụ đang cầm; UI cần hiển thị dụng cụ hiện tại và thời gian còn lại.
- **Scope note:** Hiện chưa có Enemy nào có Shield; Pickaxe có giá trị khi có Enemy/Boss tương lai mang Shield.
- **TBD:** Thời lượng mỗi dụng cụ trong chu kỳ; chu kỳ có dừng khi không có Enemy không; hệ số phá Shield; ngưỡng "HP cao" của Axe; thời lượng khựng; thời lượng Smithing Share; hiệu ứng của đồng minh tính theo dụng cụ tại thời điểm đòn trúng hay lúc kích hoạt; áp cho đòn diện rộng của đồng minh thế nào; Boss kháng khựng không.

### 4.6. Butcher — Smoker

- **Vai trò:** Executioner.
- **Ngoại hình:** Classic Butcher Villager (tạp dề trắng, băng đô đỏ), cầm dao chặt thịt; phong thái đồ tể.
- **Đòn đánh thường — Cleaver Toss:** Ném dao chặt thịt tầm trung, **ưu tiên Enemy đang dưới ngưỡng kết liễu** trong tầm; nếu không có thì chọn Enemy gần Butcher nhất.
- **Nội tại — Prime Cut:** Dao trúng Enemy thường đang ở **dưới ngưỡng HP** thì kết liễu ngay. Enemy lớn/Boss không bị kết liễu, thay vào đó nhận sát thương tăng. Mỗi lần **kết liễu**, dao **nảy sang Enemy kế tiếp gần nhất** và áp dụng Prime Cut lần nữa (có thể nảy liên hoàn nếu tiếp tục kết liễu).
- **Kỹ năng đặc biệt — Butcher's Return:** Ném một con dao lớn bay thẳng **hết chiều dài lane** rồi **quay về**, trúng mọi Enemy trên đường đi (cả lượt đi và lượt về); mỗi lần trúng đều áp dụng Prime Cut.
- **Bản sắc:** Cơ chế dao bay hết lane rồi quay về là riêng của Butcher.
- **TBD:** Tầm ném và sát thương của Cleaver Toss; tầm nảy, số lần nảy tối đa và dao nảy có được sang lane khác không; dao lớn của kỹ năng có nảy khi kết liễu không; nhiều Enemy cùng dưới ngưỡng thì chọn ai; ngưỡng kết liễu (% Max HP hay giá trị tuyệt đối); mức sát thương tăng lên Boss; sát thương của dao lớn; một Enemy có thể bị trúng hai lần không; tốc độ bay. Không thay đổi phần thưởng Crystal/Emerald khi kết liễu (thuộc phạm vi PGD-03).

### 4.7. Librarian — Lectern

- **Vai trò:** Arcane Support.
- **Ngoại hình:** Classic Librarian Villager (mũ đọc sách, kính), cầm sách enchant phát sáng tím.
- **Đòn đánh thường — Enchanted Page:** Bắn trang sách tự dẫn đường tới Enemy, tầm xa, sát thương nhỏ.
- **Nội tại — Enchanting Aura:** Status Effect mà đồng minh **đứng trong vùng 3×3 quanh Librarian** gây lên Enemy có thời lượng dài hơn. Không kéo dài buff/Shield của đồng minh. Status được kéo dài hiển thị biểu tượng trang sách tím trên Enemy.
- **Kỹ năng đặc biệt — Echo of Knowledge:** Lặp lại Special Ability gần nhất mà **đồng minh đứng trong vùng 3×3 quanh Librarian** đã kích hoạt, **với sức mạnh đầy đủ**, phát ra từ vị trí của Librarian.
- **Quy tắc:**
  - Chỉ kỹ năng của đồng minh trong vùng 3×3 mới được lặp — vị trí đặt Librarian quyết định kỹ năng nào có thể được nhân đôi.
  - Echo bỏ qua các lần Echo trước; luôn lấy Special Ability gần nhất không phải Echo of Knowledge.
  - Khi chưa có đồng minh nào trong vùng 3×3 dùng Special Ability, Echo dùng hiệu ứng mặc định thay thế.
- **TBD:** Tầm và quy tắc chọn mục tiêu của Enchanted Page; mức kéo dài Status; cộng dồn nhiều Librarian; nội dung hiệu ứng mặc định (Proposed: một loạt Enchanted Page mạnh vào Enemy trong lane của Librarian); "trong vùng 3×3" tính tại thời điểm đồng minh dùng kỹ năng hay lúc Echo kích hoạt, và Defender gốc đã chết/Fusion còn được tính không; xử lý kỹ năng lấy bản thân làm tâm khi được lặp; thời gian giữ của Fisherman có được kéo dài không; có giới hạn Echo với kỹ năng toàn bản đồ (ví dụ Solar Cataclysm) không.

### 4.8. Cleric — Brewing Stand

- **Vai trò:** Healer.
- **Ngoại hình:** Classic Cleric Villager (áo choàng tím), cầm bình thuốc đỏ.
- **Đòn đánh thường — Splash Harming:** Ném bình Instant Damage nổ vùng nhỏ, gây sát thương nhỏ lên mọi loại Enemy.
- **Nội tại — Regeneration Aura:** Cleric hồi HP theo thời gian cho **đồng minh thấp máu nhất** trong vùng 3×3 quanh mình.
- **Kỹ năng đặc biệt — Lingering Brew:** Ném bình thuốc vào **ô thứ 2 phía trước Cleric** (về phía Enemy, cùng lane); đám mây có vùng ảnh hưởng **3×3** quanh ô đó: đồng minh trong vùng hồi HP, Enemy trong vùng nhận sát thương Harming nhỏ.
- **Quy tắc:**
  - Cleric được thiết kế để đứng **phía sau Defender phòng thủ**: mây 3×3 phủ cả Defender tuyến đầu lẫn Enemy đang đánh Defender đó.
  - Hồi máu không vượt Max HP; phần hồi dư bị bỏ.
  - Khi nhiều Cleric cùng chọn một đồng minh thấp máu nhất, lượng hồi **cộng dồn đầy đủ**.
- **TBD:** Tầm ném và bán kính nổ của Splash Harming; lượng hồi/nhịp của Regeneration Aura; "thấp máu nhất" tính theo HP còn lại hay % Max HP, quy tắc đồng hạng, mục tiêu đổi liên tục hay giữ tới khi đầy máu; trần hồi máu khi nhiều Cleric cộng dồn; thời gian tồn tại/lượng hồi/sát thương của Lingering Brew; xử lý khi ô đích nằm ngoài lưới.

### 4.9. Armorer — Blast Furnace

- **Vai trò:** Mitigation / Retaliation.
- **Ngoại hình:** Classic Armorer Villager (mặt nạ hàn đen), dùng kẹp cầm thỏi sắt nung đỏ.
- **Đòn đánh thường — Hot Ingot:** Ném thỏi kim loại nung đỏ tầm trung, chỉ gây sát thương.
- **Nội tại — Forged Plating:** Đồng minh trong vùng 3×3 quanh Armorer được cộng Armor (phòng thủ bị động).
- **Kỹ năng đặc biệt — Blast Forge:** Trong một khoảng thời gian, đồng minh trong vùng 3×3 nhận `Thorns` mạnh và **Armor của Forged Plating được khuếch đại** (phản công chủ động).
- **Quy tắc:**
  - Khi nhiều Armorer cùng phủ một đồng minh, Armor từ Forged Plating lấy mức mạnh nhất.
  - `Thorns` phản sát thương từ **mọi đòn đánh** của Enemy, kể cả Enemy tầm xa như Pillager; lượng phản tính theo **sát thương gốc trước khi Armor giảm trừ**.
- **TBD:** Tầm ném của Hot Ingot; lượng Armor; hệ số khuếch đại và thời lượng Blast Forge; khuếch đại áp lên mức Armor nào khi nhiều Armorer cùng phủ; tỉ lệ Thorns; Thorns có kích hoạt khi đòn bị Shield hấp thụ hết không; sát thương Thorns có đi qua Armor của Enemy không.

### 4.10. Leatherworker — Cauldron

- **Vai trò:** Shield Support.
- **Ngoại hình:** Classic Leatherworker Villager (tạp dề da nâu), cầm roi da.
- **Đòn đánh thường — Leather Lash:** Quất roi da tầm ngắn, sát thương nhỏ.
- **Nội tại — Padded Layer:** Định kỳ cấp Shield nhỏ cho một đồng minh trong vùng 3×3 quanh Leatherworker: **ưu tiên đồng minh đang bị Enemy tấn công**; nếu không có thì chọn đồng minh đang có ít Shield nhất. Shield này **mất dần theo thời gian** khi không bị đánh.
- **Kỹ năng đặc biệt — Cauldron Dip:** Đồng minh trong vùng 3×3 nhận Shield lớn; đồng thời **Fresh Leather**: nạp đầy mọi Shield của Padded Layer trong vùng và **dừng việc Shield mất dần** trong thời gian kỹ năng.
- **TBD:** Tầm của Leather Lash; lượng Shield và chu kỳ Padded Layer; tốc độ mất dần; mức "nạp đầy"; "đang bị tấn công" tính trong bao lâu sau đòn đánh gần nhất; quy tắc đồng hạng khi nhiều đồng minh cùng bị tấn công hoặc cùng ít Shield nhất; lượng Shield lớn và thời lượng Cauldron Dip; Shield lớn có mất dần không.

### 4.11. Shepherd — Loom

- **Vai trò:** Lane Pushback / Bleed.
- **Ngoại hình:** Classic Shepherd Villager, cầm kéo xén lông.
- **Đòn đánh thường — Shear Snip:** Cắt nhanh **hai nhát liên tiếp** bằng kéo xén lông tầm ngắn vào Enemy gần Shepherd nhất trong lane (`CLOSEST_TO_DEFENDER`); sát thương mỗi nhát thấp, mỗi nhát đều gây `Bleed`.
- **Nội tại — Bleeding Cut:** Vết cắt gây `Bleed` cộng dồn; Enemy **càng di chuyển càng mất máu nhanh**.
- **Kỹ năng đặc biệt — Wool Avalanche:** Một khối Wool lớn lăn từ vị trí Shepherd dọc lane về phía spawn, cuốn mọi Enemy trên đường **lùi một đoạn cố định**. Enemy kháng đẩy lùi không bị cuốn mà nhận sát thương.
- **Quy tắc:** Enemy bị khối Wool cuốn đi được tính là đang di chuyển, nên `Bleed` gây sát thương nhanh hơn trong lúc bị cuốn.
- **TBD:** Tầm và sát thương của Shear Snip; sát thương, số stack tối đa, thời lượng của `Bleed` và hệ số khi di chuyển; số ô bị cuốn lùi; khối Wool lăn hết lane hay dừng sau một quãng; khối Wool lăn từ ô Shepherd hay ô trước mặt; Enemy bị cuốn chạm biên lưới thì dừng ở đâu; định nghĩa Enemy kháng đẩy lùi và sát thương nhận vào; tương tác với Enemy đang bị Fisherman móc; thứ tự Enemy sau khi bị cuốn lùi.

### 4.12. Cartographer — Cartography Table

- **Vai trò:** Scout / Spotter.
- **Ngoại hình:** Classic Cartographer Villager (kính một mắt), cầm bản đồ và la bàn.
- **Đòn đánh thường — Compass Needle:** Bắn kim la bàn tầm xa, sát thương nhỏ, vào **Enemy xa căn cứ nhất trong lane** của Cartographer.
- **Nội tại — Explorer's Map:** Cảnh báo trên UI **lane và loại Enemy** (Zombie, Husk, Vindicator, Pillager…) kế tiếp sẽ xuất hiện, sớm hơn bình thường. Enemy xuất hiện ở lane đã được cảnh báo vào trận với `Charted` ngắn.
- **Kỹ năng đặc biệt — Charted Weakness:** Đánh dấu `Charted` mọi Enemy trên cả 5 lane.
- **Quy tắc `Charted`:** Enemy `Charted` nhận thêm sát thương từ **đòn đánh trực tiếp** — cả đòn đánh thường lẫn Special Ability dạng đánh (chém, bắn, ném, va chạm…). Sát thương theo thời gian (Burn, Bleed, Poison, vùng/mây) không được tăng.
- **Ghi chú:** `Charted` gần với `vulnerable` (`predator_mark`); khác ở chỗ phủ toàn bản đồ, có nguồn bị động và không tăng sát thương theo thời gian.
- **TBD:** Tầm của Compass Needle; độ sớm của cảnh báo; nhiều Cartographer có cộng dồn cảnh báo không; mức tăng sát thương; thời lượng `Charted` từ kỹ năng và nội tại; `Charted` có đánh dấu Enemy xuất hiện sau khi kích hoạt không; cộng dồn với `vulnerable` và vị trí trong Damage Pipeline; Boss có kháng không; Thorns có tính là đòn đánh trực tiếp không.

### 4.13. Mason — Stonecutter

- **Vai trò:** Builder / Column Specialist.
- **Ngoại hình:** Classic Mason Villager (tạp dề đá, găng tay).
- **Đòn đánh thường — Stone Brick Toss:** Ném viên gạch đá theo **quỹ đạo vòng cung** tầm trung vào Enemy gần Mason nhất trong lane; gạch bay qua đầu đồng minh và qua tường đá, nên Mason có thể đứng sau tank hoặc sau tường của mình.
- **Nội tại — Shatter:** Viên gạch trúng Enemy vỡ thành mảnh, bắn lên/xuống trúng Enemy **cùng cột ở hai lane kề**.
- **Kỹ năng đặc biệt — Stone Wall:** Dựng một bức tường đá **chắn cả cột qua 5 lane**, tại cột trống phía trước gần Mason nhất. Enemy `STOP_AND_ATTACK` phải dừng phá tường trước khi đi tiếp.
- **Quy tắc:**
  - Tường đá chiếm ô trên lưới 5 × 10; khi còn tồn tại, các ô tường không thể triệu hồi hay làm đích Fusion.
  - Pillager (tầm xa) coi tường đá là mục tiêu hợp lệ như Defender và dừng lại bắn phá tường.
  - Mỗi Mason sở hữu tối đa **1 bức tường**; dùng kỹ năng khi tường còn đứng sẽ **gia cố** (hồi đầy HP) bức tường đó.
  - Tường **có thời hạn**: tự sụp sau một khoảng thời gian nếu chưa bị phá.
- **Lưu ý kỹ thuật:** Cần thêm loại thực thể vật cản (obstacle) vào grid/simulation; ảnh hưởng tới targeting của Enemy, kiểm tra ô triệu hồi và Fusion.
- **TBD:** Tầm và sát thương của Stone Brick Toss; sát thương mảnh vỡ; HP/Armor của tường (từng ô hay chung); khi một ô tường vỡ thì phần còn lại có đứng không; xử lý khi cột đích có Defender hoặc Enemy; "cột trống" là trống cả 5 lane hay chỉ lane của Mason; thời hạn tồn tại của tường và gia cố có làm mới thời hạn không; tường có nhận Shield/Armor/hồi máu từ đồng minh không; Wool Avalanche và Butcher's Return xử lý thế nào khi gặp tường; tường có chặn đòn bắn thẳng của Defender (Fletcher, Compass Needle…) không; quỹ đạo vòng cung của Stone Brick Toss trùng kiểu bắn lobbed của Blaze — cần phân biệt bằng hình ảnh.

## 5. Master Trader — Fusion cố định

- **Confirmed:** Master Trader là Fusion cố định (Villager + Villager), không phải Profession Defender và không có lựa chọn nhánh nghề.
- **Scope note:** Master Trader thuộc hệ thống Economy Defender hiện hành; chi tiết kinh tế nằm trong tài liệu quyết định và catalog tương ứng.

## 6. Công việc tiếp theo (Proposed)

1. Tách mỗi Profession thành hồ sơ riêng theo khuôn 12 mục của `docs/game-design/fusion/T2-*.md`; file này rút gọn thành tổng quan và chỉ mục.
2. Chốt các mục TBD ở bước cân bằng, đặc biệt: cộng dồn đầy đủ của Cleric khi đi cùng Armorer/Leatherworker, `Charted` so với `vulnerable`, tường đá cả cột của Mason.
3. Bổ sung cơ chế mới vào kiến trúc: thực thể vật cản (tường đá), trạng thái mới (`Seeded`, `Root`, `Bleed`, `Charted`, Hooked), vòng quay mũi tên khi Fusion Fletcher.

Không tự đặt chỉ số cuối cùng trong giai đoạn ý tưởng.

## 7. Tài liệu liên quan

- [Documentation Policy](../../DOCUMENTATION_POLICY.md)
- [Entity Catalog](../ENTITY_CATALOG.md)
- [Fusion Recipes](../FUSION_RECIPES.md)
- [Ability Catalog](../ABILITY_CATALOG.md)
- [Game Balancing](../GAME_BALANCING.md)
- [PGD-03 — Emerald Economy, Villager & Master Trader](../../decisions/PGD-03-EMERALD-VILLAGER-ECONOMY.md)

---

**End of document — Villager Profession Defenders.**
