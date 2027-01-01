/*
 * P1-01~P1-06 评审修复专项：
 *  - 首局建塔提示 / 首页与教学文案 / 失败归因 / 重开按钮语义
 *  - 竖屏面板顶置战场 + 抽屉限高 + 射程覆盖文字（P1-02）
 *  - 无尽失败→传承天赋可见可点、关闭回失败页、星核规则与文案（P1-03）
 *  - 卡牌说明对比度、支持入口 button、返回主站不删（P1-04，视觉对比度由浏览器脚本另测）
 *  - 无严格劣化同稀有度卡、0 塔首手专属死卡过滤、废卡过滤、禁一张只换一张、时区、套装进度/共鸣流/机枪套装（P1-05）
 *  - 154 金可买火+冰、首波单火不漏血、退款显示实付、共鸣软上限、首关后期金币回收（P1-06）
 * 运行：node test/deep55_review_p1.js game.html
 * 依赖：仅 Node 内置模块 + 自带假 DOM/Canvas/内存 localStorage；在内存里注入 window.__T 导出被闭包包住的函数，不写文件。
 * 判定：ok 累计 fail，末尾 fail>0 退出 1。随机性用固定 LCG 种子，单火首波断言稳定。
 */
// 本文件的匿名测试桩（假 DOM 节点/事件记录器）只记录调用或返回固定值，其作用随所属 helper 或测例的说明，不再逐个标注。

process.env.TZ = 'UTC';   /* 故意把进程时区设为 UTC，验证 todaySeed 仍按 Asia/Shanghai 出日期 */
const fs = require('fs');
const path = require('path');
const htmlPath = process.argv[2];
const html = fs.readFileSync(htmlPath, 'utf8');
const blocks = html.match(/<script>[\s\S]*?<\/script>/g);
let code = blocks[blocks.length - 1].replace(/^<script>/, '').replace(/<\/script>$/, '');
const marker = 'requestAnimationFrame(frame);\n})();';
const inject = `window.__T = {
  startLevel: startLevel, startEndless: startEndless, startTutorial: startTutorial, startGame: startGame,
  frame: frame, addTower: addTower, towerCost: towerCost, upgradeCost: upgradeCost, openBuild: openBuild,
  openTower: openTower, hideSel: hideSel, recalcResonance: recalcResonance, statAt: statAt, resonanceOf: resonanceOf,
  towerAt: towerAt, isPath: isPath, spawnEnemy: spawnEnemy, killEnemy: killEnemy,
  grantCard: grantCard, BUFF_POOL: BUFF_POOL, ELEMS: ELEMS, ELEM_SETS: ELEM_SETS, ARCHETYPES: ARCHETYPES,
  pickBuffs: pickBuffs, usefulBuffCard: usefulBuffCard, archetypeNow: archetypeNow, showBuffChoices: showBuffChoices,
  closeBuffPanel: closeBuffPanel, updateBuffHead: updateBuffHead, setOn: setOn, gameOver: gameOver,
  simGrant: function(id){ var c = null; for (var i=0;i<BUFF_POOL.length;i++) if (BUFF_POOL[i].id===id){ c=BUFF_POOL[i]; break; } if (!c) return false; grantCard(c); closeBuffPanel(); running=true; paused=false; last=0; return true; },
  openTalents: openTalents, todaySeed: todaySeed, starcoreGain: starcoreGain, nextStarcoreWave: nextStarcoreWave,
  starcore: starcore, addStarcore: addStarcore, layout: layout, setBoardTopMode: setBoardTopMode,
  resize: resize, placeMenu: placeMenu, syncRefundBtn: syncRefundBtn,
  getS: function(){ return { gold: gold, hp: hp, MAXHP: MAXHP, wave: wave, kills: kills, enemies: enemies,
    towers: towers, running: running, paused: paused, menuPause: menuPause, tutorial: tutorial, endless: endless,
    lvIndex: lvIndex, WAVES_TOTAL: WAVES_TOTAL, BUFFS: BUFFS, SET_COUNT: SET_COUNT, prog: prog,
    boardTopMode: boardTopMode, W: W, H: H, CELL: CELL, OX: OX, OY: OY }; },
  getState: function(){ return { rerollLeft: rerollLeft, banLeft: banLeft, bannedIds: bannedIds, banMode: banMode, curPicks: curPicks }; },
  getHintText: function(){ return hintEl ? hintEl.textContent : ''; },
  getTutTip: function(){ return TUT_COACH_TIP; },
  setGold: function(v){ goldSet(v); }, setHp: function(v){ hp = v; }, setWave: function(v){ wave = v; },
  el: function(id){ return document.getElementById(id); }
};
`;
code = code.replace(marker, inject + marker);
const ctx = new Proxy({}, { get:function(t,k){
  if (k === 'canvas') return mkEl('canvas');
  if (k === 'createRadialGradient' || k === 'createLinearGradient') return function(){ return { addColorStop:function(){} }; };
  if (k === 'measureText') return function(){ return { width:10 }; };
  return function(){};
}, set:function(){ return true; } });
/* mkEl(tag)：构造最小假 DOM 元素（含 style/dataset/children/文本与尺寸属性及常用方法），供页面模块在无浏览器环境执行 */ function mkEl(tag){
  const el = { tagName: tag || 'div', style:{}, dataset:{}, children:[], textContent:'', _html:'', value:'',
    width:800, height:600, offsetWidth:100, offsetHeight:100, clientWidth:800, clientHeight:600,
    _hidden:false, _handlers:{}, onclick:null,
    classList:{ add:function(c){ if (c === 'hidden') el._hidden = true; }, remove:function(c){ if (c === 'hidden') el._hidden = false; },
      contains:function(c){ return c === 'hidden' ? el._hidden : false; } },
    appendChild:function(c){ this.children.push(c); return c; },
    addEventListener:function(t, fn){ el._handlers[t] = fn; },
    fire:function(t){ if (el._handlers[t]) el._handlers[t]({ stopPropagation:function(){}, target:el }); },
    removeEventListener:function(){}, setPointerCapture:function(){}, remove:function(){},
    closest:function(){ return null; }, contains:function(){ return false; }, getContext:function(){ return ctx; },
    getBoundingClientRect:function(){ return { left:0, top:0, width:800, height:600, bottom:600 }; } };
  Object.defineProperty(el, 'innerHTML', { get:function(){ return el._html; }, set:function(v){ el._html = v; el.children = []; } });
  return el;
}
const cache = {};
global.document = { getElementById:function(id){ if (!cache[id]) cache[id] = mkEl(); return cache[id]; },
  createElement:function(t){ return mkEl(t); }, querySelector:function(){ return mkEl(); },
  querySelectorAll:function(){ return []; }, body:mkEl('body'), addEventListener:function(){}, readyState:'complete' };
global.window = { innerWidth:390, innerHeight:844, devicePixelRatio:1, addEventListener:function(){}, removeEventListener:function(){} };
global.navigator = { getGamepads:function(){ return []; } };
const LS = {};
global.localStorage = { getItem:function(k){ return (k in LS) ? LS[k] : null; }, setItem:function(k,v){ LS[k] = String(v); }, removeItem:function(k){ delete LS[k]; } };
global.performance = { now:function(){ return Date.now(); } };
global.requestAnimationFrame = function(){ return 0; };
global.alert = function(){};
const errors = [];
process.on('uncaughtException', function(e){ errors.push(String(e.message)); console.error('UNCAUGHT', e.message, String(e.stack || '').split('\n')[1] || ''); });
global.NO_INTRO = true;
let _rs = 20261228;
Math.random = function(){ _rs = (_rs * 1103515245 + 12345) & 0x7fffffff; return _rs / 0x7fffffff; };
let T;
try { eval(code); T = global.window.__T; } catch (e) { console.error('LOAD FAIL', e); process.exit(1); }
let fail = 0;
/* 断言辅助 ok(c, msg)：打印单条断言结果（通过 ✅ / 失败 ❌），c 为假时递增 fail，由末尾汇总决定退出 */ function ok(c, msg){ console.log((c ? '  ✅ ' : '  ❌ ') + msg); if (!c) fail++; }
let t0 = 1e7;
/* tick()：把帧时钟 t0 加 16.7ms 并调用 T.frame(t0) 推进一帧，无返回值 */ function tick(){ t0 += 16.7; T.frame(t0); }
/* runFrames(n)：循环调用 tick() 推进 n 帧，无返回值 */ function runFrames(n){ for (let i = 0; i < n; i++) tick(); }
/* overlay(id)：取假 DOM 元素并返回它是否显示（不含 hidden class 为真）；找不到元素返回假值 */ function overlay(id){ const e = T.el(id); return e && !e.classList.contains('hidden'); }

console.log('=== P1-01 首局提示 / 教学 / 失败归因 / 旧文案 ===');
T.el('startBtn').fire('click');
let st = T.getS();
ok(st.running && st.lvIndex === 0, '点「开始防御」直接进入第 1 关（不先弹选关页）');
ok(!overlay('levelsOv') && !overlay('overOv') && !overlay('introOv'), '第 1 关开局不被选关/结算/开幕层挡住');
ok(/建塔/.test(T.getHintText()) && /2/.test(T.getHintText()), '首次进入 5 秒内出现不阻挡的建塔提示：' + T.getHintText().slice(0, 36) + '…');
ok(html.indexOf('6 波、5 步引导') < 0 && html.indexOf('8 波 · 弱指引') >= 0, '首页教学提示改为 8 波、弱指引，不再写 6 波/5 步');
T.startTutorial();
ok(T.getS().tutorial === true && T.getTutTip().indexOf('暂停') >= 0 && T.getTutTip().indexOf('2倍速') >= 0
   && T.getTutTip().indexOf('冰冻') >= 0 && T.getTutTip().indexOf('强化卡') >= 0,
   '教学 8 波弱指引 + 底部常驻提示覆盖暂停/2倍速/冰冻/强化卡');
ok(html.indexOf('九座塔的分工') >= 0 && html.indexOf('15 张地图') >= 0 && html.indexOf('点方形节点') >= 0,
   '玩法说明已同步为 9 塔 / 15 关 / 方形节点');
T.startLevel(0); T.gameOver();
ok(overlay('overOv') && /没建塔/.test(T.el('ovNext').textContent), '0 塔失败页明确归因「你还没建塔」');
ok(/立刻重开本关/.test(html) && /id="againBtn">🗺 返回选关/.test(html), '两个重开/返回按钮语义已区分（立刻重开本关 / 返回选关）');
ok(T.el('overTutBtn').style.display !== 'none', '失败页提供「去教学」入口');
T.startLevel(0); T.addTower(13, 2, 'fire'); T.gameOver();
ok(/只建了 1 座塔/.test(T.el('ovNext').textContent), '1 塔失败页提示再建一座触发共鸣');

console.log('=== P1-02 竖屏面板顶置战场 + 抽屉限高 ===');
T.el('canvasWrap').clientWidth = 390; T.el('canvasWrap').clientHeight = 700;
global.window.innerHeight = 844;
T.resize();
T.openBuild(13, 2, 100, 100);
let g = T.getS();
const maxH = parseInt(T.el('sel').style.maxHeight, 10);
const gridBottom = g.OY + g.CELL * 10;
const panelTop = g.H - 6 - maxH;
ok(g.boardTopMode === true && Math.abs(g.OY - 8) < 0.001, '390 竖屏打开建塔抽屉：战场顶置（OY=8，原为垂直居中）');
ok(isFinite(maxH) && maxH <= Math.floor(844 * 0.45) + 1, '抽屉限高 ' + maxH + 'px（≤45% 视口 844px）');
ok(panelTop > gridBottom, '抽屉顶边在战场底部下方（' + panelTop.toFixed(1) + ' > ' + gridBottom.toFixed(1) + '），战场/射程圈可见');
ok(/射程 \d+(\.\d+)? 格 · 覆盖 \d+ 格路/.test(T.el('sel')._html) && /已暂停/.test(T.el('sel')._html),
   '抽屉内有「射程 x 格 · 覆盖 y 格路」文字与暂停提示');
T.hideSel();
g = T.getS();
ok(g.boardTopMode === false && g.OY > 8, '关闭抽屉后战场恢复垂直居中（OY=' + g.OY.toFixed(1) + '）');
T.el('canvasWrap').clientWidth = 800; T.el('canvasWrap').clientHeight = 600;
global.window.innerHeight = 600; T.resize();

console.log('=== P1-03 传承天赋入口 + 星核规则 ===');
T.startEndless(); T.setWave(30); T.gameOver();
ok(overlay('overOv') && T.el('talentBtn').style.display === 'inline-block', '无尽失败页显示传承天赋入口');
T.openTalents();
ok(overlay('buffOv') && !overlay('overOv'), '点传承天赋后 #buffOv 可见、#overOv 被隐藏');
ok(T.el('buffTitle').textContent.indexOf('传承天赋') >= 0, '天赋面板标题不再残留「选择强化」');
ok(T.el('buffList').children.length >= 5, '天赋列表已渲染（4 项天赋 + 关闭按钮）');
const talentHtml = T.el('buffList')._html || '';
ok(talentHtml.indexOf('20–49') >= 0 && talentHtml.indexOf('50 波起') >= 0 && talentHtml.indexOf('下一档') >= 0,
   '天赋面板按实际公式写明 20–49 / 50 波起与下一档距离');
T.el('buffList').children[T.el('buffList').children.length - 1].fire('click');
ok(overlay('overOv') && !overlay('buffOv'), '关闭天赋后回到无尽失败页');
ok(T.starcoreGain(19) === 0 && T.starcoreGain(20) === 1 && T.starcoreGain(49) === 2 && T.starcoreGain(50) === 5 && T.starcoreGain(70) === 7,
   '星核公式：19/20/49/50/70 波 = 0/1/2/5/7 颗');
ok(T.nextStarcoreWave(20) === 20 && T.nextStarcoreWave(49) === 1, '下一档星核距离（20 波→还差 20；49→还差 1 波到 50）');
T.startLevel(0); T.gameOver();
ok(T.el('talentBtn').style.display === 'none' && overlay('overOv'), '普通关失败页不出现传承天赋（无回归）');

console.log('=== P1-04 对比度 / 支持入口 / 返回主站保留（源码与结构） ===');
ok(/<button type="button" class="home-support" id="supportBtn">/.test(html), '首页支持入口改为真实 button（键盘可达）');
ok(html.indexOf('class="mm-back-home"') >= 0 && html.indexOf('返回主站') >= 0, '网页版仍保留「← 返回主站」');
ok(html.indexOf('#skillBar button{ min-width:44px; min-height:44px;') >= 0, '技能/帮助按钮触控热区 ≥44px');
ok(html.indexOf('font-size:12px;color:#FBF9FE') >= 0 && html.indexOf('font-size:10.5px;color:#FBF9FE') >= 0,
   '强化卡说明/工具小字已改为亮白 #FBF9FE（不再用 #bb9cff 低对比色）');
const supportPath = path.join(path.dirname(htmlPath), '..', 'support.html');
if (fs.existsSync(supportPath)){
  const sup = fs.readFileSync(supportPath, 'utf8');
  ok(sup.indexOf('padding:78px 20px 40px') >= 0, '支持页顶部为固定返回按钮留出 78px');
  ok(sup.indexOf('min-height:48px') >= 0, '支持页 GitHub 按钮保持 48px 高');
} else ok(false, '找不到 support.html（' + supportPath + '）');

console.log('=== P1-05 卡池减法 / 禁卡只换一张 / 时区 / 套装与流派 ===');
const pool = T.BUFF_POOL;
ok(pool.length === 76, '卡池仍为 76 张（未新增/未删卡）');
const useful0 = {};
for (const id of ['venom','zero','splash','blast','g_quake','g_acid','g_beacon','bossh','g_bounty','hp']) useful0[id] = T.usefulBuffCard(pool.find(b => b.id === id), {});
ok(!useful0.venom && !useful0.zero && !useful0.splash && !useful0.blast && !useful0.g_quake && !useful0.g_acid && !useful0.g_beacon && !useful0.bossh && !useful0.g_bounty && !useful0.hp,
   '0 塔 / 满血时：无毒、无冰、无溅射、无辅助、非 BOSS 波与满血回血卡都被过滤');
T.startLevel(0); T.setGold(99999);
let noEl = true, dead0 = true;
for (let i = 0; i < 120; i++){
  const picks = T.pickBuffs(3);
  if (picks.some(b => b.elKey)) noEl = false;
  if (picks.some(b => ['venom','zero','g_frost','splash','blast','g_quake','g_acid','g_beacon','bossh','g_bounty','hp'].indexOf(b.id) >= 0)) dead0 = false;
}
ok(noEl, '0 塔首手 120 次三选一均不出现专属死卡');
ok(dead0, '0 塔首手 120 次三选一均不出现当前完全无用的卡');
T.startLevel(0); T.setGold(99999); T.addTower(13, 2, 'fire');
let everyHasFire = true;
for (let i = 0; i < 120; i++){ const p = T.pickBuffs(3); if (!p.some(b => b.elKey === 'fire')) everyHasFire = false; }
ok(everyHasFire, '有已建火塔时三选一仍保底一张火专属');
const fireUse = {}; for (const id of ['splash','blast','g_acid','g_beacon','zero','venom','bossh','g_bounty']) fireUse[id] = T.usefulBuffCard(pool.find(b => b.id === id), { fire: 1 });
ok(fireUse.splash && fireUse.blast && fireUse.g_acid && !fireUse.g_beacon && !fireUse.zero && !fireUse.venom, '有火塔（溅射）时溅射/毒酸卡可用，辅助/冰/毒卡仍过滤');
ok(T.usefulBuffCard(pool.find(b => b.id === 'bossh'), { fire: 1 }) === false, '非 BOSS 波前不给 BOSS 猎手'); T.setWave(9);
ok(T.usefulBuffCard(pool.find(b => b.id === 'bossh'), { fire: 1 }) === true, '下一波是 BOSS（第 10 波）时 BOSS 卡恢复可用');

// 严格劣化审计：逐卡在干净局里 apply，比较同稀有度卡的收益向量
function flat(o, p, out){
  out = out || {}; p = p || '';
  if (o === null || o === undefined) return out;
  if (typeof o === 'number'){ out[p] = o; return out; }
  if (typeof o === 'boolean'){ out[p] = o ? 1 : 0; return out; }
  if (typeof o === 'string') return out;
  if (Array.isArray(o)) return out;
  for (const k in o) if (Object.prototype.hasOwnProperty.call(o, k)) flat(o[k], p ? p + '.' + k : k, out);
  return out;
}
/* vecOf(card)：应用一张强化卡前后对比金币、血量与 BUFFS 扁平表，返回发生变化的增量向量（检查每张卡都有可观测收益） */ function vecOf(card){
  T.startLevel(0); T.setGold(1000); T.setHp(10);
  const g0 = T.getS().gold, h0 = T.getS().hp, b0 = flat(T.getS().BUFFS, '', {});
  card.apply();
  const g1 = T.getS().gold, h1 = T.getS().hp, b1 = flat(T.getS().BUFFS, '', {});
  const keys = {}; for (const k in b0) keys[k] = 1; for (const k in b1) keys[k] = 1;
  const v = {};
  for (const k in keys){ const d = (b1[k] || 0) - (b0[k] || 0); if (Math.abs(d) > 1e-9) v[k] = d; }
  if (g1 - g0) v.goldImmediate = g1 - g0;
  if (h1 - h0) v.hpImmediate = h1 - h0;
  return v;
}
const vectors = {}; for (const c of pool) vectors[c.id] = vecOf(c);
let emptyV = []; for (const c of pool) if (!Object.keys(vectors[c.id]).length) emptyV.push(c.id);
ok(emptyV.length === 0, '每张卡 apply 后都有可观测收益（无纯废卡）' + (emptyV.length ? '：' + emptyV.join(',') : ''));
let dominated = [];
for (let i = 0; i < pool.length; i++) for (let j = 0; j < pool.length; j++){
  if (i === j) continue;
  const a = pool[i], b = pool[j]; if (a.rar !== b.rar) continue;
  const va = vectors[a.id], vb = vectors[b.id]; let ge = true, strict = false, dims = {};
  for (const k in vb){ dims[k] = 1; if ((va[k] || 0) + 1e-9 < vb[k]) { ge = false; break; } if ((va[k] || 0) > vb[k] + 1e-9) strict = true; }
  if (!ge) continue;
  for (const k in va){ if (!(k in dims)) { if (va[k] > 1e-9){ strict = true; } } }
  if (strict) dominated.push(a.id + ' > ' + b.id);
}
ok(dominated.length === 0, '同稀有度无严格劣化重复卡（' + dominated.length + ' 对）' + (dominated.length ? '：' + dominated.slice(0, 5).join(' / ') : ''));
ok(/(style="font-size:12px;color:#FBF9FE">' \+ b\.desc)/.test(html) || html.indexOf('font-size:12px;color:#FBF9FE') >= 0, '强化卡说明使用亮白 #FBF9FE');
const zeroCard = pool.find(b => b.id === 'zero');
ok(zeroCard && zeroCard.desc.indexOf('持续时间 +30%') >= 0 && zeroCard.desc.indexOf('减速效果') < 0, '绝对零度描述与实现统一（不再声称 ×1.5）');

// 禁一张：只替换被禁的那张
T.startLevel(0); T.setGold(99999); T.addTower(13, 2, 'fire');
T.showBuffChoices();
const row = T.el('buffList').children[T.el('buffList').children.length - 1];
row.children[1].fire('click');                      // 进入禁卡模式
const before = T.getState().curPicks.map(c => c.id);
const victim = T.getState().curPicks[0];
T.el('buffList').children[0].fire('click');         // 禁掉第一张
const st2 = T.getState();
const after = st2.curPicks.map(c => c.id);
ok(st2.bannedIds[victim.id] === 1 && st2.banLeft === 1, '禁卡生效：目标拉黑并扣 1 次');
const kept = before.filter(id => id !== victim.id).sort().join(','), keptAfter = after.filter(id => id !== 'x').sort().join(',');
ok(after.length === 3 && keptAfter.indexOf(kept.split(',')[0]) >= 0 && keptAfter.indexOf(kept.split(',')[1]) >= 0 && after.indexOf(victim.id) < 0,
   '禁一张只替换被禁那张，另外两张保持不变（' + before.join(',') + ' → ' + after.join(',') + '）');

// 时区：UTC 进程里 todaySeed 仍按 UTC+8
const expD = new Date(Date.now() + 8 * 3600 * 1000);
const expSeed = expD.getUTCFullYear() * 10000 + (expD.getUTCMonth() + 1) * 100 + expD.getUTCDate();
ok(T.todaySeed() === expSeed, 'todaySeed 固定 Asia/Shanghai（UTC 进程下仍为 #' + T.todaySeed() + '）');

// 套装进度 / 共鸣流 / 机枪套装
T.startLevel(0); T.setGold(99999);
const fireCards = pool.filter(c => c.elKey === 'fire');
T.grantCard(fireCards[0]); T.updateBuffHead();
ok(/#?1\/3/.test(T.el('buffSub')._html), '选卡面板显示套装进度 1/3');
T.grantCard(fireCards[1]); T.updateBuffHead();
ok(/2\/3/.test(T.el('buffSub')._html), '选卡面板显示套装进度 2/3');
T.grantCard(fireCards[2]); T.updateBuffHead();
ok(/3\/3/.test(T.el('buffSub')._html) && T.setOn('fire'), '集齐 3 张激活并显示 3/3');
T.startLevel(0); T.setGold(99999);
const physCards = pool.filter(c => c.elKey === 'phys');
T.addTower(13, 2, 'phys'); T.addTower(13, 3, 'ice'); T.addTower(12, 2, 'thunder');
for (let i = 0; i < 3; i++) T.grantCard(physCards[i]);
const ar = T.archetypeNow();
ok(/共鸣流/.test(ar.name), '破军物理阵识别为「共鸣流」而非「连锁流」（' + ar.name + '）');
ok(T.ELEM_SETS.gatling && T.ELEM_SETS.gatling.name.indexOf('弹链') >= 0, '机枪拥有独立套装（弹链）');
T.startLevel(0); T.setGold(99999);
for (let i = 0; i < 3; i++) T.grantCard(pool.filter(c => c.elKey === 'gatling')[i]);
ok(T.setOn('gatling') && T.getS().SET_COUNT.gatling === 3, '机枪 3 张专属卡可激活弹链套装');

console.log('=== P1-06 开局经济 / 首波 / 退款 / 共鸣软上限 ===');
T.startLevel(0);
ok(T.getS().gold === 154, '第 1 关初始金币 154');
const fireCost = T.towerCost('fire');
T.addTower(13, 2, 'fire');
const iceCost = T.towerCost('ice');
ok(fireCost + iceCost <= 154, '火+冰总价 ' + fireCost + '+' + iceCost + '=' + (fireCost + iceCost) + ' ≤ 154');
ok(T.addTower(13, 3, 'ice'), '可以买下火+冰两座起手塔');
ok(T.getS().gold === 154 - fireCost - iceCost, '实扣与动态价一致（余 ' + T.getS().gold + ' 金）');
const stBefore = T.getState();
const iceTower = T.towerAt(13, 3);
T.openTower(iceTower, 0, 0);
ok(/\+75/.test(T.el('sel')._html), '退款按钮显示实付 75（不是基础价 72）');
T.syncRefundBtn();
ok(/\+75/.test(T.el('refundBtn').textContent), '倒计时刷新后仍显示实付 75');
T.hideSel();
// 单火塔首波 0 漏血
T.startLevel(0); T.addTower(13, 2, 'fire');
let f = 0;
while (f < 20000 && !overlay('buffOv') && !overlay('overOv')) { tick(); f++; }
ok(T.getS().hp === 20, '只建一座火焰塔，第 1 波结束不掉血（HP ' + T.getS().hp + '/20）');
// 0 塔仍会输
T.startLevel(0);
let picks = 0, guard = 0;
while (guard < 200000 && !overlay('overOv') && !overlay('clearOv')) {
  if (overlay('buffOv')){ T.simGrant('dmg'); picks++; }
  tick(); guard++;
}
ok(overlay('overOv') && T.getS().hp <= 0 && T.getS().wave <= 4, '完全不建塔仍会输（第 ' + T.getS().wave + ' 波，' + (guard * 0.0167).toFixed(0) + 's）');
// 共鸣软上限：中心火塔 + 四异元素邻居
T.startLevel(0); T.setGold(99999);
['fire','ice','thunder','phys','poison'].forEach(function(){});
T.addTower(5, 5, 'fire'); T.addTower(4, 5, 'ice'); T.addTower(6, 5, 'thunder'); T.addTower(5, 4, 'phys'); T.addTower(5, 6, 'poison');
T.getS().towers.forEach(function(t){ t.affix = null; t.spec = null; });
T.recalcResonance();
const center = T.towerAt(5, 5);
const rawM = T.resonanceOf(center).dmgMul;
const ratio = T.statAt(center, 1).dmg / T.ELEMS.fire.dmg;
ok(ratio <= 2.4001 && ratio > 2.0, '四异元素包围时共鸣伤害乘区被封顶（' + ratio.toFixed(3) + '×，raw=' + rawM + '）');
T.startLevel(0); T.setGold(99999); T.addTower(5, 5, 'fire'); T.addTower(6, 5, 'ice');
T.getS().towers.forEach(function(t){ t.affix = null; t.spec = null; });
T.recalcResonance();
const pairRatio = T.statAt(T.towerAt(5, 5), 1).dmg / T.ELEMS.fire.dmg;
ok(Math.abs(pairRatio - 1.7) < 0.001, '火+冰小簇仍保留 1.7× 共鸣（软上限不误伤）');
// 第 1 关第 6 波起击杀金币 ×0.88
T.startLevel(0); T.setWave(5);
let e = T.spawnEnemy('normal'); const enemies = T.getS().enemies; let e1 = enemies[enemies.length - 1];
let g0 = T.getS().gold; T.killEnemy(e1, enemies.length - 1); const g5 = T.getS().gold - g0;
T.getS().enemies.length = 0; T.setWave(6);
T.spawnEnemy('normal'); const e2 = T.getS().enemies[T.getS().enemies.length - 1];
g0 = T.getS().gold; T.killEnemy(e2, T.getS().enemies.length - 1); const g6 = T.getS().gold - g0;
ok(g5 === 11 && g6 === 10, '首关第 5 波击杀步兵 +' + g5 + '，第 6 波起 +' + g6 + '（P1-06 首关后期金币回收 0.88）');

console.log('=== 汇总 ===');
ok(errors.length === 0, '无未捕获异常' + (errors.length ? '：' + errors.slice(0, 3).join(' | ') : ''));
console.log(fail === 0 ? '✅ P1 修复专项全部通过' : '❌ P1 修复专项失败 ' + fail + ' 项');
if (fail) process.exit(1);
