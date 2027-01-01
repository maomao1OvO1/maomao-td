# 维护约定

先读本文件与 README，再动代码。

任何 AI 或人修改本仓库代码时，新增或修改函数、方法、样式、HTML 区块、构建脚本或测试，必须同时写或更新中文新手向注释。只改代码不写注释视为未完成，不允许提交。

- 注释说明：代码做什么、参数与返回值、数据从哪来到哪去、副作用、为什么这样做、改错会出什么问题、要同步改哪些文件。
- 面向所有读者，中立口吻；不写第一人称（我/我们/我的）与第二人称（你/你的），不写私人称呼、私人设备/路径/账号，不写给某个人看的留言。
- 旧注释与现状不符时在原处改写或删除，只保留对当前代码的正确说明；不追加【日期注记】层叠旧说明；文件头不写长变更日志，历史放提交记录或 CHANGELOG/docs。
- 不逐行复读代码，不写空话、表情和 AI 套话。
- 不泄漏密钥、口令、token 与私人信息。
- 回调与辅助函数同样要注释：核心源码里每个有行为逻辑的匿名回调（数据表里的 `apply`/效果函数、事件/计时器/Promise 回调、非平凡 `map/filter` 等）都要有紧邻的中文说明（做什么 + 关键副作用/为什么）；只有真正无行为的显然桩（空函数、纯常量占位）可按组说明并在报告中逐条列出。测试里每个命名 helper 都要有紧邻注释；重复的匿名测试桩/记录器可在所属 helper 或测例上方统一说明。
- 只改注释/文档时不得改变程序行为，不递增版本号，不改依赖。

## 本仓库结构与构建

- 唯一源码在 `source/src/`：`index.html`（多文件版骨架）、`build.js`（构建脚本）、`css/`（4 个样式表）、`js/`（24 个 JS 文件，按文件名序号加载并共享同一函数作用域；其中 `03-art-data.js` 是嵌入的美术数据，`03-art.js` 是加载器）。
- **禁止手改的生成文件**：`source/game.html`（由 `node source/src/build.js` 生成；测试、APK 与下载包使用它）。`03-art-data.js` 的数据体也是生成数据，只通过美术资源生成流程整体更新，不手工改动其中的 base64 字符串。
- 版本号单一来源是 `version.json`，构建时注入产物；纯注释或文档改动不改版本号。
- `source/test/`：61 个 Node 测试脚本，读取构建后的 `source/game.html`；改完源码先构建再跑测试。
- `source/patches/`：开发历史补丁留档（Python，64 个 `.py`），不参与运行；可读脚本同样保留文件头与关键步骤的 `#` 注释，只加注释、不改脚本代码或字符串、不执行；若遇到纯数据文件单独列出证据。
- `source/_split_game.js`、`source/_split_game.sh`：一次性拆分脚本留档，不运行、不参与构建；同样保留文件头与关键逻辑注释。
- `docs/manual.md` 是数值与机制的权威说明；修改规则、数值或数据结构时同步它。

## 验证

1. 语法检查：`node --check source/src/js/*.js`；构建脚本与测试脚本同样可以用 `node --check` 检查。
2. 构建：`node source/src/build.js`（默认重写 `source/game.html`；也可以加输出路径先写到临时位置）。
3. 测试（在 `source/` 下）：`node test/deep4.js game.html` 单跑；全套用 `for t in test/*.js; do node "$t" game.html | tail -1; done`（Windows PowerShell 可用 `Get-ChildItem test/*.js | ForEach-Object { node $_.FullName game.html }`）。61 个脚本的退出码应为 0；`deep24_towerinfo.js`、`deep27_affix_talent.js` 仍会打印测试桩缺少 `window.removeEventListener` 的报错，`deep53_daily.js` 存在已知漏报（见各文件头），修正这些测试属于单独的代码改动。
4. 纯注释改动需证明有效代码未变：JS 对比改动前后去掉注释的 token 序列，HTML/CSS 对比去掉注释并压缩空白后的文本，Python 用 AST 等价（只加 `#` 注释，不新增 docstring）。构建产物的变化应只来自源文件注释。
5. 提交前跑 `git diff --stat` 与 `git status --short`，确认只改了允许的文件。
