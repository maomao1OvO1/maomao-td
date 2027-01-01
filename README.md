# 共鸣之塔 · Resonance Tower

《共鸣之塔》是一款原创像素风塔防游戏：把不同元素的塔相邻摆放，触发**元素共鸣**组合技；同元素相邻则形成**共振**。游戏为纯 HTML5 + Canvas 实现，**零外部图片/音频/字体素材、无第三方运行时库**，单文件网页版双击即可玩。

![共鸣之塔分享卡](assets/share/og-td.png)

> 上图是本仓库内的分享卡 `assets/share/og-td.png`（1200×630，游戏美术预览）。下面是 **v9.22 当前版本**的实机截图（1440 首页/第 1 关；390×844 手机竖屏全屏「请横屏」引导；844×390 横屏建塔面板。网页版保留「← 返回主站」，APK 版没有该按钮）：

<p><img src="assets/screenshots/home-1440.png" alt="v9.22 网页版首页（含返回主站）" width="49%"> <img src="assets/screenshots/battle-1440.png" alt="v9.22 第 1 关战斗" width="49%"></p>
<p><img src="assets/screenshots/rotate-390.png" alt="v9.22 手机竖屏全屏横屏引导" width="260"> <img src="assets/screenshots/build-panel-844.png" alt="v9.22 844×390 横屏建塔面板" width="49%"></p>

## 在线玩

- **仓库首页**：<https://maomaowang.top/maomao-td/>（`https://maomao1OvO1.github.io/maomao-td/` 会自动 301 跳到这里；由 GitHub Pages 现有设置决定，未修改 DNS/Cloudflare）
- **网页版（GitHub Pages）**：<https://maomaowang.top/maomao-td/source/game.html>
- 主站入口/介绍：<https://maomaowang.top/games.html>（旧地址 `https://maomaowang.top/games/td/source/game.html` 自动跳转到上面的在线玩地址）
- 支持页：<https://maomaowang.top/maomao-td/support.html>

## 游戏内容（当前 v9.22 / versionCode 112）

- **9 座塔**（不同元素/定位），**91 种元素共鸣**（两两 21 + 三元素 35 + 四元素 35），同元素相邻触发共振
- **15 个关卡**、**76 张强化卡**、**6 种天气**、**4 个主动技能**、**9 个元素套装**、**14 个成就**
- **v9.22 横屏体验**：APK 强制横屏（Manifest `screenOrientation="sensorLandscape"` + Activity `setRequestedOrientation(SENSOR_LANDSCAPE)`，左右横持均可；保留 `configChanges` 不重建）；网页版仅限触摸/手机设备在竖屏时显示**全屏「请横屏」引导**（转横屏自动恢复；转竖屏时冻结对局/教学/选卡/AI/悔棋/技能计时，状态和存档不丢），桌面和横屏手机布局不变；旧的非阻塞 `#rotHint` 提示条已移除。
- **v9.21 安装修复**：APK 的 `targetSdk` 由 33 升到 **36（Android 16）**，修复 Android 15/16 上被 Play Protect 按“旧版 Android 应用”拦截、无法安装的问题；**游戏内容与网页版功能/数值完全不变**（仍保留 v9.20 的新美术/教学/经济修复；APK 仍无返回主站、网页版保留）。
- **v9.20 新美术**：38 个图标、9 座塔、敌人与场景特效全部换成新的像素美术（内嵌在 `source/game.html` 的 `TD_ART` 中，离线可用）
- **v9.20 体验修复（P1-01～06）**：首局提示/教学与失败归因、390 竖屏建塔面板可上下滑动、传承天赋入口、卡牌对比度/触控/返回主站避让、卡池减法与流派/禁卡、开局 154 金 + 首波经济/金币回收 + 共鸣软上限；网页版功能与数值与该版本相同（v9.22 起手机竖屏改为全屏横屏引导，这套竖屏面板仅作为无触摸窄桌面窗口的兜底保留）
- **无尽模式**（中途存档/续玩/最佳波次）、**每日挑战**、**图鉴**、**教学**、**离线存档码**导入/导出
- 纯 Canvas 像素美术 + Web Audio 合成音效/BGM；无广告、无内购、不锁内容
- 核心玩法离线可玩；联网只用于可选的版本更新检查（支持页的 GitHub 主页链接仅点击时跳转）
- 手机请横屏游玩：**APK 直接锁定横屏**；**网页版手机竖持时全屏提示旋转**，转横屏自动恢复（数据不会丢，竖屏期间冻结计时），桌面窄窗口不受影响；支持键盘/触控（网页版为自适应画布）

## 源码结构

```
.
├── source/
│   ├── game.html          # 构建产物（单文件网页版，测试/APK 用；不要直接改）
│   ├── src/
│   │   ├── index.html     # 多文件版骨架
│   │   ├── build.js       # 构建脚本：src/ → game.html
│   │   ├── css/           # 4 个样式表（base/responsive/home/pixel）
│   │   └── js/            # 24 个 JS 文件（01-core … 22-boot；含 03-art-data.js 美术数据与 03-art.js 加载器）
│   ├── test/              # 61 个 Node 自动化测试脚本
│   ├── patches/           # 开发历史补丁/记录（历史留档，不参与运行）
│   ├── README.md          # 源码/数据/改造详细说明
│   └── _split_game.*      # 历史拆分脚本（留档）
├── docs/
│   ├── manual.md          # 完整游戏设计文档（数值/机制权威说明）
│   └── modding.md         # 改造指南（加塔/关卡/打包 APK）
├── assets/
│   ├── share/og-td.png    # 分享卡（本仓库自用）
│   └── screenshots/       # v9.22 实机截图（1440 首页/战斗、390 竖屏引导、844×390 建塔面板）

├── support.html           # 支持页
├── version.json           # 版本/更新检查清单（更新检查地址）
├── axml_probe.py          # 安卓包探测小工具（历史工具）
├── LICENSE                # MIT
├── NOTICE.md              # 许可范围/例外说明
└── .nojekyll              # GitHub Pages 配置
```

> 页面公共外壳（`site-config.js`、`responsive.css`、`site-system.css`、原创图标层 `site-icons.*`、分享面板 `share*.js/css` 及 `/assets/icons/`）仍由主站 <https://maomaowang.top/> 提供，本仓库通过绝对 URL 加载；游戏源码、样式、测试与文档都在本仓库内。详见 [与主站的关系](#与主站的关系)。

## 构建

要求 Node.js（仅构建/测试用，游戏运行不需要 Node）：

```bash
# 在仓库根目录执行；改写 source/game.html（version.json 的版本号会自动注入）
node source/src/build.js

# 也可以指定输出路径
node source/src/build.js /tmp/game.html
```

**规则：`source/src/` 是唯一源码，`source/game.html` 是构建产物。** 改游戏请改 `source/src/`，然后重新构建；不要手改 `game.html`。

## 测试

61 个 Node 测试脚本（不需要浏览器；把游戏代码注入假 DOM 运行，覆盖通关、存档、塔/卡数值、图鉴、无尽、每日、支持页、v9.22 竖屏引导静态契约等）：

```bash
cd source
node test/deep4.js game.html          # 单跑一套（deep4 = 完整通关）
for t in test/*.js; do node "$t" game.html | tail -1; done   # 跑全套 61 个
```

当前 61 个测试脚本的退出码均为 0（2027-01-01 在 Windows / Node 24.22.3 复测）。注意：`deep24_towerinfo.js` 与 `deep27_affix_talent.js` 仍会打印测试桩缺少 `window.removeEventListener` 的报错、`deep53_daily.js` 存在已知漏报（详见各测试文件头），修正这些测试属于单独的代码改动。测试读的是单文件 `source/game.html`；改完 `source/src/` 先构建再跑测试。

## 下载（APK / 源码包）

GitHub Releases（**当前标签 `td-v9.22`**；旧 `td-v9.19`、`td-v9.20`、`td-v9.21` 均保留不删）：

- **APK（Android）**：<https://github.com/maomao1OvO1/maomao-td/releases/download/td-v9.22/maomao-td-latest.apk>
  - 大小：**1,540,992 字节（约 1.54 MB）**
  - SHA-256：`2c3324032cf87ff1fe780bdcff692966ada4e016f2f2a788d2cfbbbc0379bf55`
  - 构建：minSdk 21 / **targetSdk 36（Android 16）**；**锁定横屏（sensorLandscape，左右横持均可）**；仅 `INTERNET` 权限；APK 内无旧 `music/bgm.ogg`
  - 签名证书 SHA-256：`F4:7A:BD:0A:6F:4A:49:F2:68:4B:7E:67:79:EC:F0:7D:24:D3:6F:3C:AE:4A:C9:F1:1B:D9:9B:B5:B4:8D:55:85`（RSA 2048，CN=maomao/OU=dsh/O=maomao/L=Chengdu/ST=Sichuan/C=CN）
- **源码包**：<https://github.com/maomao1OvO1/maomao-td/releases/download/td-v9.22/maomao-td-source.zip>（v9.22 快照，含 `source/src/`、`source/game.html`、`source/test/`、`docs/`、`README.md`、`version.json`、`LICENSE`、`NOTICE.md` 等；最新源码以本仓库 `source/` 为准）
- Releases 页面：<https://github.com/maomao1OvO1/maomao-td/releases/tag/td-v9.22>

**APK 与网页版的区别（重要）**

- **APK 没有「返回主站」按钮**（`assets/index.html` 是 APK 专用构建：移除了 `.mm-back-home` 锚点与相关站外阻塞资源，只保留游戏本体与 `share-lazy.js`）；**网页版仍保留「← 返回主站」**（`source/game.html` 未删，网页版测试 deep55 也看住它）。
- APK 内只有 `assets/index.html`（最新单文件构建）+ WebView 壳；只申请 `INTERNET` 权限；支持页/检查更新通过原生桥 `Android.openUrl` 交给系统浏览器；无外部 BGM 文件（Web Audio 合成）。
- **横屏规则**：APK 强制横屏（Manifest `sensorLandscape` + Activity 回退；`configChanges` 不重建，WebView 状态保留）；网页版在触摸/手机竖屏时显示全屏「请横屏」引导并冻结计时，转回横屏自动恢复；桌面（无触摸）窄窗口不触发引导，仍可用竖屏面板。离线可玩。
- **签名说明**：旧 v9.19 的官方签名 keystore 未找回（本地、备份与旧构建环境中均未找到）；v9.20 起使用新生成的 RSA 2048 keystore（保存在仓库外 `td-apk-build-20261228/signing/`，不进仓库）。**v9.22 与 v9.20/v9.21 签名相同，已装 v9.20 或 v9.21 可直接覆盖升级；如果手机已装旧 v9.19（或更早官方版），必须先卸载旧版再安装 v9.22**。新 keystore 需妥善备份，后续版本继续沿用。
- 安装：允许“安装未知应用/未知来源”→ 安装 `maomao-td-latest.apk`；首次打开如提示网络权限说明，仅用于可选的更新检查/支持页/GitHub 链接。

旧主站 Release `maomao1OvO1/maomao1OvO1.github.io` 的 `td-v9.19` 暂时保留，供旧外部链接使用；新仓库 `td-v9.22` 是当前官方下载。`td-v9.20` 因 targetSdk 33 在 Android 15/16 会被 Play Protect 拦截（已由 v9.21 修 targetSdk 36）；v9.22 在其上增加横屏规则，旧版均保留备查。

## 版本与更新

- `version.json` 保存 `version` / `versionCode` / `date` / `size` / `note` / `url`（APK 下载地址）；当前 **v9.22 / versionCode 112**，`url` 指向 `td-v9.22` Release。
- 游戏内「检查更新」读取 <https://maomaowang.top/maomao-td/version.json>（`UPDATE_JSON_URL`，在 `source/src/js/20-book.js`）；发新版时同步更新 `version.json`、`BUILD_CODE`、APK 资产和本仓库 Release。
- `source/src/build.js` 会把 `version.json` 的版本注入产物；构建产物与源码有差异时以 `source/src/` 为准并重新构建。

## 与主站的关系

- **主站**（网站源码仓库 `maomao1OvO1/maomao1OvO1.github.io`，线上 <https://maomaowang.top/>）只保留塔防入口卡片、分享入口与旧地址跳转页；塔防的源码、测试、文档、APK/源码包 Release 已迁到本仓库。
- 旧地址保持可用：`https://maomaowang.top/games/td/source/game.html` 与 `https://maomaowang.top/games/td/support.html` 会跳到本仓库 Pages；旧 `version.json` 也保留跳转/清单兼容。
- 本仓库页面仍从主站加载全站公共外壳资源（`site-config.js`、`responsive.css`、`site-system.css`、`site-icons.*`、`share-lazy.js` 等及图标资源）；它们属于主站原创共享设施，不随仓库迁移复制。若主站以后调整这些资源的路径/版本，需要同步更新本仓库 `source/src/index.html` 与 `support.html`。
- 主站旧 Release `td-v9.19` 暂时保留；本仓库 Release（当前 `td-v9.22`）是新的官方下载地址。不修改 DNS/Cloudflare/自定义域名，新仓库只用 GitHub Pages 默认地址 `https://maomaowang.top/maomao-td/`。

## 维护约定 / 代码注释

修改本仓库代码前先读 [`AGENTS.md`](AGENTS.md)。任何 AI 或人改代码时，新增或修改函数、样式、HTML 区块、构建脚本或测试，必须同时写或更新中文新手向注释；只改代码不写注释视为未完成。旧注释过时就地改写，不追加日期注记；注释面向所有读者，保持中立口吻，不写第一/第二人称私人称呼、私人路径或 AI 套话。

- 唯一源码在 `source/src/`；`source/game.html` 是构建产物，不要手改，改完源码运行 `node source/src/build.js`。
- 测试脚本在 `source/test/`，读取构建后的 `source/game.html`；先构建再跑测试。
- 核心源码里的行为回调（效果函数、事件/计时器/Promise 回调、非平凡映射/过滤）也要有紧邻说明；只有空函数、纯常量占位等显然桩可按组说明。测试的每个命名 helper 都要有紧邻注释，重复的匿名测试桩可在所属 helper 上方统一说明。
- `source/patches/` 是历史补丁留档：不参与运行，但可读脚本同样要有文件头与关键步骤的 `#` 注释；只改注释，不改脚本内容、不执行脚本。
- 纯注释或文档改动不改变程序行为，不改版本号、依赖和许可证。

## 许可

- 本仓库原创部分（游戏源码、构建/测试脚本、文档、自绘像素美术与 Web Audio 合成音效）：**MIT** 许可证，见 [LICENSE](LICENSE)；许可适用范围、第三方与外部内容声明见 [NOTICE.md](NOTICE.md)。
- 支持页仅提供作者 GitHub 主页入口（<https://github.com/maomao1OvO1>），不发起访问计数请求。
- 无第三方代码/模型/字体/图片/音频随仓库分发；页面运行时会请求外部服务（主站共享外壳、可选的更新检查/分享），这些服务不随仓库分发，受各自条款约束。历史补丁/旧快照里出现的主站路径仅作留档。

## 维护者

- 作者/维护者：**[maomao1OvO1](https://github.com/maomao1OvO1)**（GitHub）
- 主站：<https://maomaowang.top/> · 主站源码：<https://github.com/maomao1OvO1/maomao1OvO1.github.io>
- 问题/建议：欢迎在 GitHub 提 Issue 或 PR。
