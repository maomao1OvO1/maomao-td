/* 17-flow.js —— 进度档案 prog 的读取、旧字段兼容与保存。
 * 加载：第 17 个模块；加载时读 localStorage 的 td_prog 并调用 04-towers.js 的 loadTalents() 恢复永久天赋。
 * 注意：文件名虽含 flow，真正的开局/结算函数在 20-book.js（startLevel/levelClear/gameOver 等），主循环在 16-loop.js。
 * 内容：定义 prog（unlocked/best/stars/tutorialDone/tutReward/tutBonus 等）与 saveProg()；
 *   缺失、损坏或缺少 unlocked 时使用默认档案，旧存档缺少 stars/best/tutorialDone 等字段时就地补默认值。
 * 依赖：window.localStorage、JSON、loadTalents()；其它模块读取 prog.* 并在通关、导入、教学奖励后调用 saveProg()。
 * 注意：td_prog 是玩家已有数据，新增字段必须有缺省兜底并在读写处吞掉隐私模式/配额异常；不要随意改键名或结构；
 *   存档分享/清档涉及 19-endless.js 与 15-settings.js，改格式要考虑旧版本兼容。
 */
/* ================= 开局 / 结束 ================= */
/* 玩家总进度档案（跨局保存）：unlocked = 已解锁到第几关（从 1 计数），best = 各关最高到达
 * 波次，stars = 各关历史最高星数；教学相关字段在下面按旧档兼容补上。默认无存档时只有
 * unlocked=1 和两个空表，因此新玩家不能直接选后续关卡。 */
var prog = { unlocked: 1, best: {}, stars: {} };
/* 启动时同步读进度：td_prog 是 JSON 文本；没有时用 '{}'。解析失败或结构不是带 unlocked 的
 * 有效档案时保留上方默认值，避免一次坏存档让整局无法启动。存储异常也在这里被静默吞掉。 */
try { var pj = JSON.parse(localStorage.getItem('td_prog') || '{}'); if (pj && pj.unlocked) prog = pj; } catch (e) {}
loadTalents();   /* 读取永久天赋 */
/* 旧存档兼容：td_prog 里可能没有 stars / best 字段，读档后兜底初始化 */
if (!prog.stars) prog.stars = {};
if (!prog.best) prog.best = {};
/* ==== TUTORIAL_PATCH_V1：教学相关存档字段兜底（旧存档没有这几个字段，读取处一律按 undefined 判）==== */
if (!('tutorialDone' in prog)) prog.tutorialDone = false;   /* 教学是否已通关（首页「开始防守」文案用）*/
if (!('tutReward' in prog)) prog.tutReward = false;         /* 教学奖励是否已发放（防重复发放）*/
if (!('tutBonus' in prog)) prog.tutBonus = 0;               /* 待发放的教学奖励金币（进第 1 关时结算）*/
/* 把当前总进度归档写回 localStorage（覆盖原 td_prog）。
 * @returns {void} 不返回内容，也不抛出存储/序列化错误
 * @description 只在 prog 被修改的流程中调用（通关、解锁、教学奖励、存档导入等）；当次保存
 *   是就地整份覆盖而非合并，所以调用前要确认内存里的 prog 已是合并后的最新状态。隐私模式、
 *   配额满或禁用存储时异常被吞掉：本局仍能玩，只是退出后进度可能丢失。 */
function saveProg(){ try { localStorage.setItem('td_prog', JSON.stringify(prog)); } catch (e) {} }
