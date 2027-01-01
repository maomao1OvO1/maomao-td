/* 03-art.js —— 新美术素材的加载、缓存与回退（数据在 03-art-data.js）。
 * 加载：排在 03-art-data.js 之后，04~22 模块运行时调用。
 * 用途：把 TD_ART 里的 data:image/png;base64 素材按需创建为 <img>，加载后缓存并触发重绘；
 *   图片未就绪、测试假 DOM 或不支持时返回 null，绘制代码回退到程序绘制。
 * 接口（window.TDArt）：ready / el / draw / drawAt / drawIcon / preload / tinted /
 *   elemArtKey / beamKey / ringVariant / statusRing / particleRow。
 * 约束：不写存储、不改数值；不引入外部图片请求；新增素材时同步 03-art-data.js 与 12-draw.js。
 */
var TDArt = (function(){ // 美术模块：按 key 惰性创建 <img> 并缓存加载状态，图片未就绪时各接口返回 null 让绘制回退程序绘制
  'use strict';
  var DATA = (typeof TD_ART !== 'undefined') ? TD_ART : (window.TD_ART || { icons: {}, img: {} });
  var CACHE = {}, TINT = {};
  var REDRAW_SCHEDULED = false;
  var ELEM_ART = { fire:'fire', ice:'ice', thunder:'bolt', poison:'poison', phys:'phys', support:'aura', sniper:'snipe', mortar:'bomb', gatling:'mg' };

  // 按素材 key 取 data URL：icon.xxx 取 icons[xxx]["64"]（默认 64 档），否则取 img[key]；找不到返回 null。纯查询。
  function resolveSrc(key){
    if (!key) return null;
    if (key.indexOf('icon.') === 0){
      var d = DATA.icons && DATA.icons[key.slice(5)];
      return d ? d['64'] : null;
    }
    return (DATA.img && DATA.img[key]) || null;
  }
  // 判断缓存项的图片是否已可用：e.ready 为真，或 <img> 已 complete 且 naturalWidth>0（此时写 e.ready）；返回 boolean。
  function loaded(e){
    if (!e) return false;
    if (e.ready) return true;
    var im = e.el;
    if (im && im.complete && im.naturalWidth > 0){ e.ready = true; return true; }
    return false;
  }
  // 素材加载完成后作废旧敌人贴图缓存（enemyTex 置空），并合并调度一次 draw() 重绘；不直接改游戏状态。
  function invalidate(){
    /* 新美术到齐后让敌人贴图缓存重生成；旧测试环境没有 Image，不会走这里。 */
    if (typeof enemyTex !== 'undefined') enemyTex = {};
    if (REDRAW_SCHEDULED) return;
    REDRAW_SCHEDULED = true;
    var run = function(){ // 延迟重绘回调：清掉调度标记，draw 可用时补画一帧；异常被吞掉，不影响加载流程
      REDRAW_SCHEDULED = false;
      if (typeof draw === 'function'){
        try { draw(); } catch (e) {}
      }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    else if (typeof setTimeout === 'function') setTimeout(run, 0);
  }
  // 取得或创建 key 对应的图片缓存项 {el, ready}；无 Image 构造器、无 document 或无素材时返回 null（走程序绘制回退）；副作用是创建 <img> 并挂 onload/onerror。
  function ensure(key){
    if (!key) return null;
    if (CACHE[key]) return CACHE[key];
    /* 无 Image 构造器的环境（Node 测试/极简浏览器）直接走旧程序绘制回退。 */
    if (typeof Image === 'undefined') return null;
    var src = resolveSrc(key);
    if (!src || typeof document === 'undefined' || !document.createElement) return null;
    var im = document.createElement('img');
    var e = { el: im, ready: false };
    CACHE[key] = e;
    im.onload = function(){ e.ready = true; invalidate(); }; // 加载成功回调：标记就绪，作废旧敌人贴图缓存并合并一次重绘
    im.onerror = function(){ e.ready = false; }; // 加载失败回调：保持未就绪，调用方继续走程序绘制回退
    im.src = src;
    return e;
  }
  // 某素材当前能否绘制：确保缓存已创建后调用 loaded() 判断；返回 boolean（首次调用可能创建图片并开始加载）。
  function ready(key){ return loaded(CACHE[key] || ensure(key)); }
  // 取已加载完成的 <img> 元素；未加载完成或环境不支持时返回 null，调用方先判空再 drawImage。
  function el(key){ var e = CACHE[key] || ensure(key); return loaded(e) ? e.el : null; }

  // 预加载 TD_ART.img 的全部键与 icons 的全部图标（icon.<name>）；无 Image 或 document 时直接返回；无返回值。
  function preload(){
    /* 测试环境没有 Image 构造器时跳过预加载，避免假 DOM 创建几百个节点；真实浏览器才解码。 */
    if (typeof Image === 'undefined' || typeof document === 'undefined' || !document.createElement) return;
    var i, keys = Object.keys(DATA.img || {});
    for (i = 0; i < keys.length; i++) ensure(keys[i]);
    var ik = Object.keys(DATA.icons || {});
    for (i = 0; i < ik.length; i++) ensure('icon.' + ik[i]);
  }

  // 把塔的元素键（如 thunder）映射为美术键（如 bolt）；未登记的键原样返回。纯查表。
  function elemArtKey(elem){ return ELEM_ART[elem] || elem; }
  // 拼出状态环素材键 statusring.<name>；纯字符串拼接。
  function statusRing(name){ return 'statusring.' + name; }
  // 按 RGB 距离把颜色归入 8 行配色类别（火/冰/雷/毒/物理/奥术/治疗/危险红），返回行号 0~7；非法颜色归到 7。
  function particleRow(color){
    /* 8 行（火/冰/雷/毒/物理/奥术/治疗/危险）；按颜色距离归类，找不到时归到危险红。 */
    var palette = [
      ['#ff5a2a', '#ff7a45', '#ff9f45', '#ffb04a', '#ff6a3a', '#ff8a3a'],
      ['#bfeaff', '#7fe4ff', '#9fe8ff', '#8ff0ff', '#5ad2f0'],
      ['#ffd21a', '#ffd24a', '#ffe27a', '#ffd76a', '#ffc93c'],
      ['#4fe060', '#7cf5a0', '#7cffb0', '#2fd66b', '#a35cff', '#c98cff', '#c9a6ff'],
      ['#cfd8e8', '#cfd8e8', '#e8eefc', '#c8b8a0', '#9aa7b8', '#8a7cb0'],
      ['#b98cff', '#b48cff', '#c78cff', '#d0a8ff', '#bb9cff'],
      ['#8cffb4', '#8fe0a0', '#4fe060', '#7cf5c0'],
      ['#ff5a6a', '#ff4d6d', '#ff3b3b', '#ff6b5a', '#ff6a4a', '#ff5c8a', '#ff6b9d']
    ];
    // 解析 7 字符 #rrggbb 为 [r,g,b]；非法输入返回 null。纯计算。
    function rgb(hex){
      if (!hex || hex[0] !== '#' || hex.length < 7) return null;
      return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)];
    }
    var c = rgb(color), best = 7, bestD = 1e9;
    if (c){
      for (var r = 0; r < palette.length; r++){
        for (var j = 0; j < palette[r].length; j++){
          var p = rgb(palette[r][j]);
          var d = (p[0]-c[0])*(p[0]-c[0]) + (p[1]-c[1])*(p[1]-c[1]) + (p[2]-c[2])*(p[2]-c[2]);
          if (d < bestD){ bestD = d; best = r; }
        }
      }
    }
    return best;
  }
  // 把 particleRow 的行号映射为范围环/状态环变体名（amber/frost/poison/arcane/danger）；其余行号用 amber。
  function ringVariant(color){
    var p = particleRow(color);
    return p === 0 ? 'amber' : p === 1 ? 'frost' : p === 3 ? 'poison' : p === 5 ? 'arcane' : (p === 7 || p === 4 ? 'danger' : 'amber');
  }
  // 按颜色字符串选光束素材键：治疗色返回 beam.heal，常见塔色查表，其余按 particleRow 归类回退 beam.phys；无副作用。
  function beamKey(color){
    if (!color) return 'beam.phys';
    var s = String(color).toLowerCase();
    if (s.indexOf('140,255,180') >= 0 || s.indexOf('140, 255, 180') >= 0 || s.indexOf('8cffb4') >= 0) return 'beam.heal';
    var map = {
      '#ff5a2a':'beam.fire', '#7fe4ff':'beam.ice', '#ffd21a':'beam.bolt', '#4fe060':'beam.poison',
      '#cfd8e8':'beam.phys', '#b98cff':'beam.aura', '#9fe8ff':'beam.snipe', '#ffb04a':'beam.bomb',
      '#d8cff0':'beam.mg'
    };
    return map[s] || 'beam.' + (function(){ var p = particleRow(color); return ['fire','ice','bolt','poison','phys','aura','heal','mg'][p] || 'phys'; })(); // 查表未命中时按颜色归类行号取光束后缀，越界回退 phys
  }
  /* 范围环/候选格素材只有火/冰/辅助三色；其他塔的预览圈用同一份线稿派生单色版，只是运行时派生特效（不是多色图标染色），缓存在内存。 */
  function tinted(key, color){
    var ck = key + '|' + color;
    if (TINT[ck]) return TINT[ck];
    var im = el(key);
    if (!im || typeof document === 'undefined' || !document.createElement) return null;
    var cv = document.createElement('canvas');
    cv.width = im.naturalWidth || im.width || 128; cv.height = im.naturalHeight || im.height || 128;
    var g = cv.getContext('2d');
    if (!g) return null;
    g.drawImage(im, 0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over';
    TINT[ck] = cv; return cv;
  }
  // 以 (x,y) 为中心绘制素材，rot 非零时绕中心旋转；素材未就绪返回 false（不绘制），成功返回 true；save/restore 不改调用方上下文。
  function drawAt(ctx, key, x, y, w, h, rot){
    var im = el(key); if (!im) return false;
    ctx.save();
    if (rot) { ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w/2, -h/2, w, h); }
    else ctx.drawImage(im, x - w/2, y - h/2, w, h);
    ctx.restore();
    return true;
  }
  // 以 (x,y) 为左上角绘制素材；素材未就绪返回 false，成功返回 true；不改调用方的全局绘制状态。
  function draw(ctx, key, x, y, w, h){ var im = el(key); if (!im) return false; ctx.drawImage(im, x, y, w, h); return true; }
  // 以 (x,y) 为中心绘制 icon.<name> 图标；素材未就绪返回 false，成功返回 true。
  function drawIcon(ctx, name, x, y, size){ var im = el('icon.' + name); if (!im) return false; ctx.drawImage(im, x - size/2, y - size/2, size, size); return true; }

  preload();
  return { ready: ready, el: el, draw: draw, drawAt: drawAt, drawIcon: drawIcon, preload: preload, tinted: tinted,
    elemArtKey: elemArtKey, beamKey: beamKey, ringVariant: ringVariant, statusRing: statusRing,
    particleRow: particleRow, data: DATA };
})();
window.TDArt = TDArt;
