/* 02-map-grid.js —— 战场网格：16 列×10 行的布局、单格边长和坐标换算。
 * 加载：第 2 个模块；layout() 由 01-core.js 的 resize() 调用，cx()/cy() 供绘制、出怪、命中判定和面板使用。
 * 依赖：01-core.js 的 W、H（resize() 写入后才可调用 layout()）；不直接访问 DOM。
 * 流程：声明 COLS/ROWS → layout() 按画布宽高计算 CELL/OX/OY → cx(c)/cy(r) 把行列号换成格心逻辑像素坐标。
 * 注意：网格是 16:10 横屏比例，寻路、射程和特效都依赖这些常量和布局结果；改动时要同步 docs/manual.md 并重新构建。
 */

/* ================= 地图：网格 + S 形路径 ================= */
// COLS/ROWS 是网格列数/行数（列 0~15、行 0~9）；CELL 是单格边长（逻辑像素）；
// OX/OY 是整体居中时左侧/上侧的留白（逻辑像素）。CELL/OX/OY 初始为 0，必须先经 resize→layout 才可用于绘制。
var COLS = 16, ROWS = 10, CELL = 0, OX = 0, OY = 0;   // 横屏比例（原来 9x14 是竖屏比例，横屏玩只剩中间一条窄带）
/* 网格布局：按 16x10 的 COLS/ROWS 算出单格边长 CELL 与战场居中偏移 OX/OY（resize 后调用，cx/cy 依赖它）*/
// 无参数、无返回值；副作用是改写全局 CELL/OX/OY。Math.min 取宽高约束中较小的一边，
// 保证整张 16×10 网格完整落在画布内且不变形；余下空间平分到两侧成为 OX/OY。
var boardTopMode = false;   /* P1-02：竖屏打开建塔/升级抽屉时，把 16×10 战场顶到画布上方，给底部抽屉让位 */
function layout(){
  CELL = Math.min(W / COLS, H / ROWS);
  OX = (W - CELL * COLS) / 2;
  OY = (H - CELL * ROWS) / 2;
  /* 竖屏 + 抽屉打开：OY 归到顶部 8px，战场完整露出；横屏/桌面保持原来的上下居中。 */
  if (boardTopMode && H > W) OY = 8;
}
/* 切换“竖屏抽屉打开时战场顶置”模式：立即重算布局并重绘一帧。 */
// @param {boolean} on 是否顶置；横屏时自动忽略；无返回值。副作用：改 boardTopMode/layout，并尝试 draw()。
function setBoardTopMode(on){
  on = !!on;
  if (W > H) on = false;
  if (boardTopMode === on) return;
  boardTopMode = on;
  layout();
  if (typeof draw === 'function'){ try { draw(); } catch (e) {} }
}
/* 网格列号 c → 屏幕像素 X（格子中心）：所有绘制与命中判定都用它换算坐标 */
// @param {number} c 列号，0 起（通常为整数）；@returns {number} 该列中心的逻辑像素 X。
// 无副作用；与 cy(r) 配对使用，结果依赖 layout() 计算出的 OX/CELL。
function cx(c){ return OX + c * CELL + CELL/2; }
/* 网格行号 r → 屏幕像素 Y（格子中心）：cx 的行方向对应物 */
// @param {number} r 行号，0 起；@returns {number} 该行中心的逻辑像素 Y；无副作用。
function cy(r){ return OY + r * CELL + CELL/2; }

