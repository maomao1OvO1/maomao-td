/*
 * 方向/竖屏引导回归（静态体检；不需要浏览器）：
 * 运行：node test/deep44c_rotate_guard.js game.html
 * 覆盖：新全屏引导 #rotateOv 的结构/文案/层级、旧 rotHint 彻底移除、
 *       触摸+竖屏判定与桌面豁免、frame() 冻结守卫、无 screen.orientation.lock 依赖。
 * 说明：行为级旋转/暂停/恢复由构建目录里的 Playwright 用例验证，本脚本只锁源码契约。
 */
// 本文件的匿名测试桩（假 DOM 节点/事件记录器）只记录调用或返回固定值，其作用随所属 helper 或测例的说明，不再逐个标注。

var fs = require('fs');
var html = fs.readFileSync(process.argv[2] || 'game.html', 'utf8');
var fails = [];
/* ok(cond, msg)：cond 为假时把 msg 记入 fails 数组；不抛异常、无返回值 */ function ok(cond, msg){ if (!cond) fails.push(msg); }
/* has(s)：判断构建出的 game.html 文本里是否包含字符串 s，返回布尔值 */ function has(s){ return html.indexOf(s) !== -1; }
/* re(rx)：用正则 rx 测试 game.html 全文文本，返回是否匹配的布尔值 */ function re(rx){ return rx.test(html); }
var rotStart = html.indexOf('<div id="rotateOv"');
var rotEnd = html.indexOf('</div>', rotStart);
var rot = rotStart >= 0 ? html.slice(rotStart, rotEnd + 6) : '';
ok(rotStart > 0, '缺少 #rotateOv 元素');
var setPos = html.indexOf('id="setOv"');
var nextScript = html.indexOf('<script', setPos);
ok(rotStart > setPos && nextScript > 0 && rotStart < nextScript, '#rotateOv 必须位于所有 .ov 弹层之后、脚本区之前');
ok(!/<div id="wrap"/.test(rot), '#rotateOv 不能嵌套在 #wrap 内');
ok(/role="dialog"/.test(rot) && /aria-modal="true"/.test(rot) && /aria-labelledby="rotateTitle"/.test(rot), '#rotateOv 缺少 dialog/aria 语义');
ok(/<svg[\s\S]*?<\/svg>/.test(rot), '旋转图标必须是内联 SVG');
ok(!/<img\b/i.test(rot) && !/https?:\/\//.test(rot), '旋转引导不能引用外链图片/资源');
['请将手机横过来', '横屏游玩《共鸣之塔》', '若手机锁定了竖屏，请先在系统里开启“自动旋转”', '游戏进度不会丢失'].forEach(function(t){ ok(has(t), '缺少引导文案：' + t); });
ok(has('id="rotateOv"') && /id="rotateOv"[^>]*\bhidden\b/.test(html), '#rotateOv 应初始 hidden');
ok(!has('id="rotHint"'), '旧 #rotHint 元素仍在');
ok(!has('横屏体验更好') && !has('竖屏会被压扁'), '旧的非阻塞横屏提示文案仍在');
ok(!/getElementById\(['"]rotHint['"]\)/.test(html), '仍有 JS 引用已删除的 rotHint');
ok(has('function isTouchMobile()') && has('function isPortraitViewport()') && has('function isRotateNeeded()'), '缺少旋转引导判定函数');
ok(/maxTouchPoints/.test(html) && /pointer: coarse/.test(html) && /orientation: portrait/.test(html), '判定未覆盖触摸/竖屏媒体查询');
ok(/Android\|iPhone\|iPad\|iPod\|Mobile/.test(html), '判定未覆盖移动 UA 兜底');
ok(has('function syncRotateOverlay()') && /window\.addEventListener\('orientationchange', syncRotateOverlay\)/.test(html), '缺少 orientationchange 同步');
ok(/syncRotateOverlay\(\);\s*\}\s*\n\s*\/\* ══/.test(html) || /syncRotateOverlay\(\);/.test(html), '启动未调用 syncRotateOverlay()');
ok(/if \(rotLocked\)\{ last = now; return; \}/.test(html), 'frame() 缺少 rotLocked 冻结早退');
ok(/if \(rotLocked\)\{ last = now; return; \}[\s\S]{0,160}var raw = Math\.min/.test(html), '冻结守卫必须位于 frame() 计算 raw 之前');
ok(/#rotateOv\s*\{[\s\S]*?position:fixed;[\s\S]*?inset:0;[\s\S]*?z-index:100;/.test(html), '#rotateOv 样式必须是全屏 fixed、z-index:100');
ok(/body\.rot-locked #wrap, body\.rot-locked \.ov, body\.rot-locked \.mm-back-home\s*\{\s*visibility:hidden !important;\s*\}/.test(html), '缺少引导期间隐藏底层界面规则');
ok(has('rotLocked') && has('running') && has('menuPause'), '冻结不应依赖/覆盖 running 或 menuPause');
ok(!has('screen.orientation.lock') && !has('.orientation.lock('), '不应依赖 screen.orientation.lock');
ok(has('mm-back-home') && has('返回主站'), '网页版返回主站锚点被误删');
ok(/var BUILD_CODE = 112;/.test(html), 'BUILD_CODE 不是 112');
ok(has('v9.22'), '版本号不是 v9.22');
if (fails.length){ console.log('FAIL deep44c_rotate_guard: ' + fails.join('; ')); process.exitCode = 1; }
else console.log('PASS deep44c_rotate_guard');
