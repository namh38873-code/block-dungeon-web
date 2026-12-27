# Hầm Ngục Khối Vuông (Block Dungeon)

Game dungeon crawler khối vuông 3D thật (Three.js), nội dung gốc tự làm —
không dùng asset/map/texture/tên của Minecraft. Chơi trên web hoặc trong vỏ
APK offline màn ngang.

Live: https://namh38873-code.github.io/block-dungeon-web/

## Nội dung

**v4.0 — 5 tuyến chọn ở trại**: giữ nguyên 3 tuyến v3.0 (168×36) và thêm
2 tuyến dài của Muse bên Nam Hoàng, tích hợp vào cùng engine:

4. **Tuyến Hầm Ngục Dài 176×44** — đồi cỏ → rừng tàn tích (cầu sông, phá cờ,
   cổng miệng hang) → hang động (thắp đuốc cổ, cầu vực) → hồ dung nham
   (vặn van, cổng lò rèn) → dốc lò rèn leo thềm (tắt lò, cổng arena) →
   boss **Chúa Lò Magma** 3 phase. 5 rương bí mật, 6 trại/checkpoint.
5. **Tuyến Băng Dài 184×48** (gói gốc dọc 48×184, xoay ngang cho cùng engine) —
   làng tuyết → rừng thông → hồ băng nứt (phá ấn băng, cổng hang) →
   hang băng (phá tinh thể, cổng lâu đài) → lâu đài băng leo thềm
   (vô hiệu pháo băng, cổng arena) → boss **Vua Băng Cổ** 1250 HP 3 phase.
   Băng mỏng trơn + nứt gây sát thương. 5 rương bí mật, 6 trại/checkpoint.

Mỗi đoạn tuyến có texture mặt trên/mặt bên riêng; cổng tự mở khi xong
mục tiêu mở khóa; hazard theo đoạn (nước chậm / vực / dung nham / băng mỏng).

**v3.0 — 3 tuyến khám phá đường dài 168×36** (không còn map ô vuông khép
kín): mỗi nhiệm vụ là một tuyến chạy dài uốn qua 5 khu nối tiếp, nhánh phụ
tới rương bí mật, checkpoint lửa trại giữa tuyến, objective theo thứ tự
dọc đường, cổng khóa mở khi xong chặng trước, quái càng sâu càng mạnh,
minimap dải tuyến dài + marker objective, fog/nền đổi theo khu
(ngoài trời sáng → hang tối), chunk culling theo vùng quanh người chơi.

1. **Đồi Núi & Hầm Mộ** — đồi núi/rừng → tàn tích trên dốc, cầu qua ao →
   cửa hang → hang động đuốc/thạch nhũ → hầm mộ trong hang → cổng thoát.
2. **Hang Dung Nham & Lò Rèn** — núi đá/mỏ bỏ hoang → hang động →
   cầu qua sông dung nham → hầm lò rèn trong hang → kho vũ khí.
3. **Đồi Tuyết & Ngai Băng** — đồi tuyết → hang băng → cầu băng →
   hầm ngục băng → boss **Vua Băng Cổ** 3 phase cuối tuyến.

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
