# Dungeon Khối Vuông (tên tạm) — v1

Game dungeon crawler màn hình ngang, map/nhân vật dựng bằng từng khối vuông
đặt chồng theo lưới kiểu Minecraft Dungeons (cơ chế tham khảo; map, texture,
tên và quái tự làm riêng, không dùng asset của Minecraft).

## Chơi

- Web: mở `index.html` qua server tĩnh (hoặc bản live GitHub Pages).
- Điện thoại: joystick trái; nút ĐÁNH / LĂN / 2 kỹ năng / bình máu bên phải,
  tách ngón. Máy tính: WASD + J (đánh) / K (lăn) / Q, E (kỹ năng) / F (máu).
- Vòng chơi: trại chọn nhiệm vụ → quét dungeon → mở rương/nhặt loot →
  đánh boss → cổng thoát → về trại trang bị/enchant → màn khó hơn.
- 3 màn: Hầm Mộ Cổ, Lò Rèn Dung Nham, Ngai Băng (boss Vua Băng Cổ,
  3 giai đoạn). Độ khó Thường/Khó/Ác Mộng. Lưu tiến trình localStorage.

## Cấu trúc

- `index.html` — giao diện/HUD/màn trại/trang bị.
- `game.js` — engine (Three.js, geometry khối gộp 1 draw call cho map,
  nhân vật khối có khớp tay/chân, combat/loot/enchant/AI/boss).
- `maps.js` — dữ liệu map data-driven (xem `MAP_FORMAT.md`); gói map v2
  của phía Nam Hoàng cắm vào qua định dạng này hoặc qua gói cập nhật.
- `three.module.js` — Three.js đóng gói sẵn, chơi offline được.
- `package_update.py` — đóng `game-v<N>.zip` + `game-update.json`
  (size/SHA-256) cho cập nhật online trong game.
- `../block-dungeon-apk/` — vỏ APK Android màn ngang đóng gói game offline;
  mở game tự kiểm manifest, có bản mới thì hỏi cập nhật ngay trong game
  (hiện %, kiểm size/SHA, giữ save, lỗi mạng/gói lỗi giữ bản cũ).
  Chỉ khi vỏ APK đổi mới phải cài lại.

## Kiểm tra

- `index.html?autotest=1` — autotest logic (nối thông map, combat, loot,
  enchant, save/load, mở màn, boss phase/thắng/thua, manifest/SHA cập nhật).
- `index.html?shot=camp|map1|map2|map3|boss|equip&seed=42` — cảnh chụp QA.
