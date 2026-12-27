/* ══════════════════════════════════════════════════════════════════════════
 * 03-art.js —— 新美术素材加载 / 缓存 / 回退（配合 03-art-data.js）
 *
 * 用途：把 TD_ART 里的 data:image/png;base64 素材按需创建成 <img> 元素，
 *       加载后缓存并回调重绘；图片尚未加载 / 测试假 DOM / 环境不支持时，调用方
 *       自动走旧的程序绘制代码，因此所有旧玩法与旧测试仍可运行。
 * 主要接口（window.TDArt）：ready / el / draw / drawAt / drawIcon / preload / tinted /
 *                           elemArtKey / beamKey / ringVariant / statusRing / particleRow。
 * 约束：不写存储、不改数值；不出现会在测试里被静态拒绝的构造方式（见 tests 的图片资源限制）。
 * 加载：03-art-data.js 必须先于本文件；之后 04~22 可随时调用。
 * ══════════════════════════════════════════════════════════════════════════ */
var TDArt = (function(){
  'use strict';
  var DATA = (typeof TD_ART !== 'undefined') ? TD_ART : (window.TD_ART || { icons: {}, img: {} });
  var CACHE = {}, TINT = {};
  var REDRAW_SCHEDULED = false;
  var ELEM_ART = { fire:'fire', ice:'ice', thunder:'bolt', poison:'poison', phys:'phys', support:'aura', sniper:'snipe', mortar:'bomb', gatling:'mg' };

  function resolveSrc(key){
    if (!key) return null;
    if (key.indexOf('icon.') === 0){
      var d = DATA.icons && DATA.icons[key.slice(5)];
      return d ? d['64'] : null;
    }
    return (DATA.img && DATA.img[key]) || null;
  }
  function loaded(e){
    if (!e) return false;
    if (e.ready) return true;
    var im = e.el;
    if (im && im.complete && im.naturalWidth > 0){ e.ready = true; return true; }
    return false;
  }
  function invalidate(){
    /* 新美术到齐后让敌人贴图缓存重生成；旧测试环境没有 Image，不会走这里。 */
    if (typeof enemyTex !== 'undefined') enemyTex = {};
    if (REDRAW_SCHEDULED) return;
    REDRAW_SCHEDULED = true;
    var run = function(){
      REDRAW_SCHEDULED = false;
      if (typeof draw === 'function'){
        try { draw(); } catch (e) {}
      }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    else if (typeof setTimeout === 'function') setTimeout(run, 0);
  }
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
    im.onload = function(){ e.ready = true; invalidate(); };
    im.onerror = function(){ e.ready = false; };
    im.src = src;
    return e;
  }
  function ready(key){ return loaded(CACHE[key] || ensure(key)); }
  function el(key){ var e = CACHE[key] || ensure(key); return loaded(e) ? e.el : null; }

  function preload(){
    /* 测试环境没有 Image 构造器时跳过预加载，避免假 DOM 创建几百个节点；真实浏览器才解码。 */
    if (typeof Image === 'undefined' || typeof document === 'undefined' || !document.createElement) return;
    var i, keys = Object.keys(DATA.img || {});
    for (i = 0; i < keys.length; i++) ensure(keys[i]);
    var ik = Object.keys(DATA.icons || {});
    for (i = 0; i < ik.length; i++) ensure('icon.' + ik[i]);
  }

  function elemArtKey(elem){ return ELEM_ART[elem] || elem; }
  function statusRing(name){ return 'statusring.' + name; }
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
  function ringVariant(color){
    var p = particleRow(color);
    return p === 0 ? 'amber' : p === 1 ? 'frost' : p === 3 ? 'poison' : p === 5 ? 'arcane' : (p === 7 || p === 4 ? 'danger' : 'amber');
  }
  function beamKey(color){
    if (!color) return 'beam.phys';
    var s = String(color).toLowerCase();
    if (s.indexOf('140,255,180') >= 0 || s.indexOf('140, 255, 180') >= 0 || s.indexOf('8cffb4') >= 0) return 'beam.heal';
    var map = {
      '#ff5a2a':'beam.fire', '#7fe4ff':'beam.ice', '#ffd21a':'beam.bolt', '#4fe060':'beam.poison',
      '#cfd8e8':'beam.phys', '#b98cff':'beam.aura', '#9fe8ff':'beam.snipe', '#ffb04a':'beam.bomb',
      '#d8cff0':'beam.mg'
    };
    return map[s] || 'beam.' + (function(){ var p = particleRow(color); return ['fire','ice','bolt','poison','phys','aura','heal','mg'][p] || 'phys'; })();
  }
  /* 范围环/候选格素材只有火/冰/辅助三色；其他塔的预览圈用同一份线稿派生单色版，
     只是运行时派生特效（不是多色图标染色），缓存在内存。 */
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
  function drawAt(ctx, key, x, y, w, h, rot){
    var im = el(key); if (!im) return false;
    ctx.save();
    if (rot) { ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w/2, -h/2, w, h); }
    else ctx.drawImage(im, x - w/2, y - h/2, w, h);
    ctx.restore();
    return true;
  }
  function draw(ctx, key, x, y, w, h){ var im = el(key); if (!im) return false; ctx.drawImage(im, x, y, w, h); return true; }
  function drawIcon(ctx, name, x, y, size){ var im = el('icon.' + name); if (!im) return false; ctx.drawImage(im, x - size/2, y - size/2, size, size); return true; }

  preload();
  return { ready: ready, el: el, draw: draw, drawAt: drawAt, drawIcon: drawIcon, preload: preload, tinted: tinted,
    elemArtKey: elemArtKey, beamKey: beamKey, ringVariant: ringVariant, statusRing: statusRing,
    particleRow: particleRow, data: DATA };
})();
window.TDArt = TDArt;
