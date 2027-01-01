/* 01-core.js —— 核心启动：严格模式、全局错误浮层、主画布与尺寸。
 * 加载：src/index.html 与 build.js 的 JS 顺序第 1 个，和后续模块共享外层函数作用域。
 * 依赖：页面 #cv（主画布）、#canvasWrap（量宽高的容器）、#rotateOv（竖屏引导层），以及 02-map-grid.js 的 layout()。
 * 产出：window.onerror 浮层、cv/ctx、W/H/DPR、rotLocked、resize() 和竖屏引导相关函数。
 * 流程：resize() 按容器宽高与 DPR 重设画布后备像素，setTransform 后调用 layout()，再同步手机竖屏引导。
 * 注意：DPR 上限 2 是绘制开销与清晰度的折中；竖屏引导只对触摸/手机设备生效，桌面窄窗口不触发。
 * 暂停/冻结在 16-loop.js 的 frame() 开头处理，这里只维护 rotLocked 与遮罩的显示和焦点。
 */

'use strict';
// window.onerror 回调（参数：msg 错误信息、src 出错脚本地址、line/col 行列号、err 错误对象）：
// 在页面顶部创建或复用固定定位的 #__err 红色浮层并写入错误正文与最多 3 行栈；
// 自身出错全部吞掉，返回 false 表示不吞浏览器默认报错。src 参数当前未使用。
window.onerror = function(msg, src, line, col, err){ // 全局错误回调：创建或复用 #__err 浮层写入错误与栈，返回 false 不吞浏览器默认报错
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
/* 手机竖屏引导激活时为 true；frame() 据此冻结全部游戏/AI/特效计时，不改变暂停/菜单状态 */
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
  /* 手机竖屏全屏引导（不再使用旧的 #rotHint 非阻塞提示条） */
  syncRotateOverlay();
}

/* ══════════════════════════════════════════════════════════════════════════
 * 手机竖屏引导：只对触摸/手机设备且视口为竖屏时显示 #rotateOv 全屏遮罩。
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
// 判定当前环境是否为触摸/手机设备（maxTouchPoints、coarse pointer、移动 UA、ontouchstart）；只读浏览器能力，无副作用。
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
// 判定视口是否为竖屏：优先 matchMedia 的 orientation: portrait，回退比较 innerHeight 与 innerWidth；纯查询。
function isPortraitViewport(){
  try {
    if (window.matchMedia && window.matchMedia('(orientation: portrait)').matches) return true;
    return (window.innerHeight || 0) > (window.innerWidth || 0);
  } catch (e) { return false; }
}
// 需要显示竖屏引导的条件：同时是触摸/手机设备且视口为竖屏；纯查询、无副作用。
function isRotateNeeded(){ return isTouchMobile() && isPortraitViewport(); }
// 竖屏引导显示时把背景层（#wrap、.ov、.mm-back-home）设为 inert=true，隐藏时恢复；只处理支持 inert 的元素，无返回值。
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
