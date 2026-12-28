/* ══════════════════════════════════════════════════════════════════════════
 * 01-core.js —— 核心启动：严格模式 / 全局错误兜底 / 画布与尺寸（resize、DPR）
 *
 * 来源：game.html 第 1166-1195 行（由 _split_game.sh 拆出，代码正文逐字符未改）
 * 作用域：与外层 IIFE 内其他 JS 文件共享同一作用域，按序号顺序加载
 * 名词解释：DOM 是浏览器里可由脚本增删改的页面元素树；IIFE 是“定义后立即执行一次的函数表达式”，
 *          构建器用它把全部脚本包进同一层函数作用域；DPR 是每个逻辑像素占用的物理像素数量；
 *          Canvas（画布）是 HTML 中的位图画板，ctx 是向它发绘图指令的 2D 上下文。
 *
 * 【用途】游戏的第 1 个脚本：开启严格模式、安装全局错误兜底浮层、取得主画布
 *         `#cv` 的 2D 上下文，并定义逻辑画布尺寸 W/H 与设备像素比 DPR。
 * 【加载顺序 / 被谁调用】由 src/index.html 按 01→22 的顺序加载，也是 build.js 的
 *        JS 数组第一项；与外层 IIFE 内的后续脚本共享 var/function。resize() 由
 *        20-book.js 的启动初始化与 window resize 监听、19-endless.js 等尺寸变化处调用。
 * 【依赖】浏览器全局 window/document；DOM 元素 `#cv`（主画布）、`#canvasWrap`
 *        （量可用宽高的容器）、`#rotateOv`（手机竖屏全屏旋转引导层）；函数 layout()（02-map-grid.js
 *        定义，resize 调用时已加载）。#__err 由错误回调按需创建，不是页面原有元素。
 * 【全局产出】window.onerror 处理器、cv、ctx、W、H、DPR、resize()。
 * 【主要流程】① 执行 'use strict'；② 注册 window.onerror；③ 取 #cv 与 2D 上下文；
 *        ④ 初始化尺寸变量；⑤ resize() 读取容器宽高，按 DPR 设置画布后备像素并
 *        setTransform 让后续绘制继续使用逻辑坐标，然后调用 layout() 排版，最后
 *        调用 syncRotateOverlay() 同步手机竖屏全屏引导（v9.22 起替代旧的 #rotHint
 *        非阻塞提示条）；该函数还会在启动、旋转、resize 和屏幕方向媒体查询变化时调用。
 * 【修改注意点】只改源码，不要直接编辑生成物 game.html；改数值/机制须同步
 *        docs/manual.md，改完重新构建 `node src/build.js` 并跑 `test/` 测试
 *        （测试读 `game.html`）。不要碰外部音频。DPR 封顶 2、尺寸取整与逻辑/物理
 *        像素换算是性能与清晰度的平衡；改画布尺寸逻辑后要刷新 game.html 验证实际窗口。
 *        竖屏引导只对触摸/手机设备生效，不能误伤桌面窄窗口；冻结由 16-loop.js 的
 *        frame() 开头检查 rotLocked 完成，不要在这里改 running/paused/menuPause。
 * ══════════════════════════════════════════════════════════════════════════ */

'use strict';
// window.onerror 回调（参数：msg 错误信息、src 出错脚本地址、line/col 行列号、err 错误对象）：
// 在页面顶部创建或复用固定定位的 #__err 红色浮层并写入错误正文与最多 3 行栈；
// 自身出错全部吞掉，返回 false 表示不吞浏览器默认报错。src 参数当前未使用。
window.onerror = function(msg, src, line, col, err){
  try {
    var d = document.getElementById('__err');
    if (!d){
      d = document.createElement('div'); d.id = '__err';
      d.style.cssText = 'position:fixed;left:6px;top:6px;right:6px;z-index:9999;background:rgba(170,20,20,.95);color:#FBF9FE;font:12px/1.5 monospace;padding:9px;border-radius:8px;white-space:pre-wrap;max-height:42%;overflow:auto;';
      document.body.appendChild(d);
    }
    d.textContent = 'JS 错误：' + msg + '\n行 ' + line + ':' + col + (err && err.stack ? '\n' + err.stack.split('\n').slice(0,3).join('\n') : '');
  } catch (e) {}
  return false;
};
/* 主战场画布与 2D 上下文：整个战场（格子/塔/怪/特效）都画在这一张 canvas 上 */
var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
/* 画布逻辑尺寸与设备像素比：W/H 由 resize() 按窗口实测写入，DPR 用来把逻辑像素换算成物理像素 */
var W = 0, H = 0, DPR = 1;
/* v9.22：手机竖屏引导激活时为 true；frame() 据此冻结全部游戏/AI/特效计时，不改变暂停/菜单状态 */
var rotLocked = false;
/* 画布尺寸初始化：按窗口实际大小与设备像素比重设 canvas 分辨率，并缓存 W/H（窗口尺寸变化 / 旋转屏幕时调用）*/
// 无参数、无返回值；副作用：改写 DPR/W/H、#cv 的 width/height/style、ctx 的缩放矩阵，
// 调用 layout() 重算格子尺寸，并同步手机竖屏旋转引导状态。DPR 上限 2 是为了限制高像素密度
// 屏幕上的后备像素数量，避免绘制开销过高；Math.floor 防止物理像素出现小数。
function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  var wrap = document.getElementById('canvasWrap');
  W = wrap.clientWidth; H = wrap.clientHeight;
  cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  layout();
  /* v9.22：手机竖屏全屏引导（不再使用旧的 #rotHint 非阻塞提示条） */
  syncRotateOverlay();
}

/* ══════════════════════════════════════════════════════════════════════════
 * v9.22 手机竖屏引导：只对触摸/手机设备且视口为竖屏时显示 #rotateOv 全屏遮罩。
 * - 判定：isTouchMobile() 看 maxTouchPoints / ontouchstart / coarse pointer / 移动 UA；
 *   仅桌面窄窗口（无触摸、桌面 UA）永远不会触发；
 * - 冻结：rotLocked=true 时 frame() 开头直接 return（战斗/AI/特效/悔棋/技能/BGM 计时全停），
 *   不修改 running/paused/menuPause，也不写存档；转横屏后 rotLocked=false 自动接着跑；
 * - 遮罩期间 body.rot-locked 隐藏 #wrap、所有 .ov 与站点返回主站锚点 .mm-back-home，并把它们设 inert；
 *   无「继续竖屏」入口；仅提示用户开启系统自动旋转；
 * - 同步调用点：启动末尾、resize()、orientationchange、matchMedia('(orientation: portrait)')。
 * ══════════════════════════════════════════════════════════════════════════ */
var _rotPrevFocus = null;
var _rotInited = false;
function isTouchMobile(){
  try {
    if (typeof navigator !== 'undefined'){
      if (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) return true;
      if (window.matchMedia){
        if (window.matchMedia('(pointer: coarse)').matches) return true;
        if (window.matchMedia('(any-pointer: coarse)').matches) return true;
      }
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(String(navigator.userAgent || ''))) return true;
    }
    if (typeof window !== 'undefined' && 'ontouchstart' in window) return true;
  } catch (e) {}
  return false;
}
function isPortraitViewport(){
  try {
    if (window.matchMedia && window.matchMedia('(orientation: portrait)').matches) return true;
    return (window.innerHeight || 0) > (window.innerWidth || 0);
  } catch (e) { return false; }
}
function isRotateNeeded(){ return isTouchMobile() && isPortraitViewport(); }
function _rotSetBackgroundInert(on){
  var layers = [];
  try {
    var w = document.getElementById('wrap');
    if (w) layers.push(w);
    if (typeof document.querySelectorAll === 'function'){
      var ovs = document.querySelectorAll('.ov, .mm-back-home');
      for (var i = 0; i < ovs.length; i++) layers.push(ovs[i]);
    }
  } catch (e) {}
  for (var j = 0; j < layers.length; j++){
    try {
      var el = layers[j];
      if ('inert' in el) el.inert = !!on;
    } catch (e) {}
  }
}
/* 根据当前设备/方向同步 #rotateOv 与 body.rot-locked；幂等，可在任意 resize/旋转时调用。 */
function syncRotateOverlay(){
  var need = false;
  try { need = isRotateNeeded(); } catch (e) { need = false; }
  var ov = document.getElementById('rotateOv');
  if (ov) ov.hidden = !need;
  try {
    var b = document.body;
    if (b && b.classList){
      if (need) b.classList.add('rot-locked'); else b.classList.remove('rot-locked');
    }
  } catch (e) {}
  if (need !== rotLocked || !_rotInited){
    rotLocked = need;
    _rotInited = true;
    _rotSetBackgroundInert(need);
    if (need){
      try {
        var ae = document.activeElement;
        if (ae && ae !== document.body && ae !== ov && typeof ae.blur === 'function'){
          if (ae.id !== 'rotateOv') _rotPrevFocus = ae;
          ae.blur();
        }
      } catch (e) {}
      try { if (ov && typeof ov.focus === 'function') ov.focus({ preventScroll: true }); } catch (e) {}
    } else {
      try {
        if (_rotPrevFocus && typeof _rotPrevFocus.focus === 'function' &&
            document.documentElement && typeof document.documentElement.contains === 'function' &&
            document.documentElement.contains(_rotPrevFocus)) _rotPrevFocus.focus();
      } catch (e) {}
      _rotPrevFocus = null;
    }
  }
}
try { window.addEventListener('orientationchange', syncRotateOverlay); } catch (e) {}
try {
  var _rotMq = (window.matchMedia ? window.matchMedia('(orientation: portrait)') : null);
  if (_rotMq){
    if (_rotMq.addEventListener) _rotMq.addEventListener('change', syncRotateOverlay);
    else if (_rotMq.addListener) _rotMq.addListener(syncRotateOverlay);
  }
} catch (e) {}
syncRotateOverlay();
