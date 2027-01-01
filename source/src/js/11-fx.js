/* 11-fx.js —— 纯视觉特效的数据池与投放接口。
 * 加载：第 11 个模块（09-fire.js 等战斗逻辑之后、12-draw.js 与 16-loop.js 之前）。
 * 内容：光束、上浮飘字、爆炸粒子、命中圈的投放函数（addBeam/addFloat/burst/addRing 等），以及横幅和受击红闪计时；
 *   只登记对象，不绘制也不删除；老化/移除在 16-loop.js，绘制在 12-draw.js，特效不参与伤害结算。
 * 调用：09-fire.js 的 hitEnemy() 调 addBeam()；08-boss.js 的医疗兵调 addHealBeam()；
 *   战斗、技能、经济和 UI 模块调 addFloat()/burst()/showBanner()/flashHurt()。
 * 依赖：不直接访问 DOM 或 canvas；维护全局数组 beams/floats/parts/rings 与 banner/bannerT/hurtT；
 *   调用方传入逻辑像素坐标与 CSS 颜色字符串。
 * 注意：生命周期字段名与 draw()/frame() 的读取端必须同步；事件密集时数组会增长，09-fire.js 的 addRing() 另有硬上限。
 */

/* ================= 特效池 ================= */
/* TOWERS_V6_PATCH：rings = 溅射/范围命中圈特效池（每发子弹只产生 1 个对象，不每帧新建）*/
// 特效池（均只存数据，绘制/老化在外部）：
// beams 光束 {x1,y1,x2,y2,color,life,max}；floats 飘字 {x,y,txt,color,life,max}；
// parts 粒子 {x,y,vx,vy,color,life,max,r}；rings 命中圈 {x,y,color,rad,life,max}（由 09-fire.js 的 addRing 添加）。
// banner 是当前横幅文案、bannerT 为剩余秒数；hurtT 是受击红屏剩余秒数。寿命单位均为秒。
var beams = [], floats = [], parts = [], rings = [], banner = '', bannerT = 0, hurtT = 0;
/* 添加一条短暂的光束特效（炮塔射击的视觉反馈）*/
// @param {number} x1/y1 起点像素；@param {number} x2/y2 终点像素；@param {string} color CSS 颜色；
// @returns {undefined}。副作用：往 beams 追加一条寿命 0.13 秒的光束（max 仅作淡出基准）；不判重、不设上限。
function addBeam(x1, y1, x2, y2, color){ beams.push({ x1:x1, y1:y1, x2:x2, y2:y2, color:color, life:0.13, max:0.13 }); }
/* 添加一条绿色治疗光束（奶妈怪给队友回血时用）*/
// @param {number} x1/y1/x2/y2 起终点像素；@returns {undefined}。往 beams 追加绿色、寿命 0.45 秒的
// 治疗光束（颜色固定 rgba(140,255,180,.95)）；纯视觉副作用，不直接改变血量。
function addHealBeam(x1, y1, x2, y2){ beams.push({ x1:x1, y1:y1, x2:x2, y2:y2, color:'rgba(140,255,180,.95)', life:0.45, max:0.45 }); }
/* 新链弹跳弧：只加视觉对象（chain 标记），伤害仍由 09-fire 的 hitEnemy 链弹循环逐跳结算。 */
function addChainBolt(x1, y1, x2, y2, color){ beams.push({ x1:x1, y1:y1, x2:x2, y2:y2, color:color, life:0.18, max:0.18, chain:true }); }
/* 添加一个上浮文字（伤害数字/金币/提示语）*/
// @param {number} x/y 起始像素；@param {*} txt 文本，内部 String() 转换后保存；@param {string} color CSS 颜色。
// @returns {undefined}。副作用：往 floats 追加一条寿命 0.9 秒的飘字；无参校验、无长度上限。
function addFloat(x, y, txt, color){ floats.push({ x:x, y:y, txt:String(txt), color:color, life:0.9, max:0.9 }); }
/* 在指定位置炸开 n 个粒子（命中、死亡、爆炸都用它做视觉反馈）*/
// @param {number} x/y 发散中心像素；@param {string} color CSS 颜色；@param {number} n 要生成的粒子数。
// @returns {undefined}。副作用：向 parts 追加 n 个随机方向的粒子（角度 0~2π、速度 40~170 像素/秒、
// 寿命 0.45~0.80 秒、半径 1.5~4.0 逻辑像素）；无上限，n 由调用处控制，纯装饰不影响伤害。
function burst(x, y, color, n){
  for (var i = 0; i < n; i++){
    var a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 130;
    parts.push({ x:x, y:y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, color:color, life:0.45+Math.random()*0.35, max:0.8, r:1.5+Math.random()*2.5, shape:i % 6 });
  }
}
/* 屏幕中央显示一条横幅提示（如 BOSS 来袭、套装激活），1.7 秒后自动消失 */
// @param {*} t 横幅内容（按原样保存，绘制端转字符串）；@returns {undefined}。
// 副作用：覆盖全局 banner 与 bannerT=1.7（新的横幅会顶掉旧横幅）；计时由 frame()/draw() 消费。
function showBanner(t){ banner = t; bannerT = 1.7; }
/* 触发受击红屏闪烁（漏怪扣血时调用）*/
// 无参数、无返回值；副作用：把全局 hurtT 设为 0.32 秒，让 frame 递减并在 draw 里产生短暂红屏提醒。
function flashHurt(){ hurtT = 0.32; }

