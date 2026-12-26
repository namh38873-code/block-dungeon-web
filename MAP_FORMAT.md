# Định dạng dữ liệu map — Dungeon Khối Vuông (tên tạm)

Engine (`game.js`) không hardcode map. Mọi map là dữ liệu trong `maps.js`
(hoặc gói cập nhật online thay `maps.js`/`game.js` qua `game-update.json`).
Gói map v2 của phía Nam Hoàng chỉ cần đúng một trong ba dạng dưới đây,
engine tự chuẩn hoá về lưới ô `{block, h, walk, prop, liquid}`.

## Dạng 1 — ASCII rows (đang dùng cho 3 map v1)

```js
{
  id: "ham-mo-co", name: "Hầm Mộ Cổ", sub: "...", power: 10,
  reward: "...", objective: "Diệt hết quái để mở cổng thoát",
  bossName: "Vua Băng Cổ",              // chỉ map boss
  theme: { floor, floor2, raised, high, wall, wall2,
           sky, fog, sun, hemiSky, hemiGround, ambient },
  rows: ["####...", "#.P..1..X#", ...]   // mỗi ký tự = 1 ô
}
```

Ký tự (xem `LEGEND` trong `maps.js`): `#`/`%` tường cao 3 khối (tự hạ thấp
phía camera), `.` sàn, `,` sàn phụ, `=` sàn cao 2, `+` sàn cao 3,
`g G d s S b B w W n N i o a` block cụ thể theo độ cao,
`~` nước, `L` dung nham, `T Y t r u f k m e H` prop
(cây/thông/đuốc/đá/bụi/rào/pha lê/nấm/hoa/tường nhà),
`P` điểm xuất phát, `X` cổng thoát, `C` rương,
`1` quái cận chiến, `2` quái tầm xa, `3` quái trâu, `9` boss.

Block hợp lệ: `grass dirt path stone stonebrick brick planks log leaves
pine sand snow ice obsidian lava water gold gravel mossy sandstone roof`.
Mỗi block có texture pixel riêng mặt trên/mặt bên (atlas vẽ trong `game.js`),
không dùng asset/texture/map của Minecraft.

## Dạng 2 — heightmap + blockmap (gói JSON v2)

```js
{
  id, name, theme, power, objective, bossName,
  heightmap: [[3,3,3],[3,1,2],[3,1,1]],        // độ cao từng ô (số khối)
  blockmap:  [["mossy","mossy","mossy"], ...],  // block type từng ô
  props:     [{x:1,z:1,type:"torch"}],          // tree/pine/torch/rock/bush/fence/crystal/mushroom/flowers
  player: {x,z}, exit: {x,z},
  chests: [{x,z}], spawns: [{type:"melee|ranged|brute|boss",x,z}],
  waves: [{trigger:"boss_phase2"|"boss_phase3", spawns:[{type,x,z}]}],
  bossArena: {x, z, r}
}
```

## Dạng 3 — cells theo ô/lớp

```js
{ cells: [[{block:"grass", h:2, walk:true, prop:"tree", spawn:"melee",
            liquid:null}, ...], ...], ...phần còn lại như dạng 2 }
```

## Quy tắc chơi gắn với dữ liệu

- Đi được khi ô `walk` và chênh cao độ với ô hiện tại ≤ 1 khối
  (bậc thang nửa khối tự vẽ ở chỗ chênh 1).
- Tường cao phía nam/đông của sàn đi được tự render thấp 1 khối để
  không che nhân vật; camera nghiêng cố định, không xoay/quán tính.
- Cổng thoát mở khi diệt hết quái (map thường) hoặc hạ boss (map boss);
  wave `boss_phase2/3` được gọi khi boss chuyển giai đoạn.
- Kiểm tra nối thông: `BLOCK_MAPS.reachable(map, map.player)` (BFS)
  phải tới được exit/mọi rương/mọi spawn — autotest trong game kiểm việc này.

## Cập nhật online

`game-update.json`: `{version, versionName, zipUrl, size, sha256, notes}`.
Gói zip chứa `index.html, game.js, maps.js, three.module.js` (+ docs).
Vỏ APK tải gói, kiểm `size` + `sha256`, giải nén vào thư mục staging,
chỉ tráo vào khi gói hợp lệ; save (localStorage) không bị đụng.
Map/quái/boss mới đi qua gói này, không hardcode vào vỏ APK.
