// Block Dungeon — map data (data-driven, engine-independent).
// Format documented in MAP_FORMAT.md. A map is an ASCII grid; each char is
// one tile (block type + height + optional prop/spawn). Partner map packs
// only need to supply objects in this shape; the engine parses them as-is.
(function (root) {
  "use strict";

  // Global char legend. Theme chars (. , = + # %) resolve through map.theme.
  // h = column height in blocks (top surface). walk=false => blocked tile.
  var LEGEND = {
    " ": { block: null, h: 0, walk: false },                 // void / pit edge
    "v": { block: null, h: 0, walk: false, pit: true },      // dark pit
    "#": { block: "@wall", h: 3, walk: false },              // theme wall (cutaway-rendered)
    "%": { block: "@wall2", h: 3, walk: false },             // theme accent wall
    ".": { block: "@floor", h: 1, walk: true },
    ",": { block: "@floor2", h: 1, walk: true },
    "=": { block: "@raised", h: 2, walk: true },
    "+": { block: "@high", h: 3, walk: true },
    "g": { block: "grass", h: 1, walk: true },
    "G": { block: "grass", h: 2, walk: true },
    "d": { block: "path", h: 1, walk: true },
    "s": { block: "stone", h: 1, walk: true },
    "S": { block: "stone", h: 2, walk: true },
    "b": { block: "brick", h: 1, walk: true },
    "B": { block: "brick", h: 2, walk: true },
    "w": { block: "planks", h: 1, walk: true },
    "W": { block: "planks", h: 2, walk: true },
    "n": { block: "snow", h: 1, walk: true },
    "N": { block: "snow", h: 2, walk: true },
    "i": { block: "ice", h: 1, walk: true },
    "o": { block: "obsidian", h: 1, walk: true },
    "a": { block: "sand", h: 1, walk: true },
    "~": { block: "water", h: 0, walk: false, liquid: "water" },
    "L": { block: "lava", h: 0, walk: false, liquid: "lava" },
    "T": { block: "grass", h: 1, walk: false, prop: "tree" },
    "Y": { block: "snow", h: 1, walk: false, prop: "pine" },
    "t": { block: "@floor", h: 1, walk: false, prop: "torch" },
    "r": { block: "@floor", h: 1, walk: false, prop: "rock" },
    "u": { block: "grass", h: 1, walk: false, prop: "bush" },
    "f": { block: "@floor", h: 1, walk: false, prop: "fence" },
    "k": { block: "@floor", h: 1, walk: false, prop: "crystal" },
    "m": { block: "grass", h: 1, walk: false, prop: "mushroom" },
    "e": { block: "grass", h: 1, walk: true, prop: "flowers" },
    "H": { block: "planks", h: 3, walk: false, prop: "houseWall" },
    "P": { block: "@floor", h: 1, walk: true, spawn: "player" },
    "X": { block: "@floor2", h: 1, walk: true, spawn: "exit" },
    "C": { block: "@floor", h: 1, walk: true, spawn: "chest" },
    "1": { block: "@floor", h: 1, walk: true, spawn: "melee" },
    "2": { block: "@floor", h: 1, walk: true, spawn: "ranged" },
    "3": { block: "@floor", h: 1, walk: true, spawn: "brute" },
    "9": { block: "@floor2", h: 1, walk: true, spawn: "boss" }
  };

  var MAPS = [
    {
      id: "ham-mo-co",
      name: "Hầm Mộ Cổ",
      sub: "Hầm mộ đá rêu, đuốc cháy và lính xương canh giữ",
      power: 10, reward: "Vũ khí / giáp thường–hiếm",
      objective: "Diệt hết quái để mở cổng thoát",
      theme: { floor: "stone", floor2: "gravel", raised: "stonebrick", high: "mossy",
               wall: "mossy", wall2: "stonebrick", sky: 0x1c2420, fog: 0x27332c,
               sun: 0xffe6b8, hemiSky: 0x7a8a7c, hemiGround: 0x2c332a, ambient: 0.72 },
      rows: [
        "####################################",
        "#sssstr....,,....tt....ssss....rtss#",
        "#sP........,,..1....k....tt.......s#",
        "#s....tt...,,....rt......1....tr..s#",
        "#ss........,,..........rt........ss#",
        "####..######,,################..####",
        "#....,,....,,....1....,,....,,.....#",
        "#.1..,,.rt.,,..tr....,,..C.,,...1..#",
        "#....,,....,,....2....,,....,,.....#",
        "#tt..,,....,,..rt....,,.tr.,,.tt...#",
        "####..######,,####..####,,######..##",
        "#....~~~~....,,....,,....====......#",
        "#.2..~~~~....,,.1..,,..==....==.2..#",
        "#....~~~~....,,....,,..==.C..==....#",
        "#k...~~~~....,,....,,....====......#",
        "####..######,,####..####,,######..##",
        "#....,,....,,....3....,,....,,.....#",
        "#.1..,,.tr.,,....tt...,,..1.,,...2.#",
        "#....,,....,,....1....,,....,,.....#",
        "#rt..,,....,,.tr......,,.tt.,,.rt..#",
        "####..######,,################..####",
        "#ssss....,,....tr....ssss....,,..X.#",
        "#s..C....,,.1......k....2....,,....#",
        "####################################"
      ]
    },
    {
      id: "lo-ren-dung-nham",
      name: "Lò Rèn Dung Nham",
      sub: "Lò rèn nóng rực, pha lê và dòng dung nham",
      power: 25, reward: "Đồ hiếm, artifact kỹ năng",
      objective: "Diệt hết quái để mở cổng thoát",
      theme: { floor: "stone", floor2: "gravel", raised: "stonebrick", high: "obsidian",
               wall: "stonebrick", wall2: "brick", sky: 0x2a1a20, fog: 0x3a2028,
               sun: 0xffd9a8, hemiSky: 0x8a6a7a, hemiGround: 0x33201c, ambient: 0.7 },
      rows: [
        "####################################",
        "#ssss..t....,,....t....ssss....tss.#",
        "#sP....k....,,..1......k....1.....s#",
        "#s....t.....k.,,....t......t....k.s#",
        "#ss...r....,,....r....ss....r....ss#",
        "####..######,,################..####",
        "#....,,....,,....2....,,....,,.....#",
        "#.1..,,.k..,,..t....2.,,..C.,,...1.#",
        "#....,,....,,....1....,,....,,.....#",
        "#t...,,.r..,,.k....t..,,.t..,,.k...#",
        "####..######,,####..####,,######..##",
        "#....LLLL....,,....,,....====......#",
        "#.2..LLLL.k..,,.3..,,..==....==.2..#",
        "#....LLLL....,,....,,..==.C..==....#",
        "#k...LLLL....,,....,,....====......#",
        "####..######,,####..####,,######..##",
        "#....,,....,,....2....,,....,,.....#",
        "#.3..,,.t..,,....k....,,..2.,,...1.#",
        "#....,,....,,....1....,,....,,.....#",
        "#t...,,.k..,,.r....t..,,.t..,,.k...#",
        "####..######,,################..####",
        "#ssss....,,....t....ssss....,,.....#",
        "#s..C.k..,,.2......k....3....,,..X.#",
        "####################################"
      ]
    },
    {
      id: "ngai-bang",
      name: "Ngai Băng",
      sub: "Sân băng của Vua Băng Cổ",
      power: 40, reward: "Đồ sử thi, cơ hội đồ độc nhất",
      objective: "Đánh bại Vua Băng Cổ",
      bossName: "Vua Băng Cổ",
      theme: { floor: "snow", floor2: "ice", raised: "snow", high: "ice",
               wall: "stonebrick", wall2: "obsidian", sky: 0x9fc8e8, fog: 0xc4dcee,
               sun: 0xeaf4ff, hemiSky: 0xd8ecff, hemiGround: 0x5a708a, ambient: 0.9 },
      rows: [
        "####################################",
        "#nnnnYY....,,....YY....nnnn....YYnn#",
        "#nP...k....,,..1......k....1.....n.#",
        "#n....Y.....k.,,....Y......Y....k.n#",
        "#nn...r....,,....r....nn....r....nn#",
        "####..######,,################..####",
        "#....,,....,,....2....,,....,,.....#",
        "#.1..,,.k..,,..Y....2.,,..C.,,...1.#",
        "#....,,....,,....1....,,....,,.....#",
        "#Y...,,.r..,,.k....Y..,,.Y..,,.k...#",
        "####..######,,####..####,,######..##",
        "#....iiii....,,....,,....====......#",
        "#.2..iiii.k..,,.3..,,..==....==.2..#",
        "#....iiii....,,....,,..==.C..==....#",
        "#k...iiii....,,....,,....====......#",
        "####..######,,####..####,,######..##",
        "#....,,....,,....2....,,....,,.....#",
        "#.3..,,.Y..,,....k....,,..2.,,...1.#",
        "#....,,....,,....1....,,....,,.....#",
        "#Y...,,.k..,,.r....Y..,,.Y..,,.k...#",
        "####..#########....,,###############",
        "#%%%%%%%%%%....,,....%%%%%%%%%%%%%.#",
        "#%....k....,,..9...........C....X..#",
        "#%%%%%%%%%%....,,....%%%%%%%%%%%%%.#",
        "####################################"
      ]
    }
  ];

  // Camp scene (mission-select backdrop), same format.
  var CAMP = {
    id: "camp", name: "Trại Thợ Săn",
    theme: { floor: "grass", floor2: "path", raised: "grass", high: "stone",
             wall: "mossy", wall2: "stonebrick", sky: 0x8ec9ec, fog: 0xb5dcf2,
             sun: 0xfff2d8, hemiSky: 0xbfe3ff, hemiGround: 0x4a6b3a, ambient: 0.9 },
    rows: [
      "############################",
      "#ggggTT....,,....TT....gggg#",
      "#gHHHHe....,,....e....TT..g#",
      "#gHHHH.....,,....t........g#",
      "#gHHHH..e..,,....e..C.....g#",
      "#gg....t...,,.......t....gg#",
      "#....e.....,,....P....e....#",
      "#TT....t...,,....t....TT...#",
      "#g....e....,,....e......e.g#",
      "############################"
    ]
  };

  // Partner packs (v2+) may supply explicit grids instead of ASCII rows:
  //   def.cells:     [[{block,h,walk,prop,spawn,liquid}, ...], ...]
  //   def.heightmap: [[h,...],...] + def.blockmap: [[blockName,...],...]
  //                  + def.props: [{x,z,type}] (optional)
  // plus def.player/def.exit/def.chests/def.spawns/def.waves/def.bossArena.
  // All normalize to the same tile grid the engine consumes.
  function normalizeDef(def) {
    if (def.rows) return def;
    var grid = def.cells || null;
    if (!grid && def.heightmap) {
      grid = def.heightmap.map(function (row, z) {
        return row.map(function (h, x) {
          var block = def.blockmap && def.blockmap[z] ? def.blockmap[z][x] : null;
          return { block: block, h: h }; // walk derived in parseMap (props block)
        });
      });
    }
    if (!grid) return def;
    var rows = [], extra = { props: {}, spawns: {} };
    grid.forEach(function (row, z) {
      row.forEach(function (cell, x) {
        if (!cell) return;
        if (cell.prop) extra.props[x + "," + z] = cell.prop;
        if (cell.spawn) extra.spawns[x + "," + z] = cell.spawn;
      });
    });
    (def.props || []).forEach(function (pr) { extra.props[pr.x + "," + pr.z] = pr.type; });
    var out = Object.assign({}, def, { _cells: grid, _extra: extra, rows: grid.map(function () { return ""; }) });
    return out;
  }

  function parseMap(rawDef) {
    var def = normalizeDef(rawDef);
    var rows = def.rows, h = def._cells ? def._cells.length : rows.length, w = 0, x, z;
    if (def._cells) def._cells.forEach(function (r) { w = Math.max(w, r.length); });
    for (z = 0; z < h; z++) w = Math.max(w, rows[z].length);
    var tiles = [], spawns = [], chests = [], player = null, exit = null, boss = null;
    for (z = 0; z < h; z++) {
      var row = [];
      for (x = 0; x < w; x++) {
        var tile;
        if (def._cells) {
          var cell = def._cells[z][x] || {};
          var cblock = cell.block || null;
          if (cblock && cblock[0] === "@") cblock = def.theme[cblock.slice(1)] || "stone";
          tile = { x: x, z: z, ch: null, block: cblock,
                   h: typeof cell.h === "number" ? cell.h : (cblock ? 1 : 0),
                   walk: cell.walk !== undefined ? !!cell.walk : !!cblock,
                   prop: cell.prop || def._extra.props[x + "," + z] || null,
                   liquid: cell.liquid || null, pit: !!cell.pit };
          if (tile.prop && cell.walk === undefined &&
              ["tree","pine","torch","rock","bush","fence","crystal","mushroom"].indexOf(tile.prop) >= 0)
            tile.walk = false;
          var cspawn = cell.spawn || def._extra.spawns[x + "," + z];
          if (cspawn === "player") player = { x: x, z: z };
          else if (cspawn === "exit") exit = { x: x, z: z };
          else if (cspawn === "chest") chests.push({ x: x, z: z });
          else if (cspawn === "boss") { boss = { x: x, z: z }; spawns.push({ type: "boss", x: x, z: z }); }
          else if (cspawn) spawns.push({ type: cspawn, x: x, z: z });
        } else {
          var ch = x < rows[z].length ? rows[z][x] : " ";
          var L = LEGEND[ch] || LEGEND[" "];
          var block = L.block;
          if (block && block[0] === "@") block = def.theme[block.slice(1)] || "stone";
          tile = { x: x, z: z, ch: ch, block: block, h: L.h, walk: !!L.walk,
                   prop: L.prop || null, liquid: L.liquid || null, pit: !!L.pit };
          if (L.spawn === "player") player = { x: x, z: z };
          else if (L.spawn === "exit") exit = { x: x, z: z };
          else if (L.spawn === "chest") chests.push({ x: x, z: z });
          else if (L.spawn === "boss") { boss = { x: x, z: z }; spawns.push({ type: "boss", x: x, z: z }); }
          else if (L.spawn) spawns.push({ type: L.spawn, x: x, z: z });
        }
        row.push(tile);
      }
      tiles.push(row);
    }
    // Explicit placements (partner JSON) override/extend grid spawns.
    if (def.player) player = def.player;
    if (def.exit) exit = def.exit;
    if (def.chests) chests = def.chests;
    if (def.spawns) spawns = def.spawns;
    if (def.boss) boss = def.boss;
    return { def: def, id: def.id, name: def.name, theme: def.theme, w: w, h: h,
             tiles: tiles, player: player, exit: exit, boss: boss,
             chests: chests, spawns: spawns,
             waves: def.waves || [], bossArena: def.bossArena || null };
  }

  // BFS over walkable tiles with step-up <= 1 block. Returns reachable set keys.
  function reachable(map, from) {
    var seen = {}, q = [[from.x, from.z]];
    seen[from.x + "," + from.z] = true;
    while (q.length) {
      var cur = q.shift(), cx = cur[0], cz = cur[1];
      var ct = map.tiles[cz] && map.tiles[cz][cx];
      if (!ct) continue;
      var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (var i = 0; i < 4; i++) {
        var nx = cx + dirs[i][0], nz = cz + dirs[i][1], key = nx + "," + nz;
        if (seen[key] || nz < 0 || nz >= map.h || nx < 0 || nx >= map.w) continue;
        var nt = map.tiles[nz][nx];
        if (!nt.walk || Math.abs(nt.h - ct.h) > 1) continue;
        seen[key] = true; q.push([nx, nz]);
      }
    }
    return seen;
  }

  var api = { LEGEND: LEGEND, MAPS: MAPS, CAMP: CAMP, parseMap: parseMap, reachable: reachable };
  root.BLOCK_MAPS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
