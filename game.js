import * as THREE from './three.module.js';

/* ============================================================
   HẦM NGỤC KHỐI VUÔNG (Block Dungeon) v7.0 — tuyến đường dài
   Dungeon crawler khối vuông tự làm 100% — không asset ngoài,
   không CDN. Chạy offline trong vỏ APK; cập nhật qua
   game-update.json + game-v<N>.zip (xem README.md).
   ============================================================ */
const GAME_VERSION = 7;
const HU = 0.6; // chiều cao 1 khối heightmap (đơn vị thế giới)
const GAME_VERSION_NAME = '7.0';
const SAVE_KEY = 'blockdungeon-save-v1'; // khóa riêng, sống qua mọi bản cập nhật game
const PIX_ICONS={"sword": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="15" y="0" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="15" y="1" width="1" height="1" fill="#d7deeb"/><rect x="13" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="2" width="2" height="1" fill="#d7deeb"/><rect x="12" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="3" width="2" height="1" fill="#d7deeb"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="2" height="1" fill="#d7deeb"/><rect x="2" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="5" width="2" height="1" fill="#d7deeb"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#ffd94d"/><rect x="3" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="6" width="2" height="1" fill="#d7deeb"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="2" height="1" fill="#ffd94d"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="7" width="2" height="1" fill="#d7deeb"/><rect x="3" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="8" width="2" height="1" fill="#ffd94d"/><rect x="6" y="8" width="2" height="1" fill="#1b1e2a"/><rect x="8" y="8" width="2" height="1" fill="#d7deeb"/><rect x="4" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="2" height="1" fill="#ffd94d"/><rect x="7" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="1" height="1" fill="#7a4a21"/><rect x="6" y="10" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="2" height="1" fill="#7a4a21"/><rect x="5" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="3" height="1" fill="#7a4a21"/><rect x="5" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="13" width="2" height="1" fill="#7a4a21"/><rect x="3" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="14" width="2" height="1" fill="#1b1e2a"/></svg>', "roll": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="0" width="4" height="1" fill="#1b1e2a"/><rect x="3" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="4" height="1" fill="#38bdf8"/><rect x="9" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="2" height="1" fill="#38bdf8"/><rect x="9" y="2" width="2" height="1" fill="#38bdf8"/><rect x="11" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#38bdf8"/><rect x="9" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="3" width="1" height="1" fill="#38bdf8"/><rect x="11" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#38bdf8"/><rect x="8" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="4" width="2" height="1" fill="#38bdf8"/><rect x="0" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#38bdf8"/><rect x="7" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="5" width="2" height="1" fill="#38bdf8"/><rect x="0" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#38bdf8"/><rect x="6" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="6" width="2" height="1" fill="#38bdf8"/><rect x="1" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#38bdf8"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="2" height="1" fill="#38bdf8"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="3" height="1" fill="#38bdf8"/><rect x="6" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="3" height="1" fill="#1b1e2a"/><rect x="8" y="9" width="4" height="1" fill="#1b1e2a"/><rect x="8" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="10" width="4" height="1" fill="#38bdf8"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="11" width="1" height="1" fill="#38bdf8"/><rect x="13" y="11" width="1" height="1" fill="#38bdf8"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="12" width="1" height="1" fill="#38bdf8"/><rect x="12" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="12" width="1" height="1" fill="#38bdf8"/><rect x="14" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="13" width="2" height="1" fill="#38bdf8"/><rect x="11" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="13" width="1" height="1" fill="#38bdf8"/><rect x="13" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="14" width="4" height="1" fill="#1b1e2a"/></svg>', "fire": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#e0342a"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="4" height="1" fill="#e0342a"/><rect x="10" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="1" height="1" fill="#e0342a"/><rect x="7" y="3" width="2" height="1" fill="#ffe29a"/><rect x="9" y="3" width="1" height="1" fill="#e0342a"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="1" height="1" fill="#e0342a"/><rect x="6" y="4" width="1" height="1" fill="#f59e0b"/><rect x="7" y="4" width="2" height="1" fill="#ffe29a"/><rect x="9" y="4" width="1" height="1" fill="#f59e0b"/><rect x="10" y="4" width="1" height="1" fill="#e0342a"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="1" height="1" fill="#e0342a"/><rect x="6" y="5" width="1" height="1" fill="#f59e0b"/><rect x="7" y="5" width="2" height="1" fill="#ffe29a"/><rect x="9" y="5" width="1" height="1" fill="#f59e0b"/><rect x="10" y="5" width="1" height="1" fill="#e0342a"/><rect x="11" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="6" width="1" height="1" fill="#e0342a"/><rect x="5" y="6" width="2" height="1" fill="#f59e0b"/><rect x="7" y="6" width="2" height="1" fill="#ffe29a"/><rect x="9" y="6" width="2" height="1" fill="#f59e0b"/><rect x="11" y="6" width="1" height="1" fill="#e0342a"/><rect x="12" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="7" width="1" height="1" fill="#e0342a"/><rect x="5" y="7" width="1" height="1" fill="#f59e0b"/><rect x="6" y="7" width="4" height="1" fill="#ffe29a"/><rect x="10" y="7" width="1" height="1" fill="#f59e0b"/><rect x="11" y="7" width="1" height="1" fill="#e0342a"/><rect x="12" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="1" height="1" fill="#e0342a"/><rect x="4" y="8" width="2" height="1" fill="#f59e0b"/><rect x="6" y="8" width="4" height="1" fill="#ffe29a"/><rect x="10" y="8" width="2" height="1" fill="#f59e0b"/><rect x="12" y="8" width="1" height="1" fill="#e0342a"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#e0342a"/><rect x="4" y="9" width="2" height="1" fill="#f59e0b"/><rect x="6" y="9" width="4" height="1" fill="#ffe29a"/><rect x="10" y="9" width="2" height="1" fill="#f59e0b"/><rect x="12" y="9" width="1" height="1" fill="#e0342a"/><rect x="13" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="2" height="1" fill="#e0342a"/><rect x="5" y="10" width="1" height="1" fill="#f59e0b"/><rect x="6" y="10" width="4" height="1" fill="#ffe29a"/><rect x="10" y="10" width="1" height="1" fill="#f59e0b"/><rect x="11" y="10" width="2" height="1" fill="#e0342a"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="11" width="2" height="1" fill="#e0342a"/><rect x="6" y="11" width="4" height="1" fill="#f59e0b"/><rect x="10" y="11" width="2" height="1" fill="#e0342a"/><rect x="12" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="6" height="1" fill="#e0342a"/><rect x="11" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="6" height="1" fill="#1b1e2a"/></svg>', "heal": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="10" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="4" y="1" width="2" height="1" fill="#e0342a"/><rect x="6" y="1" width="4" height="1" fill="#1b1e2a"/><rect x="10" y="1" width="2" height="1" fill="#e0342a"/><rect x="12" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="1" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="4" height="1" fill="#e0342a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#ffffff"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="2" width="4" height="1" fill="#e0342a"/><rect x="14" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="5" height="1" fill="#e0342a"/><rect x="6" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="3" width="2" height="1" fill="#ffffff"/><rect x="9" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="3" width="5" height="1" fill="#e0342a"/><rect x="15" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="4" height="1" fill="#e0342a"/><rect x="5" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="4" height="1" fill="#ffffff"/><rect x="10" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="4" height="1" fill="#e0342a"/><rect x="15" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="3" height="1" fill="#e0342a"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="6" height="1" fill="#ffffff"/><rect x="11" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="5" width="3" height="1" fill="#e0342a"/><rect x="15" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="2" height="1" fill="#e0342a"/><rect x="4" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="6" width="6" height="1" fill="#ffffff"/><rect x="11" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="6" width="2" height="1" fill="#e0342a"/><rect x="14" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="3" height="1" fill="#e0342a"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="4" height="1" fill="#ffffff"/><rect x="10" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="7" width="3" height="1" fill="#e0342a"/><rect x="14" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="3" height="1" fill="#e0342a"/><rect x="6" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="8" width="2" height="1" fill="#ffffff"/><rect x="9" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="8" width="3" height="1" fill="#e0342a"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="9" width="3" height="1" fill="#e0342a"/><rect x="7" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="9" width="3" height="1" fill="#e0342a"/><rect x="11" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="10" width="5" height="1" fill="#e0342a"/><rect x="10" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="3" height="1" fill="#e0342a"/><rect x="9" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="1" height="1" fill="#e0342a"/><rect x="8" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="13" width="1" height="1" fill="#1b1e2a"/></svg>', "potion": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="0" width="4" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#4a2c12"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#4a2c12"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="6" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="6" height="1" fill="#ffffff"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="1" height="1" fill="#ffffff"/><rect x="5" y="5" width="6" height="1" fill="#ffc2d6"/><rect x="11" y="5" width="1" height="1" fill="#ffffff"/><rect x="12" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="1" height="1" fill="#ffffff"/><rect x="4" y="6" width="1" height="1" fill="#ffc2d6"/><rect x="5" y="6" width="6" height="1" fill="#e11d63"/><rect x="11" y="6" width="1" height="1" fill="#ffc2d6"/><rect x="12" y="6" width="1" height="1" fill="#ffffff"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#ffc2d6"/><rect x="4" y="7" width="2" height="1" fill="#e11d63"/><rect x="6" y="7" width="1" height="1" fill="#ffc2d6"/><rect x="7" y="7" width="4" height="1" fill="#e11d63"/><rect x="11" y="7" width="1" height="1" fill="#ffc2d6"/><rect x="12" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="9" height="1" fill="#e11d63"/><rect x="12" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="2" height="1" fill="#e11d63"/><rect x="5" y="9" width="1" height="1" fill="#ffc2d6"/><rect x="6" y="9" width="2" height="1" fill="#e11d63"/><rect x="8" y="9" width="1" height="1" fill="#ffc2d6"/><rect x="9" y="9" width="3" height="1" fill="#e11d63"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="9" height="1" fill="#e11d63"/><rect x="12" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#ffc2d6"/><rect x="4" y="11" width="6" height="1" fill="#e11d63"/><rect x="10" y="11" width="1" height="1" fill="#ffc2d6"/><rect x="11" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="12" width="6" height="1" fill="#e11d63"/><rect x="10" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="13" width="6" height="1" fill="#1b1e2a"/></svg>', "pack": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="0" width="6" height="1" fill="#1b1e2a"/><rect x="4" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="6" height="1" fill="#7a4a21"/><rect x="11" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="2" width="2" height="1" fill="#7a4a21"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#ffd94d"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="2" width="2" height="1" fill="#7a4a21"/><rect x="12" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="3" width="10" height="1" fill="#7a4a21"/><rect x="13" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="4" width="1" height="1" fill="#7a4a21"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="6" height="1" fill="#7a4a21"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="1" height="1" fill="#7a4a21"/><rect x="13" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="1" height="1" fill="#7a4a21"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="6" height="1" fill="#7a4a21"/><rect x="11" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="5" width="1" height="1" fill="#7a4a21"/><rect x="13" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="10" height="1" fill="#7a4a21"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="2" height="1" fill="#7a4a21"/><rect x="5" y="7" width="6" height="1" fill="#1b1e2a"/><rect x="11" y="7" width="2" height="1" fill="#7a4a21"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="2" height="1" fill="#7a4a21"/><rect x="5" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="4" height="1" fill="#ffd94d"/><rect x="10" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="8" width="2" height="1" fill="#7a4a21"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="2" height="1" fill="#7a4a21"/><rect x="5" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="4" height="1" fill="#ffd94d"/><rect x="10" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="9" width="2" height="1" fill="#7a4a21"/><rect x="13" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="2" height="1" fill="#7a4a21"/><rect x="5" y="10" width="6" height="1" fill="#1b1e2a"/><rect x="11" y="10" width="2" height="1" fill="#7a4a21"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="10" height="1" fill="#7a4a21"/><rect x="13" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="12" width="8" height="1" fill="#7a4a21"/><rect x="12" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="13" width="8" height="1" fill="#1b1e2a"/></svg>', "flag": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="1" width="1" height="1" fill="#7a4a21"/><rect x="4" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="7" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="1" height="1" fill="#7a4a21"/><rect x="4" y="2" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="7" height="1" fill="#e0342a"/><rect x="13" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="3" width="1" height="1" fill="#7a4a21"/><rect x="4" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="6" height="1" fill="#e0342a"/><rect x="11" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="4" width="1" height="1" fill="#7a4a21"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="4" height="1" fill="#e0342a"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="1" height="1" fill="#7a4a21"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="2" height="1" fill="#e0342a"/><rect x="7" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="1" height="1" fill="#7a4a21"/><rect x="4" y="6" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#7a4a21"/><rect x="4" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="1" height="1" fill="#7a4a21"/><rect x="4" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#7a4a21"/><rect x="4" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="1" height="1" fill="#7a4a21"/><rect x="4" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#7a4a21"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="12" width="1" height="1" fill="#7a4a21"/><rect x="4" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="13" width="5" height="1" fill="#1b1e2a"/></svg>', "rescue": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="0" width="4" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="4" height="1" fill="#f3c99b"/><rect x="10" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#f3c99b"/><rect x="7" y="2" width="1" height="1" fill="#3b2f2f"/><rect x="8" y="2" width="1" height="1" fill="#f3c99b"/><rect x="9" y="2" width="1" height="1" fill="#3b2f2f"/><rect x="10" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="4" height="1" fill="#f3c99b"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="2" height="1" fill="#f3c99b"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="4" height="1" fill="#38bdf8"/><rect x="10" y="5" width="3" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="2" height="1" fill="#38bdf8"/><rect x="5" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="4" height="1" fill="#38bdf8"/><rect x="10" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="6" width="2" height="1" fill="#38bdf8"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#38bdf8"/><rect x="4" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="7" width="2" height="1" fill="#38bdf8"/><rect x="9" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="7" width="1" height="1" fill="#38bdf8"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="4" height="1" fill="#38bdf8"/><rect x="10" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="4" height="1" fill="#38bdf8"/><rect x="10" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="10" width="6" height="1" fill="#1b1e2a"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="11" width="2" height="1" fill="#4a2c12"/><rect x="7" y="11" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="11" width="2" height="1" fill="#4a2c12"/><rect x="11" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="1" height="1" fill="#4a2c12"/><rect x="6" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="12" width="1" height="1" fill="#4a2c12"/><rect x="11" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="1" height="1" fill="#4a2c12"/><rect x="6" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="13" width="1" height="1" fill="#4a2c12"/><rect x="11" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="14" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="14" width="1" height="1" fill="#4a2c12"/><rect x="6" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="14" width="1" height="1" fill="#4a2c12"/><rect x="11" y="14" width="2" height="1" fill="#1b1e2a"/></svg>', "torch": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#ffe29a"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#ffe29a"/><rect x="7" y="2" width="2" height="1" fill="#f59e0b"/><rect x="9" y="2" width="1" height="1" fill="#ffe29a"/><rect x="10" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="1" height="1" fill="#f59e0b"/><rect x="7" y="3" width="2" height="1" fill="#ffe29a"/><rect x="9" y="3" width="1" height="1" fill="#f59e0b"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="2" height="1" fill="#f59e0b"/><rect x="7" y="4" width="2" height="1" fill="#ffe29a"/><rect x="9" y="4" width="2" height="1" fill="#f59e0b"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="1" height="1" fill="#f59e0b"/><rect x="6" y="5" width="1" height="1" fill="#e0342a"/><rect x="7" y="5" width="2" height="1" fill="#ffe29a"/><rect x="9" y="5" width="1" height="1" fill="#e0342a"/><rect x="10" y="5" width="1" height="1" fill="#f59e0b"/><rect x="11" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="1" height="1" fill="#f59e0b"/><rect x="7" y="6" width="2" height="1" fill="#e0342a"/><rect x="9" y="6" width="1" height="1" fill="#f59e0b"/><rect x="10" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="4" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="8" width="2" height="1" fill="#7a4a21"/><rect x="9" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="4" height="1" fill="#7a4a21"/><rect x="10" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="2" height="1" fill="#7a4a21"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="11" width="2" height="1" fill="#7a4a21"/><rect x="9" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="2" height="1" fill="#7a4a21"/><rect x="9" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="2" height="1" fill="#1b1e2a"/><rect x="7" y="13" width="2" height="1" fill="#7a4a21"/><rect x="9" y="13" width="2" height="1" fill="#1b1e2a"/></svg>', "gate": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="0" width="12" height="1" fill="#1b1e2a"/><rect x="1" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="1" width="12" height="1" fill="#d7deeb"/><rect x="14" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#d7deeb"/><rect x="3" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="2" width="8" height="1" fill="#d7deeb"/><rect x="12" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="2" width="1" height="1" fill="#d7deeb"/><rect x="14" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#d7deeb"/><rect x="3" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="3" width="2" height="1" fill="#1b1e2a"/><rect x="12" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="3" width="1" height="1" fill="#d7deeb"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#d7deeb"/><rect x="3" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="1" height="1" fill="#4a2c12"/><rect x="7" y="4" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="4" width="1" height="1" fill="#4a2c12"/><rect x="10" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="4" width="1" height="1" fill="#d7deeb"/><rect x="14" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="1" height="1" fill="#d7deeb"/><rect x="3" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="1" height="1" fill="#4a2c12"/><rect x="7" y="5" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="5" width="1" height="1" fill="#4a2c12"/><rect x="10" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="5" width="1" height="1" fill="#d7deeb"/><rect x="14" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#d7deeb"/><rect x="3" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="1" height="1" fill="#4a2c12"/><rect x="7" y="6" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="6" width="1" height="1" fill="#4a2c12"/><rect x="10" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="6" width="1" height="1" fill="#d7deeb"/><rect x="14" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#d7deeb"/><rect x="3" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="1" height="1" fill="#4a2c12"/><rect x="7" y="7" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="7" width="1" height="1" fill="#4a2c12"/><rect x="10" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="7" width="1" height="1" fill="#d7deeb"/><rect x="14" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#d7deeb"/><rect x="3" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="1" height="1" fill="#4a2c12"/><rect x="7" y="8" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="8" width="1" height="1" fill="#4a2c12"/><rect x="10" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="8" width="1" height="1" fill="#d7deeb"/><rect x="14" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#d7deeb"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="1" height="1" fill="#4a2c12"/><rect x="7" y="9" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="9" width="1" height="1" fill="#4a2c12"/><rect x="10" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="9" width="1" height="1" fill="#d7deeb"/><rect x="14" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#d7deeb"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="10" width="1" height="1" fill="#4a2c12"/><rect x="7" y="10" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="10" width="1" height="1" fill="#4a2c12"/><rect x="10" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="10" width="1" height="1" fill="#d7deeb"/><rect x="14" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#d7deeb"/><rect x="3" y="11" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="1" height="1" fill="#4a2c12"/><rect x="7" y="11" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="11" width="1" height="1" fill="#4a2c12"/><rect x="10" y="11" width="3" height="1" fill="#1b1e2a"/><rect x="13" y="11" width="1" height="1" fill="#d7deeb"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="12" height="1" fill="#d7deeb"/><rect x="14" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="13" width="12" height="1" fill="#1b1e2a"/></svg>', "valve": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#e0342a"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#e0342a"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="2" width="2" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="2" height="1" fill="#e0342a"/><rect x="4" y="3" width="3" height="1" fill="#1b1e2a"/><rect x="7" y="3" width="2" height="1" fill="#e0342a"/><rect x="9" y="3" width="3" height="1" fill="#1b1e2a"/><rect x="12" y="3" width="2" height="1" fill="#e0342a"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="2" height="1" fill="#e0342a"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="2" height="1" fill="#e0342a"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="2" height="1" fill="#e0342a"/><rect x="14" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="5" width="2" height="1" fill="#e0342a"/><rect x="9" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="5" width="2" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="4" height="1" fill="#e0342a"/><rect x="10" y="6" width="3" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="4" height="1" fill="#e0342a"/><rect x="7" y="7" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="7" width="4" height="1" fill="#e0342a"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="4" height="1" fill="#e0342a"/><rect x="7" y="8" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="8" width="4" height="1" fill="#e0342a"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="4" height="1" fill="#e0342a"/><rect x="10" y="9" width="3" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="2" height="1" fill="#e0342a"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="10" width="2" height="1" fill="#1b1e2a"/><rect x="1" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="2" height="1" fill="#e0342a"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="11" width="2" height="1" fill="#e0342a"/><rect x="9" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="11" width="2" height="1" fill="#e0342a"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="2" height="1" fill="#e0342a"/><rect x="4" y="12" width="3" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="2" height="1" fill="#e0342a"/><rect x="9" y="12" width="3" height="1" fill="#1b1e2a"/><rect x="12" y="12" width="2" height="1" fill="#e0342a"/><rect x="14" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="13" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="13" width="2" height="1" fill="#e0342a"/><rect x="9" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="13" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="14" width="2" height="1" fill="#e0342a"/><rect x="9" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="15" width="2" height="1" fill="#1b1e2a"/></svg>', "snow": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="1" width="1" height="1" fill="#38bdf8"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#38bdf8"/><rect x="3" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="2" width="1" height="1" fill="#38bdf8"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="2" width="1" height="1" fill="#38bdf8"/><rect x="15" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="3" width="1" height="1" fill="#38bdf8"/><rect x="4" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="3" width="1" height="1" fill="#38bdf8"/><rect x="9" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="3" width="1" height="1" fill="#38bdf8"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#38bdf8"/><rect x="5" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="4" width="1" height="1" fill="#38bdf8"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="1" height="1" fill="#38bdf8"/><rect x="13" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="5" width="1" height="1" fill="#38bdf8"/><rect x="6" y="5" width="2" height="1" fill="#1b1e2a"/><rect x="8" y="5" width="1" height="1" fill="#38bdf8"/><rect x="9" y="5" width="2" height="1" fill="#1b1e2a"/><rect x="11" y="5" width="1" height="1" fill="#38bdf8"/><rect x="12" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="5" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="3" height="1" fill="#38bdf8"/><rect x="9" y="6" width="5" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="6" height="1" fill="#38bdf8"/><rect x="7" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="7" width="6" height="1" fill="#38bdf8"/><rect x="14" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="5" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="3" height="1" fill="#38bdf8"/><rect x="9" y="8" width="5" height="1" fill="#1b1e2a"/><rect x="4" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="1" height="1" fill="#38bdf8"/><rect x="6" y="9" width="2" height="1" fill="#1b1e2a"/><rect x="8" y="9" width="1" height="1" fill="#38bdf8"/><rect x="9" y="9" width="2" height="1" fill="#1b1e2a"/><rect x="11" y="9" width="1" height="1" fill="#38bdf8"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="1" height="1" fill="#38bdf8"/><rect x="5" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="10" width="1" height="1" fill="#38bdf8"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="10" width="1" height="1" fill="#38bdf8"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#38bdf8"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="11" width="1" height="1" fill="#38bdf8"/><rect x="9" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="11" width="1" height="1" fill="#38bdf8"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="1" height="1" fill="#38bdf8"/><rect x="3" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="12" width="1" height="1" fill="#38bdf8"/><rect x="9" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="12" width="1" height="1" fill="#38bdf8"/><rect x="15" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="13" width="1" height="1" fill="#38bdf8"/><rect x="9" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="14" width="2" height="1" fill="#1b1e2a"/></svg>', "crystal": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#38bdf8"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#38bdf8"/><rect x="7" y="2" width="2" height="1" fill="#ffffff"/><rect x="9" y="2" width="1" height="1" fill="#38bdf8"/><rect x="10" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="1" height="1" fill="#38bdf8"/><rect x="6" y="3" width="1" height="1" fill="#ffffff"/><rect x="7" y="3" width="3" height="1" fill="#38bdf8"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#38bdf8"/><rect x="5" y="4" width="1" height="1" fill="#ffffff"/><rect x="6" y="4" width="5" height="1" fill="#38bdf8"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="6" height="1" fill="#38bdf8"/><rect x="10" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="8" height="1" fill="#38bdf8"/><rect x="11" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#1473c9"/><rect x="4" y="7" width="6" height="1" fill="#38bdf8"/><rect x="10" y="7" width="1" height="1" fill="#1473c9"/><rect x="11" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="8" width="1" height="1" fill="#1473c9"/><rect x="5" y="8" width="4" height="1" fill="#38bdf8"/><rect x="9" y="8" width="1" height="1" fill="#1473c9"/><rect x="10" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="9" width="2" height="1" fill="#1473c9"/><rect x="6" y="9" width="2" height="1" fill="#38bdf8"/><rect x="8" y="9" width="2" height="1" fill="#1473c9"/><rect x="10" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="10" width="4" height="1" fill="#1473c9"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="11" width="4" height="1" fill="#1473c9"/><rect x="9" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="12" width="2" height="1" fill="#1473c9"/><rect x="8" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="13" width="2" height="1" fill="#1b1e2a"/></svg>', "cannon": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="10" y="1" width="4" height="1" fill="#1b1e2a"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="2" width="4" height="1" fill="#d7deeb"/><rect x="14" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="3" width="2" height="1" fill="#d7deeb"/><rect x="11" y="3" width="3" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="4" width="2" height="1" fill="#d7deeb"/><rect x="10" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="5" height="1" fill="#1b1e2a"/><rect x="7" y="5" width="2" height="1" fill="#d7deeb"/><rect x="9" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="6" height="1" fill="#d7deeb"/><rect x="8" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="2" height="1" fill="#d7deeb"/><rect x="3" y="7" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="7" width="2" height="1" fill="#d7deeb"/><rect x="7" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="7" width="3" height="1" fill="#1b1e2a"/><rect x="0" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#d7deeb"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="1" height="1" fill="#d7deeb"/><rect x="7" y="8" width="2" height="1" fill="#1b1e2a"/><rect x="9" y="8" width="3" height="1" fill="#e0342a"/><rect x="12" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="1" height="1" fill="#d7deeb"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="1" height="1" fill="#d7deeb"/><rect x="7" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="9" width="4" height="1" fill="#e0342a"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="10" width="6" height="1" fill="#1b1e2a"/><rect x="8" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="10" width="2" height="1" fill="#e0342a"/><rect x="11" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="11" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="12" width="3" height="1" fill="#1b1e2a"/></svg>', "shield": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="0" width="12" height="1" fill="#1b1e2a"/><rect x="1" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="1" width="12" height="1" fill="#d7deeb"/><rect x="14" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#d7deeb"/><rect x="3" y="2" width="10" height="1" fill="#38bdf8"/><rect x="13" y="2" width="1" height="1" fill="#d7deeb"/><rect x="14" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#d7deeb"/><rect x="3" y="3" width="3" height="1" fill="#38bdf8"/><rect x="6" y="3" width="4" height="1" fill="#1b1e2a"/><rect x="10" y="3" width="3" height="1" fill="#38bdf8"/><rect x="13" y="3" width="1" height="1" fill="#d7deeb"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#d7deeb"/><rect x="3" y="4" width="2" height="1" fill="#38bdf8"/><rect x="5" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="4" height="1" fill="#ffd94d"/><rect x="10" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="2" height="1" fill="#38bdf8"/><rect x="13" y="4" width="1" height="1" fill="#d7deeb"/><rect x="14" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="1" height="1" fill="#d7deeb"/><rect x="3" y="5" width="2" height="1" fill="#38bdf8"/><rect x="5" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="4" height="1" fill="#ffd94d"/><rect x="10" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="5" width="2" height="1" fill="#38bdf8"/><rect x="13" y="5" width="1" height="1" fill="#d7deeb"/><rect x="14" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#d7deeb"/><rect x="3" y="6" width="3" height="1" fill="#38bdf8"/><rect x="6" y="6" width="4" height="1" fill="#1b1e2a"/><rect x="10" y="6" width="3" height="1" fill="#38bdf8"/><rect x="13" y="6" width="1" height="1" fill="#d7deeb"/><rect x="14" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#d7deeb"/><rect x="4" y="7" width="8" height="1" fill="#38bdf8"/><rect x="12" y="7" width="1" height="1" fill="#d7deeb"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="1" height="1" fill="#d7deeb"/><rect x="4" y="8" width="8" height="1" fill="#38bdf8"/><rect x="12" y="8" width="1" height="1" fill="#d7deeb"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="9" width="1" height="1" fill="#d7deeb"/><rect x="5" y="9" width="6" height="1" fill="#38bdf8"/><rect x="11" y="9" width="1" height="1" fill="#d7deeb"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="10" width="1" height="1" fill="#d7deeb"/><rect x="6" y="10" width="4" height="1" fill="#38bdf8"/><rect x="10" y="10" width="1" height="1" fill="#d7deeb"/><rect x="11" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="1" height="1" fill="#d7deeb"/><rect x="7" y="11" width="2" height="1" fill="#38bdf8"/><rect x="9" y="11" width="1" height="1" fill="#d7deeb"/><rect x="10" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="12" width="2" height="1" fill="#d7deeb"/><rect x="9" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="13" width="2" height="1" fill="#1b1e2a"/></svg>', "orb": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="0" width="6" height="1" fill="#1b1e2a"/><rect x="3" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="6" height="1" fill="#8b5cf6"/><rect x="11" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="2" height="1" fill="#8b5cf6"/><rect x="5" y="2" width="2" height="1" fill="#ffffff"/><rect x="7" y="2" width="6" height="1" fill="#8b5cf6"/><rect x="13" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#8b5cf6"/><rect x="3" y="3" width="2" height="1" fill="#ffffff"/><rect x="5" y="3" width="9" height="1" fill="#8b5cf6"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#8b5cf6"/><rect x="3" y="4" width="1" height="1" fill="#ffffff"/><rect x="4" y="4" width="4" height="1" fill="#8b5cf6"/><rect x="8" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="4" width="5" height="1" fill="#8b5cf6"/><rect x="14" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="6" height="1" fill="#8b5cf6"/><rect x="7" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="5" width="7" height="1" fill="#8b5cf6"/><rect x="15" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="5" height="1" fill="#8b5cf6"/><rect x="6" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="6" width="8" height="1" fill="#8b5cf6"/><rect x="15" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="4" height="1" fill="#8b5cf6"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="8" height="1" fill="#8b5cf6"/><rect x="14" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="2" height="1" fill="#8b5cf6"/><rect x="4" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="8" width="7" height="1" fill="#8b5cf6"/><rect x="12" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="10" height="1" fill="#8b5cf6"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="8" height="1" fill="#8b5cf6"/><rect x="11" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="11" width="4" height="1" fill="#8b5cf6"/><rect x="9" y="11" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="6" height="1" fill="#1b1e2a"/><rect x="4" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="6" height="1" fill="#ffd94d"/><rect x="11" y="13" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="14" width="8" height="1" fill="#ffd94d"/><rect x="12" y="14" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="15" width="8" height="1" fill="#1b1e2a"/></svg>', "coin": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="0" width="6" height="1" fill="#1b1e2a"/><rect x="3" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="6" height="1" fill="#ffd94d"/><rect x="11" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="2" height="1" fill="#ffd94d"/><rect x="5" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="4" height="1" fill="#ffd94d"/><rect x="10" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="2" width="2" height="1" fill="#ffd94d"/><rect x="13" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="2" height="1" fill="#ffd94d"/><rect x="4" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="3" width="2" height="1" fill="#ffd94d"/><rect x="9" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="3" width="2" height="1" fill="#ffd94d"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#ffd94d"/><rect x="3" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="2" height="1" fill="#ffd94d"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="4" width="1" height="1" fill="#ffd94d"/><rect x="14" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#ffd94d"/><rect x="2" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="5" width="2" height="1" fill="#ffd94d"/><rect x="9" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="5" width="1" height="1" fill="#ffd94d"/><rect x="15" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#ffd94d"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="6" width="2" height="1" fill="#ffd94d"/><rect x="9" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="6" width="1" height="1" fill="#ffd94d"/><rect x="15" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="1" height="1" fill="#ffd94d"/><rect x="2" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="7" width="2" height="1" fill="#ffd94d"/><rect x="9" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="7" width="1" height="1" fill="#ffd94d"/><rect x="15" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#ffd94d"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="8" width="2" height="1" fill="#ffd94d"/><rect x="9" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="8" width="1" height="1" fill="#ffd94d"/><rect x="15" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#ffd94d"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="9" width="2" height="1" fill="#ffd94d"/><rect x="9" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="9" width="1" height="1" fill="#ffd94d"/><rect x="14" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="2" height="1" fill="#ffd94d"/><rect x="4" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="2" height="1" fill="#ffd94d"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="10" width="2" height="1" fill="#ffd94d"/><rect x="14" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="2" height="1" fill="#ffd94d"/><rect x="5" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="4" height="1" fill="#ffd94d"/><rect x="10" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="11" width="2" height="1" fill="#ffd94d"/><rect x="13" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="12" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="6" height="1" fill="#ffd94d"/><rect x="11" y="12" width="2" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="6" height="1" fill="#1b1e2a"/></svg>', "star": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="1" width="2" height="1" fill="#ffe29a"/><rect x="9" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#ffe29a"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="3" width="5" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="4" height="1" fill="#ffe29a"/><rect x="10" y="3" width="5" height="1" fill="#1b1e2a"/><rect x="0" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="14" height="1" fill="#ffe29a"/><rect x="15" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="12" height="1" fill="#ffe29a"/><rect x="14" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="10" height="1" fill="#ffe29a"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="7" width="8" height="1" fill="#ffe29a"/><rect x="12" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="8" width="6" height="1" fill="#ffe29a"/><rect x="11" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="9" width="2" height="1" fill="#ffe29a"/><rect x="6" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="9" width="2" height="1" fill="#ffe29a"/><rect x="9" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="9" width="2" height="1" fill="#ffe29a"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="2" height="1" fill="#ffe29a"/><rect x="5" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="2" height="1" fill="#1b1e2a"/><rect x="10" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="10" width="2" height="1" fill="#ffe29a"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="11" width="2" height="1" fill="#ffe29a"/><rect x="4" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="11" width="2" height="1" fill="#ffe29a"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="2" height="1" fill="#ffe29a"/><rect x="3" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="12" width="2" height="1" fill="#ffe29a"/><rect x="15" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="13" width="2" height="1" fill="#1b1e2a"/><rect x="14" y="13" width="2" height="1" fill="#1b1e2a"/></svg>', "mountain": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#ffffff"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="4" height="1" fill="#ffffff"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="4" width="1" height="1" fill="#ffffff"/><rect x="6" y="4" width="4" height="1" fill="#d7deeb"/><rect x="10" y="4" width="1" height="1" fill="#ffffff"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="8" height="1" fill="#d7deeb"/><rect x="12" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="6" width="2" height="1" fill="#d7deeb"/><rect x="5" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="4" height="1" fill="#d7deeb"/><rect x="10" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="6" width="2" height="1" fill="#d7deeb"/><rect x="13" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="3" height="1" fill="#d7deeb"/><rect x="5" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="7" height="1" fill="#d7deeb"/><rect x="13" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="4" height="1" fill="#d7deeb"/><rect x="5" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="8" height="1" fill="#d7deeb"/><rect x="14" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="3" height="1" fill="#d7deeb"/><rect x="4" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="9" width="4" height="1" fill="#d7deeb"/><rect x="9" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="9" width="4" height="1" fill="#d7deeb"/><rect x="14" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="10" width="2" height="1" fill="#d7deeb"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="6" height="1" fill="#d7deeb"/><rect x="10" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="10" width="3" height="1" fill="#d7deeb"/><rect x="14" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="11" width="1" height="1" fill="#d7deeb"/><rect x="2" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="8" height="1" fill="#d7deeb"/><rect x="11" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="11" width="2" height="1" fill="#d7deeb"/><rect x="14" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="12" width="2" height="1" fill="#1b1e2a"/><rect x="2" y="12" width="11" height="1" fill="#d7deeb"/><rect x="13" y="12" width="2" height="1" fill="#1b1e2a"/><rect x="0" y="13" width="16" height="1" fill="#1b1e2a"/></svg>', "volcano": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="0" width="6" height="1" fill="#1b1e2a"/><rect x="4" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="1" width="2" height="1" fill="#e0342a"/><rect x="7" y="1" width="2" height="1" fill="#ffe29a"/><rect x="9" y="1" width="2" height="1" fill="#e0342a"/><rect x="11" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="2" width="2" height="1" fill="#e0342a"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#ffe29a"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="2" width="2" height="1" fill="#e0342a"/><rect x="12" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="3" width="2" height="1" fill="#4a2c12"/><rect x="5" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="3" width="4" height="1" fill="#e0342a"/><rect x="10" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="3" width="2" height="1" fill="#4a2c12"/><rect x="13" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="4" width="1" height="1" fill="#4a2c12"/><rect x="4" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="2" height="1" fill="#ffe29a"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="4" width="1" height="1" fill="#4a2c12"/><rect x="13" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="2" height="1" fill="#4a2c12"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="5" width="2" height="1" fill="#e0342a"/><rect x="9" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="5" width="2" height="1" fill="#4a2c12"/><rect x="14" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="6" width="1" height="1" fill="#4a2c12"/><rect x="3" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="6" width="2" height="1" fill="#ffe29a"/><rect x="9" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="6" width="1" height="1" fill="#4a2c12"/><rect x="14" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="2" height="1" fill="#4a2c12"/><rect x="3" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="7" width="2" height="1" fill="#e0342a"/><rect x="9" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="7" width="2" height="1" fill="#4a2c12"/><rect x="15" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#4a2c12"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="8" width="2" height="1" fill="#ffe29a"/><rect x="9" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="8" width="1" height="1" fill="#4a2c12"/><rect x="15" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="9" width="2" height="1" fill="#4a2c12"/><rect x="3" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="9" width="2" height="1" fill="#e0342a"/><rect x="9" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="9" width="2" height="1" fill="#4a2c12"/><rect x="15" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="10" width="1" height="1" fill="#4a2c12"/><rect x="2" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="6" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="10" width="2" height="1" fill="#ffe29a"/><rect x="9" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="10" width="1" height="1" fill="#4a2c12"/><rect x="15" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="11" width="2" height="1" fill="#4a2c12"/><rect x="3" y="11" width="3" height="1" fill="#1b1e2a"/><rect x="6" y="11" width="4" height="1" fill="#e0342a"/><rect x="10" y="11" width="3" height="1" fill="#1b1e2a"/><rect x="13" y="11" width="2" height="1" fill="#4a2c12"/><rect x="15" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="12" width="14" height="1" fill="#4a2c12"/><rect x="15" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="13" width="16" height="1" fill="#1b1e2a"/></svg>', "check": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="14" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="13" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="1" width="1" height="1" fill="#ffe29a"/><rect x="15" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="13" y="2" width="2" height="1" fill="#ffe29a"/><rect x="15" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="12" y="3" width="2" height="1" fill="#ffe29a"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="4" width="2" height="1" fill="#1b1e2a"/><rect x="10" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="11" y="4" width="2" height="1" fill="#ffe29a"/><rect x="13" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="5" width="2" height="1" fill="#ffe29a"/><rect x="4" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="5" width="2" height="1" fill="#ffe29a"/><rect x="12" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="4" height="1" fill="#ffe29a"/><rect x="5" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="8" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="9" y="6" width="2" height="1" fill="#ffe29a"/><rect x="11" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="5" height="1" fill="#ffe29a"/><rect x="6" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="7" width="2" height="1" fill="#ffe29a"/><rect x="9" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="6" height="1" fill="#ffe29a"/><rect x="8" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="4" height="1" fill="#ffe29a"/><rect x="7" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="2" height="1" fill="#ffe29a"/><rect x="6" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="11" width="2" height="1" fill="#1b1e2a"/></svg>', "hand": '<svg class="pix" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="7" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="10" y="0" width="2" height="1" fill="#1b1e2a"/><rect x="3" y="1" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="1" width="2" height="1" fill="#f3c99b"/><rect x="6" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="8" y="1" width="2" height="1" fill="#f3c99b"/><rect x="10" y="1" width="2" height="1" fill="#1b1e2a"/><rect x="12" y="1" width="1" height="1" fill="#f3c99b"/><rect x="3" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="2" width="2" height="1" fill="#f3c99b"/><rect x="6" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="2" width="2" height="1" fill="#f3c99b"/><rect x="9" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="2" width="2" height="1" fill="#f3c99b"/><rect x="12" y="2" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="3" width="2" height="1" fill="#f3c99b"/><rect x="6" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="3" width="2" height="1" fill="#f3c99b"/><rect x="9" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="3" width="2" height="1" fill="#f3c99b"/><rect x="12" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="14" y="3" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="4" width="3" height="1" fill="#1b1e2a"/><rect x="4" y="4" width="2" height="1" fill="#f3c99b"/><rect x="6" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="7" y="4" width="2" height="1" fill="#f3c99b"/><rect x="9" y="4" width="1" height="1" fill="#1b1e2a"/><rect x="10" y="4" width="2" height="1" fill="#f3c99b"/><rect x="12" y="4" width="2" height="1" fill="#1b1e2a"/><rect x="14" y="4" width="1" height="1" fill="#f3c99b"/><rect x="0" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="5" width="2" height="1" fill="#f3c99b"/><rect x="3" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="5" width="10" height="1" fill="#f3c99b"/><rect x="14" y="5" width="1" height="1" fill="#1b1e2a"/><rect x="0" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="6" width="2" height="1" fill="#f3c99b"/><rect x="3" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="6" width="10" height="1" fill="#f3c99b"/><rect x="14" y="6" width="1" height="1" fill="#1b1e2a"/><rect x="1" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="7" width="12" height="1" fill="#f3c99b"/><rect x="14" y="7" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="8" width="10" height="1" fill="#f3c99b"/><rect x="13" y="8" width="1" height="1" fill="#1b1e2a"/><rect x="2" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="9" width="10" height="1" fill="#f3c99b"/><rect x="13" y="9" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="10" width="8" height="1" fill="#f3c99b"/><rect x="12" y="10" width="1" height="1" fill="#1b1e2a"/><rect x="3" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="11" width="8" height="1" fill="#f3c99b"/><rect x="12" y="11" width="1" height="1" fill="#1b1e2a"/><rect x="4" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="12" width="6" height="1" fill="#f3c99b"/><rect x="11" y="12" width="1" height="1" fill="#1b1e2a"/><rect x="5" y="13" width="6" height="1" fill="#1b1e2a"/></svg>'};

const $ = id => document.getElementById(id);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
const rand = (a,b)=>a+Math.random()*(b-a);
const randi = (a,b)=>Math.floor(rand(a,b+1));
const dist2 = (ax,az,bx,bz)=>{const dx=ax-bx,dz=az-bz;return dx*dx+dz*dz;};
const angleLerp=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t;};

/* ---------------- Save (localStorage, versioned) ---------------- */
const DEFAULT_GEAR = {
  weapon:   {slot:'weapon',   name:'Kiếm Gỗ Tập Sự', rarity:0, power:10, dmg:6,  hp:0,  speed:0, enchant:null, color:'#b08954'},
  armor:    {slot:'armor',    name:'Giáp Da Thường', rarity:0, power:10, dmg:0,  hp:20, speed:0, enchant:null, color:'#7a5230'},
  artifact: {slot:'artifact', name:'Bùa Đá Nhỏ',     rarity:0, power:8,  dmg:2,  hp:10, speed:0, enchant:null, color:'#9aa7c2'},
};
function defaultSave(){return {version:1, unlocked:1, level:1, xp:0, coins:0, potions:3,
  gear:JSON.parse(JSON.stringify(DEFAULT_GEAR)), cleared:[false,false,false], weaponUp:0};}
let save = defaultSave();
try{
  const raw = localStorage.getItem(SAVE_KEY);
  if(raw){ const s = JSON.parse(raw); if(s && s.version===1) save = Object.assign(defaultSave(), s); }
}catch(e){}
function persist(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }catch(e){} }

/* ---------------- Âm thanh tổng hợp WebAudio ---------------- */
let AC=null;
function audio(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(AC && AC.state==='suspended') AC.resume(); return AC; }
function tone(freq,dur,type='square',vol=0.12,slideTo=null,delay=0){
  const ac=audio(); if(!ac) return;
  const t=ac.currentTime+delay, o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t+dur+0.02);
}
function noiseBurst(dur=0.15,vol=0.15,freq=900,delay=0){
  const ac=audio(); if(!ac) return;
  const t=ac.currentTime+delay, len=Math.floor(ac.sampleRate*dur);
  const buf=ac.createBuffer(1,len,ac.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=ac.createBufferSource(); src.buffer=buf;
  const f=ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=freq;
  const g=ac.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  src.connect(f).connect(g).connect(ac.destination); src.start(t);
}
const SFX = {
  swing:()=>noiseBurst(0.09,0.07,2600),
  hit:()=>{noiseBurst(0.08,0.14,1100);tone(160,0.08,'square',0.08,70);},
  crit:()=>{tone(880,0.12,'square',0.12,1400);noiseBurst(0.1,0.12,2000);},
  hurt:()=>tone(220,0.16,'sawtooth',0.13,90),
  die:()=>tone(320,0.45,'sawtooth',0.12,40),
  coin:()=>{tone(1320,0.07,'square',0.08);tone(1760,0.12,'square',0.08,null,0.06);},
  loot:()=>{[660,880,1100,1320].forEach((f,i)=>tone(f,0.14,'triangle',0.13,null,i*0.08));},
  chest:()=>{tone(392,0.15,'triangle',0.14);tone(523,0.15,'triangle',0.14,null,0.1);tone(659,0.25,'triangle',0.14,null,0.2);},
  door:()=>{noiseBurst(0.5,0.16,300);tone(70,0.5,'sine',0.2,45);},
  fire:()=>{noiseBurst(0.3,0.14,700);tone(300,0.3,'sawtooth',0.06,80);},
  boom:()=>{noiseBurst(0.45,0.28,420);tone(90,0.45,'sine',0.28,35);},
  heal:()=>{[523,659,784].forEach((f,i)=>tone(f,0.18,'sine',0.12,null,i*0.09));},
  roll:()=>noiseBurst(0.16,0.06,900),
  shoot:()=>tone(1200,0.1,'square',0.05,500),
  levelup:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,0.22,'triangle',0.14,null,i*0.11));},
  slam:()=>{noiseBurst(0.4,0.3,350);tone(65,0.4,'sine',0.3,30);},
  roar:()=>{tone(110,0.7,'sawtooth',0.2,55);tone(165,0.7,'sawtooth',0.12,70,0.05);noiseBurst(0.6,0.1,500);},
  portal:()=>{[440,554,659,880].forEach((f,i)=>tone(f,0.3,'sine',0.1,null,i*0.1));},
};

/* ---------------- Texture pixel thủ tục (canvas) ---------------- */
function makeTex(size, draw){
  const c=document.createElement('canvas'); c.width=c.height=size;
  draw(c.getContext('2d'), size);
  const t=new THREE.CanvasTexture(c);
  t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestMipmapLinearFilter;
  t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}
let seed=7; const srnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
function speckle(ctx,s,colors,n=260,px=4){
  for(let i=0;i<n;i++){ ctx.fillStyle=colors[Math.floor(srnd()*colors.length)];
    ctx.fillRect(Math.floor(srnd()*(s/px))*px, Math.floor(srnd()*(s/px))*px, px, px); }
}
function brickTex(base,mortar,hi,lo,extra){
  return makeTex(64,(ctx,s)=>{
    ctx.fillStyle=mortar; ctx.fillRect(0,0,s,s);
    const bh=16,bw=32;
    for(let r=0;r<s/bh;r++) for(let cx=-1;cx<3;cx++){
      const x=cx*bw+(r%2?bw/2:0), y=r*bh;
      ctx.fillStyle=base; ctx.fillRect(x+2,y+2,bw-4,bh-4);
      ctx.fillStyle=hi; ctx.fillRect(x+2,y+2,bw-4,3);
      ctx.fillStyle=lo; ctx.fillRect(x+2,y+bh-5,bw-4,3);
    }
    speckle(ctx,s,[hi,lo,mortar],150,4);
    if(extra) extra(ctx,s);
    const gr=ctx.createLinearGradient(0,s*0.45,0,s);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,0.42)');
    ctx.fillStyle=gr; ctx.fillRect(0,0,s,s);
    ctx.fillStyle='rgba(255,255,255,0.16)'; ctx.fillRect(0,0,s,3);
  });
}
function tileTex(base,line,hi,lo,extra){
  return makeTex(64,(ctx,s)=>{
    ctx.fillStyle=base; ctx.fillRect(0,0,s,s);
    speckle(ctx,s,[hi,lo,base],320,4);
    ctx.fillStyle=line;
    ctx.fillRect(0,0,s,5); ctx.fillRect(0,s-5,s,5); ctx.fillRect(0,0,5,s); ctx.fillRect(s-5,0,5,s);
    ctx.fillRect(0,30,s,4); ctx.fillRect(30,0,4,s);
    ctx.fillStyle='rgba(0,0,0,0.20)';
    ctx.fillRect(0,s-9,s,4); ctx.fillRect(s-9,0,4,s);
    if(extra) extra(ctx,s);
  });
}
function crackDraw(color,n=5){ return (ctx,s)=>{ ctx.strokeStyle=color; ctx.lineWidth=2;
  for(let i=0;i<n;i++){ let x=srnd()*s,y=srnd()*s; ctx.beginPath(); ctx.moveTo(x,y);
    for(let k=0;k<4;k++){ x+=(srnd()-0.5)*22; y+=(srnd()-0.5)*22; ctx.lineTo(x,y);} ctx.stroke(); } }; }
function mossDraw(color){ return (ctx,s)=>{ speckle(ctx,s,[color],90,4);
  for(let i=0;i<14;i++){ctx.fillStyle=color;const x=Math.floor(srnd()*16)*4;ctx.fillRect(x,0,4,4+Math.floor(srnd()*4)*4);} }; }
function glowCrackDraw(color){ return (ctx,s)=>{ ctx.strokeStyle=color; ctx.lineWidth=3;
  ctx.shadowColor=color; ctx.shadowBlur=6;
  for(let i=0;i<4;i++){ let x=srnd()*s,y=0; ctx.beginPath(); ctx.moveTo(x,y);
    while(y<s){ x+=(srnd()-0.5)*18; y+=10+srnd()*8; ctx.lineTo(x,y);} ctx.stroke(); } }; }


function segTheme(o){ return { fog:o.bg, fogNear:o.near||30, fogFar:o.far||62, bg:o.bg,
  hemiSky:o.hemiSky||0xeaf6ff, hemiGround:o.ground, hemiInt:o.hemi, sun:o.sun||0xfff3d0, sunInt:o.sunInt,
  torch:o.torch||0xffb347, carpet:o.path, carpetTrim:o.trim, caveTop:o.caveTop,
  leafBase:o.leaf, leafSpeck:o.leafSpeck, hazEmissive:o.hazEmissive||0x0a2a44, hazEmissiveInt:o.hazEmissiveInt??0.35,
  floor:()=>tileTex(o.floor,o.line,o.hi,o.lo,o.floorExtra?o.floorExtra():undefined),
  floorAlt:()=>tileTex(o.floor2,o.line,o.hi,o.lo,speckle2(o.hi)),
  floorSide:()=>makeTex(64,(c,sz)=>{ o.bands.forEach((b,i)=>{c.fillStyle=b;c.fillRect(0,i*11,sz,11);});
    speckle(c,sz,[o.hi,o.lo],200,4); }),
  wallSide:()=>brickTex(o.wall,o.mortar,o.wallHi,o.wallLo,o.wallExtra?o.wallExtra():undefined),
  wallTop:()=>tileTex(o.top,o.line,o.hi,o.lo,speckle2(o.hi)),
  pillar:()=>brickTex(o.pillar,o.mortar,o.wallHi,o.wallLo),
  door:()=>brickTex(o.door,o.mortar,o.pillar,o.wallLo,(c,s)=>{c.fillStyle=o.trim;c.fillRect(28,10,8,8);c.fillRect(28,46,8,8);}),
  hazardTop:()=>makeTex(64,(c,s)=>{ c.fillStyle=o.haz;c.fillRect(0,0,s,s);
    speckle(c,s,o.hazSpeck,380,4);
    if(o.hazCrack){ c.strokeStyle=o.hazCrack;c.lineWidth=2;
      for(let i=0;i<6;i++){let x=srnd()*s,y=srnd()*s;c.beginPath();c.moveTo(x,y);
        for(let k=0;k<3;k++){x+=(srnd()-0.5)*26;y+=(srnd()-0.5)*26;c.lineTo(x,y);}c.stroke();} }
    if(o.hazGlow) glowCrackDraw(o.hazGlow)(c,s); }),
  hazardSide:()=>brickTex(o.hazSide,o.mortar,o.haz,o.wallLo),
}; }
const THEMES = {
  ruins:{ fog:0x9fd4e8, fogNear:34, fogFar:70, bg:0x87c5e0, hemiSky:0xeaf6ff, hemiGround:0x4a6b3a, hemiInt:0.95,
    sun:0xfff3d0, sunInt:1.7, torch:0xffb347, carpet:'#e3c07e', carpetTrim:'#6b4a26',
    floor:()=>makeTex(64,(c,sz)=>{ c.fillStyle='#5da244';c.fillRect(0,0,sz,sz);
      speckle(c,sz,['#6db554','#4c8a38','#7cc464','#3f7a2e'],420,4);
      c.fillStyle='#8fe06a'; for(let i=0;i<40;i++){const x=Math.floor(srnd()*16)*4,y=Math.floor(srnd()*16)*4;c.fillRect(x,y,2,6);} }),
    floorAlt:()=>makeTex(64,(c,sz)=>{ c.fillStyle='#54963e';c.fillRect(0,0,sz,sz);
      speckle(c,sz,['#63a84c','#477f34','#71b558'],420,4); }),
    floorSide:()=>makeTex(64,(c,sz)=>{ c.fillStyle='#6b4a2a';c.fillRect(0,0,sz,sz);
      speckle(c,sz,['#7d5a34','#573c20','#8a6a42'],300,4);
      c.fillStyle='#5da244'; c.fillRect(0,0,sz,10); speckle(c,sz,['#6db554','#4c8a38'],60,4); }),
    wallSide:()=>brickTex('#7d8478','#454d44','#9aa294','#5c645a',mossDraw('#3f7a2e')),
    wallTop:()=>tileTex('#8a9284','#5c645a','#a8b0a2','#6e776c',mossDraw('#4c8a38')),
    pillar:()=>brickTex('#848c80','#4a524a','#a2aa9e','#646c62',mossDraw('#3f7a2e')),
    door:()=>brickTex('#5c645a','#2e352e','#788274','#454d44',(c,sz)=>{c.fillStyle='#d4af37';c.fillRect(28,10,8,8);c.fillRect(28,46,8,8);}),
    hazardTop:()=>makeTex(64,(c,sz)=>{ c.fillStyle='#2e7fc2';c.fillRect(0,0,sz,sz);
      speckle(c,sz,['#3f97d9','#256aa3','#63b3e8'],340,4);
      c.fillStyle='#bfe6ff'; for(let i=0;i<18;i++)c.fillRect(Math.floor(srnd()*14)*4,Math.floor(srnd()*16)*4,8,2); }),
    hazardSide:()=>brickTex('#1d4e73','#0f2f47','#2a6594','#173f5c'),
  },
  forge:{ fog:0x1c0f08, fogNear:26, fogFar:54, bg:0x170c06, hemiSky:0xffd9b0, hemiGround:0x3a2015, hemiInt:0.8,
    sun:0xffdfb0, sunInt:1.45, torch:0xff7a1a, carpet:'#d9b47e', carpetTrim:'#5c3a1a',
    floor:()=>tileTex('#4a4038','#2b241e','#63564a','#372f28',glowCrackDraw('#b45309')),
    floorAlt:()=>tileTex('#403730','#241d18','#574a3f','#2f2822',crackDraw('#1c1611',4)),
    floorSide:()=>makeTex(64,(c,sz)=>{ const bands=['#3a2e2a','#2a201e','#453832','#241a18','#3d2f28','#1c1412'];
      bands.forEach((b,i)=>{c.fillStyle=b;c.fillRect(0,i*11,sz,11);});
      speckle(c,sz,['#57463c','#17100e'],220,4);
      c.fillStyle='#f97316'; c.fillRect(0,30,sz,3); speckle(c,sz,['#fb923c'],40,4); }),
    wallSide:()=>brickTex('#54453a','#2a2019','#6f5c4c','#3a2f27',glowCrackDraw('#ea580c')),
    wallTop:()=>tileTex('#5c4c40','#362b22','#776452','#44382e',crackDraw('#2a2019',4)),
    pillar:()=>brickTex('#5f4f42','#332820','#7d6a58','#46392f',glowCrackDraw('#f97316')),
    door:()=>brickTex('#3d332b','#1c1510','#55463a','#2b211a',(c,s)=>{c.fillStyle='#f59e0b';c.fillRect(28,10,8,8);c.fillRect(28,46,8,8);}),
    hazardTop:()=>makeTex(64,(c,s)=>{ c.fillStyle='#c2410c';c.fillRect(0,0,s,s);
      speckle(c,s,['#f97316','#fb923c','#9a3412','#fbbf24'],420,4);
      c.fillStyle='#fde68a'; for(let i=0;i<26;i++)c.fillRect(Math.floor(srnd()*16)*4,Math.floor(srnd()*16)*4,4,4); }),
    hazardSide:()=>brickTex('#431407','#1f0a03','#5f1d08','#2f1004',glowCrackDraw('#f97316')),
  },
  frost:{ fog:0x0e1c2e, fogNear:27, fogFar:56, bg:0x0a1626, hemiSky:0xcfeaff, hemiGround:0x24344a, hemiInt:0.85,
    sun:0xe8f4ff, sunInt:1.55, torch:0x7dd3fc, carpet:'#a97c50', carpetTrim:'#4a3018',
    floor:()=>tileTex('#8fa8bc','#5d7488','#aec6d8','#72899e',crackDraw('#dbeafe',2)),
    floorAlt:()=>tileTex('#7f99ae','#50667a','#9db6c9','#637b90',speckle2('#e0f2fe')),
    floorSide:()=>makeTex(64,(c,sz)=>{ const bands=['#dbeafe','#9fd0ee','#6fa8cc','#4c7ea6','#33597a','#22425e'];
      bands.forEach((b,i)=>{c.fillStyle=b;c.fillRect(0,i*11,sz,11);});
      speckle(c,sz,['#ffffff','#7db8dd'],200,4); }),
    wallSide:()=>brickTex('#5b7d99','#31485e','#7a9cba','#425e77',speckle2('#bae6fd')),
    wallTop:()=>tileTex('#dbeafe','#9db8cc','#ffffff','#b8d2e6',speckle2('#ffffff')),
    pillar:()=>brickTex('#6d90ad','#3a546e','#8db0cc','#4e6d88',speckle2('#e0f2fe')),
    door:()=>brickTex('#33506e','#182c40','#46698c','#243c54',(c,s)=>{c.fillStyle='#7dd3fc';c.fillRect(28,10,8,8);c.fillRect(28,46,8,8);}),
    hazardTop:()=>makeTex(64,(c,s)=>{ c.fillStyle='#7dd3fc';c.fillRect(0,0,s,s);
      speckle(c,s,['#bae6fd','#e0f2fe','#38bdf8','#ffffff'],380,4);
      c.strokeStyle='#ffffff';c.lineWidth=2;for(let i=0;i<5;i++){let x=srnd()*s,y=srnd()*s;c.beginPath();c.moveTo(x,y);
        for(let k=0;k<3;k++){x+=(srnd()-0.5)*26;y+=(srnd()-0.5)*26;c.lineTo(x,y);}c.stroke();} }),
    hazardSide:()=>brickTex('#0369a1','#0c3a5c','#0284c7','#075985'),
  },
  hill:segTheme({bg:0x87c5e0,ground:0x4a6b3a,hemi:0.95,sunInt:1.7,path:'#e3c07e',trim:'#6b4a26',
    floor:'#62a83e',floor2:'#548f34',line:'#3f7a2e',hi:'#8fe06a',lo:'#477f34',caveTop:'#4c4a44',
    bands:['#6b4a2a','#573c20','#7d5a34','#4a3018','#63452a','#3d2812'],
    wall:'#7d8478',mortar:'#454d44',wallHi:'#9aa294',wallLo:'#5c645a',top:'#8a9284',pillar:'#848c80',door:'#5c645a',
    leaf:'#2f7a2e',leafSpeck:['#3f9a3a','#226622','#57b84a'],
    haz:'#3f8fd2',hazSide:'#1d4e73',hazSpeck:['#63b3e8','#256aa3','#bfe6ff'],wallExtra:()=>mossDraw('#3f7a2e')}),
  forest:segTheme({bg:0x6fae8a,ground:0x2f4a2a,hemi:0.9,sunInt:1.6,path:'#dec084',trim:'#5c4420',
    floor:'#4c8a3a',floor2:'#3f7530',line:'#2f5c24',hi:'#71b558',lo:'#35652a',caveTop:'#453830',
    bands:['#5d4020','#4a3018','#6b4a2a','#3d2812','#553a20','#33200e'],
    wall:'#6f7a6a',mortar:'#3d463c',wallHi:'#8a968a',wallLo:'#525c4e',top:'#7d8878',pillar:'#76826e',door:'#525c4e',
    leaf:'#256b25',leafSpeck:['#35853a','#1a4d1a','#4ca34c'],
    haz:'#3577b8',hazSide:'#1a4266',hazSpeck:['#5aa3d9','#256aa3','#bfe6ff'],wallExtra:()=>mossDraw('#2f6b2e')}),
  cave:segTheme({bg:0x0b0e16,near:22,far:48,ground:0x1c1e26,hemi:0.6,sunInt:1.0,path:'#cfc4a8',trim:'#3d3830',
    hemiSky:0xbdd7ee,sun:0xdfeaf5,torch:0xffb347,
    floor:'#5b5f6b',floor2:'#4c505c',line:'#33363f',hi:'#7d8290',lo:'#3d4049',caveTop:'#33363f',
    bands:['#4c505c','#3d4049','#5b5f6b','#2e313a','#454955','#262932'],
    wall:'#33363f',mortar:'#1a1c22',wallHi:'#4c505c',wallLo:'#262932',top:'#454955',pillar:'#3d4049',door:'#262932',
    leaf:'#2a3d2a',leafSpeck:['#354d35','#1e2e1e'],
    haz:'#10131c',hazSide:'#05070c',hazSpeck:['#1c2230','#262e42'],floorExtra:()=>crackDraw('#262932',4)}),
  lava:segTheme({bg:0x1c100c,near:24,far:52,ground:0x2a1a12,hemi:0.68,sunInt:1.25,path:'#d9b47e',trim:'#4a2c14',
    hemiSky:0xffd9b0,sun:0xffdfb0,torch:0xff7a1a,
    floor:'#4a4038',floor2:'#3d352e',line:'#2b241e',hi:'#63564a',lo:'#372f28',caveTop:'#33291f',
    bands:['#3a2e2a','#2a201e','#453832','#241a18','#3d2f28','#1c1412'],
    wall:'#2b2320',mortar:'#171210',wallHi:'#453832',wallLo:'#1f1917',top:'#3d332c',pillar:'#38302a',door:'#1f1917',
    leaf:'#5c2a1a',leafSpeck:['#7a3a20','#3d1c10','#a85a28'],
    haz:'#e85d04',hazSide:'#431407',hazSpeck:['#f97316','#fb923c','#431407'],hazGlow:'#fbbf24',
    hazEmissive:0xb33c00,hazEmissiveInt:0.9,floorExtra:()=>glowCrackDraw('#b45309'),wallExtra:()=>glowCrackDraw('#ea580c')}),
  forgeSeg:segTheme({bg:0x1a120e,near:24,far:52,ground:0x2a1e16,hemi:0.72,sunInt:1.35,path:'#e0ba82',trim:'#4a2c14',
    hemiSky:0xffd9b0,sun:0xffdfb0,torch:0xff8c2a,
    floor:'#5d5148',floor2:'#4e443c',line:'#332b24',hi:'#7d6c5c',lo:'#40382f',caveTop:'#3a302a',
    bands:['#453832','#352a26','#54453a','#2a201c','#4a3b32','#211916'],
    wall:'#332a26',mortar:'#1c1512',wallHi:'#54453a',wallLo:'#261e1a',top:'#4a3f36',pillar:'#46392f',door:'#261e1a',
    leaf:'#5c2a1a',leafSpeck:['#7a3a20','#3d1c10'],
    haz:'#dc2f02',hazSide:'#3d0f02',hazSpeck:['#f97316','#fb923c','#431407'],hazGlow:'#fbbf24',
    hazEmissive:0xb33c00,hazEmissiveInt:0.9,wallExtra:()=>glowCrackDraw('#ea580c')}),
  arena:segTheme({bg:0x140f1c,near:24,far:54,ground:0x241c2c,hemi:0.68,sunInt:1.3,path:'#dcb878',trim:'#3d2c14',
    hemiSky:0xe6d9ff,sun:0xffe9c4,torch:0xff8c2a,
    floor:'#453a4a',floor2:'#3a303f',line:'#241c2c',hi:'#5d4f63',lo:'#2e2633',caveTop:'#2e2633',
    bands:['#382e3d','#2a2230','#453a4a','#201926','#3d3242','#1a1420'],
    wall:'#241c2c',mortar:'#120d16',wallHi:'#453a4a',wallLo:'#1a1420',top:'#382e3d',pillar:'#33293a',door:'#1a1420',
    leaf:'#3d2a3d',leafSpeck:['#523a52','#2a1c2a'],
    haz:'#e85d04',hazSide:'#431407',hazSpeck:['#f97316','#fb923c','#431407'],hazGlow:'#fbbf24',
    hazEmissive:0xb33c00,hazEmissiveInt:0.9,floorExtra:()=>glowCrackDraw('#b45309')}),
  snow:segTheme({bg:0x87b5d9,ground:0x5d7488,hemi:0.95,sunInt:1.6,path:'#966f42',trim:'#4a3018',
    sun:0xe8f4ff,floor:'#e8eef4',floor2:'#dbe5ee',line:'#a9bccd',hi:'#ffffff',lo:'#c3d2e0',caveTop:'#8fa3b8',
    bands:['#e8eef4','#c9d9e8','#a9c2d8','#7fa3c0','#5d7f9e','#42617e'],
    wall:'#8fa3b8',mortar:'#5d7488',wallHi:'#b3c6d8',wallLo:'#72899e',top:'#f2f7fc',pillar:'#9db2c6',door:'#72899e',
    leaf:'#2e6b5e',leafSpeck:['#3a8a78','#1f5246','#dbeafe'],
    haz:'#7cc4e8',hazSide:'#3d7ca8',hazSpeck:['#bae6fd','#e0f2fe','#ffffff'],hazCrack:'#ffffff'}),
  pine:segTheme({bg:0x6f9a86,ground:0x2f4a3a,hemi:0.9,sunInt:1.55,path:'#8f6f45',trim:'#3d2a14',
    sun:0xe8f4ff,floor:'#dfe9e4',floor2:'#cfded6',line:'#9db3a4',hi:'#ffffff',lo:'#b7c9bc',caveTop:'#5d7268',
    bands:['#dfe9e4','#bccfc2','#93ad9c','#6b8a76','#4c6b58','#35523f'],
    wall:'#5d7268',mortar:'#38473f',wallHi:'#7d968a',wallLo:'#475a50',top:'#eef4ef',pillar:'#6b8478',door:'#475a50',
    leaf:'#1f5246',leafSpeck:['#2e6b5e','#14382e','#dbeafe'],
    haz:'#6fb7d9',hazSide:'#2e6b8a',hazSpeck:['#bae6fd','#e0f2fe','#ffffff'],hazCrack:'#ffffff'}),
  lake:segTheme({bg:0x5d94c4,ground:0x33506e,hemi:0.88,sunInt:1.55,path:'#7a5c38',trim:'#33220e',
    sun:0xe8f4ff,floor:'#cfe8f2',floor2:'#bcdcf0',line:'#8fbcd8',hi:'#ffffff',lo:'#a5cfe6',caveTop:'#7fa8c9',
    bands:['#cfe8f2','#a5cfe6','#7fb2d4','#5d94c4','#426f96','#2e5270'],
    wall:'#7fa8c9',mortar:'#4c6f8f',wallHi:'#a5c6de',wallLo:'#5f87a8',top:'#eef8fc',pillar:'#8fb4d2',door:'#5f87a8',
    leaf:'#2e6b5e',leafSpeck:['#3a8a78','#1f5246','#dbeafe'],
    haz:'#1d6fa8',hazSide:'#0f4d73',hazSpeck:['#38bdf8','#7dd3fc','#bae6fd'],hazCrack:'#ffffff'}),
  icecave:segTheme({bg:0x0a1420,near:22,far:48,ground:0x1c2a3a,hemi:0.6,sunInt:1.05,path:'#e8d9b0',trim:'#4a3d28',
    hemiSky:0xbdd7ee,sun:0xdfeaf5,floor:'#9db8cc',floor2:'#8aa8bf',line:'#5d7a94',hi:'#c3d9ea',lo:'#728fa8',caveTop:'#33506e',
    bands:['#728fa8','#5d7a94','#4a637c','#384e63','#2a3d4f','#1e2e3d'],
    wall:'#33506e',mortar:'#1a2c3f',wallHi:'#4a6d8f',wallLo:'#263e56',top:'#a9c6da',pillar:'#3d5f7f',door:'#263e56',
    leaf:'#1f3a4a',leafSpeck:['#2a4d61','#142630'],
    haz:'#0a1626',hazSide:'#050c16',hazSpeck:['#1c3448','#2a4d61'],hazCrack:'#7dd3fc'}),
  castle:segTheme({bg:0x4a6d96,ground:0x2a3d56,hemi:0.8,sunInt:1.45,path:'#6b5236',trim:'#2b1d0e',
    sun:0xe8f4ff,floor:'#c9d9e8',floor2:'#b7cadd',line:'#87a3bd',hi:'#eef6fc',lo:'#9db8cf',caveTop:'#5b7d9e',
    bands:['#c9d9e8','#a9c2d8','#87a3bd','#67809e','#4a637f','#354a61'],
    wall:'#5b7d9e',mortar:'#354a61',wallHi:'#7fa0bd',wallLo:'#45617e',top:'#dfeaf4',pillar:'#6788a8',door:'#45617e',
    leaf:'#2e5a6b',leafSpeck:['#3a7285','#1e3f4a','#dbeafe'],
    haz:'#155e8a',hazSide:'#0c3f5e',hazSpeck:['#38bdf8','#7dd3fc','#bae6fd'],hazCrack:'#ffffff'}),
  frostarena:segTheme({bg:0x33506e,ground:0x1e3045,hemi:0.78,sunInt:1.4,path:'#7a5f3d',trim:'#33220e',
    sun:0xe8f4ff,floor:'#d7e6f2',floor2:'#c2d8ea',line:'#8fb0c9',hi:'#ffffff',lo:'#a9c6da',caveTop:'#4a6d8f',
    bands:['#d7e6f2','#b3cbde','#8fb0c9','#6b8cab','#4f6d8a','#38526b'],
    wall:'#4a6d8f',mortar:'#2a4056',wallHi:'#6788a8',wallLo:'#38526b',top:'#e8f2fa',pillar:'#55799c',door:'#38526b',
    leaf:'#2e5a6b',leafSpeck:['#3a7285','#1e3f4a'],
    haz:'#0e4d73',hazSide:'#08334d',hazSpeck:['#38bdf8','#7dd3fc','#bae6fd'],hazCrack:'#ffffff'}),

};
function speckle2(color){ return (ctx,s)=>speckle(ctx,s,[color],70,4); }
function carpetTex(theme){ return makeTex(64,(c,s)=>{
  // phiến lát đường: nền sáng/ấm, mạch vữa đậm bao quanh -> đọc rõ là ĐƯỜNG, khác block nền/tường
  c.fillStyle=theme.carpetTrim; c.fillRect(0,0,s,s);
  for(let ry=0;ry<2;ry++) for(let rx=0;rx<2;rx++){
    const x=rx*32,y=ry*32;
    c.fillStyle=theme.carpet; c.fillRect(x+3,y+3,26,26);
    c.fillStyle='rgba(255,255,255,.38)'; c.fillRect(x+3,y+3,26,4); c.fillRect(x+3,y+3,4,26);
    c.fillStyle='rgba(0,0,0,.30)'; c.fillRect(x+3,y+25,26,4); c.fillRect(x+25,y+3,4,26);
    c.save(); c.translate(x+16,y+16); c.rotate(Math.PI/4);
    c.fillStyle=theme.carpetTrim; c.globalAlpha=0.55; c.fillRect(-4,-4,8,8); c.restore();
    c.globalAlpha=1;
  }
  speckle(c,s,[theme.carpet,'rgba(255,255,255,.5)','rgba(0,0,0,.25)'],130,4);
  c.fillStyle='rgba(0,0,0,.5)';
  c.fillRect(0,0,s,3); c.fillRect(0,s-3,s,3); c.fillRect(0,0,3,s); c.fillRect(s-3,0,3,s);
});}
function chestTex(lid){ return makeTex(64,(c,s)=>{
  c.fillStyle=lid?'#8a5a24':'#74491a'; c.fillRect(0,0,s,s);
  speckle(c,s,['#9c6b2e','#5f3a12','#a97a38'],200,4);
  c.fillStyle='#3f2a10'; c.fillRect(0,0,s,5); c.fillRect(0,s-5,s,5);
  c.fillStyle='#d4af37'; c.fillRect(0,14,s,5); c.fillRect(0,45,s,5); c.fillRect(27,0,10,s);
  c.fillStyle='#8a6d1f'; c.fillRect(27,26,10,12);
  c.fillStyle='#fff3b0'; c.fillRect(30,29,4,5);
});}
function woodTex(base,hi,lo){ return makeTex(64,(c,s)=>{
  c.fillStyle=base;c.fillRect(0,0,s,s); speckle(c,s,[hi,lo],180,4);
  c.fillStyle=lo; for(let y=0;y<s;y+=16)c.fillRect(0,y,s,3);
});}

/* ---------------- 3 tuyến khám phá đường dài 168x36 (v3) ----------------
   Đồi núi ngoài trời -> hang động -> hầm ngục trong hang -> dung nham/băng.
   Sinh bằng gen_maps.py (hidden_files/v3-shots), BFS nối thông theo thứ tự objective. */
/* ---------------- v4: 3 tuyến v3 (168x36) + 2 tuyến dài đối tác (hầm ngục 176x44, băng 184x48 xoay ngang) ---------------- */
const LEVELS = [
{"name": "Đồi Núi & Hầm Mộ", "theme": "ruins", "icon": "⛰️", "objective": "Cứu dân làng · Phá cờ địch trong hang · Mở cổng hầm mộ", "hazardName": "ao nước", "hazardDmg": 0, "layout": ["........................................~~~...............##############################################################################################################", ".....................R........N.R.......~~~...............##############################################################################################################", "..............RR................N......N~~~...............##############################################################################################################", ".........................R..............~~~.....C.........##############################################################################################################", "....................N...................~~~......R........##############################################################################################################", ".....N.................R.RR............R~~~....R.RR.....N.##############################################################################################################", "....R..............R..R.....R.....N.....~~~...........R...##############################################################################################################", "....................,,............R.....~~~...............####################T#########################################################################################", ".......R.........T,,,,....,.T...........~~~...N...........###############vvvvvvvvvvT####################################################################################", ".......R.......,,,,,,,,,,,,,,,,,........~~~...............############Yvvvvvvvvvvvvvv###################################################################################", "........N...,,,,,,,,,,,,,,,,,,,,,,...,.N~~~.N......R......##########vvvvvvvvvvvvvvvvv###################################################################################", "..N.......,,,,,,,,,,,,,,,,,,,,,,,,,,.,,T~~~...............##########vvvvCvvvvvvvvvvvv###################################v#########v##########T##########################", ".......,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,~~~...............##########vvvvvvvvvvvvvvvvvv################################vvv####vvvvvvvvvvv#####vvv########################", ".......,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,~~~........R......##########vvvvvvvvvvvvvvvvvvvv#############################Pvvv##vvvvvvv,vvvvvvvT##vvvvvv###########vv########", "......T,,,,,,,,,,,,,,,,,C,,,T,,,,,,,,,,,~~~,,.............#######TTvvvvvvvvvvvvvvvvvvvvvvv#########################Pvvvvvvvvv,,,,,,,,,,,vvvvvvvvvvvvvTvvvvvvvvvv#######v", ",,,,,,,,,,,,,,,,,,,,,,..........,,,,,,,,=~~,,,,....N......#####vvvvvvvvvvvvvvvvvvvvvvvvvvvvv####################vvvvvvvvvvv,,,,,,,,,,,,,,,,vvvvvvvvvvvvvvvvvvvvv##Pvvvvv", ",,,,,,,,,,,,,,,,,,,,,,.R..........,,,,,,===,,,,,,,T,......###Tvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv#################vvvvvvvvvv,,,,,vvvvvvvvvvv,,,,,,vvvvvvvvvvvvvvvvvvvvvvvvv,", ",,,,,S,,,,,,,,,,,,,,................,,,,===,,,,,,,,,......vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvT#D#######vTvvvvvvvvvvvv,,,,,vvvvTvvvvTvvvvvv,,,,,vvvvvvvvvvvvvvvvvv,,,,,,", ",,,,,,,,,,,,,,,,,T..N............N...,,,===,,,,,,,,,,,,,,,vvvvvvvvvvvvvvvvvvvvvvvvvvv#vvvvvvvvvvD#######vvvvvvvvvvvvv,,,vvvvv#C#########vvvvv,,,,,,vvvvvvvvvvv,,v,,,,,,,", ",,,,,,,,,,,,,,,..R......RN...........,,,~==,,,,,,,,,,,,,,,vvvvvvvvvvvvvvvvvvTYvvvvvvv###vvvvvvvvDvv#####vvvvvvvvvvv,,,vvvvv################vvvvv,,,,,,,,,,,,,,,,,,vvvvvv", ",,,,,,T,,,,,..........................,,~~~,,,,,,,,,,,,,,,vvvvvvvv##vvvTT###########v#####vvvvvvDvvvvvvvvvvvvvvv,,,,,vvvv####################vvvvvv,,,,,,,,,,,vvvvvvvvvv", ",......,,,.....N.......................T~~~,,,,,,,,,,,,,,,vvvvv#####vv#####################TvvvvD,,vvvvvvvvvvv,,,,,vvvvvv####################vvvvvvvvvvv,vvvvvvvTv######", "........................................~~~,,,,,,,,,,,,,,,vvv################################vvvD,,,,,,,,,,,,,,,vvvvvvvvv####################vvvvvvvvvvvvvvvvvvv########", "........RN..N............N........N.....~~~,,,,,,,,,,,,,,,#####################################YDvv,,,,,,,,,,,vvvvvvvvvv#####################vPvvvvvvvvvvvvvvvvv########", "..........N.......N.....................~~~..,,,,,,,,.....######################################Dvvvvvvv,vvvvvvvvvvvvvvv########################vvvvvvvvvvvvvvvv########", ".....R.......R.................R....N...~~~....,,,,,......######################################D##vvvvvvvvvvvvvvvvvTvvv###########################vvvvvvvvvvv##########", "..............N.........................~~~...RN..TR......##############################################vvvvvvvvvvv##vvv################################v###############", ".....................N...............R..~~~...............##############################################vvvvvvvv#####vvv################################################", ".....N..N..............N.........N..R..N~~~.....N.........##############################################vvvvvv#######vvv################################################", "...R.....................R..............~~~...............##############################################v############vvv################################################", "...R.................................R.N~~~..........N..N.##########################################################vvvvv###############################################", "........N..............N....N...........~~~.......R.......##########################################################vvvvv###############################################", ".......R..................N......N......~~~.......R.......##########################################################vvCvv###############################################", "......N.......................RR.N......~~~...............##########################################################vvvvv###############################################", ".....N...............N..................~~~...............##########################################################vvvvv###############################################", "........................................~~~...............##############################################################################################################"], "objectives": [{"text": "Giải cứu 3 dân làng trên đồi và tàn tích", "count": 3}, {"text": "Vào hang phá 3 cờ địch", "count": 3}, {"text": "Mở cổng hầm mộ và hạ đội trưởng xương", "count": 1}], "interact": [{"kind": "rescue", "label": "Giải cứu dân làng", "points": [[16, 11], [30, 14], [46, 18]]}, {"kind": "banner", "label": "Phá cờ địch trong hang", "points": [[66, 19], [80, 11], [90, 19]]}, {"kind": "gate", "label": "Mở cổng hầm mộ", "points": [[96, 21]], "captain": "skeleton"}], "exit": [160, 18], "heightmap": ["343344333322222222322222222223434344343511144554444466665666666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "343444322322222222221111111111224333433311144422222455655566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "332222322223222321111112211211223243334311155422222455556566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "233333223232222121111112112111232222333411133522222565655566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "223222222233121111121122111212222223233411133322222455556566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "222322223212111122211112211211223222232411143422222364445466666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "322222211121121111211111111111223232233211143332224444444566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "211211111111111111111111111111222222232211133442223355544466666666666666666666366666666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "111111112112221111111111111111222222222211123432224354455466666666666666633333333333666666666666555555555555555555555555555555555555555555555555555555555555555555555555", "112112211211111111111111111111222222222211123222223354444466666666666633333333333333366666666666555555555555555555555555555555555555555555555555555555555555555555555555", "211111211111111111111111111111222222222211122222222243333366666666663333333333333333366666666666555555555555555555555555555555555555555555555555555555555555555555555555", "111122211111111111111111111111222222222211122222222233333366666666663333333333333333366666666666555555555555555555555555355555555535555555555255555555555555555555555555", "111111111111111111111111111111222222222211122222223233433366666666663333333333333333336666666666555555555555555555555533355553333333333355555222555555555555555555555555", "111111111111111111111111111111222222222211122232222334444366666666663333333333333333333366666666555555555555555555555333355333333333333333355222222555555555552255555555", "111111111111111111111111111111222222222211122222222233333366666663333333333333333333333333666666555555555555555555533333333333333333333333332222222222222222222255555552", "111111111111111111111111111111222222222221122222222233333366666333333333333333333333333333336666555555555555555533333333333333333333333333332222222222222222222255222222", "111111111111111111111111111111222222222222222222222233333366633333333333333333333333333333333666555555555555553333333333333333333333333333332222222222222222222222222222", "111111111111111111111111111111222222222222222222222233333333333333333333333333333333333333333336355555553333333333333333333333333333333333332222222222222222222222222222", "111111111111111111111111211111222222222222222222222233333333333333333333333333333333363333333333355555553333333333333333333335555555555533332222222222222222222222222222", "111111111111111111221121111111232322222212222222222233333333333333333333333333333333366633333333333555553333333333333333333555555555555555532222222222222222222222222222", "111111111111111122211111222111233322222211122222222233333333333333663333366666666666366666333333333333333333333333333333355555555555555555555222222222222222222222222222", "111111111111112212111121122111222232232211122222222233333333333666663366666666666666666666633333333333333333333333333333355555555555555555555222222222222222222222555555", "111111111111111111111212112111222223222211122222222233333333366666666666666666666666666666666333333333333333333333333333355555555555555555555222222222222222222255555555", "111111111121121111122232222323332222322211122222222233333366666666666666666666666666666666666663333333333333333333333333555555555555555555555222222222222222222255555555", "111122111121121113332222222332343322223211122222222233333366666666666666666666666666666666666666333333333333333333333333555555555555555555555555222222222222222255555555", "212211111111211222322223233222333333222311132222222233333366666666666666666666666666666666666666355333333333333333333333555555555555555555555555555222222222225555555555", "111111112121223232333232232323343433332211122322222233333366666666666666666666666666666666666666555555553333333333355333555555555555555555555555555555552555555555555555", "111121211122222332222322223223333433333411122222223233343366666666666666666666666666666666666666555555553333333355555333555555555555555555555555555555555555555555555555", "211121122332222223223433333333443334333311123222323334334366666666666666666666666666666666666666555555553333335555555333555555555555555555555555555555555555555555555555", "223322233232222223334333333333454433333311132222222243333366666666666666666666666666666666666666555555553555555555555333555555555555555555555555555555555555555555555555", "233223223233223433433434343344454444334311133332223233344366666666666666666666666666666666666666555555555555555555553333355555555555555555555555555555555555555555555555", "223333222322333334433333333433444455553311143432232243433366666666666666666666666666666666666666555555555555555555553333355555555555555555555555555555555555555555555555", "233222222233343434333333444334444444544411134333333344444466666666666666666666666666666666666666555555555555555555553333355555555555555555555555555555555555555555555555", "322222333334343433334444444444555454544411133333443345444466666666666666666666666666666666666666555555555555555555553333355555555555555555555555555555555555555555555555", "434334333333333444444444444444555545444411143433434344544466666666666666666666666666666666666666555555555555555555553333355555555555555555555555555555555555555555555555", "333334333333433444444444444444555555444411154443444355554566666666666666666666666666666666666666555555555555555555555555555555555555555555555555555555555555555555555555"], "stairs": [[30, 12], [52, 21], [140, 17]], "camp": [8, 16], "campName": "Trại chân đồi", "checkpoints": [{"x": 56, "y": 20, "name": "Lửa trại cửa hang"}, {"x": 94, "y": 20, "name": "Lửa trại hầm mộ"}, {"x": 136, "y": 15, "name": "Lửa trại sảnh sâu"}], "secrets": [{"name": "Rương sau thác tàn tích", "x": 48, "y": 3, "hint": "Rẽ nhánh phía bắc ở tàn tích"}, {"name": "Rương sâu trong hầm mộ", "x": 118, "y": 32, "hint": "Rẽ nhánh phía nam trong hầm mộ"}], "waves": [{"x": 58, "y": 20, "radius": 4, "enemies": ["skeleton", "archer", "skeleton"]}, {"x": 104, "y": 23, "radius": 4, "enemies": ["skeleton", "skeleton", "archer"]}, {"x": 138, "y": 16, "radius": 4, "enemies": ["archer", "skeleton", "skeleton", "archer"]}], "placed": [{"type": "skeleton", "x": 20, "y": 12, "aggro": 7}, {"type": "archer", "x": 36, "y": 16, "aggro": 7}, {"type": "skeleton", "x": 50, "y": 19, "aggro": 7}, {"type": "archer", "x": 64, "y": 17, "aggro": 8}, {"type": "skeleton", "x": 78, "y": 15, "aggro": 8}, {"type": "skeleton", "x": 88, "y": 14, "aggro": 8}, {"type": "archer", "x": 106, "y": 23, "aggro": 8}, {"type": "skeleton", "x": 116, "y": 21, "aggro": 8}, {"type": "skeleton", "x": 128, "y": 12, "aggro": 9}, {"type": "archer", "x": 142, "y": 17, "aggro": 9}, {"type": "skeleton", "x": 152, "y": 22, "aggro": 9}], "pickups": [["emerald", 18, 15], ["coin", 44, 19], ["potion", 84, 16], ["gem", 120, 15], ["coin", 148, 19]], "rewards": {"emerald": 110, "gearChance": 0.7, "gearPower": 12}, "zones": [{"x0": 0, "x1": 34, "kind": "outdoor", "name": "Đồi núi & rừng", "bg": 8898016, "fog": 10474728, "hemi": 0.95}, {"x0": 34, "x1": 58, "kind": "outdoor", "name": "Tàn tích trên dốc", "bg": 8369876, "fog": 9684188, "hemi": 0.9}, {"x0": 58, "x1": 96, "kind": "cave", "name": "Hang động", "bg": 1314828, "fog": 1906450, "hemi": 0.55}, {"x0": 96, "x1": 140, "kind": "dungeon", "name": "Hầm mộ trong hang", "bg": 1051924, "fog": 1709602, "hemi": 0.5}, {"x0": 140, "x1": 168, "kind": "dungeon", "name": "Sảnh cổng thoát", "bg": 1578016, "fog": 2367024, "hemi": 0.55}], "routeLength": 168, "hazardSlow": 0.45},
{"name": "Hang Dung Nham & Lò Rèn", "theme": "forge", "icon": "🌋", "objective": "Cứu thợ mỏ · Qua cầu dung nham · Tắt lò rèn · Mở kho", "hazardName": "dung nham", "hazardDmg": 14, "layout": ["....................................################################################~~~~~###############################################################################", "...N.N..............................################################################~~~~~#####################################vvvvv#####################################", "...........N.....................R..################################################~~~~~#####################################vvvvv#####################################", "....................................################################################~~~~~#####################################vvCvv#####################################", "...........N.N...........NNR....R.N.################################################~~~~~#####################################vvvvv#####################################", ".................................R..################################################~~~~~#####################################vvvvv#####################################", "...............N...R.....N..........##############T#################################~~~~~######################################vvv######################################", "....N...N.....N.....N..........N....##########vvvvvvvvvv############################~~~~~######################################vvv######################################", "............................NN......##########vvvvvvvvvvvv##########################~~~~~######################################vvv######################################", "....................................##########vvvvvvvvvvvvvv########################~~~~~###############D######################vvv####################P#################", ".........N.......N..................##########vvvvvvvvvvvvvvvT######################~~~~~######v######v#D######################vvv################vvvvvvvvvvv###########", "...............N.....N..............#######vvvvvvvvvvvvvvvvvvvv#####################~~~~~###Tvvv#vvvvvvvDvvv###################vvv################vvvvvvvvvvvvvvT#######", ".....................R........RN....######vvvvvvvvvvvvvvvvvvvvv#####################~~~~~#vvvvvvvvvvvvvvDvvvvv####vv###########vvv################vvvvvvvvvvvvvvvvv#####", "..............RN........R....NR.....####vvvvvvvvvvvvvvvvvvvvvvv#####################~~~~~RvvvvvvvvvvvvvvD,,,vvvvA#vvT##########vvv################vvvvvvvvvvvvvvvvv#####", ",........,.....................R.N..##vvvvvvvvvvvvvvvvvvvvvvvvvv####################~~~~~vvvvvvvvvvvvvvvD,,,,,vvvvvvvvv########vvv#############vvvvvvv,vvvvvvvvvvvv#####", ",,,,,,T..,,,,N...NNN............R...#vvvvvvvvvvvvvvvvvvvvvvvvvvvv###################~~~~~vvvvvvvvvvvvvvvDvvv,,,,vvvvvvvvT######vvv###########vvvvv,,,,,,,,,,,vvvvvvvvTvv", ",,,,,,,,,,,,,,,....................,vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv###############Tv~~~~~vvvvvvvvvvYvvvvDTvvvv,,,,vvvvvvvvv####vvv#########vvvv,,,,,,,,,,,,,,,,,,vvvvvvv", ",,,,,,,,,,,,,,,,,T...............,,,vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv############vvv~~~==vvvvvvvv#######D###vvvv,,,,vvvvvvvvvvvTvvv#######Tvv,,,,,vvvvvvvvvvv,,,v,,,,,,,", ",,,,,S,,,,,,,,,,,,,,,,,,........,,,,vvvvvv#vvvvvvvTvvYvvvvvvvvvvvvvvvvv##########vvv=====vvvvvvv##############vvvv,,,vvvvvvvvvvvvvv#####Avv,,,,vvvvvvvvvvvvvvvvvv,,,,,,,", ",,,,,,,,,,,,,,,,,,,,,,,,....T,,,,,,,vvvT###vvv##########vvvvvvvvvvvvvvvvvvvvvvvvvvvv=====vvvvvvv################vvv,,,,vvvvvvvvvvvv##Pvvvv,,,vvvvvCvvvvvvvvvvvvvvvvvvvv,", ",,,,,,,,,,,,,,,,,,,,,,,,,,C,,,,,,,,,vv#####vvv############vvvvvvvvvvvvvvvvvvvvvvvvvv=====vvvvvT###################vvv,,,,vvvvvvvvvvvvvvv,,,,vvv###vvvvvvvvvvvvvvvvvvvvvv", "......T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,v######vvv##############vvv##Tvvvvvvvvvvvvvvvvvv===~~vvv######################vvvvv,,,,vvvvvvvvvv,,,,,vvv#####vvvTvvvvvvvvvvvvv####v", ".........,,,,,,,,,,,,,,,,,,,,,,,,,,.#######vvv################v####Tvvvvvvvvvvvvvvvv~~~~~v########################vvvvvvv,,,,,,,,,,,,,,,vvvv#################vPvvvv#####", "......N..,,,,,,,,,,,,,,,,,,,,,,,,...#######vvv#######################vvvvvvvvvvvvvvv~~~~~#########################vvvvvvvvv,,,,,,,,,,vvvvv#######################vv#####", "..........,,,,,,,,,,,,,,,,,,,,,,....#######vvv########################CvTvvvvvvvvvvv~~~~~##########################vvvvvvvvvvvvv,vvvvvvP################################", "............,,,,,,,,,,,,,,,,T.......#######vvv##############################Y####vvT~~~~~############################vvvvvvvAvvvvvvvv###################################", ".....N........N,,,,,,,,,,...........#######vvv###################################v##~~~~~##############################vvvvvvvvvvvv#####################################", "...N..........R..T,,,,,,............#######vvv######################################~~~~~################################vvvvvvvvvv#####################################", "......R.......................N...R.#######vvv######################################~~~~~##################################vvvvvvvv#####################################", "............N.......N..N..N.R.......#######vvv######################################~~~~~#######################################v#######################################", "...NNN.........R.R...........N......######vvvvv#####################################~~~~~###############################################################################", "...........N..RR....N....R..........######vvvvv#####################################~~~~~###############################################################################", "....................................######vvCvv#####################################~~~~~###############################################################################", "...........................N..R.....######vvvvv#####################################~~~~~###############################################################################", "......N...RNN.N......R..............######vvvvv#####################################~~~~~###############################################################################", "....................................################################################~~~~~###############################################################################"], "objectives": [{"text": "Giải cứu 4 thợ mỏ dọc đường mỏ và hang", "count": 4}, {"text": "Mở cổng hầm lò rèn và hạ khổng lồ", "count": 1}, {"text": "Tắt 3 lò rèn trong hầm rồi vào kho", "count": 3}], "interact": [{"kind": "rescue", "label": "Giải cứu thợ mỏ", "points": [[18, 20], [30, 24], [48, 10], [62, 18]]}, {"kind": "gate", "label": "Mở kho vũ khí", "points": [[104, 13]], "captain": "brute"}, {"kind": "furnace", "label": "Tắt lò rèn", "points": [[112, 13], [124, 25], [136, 18]]}], "exit": [160, 17], "heightmap": ["444445444444444555555555555555555444666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "544444444444444444555555555554444455666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555333335555555555555555555555555555555555555", "433333454454444444554444545444545544666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555333335555555555555555555555555555555555555", "333433333355454454445444554544444443666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555333335555555555555555555555555555555555555", "433433443444444454544444444455444334666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555333335555555555555555555555555555555555555", "433344334434334454444445445445453344666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555333335555555555555555555555555555555555555", "333333433343444334444544444453333333666666666666662666666666666666666666666666666666111116666666666666665555555555555555555555533355555555555555555555555555555555555555", "222222233343343434334333433333433343666666666622222222226666666666666666666666666666111116666666666666665555555555555555555555533355555555555555555555555555555555555555", "222323222334334333333333343333334343666666666622222222222266666666666666666666666666111116666666666666665555555555555555555555533355555555555555555555555555555555555555", "322233222222334333443333334333343333666666666622222222222222666666666666666666666666111116666666666666663555555555555555555555533355555555555555555555255555555555555555", "222322333332223333334333334333332223666666666622222222222222226666666666666666666666111116666663666666363555555555555555555555533355555555555555552222222222255555555555", "223222223222332223344333334332222222666666622222222222222222222666666666666666666666111116663333633333333333555555555555555555533355555555555555552222222222222225555555", "222222223223222322222223322222223322666666222222222222222222222666666666666666666666111116333333333333333333335555335555555555533355555555555555552222222222222222255555", "222222222222222223332223222322223322666622222222222222222222222666666666666666666666111113333333333333333333333355333555555555533355555555555555552222222222222222255555", "222222222222232233332223322222232222662222222222222222222222222266666666666666666666111113333333333333333333333333333335555555533355555555555553332222222222222222255555", "222222222222222222333223232222222222622222222222222222222222222226666666666666666666111113333333333333333333333333333333355555533355555555555333332222222222222222222222", "222222222222222222222222222232222222222222222222222222222222222222266666666666666633111113333333333333333333333333333333333555533355555555533333332222222222222222222222", "222222222222222222222222222222222222222222222222222222222222222222222666666666666333111333333333366666663555333333333333333333333335555555333333332222222222222222222222", "222222222222222222222222222222222222222222622222222222222222222222222226666666666333333333333333666666665555553333333333333333333335555533333333332222222222222222222222", "222222222222222222222222222222222222222266622266666666662222222222222222223333333333333333333333666666665555555533333333333333333335533333333333332222222222222222222222", "222222222222222222222222222222222222226666622266666666666622222222222222223333333333333333333336666666665555555555333333333333333333333333333335552222222222222222222222", "222222222222222222222222222222222222266666622266666666666666222662222222223333333333333113336666666666665555555555333333333333333333333333333555552222222222222222255552", "222222222222222222222222222222222222666666622266666666666666662666622222223333333333111113666666666666665555555555333333333333333333333333335555555555555555522222255555", "222222222222222222222222222222222222666666622266666666666666666666666222223333333333111116666666666666665555555555333333333333333333333333555555555555555555555552255555", "222222322222222222222222222222222222666666622266666666666666666666666662223333333333111116666666666666665555555555533333333333333333333355555555555555555555555555555555", "232232222322222222222222222222222222666666622266666666666666666666666666666636666333111116666666666666665555555555555333333333333333355555555555555555555555555555555555", "222222222232222222222222222222222232666666622266666666666666666666666666666666666366111116666666666666665555555555555553333333333335555555555555555555555555555555555555", "222223222222222222222222222222222222666666622266666666666666666666666666666666666666111116666666666666665555555555555555533333333335555555555555555555555555555555555555", "332233332223222232222222222222223322666666622266666666666666666666666666666666666666111116666666666666665555555555555555555333333335555555555555555555555555555555555555", "343343332222232233233323222222233322666666622266666666666666666666666666666666666666111116666666666666665555555555555555555555553555555555555555555555555555555555555555", "433334343322233222222223222232322223666666222226666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "343333433333422333322323322222223333666666222226666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "334344343333333222332222232322223333666666222226666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "433333333343444333232222222223333333666666222226666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "545454433334343433333333434433333333666666222226666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555", "444445454533433333433333333334334444666666666666666666666666666666666666666666666666111116666666666666665555555555555555555555555555555555555555555555555555555555555555"], "stairs": [[74, 22], [146, 16]], "camp": [8, 19], "campName": "Trại thợ mỏ", "checkpoints": [{"x": 38, "y": 17, "name": "Lửa trại cửa hang"}, {"x": 80, "y": 21, "name": "Lửa trại bờ dung nham"}, {"x": 140, "y": 18, "name": "Lửa trại kho sâu"}], "secrets": [{"name": "Rương mỏ sâu", "x": 44, "y": 32, "hint": "Rẽ nhánh phía nam trong hang"}, {"name": "Rương trên lò rèn", "x": 128, "y": 3, "hint": "Rẽ nhánh phía bắc ở hầm lò rèn"}], "waves": [{"x": 76, "y": 22, "radius": 4, "enemies": ["imp", "imp", "brute"]}, {"x": 108, "y": 14, "radius": 4, "enemies": ["imp", "brute", "imp"]}, {"x": 148, "y": 15, "radius": 4, "enemies": ["imp", "imp", "brute", "imp"]}], "placed": [{"type": "imp", "x": 22, "y": 23, "aggro": 8}, {"type": "imp", "x": 40, "y": 18, "aggro": 8}, {"type": "brute", "x": 56, "y": 11, "aggro": 8}, {"type": "imp", "x": 68, "y": 20, "aggro": 8}, {"type": "imp", "x": 94, "y": 17, "aggro": 9}, {"type": "brute", "x": 110, "y": 13, "aggro": 9}, {"type": "imp", "x": 120, "y": 21, "aggro": 9}, {"type": "imp", "x": 132, "y": 24, "aggro": 9}, {"type": "brute", "x": 144, "y": 14, "aggro": 10}, {"type": "imp", "x": 154, "y": 15, "aggro": 10}], "pickups": [["emerald", 20, 25], ["coin", 58, 14], ["potion", 92, 14], ["gem", 130, 25], ["coin", 152, 13]], "rewards": {"emerald": 150, "gearChance": 0.7, "gearPower": 26}, "zones": [{"x0": 0, "x1": 36, "kind": "outdoor", "name": "Núi đá & mỏ bỏ hoang", "bg": 2759184, "fog": 3810325, "hemi": 0.75}, {"x0": 36, "x1": 74, "kind": "cave", "name": "Hang động sâu", "bg": 1510406, "fog": 2363656, "hemi": 0.55}, {"x0": 74, "x1": 104, "kind": "cave", "name": "Sông dung nham", "bg": 1837572, "fog": 3019270, "hemi": 0.6}, {"x0": 104, "x1": 146, "kind": "dungeon", "name": "Hầm lò rèn trong hang", "bg": 1312774, "fog": 2232328, "hemi": 0.55}, {"x0": 146, "x1": 168, "kind": "dungeon", "name": "Kho vũ khí", "bg": 1707270, "fog": 2758152, "hemi": 0.6}], "routeLength": 168},
{"name": "Đồi Tuyết & Ngai Băng", "theme": "frost", "icon": "❄️", "objective": "Thắp đèn hiệu · Qua hang băng · Hạ Vua Băng Cổ", "hazardName": "băng trơn", "hazardDmg": 0, "layout": ["........................................####################################################~~~~########################################################################", "....N.....N.......N.........N...........##########vvvvv#####################################~~~~########################################################################", "....N...................................##########vvvvv#####################################~~~~########################################################################", "....................N.............NR....##########vvCvv#####################################~~~~########################################################################", "...................................N....##########vvvvv#####################################~~~~########################################################################", ".............N...................N......##########vvvvv#####################################~~~~########################################################################", "..N.....................................###########vvv######################################~~~~########################################################################", "...N.................R...N.N............###########vvv######################################~~~~########################################################################", "............N..N....,,,,..............N.###########vvv######################################~~~~##################################~#####################################", "...N............,T,,,,,,..,.T...........###########vvv######################################~~~~################################vvvvvvvvv###############################", ".........N...,,,,,,,,,,,,,,,,,,,........###########vvv########################v#############~~~~################################vvvvvvvvvvTv############################", "...RN..N...,,,,,,,,,,,,,,,,,,,,,,,......###########vvv############v######vTvvvvvvvvT########~~~~################################vvvvvvvvvvvvvvv#################Tvvvvv##", ".........,,,,,,,,,,,,,,,,,,,,,,,,,,,....###########vvv###########Yv###Cvvvvvvvvvvvvvvv###v##~~~~#############################vvvvvvvvvvvvvvvvvvvv##vvTvvvvvvvvvvvvvvvv##", "..N......,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..###########vvv#########vvvv#vvvvvvvvvvvvvvvvvvvv#vvv~~~~########################D##vvvvvvvvvvvvvvvvvvvvvv##vvvvvvvvvvvvvvvvvvv##", "......T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T###########vvv######vTvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv~~~~########################Dvvvvvvvvvvvvvvvvvvvvvvvv##vvvvvvvvvvvvvvvvvvv#v", ",,,,,,,,,,,,,,,,,,,,,,,,,,,,T,,,,,,,,,,,v##########vvv####vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv~~~~######################vvDvvvvvvvvvvvvvvvvvvvvvvvvvCvvvvvvvvvvvvvvvvvvvvv", ",,,,,,,,,,,,,,,,,,,,,,,,......C.,,,,,,,,vvv#######TvYvvvvvvvvvvvvvvvvvvvvvvvvvTYvvvvvvvvvvvv~~~~Y####################vvvDvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv", ",,,,,S,,,,,,,,,,,,,,,,,,..........,,,,,,vvvvv#####vvvvvvvvvvvvvvvvvvvvvvT###########vvvvvvvv=~~~vvv################vvvvvDvvvvvvTvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv", ",,,,,,,,,,,,,,,,,,,,R.......R.......,,,,vvvvvvv###vvvvvvvvvvvvvvvvvvvvv###############vvvvvv===~vvvvvvTv########YvvvvvvvDvvvv###vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv", ",,,,,,,,,,,,,,,,.T....R...........N...,,vvvvvvvvvvvvvvvvvvvvvvvvvvvv####################vvvv====vvvvvvvv######vvvvvvvvvvDvv#####vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv", ",,,,,,T..,,,,,......................N..Tvvvvvvvvvvvvvvvvvvvvvvvvvvv######################vvv====vvvvvvvvvTvvvvvvvvvvvvvvD#######vPvvvPvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv", ",........,,N..R.N..............R....R...#vvvvvvvvvvvvvvvvvvvvvvvvvv######################vvv~===vvvvvvvvvvvvvvvvvvvvvv##D############vvv#vvvvvvvv#vvvvvvvvvvvvvvvvvvvv##", "......N......................R..........###vvvvvvvvvvvvvvvvvvvvvvvv#######################vv~~~=vvvvvvvvvvvvvvvvvvvvT################vvv####PPvvv##vvvvvvvvvvvvvvvvvvv##", ".......................................R#####vvvvvvvvvvvvvvvvvvvvv#########################v~~~~vvvvvvvvvvvvvvvvvvv##################vvv#######vv##vvvvvvvvvvvvvvvvvvv##", "..N.........................R...........#######vvvvvvvvvvvvvvvvvv###########################~~~~vvvvvvvvvvvvvvvv#####################vvv###########vvvvvvvvvvvvvvvvvvv##", ".........N.N...................N........##########vvvvvvvvvvvvv#############################~~~~vvvvvvvvvvvvvT#######################vvv###########vvvvvvvvvvvvv########", "...................................N....##########vvvvvvvvvv################################~~~~#vvvvvvvv############################vvv################v###############", "............R...........................##########vvvvvvvv##################################~~~~###Rvvvv#############################vvv################################", ".........N..............................############v#######################################~~~~#####################################vvv################################", "..................N.NN.......N..N.R.....####################################################~~~~#####################################vvv################################", "......N........N........................####################################################~~~~####################################vvvvv###############################", "...............R..........N...N........R####################################################~~~~####################################vvvvv###############################", "....R.............................N.....####################################################~~~~####################################vvCvv###############################", ".....................R...R..............####################################################~~~~####################################vvvvv###############################", ".......................................N####################################################~~~~####################################vvvvv###############################", "........................................####################################################~~~~########################################################################"], "objectives": [{"text": "Thắp 3 đèn hiệu dọc đồi tuyết và hang băng", "count": 3}, {"text": "Mở cổng hầm ngục băng", "count": 1}, {"text": "Hạ Vua Băng Cổ trên ngai cuối tuyến", "count": 1}], "interact": [{"kind": "beacon", "label": "Thắp đèn hiệu", "points": [[20, 11], [48, 23], [76, 11]]}, {"kind": "gate", "label": "Mở cổng hầm ngục băng", "points": [[120, 17]]}, {"kind": "boss", "label": "Hạ Vua Băng Cổ", "points": [[156, 19]]}], "exit": [162, 18], "heightmap": ["333333344332222232232222323332232222323366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "334334332322222232232222322322222322233466666666662222266666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "323222322323222222231111111212212222322266666666662222266666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "223222322323222211111211111111111132233366666666662222266666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "232322222322331111112111111211111112223266666666662222266666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "233222222221211112112122112111211111113266666666662222266666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "222222212111211112111121211111112211111266666666666222666666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "312212221211112111111111111111111121121166666666666222666666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555", "122211112111111111111111111111111112121166666666666222666666666666666666666666666666666666661111666666666666666666666666555555555535555555555555555555555555555555555555", "111111112121111111111111111111111111112166666666666222666666666666666666666666666666666666661111666666666666666666666666555555553333333335555555555555555555555555555555", "111111111211111111111111111111111111112266666666666222666666666666666666666666266666666666661111666666666666666666666666555555553333333333335555555555555555555555555555", "121111111111111111111111111111111111111166666666666222666666666666266666622222222233666666661111666666666666666666666666555555553333333333333335555555555555555522222255", "111111111111111111111111111111111111111166666666666222666666666662266662222222222233336663661111666666666666666666666666555553333333333333333333355333222222222222222255", "111111111111111111111111111111111111111166666666666222666666666222262222222222222233333363331111666666666666666666666666355333333333333333333333355333222222222222222255", "111111111111111111111111111111111111111166666666666222666666222222222222222222222233333333331111666666666666666666666666333333333333333333333333355333222222222222222252", "111111111111111111111111111111111111111126666666666222666622222222222222222222222233333333331111666666666666666666666633333333333333333333333333335333222222222222222222", "111111111111111111111111111111111111111122266666662222222222222222222222222222222233333333331111366666666666666666666333333333333333333333333333333333222222222222222222", "111111111111111111111111111111111111111122222666662222222222222222222222266666666666333333333111333666666666666666633333333333333333333333333333333333222222222222222222", "111111111111111111111111111111111111111122222226662222222222222222222226666666666666663333333331333333336666666633333333333335553333333333333333333333222222222222222222", "111111111111111111111211111121111111111122222222222222222222222222226666666666666666666633333333333333336666663333333333333555553333333333333333333333222222222222222222", "111111111111111112111112111111112111111122222222222222222222222222266666666666666666666663333333333333333333333333333333355555553333333333333333333333222222222222222222", "111111111111112122111112112121111211111162222222222222222222222222266666666666666666666663331333333333333333333333333366355555555555533353333333353333222222222222222255", "111111111111111121122111111211111221111166622222222222222222222222266666666666666666666666331113333333333333333333333666555555555555533355553333355333222222222222222255", "111111111211111111121211113111221112111166666222222222222222222222666666666666666666666666631111333333333333333333366666555555555555533355555553355333222222222222222255", "111112221111211112212222322222222111211166666662222222222222222226666666666666666666666666661111333333333333333366666666555555555555533355555555555333222222222222222255", "121112221111121132222222233322222211212166666666662222222222222666666666666666666666666666661111333333333333336666666666555555555555533355555555555333222222222255555555", "111112221111122333222222222222232222121166666666662222222222666666666666666666666666666666661111633333333666666666666666555555555555533355555555555555552555555555555555", "121111211113322222322322222322222232221166666666662222222266666666666666666666666666666666661111666333336666666666666666555555555555533355555555555555555555555555555555", "112111222322232222322222323233222232222266666666666626666666666666666666666666666666666666661111666666666666666666666666555555555555533355555555555555555555555555555555", "222233233222222322223343333434432322333366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555533355555555555555555555555555555555", "222333322233332333344333333333343322232366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555333335555555555555555555555555555555", "232222222222333433433333333344334333232366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555333335555555555555555555555555555555", "333222222224333333333334333334343333343266666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555333335555555555555555555555555555555", "232222233343343334334434334333333333333366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555333335555555555555555555555555555555", "334443333333333433444444444444443334333466666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555333335555555555555555555555555555555", "333443444333343344444444444444444433333366666666666666666666666666666666666666666666666666661111666666666666666666666666555555555555555555555555555555555555555555555555"], "stairs": [[40, 18], [82, 14], [150, 19]], "camp": [8, 17], "campName": "Trại tuyết", "checkpoints": [{"x": 42, "y": 19, "name": "Lửa trại cửa hang băng"}, {"x": 88, "y": 16, "name": "Lửa trại cầu băng"}, {"x": 142, "y": 17, "name": "Lửa trại trước ngai"}], "secrets": [{"name": "Rương hang băng", "x": 52, "y": 3, "hint": "Rẽ nhánh phía bắc trong hang băng"}, {"name": "Rương hầm ngục băng", "x": 134, "y": 32, "hint": "Rẽ nhánh phía nam ở hầm băng"}], "waves": [{"x": 66, "y": 17, "radius": 4, "enemies": ["wraith", "skeleton", "wraith"]}, {"x": 124, "y": 15, "radius": 4, "enemies": ["skeleton", "wraith", "skeleton"]}], "placed": [{"type": "skeleton", "x": 24, "y": 12, "aggro": 8}, {"type": "wraith", "x": 44, "y": 22, "aggro": 8}, {"type": "skeleton", "x": 62, "y": 17, "aggro": 8}, {"type": "wraith", "x": 80, "y": 13, "aggro": 9}, {"type": "skeleton", "x": 98, "y": 24, "aggro": 9}, {"type": "wraith", "x": 110, "y": 20, "aggro": 9}, {"type": "skeleton", "x": 128, "y": 14, "aggro": 9}, {"type": "wraith", "x": 140, "y": 18, "aggro": 10}, {"type": "boss", "x": 156, "y": 19, "aggro": 9}], "pickups": [["emerald", 22, 10], ["coin", 56, 21], ["potion", 100, 20], ["gem", 138, 18], ["coin", 150, 21]], "rewards": {"emerald": 200, "gearChance": 0.75, "gearPower": 42}, "zones": [{"x0": 0, "x1": 40, "kind": "outdoor", "name": "Đồi tuyết", "bg": 10471656, "fog": 12376562, "hemi": 0.95}, {"x0": 40, "x1": 82, "kind": "cave", "name": "Hang băng", "bg": 924718, "fog": 1452094, "hemi": 0.6}, {"x0": 82, "x1": 120, "kind": "cave", "name": "Cầu băng & vực sâu", "bg": 661030, "fog": 1188408, "hemi": 0.55}, {"x0": 120, "x1": 168, "kind": "boss", "name": "Hầm ngục băng & ngai", "bg": 792624, "fog": 1452094, "hemi": 0.6}], "routeLength": 168, "hazardSlide": true, "props": [{"type": "throne", "col": 160, "row": 18}, {"type": "crystal", "col": 152, "row": 15}, {"type": "crystal", "col": 160, "row": 22}]},
{"name": "Tuyến Hầm Ngục Dài", "theme": "ruins", "icon": "🌋", "objective": "Đồi cỏ → rừng tàn tích → hang động → hồ dung nham → dốc lò rèn → hạ Chúa Lò Magma", "hazardName": "dung nham", "hazardDmg": 14, "layout": ["################################################################################################################################################################################", "################################################################################################################################################################################", "################################################################################################################################################################################", "###############...############################################################################################################.....#############################################", "##############.....################################################...#######################################################.......############################################", "#############.......##############################################.....######################################################.......############################################", "#############...C...#############################################.......#####################################################...C...############################################", "#############.......#############################################...C...#####################################################.......############################################", "##############.....##############################################.......#####################################################.......############################################", "###############...################################################.....#################~~~~~#################################.....#############################################", "###############...N.###############################################...################~~~~~~~~~################################...##############################.###############", "##############.T.......###############################.############...##############~~~~~...~~~~###############################...#########################.T..T..P..P.#########", "############............###########################......P#########...##############~~~~.....~~~~~##########################..T..R######################.T................######", "##########..............R########################.........#########...##############~~~.......~~~~~#######################.A........###################....................#####", "########.R.....,,,,,,......####################.R...........#######...##############~~.T=====..~~~~~####################..............###############........~~~~~~~.......T.###", "#######......,,,,,,,,,,....N##################......,,,,,...P######...#############.~~=========~~~~~~##################.....,,,,,,......############......~~~.......~~~.......##", "####.......,,,,,,,,,,,,,.....################~....,,,,,,,,D,...####...###########T..=============~~~~~###############.....,,,,,,,,,,...T.###########....~~.............~~.....##", ".........,,,,,,......,,,,,....##############~~..,,,,,,,,,,D,,T.P###...##########...,====.....=====~~~~~~#########~##....,,,,,,,,,,,,,,....A#########...~~...............~~......", "........,,,,,..........,,,,...P###########R~~~.,,,,,.....,D,,,,...#...#########...,,==~~.....~~=====~~~~~~#####~~~#..T.,,,,,......,,,,,...............~~.................~~.....", "......,,,,,.............,,,,.....#######...~~=,,,,..........,,,,......#######.P.,,,,~~~~~...~~~~====~~~~~~~~~~~~~~...,,,,,..........,,,,,....A..P..P..~...................~.....", "...T,,,,,.........R..T....,,,....P.....R...~==,,.............,,,,,...P#####~~..,,,,.~~~~~~~~~~~~~====~~~~~~~~~~~~~..,,,,......A..A....,,,,,.....................................", ",,,,,,,,....N..#######.....,,,,T...........===,....P.....P#.P..,,,,......~~~~,,,,,..~~~~~~~~~~~~~======~.....~~~~~.,,,,....T#####......,,,,,,....T......,,,,,,,,,,,,,,,,,,,,,,,,", ",,,S,,......############....,,,,.........,,==~.....##########...,,,,,,...~~==,,,.T.#~~~~#####~~~~=======......~~~=D,,...T.##########A....,,,,,D,,,,,,,,,,,,,,,,,,,,B,,,,,,,,X,,,", ",,,,.....N.##############....,,,,,.....,,,,=~~..P##############P..,,,,,,,====,,...##~~#########~~=========.....===D,....##############.....,,,D,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,", ".........#################.....,,,,,,,,,,,,~~~.#################...,,,,,,====...#################====~============D..A.################......,D,,,,,,,,,........................", "......N####################N....,,,,,,,,,..~~~####################P...,,,==~~.P##################====~..=========~....###################.R...........~...................~.....", ".....########################.....,,,,,....~~######################......~~~~#####################===~....=====~~~..#######################...........~~.................~~.....", "..############################R...........N~#########################...T~~#######################===~~.......~~~~A##########################...T......~~...............~~......", "###############################...........########################################################===~~.......~~~~##############################.###....~~.............~~.....##", "#################################P.....P.#########################################################===##~~...~~~~~~##################################......~~~.......~~~.......##", "####################################.#...#########################################################===###~~~~~~~~~###################################.........~~~~~~~.......T.###", "######################################...#########################################################====####~~~~~#####################################.......................#####", "######################################...#########################################################====################################################..................P.######", "######################################.....#######################################################=...##################################################.T.....P..T....#########", "#####################################......~######################################################.....#########################################################.###############", "#####################################......~#####################################################.......########################################################################", "####################################..~.C..C~####################################################.......########################################################################", "#####################################......~####################################################....C....#######################################################################", "#####################################...~..~#####################################################.......########################################################################", "######################################.....######################################################.......########################################################################", "########################################.#########################################################.....#########################################################################", "####################################################################################################.###########################################################################", "################################################################################################################################################################################", "################################################################################################################################################################################"], "objectives": [{"text": "Giải cứu 3 dân làng trên đồi cỏ", "count": 3}, {"text": "Phá 3 cờ địch trong rừng tàn tích — mở cổng miệng hang", "count": 3}, {"text": "Thắp 3 đuốc cổ trong hang động", "count": 3}, {"text": "Vặn 3 van dung nham trên các đảo — mở cổng lò rèn", "count": 3}, {"text": "Tắt 2 lò rèn trên dốc đá — mở cổng arena", "count": 2}, {"text": "Hạ Chúa Lò Magma trong arena cuối tuyến", "count": 1}], "interact": [{"kind": "rescue", "label": "Giải cứu dân làng", "points": [[10, 15], [15, 18], [21, 13]]}, {"kind": "banner", "label": "Phá cờ địch", "points": [[34, 22], [47, 22], [54, 13]]}, {"kind": "torch", "label": "Thắp đuốc cổ", "points": [[63, 18], [70, 26], [80, 18]]}, {"kind": "valve", "label": "Vặn van dung nham", "points": [[90, 12], [106, 28], [99, 37]]}, {"kind": "furnace", "label": "Tắt lò rèn", "points": [[123, 13], [132, 22]]}, {"kind": "boss", "label": "Hạ Chúa Lò Magma", "points": [[163, 22]]}], "exit": [172, 22], "heightmap": ["56656656656666666666666666666666666666666666666666666666666666666666666666666666666656666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "66566566566566666666666666666666666666666666666666666666666666666666666666666666666666566666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "65665665665666666666666666666666666666666666666666666666666666666666666666666666666665666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "56656656656666633366666666666666666666666666666666666666666666666666666666666666666656666666666666666666666666666666666666666634444666666666666666666666666666666666666666666666", "66566566566566333336666666666666666666666666666666666666666666666662226666666666666666566666666666666666666666666666666666666334444466666666666666666666666666666666666666666666", "65665665665663333333666666666666666666666666666666666666666666666622222666666666666665666666666666666666666666666666666666666334444466666666666666666666666666666666666666666666", "56656656656663333333666666666666666666666666666666666666666666666222222266666666666656666666666666666666666666666666666666666334444466666666666666666666666666666666666666666666", "66566566566563333333666666666666666666666666666666666666666666666222222266666666666666566666666666666666666666666666666666666334444466666666666666666666666666666666666666666666", "65665665665666333336666666666666666666666666666666666666666666666222222266666666666665666666666666666666666666666666666666666334444466666666666666666666666666666666666666666666", "56656656656666633366666666666666666666666666666666666666666666666622222666666666666656660000066666666666666666666666666666666634444666666666666666666666666666666666666666666666", "66566566566566633333666666666666666666666666666666666666666666666662226666666666666666000000000666666666666666666666666666666664446666666666666666666666666666665666666666666666", "65665665665666333333333666666666666666666666666666666646666666666662226666666666666600000222000066666666666666666666666666666664446666666666666666666666666555555555555666666666", "56656656656633332222233366666666666666666666666666644444446666666662226666666666666600002222200000666666666666666666666666663334446666666666666666666666555555555555555555666666", "66566566562232222222222336666666666666666666666664443333346666666662226666666666666600022222220000066666666666666666666666333334444466666666666666666665555555555555555555566666", "65665665222122222222222233366666666666666666666444333333333366666662226666666666666600122222222000006666666666666666666633333334444444666666666666666555555550000000555555555666", "56656652221122222222222222336666666666666666664433333333333336666662226666666666666100122222222000000666666666666666666333333334444444446666666666665555550005555555000555555566", "66562222111122222222222222233666666666666666604333333333333333366662226666666666611111122222222220000066666666666666623333333334444444445666666666665555005555555555555005555566", "22222211111122222222222222223366666666666666003333333333333333336662226666666666111111122222222222000000666666666066223333333334444444445556666666665550055555555555555500555555", "22221111111122222222222222222336666666666640003333333333333333333262226666666661111111002222200222220000006666600062223333333334444444445555555555555500555555555555555550055555", "11111111111122222222222222222233366666664440033333333333333333333222226666666211111100000222000022220000000000000022223333333334444444445555555555555505555555555555555555055555", "11111111111122222222222222222222333334444330333333333333333333333222226666600211111100000000000002222000000000000022223333333334444444445555555555555555555555555555555555555555", "11111111111122266666662222222222223334433333333333333333336333333222222220000211111100000000000002222220222220000022223333336666644444445555555555555555555555555555555555555555", "11111111111166666666666622222222222223333333303333366666666663333222222220022211111600006666600002222222222222000222223333666666666644445555555555555555555555555555555555555555", "11111111111666666666666662222222222223333333003336666666666666633222222222222211116600666666666002222222222222222222223366666666666666445555555555555555555555555555555555555555", "11111111156666666666666666222222222223333330003666666666666666663222222222222211666656666666666662222022222222222222223666666666666666645555555555555555555555555555555555555555", "11111116566566666666666666622222222223333330006666666666666666666622222222200216666666566666666662222022222222222022226666666666666666666555555555555505555555555555555555055555", "11111665665666666666666666666222222223333330066666666666666666666662222220000666666665666666666666222022222222200022666666666666666666666665555555555500555555555555555550055555", "11656656656666666666666666666622222223333330666666666666666666666666622220066666666656666666666666222002222222000026666666666666666666666666655555555550055555555555555500555555", "66566566566566666666666666666662222223333366666666666666666666666666666666666666666666566666666666222002222222000066666666666666666666666666666656665555005555555555555005555566", "65665665665666666666666666666666622223333666666666666666666666666666666666666666666665666666666666222660022200000066666666666666666666666666666666665555550005555555000555555566", "56656656656666666666666666666666666626333666666666666666666666666666666666666666666656666666666666222666000000000666666666666666666666666666666666665555555550000000555555555666", "66566566566566666666666666666666666666333666666666666666666666666666666666666666666666566666666666222266660000066666666666666666666666666666666666665555555555555555555555566666", "65665665665666666666666666666666666666333666666666666666666666666666666666666666666665666666666666222266666666666666666666666666666666666666666666666655555555555555555555666666", "56656656656666666666666666666666666666333336666666666666666666666666666666666666666656666666666666222266666666666666666666666666666666666666666666666666555555555555555666666666", "66566566566566666666666666666666666663333330666666666666666666666666666666666666666666566666666666222226666666666666666666666666666666666666666666666666666666665666666666666666", "65665665665666666666666666666666666663333330666666666666666666666666666666666666666665666666666662222222666666666666666666666666666666666666666666666666666666666666666666666666", "56656656656666666666666666666666666623033333066666666666666666666666666666666666666656666666666662222222666666666666666666666666666666666666666666666666666666666666666666666666", "66566566566566666666666666666666666663333330666666666666666666666666666666666666666666566666666622222222266666666666666666666666666666666666666666666666666666666666666666666666", "65665665665666666666666666666666666663330330666666666666666666666666666666666666666665666666666662222222666666666666666666666666666666666666666666666666666666666666666666666666", "56656656656666666666666666666666666666333336666666666666666666666666666666666666666656666666666662222222666666666666666666666666666666666666666666666666666666666666666666666666", "66566566566566666666666666666666666666663666666666666666666666666666666666666666666666566666666666222226666666666666666666666666666666666666666666666666666666666666666666666666", "65665665665666666666666666666666666666666666666666666666666666666666666666666666666665666666666666662666666666666666666666666666666666666666666666666666666666666666666666666666", "56656656656666666666666666666666666666666666666666666666666666666666666666666666666656666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "66566566566566666666666666666666666666666666666666666666666666666666666666666666666666566666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"], "stairs": [[12, 17], [37, 25], [65, 21], [78, 22], [87, 16], [118, 20], [127, 16], [136, 20]], "camp": [3, 20], "campName": "Trại Đồi Cỏ Khởi Hành", "checkpoints": [{"x": 31, "y": 21, "name": "Trại Rừng Tàn Tích"}, {"x": 61, "y": 17, "name": "Trại Hang Động Sâu"}, {"x": 87, "y": 14, "name": "Trại Hồ Dung Nham"}, {"x": 117, "y": 18, "name": "Trại Dốc Lò Rèn"}, {"x": 145, "y": 21, "name": "Trại Arena Chúa Lò"}], "secrets": [{"name": "Rương đồi bắc", "x": 16, "y": 6, "hint": "Leo lối mòn phía bắc đồi cỏ"}, {"name": "Rương ao rừng", "x": 40, "y": 36, "hint": "Rẽ xuống ao sau rừng, sau bụi cây"}, {"name": "Rương ngách pha lê", "x": 68, "y": 7, "hint": "Ngách pha lê phía bắc hang, sau cột đá"}, {"name": "Rương đảo dung nham", "x": 100, "y": 37, "hint": "Đảo nhỏ phía nam hồ dung nham"}, {"name": "Rương kho lò rèn", "x": 128, "y": 6, "hint": "Kho vũ khí phía bắc dốc lò rèn"}], "waves": [{"x": 20, "y": 15, "radius": 3, "enemies": ["skeleton", "skeleton", "archer"]}, {"x": 44, "y": 21, "radius": 3, "enemies": ["archer", "skeleton", "archer"]}, {"x": 70, "y": 24, "radius": 3, "enemies": ["spider", "spider", "spider", "archer"]}, {"x": 98, "y": 19, "radius": 4, "enemies": ["imp", "imp", "brute"]}, {"x": 133, "y": 18, "radius": 4, "enemies": ["brute", "imp", "archer", "skeleton"]}, {"x": 158, "y": 22, "radius": 7, "enemies": ["imp", "imp"], "condition": "boss_hp_below_0.65"}, {"x": 158, "y": 22, "radius": 7, "enemies": ["brute", "imp", "imp"], "condition": "boss_hp_below_0.30"}], "placed": [{"type": "skeleton", "x": 12, "y": 19, "aggro": 6}, {"type": "skeleton", "x": 19, "y": 13, "aggro": 6}, {"type": "archer", "x": 24, "y": 20, "aggro": 6}, {"type": "skeleton", "x": 32, "y": 22, "aggro": 6}, {"type": "archer", "x": 37, "y": 27, "aggro": 6}, {"type": "skeleton", "x": 46, "y": 18, "aggro": 6}, {"type": "archer", "x": 50, "y": 19, "aggro": 6}, {"type": "skeleton", "x": 55, "y": 14, "aggro": 6}, {"type": "spider", "x": 61, "y": 20, "aggro": 6}, {"type": "archer", "x": 66, "y": 21, "aggro": 6}, {"type": "spider", "x": 69, "y": 24, "aggro": 6}, {"type": "skeleton", "x": 78, "y": 21, "aggro": 6}, {"type": "spider", "x": 81, "y": 21, "aggro": 6}, {"type": "imp", "x": 88, "y": 15, "aggro": 6}, {"type": "imp", "x": 92, "y": 13, "aggro": 6}, {"type": "brute", "x": 97, "y": 18, "aggro": 6}, {"type": "imp", "x": 103, "y": 25, "aggro": 6}, {"type": "imp", "x": 109, "y": 25, "aggro": 6}, {"type": "brute", "x": 118, "y": 18, "aggro": 6}, {"type": "imp", "x": 124, "y": 18, "aggro": 6}, {"type": "skeleton", "x": 129, "y": 14, "aggro": 6}, {"type": "brute", "x": 136, "y": 22, "aggro": 6}, {"type": "archer", "x": 139, "y": 20, "aggro": 6}, {"type": "imp", "x": 150, "y": 23, "aggro": 6}, {"type": "imp", "x": 150, "y": 27, "aggro": 6}, {"type": "brute", "x": 155, "y": 16, "aggro": 6}, {"type": "archer", "x": 155, "y": 28, "aggro": 6}, {"type": "magmaBoss", "x": 163, "y": 22, "aggro": 10}], "pickups": [["coin", 8, 22], ["gem", 16, 6], ["potion", 30, 19], ["gem", 40, 33], ["coin", 52, 19], ["gem", 68, 7], ["potion", 75, 24], ["coin", 90, 12], ["gem", 100, 37], ["potion", 110, 23], ["coin", 121, 21], ["gear", 128, 6], ["potion", 138, 18], ["coin", 152, 22]], "rewards": {"emerald": 150, "gearChance": 0.85, "gearPower": 18}, "zones": [{"x0": 0, "x1": 28, "kind": "outdoor", "name": "Đồi Cỏ Khởi Hành", "bg": 8898016, "fog": 8898016, "hemi": 0.95}, {"x0": 28, "x1": 58, "kind": "outdoor", "name": "Rừng Tàn Tích", "bg": 7319178, "fog": 7319178, "hemi": 0.9}, {"x0": 58, "x1": 84, "kind": "cave", "name": "Hang Động Sâu", "bg": 724502, "fog": 724502, "hemi": 0.6}, {"x0": 84, "x1": 114, "kind": "cave", "name": "Hồ Dung Nham", "bg": 1839116, "fog": 1839116, "hemi": 0.65}, {"x0": 114, "x1": 142, "kind": "dungeon", "name": "Dốc Lò Rèn", "bg": 1708558, "fog": 1708558, "hemi": 0.7}, {"x0": 142, "x1": 176, "kind": "boss", "name": "Arena Chúa Lò", "bg": 1314588, "fog": 1314588, "hemi": 0.65}], "routeLength": 176, "segRanges": [[0, 28], [28, 58], [58, 84], [84, 114], [114, 142], [142, 176]], "segThemes": ["hill", "forest", "cave", "lava", "forgeSeg", "arena"], "gateUnlocks": {"1": 58, "3": 114, "4": 142}, "propTypes": {"6,25": "tree", "9,14": "barrel", "9,23": "tree", "12,21": "tree", "15,11": "torch_or_campfire", "18,10": "tree", "18,20": "barrel", "21,20": "torch_or_campfire", "24,13": "barrel", "27,15": "tree", "27,25": "tree", "30,18": "pillar", "30,27": "barrel", "33,20": "pillar", "33,29": "pillar", "39,20": "barrel", "39,29": "pillar", "42,18": "barrel", "42,27": "tree", "48,14": "barrel", "48,23": "pillar", "51,21": "pillar", "57,12": "pillar", "57,21": "pillar", "60,15": "crystal", "60,21": "crystal", "63,17": "stalagmite", "63,23": "crystal", "66,25": "stalagmite", "69,20": "stalagmite", "72,27": "torch_or_campfire", "78,19": "crystal", "78,25": "crystal", "81,16": "torch_or_campfire", "81,22": "torch_or_campfire", "114,27": "anvil", "117,24": "anvil", "120,22": "torch_or_campfire", "123,13": "furnace", "123,21": "torch_or_campfire", "126,12": "torch_or_campfire", "126,20": "anvil", "129,12": "barrel", "129,20": "anvil", "132,22": "furnace", "135,16": "torch_or_campfire", "138,17": "furnace", "138,25": "barrel", "141,19": "anvil", "144,19": "obsidian_pillar", "144,27": "torch_or_campfire", "147,19": "obsidian_pillar", "153,12": "torch_or_campfire", "153,33": "torch_or_campfire", "156,11": "torch_or_campfire", "159,11": "torch_or_campfire", "159,33": "obsidian_pillar", "162,11": "obsidian_pillar", "162,33": "torch_or_campfire", "165,11": "obsidian_pillar", "168,32": "obsidian_pillar", "171,14": "torch_or_campfire", "171,30": "torch_or_campfire", "16,6": "chest", "40,36": "chest", "68,7": "chest", "100,37": "chest", "128,6": "chest", "43,36": "chest", "58,17": "gate", "114,23": "gate", "142,23": "gate", "172,22": "exit_portal", "163,22": "boss_spawn"}, "decorSegs": [[16739229, 16767309, 16777215, 5748810], [16765286, 9363594, 16777215], [8246268, 10135490, 5988203], [16747586, 16765286, 5722958], [16757575, 16096779, 7893356], [16765286, 16747586, 10124111]]},
{"name": "Tuyến Băng Dài", "theme": "frost", "icon": "❄️", "objective": "Làng tuyết → rừng thông → hồ băng nứt → hang băng → lâu đài băng → hạ Vua Băng Cổ", "hazardName": "băng mỏng", "hazardDmg": 6, "hazardSlide": true, "hazardMode": "ice", "layout": ["########################################################################################################################################################################################", "########################################################################################################################################################################################", "########################################################################################################################################################################################", "########################################################################################################################################################################################", "################...##############################################################.#####################################################....~############################################", "###############.....###########################################################.....##################################################.....~~###########################################", "##############.......#########################################################.......#################################################.....~~###########################################", "##############...C...#########################################################.......#################################################...C.~~###########################################", "##############.......########################################################....C....################################################.....~~###########################################", "###############.....##########################################################.......#################################################.....~~###########################################", "##############.....###########################################################.......##################################################....~############################.###############", "##############....#############################################################.....##################################################....########################...T..T......#########", "############N.....N####################################################~~~~~##==..####################################################....######################..P...........T..#######", "##########..........########################.N.######################~~~~~~~~~====#############################################..T..##...#####################.P.......~~~.........#####", "#########............#####################N.....N###################~~~~~~~~~~===#############################################T..........####################......~~~~...~~~~......####", "#######..............N###################........~#################~~~~~~~~~~~===###########################################.............###################T....~~...........~~.....###", "######R......,,,,,......################.........~~###############~~~~~~~~...====~#################P..P.###################T...........T.##################.....~...............~.....##", "####.......,,,,,,,,,.....##############N...,,,,,.~~~#############~~~~~~~.......==~~##############........T################.....,,,,,.....##################....~.................~....##", "...T.....,,,,,,,,,,,,...T.############....,,,,,,,~~~.##########~~~~~~~~~.......=~~~~~###########P..,,,,,..~##############.....,,,,,,,.....################....~...................~....#", "........,,,,,.....,,,,.....##########....,,,,,,,,=~~..########~~~~~.~~~=====....~~~~~~~~~~#####...,,,,,,,.~~############P....,,,,,,,,,,...R~#############....~.....................~....", ".......,,,,.........,,,....R#######.R..,,,,.....,==~..P#######~~~....=========..~~~~~~~~~~####..,,,,,,,,,,=~~##########....,,,,.....,,,,...~~########........~.....................~....", "...T.,,,,............,,,........##....,,,,.......===....######~~....===========.~~~~~~~~~~##.T.,,,,.....,,==~~.#######D...,,,,.......,,,,..~~~..A..TD.......~.......................~...", "...,,S,,.......T......,,,.....R.......,,,.........==,....#####~....====.....=====.....~~~~#..T,,,,.......,===~.P######D..T,,,..........,,,.~~~......D...................................", ",,,,,,,.....T..........,,,.........T,,,......P....~=,,...P..R.~..T====........====.....~~~D..,,,....###...~===....###.D.,,,......T......,,,=~~......D...T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,", ",,,,,.......#######.....,,,........,,,.....####.N.~~,,,.......~..===....~.....~====.....~~D,,,,.T.#####...~~==,,..T...D,,,....A.####R....,,==~......D,,,,,,,,,,,,,,,,,,,,,,,B,,,,,,X,,,,", ",,,......T##########.R...,,,,.....,,,,....#####...~~.,,,......~====....~~~~~~~~.=====...~~D,,,...######...~~~=,,,.....D,,,....#######.....,===,,,,,,D,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,", ".........############.....,,,,,,,,,,...R#######....~..,,,.....====.....~~~~~~~~...========D,,..########...=#~~,,,,,,,,D,.....##########....~==,,,,,,D,,,,...............................", "......R###############.....,,,,,,,,....########....~...,,,,,,,===~...~~~~~~~~~~....=======D..P#########...=##~..,,,,,,D.....############...~~=,,,,,,D.......~.......................~...", "......#################.R....,,,,,....##########...#....,,,,,,==~~~~~~~~~~~~~~~~.....=====D..##########...=###...,,,,,D....##############..~~~......D........~.....................~....", "...T#####################...........R###########...##....,,,,,~~~~~~~~~#####~~~~~.....~~~~D.############..=####T......D.P.################.~~~......D....T...~.....................~....", ".#########################..........############...###R.......~~~~~~~~########~~~~~.~~~~~~##############..=######.P...D..##################~~~......D.T.##....~...................~....#", "###########################T.......#############...####.......~~~~~~###########~~~~~~~~~~~##############..==##########D######################~..P..A#######....~.................~....##", "############################..T..###############....####.R....~~~~~#############~~~~~~~~~~##############..==###############################################.....~...............~.....##", "###############################.################....######....~~~~################~~~~~~~~##############..==################################################P....~~...........~~.....###", "#################################################...##########~~~##################~~~~~~~###############.==#################################################......~~~~...~~~~......####", "#################################################...##########~~#####################~~~~~###############.==##################################################.P.......~~~.......P.#####", "#################################################...#####################################################.==####################################################..T...........P..#######", "#################################################....####################################################.===#####################################################.........P...#########", "#################################################.....###################################################.===~##########################################################.###############", "################################################.......#################################################..===~##########################################################################", "################################################.~.....#################################################..=C=~##########################################################################", "################################################.~.C...#################################################..===~##########################################################################", "################################################.~.....##################################################.~~~~##########################################################################", "################################################.~~~...###################################################~~~###########################################################################", "#################################################~~~..##################################################################################################################################", "########################################################################################################################################################################################", "########################################################################################################################################################################################", "########################################################################################################################################################################################"], "objectives": [{"text": "Giải cứu 3 dân làng bị kẹt trong tuyết", "count": 3}, {"text": "Tìm 3 trinh sát đóng băng trong rừng thông", "count": 3}, {"text": "Phá 3 ấn băng trên các đảo đá — mở cổng hang băng", "count": 3}, {"text": "Phá 3 tinh thể băng khóa hang — mở cổng lâu đài", "count": 3}, {"text": "Vô hiệu 2 pháo băng trên tường thành — mở cổng arena", "count": 2}, {"text": "Hạ Vua Băng Cổ trong arena cuối tuyến", "count": 1}], "interact": [{"kind": "rescue", "label": "Giải cứu dân làng", "points": [[11, 15], [17, 20], [25, 21]]}, {"kind": "rescue", "label": "Giải cứu trinh sát", "points": [[37, 21], [45, 21], [56, 24]]}, {"kind": "seal", "label": "Phá ấn băng", "points": [[67, 20], [75, 23], [83, 23]]}, {"kind": "crystal", "label": "Phá tinh thể băng", "points": [[95, 20], [102, 21], [113, 25]]}, {"kind": "cannon", "label": "Vô hiệu pháo băng", "points": [[125, 17], [136, 25]]}, {"kind": "boss", "label": "Hạ Vua Băng Cổ", "points": [[172, 24]]}], "exit": [179, 24], "heightmap": ["5665665665665665665665665665665666666666666666666666666666666666666665665665665665665665666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "6566566566566566566566566566566566666666666666666666666666666666666666566566566566566566566666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "6656656656656656656656656656656656666666666666666666666666666666666656656656656656656656656666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "5665665665665665665665665665665666666666666666666666666666666666666665665665665665665665666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "6566566566566566222566566566566566666666666666666666666666666666666666566566566561566566566666666666666666666666666666666666666666666665555066666666666666666666666666666666666666666666", "6656656656656652222256656656656656666666666666666666666666666666666656656656656111116656656666666666666666666666666666666666666666666655555006666666666666666666666666666666666666666666", "5665665665665622222225665665665666666666666666666666666666666666666665665665661111111665666666666666666666666666666666666666666666666655555006666666666666666666666666666666666666666666", "6566566566566522222226566566566566666666666666666666666666666666666666566566561111111566566666666666666666666666666666666666666666666655555006666666666666666666666666666666666666666666", "6656656656656622222226656656656656666666666666666666666666666666666656656656611111111156656666666666666666666666666666666666666666666655555006666666666666666666666666666666666666666666", "5665665665665662222265665665665666666666666666666666666666666666666665665665661111111665666666666666666666666666666666666666666666666655555006666666666666666666666666666666666666666666", "6566566566566522222566566566566566666666666666666666666666666666666666566566561111111566566666666666666666666666666666666666666666666665555066666666666666666666666666665666666666666666", "6656656656656622226656656656656656666666666666666666666666666666666656656656656111116656656666666666666666666666666666666666666666666655556666666666666666666666665555555555555666666666", "5665665665662222222665665665665666666666666666666666666666666666666665600000661111665665666666666666666666666666666666666666666666666655556666666666666666666666555555555555555556666666", "6566566566222222222266566566566566666666666622266666666666666666666660000000001111566566566666666666666666666666666666666666666444446655566666666666666666666655555555500055555555566666", "6656656652222111112226656656656656666666662222222666666666666666666600000000001116656656656666666666666666666666666666666666664444445555566666666666666666666555555000055500005555556666", "5665665222211111111122665665665666666666622222222066666666666666666000000000001115665665666666666666666666666666666666666666444333334555566666666666666666665555500555555555550055555666", "6566562221111111111112226566566566666666222222222006666666666666660000000011111110566566566666666662222266666666666666666664443333334455566666666666666666655555055555555555555505555566", "6656222211111111111111222656656656666662222222222000666666666666600000001111111110056656656666666222222222666666666666666634333333334445566666666666666666655550555555555555555550555566", "2222221111111111111111122265665666666622222222222000266666666660000000001111111100000665666666662222222222066666666666666333333333334444556666666666666666555505555555555555555555055556", "2222211111111111111111112226566566666222222222222200226666666600000200011111111100000000006666622222222222006666666666663323333333334444455066666666666665555055555555555555555555505555", "2221111111111111111111111222656656622222222222222220222666666600022211111111111100000000006666222222222222200666666666633223333333334444445006666666655555555055555555555555555555505555", "1111111111111111111111111122222266222222222222222222222266666600222211111111111100000000006611222222222222220026666666332223333333334444444000566666555555550555555555555555555555550555", "1111111111111111111111111111222212222222222222222222222226666602222211111111111111111100006111222222222222222022666666322223333333334444444000566666555555555555555555555555555555555555", "1111111111111111111111111111122212222222222222222202222222222202222211111111111111111110001111222222666222022222226662222223333333334444444400455555555555555555555555555555555555555555", "1111111111115665665111111111111112222222222666622200222222222202222211110111110111111111001111222266666222002222222222222223333366664444444440455555555555555555555555555555555555555555", "1111111111566566566511111111111112222222226666622200222222222202222211100000000111111111001111222666666222000222222222222223336666666444444444455555555555555555555555555555555555555555", "1111111116656656656651111111111112222222666666622220222222222222222211100000000111111111111111266666666222260022222222222223366666666664444044455555555555555555555555555555555555555555", "1111111665665665665665111111111112222226666666622220222222222222202210000000000111111111111111666666666222266022222222222223666666666666444004455555555555550555555555555555555555550555", "1111116566566566566566511111111112222266666666662226222222222222000000000000000011111111111116666666666222266622222222222226666666666666644000455555555555555055555555555555555555505555", "1111656656656656656656656111111112222666666666662226622222222200000000056656000001111100001166666666666622266662222222222266666666666666664000455555555555555055555555555555555555505555", "1665665665665665665665665611111112226666666666662226662222222200000000665665660000010000006666666666666622266666622222222666666666666666666000455555555566555505555555555555555555055556", "6566566566566566566566566561111112266666666666662226666222222200000066566566566000000000006666666666666622226666666666266666666666666666666660455555666666655550555555555555555550555566", "6656656656656656656656656656111116666666666666662222666622222200000656656656656600000000006666666666666622226666666666666666666666666666666666666666666666655555055555555555555505555566", "5665665665665665665665665665665166666666666666662222666666222200006665665665665665000000006666666666666622226666666666666666666666666666666666666666666666665555500555555555550055555666", "6566566566566566566566566566566566666666666666666222666666666600066666566566566566500000006666666666666662226666666666666666666666666666666666666666666666666555555000055500005555556666", "6656656656656656656656656656656656666666666666666222666666666600666656656656656656656000006666666666666662226666666666666666666666666666666666666666666666666655555555500055555555566666", "5665665665665665665665665665665666666666666666666222666666666666666665665665665665665665666666666666666662226666666666666666666666666666666666666666666666666666555555555555555556666666", "6566566566566566566566566566566566666666666666666222266666666666666666566566566566566566566666666666666662222666666666666666666666666666666666666666666666666666665555555555555666666666", "6656656656656656656656656656656656666666666666666222226666666666666656656656656656656656656666666666666662222066666666666666666666666666666666666666666666666666666666665666666666666666", "5665665665665665665665665665665666666666666666662222222666666666666665665665665665665665666666666666666622222026666666666666666666666666666666666666666666666666666666666666666666666666", "6566566566566566566566566566566566666666666666662022222666666666666666566566566566566566566666666666666622222026666666666666666666666666666666666666666666666666666666666666666666666666", "6656656656656656656656656656656656666666666666662022222666666666666656656656656656656656656666666666666622222026666666666666666666666666666666666666666666666666666666666666666666666666", "5665665665665665665665665665665666666666666666662022222666666666666665665665665665665665666666666666666662000066666666666666666666666666666666666666666666666666666666666666666666666666", "6566566566566566566566566566566566666666666666662000222666666666666666566566566566566566566666666666666666000666666666666666666666666666666666666666666666666666666666666666666666666666", "6656656656656656656656656656656656666666666666666000226666666666666656656656656656656656656666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "5665665665665665665665665665665666666666666666666666666666666666666665665665665665665665666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "6566566566566566566566566566566566666666666666666666666666666666666666566566566566566566566666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666", "6656656656656656656656656656656656666666666666666666666666666666666656656656656656656656656666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666"], "stairs": [[33, 27], [68, 22], [94, 23], [123, 21], [132, 19], [143, 26]], "camp": [3, 21], "campName": "Trại Làng Tuyết", "checkpoints": [{"x": 35, "y": 23, "name": "Trại Rừng Thông Tuyết"}, {"x": 65, "y": 23, "name": "Trại Hồ Băng Nứt"}, {"x": 93, "y": 22, "name": "Trại Hang Băng"}, {"x": 121, "y": 22, "name": "Trại Lâu Đài Băng"}, {"x": 152, "y": 23, "name": "Trại Arena Vua Băng"}], "secrets": [{"name": "Rương sau nhà kho làng tuyết", "x": 17, "y": 7, "hint": "Ngách sau nhà kho phía tây làng tuyết"}, {"name": "Rương bãi thông già", "x": 51, "y": 41, "hint": "Bãi thông già phía đông, sau tảng đá tuyết"}, {"name": "Rương đảo đá hồ băng", "x": 81, "y": 8, "hint": "Đảo đá nhỏ phía tây hồ băng"}, {"name": "Rương ngách tinh thể hang băng", "x": 107, "y": 40, "hint": "Ngách tinh thể phía đông hang băng"}, {"name": "Rương hầm kho lâu đài băng", "x": 137, "y": 7, "hint": "Hầm kho phía tây lâu đài băng"}], "waves": [{"x": 18, "y": 18, "radius": 3, "enemies": ["wolf", "wolf", "frostArcher"]}, {"x": 50, "y": 21, "radius": 3, "enemies": ["frostArcher", "wolf", "wraith"]}, {"x": 76, "y": 21, "radius": 4, "enemies": ["wraith", "wraith", "frostGolem"]}, {"x": 103, "y": 19, "radius": 3, "enemies": ["crystalSpider", "crystalSpider", "crystalSpider", "frostArcher"]}, {"x": 133, "y": 20, "radius": 4, "enemies": ["frostGolem", "wraith", "frostArcher", "wolf"]}, {"x": 168, "y": 24, "radius": 7, "enemies": ["wraith", "wraith"], "condition": "boss_hp_below_0.65"}, {"x": 168, "y": 24, "radius": 7, "enemies": ["frostGolem", "wraith", "wraith"], "condition": "boss_hp_below_0.30"}], "placed": [{"type": "wolf", "x": 13, "y": 19, "aggro": 6}, {"type": "wolf", "x": 19, "y": 16, "aggro": 6}, {"type": "frostArcher", "x": 26, "y": 27, "aggro": 6}, {"type": "wolf", "x": 36, "y": 23, "aggro": 6}, {"type": "frostArcher", "x": 41, "y": 22, "aggro": 6}, {"type": "wraith", "x": 47, "y": 16, "aggro": 6}, {"type": "wolf", "x": 55, "y": 28, "aggro": 6}, {"type": "wraith", "x": 65, "y": 25, "aggro": 6}, {"type": "frostArcher", "x": 71, "y": 20, "aggro": 6}, {"type": "frostGolem", "x": 78, "y": 22, "aggro": 6}, {"type": "wraith", "x": 85, "y": 27, "aggro": 6}, {"type": "crystalSpider", "x": 94, "y": 24, "aggro": 6}, {"type": "frostArcher", "x": 99, "y": 18, "aggro": 6}, {"type": "crystalSpider", "x": 104, "y": 21, "aggro": 6}, {"type": "wraith", "x": 112, "y": 25, "aggro": 6}, {"type": "frostGolem", "x": 122, "y": 20, "aggro": 6}, {"type": "wraith", "x": 128, "y": 20, "aggro": 6}, {"type": "frostArcher", "x": 133, "y": 18, "aggro": 6}, {"type": "frostGolem", "x": 138, "y": 26, "aggro": 6}, {"type": "wraith", "x": 145, "y": 24, "aggro": 6}, {"type": "wraith", "x": 157, "y": 24, "aggro": 6}, {"type": "wraith", "x": 157, "y": 24, "aggro": 6}, {"type": "frostGolem", "x": 163, "y": 17, "aggro": 6}, {"type": "frostArcher", "x": 163, "y": 31, "aggro": 6}, {"type": "boss", "x": 172, "y": 24, "aggro": 10}], "pickups": [["coin", 9, 22], ["gem", 17, 7], ["potion", 33, 24], ["gem", 51, 41], ["coin", 59, 31], ["gem", 81, 8], ["potion", 107, 23], ["gem", 107, 40], ["potion", 87, 25], ["coin", 125, 23], ["gear", 137, 7], ["potion", 143, 23], ["coin", 155, 24]], "rewards": {"emerald": 170, "gearChance": 0.85, "gearPower": 20}, "zones": [{"x0": 0, "x1": 32, "kind": "outdoor", "name": "Làng Tuyết", "bg": 8893913, "fog": 8893913, "hemi": 0.95}, {"x0": 32, "x1": 62, "kind": "outdoor", "name": "Rừng Thông Tuyết", "bg": 7314054, "fog": 7314054, "hemi": 0.9}, {"x0": 62, "x1": 90, "kind": "outdoor", "name": "Hồ Băng Nứt", "bg": 6132932, "fog": 6132932, "hemi": 0.85}, {"x0": 90, "x1": 118, "kind": "cave", "name": "Hang Băng", "bg": 660512, "fog": 660512, "hemi": 0.55}, {"x0": 118, "x1": 148, "kind": "dungeon", "name": "Lâu Đài Băng", "bg": 4877718, "fog": 4877718, "hemi": 0.65}, {"x0": 148, "x1": 184, "kind": "boss", "name": "Arena Vua Băng", "bg": 3362926, "fog": 3362926, "hemi": 0.65}], "routeLength": 184, "segRanges": [[0, 32], [32, 62], [62, 90], [90, 118], [118, 148], [148, 184]], "segThemes": ["snow", "pine", "lake", "icecave", "castle", "frostarena"], "gateUnlocks": {"2": 90, "3": 118, "4": 148}, "propTypes": {"177,35": "crystal_pillar", "174,12": "brazier", "174,36": "crystal_pillar", "171,37": "crystal_pillar", "168,11": "brazier", "165,11": "brazier", "162,12": "crystal_pillar", "162,36": "brazier", "159,13": "crystal_pillar", "159,35": "crystal_pillar", "156,15": "brazier", "156,33": "crystal_pillar", "153,29": "brazier", "150,30": "brazier", "147,21": "brazier", "147,31": "ice_cannon", "144,21": "ice_cannon", "144,31": "ice_pillar", "138,19": "barrel", "135,16": "brazier", "132,24": "barrel", "129,13": "brazier", "129,23": "brazier", "126,14": "brazier", "126,24": "ice_cannon", "123,16": "brazier", "120,19": "ice_pillar", "120,29": "ice_pillar", "114,24": "brazier", "114,30": "crystal", "111,22": "crystal", "111,29": "brazier", "105,17": "brazier", "102,16": "stalagmite_ice", "99,16": "stalagmite_ice", "96,18": "crystal", "96,24": "brazier", "93,21": "brazier", "93,27": "crystal", "60,23": "barrel", "57,23": "ice_pillar", "57,32": "barrel", "54,20": "ice_pillar", "54,30": "barrel", "48,14": "pine_tree", "48,24": "pine_tree", "45,13": "pine_tree", "45,23": "ice_pillar", "42,14": "pine_tree", "39,17": "pine_tree", "39,26": "barrel", "36,20": "barrel", "36,29": "barrel", "30,22": "barrel", "30,32": "brazier", "27,20": "barrel", "27,31": "brazier", "24,18": "brazier", "24,28": "barrel", "21,15": "pine_tree", "21,25": "barrel", "18,12": "pine_tree", "15,22": "brazier", "12,12": "pine_tree", "12,23": "brazier", "9,25": "brazier", "6,16": "barrel", "6,27": "barrel", "3,18": "brazier", "3,29": "brazier", "17,7": "chest", "51,41": "chest", "81,8": "chest", "107,40": "chest", "137,7": "chest", "90,26": "gate", "118,26": "gate", "148,25": "gate", "179,24": "exit_portal", "172,24": "boss_spawn"}, "decorSegs": [[16777215, 16757575, 14412542], [16777215, 3046747, 14412542], [8246268, 16777215, 3718648], [8246268, 10336460, 14742270], [2450411, 14412542, 16777215], [8246268, 16777215, 13938487]]}
];

/* ---------------- Quái (số liệu từ gói đối tác, cân bằng lại) ---------------- */
const ENEMY_TYPES = {
  skeleton:{name:'Lính Xương', hp:46, speed:2.35, dmg:9,  range:1.15, cd:1.05, xp:18, scale:1.0, kind:'melee',
    skin:'#e8e4d2', armor:'#6b7280', accent:'#374151', eye:'#1a1a1a', weapon:'sword', weaponColor:'#c9d1d9'},
  archer:  {name:'Cung Thủ Hầm Mộ', hp:34, speed:2.0, dmg:11, range:7.5, cd:1.8, xp:24, scale:1.0, kind:'ranged',
    skin:'#d8cdb0', armor:'#4b5563', accent:'#7c3aed', eye:'#2a1052', weapon:'bow', weaponColor:'#7c4a21'},
  imp:     {name:'Quỷ Lửa Nhỏ', hp:30, speed:3.15, dmg:8, range:3.6, cd:1.45, xp:26, scale:0.85, kind:'imp',
    skin:'#f97316', armor:'#7f1d1d', accent:'#fde68a', eye:'#fff7cc', weapon:'claw', weaponColor:'#fde68a'},
  brute:   {name:'Khổng Lồ Lò Rèn', hp:170, speed:1.45, dmg:19, range:1.7, cd:1.8, xp:58, scale:1.45, kind:'brute',
    skin:'#8a7f76', armor:'#292524', accent:'#f97316', eye:'#ffb020', weapon:'hammer', weaponColor:'#57534e'},
  wraith:  {name:'Hồn Băng', hp:58, speed:2.6, dmg:13, range:5.2, cd:1.65, xp:48, scale:1.05, kind:'wraith',
    skin:'#d6f2ff', armor:'#0369a1', accent:'#e0f2fe', eye:'#0369a1', weapon:'staff', weaponColor:'#7dd3fc'},
  spider:  {name:'Nhện Hang', hp:32, speed:3.3, dmg:8, range:1.0, cd:0.9, xp:26, scale:0.8, kind:'melee',
    skin:'#3a3348', armor:'#241e33', accent:'#7dd3fc', eye:'#ff4040', weapon:'claw', weaponColor:'#9aa7c2'},
  wolf:    {name:'Sói Tuyết', hp:38, speed:3.5, dmg:8, range:1.0, cd:0.9, xp:22, scale:0.85, kind:'melee',
    skin:'#e2e8f0', armor:'#94a3b8', accent:'#38bdf8', eye:'#0ea5e9', weapon:'claw', weaponColor:'#e0f2fe'},
  frostArcher:{name:'Cung Thủ Băng', hp:34, speed:1.9, dmg:11, range:7, cd:1.8, xp:26, scale:1.0, kind:'ranged',
    skin:'#dbeafe', armor:'#1d4ed8', accent:'#bae6fd', eye:'#1e3a8a', weapon:'bow', weaponColor:'#7dd3fc'},
  crystalSpider:{name:'Nhện Tinh Thể', hp:32, speed:3.3, dmg:8, range:1.0, cd:0.9, xp:28, scale:0.8, kind:'melee',
    skin:'#7dd3fc', armor:'#0c4a6e', accent:'#e0f2fe', eye:'#e0f2fe', weapon:'claw', weaponColor:'#bae6fd'},
  frostGolem:{name:'Khổng Lồ Băng', hp:155, speed:1.35, dmg:19, range:1.6, cd:1.7, xp:60, scale:1.45, kind:'brute',
    skin:'#a5c8e0', armor:'#33506e', accent:'#38bdf8', eye:'#7dd3fc', weapon:'hammer', weaponColor:'#9fd8f5'},
  magmaBoss:{name:'Chúa Lò Magma', hp:1100, speed:1.6, dmg:26, range:2.4, cd:1.6, xp:520, scale:2.4, kind:'boss',
    skin:'#4a2a1a', armor:'#2b1a12', accent:'#ff7a1a', eye:'#ffb020', weapon:'hammer', weaponColor:'#ff8c42'},
  boss:    {name:'Vua Băng Cổ', hp:1250, speed:1.55, dmg:27, range:2.4, cd:1.6, xp:550, scale:2.4, kind:'boss',
    skin:'#eaf7ff', armor:'#1e3a8a', accent:'#38bdf8', eye:'#38bdf8', weapon:'greatsword', weaponColor:'#bae6fd'},
};

/* ---------------- Đồ rơi / trang bị ---------------- */
const RARITIES = [
  {name:'THƯỜNG', color:'#c9d1d9', mult:1},
  {name:'HIẾM', color:'#38bdf8', mult:1.55},
  {name:'HUYỀN THOẠI', color:'#f59e0b', mult:2.3},
];
const ENCHANTS = [
  {id:'dmg',   name:'Sát Thương', desc:'+15% sát thương'},
  {id:'leech', name:'Hút Máu',    desc:'Hút 8% sát thương thành máu'},
  {id:'speed', name:'Tốc Độ',     desc:'+12% tốc độ chạy'},
  {id:'fire',  name:'Lửa Thiêng', desc:'Đòn đánh đốt cháy quái'},
  {id:'tank',  name:'Bất Khuất',  desc:'+40 máu tối đa'},
];
const LOOT_NAMES = {
  weapon:['Kiếm Đá Mộ','Rìu Lò Rèn','Kiếm Băng Giá','Chùy Khổng Lồ','Đao Hồn Ma','Kiếm Vua Cổ','Gậy Hồn Ma','Nỏ Lò Rèn'],
  armor:['Giáp Xương','Giáp Dung Nham','Giáp Pha Lê Băng','Áo Choàng Hầm Mộ','Giáp Thép Đen'],
  artifact:['Bùa Lửa','Ngọc Băng','Mắt Hồn Ma','Tim Dung Nham','Vương Miện Băng Cổ'],
};
const LOOT_COLORS = ['#c9d1d9','#f97316','#38bdf8','#a78bfa','#f59e0b','#34d399'];
function rollLoot(levelIdx, forceRarity=null, forceSlot=null){
  const slot = forceSlot || ['weapon','armor','artifact'][randi(0,2)];
  let rarity = forceRarity;
  if(rarity===null){ const r=Math.random(); rarity = r<0.55?0 : r<0.88?1 : 2; }
  const base = 10 + levelIdx*7 + save.level*2;
  const power = Math.round(base * RARITIES[rarity].mult * rand(0.9,1.25));
  const item = { slot, rarity, power,
    name: LOOT_NAMES[slot][randi(0,LOOT_NAMES[slot].length-1)],
    dmg:0, hp:0, speed:0, enchant:null,
    color: LOOT_COLORS[randi(0,LOOT_COLORS.length-1)] };
  if(slot==='weapon') item.dmg = Math.round(power*0.85);
  if(slot==='armor') item.hp = Math.round(power*2.4);
  if(slot==='artifact'){ item.dmg = Math.round(power*0.35); item.hp = Math.round(power*1.1); }
  if(rarity>=1) item.enchant = ENCHANTS[randi(0,ENCHANTS.length-1)].id;
  if(rarity===2 && !item.enchant) item.enchant='fire';
  return item;
}
function enchantOf(id){ return ENCHANTS.find(e=>e.id===id); }
function itemStatsText(it){
  const parts=[`⚡ Sức mạnh ${it.power}`];
  if(it.dmg) parts.push(`⚔️ +${it.dmg} sát thương`);
  if(it.hp) parts.push(`❤️ +${it.hp} máu`);
  if(it.enchant) parts.push(`✨ ${enchantOf(it.enchant).name}: ${enchantOf(it.enchant).desc}`);
  return parts.join('<br>');
}

/* ---------------- Renderer / Scene ---------------- */
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
const TEST_MODE=new URLSearchParams(location.search).has('test');
let pixelCap=TEST_MODE?0.55:Math.min(window.devicePixelRatio||1, 1.25);
renderer.setPixelRatio(pixelCap);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !TEST_MODE;
renderer.shadowMap.type = THREE.PCFShadowMap;
$('game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, innerWidth/innerHeight, 0.1, 140);
addEventListener('resize', ()=>{
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
const hemi = new THREE.HemisphereLight(0xffffff, 0x334433, 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = !TEST_MODE;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-15; sun.shadow.camera.right=15;
sun.shadow.camera.top=15; sun.shadow.camera.bottom=-15;
sun.shadow.camera.near=1; sun.shadow.camera.far=60;
sun.shadow.bias=-0.0006;
scene.add(sun); scene.add(sun.target);
const torchLights = [];
for(let i=0;i<3;i++){ const L=new THREE.PointLight(0xffb347, 0, 9, 1.6); scene.add(L); torchLights.push(L); }

const BOX = new THREE.BoxGeometry(1,1,1);
const CAP = new THREE.BoxGeometry(1,0.09,1);
function stdMat(tex, opts={}){ const o=Object.assign({map:tex||null},opts);
  delete o.roughness; delete o.metalness; return new THREE.MeshLambertMaterial(o); }
function colorMat(color, opts={}){ const o=Object.assign({color},opts);
  delete o.roughness; delete o.metalness; return new THREE.MeshLambertMaterial(o); }
function boxMesh(w,h,d,mat,x=0,y=0,z=0){
  const m=new THREE.Mesh(BOX,mat); m.scale.set(w,h,d); m.position.set(x,y,z);
  m.castShadow=true; m.receiveShadow=true; return m;
}
const hash2=(x,y)=>{ let n=Math.sin(x*127.1+y*311.7)*43758.5453; return n-Math.floor(n); };

/* ---------------- Nhân vật xếp khối ---------------- */
function faceTex(def, isPlayer){
  return makeTex(64,(c,s)=>{
    c.fillStyle=def.skin; c.fillRect(0,0,s,s);
    speckle(c,s,[def.skin],60,4);
    if(isPlayer){ c.fillStyle='#4a2f18'; c.fillRect(0,0,s,14); c.fillRect(0,14,8,20); c.fillRect(s-8,14,8,20);
      c.fillStyle='#e0342a'; c.fillRect(0,14,s,7); c.fillStyle='#ffd94d'; c.fillRect(28,14,8,7); }
    if(def.kind==='melee' && def.name.includes('Xương') || def.name==='Lính Xương'){
      c.fillStyle='#141414'; c.fillRect(10,24,14,14); c.fillRect(40,24,14,14); c.fillRect(28,40,8,8);
      c.fillStyle='#f5f2e4'; for(let i=0;i<5;i++)c.fillRect(16+i*7,50,4,10);
      c.fillStyle='#141414'; for(let i=0;i<4;i++)c.fillRect(21+i*7,50,3,10);
    } else {
      c.fillStyle='#ffffff'; c.fillRect(12,26,12,10); c.fillRect(40,26,12,10);
      c.fillStyle=def.eye; c.fillRect(16,28,6,7); c.fillRect(44,28,6,7);
      c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(24,48,16,4);
      if(def.kind==='imp'){ c.fillStyle='#7f1d1d'; c.fillRect(8,16,48,6); }
      if(def.kind==='boss'){ c.fillStyle='#bae6fd'; c.fillRect(8,18,48,5);
        c.fillStyle='#38bdf8'; c.fillRect(14,26,12,10); c.fillRect(38,26,12,10); }
    }
  });
}
function torsoTex(def, isPlayer){
  return makeTex(64,(c,s)=>{
    c.fillStyle=def.armor; c.fillRect(0,0,s,s);
    speckle(c,s,[def.armor],120,4);
    c.fillStyle='rgba(255,255,255,.20)'; c.fillRect(0,0,s,8); c.fillRect(24,0,16,s);
    c.fillStyle=def.accent; c.save(); c.translate(32,30); c.rotate(Math.PI/4); c.fillRect(-9,-9,18,18); c.restore();
    c.fillStyle=isPlayer?'#ffd94d':'#e8ecf5'; c.save(); c.translate(32,30); c.rotate(Math.PI/4); c.fillRect(-4,-4,8,8); c.restore();
    c.fillStyle='#2b2118'; c.fillRect(0,52,s,9);
    c.fillStyle='#d4af37'; c.fillRect(27,53,10,7);
  });
}
function limbTex(color, accent){ return makeTex(32,(c,s)=>{
  c.fillStyle=color;c.fillRect(0,0,s,s); speckle(c,s,[color],50,4);
  c.fillStyle=accent;c.fillRect(0,0,s,7); c.fillRect(0,s-6,s,6); }); }

const PLAYER_DEF = {name:'Anh Hùng', skin:'#f2c184', armor:'#2f6fb2', accent:'#e0342a', eye:'#222222',
  kind:'player', scale:1.0, weapon:'sword', weaponColor:'#c9d1d9'};

function makeWeapon(kind, color){
  const g=new THREE.Group();
  const blade=colorMat(color,{metalness:0.55,roughness:0.35});
  const dark=colorMat('#3a2a18');
  const gold=colorMat('#d4af37',{metalness:0.6,roughness:0.3});
  if(kind==='sword'||kind==='greatsword'){
    const L=kind==='greatsword'?1.35:0.95, W=kind==='greatsword'?0.17:0.12;
    g.add(boxMesh(W,L,0.045,blade,0,L/2+0.12,0));
    g.add(boxMesh(W*0.7,0.16,0.04,blade,0,L+0.18,0));
    g.add(boxMesh(0.34,0.07,0.09,gold,0,0.1,0));
    g.add(boxMesh(0.07,0.2,0.07,dark,0,-0.02,0));
  } else if(kind==='bow'){
    const wood=colorMat('#7c4a21');
    g.add(boxMesh(0.06,0.95,0.06,wood,0,0.35,0));
    const t1=boxMesh(0.06,0.4,0.06,wood,0.1,0.85,0); t1.rotation.z=-0.5; g.add(t1);
    const t2=boxMesh(0.06,0.4,0.06,wood,0.1,-0.15,0); t2.rotation.z=0.5; g.add(t2);
    g.add(boxMesh(0.02,1.05,0.02,colorMat('#e8ecf5'),0.17,0.35,0));
  } else if(kind==='hammer'){
    g.add(boxMesh(0.09,0.85,0.09,dark,0,0.3,0));
    g.add(boxMesh(0.42,0.34,0.34,blade,0,0.82,0));
    g.add(boxMesh(0.46,0.1,0.38,colorMat('#f97316',{emissive:0x903c00,emissiveIntensity:0.7}),0,0.82,0));
  } else if(kind==='staff'){
    g.add(boxMesh(0.07,1.1,0.07,colorMat('#33506e'),0,0.4,0));
    const orb=new THREE.Mesh(new THREE.OctahedronGeometry(0.17),
      colorMat(color,{emissive:new THREE.Color(color),emissiveIntensity:0.9,roughness:0.2}));
    orb.position.y=1.05; orb.castShadow=true; g.add(orb); g.userData.orb=orb;
  } else if(kind==='axe'){
    g.add(boxMesh(0.08,1.0,0.08,dark,0,0.38,0));
    g.add(boxMesh(0.42,0.5,0.07,blade,0.22,0.72,0));
    g.add(boxMesh(0.16,0.34,0.07,blade,0.42,0.72,0));
    g.add(boxMesh(0.2,0.16,0.1,gold,0,0.72,0));
    g.add(boxMesh(0.1,0.16,0.1,gold,0,-0.14,0));
  } else if(kind==='dao'){
    const b1=boxMesh(0.16,0.95,0.045,blade,0.03,0.6,0); b1.rotation.z=-0.1; g.add(b1);
    const b2=boxMesh(0.13,0.34,0.04,blade,0.13,1.16,0); b2.rotation.z=-0.42; g.add(b2);
    g.add(boxMesh(0.3,0.07,0.09,gold,0,0.1,0));
    g.add(boxMesh(0.07,0.22,0.07,colorMat('#7f1d1d'),0,-0.03,0));
    g.add(boxMesh(0.05,0.2,0.02,colorMat('#e0342a'),-0.05,-0.22,0));
  } else if(kind==='crossbow'){
    const wood=colorMat('#6b4423');
    g.add(boxMesh(0.12,0.16,0.85,wood,0,0.18,0.18));
    g.add(boxMesh(0.95,0.07,0.09,wood,0,0.24,0.52));
    const t1=boxMesh(0.34,0.06,0.07,wood,-0.58,0.24,0.42); t1.rotation.y=0.5; g.add(t1);
    const t2=boxMesh(0.34,0.06,0.07,wood,0.58,0.24,0.42); t2.rotation.y=-0.5; g.add(t2);
    g.add(boxMesh(0.03,0.03,0.8,blade,0,0.3,0.2));
    g.add(boxMesh(0.12,0.12,0.03,blade,0,0.3,0.62));
    g.add(boxMesh(0.9,0.02,0.02,colorMat('#e8ecf5'),0,0.26,0.44));
  } else { // claw
    for(let i=-1;i<=1;i++){ const cl=boxMesh(0.05,0.34,0.05,blade,i*0.09,0.18,0); cl.rotation.z=i*0.35; g.add(cl); }
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; });
  return g;
}

function makeCharacter(def, isPlayer=false){
  const root=new THREE.Group();       // vị trí + hướng
  const body=new THREE.Group();       // lăn / ngã / nhún
  root.add(body);
  const mats=[];
  const M=(tex,opts)=>{ const m=stdMat(tex,opts); mats.push(m); return m; };
  const skinM=M(limbTex(def.skin,def.skin));
  const armorM=M(limbTex(def.armor,def.accent));
  const legM=M(limbTex(isPlayer?'#3a4a6b':def.accent,def.armor));
  const torsoM=M(torsoTex(def,isPlayer));
  const faceM=M(faceTex(def,isPlayer));
  const hairM=M(limbTex(isPlayer?'#4a2f18':def.armor,def.accent));

  const legL=new THREE.Group(); legL.position.set(-0.16,0.58,0);
  legL.add(boxMesh(0.27,0.58,0.29,legM,0,-0.29,0));
  legL.add(boxMesh(0.29,0.12,0.38,colorMat('#2b2118'),0,-0.53,0.04));
  const legR=legL.clone(); legR.position.x=0.16;
  body.add(legL,legR);

  const torso=new THREE.Mesh(BOX,[armorM,armorM,armorM,armorM,torsoM,armorM]);
  torso.scale.set(0.64,0.68,0.38); torso.position.y=0.92;
  torso.castShadow=torso.receiveShadow=true; body.add(torso);
  // giáp vai
  body.add(boxMesh(0.3,0.18,0.42,armorM,-0.44,1.22,0));
  body.add(boxMesh(0.3,0.18,0.42,armorM, 0.44,1.22,0));

  const armL=new THREE.Group(); armL.position.set(-0.44,1.2,0);
  armL.add(boxMesh(0.23,0.62,0.25,armorM,0,-0.28,0));
  armL.add(boxMesh(0.21,0.18,0.23,skinM,0,-0.66,0));
  const armR=armL.clone(); armR.position.x=0.44;
  body.add(armL,armR);

  const head=new THREE.Mesh(BOX,[skinM,skinM,hairM,skinM,faceM,skinM]);
  head.scale.set(0.54,0.54,0.54); head.position.y=1.56;
  head.castShadow=head.receiveShadow=true; body.add(head);

  if(def.kind==='imp'){ // sừng
    const hornM=colorMat('#fde68a');
    const h1=boxMesh(0.1,0.3,0.1,hornM,-0.2,1.95,0); h1.rotation.z=0.4; body.add(h1);
    const h2=boxMesh(0.1,0.3,0.1,hornM, 0.2,1.95,0); h2.rotation.z=-0.4; body.add(h2);
  }
  if(def.kind==='boss'){ // vương miện băng + vàng
    const goldM=colorMat('#facc15',{metalness:0.65,roughness:0.25});
    const iceM=colorMat('#7dd3fc',{emissive:0x1a5a7a,emissiveIntensity:0.8,roughness:0.2});
    body.add(boxMesh(0.62,0.16,0.62,goldM,0,1.9,0));
    for(let i=-1;i<=1;i++) body.add(boxMesh(0.13,0.34,0.13,iceM,i*0.22,2.12,0));
    body.add(boxMesh(0.13,0.26,0.13,iceM,-0.26,2.06,0.2));
    body.add(boxMesh(0.13,0.26,0.13,iceM, 0.26,2.06,0.2));
    // áo choàng
    const cape=boxMesh(0.7,1.15,0.07,colorMat('#123a7a'),0,0.78,-0.26); cape.rotation.x=0.1; body.add(cape);
  }
  if(def.kind==='wraith'){ // mũ trùm
    body.add(boxMesh(0.62,0.2,0.62,armorM,0,1.86,0));
    body.add(boxMesh(0.62,0.5,0.1,armorM,0,1.6,-0.28));
  }
  const weapon=makeWeapon(def.weapon, def.weaponColor);
  weapon.position.set(0,-0.68,0.05); weapon.rotation.x=Math.PI/2.4;
  armR.add(weapon);

  // bóng tròn dưới chân
  const blob=new THREE.Mesh(new THREE.CircleGeometry(0.42,20),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.46,depthWrite:false}));
  blob.scale.setScalar(1.18);
  blob.rotation.x=-Math.PI/2; blob.position.y=0.03; root.add(blob);

  root.scale.setScalar(def.scale||1);
  return {root,body,legL,legR,armL,armR,head,torso,weapon,mats,blob,
          torsoMat:torsoM, armorMat:armorM, walkPhase:Math.random()*6};
}
function flashChar(ch,color=0xffffff,amt=0.85){
  ch.mats.forEach(m=>{ if(m.emissive){ m.emissive.setHex(color); m.emissiveIntensity=amt; } });
  ch.flashT=0.12;
}
function updateCharFlash(ch,dt){
  if(ch.flashT>0){ ch.flashT-=dt;
    if(ch.flashT<=0) ch.mats.forEach(m=>{ if(m.emissive) m.emissiveIntensity=0; }); }
}

/* ---------------- Trạng thái game ---------------- */
const G = {
  mode:'menu', levelIdx:0, level:null, W:0, H:0,
  grid:[], solid:new Set(), hazard:new Set(), heights:null,
  group:null, gates:[], chests:[], torches:[], pickups:[], portal:null,
  enemies:[], projectiles:[], telegraphs:[], floaters:[],
  waveIdx:0, boss:null, pendingVictory:false, lootQueue:[], lootOpen:null,
  run:{coins:0,kills:0,loot:[]}, time:0, shake:0, camPos:new THREE.Vector3(0,16,12),
  updateNoticeShown:false,
};
const key=(c,r)=>c+r*G.W;
const cellToWorld=(c,r)=>({x:c-G.W/2+0.5, z:r-G.H/2+0.5});
const worldToCell=(x,z)=>({c:Math.floor(x+G.W/2), r:Math.floor(z+G.H/2)});
function cellAt(c,r){ if(c<0||r<0||c>=G.W||r>=G.H) return '#'; return G.grid[r][c]; }
function groundHAt(x,z){ const {c,r}=worldToCell(x,z);
  if(c<0||r<0||c>=G.W||r>=G.H) return 0; return G.heights[key(c,r)]; }
function isHazardAt(x,z){ const {c,r}=worldToCell(x,z); return G.hazard.has(key(c,r)); }
function hazardKindAt(x,z){
  if(G.level&&G.level.hazardMode==='ice') return 'ice';
  if(!G.level||!G.level.segRanges)
    return G.level&&G.level.hazardSlide?'ice':(G.level&&G.level.hazardDmg>0)?'lava':'water';
  const {c}=worldToCell(x,z);
  const s=G.segOf?G.segOf(c):0;
  return s<2?'water':s===2?'chasm':'lava';
}

function disposeGroup(g){
  if(!g) return;
  g.traverse(o=>{
    if(o.isMesh||o.isInstancedMesh){
      if(o.geometry && o.geometry!==BOX && o.geometry!==CAP) o.geometry.dispose();
      const ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(m=>{ if(m.map) m.map.dispose(); m.dispose(); });
    }
  });
  scene.remove(g);
}

function buildLevel(idx,Lobj){
  const L=Lobj||LEVELS[idx], theme=THEMES[(L.segThemes||[L.theme])[0]];
  G.segRanges=L.segRanges||[[0,9999]];
  G.levelIdx=idx; G.level=L;
  G.H=L.layout.length; G.W=Math.max(...L.layout.map(r=>r.length));
  G.grid=L.layout.map(r=>r.padEnd(G.W,'#').split(''));
  (L.iceCells||[]).forEach(([c,r])=>{ G.grid[r][c]='~'; });
  G.solid=new Set(); G.hazard=new Set();
  G.heights=new Float32Array(G.W*G.H);
  G.stairCells=new Set((L.stairs||[]).map(([c,r])=>key(c,r)));
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++){
    const hv=L.heightmap&&L.heightmap[r]?parseInt(L.heightmap[r][c]||'1',10):1;
    G.heights[key(c,r)]=hv*HU;
  }
  disposeGroup(G.group);
  G.group=new THREE.Group(); scene.add(G.group);
  G.gates=[]; G.chests=[]; G.torches=[]; G.pickups=[]; G.enemies=[]; G.furnaces=[]; G.interactables=[]; G.waveTriggers=[]; G.npcs=[];
  G.projectiles=[]; G.telegraphs=[]; G.boss=null; G.portal=null;
  G.waveIdx=0; G.pendingVictory=false; G.lootQueue=[]; G.lootOpen=null;
  G.run={coins:0,kills:0,loot:[]};

  scene.background=new THREE.Color(theme.bg);
  scene.fog=new THREE.Fog(theme.fog, theme.fogNear, theme.fogFar);
  hemi.color.setHex(theme.hemiSky); hemi.groundColor.setHex(theme.hemiGround);
  hemi.intensity=theme.hemiInt;
  sun.color.setHex(theme.sun); sun.intensity=theme.sunInt;
  torchLights.forEach(l=>l.color.setHex(theme.torch));

  /* texture riêng từng đoạn tuyến (mặt trên/mặt bên khác nhau) */
  const sideMats=(tex,tint)=>{ const o={}; for(let u=1;u<=6;u++){
    const t=tex.clone(); t.needsUpdate=true; t.repeat.set(1,u); o[u]=stdMat(t,{color:tint}); } return o; };
  const sharedTex={ chest:chestTex(false), chestLid:chestTex(true),
    bridge:woodTex('#8a6238','#a97c48','#65451f'), trunk:woodTex('#5d4020','#75552c','#42300f') };
  const matSets=(L.segThemes||[L.theme]).map((tn,si)=>{
    const th=THEMES[tn]; seed=1000+idx*777+si*77;
    const tex={ floor:th.floor(), floorAlt:th.floorAlt(), floorSide:th.floorSide(),
      wallSide:th.wallSide(), wallTop:th.wallTop(), pillar:th.pillar(),
      door:th.door(), hazardTop:th.hazardTop(), hazardSide:th.hazardSide(),
      path:carpetTex(th),
      caveTop:tileTex(th.caveTop||'#4c4a44','#23211e',th.caveTop||'#655f54',th.caveTop||'#37342e',crackDraw('#1c1a17',5)),
      leaf:makeTex(64,(c,s)=>{ c.fillStyle=th.leafBase||'#2f7a2e'; c.fillRect(0,0,s,s);
        speckle(c,s,th.leafSpeck||['#3f9a3a','#226622'],420,4); }) };
    return {
      floorTop:stdMat(tex.floor,{color:0xe2e2e2}), floorAltTop:stdMat(tex.floorAlt,{color:0xd8d8d8}),
      pathTop:stdMat(tex.path), bridgeTop:stdMat(sharedTex.bridge), bridgeSide:stdMat(sharedTex.bridge),
      hazardTop:stdMat(tex.hazardTop,{emissive:th.hazEmissive??0x0a2a44,
        emissiveIntensity:th.hazEmissiveInt??0.35, emissiveMap:tex.hazardTop}),
      hazardSide:stdMat(tex.hazardSide,{color:0x9aa0a8}),
      wallTop:stdMat(tex.wallTop,{color:0xaab0ba}), pillar:stdMat(tex.pillar,{color:0xb4bac2}), door:stdMat(tex.door,{color:0x9aa0aa}),
      caveTop:stdMat(tex.caveTop,{color:0x8f959f}),
      chest:stdMat(sharedTex.chest), chestLid:stdMat(sharedTex.chestLid),
      trunk:stdMat(sharedTex.trunk), leaf:stdMat(tex.leaf),
      wallSide:sideMats(tex.wallSide,0x878d99), floorSide:sideMats(tex.floorSide,0x767c88),
    };
  });
  const segOf=c=>{ const i=G.segRanges.findIndex(([a,b])=>c>=a&&c<b);
    return i===-1?matSets.length-1:Math.min(i,matSets.length-1); };
  G.segOf=segOf; G.matSets=matSets;
  const mat=matSets[0];
  G.themeMat=mat;
  const buckets={};
  const push=(name,material,isCap,x,y,z,sx=1,sy=1,sz=1)=>{
    const chunkX=Math.floor((x+G.W/2)/14), chunkZ=Math.floor((z+G.H/2)/14);
    const bk=name+'@'+chunkX+','+chunkZ+'s'+segOf(Math.round(x+G.W/2-0.5));
    if(!buckets[bk]) buckets[bk]={material,isCap,list:[],
      cx:chunkX*14-G.W/2+7, cz:chunkZ*14-G.H/2+7};
    buckets[bk].list.push([x,y,z,sx,sy,sz]);
  };
  const unitsAt=(c,r)=>Math.round((G.heights[key(clamp(c,0,G.W-1),clamp(r,0,G.H-1))]||HU)/HU);
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++){
    const ch=G.grid[r][c], {x,z}=cellToWorld(c,r);
    const mat=matSets[segOf(c)];
    let h=G.heights[key(c,r)]; const units=Math.max(1,Math.round(h/HU));
    if(ch==='#'){
      G.solid.add(key(c,r));
      const nF=cellAt(c,r-1)!=='#', sF=cellAt(c,r+1)!=='#';
      let ru=units;
      if(nF&&sF) ru=Math.min(units,Math.max(unitsAt(c,r-1),unitsAt(c,r+1))+1); // tường mỏng: cắt thấp
      else if(nF&&!sF) ru=Math.min(units,unitsAt(c,r-1)+1);                    // tường trước: cắt thấp
      else if(sF&&!nF) ru=units;                                               // tường sau: cao
      ru=clamp(ru,1,6);
      push('wallSide'+ru,mat.wallSide[ru],false,x,(ru*HU-0.09-0.6)/2,z,1,ru*HU+0.51,1);
      const zk=(L.zones||[]).find(z=>c>=z.x0&&c<z.x1);
      const wt=zk&&zk.kind!=='outdoor'?'caveTop':'wallTop';
      push(wt,mat[wt],true,x,ru*HU-0.045,z);
      continue;
    }
    if(ch==='~'){
      G.hazard.add(key(c,r));
      const topY=L.hazardSlide?h:0.1;
      push('hazardSide',mat.hazardSide,false,x,topY-0.47,z,1,0.76,1);
      push('hazardTop',mat.hazardTop,true,x,topY-0.045,z);
      if(!L.hazardSlide) G.heights[key(c,r)]=0.1;
    } else if(ch==='='){
      const topY=h+0.1; G.heights[key(c,r)]=topY;
      push('bridgeSide',mat.bridgeSide,false,x,topY-0.7,z,0.94,1.21,0.94);
      push('bridgeTop',mat.bridgeTop,true,x,topY-0.045,z);
    } else {
      push('floorSide'+units,mat.floorSide[units],false,x,(h-0.09-0.6)/2,z,1,h+0.51,1);
      const topB=ch===','?'pathTop':ch==='v'?'caveTop':(hash2(c*3,r*7)>0.5?'floorTop':'floorAltTop');
      push(topB,mat[topB],true,x,h-0.045,z);
    }
    if('PTNRYAD'.includes(ch)) G.solid.add(key(c,r));
    if(ch==='C') G.solid.add(key(c,r));
  }
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(),
        pv=new THREE.Vector3(), sv=new THREE.Vector3();
  G.chunkMeshes=[];
  for(const b in buckets){
    const {material,isCap,list,cx,cz}=buckets[b]; if(!list.length) continue;
    const im=new THREE.InstancedMesh(isCap?CAP:BOX, material, list.length);
    list.forEach((t,i)=>{ pv.set(t[0],t[1],t[2]); sv.set(t[3],t[4],t[5]);
      m4.compose(pv,q,sv); im.setMatrixAt(i,m4); });
    im.receiveShadow=true; im.castShadow=b.startsWith('wallSide');
    im.instanceMatrix.needsUpdate=true;
    im.userData.cx=cx; im.userData.cz=cz; G.chunkMeshes.push(im);
    G.group.add(im);
  }
  /* cầu thang đá 4 bậc (stairs[] v4) */
  (L.stairs||[]).forEach(([c,r])=>{
    const {x,z}=cellToWorld(c,r), h0=G.heights[key(c,r)];
    let dir=[0,-1], best=0;
    [[0,-1],[0,1],[1,0],[-1,0]].forEach(([dc,dr])=>{
      const dh=G.heights[key(clamp(c+dc,0,G.W-1),clamp(r+dr,0,G.H-1))]-h0;
      if(dh>best){best=dh;dir=[dc,dr];}
    });
    const rise=Math.max(best,HU);
    for(let i=0;i<4;i++){
      const f=(i+1)/4, off=-0.375+i*0.25;
      const step=boxMesh(dir[0]?0.25:0.96, rise*f, dir[1]?0.25:0.96, mat.pillar,
        x+dir[0]*off, h0+rise*f/2, z+dir[1]*off);
      G.group.add(step);
    }
  });

  /* props theo ký tự */
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++){
    const ch=G.grid[r][c], {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
    const mat=matSets[segOf(c)], ptype=(L.propTypes||{})[c+','+r];
    if(ch==='P'&&(ptype==='crystal'||ptype==='crystal_pillar'||ptype==='stalagmite'||ptype==='stalagmite_ice'||ptype==='obsidian_pillar')){
      const g=new THREE.Group(); g.position.set(x,h,z);
      if(ptype==='crystal'||ptype==='crystal_pillar'){
        const ice=colorMat('#a5e3ff',{emissive:0x2a7ab8,emissiveIntensity:0.9,roughness:0.15});
        const c1=boxMesh(0.42,1.8,0.42,ice,0,0.9,0); c1.rotation.z=0.15; g.add(c1);
        const c2=boxMesh(0.3,1.1,0.3,ice,0.36,0.55,0.14); c2.rotation.z=-0.3; g.add(c2);
        const c3=boxMesh(0.26,0.85,0.26,ice,-0.36,0.42,-0.1); c3.rotation.x=0.25; g.add(c3);
      } else if(ptype==='stalagmite'||ptype==='stalagmite_ice'){
        const rock=colorMat(ptype==='stalagmite_ice'?0x9fd8f5:0x6b655c,{roughness:0.9});
        g.add(boxMesh(0.8,0.5,0.8,rock,0,0.25,0));
        const spike=new THREE.Mesh(new THREE.ConeGeometry(0.34,1.8,6),rock);
        spike.position.y=1.35; g.add(spike);
        const spike2=new THREE.Mesh(new THREE.ConeGeometry(0.22,1.05,6),rock);
        spike2.position.set(0.35,0.95,0.2); g.add(spike2);
      } else {
        const obs=colorMat('#241c2c',{roughness:0.35,metalness:0.3});
        g.add(boxMesh(0.8,2.6,0.8,obs,0,1.3,0));
        const tip=new THREE.Mesh(new THREE.OctahedronGeometry(0.22),
          colorMat(0xff8c42,{emissive:0xdd5500,emissiveIntensity:1.4}));
        tip.position.y=2.9; g.add(tip);
      }
      G.group.add(g);
    } else if(ch==='P'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      g.add(boxMesh(0.95,0.3,0.95,mat.pillar,0,0.15,0));
      for(let i=0;i<3;i++) g.add(boxMesh(0.72,0.85,0.72,mat.pillar,0,0.72+i*0.85,0));
      g.add(boxMesh(0.98,0.28,0.98,mat.pillar,0,3.0,0));
      G.group.add(g);
    } else if(ch==='N'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      g.add(boxMesh(0.42,1.5,0.42,mat.trunk,0,0.75,0));
      g.add(boxMesh(0.34,0.9,0.34,mat.trunk,0,1.85,0));
      const leafAt=(lx,ly,lz,s)=>g.add(boxMesh(s,s,s,mat.leaf,lx,ly,lz));
      leafAt(0,2.7,0,1.7); leafAt(-0.75,2.35,0.3,1.05); leafAt(0.75,2.4,-0.25,1.05);
      leafAt(0.25,2.3,0.75,1.0); leafAt(-0.3,2.45,-0.7,1.0); leafAt(0,3.6,0,1.1);
      if(L.hazardSlide){ const snow=colorMat('#eef7ff'); g.add(boxMesh(1.2,0.22,1.2,snow,0,4.2,0)); }
      G.group.add(g);
    } else if(ch==='T'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      g.add(boxMesh(0.34,0.5,0.34,mat.pillar,0,0.25,0));
      g.add(boxMesh(0.13,0.85,0.13,mat.trunk,0,0.9,0));
      const flame=new THREE.Mesh(new THREE.ConeGeometry(0.24,0.62,6),
        colorMat(L.hazardSlide?0x7dd3fc:0xffa028,{emissive:L.hazardSlide?0x2a7ab8:0xd96a00,emissiveIntensity:1.6,roughness:0.3}));
      flame.position.y=1.6; g.add(flame);
      const core=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.4,6),
        colorMat(0xfff3b0,{emissive:0xffd94d,emissiveIntensity:2}));
      core.position.y=1.58; g.add(core);
      G.group.add(g);
      G.torches.push({x,z,y:h+1.7,flame,core,phase:Math.random()*9,c,r});
    } else if(ch==='Y'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      const rock=colorMat(L.hazardSlide?0x9fd8f5:segOf(c)>=3?0x6b4a38:0x7a766c,{roughness:0.9});
      g.add(boxMesh(0.8,0.5,0.8,rock,0,0.25,0));
      const spike=new THREE.Mesh(new THREE.ConeGeometry(0.34,1.7,6),rock);
      spike.position.y=1.3; g.add(spike);
      const spike2=new THREE.Mesh(new THREE.ConeGeometry(0.22,1.0,6),rock);
      spike2.position.set(0.35,0.95,0.2); g.add(spike2);
      const hang=new THREE.Mesh(new THREE.ConeGeometry(0.3,1.5,6),rock);
      hang.rotation.x=Math.PI; hang.position.set(-0.2,3.4,-0.15); g.add(hang);
      G.group.add(g);
    } else if(ch==='C'){
      const g=new THREE.Group(); g.position.set(x,h,z); g.rotation.y=hash2(c,r)*0.6-0.3;
      g.add(boxMesh(0.92,0.55,0.72,mat.chest,0,0.28,0));
      const lidPivot=new THREE.Group(); lidPivot.position.set(0,0.55,-0.36);
      lidPivot.add(boxMesh(0.92,0.3,0.72,mat.chestLid,0,0.15,0.36));
      g.add(lidPivot);
      const glow=new THREE.Mesh(new THREE.OctahedronGeometry(0.16),
        colorMat(0xffd94d,{emissive:0xcc8800,emissiveIntensity:1.2}));
      glow.position.y=1.15; g.add(glow);
      G.group.add(g);
      const secret=(L.secrets||[]).find(sc=>sc.x===c&&sc.y===r);
      G.chests.push({x,z,c,r,opened:false,lidPivot,glow,group:g,secret:secret||null,hintShown:false});
    } else if(ch==='R'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      g.add(boxMesh(0.72,0.85,0.72,mat.bridgeTop,0,0.43,0));
      const band=colorMat('#3a3f4a',{metalness:0.6,roughness:0.4});
      g.add(boxMesh(0.76,0.1,0.76,band,0,0.2,0));
      g.add(boxMesh(0.76,0.1,0.76,band,0,0.68,0));
      G.group.add(g);
    } else if(ch==='A'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      const iron=colorMat('#3c414d',{metalness:0.7,roughness:0.35});
      if(ptype==='ice_cannon'){ // pháo băng trên tường thành
        g.add(boxMesh(0.95,0.7,0.95,mat.pillar,0,0.35,0));
        const barrel=boxMesh(0.34,0.34,1.25,colorMat('#2563eb',{metalness:0.5,roughness:0.35}),0,0.95,0.25);
        barrel.rotation.x=-0.35; g.add(barrel);
        const tip=new THREE.Mesh(new THREE.OctahedronGeometry(0.2),
          colorMat(0x7dd3fc,{emissive:0x0284c7,emissiveIntensity:1.5}));
        tip.position.set(0,1.25,0.85); g.add(tip);
      } else if(ptype==='furnace'||(segOf(c)>=4&&!L.hazardSlide)){ // lò rèn lớn
        g.add(boxMesh(0.95,1.05,0.95,mat.pillar,0,0.53,0));
        g.add(boxMesh(0.4,0.95,0.4,mat.pillar,0.22,1.5,-0.2));
        g.add(boxMesh(1.05,0.18,1.05,iron,0,1.12,0));
        const mouth=new THREE.Mesh(BOX,colorMat(0xff7a1a,{emissive:0xdd5500,emissiveIntensity:2}));
        mouth.scale.set(0.55,0.5,0.1); mouth.position.set(0,0.45,0.49); g.add(mouth);
        G.furnaces.push({c,r,mouth,group:g});
      } else {
        g.add(boxMesh(0.6,0.45,0.6,mat.trunk,0,0.23,0));
        g.add(boxMesh(0.95,0.28,0.42,iron,0,0.6,0));
      }
      G.group.add(g);
    }
  }
  /* props phụ (ngai, pha lê...) */
  (L.props||[]).forEach(p=>{
    const {x,z}=cellToWorld(p.col,p.row), h=G.heights[key(p.col,p.row)];
    G.solid.add(key(p.col,p.row));
    const g=new THREE.Group(); g.position.set(x,h,z);
    if(p.type==='throne'){
      const ice=colorMat('#9fd8f5',{emissive:0x1a4a6b,emissiveIntensity:0.5,roughness:0.25});
      const deep=colorMat('#1e4a8a',{roughness:0.4});
      g.add(boxMesh(1.0,0.35,0.95,deep,0,0.18,0));
      g.add(boxMesh(0.95,1.5,0.3,ice,0,1.05,0.32));
      g.add(boxMesh(0.3,2.3,0.3,ice,-0.42,1.5,0.32));
      g.add(boxMesh(0.3,2.9,0.3,ice,0,1.8,0.32));
      g.add(boxMesh(0.3,2.3,0.3,ice,0.42,1.5,0.32));
      g.add(boxMesh(0.22,0.5,0.7,deep,-0.48,0.6,0));
      g.add(boxMesh(0.22,0.5,0.7,deep,0.48,0.6,0));
      const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.24),
        colorMat(0x38bdf8,{emissive:0x0284c7,emissiveIntensity:1.6}));
      gem.position.set(0,2.6,0.1); g.add(gem); g.userData.gem=gem;
    } else if(p.type==='crystal'){
      const ice=colorMat('#a5e3ff',{emissive:0x2a7ab8,emissiveIntensity:0.9,roughness:0.15});
      const c1=boxMesh(0.4,1.6,0.4,ice,0,0.8,0); c1.rotation.z=0.18; g.add(c1);
      const c2=boxMesh(0.3,1.0,0.3,ice,0.35,0.5,0.15); c2.rotation.z=-0.3; g.add(c2);
      const c3=boxMesh(0.26,0.8,0.26,ice,-0.35,0.4,-0.1); c3.rotation.x=0.25; g.add(c3);
    }
    G.group.add(g);
  });

  /* cổng D trong layout */
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++) if(G.grid[r][c]==='D'){
    const {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
    const mat=matSets[segOf(c)];
    const slab=boxMesh(0.96,2.4,0.96,mat.door,x,h+1.2,z);
    const trim=boxMesh(1.06,0.24,1.06,mat.pillar,x,h+2.52,z);
    const post1=boxMesh(0.3,2.9,0.3,mat.pillar,x-0.65,h+1.45,z);
    const post2=boxMesh(0.3,2.9,0.3,mat.pillar,x+0.65,h+1.45,z);
    G.group.add(slab,trim,post1,post2);
    G.gates.push({c,r,open:false,anim:0,meshes:[slab,trim]});
  }

  /* vách bao quanh bản đồ (khối xếp chồng, cao thấp xen kẽ) */
  {
    const ring=[];
    for(let c=-1;c<=G.W;c++){ ring.push([c,-1]); ring.push([c,G.H]); }
    for(let r=0;r<G.H;r++){ ring.push([-1,r]); ring.push([G.W,r]); }
    const im=new THREE.InstancedMesh(BOX, mat.wallSide[2], ring.length);
    const imTop=new THREE.InstancedMesh(CAP, mat.wallTop, ring.length);
    const m4b=new THREE.Matrix4();
    ring.forEach(([c,r],i)=>{
      const x=c-G.W/2+0.5, z=r-G.H/2+0.5;
      const wh=2+(hash2(c*5,r*9)>0.5?1:0);
      m4b.makeScale(1,wh,1); m4b.setPosition(x,wh/2,z); im.setMatrixAt(i,m4b);
      m4b.makeScale(1,1,1); m4b.setPosition(x,wh-0.045,z); imTop.setMatrixAt(i,m4b);
    });
    im.castShadow=im.receiveShadow=true; imTop.receiveShadow=true;
    G.group.add(im,imTop);
  }

  /* trang trí khối nhỏ rải trên đất mở: hoa/cỏ/đá/tuyết/than */
  {
    const decorSegs=L.decorSegs||[[0xff6b9d,0xffd94d,0xffffff]];
    const spots=[];
    for(let r=1;r<G.H-1;r++) for(let c=1;c<G.W-1;c++){
      if(G.grid[r][c]!=='.') continue;
      const hv=hash2(c*13+idx,r*17);
      if(hv<0.08) spots.push([c,r,hv]);
    }
    const im=new THREE.InstancedMesh(BOX, colorMat(0xffffff,{roughness:0.9}), spots.length);
    const m4b=new THREE.Matrix4(), col=new THREE.Color();
    spots.forEach(([c,r,hv],i)=>{
      const {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
      const sc=0.16+hv*1.4;
      m4b.makeScale(sc,sc*(0.7+hv),sc);
      m4b.setPosition(x+(hv-0.5)*0.6, h+sc*0.32, z+(hash2(r,c)-0.5)*0.6);
      im.setMatrixAt(i,m4b);
      const dc=decorSegs[Math.min(segOf(c),decorSegs.length-1)];
      im.setColorAt(i, col.setHex(dc[Math.floor(hv*37)%dc.length]));
    });
    im.castShadow=true; im.receiveShadow=true;
    if(im.instanceColor) im.instanceColor.needsUpdate=true;
    G.group.add(im);
    /* cây phụ trên đất mở (xa đường mòn) */
    let treeCount=0;
    for(let r=2;r<G.H-2 && treeCount<8;r++) for(let c=2;c<G.W-2 && treeCount<8;c++){
      if(G.grid[r][c]!=='.' || segOf(c)>=2 || hash2(c*29+idx*3,r*31)>0.055) continue;
      let nearPath=false;
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++)
        if(','.includes(cellAt(c+dc,r+dr))||cellAt(c+dc,r+dr)==='~') nearPath=true;
      if(nearPath) continue;
      const {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
      G.solid.add(key(c,r));
      const g=new THREE.Group(); g.position.set(x,h,z);
      const ts=0.85+hash2(c,r)*0.5; g.scale.setScalar(ts);
      g.add(boxMesh(0.42,1.5,0.42,mat.trunk,0,0.75,0));
      g.add(boxMesh(0.34,0.9,0.34,mat.trunk,0,1.85,0));
      const leafAt=(lx,ly,lz,sz)=>g.add(boxMesh(sz,sz,sz,mat.leaf,lx,ly,lz));
      leafAt(0,2.7,0,1.7); leafAt(-0.75,2.35,0.3,1.05); leafAt(0.75,2.4,-0.25,1.05);
      leafAt(0.25,2.3,0.75,1.0); leafAt(0,3.6,0,1.1);
      if(L.hazardSlide) g.add(boxMesh(1.2,0.22,1.2,colorMat('#eef7ff'),0,4.2,0));
      G.group.add(g); treeCount++;
    }
  }

  /* trại: lều + lửa trại + vòng hồi máu */
  {
    const [cc,cr]=L.camp, {x,z}=cellToWorld(cc,cr), h=G.heights[key(cc,cr)];
    const g=new THREE.Group(); g.position.set(x,h,z);
    const tentM=colorMat(L.hazardSlide?0x2a6b8a:0x8a5a24);
    for(let i=0;i<3;i++) g.add(boxMesh(1.9-i*0.55,0.42,1.7-i*0.4,tentM,-1.7,0.21+i*0.42,0.4));
    g.add(boxMesh(0.7,0.7,0.7,mat.bridgeTop,1.6,0.35,0.9));
    g.add(boxMesh(0.55,0.55,0.55,mat.bridgeTop,1.6,0.98,0.9));
    for(let i=0;i<4;i++){ const log=boxMesh(0.85,0.16,0.2,mat.trunk,0,0.1,0);
      log.rotation.y=i*Math.PI/4; g.add(log); }
    const flame=new THREE.Mesh(new THREE.ConeGeometry(0.42,1.05,7),
      colorMat(0xffa028,{emissive:0xd96a00,emissiveIntensity:1.8,roughness:0.3}));
    flame.position.y=0.75; g.add(flame);
    const ringM=new THREE.Mesh(new THREE.RingGeometry(2.5,2.75,40),
      new THREE.MeshBasicMaterial({color:0x4ade80,transparent:true,opacity:0.4,side:THREE.DoubleSide,depthWrite:false}));
    ringM.rotation.x=-Math.PI/2; ringM.position.y=0.06; g.add(ringM);
    G.group.add(g);
    G.camp={x,z,c:cc,r:cr,flame,ring:ringM,name:L.campName};
    G.torches.push({x,z,y:h+1.2,flame,core:flame,phase:1,c:cc,r:cr});
  }

  /* checkpoint lửa trại giữa tuyến: hồi máu + điểm hồi sinh */
  G.checkpoints=[]; G.respawn=null;
  (L.checkpoints||[]).forEach(cp=>{
    const {x,z}=cellToWorld(cp.x,cp.y), h=G.heights[key(cp.x,cp.y)];
    const g=new THREE.Group(); g.position.set(x,h,z);
    for(let i=0;i<4;i++){ const log=boxMesh(0.8,0.15,0.18,mat.trunk,0,0.09,0);
      log.rotation.y=i*Math.PI/4; g.add(log); }
    const flame=new THREE.Mesh(new THREE.ConeGeometry(0.38,0.95,7),
      colorMat(0xffa028,{emissive:0xd96a00,emissiveIntensity:1.8,roughness:0.3}));
    flame.position.y=0.68; g.add(flame);
    g.add(boxMesh(0.12,1.9,0.12,mat.trunk,0.85,0.95,0));
    g.add(boxMesh(0.62,0.42,0.06,colorMat('#2e9e5b'),1.18,1.62,0));
    const ringM=new THREE.Mesh(new THREE.RingGeometry(2.2,2.45,36),
      new THREE.MeshBasicMaterial({color:0x4ade80,transparent:true,opacity:0.3,side:THREE.DoubleSide,depthWrite:false}));
    ringM.rotation.x=-Math.PI/2; ringM.position.y=0.06; g.add(ringM);
    G.group.add(g);
    G.checkpoints.push({x,z,c:cp.x,r:cp.y,name:cp.name,flame,ring:ringM,active:false});
    G.torches.push({x,z,y:h+1.1,flame,core:flame,phase:cp.x%7,c:cp.x,r:cp.y});
  });
  G.propCull=G.group.children.filter(o=>!o.isInstancedMesh);
  G.propCull.forEach(o=>o.traverse(m=>{ if(m.isMesh) m.castShadow=false; }));

  /* cổng thoát (hiện sau mục tiêu cuối) */
  {
    const [c,r]=L.exit, {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
    const g=new THREE.Group(); g.position.set(x,h,z);
    g.add(boxMesh(0.36,2.7,0.36,mat.pillar,-0.8,1.35,0));
    g.add(boxMesh(0.36,2.7,0.36,mat.pillar, 0.8,1.35,0));
    g.add(boxMesh(2.0,0.4,0.42,mat.pillar,0,2.9,0));
    const portalMat=new THREE.MeshBasicMaterial({color:0x77808e,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false});
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(1.35,2.5),portalMat);
    plane.position.y=1.35; g.add(plane);
    G.group.add(g);
    G.portal={x,z,active:false,mat:portalMat,plane,group:g};
  }

  /* điểm tương tác theo chuỗi nhiệm vụ */
  G.objectives=L.interact.map((set,si)=>({kind:set.kind,label:set.label,
    total:set.points.length,done:0,captain:set.captain||null,complete:false}));
  L.interact.forEach((set,si)=>{
    if(set.kind==='boss') return;
    set.points.forEach(([c,r])=>createInteractable(set.kind,c,r,si));
  });

  /* vật phẩm nhặt sẵn + quái đặt sẵn + sóng kích hoạt */
  (L.pickups||[]).forEach(([kind,c,r])=>{
    if(kind==='gear'){ const {x,z}=cellToWorld(c,r);
      dropLoot(rollLoot(idx,1),x,z); }
    else spawnPickup(kind,c,r);
  });
  (L.placed||[]).forEach(e=>spawnEnemy(e.type,e.x,e.y,{aggro:e.aggro}));
  (L.waves||[]).forEach(w=>{
    const {x,z}=cellToWorld(w.x,w.y);
    G.waveTriggers.push({x,z,radius:w.radius,enemies:w.enemies,fired:false,condition:w.condition||null});
  });
  updateObjective();
}

const VILLAGER_DEF={name:'Dân Làng',skin:'#f2c184',armor:'#3f7a3a',accent:'#8a5a24',eye:'#222222',
  kind:'npc',scale:0.95,weapon:'claw',weaponColor:'#8a5a24'};
const MINER_DEF={name:'Thợ Mỏ',skin:'#e0a878',armor:'#7a5230',accent:'#f59e0b',eye:'#222222',
  kind:'npc',scale:0.95,weapon:'hammer',weaponColor:'#57534e'};

function createInteractable(kind,c,r,setIdx){
  const {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
  const g=new THREE.Group(); g.position.set(x,h,z);
  const it={kind,c,r,x,z,setIdx,done:false,group:g};
  const mat=G.themeMat;
  if(kind==='rescue'){
    const def=VILLAGER_DEF;
    const npc=makeCharacter(def); npc.root.position.set(x,h,z);
    npc.root.rotation.y=Math.random()*6.28;
    G.group.add(npc.root);
    it.npc=npc; it.npcState='caged';
    const barM=colorMat('#3a3f4a',{metalness:0.6,roughness:0.4});
    [[-0.55,-0.55],[0.55,-0.55],[-0.55,0.55],[0.55,0.55]].forEach(([dx,dz])=>
      g.add(boxMesh(0.09,1.7,0.09,barM,dx,0.85,dz)));
    g.add(boxMesh(1.25,0.1,1.25,barM,0,1.72,0));
    g.add(boxMesh(1.25,0.09,0.09,barM,0,0.9,0.55));
    g.add(boxMesh(1.25,0.09,0.09,barM,0,0.9,-0.55));
    it.cage=g;
  } else if(kind==='banner'){
    g.add(boxMesh(0.12,2.5,0.12,mat.trunk,0,1.25,0));
    g.add(boxMesh(0.9,0.14,0.14,mat.trunk,0,2.42,0));
    const cloth=boxMesh(0.78,1.15,0.07,colorMat('#b3122a'),0,1.8,0.05);
    g.add(cloth);
    g.add(boxMesh(0.4,0.4,0.09,colorMat('#f5f2e4'),0,1.95,0.06));
    g.add(boxMesh(0.7,0.35,0.7,mat.pillar,0,0.18,0));
    it.cloth=cloth;
    G.solid.add(key(c,r));
  } else if(kind==='beacon'){
    g.add(boxMesh(0.8,0.5,0.8,mat.pillar,0,0.25,0));
    g.add(boxMesh(0.55,1.1,0.55,mat.pillar,0,1.0,0));
    g.add(boxMesh(0.85,0.25,0.85,colorMat('#3a3f4a',{metalness:0.6,roughness:0.4}),0,1.68,0));
    const flame=new THREE.Mesh(new THREE.ConeGeometry(0.36,0.95,7),
      colorMat(0x7dd3fc,{emissive:0x2a9ad8,emissiveIntensity:2,roughness:0.3}));
    flame.position.y=2.25; flame.visible=false; g.add(flame);
    it.flame=flame;
    G.solid.add(key(c,r));
  } else if(kind==='torch'){
    g.add(boxMesh(0.8,0.5,0.8,mat.pillar,0,0.25,0));
    g.add(boxMesh(0.5,1.15,0.5,mat.pillar,0,1.05,0));
    g.add(boxMesh(0.85,0.25,0.85,colorMat('#3a3f4a',{metalness:0.6,roughness:0.4}),0,1.75,0));
    const flame=new THREE.Mesh(new THREE.ConeGeometry(0.38,1.0,7),
      colorMat(0xffa028,{emissive:0xd96a00,emissiveIntensity:2,roughness:0.3}));
    flame.position.y=2.35; flame.visible=false; g.add(flame);
    it.flame=flame;
    G.solid.add(key(c,r));
  } else if(kind==='valve'){
    g.add(boxMesh(0.7,1.0,0.7,mat.pillar,0,0.5,0));
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.09,8,18),
      colorMat('#b3122a',{metalness:0.5,roughness:0.4}));
    wheel.position.set(0,1.35,0.42); g.add(wheel);
    g.add(boxMesh(0.12,0.12,0.5,colorMat('#3a3f4a',{metalness:0.6}),0,1.35,0.2));
    const glow=new THREE.Mesh(new THREE.OctahedronGeometry(0.16),
      colorMat(0xff8c42,{emissive:0xdd5500,emissiveIntensity:1.6}));
    glow.position.y=1.95; g.add(glow);
    it.wheel=wheel; it.glow=glow;
    G.solid.add(key(c,r));
  } else if(kind==='seal'||kind==='crystal'){
    const ice=colorMat('#a5e3ff',{emissive:0x2a7ab8,emissiveIntensity:1.0,roughness:0.15});
    g.add(boxMesh(0.85,0.4,0.85,mat.pillar,0,0.2,0));
    const c1=boxMesh(0.42,1.7,0.42,ice,0,1.2,0); c1.rotation.z=0.15; g.add(c1);
    const c2=boxMesh(0.3,1.05,0.3,ice,0.36,0.85,0.14); c2.rotation.z=-0.3; g.add(c2);
    const c3=boxMesh(0.26,0.8,0.26,ice,-0.36,0.75,-0.1); c3.rotation.x=0.25; g.add(c3);
    it.crystalGroup=g;
    G.solid.add(key(c,r));
  } else if(kind==='cannon'){
    g.add(boxMesh(0.95,0.7,0.95,mat.pillar,0,0.35,0));
    const barrel=boxMesh(0.34,0.34,1.25,colorMat('#2563eb',{metalness:0.5,roughness:0.35}),0,0.95,0.25);
    barrel.rotation.x=-0.35; g.add(barrel); it.barrel=barrel;
    const tip=new THREE.Mesh(new THREE.OctahedronGeometry(0.2),
      colorMat(0x7dd3fc,{emissive:0x0284c7,emissiveIntensity:1.5}));
    tip.position.set(0,1.25,0.85); g.add(tip); it.tip=tip;
    G.solid.add(key(c,r));
  } else if(kind==='furnace'){
    // lò rèn mục tiêu: dựng lò riêng tại điểm (prop A gần đó là trang trí)
    g.add(boxMesh(0.95,1.05,0.95,mat.pillar,0,0.53,0));
    g.add(boxMesh(0.4,0.95,0.4,mat.pillar,0.22,1.5,-0.2));
    const iron=colorMat('#3c414d',{metalness:0.7,roughness:0.35});
    g.add(boxMesh(1.05,0.18,1.05,iron,0,1.12,0));
    const mouth=new THREE.Mesh(BOX,colorMat(0xff7a1a,{emissive:0xdd5500,emissiveIntensity:2}));
    mouth.scale.set(0.55,0.5,0.1); mouth.position.set(0,0.45,0.49); g.add(mouth);
    it.furnace={c,r,mouth,group:g};
    G.solid.add(key(c,r));
  } else if(kind==='gate'){
    it.gate=G.gates.find(gt=>gt.c===c&&gt.r===r);
  }
  /* cột sáng chỉ mục tiêu */
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.42,7,12,1,true),
    new THREE.MeshBasicMaterial({color:0xffd94d,transparent:true,opacity:0.52,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  beam.position.set(x,h+3.5,z);
  G.group.add(beam);
  it.beam=beam;
  G.group.add(g);
  G.interactables.push(it);
  return it;
}

function spawnPickup(kind,c,r,wx=null,wz=null){
  const pos = wx!==null ? {x:wx,z:wz} : cellToWorld(c,r);
  const h=groundHAt(pos.x,pos.z);
  const colors={coin:0xffd94d,emerald:0x2ee66b,gem:0x38bdf8,potion:0xe11d63};
  const g=new THREE.Group(); g.position.set(pos.x,h+0.55,pos.z);
  let mesh;
  if(kind==='potion'){
    mesh=boxMesh(0.3,0.42,0.3,colorMat(colors[kind],{emissive:0x7a0a30,emissiveIntensity:0.7,roughness:0.25}));
    const neck=boxMesh(0.14,0.2,0.14,colorMat('#f5e6c8'),0,0.3,0); g.add(neck);
  } else {
    mesh=new THREE.Mesh(new THREE.OctahedronGeometry(kind==='coin'?0.22:0.3),
      colorMat(colors[kind],{emissive:new THREE.Color(colors[kind]).multiplyScalar(0.45),roughness:0.2,metalness:0.3}));
    mesh.castShadow=true;
  }
  g.add(mesh); G.group.add(g);
  G.pickups.push({kind,x:pos.x,z:pos.z,group:g,mesh,phase:Math.random()*9,taken:false});
}

/* ---------------- Người chơi ---------------- */
ENEMY_TYPES.captain={name:'Đội Trưởng Xương',hp:320,speed:2.1,dmg:17,range:1.5,cd:1.25,xp:160,scale:1.4,
  kind:'brute',skin:'#e8e4d2',armor:'#5c1220',accent:'#d4af37',eye:'#ff4040',weapon:'greatsword',weaponColor:'#e8ecf5'};

const P = { x:0,z:0,y:0,groundH:0,angle:0,hp:120,maxHp:120,shield:0,
  speed:5.4, vx:0,vz:0, attackCd:0,attackAnim:0,combo:0, rollT:0,rollCd:0,rollDx:0,rollDz:0,
  skill1Cd:0,skill2Cd:0,potionCd:0,hurtT:0,hazardT:0,dead:false,char:null,artifactOrb:null };
function playerStats(){
  const g=save.gear;
  let dmg=10+g.weapon.dmg+g.artifact.dmg+(save.level-1)*2+(save.weaponUp||0)*3;
  let maxHp=100+g.armor.hp+g.artifact.hp+(save.level-1)*8;
  let speed=5.4;
  const ench=[g.weapon.enchant,g.armor.enchant,g.artifact.enchant];
  if(ench.includes('dmg')) dmg*=1.15;
  if(ench.includes('tank')) maxHp+=40;
  if(ench.includes('speed')) speed*=1.12;
  return {dmg:Math.round(dmg),maxHp,speed,
    leech:ench.includes('leech'), fire:ench.includes('fire')};
}
function weaponKindOf(name){
  if(name.includes('Rìu')) return 'axe';
  if(name.includes('Chùy')) return 'hammer';
  if(name.includes('Gậy')) return 'staff';
  if(name.includes('Nỏ')) return 'crossbow';
  if(name.includes('Cung')) return 'bow';
  if(name.includes('Đao')) return 'dao';
  if(name.includes('Vua')) return 'greatsword';
  return 'sword';
}
function armorStyleOf(name){
  if(name.includes('Xương')) return 'bone';
  if(name.includes('Dung Nham')) return 'magma';
  if(name.includes('Pha Lê')||name.includes('Băng')) return 'ice';
  if(name.includes('Choàng')) return 'cloak';
  if(name.includes('Thép')) return 'blacksteel';
  return 'leather';
}
const ARMOR_STYLES={
  leather:   {body:'#8a5a34',trim:'#5c3a1a',accent:'#e0342a',cape:null},
  bone:      {body:'#e8e2cc',trim:'#b8b096',accent:'#374151',cape:null},
  magma:     {body:'#2b1a12',trim:'#17100c',accent:'#ff7a1a',cape:'#3d1408'},
  ice:       {body:'#7cc4e8',trim:'#3d7ca8',accent:'#e0f2fe',cape:'#1d4e73'},
  cloak:     {body:'#3d3358',trim:'#241d3a',accent:'#a78bfa',cape:'#2a2145'},
  blacksteel:{body:'#26262c',trim:'#101014',accent:'#d4af37',cape:'#17171c'},
};
function buildArmorOverlay(style,rarity){
  const st=ARMOR_STYLES[style], g=new THREE.Group();
  const bodyM=colorMat(st.body), trimM=colorMat(st.trim),
        accM=colorMat(st.accent,{emissive:new THREE.Color(st.accent).multiplyScalar(0.35)});
  // vỏ giáp thân + đai + huy hiệu
  g.add(boxMesh(0.72,0.74,0.46,bodyM,0,0.92,0));
  g.add(boxMesh(0.74,0.14,0.48,trimM,0,0.6,0));
  g.add(boxMesh(0.74,0.1,0.48,trimM,0,1.24,0));
  const badge=boxMesh(0.2,0.2,0.05,accM,0,1.02,0.25); badge.rotation.z=Math.PI/4; g.add(badge);
  if(style==='bone'){ for(let i=0;i<3;i++)
    g.add(boxMesh(0.56,0.07,0.05,colorMat('#f5f2e4'),0,0.82+i*0.16,0.24)); }
  if(style==='magma'){ for(let i=-1;i<=1;i++)
    g.add(boxMesh(0.07,0.42,0.04,accM,i*0.2,0.95,0.24)); }
  if(style==='ice'){ for(let i=-1;i<=1;i++){
    const sp=boxMesh(0.12,0.4,0.12,accM,i*0.24,1.42,-0.12); sp.rotation.z=-i*0.3; g.add(sp); } }
  // giáp vai theo kiểu
  const padS=style==='leather'?0.3:0.38;
  g.add(boxMesh(padS,0.22,0.5,bodyM,-0.47,1.26,0));
  g.add(boxMesh(padS,0.22,0.5,bodyM, 0.47,1.26,0));
  g.add(boxMesh(padS+0.04,0.08,0.54,accM,-0.47,1.39,0));
  g.add(boxMesh(padS+0.04,0.08,0.54,accM, 0.47,1.39,0));
  // mũ / mũ trùm / vương miện
  if(style==='leather'){
    g.add(boxMesh(0.58,0.14,0.58,colorMat('#e0342a'),0,1.74,0));
    g.add(boxMesh(0.16,0.14,0.05,colorMat('#ffd94d'),0,1.74,0.29));
  } else if(style==='cloak'){
    g.add(boxMesh(0.64,0.34,0.64,bodyM,0,1.78,-0.03));
    g.add(boxMesh(0.64,0.55,0.1,bodyM,0,1.52,-0.3));
  } else if(style==='ice'){
    g.add(boxMesh(0.6,0.14,0.6,trimM,0,1.84,0));
    for(let i=-1;i<=1;i++) g.add(boxMesh(0.12,0.36,0.12,accM,i*0.2,2.06,0));
  } else {
    g.add(boxMesh(0.6,0.3,0.6,bodyM,0,1.8,0));
    g.add(boxMesh(0.62,0.09,0.62,trimM,0,1.66,0));
    const crest=boxMesh(0.1,0.3,0.56,accM,0,2.05,0); g.add(crest);
    if(style==='bone'||style==='magma'){
      const h1=boxMesh(0.09,0.34,0.09,colorMat('#f5f2e4'),-0.34,1.92,0); h1.rotation.z=0.5; g.add(h1);
      const h2=boxMesh(0.09,0.34,0.09,colorMat('#f5f2e4'), 0.34,1.92,0); h2.rotation.z=-0.5; g.add(h2);
    }
  }
  // áo choàng: kiểu choàng hoặc giáp huyền thoại
  if(st.cape&&(style==='cloak'||rarity>=2)){
    const cape=boxMesh(0.74,1.2,0.07,colorMat(st.cape),0,0.82,-0.3);
    cape.rotation.x=0.1; g.add(cape);
    g.add(boxMesh(0.74,0.1,0.08,accM,0,1.4,-0.28));
  }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  return g;
}
function refreshPlayerGearVisual(){
  if(!P.char) return;
  const g=save.gear, ch=P.char;
  // giáp: đổi vỏ thân + vai + mũ theo món đang mặc
  const style=armorStyleOf(g.armor.name);
  if(ch.armorOverlay){ ch.body.remove(ch.armorOverlay);
    ch.armorOverlay.traverse(o=>{ if(o.isMesh) o.material.dispose(); }); }
  ch.armorOverlay=buildArmorOverlay(style,g.armor.rarity);
  ch.body.add(ch.armorOverlay);
  ch.armorStyle=style;
  ch.armorMat.color.set(ARMOR_STYLES[style].body);
  ch.torsoMat.color.set('#ffffff');
  // vũ khí: dựng đúng loại trên tay phải
  const kind=weaponKindOf(g.weapon.name);
  if(ch.weapon){ ch.armR.remove(ch.weapon);
    ch.weapon.traverse(o=>{ if(o.isMesh) o.material.dispose(); }); }
  ch.weapon=makeWeapon(kind,g.weapon.color);
  ch.weapon.position.set(0,-0.68,0.05);
  ch.weapon.rotation.x=(kind==='crossbow'||kind==='bow')?0.25:Math.PI/2.4;
  ch.weapon.scale.setScalar(0.92+g.weapon.rarity*0.2);
  ch.armR.add(ch.weapon);
  ch.weaponKind=kind;
  if(P.artifactOrb){ P.artifactOrb.material.color.set(g.artifact.color);
    P.artifactOrb.material.emissive.set(g.artifact.color);
    P.artifactOrb.scale.setScalar(1+g.artifact.rarity*0.45); }
  $('gearLine').textContent=`⚔️ ${g.weapon.name} · 🛡️ ${g.armor.name} · 🔮 ${g.artifact.name}`;
  renderGearPanels();
}
function gearSlotsHTML(){
  const g=save.gear;
  const row=(ic,it)=>{ const rar=RARITIES[it.rarity];
    return `<div class="gearSlot"><div class="gic">${ic}</div><div>
      <div class="grar" style="color:${rar.color}">${rar.name}</div>
      <div class="gname" style="color:${rar.color}">${it.name}</div>
      <div class="gstat">${itemStatsText(it)}</div></div></div>`; };
  return row(PIX_ICONS.sword,g.weapon)+row(PIX_ICONS.shield,g.armor)+row(PIX_ICONS.orb,g.artifact);
}
function renderGearPanels(){
  const html=gearSlotsHTML();
  const a=$('menuGearSlots'), b=$('gearSlots');
  if(a) a.innerHTML=html;
  if(b) b.innerHTML=html;
  const gs=$('gearStats');
  if(gs){ const st=playerStats();
    gs.innerHTML=`⭐ Cấp ${save.level} · 🪙 ${save.coins} xu · 🧪 ${save.potions} bình máu<br>`+
      `❤️ Máu tối đa <b>${st.maxHp}</b> · ⚔️ Sát thương <b>${st.dmg}</b> · 🏃 Tốc độ <b>${st.speed.toFixed(1)}</b>`; }
}
function initPlayer(){
  if(P.char) scene.remove(P.char.root);
  P.char=makeCharacter(PLAYER_DEF,true);
  scene.add(P.char.root);
  P.artifactOrb=new THREE.Mesh(new THREE.OctahedronGeometry(0.17),
    colorMat(0x9aa7c2,{emissive:0x556070,emissiveIntensity:0.9,roughness:0.2}));
  P.artifactOrb.castShadow=true;
  scene.add(P.artifactOrb);
  refreshPlayerGearVisual();
}

/* ---------------- Hạt / chữ bay / vòng cảnh báo ---------------- */
const PMAX=380;
const pGeo=new THREE.BufferGeometry();
const pPos=new Float32Array(PMAX*3), pCol=new Float32Array(PMAX*3);
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:0.17,vertexColors:true,
  transparent:true,opacity:0.95,depthWrite:false}));
points.frustumCulled=false; scene.add(points);
const particles=[];
function burst(x,y,z,color,n=14,speed=3.2,up=3.4,life=0.65){ n=Math.max(2,Math.round(n*0.65));
  const col=new THREE.Color(color);
  for(let i=0;i<n;i++){
    if(particles.length>=PMAX) particles.shift();
    const a=Math.random()*Math.PI*2, sp=speed*(0.35+Math.random()*0.85);
    particles.push({x,y,z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:up*(0.4+Math.random()),
      life:life*(0.6+Math.random()*0.7),maxLife:life,r:col.r,g:col.g,b:col.b});
  }
}
function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){ const p=particles[i];
    p.life-=dt; if(p.life<=0){ particles.splice(i,1); continue; }
    p.vy-=9.5*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
    if(p.y<0.05){p.y=0.05;p.vy*=-0.35;}
  }
  for(let i=0;i<PMAX;i++){
    if(i<particles.length){ const p=particles[i];
      pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;
      const f=Math.min(1,p.life/p.maxLife*1.6);
      pCol[i*3]=p.r*f;pCol[i*3+1]=p.g*f;pCol[i*3+2]=p.b*f;
    } else { pPos[i*3+1]=-50; }
  }
  pGeo.attributes.position.needsUpdate=true;
  pGeo.attributes.color.needsUpdate=true;
}
const floatLayer=$('floatLayer');
function floatText(x,y,z,text,color='#ffffff',size=17){
  const el=document.createElement('div');
  el.className='floatText'; el.textContent=text;
  el.style.color=color; el.style.fontSize=size+'px';
  floatLayer.appendChild(el);
  G.floaters.push({x,y,z,el,t:0});
  if(G.floaters.length>26){ const f=G.floaters.shift(); f.el.remove(); }
}
const _v=new THREE.Vector3();
function updateFloaters(dt){
  for(let i=G.floaters.length-1;i>=0;i--){ const f=G.floaters[i];
    f.t+=dt; f.y+=dt*1.15;
    _v.set(f.x,f.y,f.z).project(camera);
    if(_v.z>1||f.t>1.05){ f.el.remove(); G.floaters.splice(i,1); continue; }
    f.el.style.left=((_v.x*0.5+0.5)*innerWidth)+'px';
    f.el.style.top=((-_v.y*0.5+0.5)*innerHeight)+'px';
    f.el.style.opacity=String(1-Math.max(0,f.t-0.65)/0.4);
  }
}
function telegraph(x,z,r,dur,onHit,color=0xff3524){
  const ring=new THREE.Mesh(new THREE.RingGeometry(r-0.16,r,40),
    new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.95,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.set(x,groundHAt(x,z)+0.09,z);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(r,40),
    new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false}));
  disc.rotation.x=-Math.PI/2; disc.position.set(x,groundHAt(x,z)+0.07,z);
  scene.add(ring,disc);
  G.telegraphs.push({x,z,r,t:0,dur,onHit,ring,disc});
}
function updateTelegraphs(dt){
  for(let i=G.telegraphs.length-1;i>=0;i--){ const t=G.telegraphs[i];
    t.t+=dt;
    const f=t.t/t.dur;
    t.disc.material.opacity=0.14+f*0.3;
    const s=0.25+f*0.75; t.disc.scale.set(s,s,1);
    if(t.t>=t.dur){ scene.remove(t.ring,t.disc); G.telegraphs.splice(i,1); t.onHit(); }
  }
}

/* ---------------- Di chuyển + va chạm lưới ---------------- */
function canStand(x,z,radius,curH){
  const minC=Math.floor(x-radius+G.W/2), maxC=Math.floor(x+radius+G.W/2);
  const minR=Math.floor(z-radius+G.H/2), maxR=Math.floor(z+radius+G.H/2);
  for(let rr=minR;rr<=maxR;rr++) for(let cc=minC;cc<=maxC;cc++){
    if(cc<0||rr<0||cc>=G.W||rr>=G.H) return false;
    const cellX=cc-G.W/2+0.5, cellZ=rr-G.H/2+0.5;
    const dx=Math.max(Math.abs(x-cellX)-0.5,0), dz=Math.max(Math.abs(z-cellZ)-0.5,0);
    if(dx*dx+dz*dz>radius*radius) continue;
    if(G.solid.has(key(cc,rr))) return false;
    if(Math.abs(G.heights[key(cc,rr)]-curH)>(G.stairCells&&G.stairCells.has(key(cc,rr))?1.05:0.66)) return false;
  }
  return true;
}
function moveEntity(e,dx,dz,radius=0.34){
  if(dx&&canStand(e.x+dx,e.z,radius,e.groundH)) e.x+=dx;
  if(dz&&canStand(e.x,e.z+dz,radius,e.groundH)) e.z+=dz;
  const targetH=groundHAt(e.x,e.z);
  e.groundH=lerp(e.groundH,targetH,0.35);
  if(Math.abs(e.groundH-targetH)<0.02) e.groundH=targetH;
}

/* ---------------- Quái ---------------- */
function spawnEnemy(type,c,r,opts={}){
  const def=ENEMY_TYPES[type];
  const {x,z}=cellToWorld(c,r);
  const hpMul=(type==='boss'||type==='magmaBoss')?1:1+(G.segOf?G.segOf(c):0)*0.07;
  const e={type,def,name:def.name,x,z,groundH:groundHAt(x,z),angle:Math.random()*6.28,
    hp:Math.round(def.hp*hpMul),maxHp:Math.round(def.hp*hpMul),
    aggro:opts.aggro??7,active:!!opts.active,cd:rand(0.4,1.1),windup:0,state:'idle',
    dead:false,deathT:0,burnT:0,burnTick:0,slowT:0,hazardT:0,patrolT:rand(1,3),
    patrolX:x,patrolZ:z,homeX:x,homeZ:z,isBoss:type==='boss'||type==='magmaBoss',isCaptain:!!opts.captain,
    phase:1,slamCd:3,summonCd:6,ringCd:5,chargeCd:6,blizzardCd:9,chargeT:0,chargeDx:0,chargeDz:0,
    teleportCd:rand(2,4),strafeDir:Math.random()<0.5?-1:1,hitAnim:0};
  e.char=makeCharacter(def);
  e.char.root.position.set(x,e.groundH,z);
  G.group.add(e.char.root);
  // thanh máu trên đầu
  const barBg=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.14),
    new THREE.MeshBasicMaterial({color:0x14060a,transparent:true,opacity:0.75,depthWrite:false}));
  const barFg=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.1),
    new THREE.MeshBasicMaterial({color:e.isBoss?0x38bdf8:0xe0342a,depthWrite:false}));
  barBg.position.y=2.15; barFg.position.set(0,2.15,0.01);
  e.char.root.add(barBg,barFg);
  e.barBg=barBg; e.barFg=barFg;
  G.enemies.push(e);
  if(e.isBoss){ G.boss=e; }
  return e;
}
function gainXP(amount){
  save.xp+=amount;
  let need=save.level*90;
  while(save.xp>=need){
    save.xp-=need; save.level++; need=save.level*90;
    const st=playerStats(); P.maxHp=st.maxHp; P.hp=P.maxHp;
    toast(`⭐ LÊN CẤP ${save.level}! Máu hồi đầy`);
    SFX.levelup();
    burst(P.x,P.groundH+1.2,P.z,0x8ef58a,42,3.6,5,1);
    floatText(P.x,P.groundH+2.4,P.z,'LÊN CẤP!','#8ef58a',24);
  }
  persist(); updateHUD();
}
function addCoins(n,x,z){
  save.coins+=n; G.run.coins+=n;
  if(x!==undefined) floatText(x,groundHAt(x,z)+1.8,z,`+${n} 🪙`,'#ffd94d',16);
  persist(); updateHUD();
}
function dropLoot(item,x,z){
  const g=new THREE.Group(); const h=groundHAt(x,z);
  g.position.set(x,h+0.6,z);
  const col=new THREE.Color(item.color);
  const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.34),
    colorMat(item.color,{emissive:col.multiplyScalar(0.5),roughness:0.2,metalness:0.3}));
  mesh.castShadow=true; g.add(mesh);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.3,4.5,10,1,true),
    new THREE.MeshBasicMaterial({color:RARITIES[item.rarity].color,transparent:true,opacity:0.4,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  beam.position.y=2.2; g.add(beam);
  G.group.add(g);
  G.pickups.push({kind:'gear',item,x,z,group:g,mesh,phase:Math.random()*9,taken:false});
}
function damageEnemy(e,dmg,opts={}){
  if(e.dead) return;
  if(e.isBoss && !bossUnlocked()){ floatText(e.x,e.groundH+3.4,e.z,'🛡️ Bị phong ấn!','#7dd3fc',18); return; }
  const crit=Math.random()<0.16;
  const final=Math.round(dmg*(crit?1.8:1)*rand(0.9,1.12));
  e.hp-=final; e.active=true; e.hitAnim=0.22;
  flashChar(e.char,crit?0xffd94d:0xffffff,0.9);
  floatText(e.x+rand(-0.3,0.3),e.groundH+2.3*(e.def.scale),e.z,
    crit?`💥 ${final}`:String(final),crit?'#ffd94d':'#ffffff',crit?23:17);
  burst(e.x,e.groundH+1.1,e.z,crit?0xffd94d:0xff6b57,crit?20:11,3,3.4,0.5);
  if(opts.knock){ const d=Math.hypot(e.x-P.x,e.z-P.z)||1;
    moveEntity(e,(e.x-P.x)/d*opts.knock,(e.z-P.z)/d*opts.knock,0.36*(e.def.scale)); }
  const st=playerStats();
  if(opts.fromPlayer!==false){
    if(st.leech) P.hp=Math.min(P.maxHp,P.hp+final*0.08);
    if(st.fire&&!e.dead){ e.burnT=2.4; }
  }
  crit?SFX.crit():SFX.hit();
  if(e.hp<=0) killEnemy(e);
  else if(e.isBoss) updateBossBar();
}
function killEnemy(e){
  e.dead=true; e.deathT=0; e.hp=0;
  G.run.kills++;
  SFX.die();
  burst(e.x,e.groundH+1,e.z,0xcfd8e3,26,3.6,4.2,0.8);
  burst(e.x,e.groundH+1,e.z,0xffd94d,14,2.6,4.6,0.8);
  gainXP(e.def.xp);
  const coinN=e.isBoss?randi(180,260):e.isCaptain?randi(70,110):randi(3,10)+G.levelIdx*2;
  addCoins(coinN,e.x,e.z); SFX.coin();
  if(Math.random()<0.22) spawnPickup('potion',0,0,e.x+rand(-0.7,0.7),e.z+rand(-0.7,0.7));
  const lootChance=e.isBoss||e.isCaptain?1:0.16;
  if(Math.random()<lootChance){
    const item=e.isBoss
      ? (e.type==='magmaBoss'
        ? {slot:'artifact',name:'Lõi Chúa Lò Magma',rarity:2,power:60,dmg:16,hp:45,speed:0,enchant:'fire',color:'#ff7a1a'}
        : {slot:'artifact',name:'Vương Miện Băng Cổ',rarity:2,power:60,dmg:14,hp:55,speed:0,enchant:'tank',color:'#38bdf8'})
      : rollLoot(G.levelIdx,e.isCaptain?2:null);
    dropLoot(item,e.x,e.z);
  }
  if(e.isCaptain){
    toast('🏆 Đã hạ '+e.name+'!');
    completeObjectiveSet(currentGateSetIdx());
  }
  if(e.isBoss){
    toast(`👑 ${e.name.toUpperCase()} ĐÃ NGÃ XUỐNG!`);
    SFX.roar(); G.shake=0.7;
    burst(e.x,e.groundH+2,e.z,e.type==='magmaBoss'?0xff8c42:0x7dd3fc,90,6,7,1.4);
    completeObjectiveSet(G.objectives.length-1);
    activatePortal();
    $('bossWrap').classList.add('hidden');
  }
  updateHUD();
}
function damagePlayer(dmg,srcX,srcZ){
  if(P.dead||G.mode!=='playing'||P.rollT>0) return;
  dmg=Math.round(dmg);
  if(P.shield>0){ const absorbed=Math.min(P.shield,dmg); P.shield-=absorbed; dmg-=absorbed;
    floatText(P.x,P.groundH+2.3,P.z,'🛡️ Chặn!','#7dd3fc',16); }
  if(dmg<=0){ updateHUD(); return; }
  P.hp-=dmg; P.hurtT=0.35; G.shake=Math.max(G.shake,0.28);
  flashChar(P.char,0xff5040,0.85);
  floatText(P.x,P.groundH+2.3,P.z,`-${dmg}`,'#ff7a6b',19);
  burst(P.x,P.groundH+1.1,P.z,0xff5040,12,3,3.4,0.5);
  SFX.hurt();
  $('vignette').style.opacity='0.85';
  setTimeout(()=>$('vignette').style.opacity='0',140);
  if(srcX!==undefined){ const d=Math.hypot(P.x-srcX,P.z-srcZ)||1;
    moveEntity(P,(P.x-srcX)/d*0.35,(P.z-srcZ)/d*0.35); }
  if(P.hp<=0){ P.hp=0; playerDie(); }
  updateHUD();
}
function playerDie(){
  P.dead=true; SFX.die(); G.shake=0.6;
  burst(P.x,P.groundH+1,P.z,0xffffff,40,4,5,1);
  setTimeout(()=>{
    if(G.mode!=='playing') return;
    $('deathSub').textContent=`Hồi sinh tại ${(G.respawn||G.camp)?(G.respawn||G.camp).name:'trại'} với máu đầy (mất 10% xu)`;
    $('deathScreen').classList.remove('hidden');
    G.mode='dead';
  },900);
}
function respawnAtCamp(){
  const loss=Math.floor(save.coins*0.1);
  save.coins-=loss; persist();
  const rp=G.respawn||G.camp;
  P.x=rp.x; P.z=rp.z+1.6; P.groundH=groundHAt(P.x,P.z);
  P.hp=P.maxHp; P.shield=0; P.dead=false; P.vx=P.vz=0;
  G.enemies.forEach(e=>{ if(!e.dead) e.active=false; });
  $('deathScreen').classList.add('hidden');
  G.mode='playing';
  toast(`🏕️ Hồi sinh tại ${rp.name}${loss?` (-${loss} 🪙)`:''}`);
  burst(P.x,P.groundH+1.2,P.z,0x4ade80,36,3.4,5,1);
  SFX.heal(); updateHUD();
}

/* ---------------- Chuỗi nhiệm vụ / tương tác ---------------- */
let toastTimer=null;
function toast(msg,ms=2600){
  const el=$('toast'); el.textContent=msg; el.style.opacity='1';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.style.opacity='0',ms);
}
function currentObjectiveIdx(){
  const i=G.objectives.findIndex(o=>!o.complete);
  return i===-1?G.objectives.length:i;
}
function currentGateSetIdx(){
  return G.objectives.findIndex(o=>o.kind==='gate');
}
function bossUnlocked(){
  const i=G.objectives.findIndex(o=>o.kind==='boss');
  if(i<=0) return true;
  return G.objectives[i-1].complete;
}
function openGateColumn(col){
  let opened=0;
  G.gates.forEach(g=>{ if(g.c===col&&!g.open){ g.open=true;
    G.solid.delete(key(g.c,g.r)); opened++; } });
  if(opened){ SFX.door(); G.shake=Math.max(G.shake,0.35);
    toast('🚪 Cổng tuyến đã mở! Đi tiếp nào',3000); }
  return opened;
}
function updateObjective(){
  if(!G.level) return;
  $('objMap').textContent=G.level.name;
  const i=currentObjectiveIdx();
  if(G.portal&&G.portal.active){
    $('objText').textContent='Vào Cổng Thoát để hoàn thành nhiệm vụ!';
  } else if(i<G.objectives.length){
    const o=G.objectives[i], spec=G.level.objectives[i];
    $('objText').textContent=`${spec?spec.text:o.label}`+
      (o.total>1?` (${o.done}/${o.total})`:'');
  } else {
    $('objText').textContent='Hoàn thành mọi mục tiêu!';
  }
  // cột sáng chỉ hiện cho mục tiêu hiện tại + các điểm chưa xong của mục tiêu trước
  G.interactables.forEach(it=>{
    it.beam.visible=!it.done && it.setIdx<=i;
  });
}
function completeObjectiveSet(idx){
  const o=G.objectives[idx]; if(!o||o.complete) return;
  o.complete=true; o.done=o.total;
  toast(`✅ Mục tiêu xong: ${o.label}`);
  SFX.loot();
  const gateCol=(G.level.gateUnlocks||{})[idx];
  if(gateCol!==undefined) setTimeout(()=>openGateColumn(gateCol),350);
  updateObjective();
  if(G.objectives.every(x=>x.complete)) activatePortal();
}
function activatePortal(){
  if(!G.portal||G.portal.active) return;
  G.portal.active=true;
  G.portal.mat.color.set(0x8ef5c8); G.portal.mat.opacity=0.75;
  SFX.portal();
  burst(G.portal.x,groundHAt(G.portal.x,G.portal.z)+1.5,G.portal.z,0x8ef5c8,50,3.6,5,1.2);
  toast('🌀 CỔNG THOÁT ĐÃ MỞ! Đi vào cổng để hoàn thành',3600);
  updateObjective();
}
function nearestInteractable(){
  let best=null,bd=2.3*2.3;
  G.interactables.forEach(it=>{
    if(it.done) return;
    const d=dist2(P.x,P.z,it.x,it.z);
    if(d<bd){bd=d;best=it;}
  });
  return best;
}
function doInteract(it){
  if(!it||it.done) return false;
  const set=G.objectives[it.setIdx];
  if(it.kind==='gate'){
    const prevDone=G.objectives.slice(0,it.setIdx).every(o=>o.complete);
    if(!prevDone){ toast('🔒 Cổng bị phong ấn — xong mục tiêu trước đã!'); SFX.hurt(); return false; }
    it.done=true; it.beam.visible=false;
    if(it.gate&&!it.gate.open){
      it.gate.open=true;
      G.solid.delete(key(it.gate.c,it.gate.r));
      SFX.door(); G.shake=Math.max(G.shake,0.35);
      burst(it.x,groundHAt(it.x,it.z)+1.2,it.z,0xd4af37,36,3.4,4.6,0.9);
    }
    toast('🚪 Cổng đã mở!');
    if(set.captain){
      const c=it.c+1, r=it.r;
      const cap=spawnEnemy(set.captain,c,r,{active:true,captain:true,aggro:30});
      toast(`⚔️ ${cap.name} xuất hiện! Hạ hắn để mở cổng thoát`,3400);
      SFX.roar();
    } else {
      completeObjectiveSet(it.setIdx);
      toast('👑 Phong ấn vỡ! Hạ boss cuối tuyến!',3400);
    }
    updateObjective();
    return true;
  }
  it.done=true; it.beam.visible=false;
  set.done++;
  if(it.kind==='rescue'){
    it.npcState='free';
    if(it.cage) it.cage.visible=false;
    burst(it.x,groundHAt(it.x,it.z)+1.4,it.z,0xff9ecb,26,2.8,4.4,0.9);
    floatText(it.x,groundHAt(it.x,it.z)+2.4,it.z,'Cảm ơn anh hùng! ❤️','#ffb3d9',18);
    SFX.heal(); addCoins(15,it.x,it.z);
  } else if(it.kind==='banner'){
    it.group.rotation.z=1.35; it.group.position.y-=0.4;
    G.solid.delete(key(it.c,it.r));
    burst(it.x,groundHAt(it.x,it.z)+1.4,it.z,0xb3122a,34,3.8,4.4,0.8);
    floatText(it.x,groundHAt(it.x,it.z)+2.6,it.z,'🚩 Cờ địch đã phá!','#ff8a7a',19);
    SFX.boom(); G.shake=Math.max(G.shake,0.25);
  } else if(it.kind==='furnace'){
    if(it.furnace){ it.furnace.mouth.material=colorMat(0x2a2a2a,{roughness:0.9}); }
    burst(it.x,groundHAt(it.x,it.z)+1.6,it.z,0x9fd8f5,36,3,4.6,1);
    floatText(it.x,groundHAt(it.x,it.z)+2.8,it.z,'🧊 Lò đã tắt!','#9fd8f5',19);
    SFX.heal();
  } else if(it.kind==='torch'){
    if(it.flame) it.flame.visible=true;
    G.torches.push({x:it.x,z:it.z,y:groundHAt(it.x,it.z)+2.5,flame:it.flame,core:it.flame,phase:2,c:it.c,r:it.r});
    burst(it.x,groundHAt(it.x,it.z)+2.3,it.z,0xffa028,44,3.4,5.4,1.1);
    floatText(it.x,groundHAt(it.x,it.z)+3.3,it.z,'🔥 Đuốc cổ đã thắp!','#ffb020',19);
    SFX.portal();
  } else if(it.kind==='valve'){
    if(it.wheel) it.wheel.rotation.z+=2.4;
    if(it.glow) it.glow.visible=false;
    burst(it.x,groundHAt(it.x,it.z)+1.6,it.z,0x9fd8f5,38,3.2,4.8,1);
    floatText(it.x,groundHAt(it.x,it.z)+2.8,it.z,'🧊 Van dung nham đã đóng!','#9fd8f5',19);
    SFX.heal();
  } else if(it.kind==='seal'||it.kind==='crystal'){
    if(it.crystalGroup) it.crystalGroup.rotation.z=1.25;
    G.solid.delete(key(it.c,it.r));
    burst(it.x,groundHAt(it.x,it.z)+1.5,it.z,0x7dd3fc,42,3.8,4.8,1);
    floatText(it.x,groundHAt(it.x,it.z)+2.8,it.z,it.kind==='seal'?'❄️ Ấn băng đã phá!':'💎 Tinh thể băng đã phá!','#7dd3fc',19);
    SFX.boom(); G.shake=Math.max(G.shake,0.25);
  } else if(it.kind==='cannon'){
    if(it.barrel) it.barrel.rotation.x=0.7;
    if(it.tip) it.tip.visible=false;
    burst(it.x,groundHAt(it.x,it.z)+1.4,it.z,0x9fd8f5,36,3.2,4.4,0.9);
    floatText(it.x,groundHAt(it.x,it.z)+2.6,it.z,'🧊 Pháo băng đã vô hiệu!','#9fd8f5',19);
    SFX.heal();
  } else if(it.kind==='beacon'){
    if(it.flame) it.flame.visible=true;
    G.torches.push({x:it.x,z:it.z,y:groundHAt(it.x,it.z)+2.4,flame:it.flame,core:it.flame,phase:2,c:it.c,r:it.r});
    burst(it.x,groundHAt(it.x,it.z)+2.2,it.z,0x7dd3fc,44,3.4,5.4,1.1);
    floatText(it.x,groundHAt(it.x,it.z)+3.2,it.z,'🔥 Đèn hiệu đã thắp!','#7dd3fc',19);
    SFX.portal();
  }
  if(set.done>=set.total) completeObjectiveSet(it.setIdx);
  else { toast(`🎯 ${set.label}: ${set.done}/${set.total}`); updateObjective(); }
  return true;
}

/* ---------------- Hành động người chơi ---------------- */
function playerAttack(){
  if(G.mode!=='playing'||P.dead||P.attackCd>0||P.rollT>0) return;
  P.attackCd=0.42; P.attackAnim=0.3; P.combo=(P.combo+1)%3;
  SFX.swing();
  // tự quay về quái gần nhất trong tầm
  let nearest=null,nd=3.4*3.4;
  G.enemies.forEach(e=>{ if(e.dead) return;
    const d=dist2(P.x,P.z,e.x,e.z); if(d<nd){nd=d;nearest=e;} });
  if(nearest) P.angle=Math.atan2(nearest.x-P.x,nearest.z-P.z);
  const st=playerStats();
  let hitAny=false;
  G.enemies.forEach(e=>{
    if(e.dead) return;
    const d=Math.hypot(e.x-P.x,e.z-P.z);
    const range=2.15+e.def.scale*0.45;
    if(d>range) return;
    let da=Math.abs(((Math.atan2(e.x-P.x,e.z-P.z)-P.angle)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);
    if(da<1.25||d<1.0){ damageEnemy(e,st.dmg,{knock:e.isBoss?0:0.32}); hitAny=true; }
  });
  // chém phá cờ địch
  const it=nearestInteractable();
  if(it&&it.kind==='banner') doInteract(it);
  if(hitAny) G.shake=Math.max(G.shake,0.12);
}
function playerRoll(){
  if(G.mode!=='playing'||P.dead||P.rollCd>0||P.rollT>0) return;
  const mv=inputVector();
  if(mv.x||mv.z){ P.rollDx=mv.x; P.rollDz=mv.z; }
  else { P.rollDx=Math.sin(P.angle); P.rollDz=Math.cos(P.angle); }
  const d=Math.hypot(P.rollDx,P.rollDz)||1; P.rollDx/=d; P.rollDz/=d;
  P.angle=Math.atan2(P.rollDx,P.rollDz);
  P.rollT=0.38; P.rollCd=0.75;
  SFX.roll();
  burst(P.x,P.groundH+0.4,P.z,0xcfd8e3,10,1.8,1.6,0.45);
}
function spawnProjectile(opts){
  const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(opts.size||0.2),
    colorMat(opts.color,{emissive:new THREE.Color(opts.color),emissiveIntensity:1.5,roughness:0.2}));
  mesh.position.set(opts.x,opts.y,opts.z); mesh.castShadow=true;
  scene.add(mesh);
  G.projectiles.push(Object.assign({life:2.6,mesh},opts));
}
function playerSkill1(){
  if(G.mode!=='playing'||P.dead||P.skill1Cd>0) return;
  P.skill1Cd=5;
  let nearest=null,nd=11*11;
  G.enemies.forEach(e=>{ if(e.dead) return;
    const d=dist2(P.x,P.z,e.x,e.z); if(d<nd){nd=d;nearest=e;} });
  let dx,dz;
  if(nearest){ const d=Math.hypot(nearest.x-P.x,nearest.z-P.z)||1;
    dx=(nearest.x-P.x)/d; dz=(nearest.z-P.z)/d; P.angle=Math.atan2(dx,dz); }
  else { dx=Math.sin(P.angle); dz=Math.cos(P.angle); }
  P.attackAnim=0.3;
  spawnProjectile({x:P.x+dx*0.6,y:P.groundH+1.35,z:P.z+dz*0.6,
    vx:dx*13,vz:dz*13,from:'player',kind:'fireball',color:0xff7a1a,size:0.34,
    dmg:playerStats().dmg*2.2,aoe:2.6});
  SFX.fire();
}
function playerSkill2(){
  if(G.mode!=='playing'||P.dead||P.skill2Cd>0) return;
  P.skill2Cd=9;
  const heal=Math.round(P.maxHp*0.3);
  P.hp=Math.min(P.maxHp,P.hp+heal);
  P.shield=Math.round(P.maxHp*0.25);
  floatText(P.x,P.groundH+2.5,P.z,`+${heal} ❤️ 🛡️`,'#8ef58a',20);
  burst(P.x,P.groundH+1.2,P.z,0x4ade80,40,3,5,1);
  SFX.heal(); updateHUD();
}
function playerPotion(){
  if(G.mode!=='playing'||P.dead||P.potionCd>0) return;
  if(save.potions<=0){ toast('🧪 Hết bình máu! Nhặt thêm trong nhiệm vụ'); return; }
  if(P.hp>=P.maxHp){ toast('❤️ Máu đã đầy'); return; }
  save.potions--; P.potionCd=0.8; persist();
  const heal=Math.round(P.maxHp*0.45);
  P.hp=Math.min(P.maxHp,P.hp+heal);
  floatText(P.x,P.groundH+2.5,P.z,`🧪 +${heal}`,'#ff9ecb',20);
  burst(P.x,P.groundH+1.2,P.z,0xe11d63,30,2.6,4.6,0.9);
  SFX.heal(); updateHUD();
}

/* ---------------- Đạn ---------------- */
function explodeFireball(p){
  SFX.boom(); G.shake=Math.max(G.shake,0.4);
  burst(p.x,p.y,p.z,0xff7a1a,46,5.5,5.5,0.85);
  burst(p.x,p.y,p.z,0xffd94d,24,3.6,6.5,0.7);
  G.enemies.forEach(e=>{
    if(e.dead) return;
    if(dist2(p.x,p.z,e.x,e.z)<(p.aoe+e.def.scale*0.4)**2)
      damageEnemy(e,p.dmg,{knock:e.isBoss?0:0.7});
  });
}
function updateProjectiles(dt){
  for(let i=G.projectiles.length-1;i>=0;i--){ const p=G.projectiles[i];
    p.life-=dt; p.x+=p.vx*dt; p.z+=p.vz*dt;
    p.mesh.position.set(p.x,p.y+Math.sin(G.time*18)*0.05,p.z);
    p.mesh.rotation.y+=dt*9; p.mesh.rotation.x+=dt*7;
    if(Math.random()<0.75) burst(p.x,p.y,p.z,p.color,1,0.4,0.4,0.35);
    const {c,r}=worldToCell(p.x,p.z);
    let dead=p.life<=0||G.solid.has(key(c,r))&&cellAt(c,r)==='#';
    if(!dead&&p.from==='player'){
      for(const e of G.enemies){ if(e.dead) continue;
        if(dist2(p.x,p.z,e.x,e.z)<(0.55+e.def.scale*0.4)**2){ dead=true; break; } }
    }
    if(!dead&&p.from==='enemy'){
      if(dist2(p.x,p.z,P.x,P.z)<0.55**2){
        if(P.rollT<=0) damagePlayer(p.dmg,p.x-p.vx*0.1,p.z-p.vz*0.1);
        dead=true;
      }
    }
    if(dead){
      if(p.kind==='fireball') explodeFireball(p);
      else burst(p.x,p.y,p.z,p.color,10,2.4,2.8,0.45);
      scene.remove(p.mesh); G.projectiles.splice(i,1);
    }
  }
}

/* ---------------- AI quái + boss ---------------- */
function enemyShoot(e,kind,color,speed,dmg,size=0.18){
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;
  spawnProjectile({x:e.x,y:e.groundH+1.35*e.def.scale,z:e.z,
    vx:dx/d*speed,vz:dz/d*speed,from:'enemy',kind,color,size,dmg});
  SFX.shoot();
}
function updateBossBar(){
  if(!G.boss) return;
  $('bossBar').style.width=clamp(G.boss.hp/G.boss.maxHp*100,0,100)+'%';
}
function bossPhaseCheck(e){
  const f=e.hp/e.maxHp;
  const phase=f>0.65?1:f>0.3?2:3;
  if(phase!==e.phase){
    e.phase=phase; SFX.roar(); G.shake=Math.max(G.shake,0.55);
    burst(e.x,e.groundH+2,e.z,e.type==='magmaBoss'?0xff8c42:0x7dd3fc,60,5,6,1.1);
    toast(phase===2?`⚠️ ${e.name} nổi giận — giai đoạn 2!`:`👑 ${e.name} cuồng nộ — giai đoạn 3!`,3200);
    if(phase===2){ e.ringCd=2.5; e.chargeCd=4; }
    if(phase===3){ e.blizzardCd=2; e.summonCd=3; }
  }
}
function bossAI(e,dt,dist,dx,dz){
  bossPhaseCheck(e);
  const speedMul=e.phase===3?1.45:1;
  e.slamCd-=dt; e.summonCd-=dt; e.ringCd-=dt; e.chargeCd-=dt; e.blizzardCd-=dt;
  if(e.chargeT>0){
    e.chargeT-=dt;
    moveEntity(e,e.chargeDx*9.5*dt,e.chargeDz*9.5*dt,0.8);
    burst(e.x,e.groundH+0.5,e.z,0xbae6fd,3,1.6,2,0.4);
    if(dist<1.7&&!e.chargeHit){ e.chargeHit=true; damagePlayer(24,e.x,e.z); }
    return 9.5;
  }
  if(e.slamCd<=0&&dist<6.5){
    e.slamCd=e.phase===3?3.2:4.2; e.hitAnim=0.5;
    const tx=P.x,tz=P.z;
    telegraph(tx,tz,2.7,0.9,()=>{
      SFX.slam(); G.shake=Math.max(G.shake,0.5);
      burst(tx,groundHAt(tx,tz)+0.6,tz,0xbae6fd,44,5,6,0.8);
      if(dist2(P.x,P.z,tx,tz)<2.7**2) damagePlayer(28,tx,tz);
    },0x38bdf8);
  }
  if(e.summonCd<=0){
    e.summonCd=e.phase===1?11:13;
    const adds=G.enemies.filter(x=>!x.dead&&!x.isBoss).length;
    if(adds<5){
      const type=e.type==='magmaBoss'?(e.phase>=3?'brute':'imp'):(e.phase>=2?'wraith':'skeleton');
      for(let i=0;i<2;i++){
        const {c,r}=worldToCell(e.x+rand(-2.5,2.5),e.z+rand(-2.5,2.5));
        if(cellAt(c,r)!=='#'){ const m=spawnEnemy(type,c,r,{active:true,aggro:30});
          burst(m.x,m.groundH+1,m.z,0x7dd3fc,24,3,4.4,0.8); }
      }
      toast(`💀 ${e.name} triệu hồi tay sai!`);
      SFX.roar();
    }
  }
  if(e.phase>=2&&e.ringCd<=0&&dist<8){
    e.ringCd=7.5; e.hitAnim=0.5;
    const bx=e.x,bz=e.z;
    telegraph(bx,bz,5.6,1.1,()=>{
      SFX.slam(); G.shake=Math.max(G.shake,0.45);
      for(let i=0;i<28;i++){ const a=i/28*Math.PI*2;
        burst(bx+Math.cos(a)*4.6,groundHAt(bx,bz)+0.7,bz+Math.sin(a)*4.6,0x7dd3fc,3,2,4.4,0.7); }
      const d=Math.hypot(P.x-bx,P.z-bz);
      if(d>1.6&&d<5.6) damagePlayer(20,bx,bz);
    },0x38bdf8);
  }
  if(e.phase>=2&&e.chargeCd<=0&&dist>3&&dist<10){
    e.chargeCd=6.5; e.chargeHit=false;
    flashChar(e.char,0x7dd3fc,1);
    const d=dist||1, cdx=dx/d, cdz=dz/d;
    setTimeout(()=>{ if(!e.dead&&G.mode==='playing'){
      e.chargeDx=cdx; e.chargeDz=cdz; e.chargeT=0.55; SFX.roar(); } },650);
  }
  if(e.phase>=3&&e.blizzardCd<=0){
    e.blizzardCd=11;
    toast(e.type==='magmaBoss'?'🌋 MƯA THAN HỒNG! Né các vòng lửa!':'🌨️ BÃO TUYẾT! Né các vòng băng!');
    for(let i=0;i<6;i++){
      const tx=P.x+rand(-4.5,4.5), tz=P.z+rand(-4.5,4.5);
      setTimeout(()=>{ if(G.mode!=='playing'||e.dead) return;
        telegraph(tx,tz,1.7,0.85,()=>{
          burst(tx,groundHAt(tx,tz)+0.6,tz,0xdbeafe,26,3.6,5.4,0.7);
          SFX.slam();
          if(dist2(P.x,P.z,tx,tz)<1.7**2) damagePlayer(16,tx,tz);
        },0x7dd3fc);
      },i*380);
    }
  }
  if(dist>2.1){
    moveEntity(e,dx/dist*e.def.speed*speedMul*dt,dz/dist*e.def.speed*speedMul*dt,0.8);
    return e.def.speed*speedMul;
  }
  if(e.cd<=0){ e.cd=e.def.cd; e.hitAnim=0.35;
    setTimeout(()=>{ if(!e.dead&&Math.hypot(P.x-e.x,P.z-e.z)<2.9) damagePlayer(e.def.dmg,e.x,e.z); },260);
  }
  return 0;
}
function updateEnemies(dt){
  for(const e of G.enemies){
    const ch=e.char;
    updateCharFlash(ch,dt);
    if(e.dead){
      e.deathT+=dt;
      ch.body.rotation.x=lerp(ch.body.rotation.x,-Math.PI/2,dt*7);
      ch.body.position.y=lerp(ch.body.position.y,0.25,dt*7);
      if(e.deathT>1.5) ch.root.visible=false;
      continue;
    }
    if(e.burnT>0){ e.burnT-=dt; e.burnTick-=dt;
      if(Math.random()<0.5) burst(e.x,e.groundH+1.2,e.z,0xff7a1a,2,1,2.4,0.4);
      if(e.burnTick<=0){ e.burnTick=0.5; e.hp-=4;
        floatText(e.x,e.groundH+2.2,e.z,'🔥 4','#ffb020',14);
        if(e.hp<=0){ killEnemy(e); continue; } }
    }
    const dx=P.x-e.x, dz=P.z-e.z, dist=Math.hypot(dx,dz);
    if(dist>42&&!e.isBoss) continue;
    if(!e.active){
      const canAggro=!P.dead&&dist<e.aggro&&(!e.isBoss||bossUnlocked());
      if(canAggro){ e.active=true;
        if(e.isBoss){ $('bossName').textContent='👑 '+e.name.toUpperCase();
          $('bossWrap').classList.remove('hidden'); updateBossBar();
          toast(`👑 ${e.name.toUpperCase()}`,3200); SFX.roar(); G.shake=0.5; }
        else floatText(e.x,e.groundH+2.4,e.z,'❗','#ffd94d',20);
      }
    }
    let moveSpeed=0;
    e.cd-=dt;
    if(e.active&&!P.dead){
      e.angle=angleLerp(e.angle,Math.atan2(dx,dz),Math.min(1,dt*8));
      const kind=e.def.kind;
      if(e.isBoss){
        moveSpeed=bossAI(e,dt,dist,dx,dz);
      } else if(kind==='melee'||kind==='brute'){
        if(e.windup>0){
          e.windup-=dt;
          if(e.windup<=0){
            e.hitAnim=0.3;
            if(kind==='brute'){
              const tx=e.x+Math.sin(e.angle)*1.6, tz=e.z+Math.cos(e.angle)*1.6;
              SFX.slam(); G.shake=Math.max(G.shake,0.35);
              burst(tx,groundHAt(tx,tz)+0.5,tz,0xffa028,30,4,4.6,0.7);
              if(dist2(P.x,P.z,tx,tz)<2.2**2) damagePlayer(e.def.dmg,e.x,e.z);
            } else if(dist<e.def.range*1.5) damagePlayer(e.def.dmg,e.x,e.z);
          }
        } else if(dist>e.def.range){
          moveEntity(e,dx/dist*e.def.speed*dt,dz/dist*e.def.speed*dt,0.36*e.def.scale);
          moveSpeed=e.def.speed;
        } else if(e.cd<=0){
          e.cd=e.def.cd; e.windup=kind==='brute'?0.55:0.42;
          flashChar(ch,0xffd94d,0.45);
          if(kind==='brute'){
            const tx=e.x+Math.sin(e.angle)*1.6, tz=e.z+Math.cos(e.angle)*1.6;
            telegraph(tx,tz,2.2,0.55,()=>{},0xff7a1a);
          }
        }
      } else { // ranged / imp / wraith
        const want=kind==='imp'?3.1:kind==='wraith'?4.2:5.2;
        let mx=0,mz=0;
        if(dist<want-0.7){ mx=-dx/dist; mz=-dz/dist; }
        else if(dist>want+1.1){ mx=dx/dist; mz=dz/dist; }
        if(kind==='imp'){ mx+=-dz/dist*e.strafeDir*0.8; mz+=dx/dist*e.strafeDir*0.8;
          if(Math.random()<dt*0.25) e.strafeDir*=-1; }
        const ml=Math.hypot(mx,mz);
        if(ml>0.1){ moveEntity(e,mx/ml*e.def.speed*dt,mz/ml*e.def.speed*dt,0.34);
          moveSpeed=e.def.speed; }
        if(kind==='wraith'){
          e.teleportCd-=dt;
          if(e.teleportCd<=0&&dist<3.2){
            e.teleportCd=rand(3,4.5);
            burst(e.x,e.groundH+1.1,e.z,0x7dd3fc,26,3,4,0.7);
            const a=Math.random()*Math.PI*2;
            const nx=P.x+Math.cos(a)*4.4, nz=P.z+Math.sin(a)*4.4;
            const {c,r}=worldToCell(nx,nz);
            if(cellAt(c,r)!=='#'&&cellAt(c,r)!=='~'&&!G.solid.has(key(c,r))){ e.x=nx; e.z=nz; e.groundH=groundHAt(nx,nz); }
            burst(e.x,e.groundH+1.1,e.z,0x7dd3fc,26,3,4,0.7);
            SFX.portal();
          }
        }
        if(e.cd<=0&&dist<e.def.range+2.5){
          e.cd=e.def.cd; e.hitAnim=0.32;
          if(kind==='ranged') enemyShoot(e,'arrow',0xd8cdb0,11,e.def.dmg,0.14);
          else if(kind==='imp') enemyShoot(e,'fireball-small',0xff7a1a,8.5,e.def.dmg,0.22);
          else enemyShoot(e,'iceshard',0x7dd3fc,10,e.def.dmg,0.2);
        }
      }
      // nguy hiểm địa hình với quái
      e.hazardT-=dt;
      if(isHazardAt(e.x,e.z)&&e.hazardT<=0){
        e.hazardT=0.6;
        if(hazardKindAt(e.x,e.z)==='lava'&&e.type!=='imp'&&e.type!=='brute'&&!e.isBoss) damageEnemy(e,7,{fromPlayer:false});
      }
    } else {
      // tuần tra quanh nhà
      e.patrolT-=dt;
      if(e.patrolT<=0){ e.patrolT=rand(2,4.5);
        e.patrolX=e.homeX+rand(-2.4,2.4); e.patrolZ=e.homeZ+rand(-2.4,2.4); }
      const pdx=e.patrolX-e.x, pdz=e.patrolZ-e.z, pd=Math.hypot(pdx,pdz);
      if(pd>0.4){ e.angle=angleLerp(e.angle,Math.atan2(pdx,pdz),Math.min(1,dt*5));
        moveEntity(e,pdx/pd*e.def.speed*0.32*dt,pdz/pd*e.def.speed*0.32*dt,0.36*e.def.scale);
        moveSpeed=e.def.speed*0.32; }
    }
    // tách quái chồng nhau
    for(const o of G.enemies){
      if(o===e||o.dead) continue;
      const ddx=e.x-o.x, ddz=e.z-o.z, dd=Math.hypot(ddx,ddz);
      const minD=0.72*(e.def.scale+o.def.scale)/2+0.25;
      if(dd>0.01&&dd<minD) moveEntity(e,ddx/dd*(minD-dd)*0.5,ddz/dd*(minD-dd)*0.5,0.34);
    }
    // animation
    ch.walkPhase+=dt*(2+moveSpeed*2.6);
    const swing=moveSpeed>0.1?Math.sin(ch.walkPhase)*0.75:Math.sin(G.time*2+e.homeX)*0.06;
    ch.legL.rotation.x=swing; ch.legR.rotation.x=-swing;
    ch.armL.rotation.x=-swing*0.8;
    if(e.windup>0) ch.armR.rotation.x=lerp(ch.armR.rotation.x,-2.4,dt*10);
    else if(e.hitAnim>0){ e.hitAnim-=dt; ch.armR.rotation.x=lerp(ch.armR.rotation.x,1.5,dt*16); }
    else ch.armR.rotation.x=swing*0.8;
    ch.body.position.y=Math.abs(Math.sin(ch.walkPhase))*(moveSpeed>0.1?0.09:0.02);
    ch.root.position.set(e.x,e.groundH,e.z);
    ch.root.rotation.y=e.angle;
    const frac=clamp(e.hp/e.maxHp,0,1);
    e.barFg.scale.x=Math.max(0.001,frac);
    e.barFg.position.x=-(1-frac)*0.45;
    const showBar=e.active&&frac<1;
    e.barBg.visible=e.barFg.visible=showBar;
    if(showBar){ e.barBg.rotation.y=-e.angle; e.barFg.rotation.y=-e.angle; }
  }
}

/* ---------------- Thế giới: rương, nhặt đồ, trại, sóng, cổng ---------------- */
function updateWorld(dt){
  // cổng mở: chìm xuống
  G.gates.forEach(g=>{
    if(g.open&&g.anim<1){ g.anim=Math.min(1,g.anim+dt*0.7);
      g.meshes.forEach(m=>m.position.y-=dt*1.9); }
  });
  // đuốc nhấp nháy + đèn gần nhất
  G.torches.forEach(t=>{
    if(Math.abs(t.x-P.x)>34||Math.abs(t.z-P.z)>28) return;
    const s=1+Math.sin(G.time*11+t.phase)*0.16+Math.sin(G.time*23+t.phase*2)*0.08;
    t.flame.scale.set(s,s*(1+Math.sin(G.time*13+t.phase)*0.14),s);
    if(t.core&&t.core!==t.flame) t.core.scale.setScalar(s);
  });
  G.torchSortT=(G.torchSortT||0)-dt;
  if(G.torchSortT<=0||!G.torchSorted){ G.torchSortT=0.3;
    G.torchSorted=[...G.torches].sort((a,b)=>dist2(P.x,P.z,a.x,a.z)-dist2(P.x,P.z,b.x,b.z)); }
  const sorted=G.torchSorted;
  torchLights.forEach((L,i)=>{
    const t=sorted[i];
    if(t&&dist2(P.x,P.z,t.x,t.z)<15*15){
      L.position.set(t.x,t.y,t.z);
      L.intensity=14+Math.sin(G.time*12+i*2.4)*3;
      L.distance=10;
    } else L.intensity=0;
  });
  // rương
  G.chests.forEach(ch=>{
    if(ch.glow) { ch.glow.rotation.y+=dt*3;
      ch.glow.position.y=1.15+Math.sin(G.time*3+ch.c)*0.12; }
    if(ch.opened){ ch.lidPivot.rotation.x=lerp(ch.lidPivot.rotation.x,-1.9,dt*6); return; }
    const d=Math.hypot(P.x-ch.x,P.z-ch.z);
    if(ch.secret&&!ch.hintShown&&d<7){
      ch.hintShown=true;
      toast(`💡 Bí mật gần đây: ${ch.secret.name} — ${ch.secret.hint}`,3400);
    }
    if(d<1.55){
      ch.opened=true; SFX.chest();
      burst(ch.x,groundHAt(ch.x,ch.z)+1.1,ch.z,0xffd94d,42,3.8,5.4,1);
      const coins=ch.secret?randi(60,100):randi(25,55);
      addCoins(coins,ch.x,ch.z);
      if(save.potions<6&&Math.random()<0.6){ save.potions++; persist();
        floatText(ch.x,groundHAt(ch.x,ch.z)+2.2,ch.z,'+1 🧪','#ff9ecb',18); }
      dropLoot(rollLoot(G.levelIdx,ch.secret?Math.max(1,randi(1,2)):null),ch.x+0.8,ch.z+0.6);
      if(ch.secret) toast(`🎁 Rương bí mật: ${ch.secret.name}!`);
      updateHUD();
    }
  });
  // nhặt đồ
  for(let i=G.pickups.length-1;i>=0;i--){ const pk=G.pickups[i];
    pk.mesh.rotation.y+=dt*3.2;
    pk.group.position.y=groundHAt(pk.x,pk.z)+0.6+Math.sin(G.time*3+pk.phase)*0.13;
    const d=Math.hypot(P.x-pk.x,P.z-pk.z);
    if(d<1.05&&!P.dead){
      if(pk.kind==='gear'){
        if(!G.lootOpen&&G.lootQueue.length===0){ showLootPopup(pk.item); }
        else G.lootQueue.push(pk.item);
        SFX.loot();
      } else if(pk.kind==='coin'){ addCoins(randi(10,16),pk.x,pk.z); SFX.coin(); }
      else if(pk.kind==='emerald'){ addCoins(30,pk.x,pk.z);
        floatText(pk.x,groundHAt(pk.x,pk.z)+2,pk.z,'💚 Ngọc lục bảo +30','#2ee66b',17); SFX.coin(); }
      else if(pk.kind==='gem'){ addCoins(50,pk.x,pk.z);
        floatText(pk.x,groundHAt(pk.x,pk.z)+2,pk.z,'💎 Đá quý +50','#38bdf8',17); SFX.coin(); }
      else if(pk.kind==='potion'){ save.potions=Math.min(9,save.potions+1); persist();
        floatText(pk.x,groundHAt(pk.x,pk.z)+2,pk.z,'+1 🧪 Bình máu','#ff9ecb',17); SFX.heal(); }
      burst(pk.x,groundHAt(pk.x,pk.z)+0.9,pk.z,0xffd94d,16,2.6,3.6,0.6);
      G.group.remove(pk.group);
      G.pickups.splice(i,1);
      updateHUD();
    }
  }
  // trại hồi máu
  if(G.camp){
    G.camp.ring.material.opacity=0.3+Math.sin(G.time*3)*0.14;
    const d=Math.hypot(P.x-G.camp.x,P.z-G.camp.z);
    if(d<2.7&&!P.dead&&P.hp<P.maxHp){
      P.hp=Math.min(P.maxHp,P.hp+dt*P.maxHp*0.25);
      if(Math.random()<dt*6) burst(P.x,P.groundH+1.4,P.z,0x4ade80,3,1,2.6,0.7);
      updateHUD();
    }
  }
  // checkpoint giữa tuyến
  (G.checkpoints||[]).forEach(cp=>{
    cp.ring.material.opacity=cp.active?0.55+Math.sin(G.time*3)*0.15:0.25;
    const d=Math.hypot(P.x-cp.x,P.z-cp.z);
    if(d<2.7&&!P.dead){
      if(!cp.active){ cp.active=true; G.respawn=cp;
        toast(`🏕️ Điểm hồi sinh: ${cp.name}`); SFX.heal();
        burst(cp.x,groundHAt(cp.x,cp.z)+1.3,cp.z,0x4ade80,30,3,4.6,0.9); }
      if(P.hp<P.maxHp){ P.hp=Math.min(P.maxHp,P.hp+dt*P.maxHp*0.25); updateHUD(); }
    }
  });
  // cull chunk/prop xa người chơi (map tuyến dài)
  G.cullT=(G.cullT||0)-dt;
  if(G.cullT<=0){ G.cullT=0.3;
    (G.chunkMeshes||[]).forEach(m=>{ m.visible=Math.abs(m.userData.cx-P.x)<36&&Math.abs(m.userData.cz-P.z)<30; });
    (G.propCull||[]).forEach(o=>{ if(o.position) o.visible=Math.abs(o.position.x-P.x)<36&&Math.abs(o.position.z-P.z)<30; });
    G.enemies.forEach(e=>{ if(!e.dead) e.char.root.visible=Math.hypot(e.x-P.x,e.z-P.z)<38; });
  }
  // fog/nền theo khu dọc tuyến (ngoài trời sáng -> hang tối)
  if(G.level&&G.level.zones){
    const pc=clamp(Math.floor(P.x+G.W/2),0,G.W-1);
    const zn=G.level.zones.find(z=>pc>=z.x0&&pc<z.x1)||G.level.zones[G.level.zones.length-1];
    if(zn&&G.zoneName!==zn.name){ G.zoneName=zn.name;
      if(G.mode==='playing') toast(`📍 ${zn.name}`,2400); }
    if(zn){ const k=Math.min(1,dt*1.8);
      if(!zn._bgC){ zn._bgC=new THREE.Color(zn.bg); zn._fogC=new THREE.Color(zn.fog); }
      scene.background.lerp(zn._bgC,k);
      scene.fog.color.lerp(zn._fogC,k);
      hemi.intensity=lerp(hemi.intensity,zn.hemi,k); }
  }
  // sóng quái kích hoạt theo bán kính
  G.waveTriggers.forEach(w=>{
    if(w.fired) return;
    if(w.condition){ const m=/boss_hp_below_([0-9.]+)/.exec(w.condition);
      if(!G.boss||G.boss.dead||!G.boss.active) return;
      if(m&&G.boss.hp/G.boss.maxHp>=parseFloat(m[1])) return; }
    if(Math.hypot(P.x-w.x,P.z-w.z)<w.radius||w.condition){
      w.fired=true;
      toast('⚠️ Quái phục kích!');
      SFX.roar();
      w.enemies.forEach((type,i)=>{
        const a=i/w.enemies.length*Math.PI*2+rand(-0.4,0.4);
        const nx=w.x+Math.cos(a)*rand(2.6,3.6), nz=w.z+Math.sin(a)*rand(2.6,3.6);
        const {c,r}=worldToCell(nx,nz);
        if(cellAt(c,r)!=='#'&&!G.solid.has(key(c,r))){
          const e=spawnEnemy(type,c,r,{active:true,aggro:30});
          burst(e.x,e.groundH+1,e.z,0xcfd8e3,22,3,4.2,0.8);
        }
      });
    }
  });
  // NPC được cứu chạy về trại
  G.interactables.forEach(it=>{
    if(it.kind!=='rescue'||!it.npc) return;
    const npc=it.npc;
    if(it.npcState==='caged'){
      npc.body.position.y=Math.abs(Math.sin(G.time*5+it.c))*0.06;
      npc.armL.rotation.x=Math.sin(G.time*5+it.c)*0.5;
      npc.armR.rotation.x=-Math.sin(G.time*5+it.c)*0.5;
    } else if(it.npcState==='free'){
      const tx=G.camp.x,tz=G.camp.z;
      const dx=tx-npc.root.position.x,dz=tz-npc.root.position.z,d=Math.hypot(dx,dz);
      if(d<1.6){ it.npcState='home'; npc.root.visible=false; return; }
      const sp=3.4*dt;
      npc.root.position.x+=dx/d*sp; npc.root.position.z+=dz/d*sp;
      npc.root.position.y=groundHAt(npc.root.position.x,npc.root.position.z);
      npc.root.rotation.y=Math.atan2(dx,dz);
      npc.walkPhase+=dt*11;
      const sw=Math.sin(npc.walkPhase)*0.8;
      npc.legL.rotation.x=sw; npc.legR.rotation.x=-sw;
      npc.armL.rotation.x=-sw; npc.armR.rotation.x=sw;
    }
  });
  // cổng thoát
  if(G.portal){
    G.portal.plane.rotation.y+=dt*0.8;
    if(G.portal.active){
      if(Math.random()<dt*10)
        burst(G.portal.x+rand(-0.6,0.6),groundHAt(G.portal.x,G.portal.z)+rand(0.3,2.2),
          G.portal.z,0x8ef5c8,2,0.7,1.8,0.8);
      if(Math.hypot(P.x-G.portal.x,P.z-G.portal.z)<1.5&&!P.dead) completeLevel();
    }
  }
  // nút tương tác
  const it=nearestInteractable();
  const btn=$('btnInteract');
  if(it&&G.mode==='playing'){
    btn.classList.remove('hidden');
    const _lbl={rescue:'GIẢI CỨU',banner:'PHÁ CỜ',furnace:'TẮT LÒ',
      beacon:'THẮP ĐÈN',gate:'MỞ CỔNG',torch:'THẮP ĐUỐC',valve:'VẶN VAN',
      seal:'PHÁ ẤN BĂNG',crystal:'PHÁ TINH THỂ',cannon:'VÔ HIỆU PHÁO'}[it.kind]||'TƯƠNG TÁC';
    const _ic={rescue:'rescue',banner:'flag',furnace:'fire',beacon:'torch',gate:'gate',
      torch:'torch',valve:'valve',seal:'snow',crystal:'crystal',cannon:'cannon'}[it.kind]||'hand';
    if(btn.dataset.lbl!==_lbl){btn.dataset.lbl=_lbl;btn.innerHTML='<span>'+_lbl+'</span>';}
    G.nearInteract=it;
  } else { btn.classList.add('hidden'); G.nearInteract=null; }
}

/* ---------------- Loot popup / trang bị ---------------- */
function showLootPopup(item){
  G.lootOpen=item;
  const cur=save.gear[item.slot];
  const rar=RARITIES[item.rarity];
  $('lootRarity').textContent='✨ '+rar.name+' ✨';
  $('lootRarity').style.color=rar.color;
  $('lootName').innerHTML=PIX_ICONS[{weapon:'sword',armor:'shield',artifact:'orb'}[item.slot]]+'<span>'+item.name+'</span>';
  $('lootName').style.color=rar.color;
  $('lootStats').innerHTML=itemStatsText(item);
  const diff=item.power-cur.power;
  $('lootCompare').innerHTML=`Đang dùng: ${cur.name} (⚡${cur.power}) `+
    (diff>0?`<span style="color:#4ade80">▲ Mạnh hơn +${diff}</span>`:
     diff<0?`<span style="color:#ff7a6b">▼ Yếu hơn ${diff}</span>`:'<span style="color:#ffd94d">= Ngang nhau</span>');
  $('lootPop').style.borderColor=rar.color;
  $('lootPop').classList.remove('hidden');
}
function closeLootPopup(equip){
  const item=G.lootOpen; if(!item) return;
  G.lootOpen=null;
  $('lootPop').classList.add('hidden');
  if(equip){
    const old=save.gear[item.slot];
    save.gear[item.slot]=item;
    G.run.loot.push(item.name);
    const st=playerStats();
    P.hp=Math.min(st.maxHp,P.hp+Math.max(0,st.maxHp-P.maxHp));
    P.maxHp=st.maxHp;
    toast(`✅ Đã trang bị ${item.name} (thay ${old.name})`);
    SFX.loot(); persist(); refreshPlayerGearVisual();
    burst(P.x,P.groundH+1.4,P.z,0xffd94d,30,3,5,0.9);
  } else {
    const coins=Math.round(item.power*0.8);
    addCoins(coins,P.x,P.z);
    toast(`💰 Bán ${item.name} lấy ${coins} xu`);
    SFX.coin();
  }
  updateHUD();
  if(G.lootQueue.length) showLootPopup(G.lootQueue.shift());
}
$('lootEquip').addEventListener('click',()=>closeLootPopup(true));
$('gearBtn').addEventListener('click',()=>{ if(G.mode!=='playing'&&G.mode!=='lobby') return;
  G.returnMode=G.mode; G.mode='gear'; renderGearPanels(); $('gearScreen').classList.remove('hidden'); });
$('gearClose').addEventListener('click',()=>{ $('gearScreen').classList.add('hidden');
  if(G.mode==='gear') G.mode=G.returnMode||'playing'; });
$('lootSkip').addEventListener('click',()=>closeLootPopup(false));

/* ---------------- HUD / minimap ---------------- */
function updateHUD(){
  const frac=clamp(P.hp/P.maxHp,0,1);
  $('hpBar').style.width=(frac*100)+'%';
  $('hpText').textContent=`${Math.ceil(P.hp)} / ${P.maxHp}`;
  const hearts=Math.ceil(frac*5);
  $('hearts').innerHTML=PIX_ICONS.heal.repeat(hearts); $('hearts').style.opacity=hearts?1:.35;
  const need=save.level*90;
  $('xpBar').style.width=clamp(save.xp/need*100,0,100)+'%';
  $('lvlText').innerHTML=PIX_ICONS.star.replace('class="pix"','class="pix sm"')+` Cấp ${save.level}`;
  $('coinText').innerHTML=PIX_ICONS.coin.replace('class="pix"','class="pix sm"')+` ${save.coins}`;
  $('shieldText').textContent=P.shield>0?`🛡️ ${Math.ceil(P.shield)}`:'';
  $('shieldText').style.display=P.shield>0?'':'none';
  $('potionCount').textContent=save.potions;
}
const mm=$('minimap').getContext('2d');
let mmT=0, mmStatic=null, mmStaticLevel=-1;
function drawMinimap(){
  if(!G.level) return;
  const MW=176,MH=68,W=G.W,H=G.H,sx=MW/W,sy=MH/H;
  if(mmStaticLevel!==G.levelIdx||!mmStatic){
    mmStaticLevel=G.levelIdx;
    mmStatic=document.createElement('canvas'); mmStatic.width=MW; mmStatic.height=MH;
    const sm=mmStatic.getContext('2d');
    sm.fillStyle='rgba(6,9,12,0.92)'; sm.fillRect(0,0,MW,MH);
  const zoneTint=G.level.hazardMode==='ice'
    ?['rgba(150,190,225,0.4)','rgba(90,140,110,0.4)','rgba(70,150,210,0.4)','rgba(30,50,80,0.55)','rgba(90,130,180,0.4)','rgba(60,90,140,0.45)']
    :['rgba(90,160,70,0.4)','rgba(60,120,60,0.4)','rgba(40,36,44,0.55)','rgba(150,70,30,0.45)','rgba(130,90,50,0.45)','rgba(90,60,110,0.5)'];
  (G.level.zones||[]).forEach((z,i)=>{
    sm.fillStyle=zoneTint[Math.min(i,zoneTint.length-1)];
    sm.fillRect(z.x0*sx,0,(z.x1-z.x0)*sx,MH);
  });
  for(let r=0;r<H;r++) for(let c=0;c<W;c++){
    const ch=G.grid[r][c];
    if(ch==='#') continue;
    sm.fillStyle=ch==='~'?((G.level.hazardMode==='ice')?'#38bdf8':(G.segOf&&G.segOf(c)>=3)?'#e8490f':(G.segOf&&G.segOf(c)===2)?'#14171e':'#2e7fc2')
      :ch===','?'#d8bd85':ch==='='?'#a97c48':'#8d99a8';
    sm.fillRect(c*sx,r*sy,Math.max(1,sx),Math.max(1,sy));
  }
  }
  mm.drawImage(mmStatic,0,0);
  const dot=(x,z,color,size=3)=>{
    mm.fillStyle=color; mm.beginPath();
    mm.arc((x+G.W/2)*sx,(z+G.H/2)*sy,size,0,7); mm.fill();
  };
  if(G.camp) dot(G.camp.x,G.camp.z,'#4ade80',3);
  (G.checkpoints||[]).forEach(cp=>dot(cp.x,cp.z,cp.active?'#4ade80':'#2e7d4f',2.6));
  const oi=currentObjectiveIdx();
  G.interactables.forEach(it=>{ if(!it.done)
    dot(it.x,it.z,it.setIdx===oi?'#ffd94d':'rgba(255,217,77,0.45)',it.setIdx===oi?3.4:2.2); });
  G.chests.forEach(ch=>{ if(!ch.opened&&ch.secret) dot(ch.x,ch.z,'#c084fc',2.4); });
  G.enemies.forEach(e=>{ if(!e.dead&&e.active) dot(e.x,e.z,e.isBoss?'#38bdf8':'#ff4040',e.isBoss?4:2.2); });
  if(G.portal) dot(G.portal.x,G.portal.z,G.portal.active?'#8ef5c8':'#9aa7c2',3.6);
  dot(P.x,P.z,'#ffffff',3.4);
  mm.strokeStyle='#ffd94d'; mm.lineWidth=1.6;
  mm.beginPath(); mm.arc((P.x+G.W/2)*sx,(P.z+G.H/2)*sy,4.4,0,7); mm.stroke();
  mm.fillStyle='rgba(255,255,255,0.75)'; mm.font='700 8px sans-serif';
  mm.fillText('ĐÍCH →',MW-34,10);
}

/* ---------------- Điều khiển: joystick + nút (tách ngón) ---------------- */
const joy={active:false,id:null,x:0,z:0};
const keys={};
function inputVector(){
  let x=joy.x,z=joy.z;
  if(keys['a']||keys['arrowleft']) x-=1;
  if(keys['d']||keys['arrowright']) x+=1;
  if(keys['w']||keys['arrowup']) z-=1;
  if(keys['s']||keys['arrowdown']) z+=1;
  const d=Math.hypot(x,z);
  if(d>1){x/=d;z/=d;}
  return {x,z};
}
{
  const zone=$('joyZone'), knob=$('joyKnob');
  const setKnob=(dx,dz)=>{ knob.style.transform=
    `translate(calc(-50% + ${dx*38}px), calc(-50% + ${dz*38}px))`; };
  zone.addEventListener('pointerdown',e=>{
    joy.active=true; joy.id=e.pointerId;
    zone.setPointerCapture(e.pointerId); audio();
    moveJoy(e);
  });
  zone.addEventListener('pointermove',e=>{ if(joy.active&&e.pointerId===joy.id) moveJoy(e); });
  const endJoy=e=>{ if(e.pointerId===joy.id){ joy.active=false; joy.id=null; joy.x=joy.z=0; setKnob(0,0); } };
  zone.addEventListener('pointerup',endJoy);
  zone.addEventListener('pointercancel',endJoy);
  function moveJoy(e){
    const rect=zone.getBoundingClientRect();
    let dx=(e.clientX-(rect.left+rect.width/2))/(rect.width/2);
    let dz=(e.clientY-(rect.top+rect.height/2))/(rect.height/2);
    const d=Math.hypot(dx,dz);
    if(d>1){dx/=d;dz/=d;}
    if(d<0.14){dx=0;dz=0;}
    joy.x=dx; joy.z=dz; setKnob(dx,dz);
  }
}
function bindButton(id,fn,hold=false){
  const el=$(id); let holdTimer=null;
  el.addEventListener('pointerdown',e=>{
    e.preventDefault(); audio();
    el.classList.add('pressed'); fn();
    if(hold){ clearInterval(holdTimer); holdTimer=setInterval(fn,430); }
  });
  const end=()=>{ el.classList.remove('pressed'); clearInterval(holdTimer); };
  el.addEventListener('pointerup',end);
  el.addEventListener('pointercancel',end);
  el.addEventListener('pointerleave',end);
}
bindButton('btnAttack',playerAttack,true);
bindButton('btnRoll',playerRoll);
bindButton('btnSkill1',playerSkill1);
bindButton('btnSkill2',playerSkill2);
bindButton('btnPotion',playerPotion);
$('btnInteract').addEventListener('pointerdown',e=>{
  e.preventDefault(); audio();
  if(G.mode==='lobby'&&G.nearLobbyNpc) openNpc(G.nearLobbyNpc.kind);
  else if(G.nearInteract) doInteract(G.nearInteract);
});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); keys[k]=true; audio();
  if(k==='j'||k===' ') playerAttack();
  if(k==='k') playerRoll();
  if(k==='l') playerSkill1();
  if(k==='u') playerSkill2();
  if(k==='i') playerPotion();
  if(k==='e'&&G.mode==='lobby'&&G.nearLobbyNpc) openNpc(G.nearLobbyNpc.kind);
  else if(k==='e'&&G.nearInteract) doInteract(G.nearInteract);
});
addEventListener('keyup',e=>{ keys[e.key.toLowerCase()]=false; });

/* ---------------- Cập nhật người chơi + camera ---------------- */
function updatePlayer(dt){
  P.attackCd-=dt; P.rollCd-=dt; P.skill1Cd-=dt; P.skill2Cd-=dt; P.potionCd-=dt;
  P.hurtT-=dt;
  const cd1=$('cdSkill1'), cd2=$('cdSkill2');
  // phủ đen xoay chiều kim đồng hồ: phần đen = tỉ lệ thời gian còn lại, sáng dần khi sắp hồi
  const setCd=(el,cd,total)=>{ if(cd>0){ el.classList.remove('hidden');
      el.style.setProperty('--cd',Math.max(0,Math.min(1,cd/total)).toFixed(3));
      el.textContent=Math.ceil(cd); el.classList.toggle('soon',cd<=1); }
    else { el.classList.add('hidden'); el.classList.remove('soon'); } };
  setCd(cd1,P.skill1Cd,5); setCd(cd2,P.skill2Cd,9);
  if(P.dead){
    P.char.body.rotation.x=lerp(P.char.body.rotation.x,-Math.PI/2,dt*6);
    P.char.root.position.set(P.x,P.groundH+0.25,P.z);
    return;
  }
  const st=playerStats();
  const inHazard=isHazardAt(P.x,P.z);
  const hzKind=inHazard?hazardKindAt(P.x,P.z):null;
  let speedMul=1;
  if(hzKind==='water') speedMul=0.45;
  if(hzKind==='ice') speedMul=0.92;
  if(P.rollT>0){
    P.rollT-=dt;
    moveEntity(P,P.rollDx*10.5*dt,P.rollDz*10.5*dt);
    P.char.body.rotation.x-=dt*(Math.PI*2/0.38);
    if(P.rollT<=0) P.char.body.rotation.x=0;
  } else {
    const mv=inputVector();
    const targetVx=mv.x*st.speed*speedMul, targetVz=mv.z*st.speed*speedMul;
    const slide=inHazard&&G.level.hazardSlide;
    const blend=slide?Math.min(1,dt*2.2):Math.min(1,dt*14);
    P.vx=lerp(P.vx,targetVx,blend); P.vz=lerp(P.vz,targetVz,blend);
    moveEntity(P,P.vx*dt,P.vz*dt);
    if(mv.x||mv.z) P.angle=angleLerp(P.angle,Math.atan2(mv.x,mv.z),Math.min(1,dt*13));
  }
  // nguy hiểm địa hình
  P.hazardT-=dt;
  if(inHazard&&hzKind!=='water'&&!(hzKind==='ice'&&!G.level.hazardDmg)&&P.hazardT<=0){
    P.hazardT=0.55;
    floatText(P.x,P.groundH+2.2,P.z,
      hzKind==='lava'?'🌋 Dung nham!':hzKind==='ice'?'🧊 Băng mỏng nứt!':'🕳️ Vực sâu!','#ffb020',16);
    damagePlayer(hzKind==='lava'?14:hzKind==='ice'?(G.level.hazardDmg||0):10);
  }
  if(hzKind==='water'&&Math.random()<dt*8)
    burst(P.x,P.groundH+0.25,P.z,0x63b3e8,3,1.4,2.2,0.5);
  // animation
  const spd=Math.hypot(P.vx,P.vz);
  const ch=P.char;
  ch.walkPhase+=dt*(2+spd*2.7);
  const swing=spd>0.4?Math.sin(ch.walkPhase)*0.8:Math.sin(G.time*2.2)*0.05;
  if(P.rollT<=0){
    ch.legL.rotation.x=swing; ch.legR.rotation.x=-swing;
    ch.armL.rotation.x=-swing*0.85;
    if(P.attackAnim>0){
      P.attackAnim-=dt;
      const f=1-P.attackAnim/0.3;
      ch.armR.rotation.x=-2.5+Math.sin(f*Math.PI)*3.4;
      ch.body.rotation.y=Math.sin(f*Math.PI)*(P.combo===1?-0.5:0.5);
    } else { ch.armR.rotation.x=swing*0.85; ch.body.rotation.y=0; }
    ch.body.position.y=Math.abs(Math.sin(ch.walkPhase))*(spd>0.4?0.1:0.02);
  }
  updateCharFlash(ch,dt);
  ch.root.position.set(P.x,P.groundH,P.z);
  ch.root.rotation.y=P.angle;
  // artifact bay quanh
  const oa=G.time*2.4;
  P.artifactOrb.position.set(P.x+Math.cos(oa)*0.85,P.groundH+1.75+Math.sin(G.time*3.4)*0.14,
    P.z+Math.sin(oa)*0.85);
  P.artifactOrb.rotation.y+=dt*4;
}
function updateCamera(dt){
  let tx,tz,ty;
  if(G.mode==='menu'){
    const t=G.time*0.07, bx=G.camp?G.camp.x+8:0, bz=G.camp?G.camp.z:0;
    tx=bx+Math.sin(t)*7; tz=bz+Math.cos(t*0.8)*3; ty=1;
    _v.set(tx,17,tz+14.5); G.camPos.lerp(_v,Math.min(1,dt*1.6));
    camera.position.copy(G.camPos);
    camera.lookAt(tx,0.6,tz-2);
  } else {
    tx=P.x+Math.sin(P.angle)*1.1; tz=P.z+Math.cos(P.angle)*1.1; ty=P.groundH;
    _v.set(clamp(tx,-G.W/2+6.5,G.W/2-6.5), ty+15.2, clamp(tz,-G.H/2+2,G.H/2-3.2)+12.8);
    G.camPos.lerp(_v,Math.min(1,dt*4.6));
    camera.position.copy(G.camPos);
    if(G.shake>0){
      G.shake=Math.max(0,G.shake-dt*1.7);
      camera.position.x+=rand(-1,1)*G.shake*0.32;
      camera.position.y+=rand(-1,1)*G.shake*0.24;
    }
    camera.lookAt(G.camPos.x,ty+0.4,G.camPos.z-12.8);
  }
  sun.position.set(P.x+11,19,P.z+7);
  sun.target.position.set(P.x,0,P.z);
}

/* ---------------- Màn hình / bắt đầu / hoàn thành ---------------- */
function findSpawn(){
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++)
    if(G.grid[r][c]==='S') return cellToWorld(c,r);
  return {x:0,z:0};
}
function startLevel(idx){
  audio();
  buildLevel(idx);
  const sp=findSpawn();
  P.x=sp.x; P.z=sp.z; P.groundH=groundHAt(P.x,P.z);
  P.angle=Math.PI/2; P.vx=P.vz=0; P.dead=false; P.shield=0;
  P.rollT=0; P.attackCd=P.skill1Cd=P.skill2Cd=0;
  const st=playerStats(); P.maxHp=st.maxHp; P.hp=st.maxHp;
  P.char.body.rotation.set(0,0,0);
  G.camPos.set(P.x,P.groundH+15.2,P.z+12.8);
  $('startScreen').classList.add('hidden');
  $('completeScreen').classList.add('hidden');
  $('deathScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('joyZone').classList.remove('hidden');
  $('buttons').classList.remove('hidden');
  $('bossWrap').classList.add('hidden');
  $('lootPop').classList.add('hidden'); G.lootOpen=null; G.lootQueue=[];
  G.mode='playing';
  refreshPlayerGearVisual();
  updateHUD(); updateObjective(); drawMinimap();
  toast(`${LEVELS[idx].icon} ${LEVELS[idx].name} — ${LEVELS[idx].objective}`,3800);
}
function completeLevel(){
  if(G.mode!=='playing') return;
  G.mode='complete';
  const L=G.level, idx=G.levelIdx;
  const rewardCoins=L.rewards.emerald;
  save.coins+=rewardCoins;
  let gearNote='';
  if(Math.random()<L.rewards.gearChance){
    const item=rollLoot(idx,Math.random()<0.4?2:1);
    const cur=save.gear[item.slot];
    if(item.power>cur.power){
      save.gear[item.slot]=item; gearNote=`🎁 Thưởng: <b>${item.name}</b> (⚡${item.power}) — đã trang bị!`;
      refreshPlayerGearVisual();
    } else {
      const sell=Math.round(item.power*0.8); save.coins+=sell;
      gearNote=`🎁 Thưởng: ${item.name} (⚡${item.power}) — bán lấy ${sell} 🪙`;
    }
    G.run.loot.push(item.name);
  }
  save.cleared[idx]=true;
  save.unlocked=Math.max(save.unlocked,Math.min(LEVELS.length,idx+2));
  persist();
  SFX.levelup(); SFX.portal();
  burst(P.x,P.groundH+1.6,P.z,0x8ef5c8,70,4.6,6.4,1.3);
  $('completeTitle').textContent='👑 CHIẾN THẮNG!';
  $('completeSub').textContent=idx===4
    ?'Vua Băng Cổ đã ngã xuống. Bạn đã đi hết tuyến băng dài!'
    :idx===3?'Chúa Lò Magma đã ngã xuống. Bạn đã đi hết tuyến hầm ngục dài!'
    :`${L.icon} ${L.name} đã xong!`;
  $('completeSummary').innerHTML=
    `💀 Quái đã hạ: <b>${G.run.kills}</b><br>`+
    `🪙 Xu nhặt trong nhiệm vụ: <b>${G.run.coins}</b><br>`+
    `💚 Thưởng hoàn thành: <span class="gold"><b>+${rewardCoins} xu</b></span><br>`+
    (gearNote?gearNote+'<br>':'')+
    (G.run.loot.length?`🎒 Đồ đã lấy: ${G.run.loot.join(', ')}<br>`:'')+
    `⭐ Cấp ${save.level} · 🪙 Tổng ${save.coins} xu`;
  $('btnNextLevel').style.display=idx<LEVELS.length-1?'':'none';
  $('completeScreen').classList.remove('hidden');
  $('btnInteract').classList.add('hidden');
  updateHUD();
}

/* ---------------- SẢNH LỚN + NPC tính năng ---------------- */
const LOBBY_NPC_DEFS=[
 {kind:'play',  label:'BẮT ĐẦU CHƠI', name:'Người Gác Cổng', cell:[33,11],
  def:{name:'Người Gác Cổng',skin:'#f2c184',armor:'#33566e',accent:'#d4af37',eye:'#222222',kind:'npc',scale:1.05,weapon:'greatsword',weaponColor:'#e8ecf5'}},
 {kind:'forge', label:'RÈN / NÂNG CẤP', name:'Thợ Rèn', cell:[9,14],
  def:{name:'Thợ Rèn',skin:'#e0a878',armor:'#5c3a1a',accent:'#f97316',eye:'#222222',kind:'npc',scale:1.0,weapon:'hammer',weaponColor:'#57534e'}},
 {kind:'gear',  label:'TRANG BỊ / KHO', name:'Thủ Kho', cell:[58,14],
  def:{name:'Thủ Kho',skin:'#f2c184',armor:'#3d3358',accent:'#a78bfa',eye:'#222222',kind:'npc',scale:0.98,weapon:'staff',weaponColor:'#a78bfa'}},
 {kind:'potion',label:'HỒI MÁU / BÌNH', name:'Thầy Thuốc', cell:[9,31],
  def:{name:'Thầy Thuốc',skin:'#f7d7b0',armor:'#2e7d46',accent:'#e11d63',eye:'#222222',kind:'npc',scale:0.98,weapon:'staff',weaponColor:'#e11d63'}},
 {kind:'quest', label:'NHIỆM VỤ', name:'Trưởng Sảnh', cell:[58,31],
  def:{name:'Trưởng Sảnh',skin:'#e8b98a',armor:'#7a2a2a',accent:'#ffd94d',eye:'#222222',kind:'npc',scale:1.02,weapon:'bow',weaponColor:'#7c4a21'}},
];
function makeLobbyLevel(){
  const W=68,H=46, g=[], hm=[];
  for(let r=0;r<H;r++){ g.push(new Array(W).fill('.')); hm.push(new Array(W).fill('1')); }
  const rect=(c0,r0,c1,r1,ch,h)=>{ for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ g[r][c]=ch; if(h) hm[r][c]=h; } };
  rect(0,0,W-1,0,'#','3'); rect(0,H-1,W-1,H-1,'#','3');
  rect(0,0,0,H-1,'#','3'); rect(W-1,0,W-1,H-1,'#','3');
  // đường lát nối các khu + quảng trường giữa
  rect(2,22,W-3,23,','); rect(33,2,34,H-3,',');
  rect(27,17,40,28,',');                       // quảng trường
  rect(8,12,9,22,','); rect(58,12,59,22,',');  // lối lên rèn/kho
  rect(8,23,9,33,','); rect(58,23,59,33,',');  // lối xuống quán/nhiệm vụ
  rect(30,8,37,17,',');                        // lối cổng dịch chuyển
  // đài phun nước giữa quảng trường
  rect(32,20,35,23,'#','2');
  // công trình: nhà rèn, kho, quán bình, nhà nhiệm vụ, nhà phụ, cổng bắc
  const buildings=[
    [4,4,13,11,'#8a3a16'],[54,4,63,11,'#33566e'],[4,34,13,41,'#2e7d46'],[54,34,63,41,'#7a2a2a'],
    [3,18,9,25,'#6b4a26'],[58,18,64,25,'#4a5a6b'],[19,38,27,43,'#5c4a7a'],[40,38,48,43,'#7a5a26'],
    [18,3,25,8,'#4a6b3a'],[42,3,49,8,'#6b3a4a'],
  ];
  buildings.forEach(([c0,r0,c1,r1])=>rect(c0,r0,c1,r1,'#','4'));
  rect(29,3,31,7,'#','5'); rect(36,3,38,7,'#','5'); // trụ cổng dịch chuyển
  // cây / đèn / thùng / đe / cột
  const put=(ch,list)=>list.forEach(([c,r])=>{ if(g[r][c]==='.') g[r][c]=ch; });
  put('N',[[16,6],[20,14],[47,14],[51,6],[16,39],[51,39],[22,30],[45,30],[14,27],[53,27],[24,11],[43,11],[12,17],[55,17],[30,36],[37,36]]);
  put('T',[[26,18],[41,18],[26,27],[41,27],[10,20],[57,20],[32,9],[35,9],[16,22],[51,22],[33,32],[34,32]]);
  put('R',[[15,12],[52,12],[15,33],[52,33],[28,29],[39,29],[11,26],[56,26]]);
  put('A',[[6,13],[12,13],[7,15]]);
  put('P',[[2,2],[65,2],[2,43],[65,43],[26,16],[41,16],[26,29],[41,29]]);
  g[30][33]='S';
  return {name:'Sảnh Hầm Ngục',theme:'ruins',icon:'🏰',
    objective:'Đi tới NPC để rèn đồ, mua bình, nhận nhiệm vụ hoặc bắt đầu chơi',
    hazardName:'nước',hazardDmg:0,
    layout:g.map(r=>r.join('')),heightmap:hm.map(r=>r.join('')),
    camp:[6,28],campName:'Góc nghỉ sảnh',exit:[33,5],interact:[],objectives:[],
    buildings,decorSegs:[[0xff6b9d,0xffd94d,0xffffff,0x8fe06a]]};
}
function npcLabelSprite(text){
  const cv=document.createElement('canvas'); cv.width=320; cv.height=72;
  const c=cv.getContext('2d');
  c.fillStyle='rgba(10,12,16,.78)'; c.beginPath(); c.roundRect(6,10,308,52,16); c.fill();
  c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=3; c.stroke();
  c.fillStyle='#fff'; c.font='900 30px Arial'; c.textAlign='center'; c.textBaseline='middle';
  c.fillText(text,160,37);
  const tex=new THREE.CanvasTexture(cv);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sp.scale.set(4.3,0.97,1); return sp;
}
function decorateLobby(L){
  const mat=G.themeMat;
  // mái nhà xếp tầng + ống khói + mái hiên + biển hiệu màu
  L.buildings.forEach(([c0,r0,c1,r1,color])=>{
    const a=cellToWorld(c0,r0), b=cellToWorld(c1,r1);
    const cx=(a.x+b.x)/2, cz=(a.z+b.z)/2, w=c1-c0+1, d=r1-r0+1, top=4*HU;
    const roofM=colorMat(color), trimM=colorMat('#3a2c1c');
    G.group.add(boxMesh(w+0.7,0.42,d+0.7,trimM,cx,top+0.2,cz));
    G.group.add(boxMesh(w-0.6,0.55,d-0.6,roofM,cx,top+0.65,cz));
    G.group.add(boxMesh(w-2.2,0.55,d-2.0,roofM,cx,top+1.18,cz));
    G.group.add(boxMesh(Math.max(1.6,w-4.4),0.5,Math.max(1.4,d-3.6),roofM,cx,top+1.68,cz));
    G.group.add(boxMesh(0.55,1.1,0.55,mat.pillar,cx+w/2-1.2,top+1.2,cz-d/2+1.1));
    const frontZ = r0<20 ? cz+d/2+0.55 : cz-d/2-0.55;
    const awn=boxMesh(3.6,0.16,1.3,roofM,cx,2.15,frontZ); awn.rotation.x=r0<20?0.35:-0.35; G.group.add(awn);
    G.group.add(boxMesh(1.7,0.85,0.14,colorMat('#f5e6c8'),cx,1.55,frontZ+(r0<20?0.25:-0.25)));
    G.group.add(boxMesh(1.15,1.9,0.16,trimM,cx,0.95,cz+(r0<20?d/2+0.02:-d/2-0.02)));
  });
  // cổng dịch chuyển bắc: vòm + pha lê + vòng sáng
  {
    const {x,z}=cellToWorld(33,5), h=groundHAt(x,z);
    G.group.add(boxMesh(7.6,0.7,1.1,mat.pillar,x,h+3.6,z));
    G.group.add(boxMesh(5.6,0.55,0.9,mat.pillar,x,h+4.2,z));
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.55),
      colorMat(0x38bdf8,{emissive:0x0284c7,emissiveIntensity:1.8,roughness:0.15}));
    gem.position.set(x,h+4.9,z); G.group.add(gem); G.lobbyGem=gem;
    const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,2.55,40),
      new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2; ring.position.set(x,groundHAt(x,z+6)+0.08,z+6); G.group.add(ring);
  }
  // đài phun nước quảng trường
  {
    const {x,z}=cellToWorld(33,21), cx=x+0.5, cz=z+0.5, h=groundHAt(x,z);
    const basin=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.7,0.75,18),mat.pillar);
    basin.position.set(cx,h+0.35,cz); basin.castShadow=basin.receiveShadow=true; G.group.add(basin);
    const water=new THREE.Mesh(new THREE.CircleGeometry(2.25,18),
      colorMat(0x3aa7d8,{emissive:0x0a4a6b,emissiveIntensity:0.7,roughness:0.15}));
    water.rotation.x=-Math.PI/2; water.position.set(cx,h+0.74,cz); G.group.add(water);
    G.group.add(boxMesh(0.55,1.9,0.55,mat.pillar,cx,h+1.5,cz));
    const orb=new THREE.Mesh(new THREE.OctahedronGeometry(0.42),
      colorMat(0x7dd3fc,{emissive:0x2a9ad8,emissiveIntensity:1.6,roughness:0.15}));
    orb.position.set(cx,h+2.85,cz); G.group.add(orb); G.lobbyOrb=orb;
  }
  // sạp chợ + cờ dọc đường
  [[20,20],[47,20],[20,25],[47,25]].forEach(([c,r],i)=>{
    const {x,z}=cellToWorld(c,r), h=groundHAt(x,z), g=new THREE.Group(); g.position.set(x,h,z);
    const cols=['#b3122a','#2e7d46','#33566e','#8a6d1f'];
    [[-1.1,-0.7],[1.1,-0.7],[-1.1,0.7],[1.1,0.7]].forEach(([dx,dz])=>g.add(boxMesh(0.14,1.7,0.14,mat.trunk,dx,0.85,dz)));
    const can=boxMesh(2.9,0.18,2.0,colorMat(cols[i]),0,1.85,0); can.rotation.z=0.1; g.add(can);
    g.add(boxMesh(2.3,0.75,1.3,mat.bridgeTop,0,0.55,0));
    g.add(boxMesh(0.5,0.5,0.5,colorMat('#e11d63'),-0.6,1.18,0));
    g.add(boxMesh(0.5,0.5,0.5,colorMat('#ffd94d'),0.45,1.18,0.2));
    G.group.add(g);
  });
  [[24,22],[43,22],[33,15],[33,34]].forEach(([c,r])=>{
    const {x,z}=cellToWorld(c,r), h=groundHAt(x,z), g=new THREE.Group(); g.position.set(x,h,z);
    g.add(boxMesh(0.14,3.1,0.14,mat.trunk,0,1.55,0));
    g.add(boxMesh(1.05,1.5,0.08,colorMat('#33566e'),0.58,2.3,0));
    g.add(boxMesh(0.5,0.5,0.1,colorMat('#ffd94d'),0.58,2.45,0));
    G.group.add(g);
  });
  // tháp góc
  [[2,2],[65,2],[2,43],[65,43]].forEach(([c,r])=>{
    const {x,z}=cellToWorld(c,r), h=groundHAt(x,z);
    G.group.add(boxMesh(2.3,4.6,2.3,mat.pillar,x,h+2.3,z));
    G.group.add(boxMesh(2.9,0.5,2.9,colorMat('#3a2c1c'),x,h+4.85,z));
    G.group.add(boxMesh(1.7,0.9,1.7,colorMat('#8a3a16'),x,h+5.55,z));
    G.group.add(boxMesh(0.9,0.8,0.9,colorMat('#8a3a16'),x,h+6.35,z));
  });
}
function enterLobby(){
  const L=makeLobbyLevel();
  buildLevel(0,L);
  decorateLobby(L);
  const sp=findSpawn();
  P.x=sp.x; P.z=sp.z; P.groundH=groundHAt(P.x,P.z);
  P.angle=Math.PI; P.vx=P.vz=0; P.dead=false; P.shield=0;
  P.rollT=0; P.attackCd=P.skill1Cd=P.skill2Cd=0;
  const st=playerStats(); P.maxHp=st.maxHp; if(P.hp<=0||P.hp>st.maxHp) P.hp=st.maxHp;
  P.char.body.rotation.set(0,0,0);
  G.camPos.set(P.x,P.groundH+15.2,P.z+12.8);
  // NPC sảnh
  G.lobbyNpcs=LOBBY_NPC_DEFS.map(d=>{
    const {x,z}=cellToWorld(d.cell[0],d.cell[1]), h=groundHAt(x,z);
    const char=makeCharacter(d.def);
    char.root.position.set(x,h,z); char.root.rotation.y=0;
    const labelSprite=npcLabelSprite(d.name); labelSprite.position.set(x,h+2.55,z);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.4,5.5,12,1,true),
      new THREE.MeshBasicMaterial({color:0xffd94d,transparent:true,opacity:0.4,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
    beam.position.set(x,h+2.75,z);
    G.group.add(char.root,labelSprite,beam);
    return {...d,x,z,h,char,labelSprite,beam};
  });
  G.nearLobbyNpc=null;
  $('startScreen').classList.add('hidden');
  $('completeScreen').classList.add('hidden');
  $('deathScreen').classList.add('hidden');
  $('npcScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('joyZone').classList.remove('hidden');
  $('buttons').classList.add('hidden');
  $('bossWrap').classList.add('hidden');
  $('lootPop').classList.add('hidden'); G.lootOpen=null; G.lootQueue=[];
  $('btnInteract').classList.add('hidden');
  G.mode='lobby';
  refreshPlayerGearVisual(); renderGearPanels();
  $('objMap').textContent='Sảnh Hầm Ngục';
  $('objText').textContent='Tới gần NPC để tương tác · Bắt đầu chơi ở cổng phía bắc';
  updateHUD(); drawMinimap();
  toast('🏰 Sảnh Hầm Ngục — tới NPC để rèn đồ / mua bình / bắt đầu chơi',3600);
}
function updateLobby(dt){
  let best=null,bd=3.0*3.0;
  (G.lobbyNpcs||[]).forEach(n=>{
    const d=dist2(P.x,P.z,n.x,n.z);
    if(d<bd){bd=d;best=n;}
    n.char.armL.rotation.x=Math.sin(G.time*2+n.x)*0.12;
    n.char.armR.rotation.x=-Math.sin(G.time*2+n.x)*0.12;
    n.char.body.position.y=Math.abs(Math.sin(G.time*2.2+n.z))*0.04;
    if(d<16) n.char.root.rotation.y=Math.atan2(P.x-n.x,P.z-n.z);
    n.beam.material.opacity=0.3+Math.sin(G.time*3+n.x)*0.14;
  });
  if(G.lobbyGem) G.lobbyGem.rotation.y+=dt*1.6;
  if(G.lobbyOrb){ G.lobbyOrb.rotation.y+=dt*2; G.lobbyOrb.position.y+=Math.sin(G.time*2.4)*0.0015; }
  G.nearLobbyNpc=best;
  const btn=$('btnInteract');
  if(best&&G.mode==='lobby'){
    btn.classList.remove('hidden');
    if(btn.dataset.lbl!==best.label){ btn.dataset.lbl=best.label;
      btn.innerHTML='<span>'+best.label+'</span>'; }
  } else btn.classList.add('hidden');
}
function npcPanel(title,sub,bodyHtml,btns){
  $('npcTitle').textContent=title; $('npcSub').textContent=sub;
  $('npcBody').innerHTML=bodyHtml;
  const wrap=$('npcBtns'); wrap.innerHTML='';
  btns.forEach(([label,cls,fn])=>{
    const b=document.createElement('button'); b.className='bigBtn '+(cls||'');
    b.textContent=label; b.addEventListener('click',fn); wrap.appendChild(b);
  });
  const close=document.createElement('button'); close.className='bigBtn gray';
  close.textContent='ĐÓNG'; close.addEventListener('click',closeNpc); wrap.appendChild(close);
  $('npcScreen').classList.remove('hidden'); G.mode='npc';
}
function closeNpc(){ $('npcScreen').classList.add('hidden'); if(G.mode==='npc') G.mode='lobby'; }
function upgradeCost(){ return 60+(save.weaponUp||0)*45; }
function upgradeWeapon(){
  const cost=upgradeCost();
  if(save.coins<cost){ toast(`Chưa đủ xu: cần ${cost} xu, bạn có ${save.coins} xu`); SFX.hurt(); return false; }
  save.coins-=cost; save.weaponUp=(save.weaponUp||0)+1; persist();
  SFX.levelup(); updateHUD(); renderGearPanels();
  toast(`🔨 Đã nâng ${save.gear.weapon.name} lên +${save.weaponUp} (sát thương +3)`);
  return true;
}
function openNpc(kind){
  audio();
  if(kind==='play'){
    const body=LEVELS.map((L,i)=>
      `<button class="routeBtn" data-route="${i}"><div><b>${i+1}. ${L.name}${save.cleared[i]?' ✓':''}</b><br><span>${L.objective}</span></div></button>`).join('');
    npcPanel('Người Gác Cổng','Chọn tuyến đường. Chọn xong sẽ tải bản đồ rồi mới vào màn chơi.',body,[]);
    document.querySelectorAll('#npcBody .routeBtn').forEach(b=>
      b.addEventListener('click',()=>startLevelWithLoading(+b.dataset.route)));
  } else if(kind==='forge'){
    const st=playerStats();
    npcPanel('Thợ Rèn','Rèn/nâng cấp vũ khí bằng xu. Mỗi cấp +3 sát thương, lưu vĩnh viễn.',
      `Vũ khí: <b>${save.gear.weapon.name} +${save.weaponUp||0}</b><br>`+
      `Sát thương hiện tại: <b>${st.dmg}</b> → sau nâng: <b>${st.dmg+3}</b><br>`+
      `Chi phí: <b>${upgradeCost()} xu</b> · Bạn có: <b>${save.coins} xu</b>`,
      [['NÂNG CẤP +1','gold',()=>{ if(upgradeWeapon()) openNpc('forge'); }]]);
  } else if(kind==='gear'){
    G.returnMode='lobby'; G.mode='gear'; renderGearPanels();
    $('gearScreen').classList.remove('hidden');
  } else if(kind==='potion'){
    npcPanel('Thầy Thuốc','Hồi đầy máu miễn phí, hoặc mua thêm bình máu mang theo.',
      `Máu: <b>${Math.ceil(P.hp)} / ${P.maxHp}</b><br>Bình máu đang có: <b>${save.potions}</b><br>`+
      `Giá 1 bình: <b>30 xu</b> · Bạn có: <b>${save.coins} xu</b>`,
      [['HỒI ĐẦY MÁU','',()=>{ P.hp=P.maxHp; SFX.heal(); updateHUD(); openNpc('potion'); }],
       ['MUA BÌNH (30 xu)','gold',()=>{
          if(save.coins<30){ toast('Chưa đủ 30 xu'); SFX.hurt(); return; }
          save.coins-=30; save.potions++; persist(); SFX.coin(); updateHUD(); openNpc('potion'); }]]);
  } else if(kind==='quest'){
    const done=save.cleared.filter(Boolean).length;
    npcPanel('Trưởng Sảnh','Thông tin nhiệm vụ và hướng dẫn trong sảnh.',
      `Cấp <b>${save.level}</b> · <b>${save.coins} xu</b> · <b>${save.potions} bình máu</b><br>`+
      `Tuyến đã hoàn thành: <b>${done}/${LEVELS.length}</b><br><br>`+
      `• <b>Người Gác Cổng</b> phía bắc: chọn tuyến, bắt đầu chơi.<br>`+
      `• <b>Thợ Rèn</b> tây bắc: nâng cấp vũ khí bằng xu.<br>`+
      `• <b>Thủ Kho</b> đông bắc: xem trang bị đang mặc.<br>`+
      `• <b>Thầy Thuốc</b> tây nam: hồi máu, mua bình.<br>`+
      `Hoàn thành tuyến để nhận xu và đồ, quay về sảnh nâng cấp rồi đi tuyến khó hơn.`,[]);
  }
}
function startLevelWithLoading(idx){
  closeNpc();
  const L=LEVELS[idx];
  $('loadName').textContent=L.name;
  $('loadObj').textContent=L.objective;
  $('loadBar').style.width='0%'; $('loadPct').textContent='0%';
  $('mapLoading').classList.remove('hidden');
  G.mode='loading';
  let pct=0, built=false;
  const iv=setInterval(()=>{
    pct=Math.min(100,pct+Math.random()*16+7);
    if(pct>=45&&!built){ built=true; startLevel(idx); G.mode='loading'; }
    $('loadBar').style.width=pct+'%'; $('loadPct').textContent=Math.floor(pct)+'%';
    if(pct>=100){ clearInterval(iv);
      setTimeout(()=>{ $('mapLoading').classList.add('hidden'); G.mode='playing'; },220); }
  },150);
}

function showMenu(){ enterLobby(); }
function renderMenu(){
  const wrap=$('levelCards'); wrap.innerHTML='';
  LEVELS.forEach((L,i)=>{
    const locked=false; // cả 2 tuyến mở sẵn, chọn tuyến ở trại/menu
    const card=document.createElement('div');
    card.className=`levelCard card${i+1}`+(locked?' locked':'');
    card.innerHTML=`<div class="ic">${PIX_ICONS[['mountain','volcano','snow','volcano','snow'][i]]}</div>
      <div class="nm">${i+1}. ${L.name}${save.cleared[i]?' ✓':''}</div>
      <div class="ds">${locked?'Hoàn thành nhiệm vụ trước để mở':L.objective}</div>`;
    if(!locked) card.addEventListener('click',()=>startLevelWithLoading(i));
    wrap.appendChild(card);
  });
  $('saveInfo').textContent=
    `Cấp ${save.level} · ${save.coins} xu · ${save.potions} bình máu · `+
    `${save.gear.weapon.name} · Bản ${GAME_VERSION_NAME}`;
}
$('btnNextLevel').addEventListener('click',()=>startLevelWithLoading(Math.min(LEVELS.length-1,G.levelIdx+1)));
$('btnCompleteMenu').addEventListener('click',showMenu);
$('btnDeathMenu').addEventListener('click',showMenu);
$('btnRetry').addEventListener('click',respawnAtCamp);

/* ---------------- Kiểm tra bản cập nhật (không chặn chơi) ---------------- */
async function checkUpdate(){
  try{
    const res=await fetch('game-update.json?t='+Date.now(),{cache:'no-store'});
    if(!res.ok) return;
    const m=await res.json();
    if(m&&typeof m.version==='number'&&m.version>GAME_VERSION){
      const b=$('updateBanner');
      b.innerHTML=`⬆️ Có bản mới <b>${m.versionName||m.version}</b>! ${m.notes||''}<br>`+
        `<span style="font-size:11px;opacity:.9">Tải lại trang / mở lại app để cập nhật — dữ liệu chơi được giữ nguyên.</span>`;
      b.classList.remove('hidden');
      G.updateNoticeShown=true;
      setTimeout(()=>b.classList.add('hidden'),12000);
    }
  }catch(e){ /* mất mạng: chơi tiếp bản hiện tại */ }
}

/* ---------------- Vòng lặp chính ---------------- */
const clock=new THREE.Clock();
let fpsAcc=0,fpsN=0,fpsT=0;
function loop(){
  requestAnimationFrame(loop);
  const rawDt=clock.getDelta();
  const dt=Math.min(0.05,rawDt);
  if(!TEST_MODE){ fpsAcc+=rawDt; fpsN++; fpsT+=rawDt;
    if(fpsT>=2){ const avg=fpsAcc/Math.max(1,fpsN); fpsAcc=0;fpsN=0;fpsT=0;
      const cap=Math.min(window.devicePixelRatio||1,1.25);
      if(avg>0.026&&pixelCap>0.8){ pixelCap=Math.max(0.8,pixelCap-0.2); renderer.setPixelRatio(pixelCap); }
      else if(avg<0.013&&pixelCap<cap){ pixelCap=Math.min(cap,pixelCap+0.15); renderer.setPixelRatio(pixelCap); }
    } }
  G.time+=dt;
  if(G.mode==='lobby'){ updatePlayer(dt); updateWorld(dt); updateLobby(dt);
    mmT-=dt; if(mmT<=0){ mmT=0.35; drawMinimap(); }
  } else if(G.mode==='playing'||G.mode==='dead'||G.mode==='complete'){
    if(G.mode==='playing'){ updatePlayer(dt); updateEnemies(dt); updateWorld(dt);
      updateProjectiles(dt); updateTelegraphs(dt); }
    else { updateEnemies(dt*0.4); }
    mmT-=dt; if(mmT<=0){ mmT=0.35; drawMinimap(); }
  } else {
    // menu: đuốc + hạt vẫn sống động sau màn hình chọn nhiệm vụ
    G.torches.forEach(t=>{ const s=1+Math.sin(G.time*11+t.phase)*0.16;
      t.flame.scale.set(s,s,s); });
    if(P.char){ P.char.root.position.set(P.x,P.groundH,P.z);
      P.char.armL.rotation.x=Math.sin(G.time*2.2)*0.06;
      P.char.armR.rotation.x=-Math.sin(G.time*2.2)*0.06; }
  }
  updateParticles(dt);
  updateFloaters(dt);
  updateCamera(dt);
  renderer.render(scene,camera);
}

/* ---------------- Khởi động ---------------- */
initPlayer();
renderMenu();
{
  const st=playerStats(); P.maxHp=st.maxHp; P.hp=st.maxHp;
}
$('loadName').textContent='Sảnh Hầm Ngục';
$('loadObj').textContent='Đang dựng sảnh lớn, công trình và các NPC…';
$('mapLoading').classList.remove('hidden');
G.mode='loading';
let _lp=0,_lb=false;
const _liv=setInterval(()=>{
  _lp=Math.min(100,_lp+Math.random()*22+12);
  if(_lp>=40&&!_lb){ _lb=true; enterLobby(); G.mode='loading'; }
  $('loadBar').style.width=_lp+'%'; $('loadPct').textContent=Math.floor(_lp)+'%';
  if(_lp>=100){ clearInterval(_liv);
    setTimeout(()=>{ $('mapLoading').classList.add('hidden');
      $('loading').classList.add('hidden'); G.mode='lobby'; },200); }
},130);
updateHUD();
checkUpdate();
loop();

/* API cho autotest */
window.__game={G,P,save,LEVELS,startLevel,showMenu,enterLobby,openNpc,closeNpc,upgradeWeapon,upgradeCost,startLevelWithLoading,playerAttack,playerRoll,
  playerSkill1,playerSkill2,playerPotion,doInteract,nearestInteractable,
  damageEnemy,damagePlayer,respawnAtCamp,completeLevel,checkUpdate,cellToWorld,
  GAME_VERSION,rollLoot,showLootPopup,closeLootPopup,persist,updateHUD,refreshPlayerGearVisual,renderGearPanels,weaponKindOf,armorStyleOf};
