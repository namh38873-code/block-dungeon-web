# Hầm Ngục Khối Vuông (Block Dungeon)

Game dungeon crawler khối vuông 3D thật (Three.js), nội dung gốc tự làm —
không dùng asset/map/texture/tên của Minecraft. Chơi trên web hoặc trong vỏ
APK offline màn ngang.

Live: https://namh38873-code.github.io/block-dungeon-web/

## Nội dung

3 nhiệm vụ khám phá mở 38×26 (dữ liệu mission v4 của đối tác: layout,
heightmap 0–6, stairs, exit portal, objectives, camps, secrets, waves):

1. **Rừng Tàn Tích** — giải cứu 3 dân làng → phá 3 cờ địch → mở cổng tàn
   tích, hạ Đội Trưởng Xương.
2. **Lò Rèn Dung Nham** — cứu 4 thợ mỏ → tắt 3 lò rèn → mở kho vũ khí,
   hạ Khổng Lồ Lò Rèn.
3. **Ngai Băng Vĩnh Cửu** — thắp 3 đèn hiệu → mở cổng lâu đài băng →
   hạ boss **Vua Băng Cổ** (3 phase: đập băng/triệu hồi, vòng băng/lao tới,
   bão tuyết/cuồng nộ).

Engine tự bổ sung phần JSON chưa có: cột khối xếp chồng theo heightmap
(mặt trên/mặt bên texture pixel khác nhau, strata theo lớp), tường trước
cắt thấp, cầu thang 4 bậc, cổng thoát, điểm tương tác (nút ✋ TƯƠNG TÁC),
trại hồi máu/hồi sinh, rương bí mật kèm gợi ý, sóng quái kích hoạt theo
bán kính, loot vũ khí/giáp/artifact 3 độ hiếm + enchant, XP/cấp, xu,
bình máu, âm thanh tổng hợp WebAudio. Không asset ngoài, không CDN —
chạy hoàn toàn offline.

Điều khiển: joystick trái; nút phải ĐÁNH / LĂN / 🔥 CẦU LỬA /
💚 HỒI MÁU (2 kỹ năng artifact) / 🧪 BÌNH MÁU. Tách ngón theo pointerId.

## Lưu game

`localStorage` khóa riêng `blockdungeon-save-v1` (có trường `version`):
nhiệm vụ đã mở, cấp/XP, xu, bình máu, trang bị đang dùng. Khóa này tách
khỏi gói game nên **sống qua mọi bản cập nhật** — vỏ APK không được xóa
WebView storage khi thay gói game.

## Cập nhật online trong game (vỏ APK offline)

Cùng mẫu Đảo Ngọc 3D:

- `game-update.json` — manifest `{version, versionName, notes, zipUrl,
  size, sha256}`.
- `game-v<N>.zip` — gói game chứa đúng 3 file ở gốc zip:
  `index.html`, `game.js`, `three.module.js`.

Quy trình vỏ APK khi mở app (có mạng):

1. Tải `game-update.json` từ
   `https://namh38873-code.github.io/block-dungeon-web/game-update.json`
   (thêm `?t=<timestamp>`, no-cache).
2. Nếu `version` ≤ bản đang cài → chơi luôn bản hiện tại.
3. Nếu lớn hơn → tải `zipUrl` về thư mục tạm.
4. **Kiểm chứng**: dung lượng file tải về phải bằng `size` và SHA-256
   phải khớp `sha256` trong manifest. Sai một trong hai → xóa gói tạm,
   giữ nguyên bản cũ, chơi tiếp.
5. Khớp → giải nén đè gói game (chỉ 3 file trên), ghi lại `version` mới,
   rồi nạp `index.html` từ gói mới. Save trong localStorage giữ nguyên.
6. **Lỗi mạng / timeout / manifest hỏng ở bất kỳ bước nào → bỏ qua cập
   nhật, chơi bản đang cài.** Không bao giờ chặn vào game vì cập nhật.

Bản web cũng tự kiểm tra manifest khi mở trang: nếu có bản mới hơn
`GAME_VERSION` trong `game.js` sẽ hiện banner "có bản mới" (không chặn
chơi); mất mạng thì im lặng chơi tiếp.

Khi phát hành bản mới: tăng `GAME_VERSION`/`GAME_VERSION_NAME` trong
`game.js`, đóng `game-v<N>.zip`, cập nhật `game-update.json`
(size + sha256 của zip), deploy cả hai cùng lúc.

## Deploy web

`~/workspace/push_blockdungeon.py` đẩy thư mục này (trừ `shots/` và
`autotest.mjs`) lên repo `block-dungeon-web`, bật GitHub Pages.

## Autotest

`node autotest.mjs` — tự mở server tĩnh + Chromium: joystick, đánh/lăn
(i-frames)/2 kỹ năng/bình máu, chuỗi nhiệm vụ mission 1, cổng thoát,
rương + trang bị, rương bí mật, sóng kích hoạt, trại hồi máu/hồi sinh,
dung nham mission 2, boss 3 phase + cổng thoát + màn chiến thắng
mission 3, save qua reload, manifest cập nhật (mock bản cao hơn + mất
mạng). Ảnh chụp game đang chạy ở `shots/`.
