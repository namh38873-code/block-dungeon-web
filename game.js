import * as THREE from './three.module.js';

/* ============================================================
   HẦM NGỤC KHỐI VUÔNG (Block Dungeon) v1.0
   Dungeon crawler khối vuông tự làm 100% — không asset ngoài,
   không CDN. Chạy offline trong vỏ APK; cập nhật qua
   game-update.json + game-v<N>.zip (xem README.md).
   ============================================================ */
const GAME_VERSION = 2;
const HU = 0.6; // chiều cao 1 khối heightmap (đơn vị thế giới)
const GAME_VERSION_NAME = '2.0';
const SAVE_KEY = 'blockdungeon-save-v1'; // khóa riêng, sống qua mọi bản cập nhật game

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
  gear:JSON.parse(JSON.stringify(DEFAULT_GEAR)), cleared:[false,false,false]};}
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
  });
}
function tileTex(base,line,hi,lo,extra){
  return makeTex(64,(ctx,s)=>{
    ctx.fillStyle=base; ctx.fillRect(0,0,s,s);
    speckle(ctx,s,[hi,lo,base],320,4);
    ctx.fillStyle=line;
    ctx.fillRect(0,0,s,3); ctx.fillRect(0,s-3,s,3); ctx.fillRect(0,0,3,s); ctx.fillRect(s-3,0,3,s);
    ctx.fillRect(0,30,s,3); ctx.fillRect(30,0,3,s);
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

const THEMES = {
  ruins:{ fog:0x9fd4e8, fogNear:34, fogFar:70, bg:0x87c5e0, hemiSky:0xeaf6ff, hemiGround:0x4a6b3a, hemiInt:0.95,
    sun:0xfff3d0, sunInt:1.7, torch:0xffb347, carpet:'#b29668', carpetTrim:'#8a6d42',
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
    sun:0xffdfb0, sunInt:1.45, torch:0xff7a1a, carpet:'#7f1d1d', carpetTrim:'#f59e0b',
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
    sun:0xe8f4ff, sunInt:1.55, torch:0x7dd3fc, carpet:'#1e3a8a', carpetTrim:'#bae6fd',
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
};
function speckle2(color){ return (ctx,s)=>speckle(ctx,s,[color],70,4); }
function carpetTex(theme){ return makeTex(64,(c,s)=>{
  c.fillStyle=theme.carpet; c.fillRect(0,0,s,s);
  speckle(c,s,[theme.carpet,theme.carpetTrim],300,4);
  c.fillStyle='rgba(255,255,255,.35)';
  for(let i=0;i<22;i++) c.fillRect(Math.floor(srnd()*15)*4,Math.floor(srnd()*15)*4,5,3);
  c.fillStyle='rgba(0,0,0,.22)';
  for(let i=0;i<18;i++) c.fillRect(Math.floor(srnd()*15)*4,Math.floor(srnd()*15)*4,6,3);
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

/* ---------------- Mission v3 của đối tác (38x26) + bổ sung engine ----------------
   Engine bổ sung: bục cao/bậc thang, cổng thoát, điểm tương tác, trại,
   rương bí mật, sóng quái theo bán kính (JSON gốc chưa có các phần này). */
const LEVELS = [
{"name": "Rừng Tàn Tích", "theme": "ruins", "icon": "🌳", "objective": "Giải cứu dân làng · Phá 3 cờ địch · Mở cổng tàn tích", "hazardName": "ao nước", "hazardDmg": 0, "layout": ["......................................", ".............~~~......................", ".............~~~......................", "..............~~~........########.....", "....######..N.~~~......N.#........C...", "....#........,,~~.......,#P,,..P#.....", "....#.P,,,,,,.~~~...,,,,,,,,,,,.#..N..", "....#.,,,....==E=======,,#,,,,,,#.....", "....#.,,,,...==========,E#,,,,,,R,....", "......,,,,.....,,,,,,,....P..,,P#T,...", "...N...,,,....,,,,,......,..,####D,...", ".......,,,,.,,,,,,~......,....,,,##...", "......N,,,,,,N,,,~~.....,....,,,,#.#..", "........,E,,,,,,~~~..N..,....E,,,###..", "........,,,,,,..~~~......,,.,,,,.###..", "........,,,,,,,,~~~.....T,,,,,,,.###..", ".......,,,,,,,,,,,~~,,,,,,,,,,,.~~#...", "......,,,,,,E,,,,,,,,,,,,,,E,,~~.###..", ".....,,,N,...==========,,,,~~~~~~~~...", "....,R,,,..#.==========....~~~~~~~~...", "...,,TR,.#######..~~~.....~~~~~~~~~...", "...,S,,...###.##..~~~...N.~.~~..~~~N..", "...,,,...#####.#..~~~......~~~.~.~....", "..........#C###...~~~.................", "...................~~~................", "......................................"], "objectives": [{"text": "Giải cứu 3 dân làng ở làng ven rừng", "count": 3}, {"text": "Phá 3 cờ địch quanh sông và tàn tích", "count": 3}, {"text": "Mở cổng tàn tích và hạ đội trưởng", "count": 1}], "interact": [{"kind": "rescue", "label": "Giải cứu dân làng", "points": [[6, 8], [8, 6], [9, 10]]}, {"kind": "banner", "label": "Phá cờ địch", "points": [[15, 7], [24, 8], [29, 13]]}, {"kind": "gate", "label": "Mở cổng tàn tích", "points": [[33, 10]], "captain": "captain"}], "exit": [35, 9], "heightmap": ["22222222222222222222222223333333333333", "22222222222220002222222223333333333333", "22222222222220002222222223333333333333", "22222222222222000222222225565565533333", "22225655652222000222222225333333333333", "22225222222222200222222225333333433333", "22224222222222000222222223333333433333", "11114111111111111111111224333333533333", "11115111111111111111111225333333333333", "11111111111111111222222223333333433333", "11111111111111111222222223333544533333", "11111111111111111202222223333333345333", "11111111111111111002222222222222252422", "11111111111111110002222222222222244522", "11111111111111110002222222222222245422", "11111111111111110002222222222222254422", "11111111111111111100111111111111004111", "11111111111111111111111111111100145411", "11111111111111111111111111100000000111", "11111111111511111111111111100000000111", "11111111145445441100011111000000000111", "11111111114451451100011111010011000111", "11111111144544141100011111100010101111", "11111111115145411100011111111111111111", "11111111111111111110001111111111111111", "11111111111111111111111111111111111111"], "stairs": [[24, 11], [25, 6], [13, 18], [29, 11]], "camp": [5, 20], "campName": "Trại thám hiểm", "secrets": [{"name": "Rương sau ao", "x": 11, "y": 23, "hint": "Đi vòng phía nam trại"}, {"name": "Rương trên tàn tích", "x": 34, "y": 4, "hint": "Leo lối sau tàn tích"}], "waves": [{"x": 18, "y": 8, "radius": 3, "enemies": ["skeleton", "archer", "skeleton"]}, {"x": 31, "y": 10, "radius": 4, "enemies": ["skeleton", "skeleton", "archer", "archer"]}], "placed": [{"type": "skeleton", "x": 15, "y": 7, "aggro": 6}, {"type": "archer", "x": 24, "y": 8, "aggro": 6}, {"type": "skeleton", "x": 9, "y": 13, "aggro": 6}, {"type": "archer", "x": 29, "y": 13, "aggro": 6}, {"type": "skeleton", "x": 12, "y": 17, "aggro": 6}, {"type": "archer", "x": 27, "y": 17, "aggro": 6}], "pickups": [["emerald", 7, 10], ["coin", 18, 8], ["potion", 28, 16], ["gem", 33, 6]], "rewards": {"emerald": 80, "gearChance": 0.65, "gearPower": 10}, "hazardSlow": 0.45},
{"name": "Lò Rèn Dung Nham", "theme": "forge", "icon": "🌋", "objective": "Cứu thợ mỏ · Tắt 3 lò rèn · Mở kho vũ khí", "hazardName": "dung nham", "hazardDmg": 14, "layout": ["......................................", "......................................", "......................................", "................#########..~~~~.......", "...########.....#P.....P#~~~~~~~.~~C..", "...#.........,,,#...,,,,#~~~~~~.~~~...", "...#........,,T,,,A,..A.#~~~~~~~~P....", "...#..P....,,,,E#.......#~~~~~~~~,,,..", "...#......,,R,,.#P..,..P#~~~~~~~,,D,..", ".~~#~...==,,,,.....==.....~~~.~~,,,,..", ".~~~~~~~==,,,~~....==E........==,,,...", ".~~~~~~~==,,~~~~~~~==~~~......==,,,...", ".....~~~==,~~~~~,,,==,,,,,~~~~==,,....", "........==.,,,,,,,,==,,,,,,,,,==,~~~~.", "........==,E,,,,,,,==,,,,,,E,,==,~#~#.", ".......,==,,,,,,,,.==,..,,,T,,==..~##.", "......,,==,,,......==,........==.R.#..", ".....,,,,,...........,,,,,........##..", "....~,,,,~.~~.......A,,,,,,,,,..E.###.", "...~,,R,~~.#####.....,,,E,,,,,,,,.###.", "...,,T,,~.#####.#.......,,R,,,,,,.###.", "...,S,,~~~~######...........,,,,,..##.", "...,,,..~~##~#.##.....................", "....C.......####......................", "......................................", "......................................"], "objectives": [{"text": "Giải cứu 4 thợ mỏ trong mỏ đá", "count": 4}, {"text": "Tắt 3 lò rèn", "count": 3}, {"text": "Mở kho vũ khí và hạ khổng lồ", "count": 1}], "interact": [{"kind": "rescue", "label": "Giải cứu thợ mỏ", "points": [[6, 6], [9, 8], [6, 9], [10, 6]]}, {"kind": "furnace", "label": "Tắt lò rèn", "points": [[18, 6], [22, 6], [20, 18]]}, {"kind": "gate", "label": "Mở kho vũ khí", "points": [[34, 8]], "captain": "brute"}], "exit": [35, 7], "heightmap": ["22222222222222222222222223333333333333", "22222222222222222222222223333333333333", "22222222222222222222222223333333333333", "22222222222222225565565563300003333333", "22255655655222225222222250000000300333", "22242222222222225222222240000003000333", "22252222222222222222222250000000033333", "11141111111111114222222240000000033333", "11141111111111115222222240000000333333", "10050111111111111221122223000300333333", "10000000111110011221122223333311333333", "10000000111100000001100023333311333333", "11111000111000001221122222000011222222", "11111111111111111221122222222211200002", "11111111111111111221122222222211205042", "11111111111111111221122222222211220452", "11111111111111111111111111111111111511", "11111111111111111111111111111111115411", "11110111101001111111111111111111114451", "11101111001544541111111111111111114541", "11111111015445415111111111111111115441", "11111110000454454111111111111111111451", "11111111004504144111111111111111111111", "11111111111145441111111111111111111111", "11111111111111111111111111111111111111", "11111111111111111111111111111111111111"], "stairs": [[19, 9], [30, 15], [8, 15], [24, 17]], "camp": [5, 20], "campName": "Trại thợ mỏ", "secrets": [{"name": "Rương bờ dung nham", "x": 4, "y": 23, "hint": "Sau trại, sát hồ lửa"}, {"name": "Rương kho vũ khí", "x": 35, "y": 4, "hint": "Góc đông bắc kho"}], "waves": [{"x": 19, "y": 13, "radius": 3, "enemies": ["imp", "imp", "brute"]}, {"x": 32, "y": 10, "radius": 4, "enemies": ["imp", "brute", "imp"]}], "placed": [{"type": "imp", "x": 15, "y": 7, "aggro": 6}, {"type": "imp", "x": 21, "y": 10, "aggro": 6}, {"type": "brute", "x": 11, "y": 14, "aggro": 6}, {"type": "imp", "x": 27, "y": 14, "aggro": 6}, {"type": "brute", "x": 32, "y": 18, "aggro": 6}, {"type": "imp", "x": 24, "y": 19, "aggro": 6}], "pickups": [["emerald", 7, 10], ["coin", 19, 13], ["potion", 27, 19], ["gem", 33, 6]], "rewards": {"emerald": 120, "gearChance": 0.65, "gearPower": 25}},
{"name": "Ngai Băng Vĩnh Cửu", "theme": "frost", "icon": "❄️", "objective": "Thắp 3 đèn hiệu · Qua hồ băng · Hạ Vua Băng Cổ", "hazardName": "băng trơn", "hazardDmg": 0, "layout": ["......................................", "......................................", "...........................##########.", "...........................#........#.", "...########................#P......P#.", "...#........N.,,,,,.....N..#........#.", "...#......,,,,,,,,,,.......#....,B,.#.", "...#...P,,,,,,,,,,,.T,,,,,.,..,,,,,.#.", "...#...,T,,,,,,,..E.......,#,,E,,,,C#.", "...#...,,R,,...............#P,,,,,.P#.", ".......,,,,...N..........,,####D#####.", ".....N.,,,,............,,,,,,,..,.....", "....####,,,.~~~~.~~~~.,,,,,,,...,.....", "....####,,,,E~~~~~~~,,,,,N,.....,..N..", "....#####,,,~~~,,,,,,,,,E.......,.....", ".........,,,,,,,,,,,,,,,.......,......", "........,,,,,,,,,,,,,,==.....E,.......", "......,,,,,,,,,,,~~,,,,~......,...###.", ".....,,,,,,~~~~~~~~,,,,,,,,..,T.....#.", "....,,R,,,~~~~~~~~~,,,,,,,,,,..R..###.", "...,,T,,....~~~~~~~~~,,,,,,,,.....###.", "...,S,,....N.............,,,,.....###.", "...,,,.......................N....#.#.", "....C..............................##.", "......................................", "......................................"], "objectives": [{"text": "Thắp 3 đèn hiệu", "count": 3}, {"text": "Mở cổng lâu đài băng", "count": 1}, {"text": "Hạ Vua Băng Cổ", "count": 1}], "interact": [{"kind": "beacon", "label": "Thắp đèn hiệu", "points": [[8, 8], [20, 7], [30, 18]]}, {"kind": "gate", "label": "Mở cổng lâu đài băng", "points": [[31, 10]]}, {"kind": "boss", "label": "Hạ Vua Băng Cổ", "points": [[33, 6]]}], "exit": [35, 6], "heightmap": ["22222222222222222222222223333333333333", "22222222222222222222222223333333333333", "22222222222222222222222223356556556553", "22222222222222222222222223363333333363", "22255655655222222222222223353333333353", "22242222222222222222222223343333333343", "22252222222222222222222223353333333353", "11141111111111111222222223333333333343", "11141111111111111222222223343333333343", "11151111111111111222222223353333333353", "11111111111111111222222223344543544543", "11111111111111111222222223333333333333", "11114454111100001000022222222222222222", "11114544111110000000222222222222222222", "11115445411100011222222222222222222222", "11111111111111111222222222222222222222", "11111111111111111111111111111111111111", "11111111111111111001111011111111115441", "11111111111000000001111111111111111151", "11111111110000000001111111111111114541", "11111111111100000000011111111111115441", "11111111111111111111111111111111114451", "11111111111111111111111111111111114141", "11111111111111111111111111111111111441", "11111111111111111111111111111111111111", "11111111111111111111111111111111111111"], "stairs": [[26, 9], [31, 11], [10, 16], [27, 18]], "camp": [5, 20], "campName": "Trại tuyết", "secrets": [{"name": "Rương sau trại", "x": 4, "y": 23, "hint": "Phía nam trại tuyết"}, {"name": "Rương lâu đài", "x": 35, "y": 8, "hint": "Cạnh ngai băng"}], "waves": [{"x": 17, "y": 15, "radius": 4, "enemies": ["wraith", "skeleton", "wraith"]}, {"x": 31, "y": 8, "radius": 4, "enemies": ["wraith", "skeleton"]}], "placed": [{"type": "boss", "x": 33, "y": 6, "aggro": 6}, {"type": "wraith", "x": 18, "y": 8, "aggro": 6}, {"type": "skeleton", "x": 30, "y": 8, "aggro": 6}, {"type": "wraith", "x": 12, "y": 13, "aggro": 6}, {"type": "skeleton", "x": 24, "y": 14, "aggro": 6}, {"type": "wraith", "x": 29, "y": 16, "aggro": 6}], "pickups": [["emerald", 7, 11], ["coin", 17, 15], ["potion", 27, 20], ["gem", 31, 6]], "rewards": {"emerald": 160, "gearChance": 0.65, "gearPower": 40}, "hazardSlide": true, "props": [{"type": "throne", "col": 34, "row": 6}, {"type": "crystal", "col": 28, "row": 6}, {"type": "crystal", "col": 35, "row": 6}]},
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
  boss:    {name:'Vua Băng Cổ', hp:720, speed:1.75, dmg:24, range:2.3, cd:1.6, xp:400, scale:2.15, kind:'boss',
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
  weapon:['Kiếm Đá Mộ','Rìu Lò Rèn','Kiếm Băng Giá','Chùy Khổng Lồ','Đao Hồn Ma','Kiếm Vua Cổ'],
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
renderer.setPixelRatio(TEST_MODE?0.55:Math.min(window.devicePixelRatio||1, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !TEST_MODE;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-17; sun.shadow.camera.right=17;
sun.shadow.camera.top=17; sun.shadow.camera.bottom=-17;
sun.shadow.camera.near=1; sun.shadow.camera.far=60;
sun.shadow.bias=-0.0006;
scene.add(sun); scene.add(sun.target);
const torchLights = [];
for(let i=0;i<6;i++){ const L=new THREE.PointLight(0xffb347, 0, 9, 1.6); scene.add(L); torchLights.push(L); }

const BOX = new THREE.BoxGeometry(1,1,1);
const CAP = new THREE.BoxGeometry(1,0.09,1);
function stdMat(tex, opts={}){ return new THREE.MeshStandardMaterial(Object.assign(
  {map:tex||null, roughness:0.92, metalness:0.02}, opts)); }
function colorMat(color, opts={}){ return new THREE.MeshStandardMaterial(Object.assign(
  {color, roughness:0.85, metalness:0.05}, opts)); }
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
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.32,depthWrite:false}));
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

function buildLevel(idx){
  const L=LEVELS[idx], theme=THEMES[L.theme];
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

  /* texture theo theme */
  seed=1000+idx*77;
  const tex={ floor:theme.floor(), floorAlt:theme.floorAlt(), floorSide:theme.floorSide(),
    wallSide:theme.wallSide(), wallTop:theme.wallTop(), pillar:theme.pillar(),
    door:theme.door(), hazardTop:theme.hazardTop(), hazardSide:theme.hazardSide(),
    path:carpetTex(theme), chest:chestTex(false), chestLid:chestTex(true),
    bridge:woodTex('#8a6238','#a97c48','#65451f'), trunk:woodTex('#5d4020','#75552c','#42300f'),
    leaf:makeTex(64,(c,s)=>{ c.fillStyle= idx===2?'#2e6b5e':idx===1?'#5c2a1a':'#2f7a2e'; c.fillRect(0,0,s,s);
      speckle(c,s, idx===2?['#3a8a78','#1f5246','#dbeafe']:idx===1?['#7a3a20','#3d1c10','#a85a28']:['#3f9a3a','#226622','#57b84a'],420,4); }),
  };
  /* cột khối xếp chồng theo heightmap v4; mặt trên/mặt bên texture khác nhau */
  const sideMats=(tex)=>{ const o={}; for(let u=1;u<=6;u++){
    const t=tex.clone(); t.needsUpdate=true; t.repeat.set(1,u); o[u]=stdMat(t); } return o; };
  const mat={
    floorTop:stdMat(tex.floor), floorAltTop:stdMat(tex.floorAlt),
    pathTop:stdMat(tex.path), bridgeTop:stdMat(tex.bridge), bridgeSide:stdMat(tex.bridge),
    hazardTop:stdMat(tex.hazardTop,{emissive: idx===1?0xb33c00:0x0a2a44,
      emissiveIntensity: idx===1?0.85:0.35, emissiveMap:tex.hazardTop}),
    hazardSide:stdMat(tex.hazardSide),
    wallTop:stdMat(tex.wallTop), pillar:stdMat(tex.pillar), door:stdMat(tex.door),
    chest:stdMat(tex.chest), chestLid:stdMat(tex.chestLid),
    trunk:stdMat(tex.trunk), leaf:stdMat(tex.leaf),
    wallSide:sideMats(tex.wallSide), floorSide:sideMats(tex.floorSide),
  };
  G.themeMat=mat;
  const buckets={};
  const push=(name,material,isCap,x,y,z,sx=1,sy=1,sz=1)=>{
    if(!buckets[name]) buckets[name]={material,isCap,list:[]};
    buckets[name].list.push([x,y,z,sx,sy,sz]);
  };
  const unitsAt=(c,r)=>Math.round((G.heights[key(clamp(c,0,G.W-1),clamp(r,0,G.H-1))]||HU)/HU);
  for(let r=0;r<G.H;r++) for(let c=0;c<G.W;c++){
    const ch=G.grid[r][c], {x,z}=cellToWorld(c,r);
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
      push('wallTop',mat.wallTop,true,x,ru*HU-0.045,z);
      continue;
    }
    if(ch==='~'){
      G.hazard.add(key(c,r));
      const topY=idx===2?h:0.1;
      push('hazardSide',mat.hazardSide,false,x,topY-0.47,z,1,0.76,1);
      push('hazardTop',mat.hazardTop,true,x,topY-0.045,z);
      if(idx!==2) G.heights[key(c,r)]=0.1;
    } else if(ch==='='){
      const topY=h+0.1; G.heights[key(c,r)]=topY;
      push('bridgeSide',mat.bridgeSide,false,x,topY-0.7,z,0.94,1.21,0.94);
      push('bridgeTop',mat.bridgeTop,true,x,topY-0.045,z);
    } else {
      push('floorSide'+units,mat.floorSide[units],false,x,(h-0.09-0.6)/2,z,1,h+0.51,1);
      const topB=ch===','?'pathTop':(hash2(c*3,r*7)>0.5?'floorTop':'floorAltTop');
      push(topB,mat[topB],true,x,h-0.045,z);
    }
    if('PTNRAD'.includes(ch)) G.solid.add(key(c,r));
    if(ch==='C') G.solid.add(key(c,r));
  }
  const m4=new THREE.Matrix4(), q=new THREE.Quaternion(),
        pv=new THREE.Vector3(), sv=new THREE.Vector3();
  for(const b in buckets){
    const {material,isCap,list}=buckets[b]; if(!list.length) continue;
    const im=new THREE.InstancedMesh(isCap?CAP:BOX, material, list.length);
    list.forEach((t,i)=>{ pv.set(t[0],t[1],t[2]); sv.set(t[3],t[4],t[5]);
      m4.compose(pv,q,sv); im.setMatrixAt(i,m4); });
    im.receiveShadow=true; im.castShadow=b.startsWith('wallSide');
    im.instanceMatrix.needsUpdate=true;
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
    if(ch==='P'){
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
      if(idx===2){ const snow=colorMat('#eef7ff'); g.add(boxMesh(1.2,0.22,1.2,snow,0,4.2,0)); }
      G.group.add(g);
    } else if(ch==='T'){
      const g=new THREE.Group(); g.position.set(x,h,z);
      g.add(boxMesh(0.34,0.5,0.34,mat.pillar,0,0.25,0));
      g.add(boxMesh(0.13,0.85,0.13,mat.trunk,0,0.9,0));
      const flame=new THREE.Mesh(new THREE.ConeGeometry(0.24,0.62,6),
        colorMat(idx===2?0x7dd3fc:0xffa028,{emissive:idx===2?0x2a7ab8:0xd96a00,emissiveIntensity:1.6,roughness:0.3}));
      flame.position.y=1.6; g.add(flame);
      const core=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.4,6),
        colorMat(0xfff3b0,{emissive:0xffd94d,emissiveIntensity:2}));
      core.position.y=1.58; g.add(core);
      G.group.add(g);
      G.torches.push({x,z,y:h+1.7,flame,core,phase:Math.random()*9,c,r});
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
      if(idx===1){ // lò rèn lớn: thân đá + ống khói + miệng lửa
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
    const decorColors=[ [0xff6b9d,0xffd94d,0xffffff,0x57b84a,0x8a9284],
                        [0xff7a1a,0x57534e,0x78716c,0xf59e0b],
                        [0xffffff,0xdbeafe,0x9fd8f5,0x7dd3fc] ][idx];
    const spots=[];
    for(let r=1;r<G.H-1;r++) for(let c=1;c<G.W-1;c++){
      if(G.grid[r][c]!=='.') continue;
      const hv=hash2(c*13+idx,r*17);
      if(hv<0.14) spots.push([c,r,hv]);
    }
    const im=new THREE.InstancedMesh(BOX, colorMat(0xffffff,{roughness:0.9}), spots.length);
    const m4b=new THREE.Matrix4(), col=new THREE.Color();
    spots.forEach(([c,r,hv],i)=>{
      const {x,z}=cellToWorld(c,r), h=G.heights[key(c,r)];
      const sc=0.16+hv*1.4;
      m4b.makeScale(sc,sc*(0.7+hv),sc);
      m4b.setPosition(x+(hv-0.5)*0.6, h+sc*0.32, z+(hash2(r,c)-0.5)*0.6);
      im.setMatrixAt(i,m4b);
      im.setColorAt(i, col.setHex(decorColors[Math.floor(hv*37)%decorColors.length]));
    });
    im.castShadow=true; im.receiveShadow=true;
    if(im.instanceColor) im.instanceColor.needsUpdate=true;
    G.group.add(im);
    /* cây phụ trên đất mở (xa đường mòn) */
    let treeCount=0;
    for(let r=2;r<G.H-2 && treeCount<16;r++) for(let c=2;c<G.W-2 && treeCount<16;c++){
      if(G.grid[r][c]!=='.' || hash2(c*29+idx*3,r*31)>0.055) continue;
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
      if(idx===2) g.add(boxMesh(1.2,0.22,1.2,colorMat('#eef7ff'),0,4.2,0));
      G.group.add(g); treeCount++;
    }
  }

  /* trại: lều + lửa trại + vòng hồi máu */
  {
    const [cc,cr]=L.camp, {x,z}=cellToWorld(cc,cr), h=G.heights[key(cc,cr)];
    const g=new THREE.Group(); g.position.set(x,h,z);
    const tentM=colorMat(idx===2?0x2a6b8a:0x8a5a24);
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
  (L.pickups||[]).forEach(([kind,c,r])=>spawnPickup(kind,c,r));
  (L.placed||[]).forEach(e=>spawnEnemy(e.type,e.x,e.y,{aggro:e.aggro}));
  (L.waves||[]).forEach(w=>{
    const {x,z}=cellToWorld(w.x,w.y);
    G.waveTriggers.push({x,z,radius:w.radius,enemies:w.enemies,fired:false});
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
    const def=G.levelIdx===1?MINER_DEF:VILLAGER_DEF;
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
  } else if(kind==='furnace'){
    it.furnace=G.furnaces.find(f=>f.c===c&&f.r===r);
  } else if(kind==='gate'){
    it.gate=G.gates.find(gt=>gt.c===c&&gt.r===r);
  }
  /* cột sáng chỉ mục tiêu */
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.42,7,12,1,true),
    new THREE.MeshBasicMaterial({color:0xffd94d,transparent:true,opacity:0.3,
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
  let dmg=10+g.weapon.dmg+g.artifact.dmg+(save.level-1)*2;
  let maxHp=100+g.armor.hp+g.artifact.hp+(save.level-1)*8;
  let speed=5.4;
  const ench=[g.weapon.enchant,g.armor.enchant,g.artifact.enchant];
  if(ench.includes('dmg')) dmg*=1.15;
  if(ench.includes('tank')) maxHp+=40;
  if(ench.includes('speed')) speed*=1.12;
  return {dmg:Math.round(dmg),maxHp,speed,
    leech:ench.includes('leech'), fire:ench.includes('fire')};
}
function refreshPlayerGearVisual(){
  if(!P.char) return;
  const g=save.gear;
  P.char.torsoMat.color.set(g.armor.color);
  P.char.armorMat.color.set(g.armor.color);
  P.char.weapon.traverse(o=>{ if(o.isMesh&&o.material.metalness>0.4) o.material.color.set(g.weapon.color); });
  const ws=0.9+g.weapon.rarity*0.22; P.char.weapon.scale.setScalar(ws);
  if(P.artifactOrb) P.artifactOrb.material.color.set(g.artifact.color),
    P.artifactOrb.material.emissive.set(g.artifact.color);
  $('gearLine').textContent=`⚔️ ${g.weapon.name} · 🛡️ ${g.armor.name} · 🔮 ${g.artifact.name}`;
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
const PMAX=700;
const pGeo=new THREE.BufferGeometry();
const pPos=new Float32Array(PMAX*3), pCol=new Float32Array(PMAX*3);
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const points=new THREE.Points(pGeo,new THREE.PointsMaterial({size:0.17,vertexColors:true,
  transparent:true,opacity:0.95,depthWrite:false}));
points.frustumCulled=false; scene.add(points);
const particles=[];
function burst(x,y,z,color,n=14,speed=3.2,up=3.4,life=0.65){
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
  const hpMul=1+G.levelIdx*0.22;
  const e={type,def,name:def.name,x,z,groundH:groundHAt(x,z),angle:Math.random()*6.28,
    hp:Math.round(def.hp*hpMul),maxHp:Math.round(def.hp*hpMul),
    aggro:opts.aggro??7,active:!!opts.active,cd:rand(0.4,1.1),windup:0,state:'idle',
    dead:false,deathT:0,burnT:0,burnTick:0,slowT:0,hazardT:0,patrolT:rand(1,3),
    patrolX:x,patrolZ:z,homeX:x,homeZ:z,isBoss:type==='boss',isCaptain:!!opts.captain,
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
      ? {slot:'artifact',name:'Vương Miện Băng Cổ',rarity:2,power:60,dmg:14,hp:55,speed:0,enchant:'tank',color:'#38bdf8'}
      : rollLoot(G.levelIdx,e.isCaptain?2:null);
    dropLoot(item,e.x,e.z);
  }
  if(e.isCaptain){
    toast('🏆 Đã hạ '+e.name+'! Cổng thoát đã mở');
    completeObjectiveSet(currentGateSetIdx());
    activatePortal();
  }
  if(e.isBoss){
    toast('👑 VUA BĂNG CỔ ĐÃ NGÃ XUỐNG!');
    SFX.roar(); G.shake=0.7;
    burst(e.x,e.groundH+2,e.z,0x7dd3fc,90,6,7,1.4);
    completeObjectiveSet(2);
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
    $('deathSub').textContent=`Hồi sinh tại ${G.camp?G.camp.name:'trại'} với máu đầy (mất 10% xu)`;
    $('deathScreen').classList.remove('hidden');
    G.mode='dead';
  },900);
}
function respawnAtCamp(){
  const loss=Math.floor(save.coins*0.1);
  save.coins-=loss; persist();
  P.x=G.camp.x; P.z=G.camp.z+1.6; P.groundH=groundHAt(P.x,P.z);
  P.hp=P.maxHp; P.shield=0; P.dead=false; P.vx=P.vz=0;
  G.enemies.forEach(e=>{ if(!e.dead) e.active=false; });
  $('deathScreen').classList.add('hidden');
  G.mode='playing';
  toast(`🏕️ Hồi sinh tại ${G.camp.name}${loss?` (-${loss} 🪙)`:''}`);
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
  if(G.levelIdx!==2) return true;
  const gate=G.objectives.find(o=>o.kind==='gate');
  return !gate||gate.complete;
}
function updateObjective(){
  if(!G.level) return;
  $('objMap').textContent=`${G.level.icon} ${G.level.name}`;
  const i=currentObjectiveIdx();
  if(G.portal&&G.portal.active){
    $('objText').textContent='🌀 Vào Cổng Thoát để hoàn thành nhiệm vụ!';
  } else if(i<G.objectives.length){
    const o=G.objectives[i], spec=G.level.objectives[i];
    $('objText').textContent=`🎯 ${spec?spec.text:o.label}`+
      (o.total>1?` (${o.done}/${o.total})`:'');
  } else {
    $('objText').textContent='🎯 Hoàn thành mọi mục tiêu!';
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
  updateObjective();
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
      if(G.levelIdx===2) toast('👑 Phong ấn vỡ! Hạ Vua Băng Cổ trên ngai!',3400);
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
    burst(e.x,e.groundH+2,e.z,0x7dd3fc,60,5,6,1.1);
    toast(phase===2?'❄️ Vua Băng Cổ nổi giận — BÃO TUYẾT!':'👑 Vua Băng Cổ cuồng nộ — VĨNH CỬU!',3200);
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
      const type=e.phase>=2?'wraith':'skeleton';
      for(let i=0;i<2;i++){
        const {c,r}=worldToCell(e.x+rand(-2.5,2.5),e.z+rand(-2.5,2.5));
        if(cellAt(c,r)!=='#'){ const m=spawnEnemy(type,c,r,{active:true,aggro:30});
          burst(m.x,m.groundH+1,m.z,0x7dd3fc,24,3,4.4,0.8); }
      }
      toast('💀 Vua Băng Cổ triệu hồi tay sai!');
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
    toast('🌨️ BÃO TUYẾT! Né các vòng băng!');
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
    if(!e.active){
      const canAggro=!P.dead&&dist<e.aggro&&(!e.isBoss||bossUnlocked());
      if(canAggro){ e.active=true;
        if(e.isBoss){ $('bossWrap').classList.remove('hidden'); updateBossBar();
          toast('👑 VUA BĂNG CỔ — Ngai Băng Vĩnh Cửu',3200); SFX.roar(); G.shake=0.5; }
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
            if(cellAt(c,r)!=='#'&&!G.solid.has(key(c,r))){ e.x=nx; e.z=nz; e.groundH=groundHAt(nx,nz); }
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
        if(G.levelIdx===1&&e.type!=='imp'&&e.type!=='brute') damageEnemy(e,7,{fromPlayer:false});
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
    const s=1+Math.sin(G.time*11+t.phase)*0.16+Math.sin(G.time*23+t.phase*2)*0.08;
    t.flame.scale.set(s,s*(1+Math.sin(G.time*13+t.phase)*0.14),s);
    if(t.core&&t.core!==t.flame) t.core.scale.setScalar(s);
  });
  const sorted=[...G.torches].sort((a,b)=>dist2(P.x,P.z,a.x,a.z)-dist2(P.x,P.z,b.x,b.z));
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
  // sóng quái kích hoạt theo bán kính
  G.waveTriggers.forEach(w=>{
    if(w.fired) return;
    if(Math.hypot(P.x-w.x,P.z-w.z)<w.radius){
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
    btn.textContent='✋ '+({rescue:'GIẢI CỨU',banner:'PHÁ CỜ',furnace:'TẮT LÒ',
      beacon:'THẮP ĐÈN',gate:'MỞ CỔNG'}[it.kind]||'TƯƠNG TÁC');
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
  $('lootName').textContent=({weapon:'⚔️ ',armor:'🛡️ ',artifact:'🔮 '}[item.slot])+item.name;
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
$('lootSkip').addEventListener('click',()=>closeLootPopup(false));

/* ---------------- HUD / minimap ---------------- */
function updateHUD(){
  const frac=clamp(P.hp/P.maxHp,0,1);
  $('hpBar').style.width=(frac*100)+'%';
  $('hpText').textContent=`${Math.ceil(P.hp)} / ${P.maxHp}`;
  const hearts=Math.ceil(frac*5);
  $('hearts').textContent='❤️'.repeat(hearts)+'🖤'.repeat(5-hearts);
  const need=save.level*90;
  $('xpBar').style.width=clamp(save.xp/need*100,0,100)+'%';
  $('lvlText').textContent=`⭐ Cấp ${save.level}`;
  $('coinText').textContent=`🪙 ${save.coins}`;
  $('shieldText').textContent=P.shield>0?`🛡️ ${Math.ceil(P.shield)}`:'';
  $('potionCount').textContent=save.potions;
}
const mm=$('minimap').getContext('2d');
let mmT=0;
function drawMinimap(){
  if(!G.level) return;
  const W=G.W,H=G.H,sx=118/W,sy=76/H;
  mm.fillStyle='rgba(8,12,10,0.9)'; mm.fillRect(0,0,118,76);
  const colors=['#2e5c34','#5c3a1a','#33597a'];
  for(let r=0;r<H;r++) for(let c=0;c<W;c++){
    const ch=G.grid[r][c];
    if(ch==='#') mm.fillStyle='#6b7280';
    else if(ch==='~') mm.fillStyle=G.levelIdx===1?'#e8490f':G.levelIdx===2?'#7dd3fc':'#2e7fc2';
    else if(ch===',') mm.fillStyle='#a98f5f';
    else mm.fillStyle=colors[G.levelIdx];
    mm.fillRect(c*sx,r*sy,Math.ceil(sx),Math.ceil(sy));
  }
  const dot=(x,z,color,size=3.4)=>{
    mm.fillStyle=color;
    mm.beginPath();
    mm.arc((x+G.W/2)*sx,(z+G.H/2)*sy,size,0,7); mm.fill();
  };
  if(G.camp) dot(G.camp.x,G.camp.z,'#4ade80',3.6);
  G.interactables.forEach(it=>{ if(!it.done) dot(it.x,it.z,'#ffd94d',3.2); });
  G.enemies.forEach(e=>{ if(!e.dead&&e.active) dot(e.x,e.z,e.isBoss?'#38bdf8':'#ff4040',e.isBoss?4.6:2.8); });
  if(G.portal) dot(G.portal.x,G.portal.z,G.portal.active?'#8ef5c8':'#9aa7c2',4);
  dot(P.x,P.z,'#ffffff',4);
  mm.strokeStyle='#ffd94d'; mm.lineWidth=1.6;
  mm.beginPath(); mm.arc((P.x+G.W/2)*sx,(P.z+G.H/2)*sy,4.6,0,7); mm.stroke();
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
  if(G.nearInteract) doInteract(G.nearInteract);
});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); keys[k]=true; audio();
  if(k==='j'||k===' ') playerAttack();
  if(k==='k') playerRoll();
  if(k==='l') playerSkill1();
  if(k==='u') playerSkill2();
  if(k==='i') playerPotion();
  if(k==='e'&&G.nearInteract) doInteract(G.nearInteract);
});
addEventListener('keyup',e=>{ keys[e.key.toLowerCase()]=false; });

/* ---------------- Cập nhật người chơi + camera ---------------- */
function updatePlayer(dt){
  P.attackCd-=dt; P.rollCd-=dt; P.skill1Cd-=dt; P.skill2Cd-=dt; P.potionCd-=dt;
  P.hurtT-=dt;
  const cd1=$('cdSkill1'), cd2=$('cdSkill2');
  if(P.skill1Cd>0){ cd1.classList.remove('hidden'); cd1.textContent=Math.ceil(P.skill1Cd); }
  else cd1.classList.add('hidden');
  if(P.skill2Cd>0){ cd2.classList.remove('hidden'); cd2.textContent=Math.ceil(P.skill2Cd); }
  else cd2.classList.add('hidden');
  if(P.dead){
    P.char.body.rotation.x=lerp(P.char.body.rotation.x,-Math.PI/2,dt*6);
    P.char.root.position.set(P.x,P.groundH+0.25,P.z);
    return;
  }
  const st=playerStats();
  const inHazard=isHazardAt(P.x,P.z);
  let speedMul=1;
  if(inHazard&&G.level.hazardSlow) speedMul=G.level.hazardSlow;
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
  if(inHazard&&G.level.hazardDmg>0&&P.hazardT<=0){
    P.hazardT=0.55;
    floatText(P.x,P.groundH+2.2,P.z,'🌋 Dung nham!','#ffb020',16);
    damagePlayer(G.level.hazardDmg);
  }
  if(inHazard&&G.levelIdx===0&&Math.random()<dt*8)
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
    const t=G.time*0.07;
    tx=Math.sin(t)*9; tz=Math.cos(t*0.8)*4+2; ty=1;
    G.camPos.lerp(new THREE.Vector3(tx,17,tz+14.5),Math.min(1,dt*1.6));
    camera.position.copy(G.camPos);
    camera.lookAt(tx*0.6,0.6,tz-2);
  } else {
    tx=P.x+Math.sin(P.angle)*1.1; tz=P.z+Math.cos(P.angle)*1.1; ty=P.groundH;
    const desired=new THREE.Vector3(
      clamp(tx,-G.W/2+6.5,G.W/2-6.5), ty+15.2, clamp(tz,-G.H/2+2,G.H/2-3.2)+12.8);
    G.camPos.lerp(desired,Math.min(1,dt*4.6));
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
  if(Math.random()<L.rewards.gearChance||idx===2){
    const item=rollLoot(idx,idx===2?2:(Math.random()<0.4?2:1));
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
  save.unlocked=Math.max(save.unlocked,Math.min(3,idx+2));
  persist();
  SFX.levelup(); SFX.portal();
  burst(P.x,P.groundH+1.6,P.z,0x8ef5c8,70,4.6,6.4,1.3);
  $('completeTitle').textContent=idx===2?'👑 CHIẾN THẮNG!':'🏆 HOÀN THÀNH NHIỆM VỤ!';
  $('completeSub').textContent=idx===2
    ?'Vua Băng Cổ đã ngã xuống. Ngai Băng Vĩnh Cửu thuộc về bạn!'
    :`${L.icon} ${L.name} đã xong!`;
  $('completeSummary').innerHTML=
    `💀 Quái đã hạ: <b>${G.run.kills}</b><br>`+
    `🪙 Xu nhặt trong nhiệm vụ: <b>${G.run.coins}</b><br>`+
    `💚 Thưởng hoàn thành: <span class="gold"><b>+${rewardCoins} xu</b></span><br>`+
    (gearNote?gearNote+'<br>':'')+
    (G.run.loot.length?`🎒 Đồ đã lấy: ${G.run.loot.join(', ')}<br>`:'')+
    `⭐ Cấp ${save.level} · 🪙 Tổng ${save.coins} xu`;
  $('btnNextLevel').style.display=idx<2?'':'none';
  $('completeScreen').classList.remove('hidden');
  $('btnInteract').classList.add('hidden');
  updateHUD();
}
function showMenu(){
  G.mode='menu';
  $('completeScreen').classList.add('hidden');
  $('deathScreen').classList.add('hidden');
  $('hud').classList.add('hidden');
  $('joyZone').classList.add('hidden');
  $('buttons').classList.add('hidden');
  $('btnInteract').classList.add('hidden');
  renderMenu();
  $('startScreen').classList.remove('hidden');
}
function renderMenu(){
  const wrap=$('levelCards'); wrap.innerHTML='';
  LEVELS.forEach((L,i)=>{
    const locked=i+1>save.unlocked;
    const card=document.createElement('div');
    card.className=`levelCard card${i+1}`+(locked?' locked':'');
    card.innerHTML=`<div class="ic">${locked?'🔒':L.icon}</div>
      <div class="nm">${i+1}. ${L.name}${save.cleared[i]?' ✅':''}</div>
      <div class="ds">${locked?'Hoàn thành nhiệm vụ trước để mở':L.objective}</div>`;
    if(!locked) card.addEventListener('click',()=>startLevel(i));
    wrap.appendChild(card);
  });
  $('saveInfo').textContent=
    `⭐ Cấp ${save.level} · 🪙 ${save.coins} xu · 🧪 ${save.potions} bình máu · `+
    `⚔️ ${save.gear.weapon.name} · Bản ${GAME_VERSION_NAME}`;
}
$('btnNextLevel').addEventListener('click',()=>startLevel(Math.min(2,G.levelIdx+1)));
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
function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(0.05,clock.getDelta());
  G.time+=dt;
  if(G.mode==='playing'||G.mode==='dead'||G.mode==='complete'){
    if(G.mode==='playing'){ updatePlayer(dt); updateEnemies(dt); updateWorld(dt);
      updateProjectiles(dt); updateTelegraphs(dt); }
    else { updateEnemies(dt*0.4); }
    mmT-=dt; if(mmT<=0){ mmT=0.22; drawMinimap(); }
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
buildLevel(0);
{
  const sp=findSpawn();
  P.x=sp.x; P.z=sp.z; P.groundH=groundHAt(P.x,P.z);
  const st=playerStats(); P.maxHp=st.maxHp; P.hp=st.maxHp;
  P.char.root.position.set(P.x,P.groundH,P.z);
  G.camPos.set(0,17,16);
}
renderMenu();
updateHUD();
$('loading').classList.add('hidden');
checkUpdate();
loop();

/* API cho autotest */
window.__game={G,P,save,LEVELS,startLevel,showMenu,playerAttack,playerRoll,
  playerSkill1,playerSkill2,playerPotion,doInteract,nearestInteractable,
  damageEnemy,damagePlayer,respawnAtCamp,completeLevel,checkUpdate,cellToWorld,
  GAME_VERSION,rollLoot,showLootPopup,closeLootPopup,persist,updateHUD};
