# 共鸣之塔 · Resonance Tower

《共鸣之塔》是一款原创像素风塔防游戏：把不同元素的塔相邻摆放，触发**元素共鸣**组合技；同元素相邻则形成**共振**。游戏为纯 HTML5 + Canvas 实现，**零外部图片/音频/字体素材、无第三方运行时库**，单文件网页版双击即可玩。

![共鸣之塔分享卡](assets/share/og-td.png)

> 上图是本仓库内的分享卡 `assets/share/og-td.png`（1200×630，游戏美术预览）；仓库没有单独保存游戏内截图，避免放入与当前画面不一致的旧图。

## 在线玩

- **仓库首页**：<https://maomaowang.top/maomao-td/>（`https://maomao1OvO1.github.io/maomao-td/` 会自动 301 跳到这里；由 GitHub Pages 现有设置决定，本轮未改 DNS/Cloudflare）
- **网页版（GitHub Pages）**：<https://maomaowang.top/maomao-td/source/game.html>
- 主站入口/介绍：<https://maomaowang.top/games.html>（旧地址 `https://maomaowang.top/games/td/source/game.html` 自动跳转到上面的在线玩地址）
- 支持页：<https://maomaowang.top/maomao-td/support.html>

## 游戏内容（当前 v9.19 / versionCode 109）

- **9 座塔**（不同元素/定位），**91 种元素共鸣**（两两 21 + 三元素 35 + 四元素 35），同元素相邻触发共振
- **15 个关卡**、**76 张强化卡**、**6 种天气**、**4 个主动技能**、**8 个元素套装**、**14 个成就**
- **无尽模式**（中途存档/续玩/最佳波次）、**每日挑战**、**图鉴**、**教学**、**离线存档码**导入/导出
- 纯 Canvas 像素美术 + Web Audio 合成音效/BGM；无广告、无内购、不锁内容
- 核心玩法离线可玩；联网只用于可选的版本更新检查与支持页外部计数（失败不影响游戏）
- 移动端横屏为主，兼容桌面浏览器；支持键盘/触控（网页版为自适应画布）

## 源码结构

```
.
├── source/
│   ├── game.html          # 构建产物（单文件网页版，测试/APK 用；不要直接改）
│   ├── src/
│   │   ├── index.html     # 多文件版骨架
│   │   ├── build.js       # 构建脚本：src/ → game.html
│   │   ├── css/           # 4 个样式表（base/responsive/home/pixel）
│   │   └── js/            # 22 个模块（01-core … 22-boot）
│   ├── test/              # 59 个 Node 自动化测试脚本
│   ├── patches/           # 开发历史补丁/记录（历史留档，不参与运行）
│   ├── README.md          # 源码/数据/改造详细说明
│   └── _split_game.*      # 历史拆分脚本（留档）
├── docs/
│   ├── manual.md          # 完整游戏设计文档（数值/机制权威说明）
│   └── modding.md         # 改造指南（加塔/关卡/打包 APK）
├── donate/
│   └── reward_qrcode.png  # 赞赏码（站长自有，不纳入 MIT；见 NOTICE）
├── assets/share/og-td.png # 分享卡（本仓库自用）
├── support.html           # 支持页
├── version.json           # 版本/更新检查清单（更新检查地址）
├── axml_probe.py          # 安卓包探测小工具（历史工具）
├── LICENSE                # MIT
├── NOTICE.md              # 许可范围/例外说明
└── .nojekyll              # GitHub Pages 配置
```

> 页面公共外壳（`site-config.js`、`responsive.css`、`site-system.css`、原创图标层 `site-icons.*`、分享面板 `share*.js/css` 及 `/assets/icons/`）仍由主站 <https://maomaowang.top/> 提供，本仓库通过绝对 URL 加载；游戏源码、样式、测试、文档与赞赏码都在本仓库内。详见 [与主站的关系](#与主站的关系)。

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

59 个 Node 测试脚本（不需要浏览器；把游戏代码注入假 DOM 运行，覆盖通关、存档、塔/卡数值、图鉴、无尽、每日、支持页等）：

```bash
cd source
node test/deep4.js game.html          # 单跑一套（deep4 = 完整通关）
for t in test/*.js; do node "$t" game.html | tail -1; done   # 跑全套 59 个
```

当前迁移基线：**59/59 通过**（2026-12-28 实测，Node 24 / Android Termux）。测试读的是单文件 `source/game.html`；改完 `source/src/` 先构建再跑测试。

## 下载（APK / 源码包）

GitHub Releases（标签 `td-v9.19`，与迁移前主站 Release 资产同名同文件）：

- APK：<https://github.com/maomao1OvO1/maomao-td/releases/download/td-v9.19/maomao-td-latest.apk>
- 源码包：<https://github.com/maomao1OvO1/maomao-td/releases/download/td-v9.19/maomao-td-source.zip>（v9.19 快照；最新源码以本仓库 `source/` 为准）
- Releases 页面：<https://github.com/maomao1OvO1/maomao-td/releases/tag/td-v9.19>

APK 是 WebView 壳 + 本仓库游戏源码打包；支持页/更新检查在游戏内指向本仓库 GitHub Pages 地址。旧主站 Release `maomao1OvO1/maomao1OvO1.github.io` 的 `td-v9.19` 暂时保留，供旧外部链接使用。

## 版本与更新

- `version.json` 保存 `version` / `versionCode` / `date` / `size` / `note` / `url`（APK 下载地址）；当前 **v9.19 / versionCode 109**。
- 游戏内「检查更新」读取 <https://maomaowang.top/maomao-td/version.json>（`UPDATE_JSON_URL`，在 `source/src/js/20-book.js`）；发新版时同步更新 `version.json`、`BUILD_CODE`、APK 资产和本仓库 Release。
- `source/src/build.js` 会把 `version.json` 的版本注入产物；构建产物与源码有差异时以 `source/src/` 为准并重新构建。

## 与主站的关系

- **主站**（网站源码仓库 `maomao1OvO1/maomao1OvO1.github.io`，线上 <https://maomaowang.top/>）只保留塔防入口卡片、分享入口与旧地址跳转页；塔防的源码、测试、文档、APK/源码包 Release 已迁到本仓库。
- 旧地址保持可用：`https://maomaowang.top/games/td/source/game.html` 与 `https://maomaowang.top/games/td/support.html` 会跳到本仓库 Pages；旧 `version.json` 也保留跳转/清单兼容。
- 本仓库页面仍从主站加载全站公共外壳资源（`site-config.js`、`responsive.css`、`site-system.css`、`site-icons.*`、`share-lazy.js` 等及图标资源）；它们属于主站原创共享设施，不随本次迁移复制。若主站以后调整这些资源的路径/版本，需要同步更新本仓库 `source/src/index.html` 与 `support.html`。
- 主站旧 Release `td-v9.19` 暂时保留；本仓库 Release 是新的官方下载地址。本轮不改 DNS/Cloudflare/自定义域名，新仓库只用 GitHub Pages 默认地址 `https://maomaowang.top/maomao-td/`。

## 许可

- 本仓库原创游戏源码、构建/测试脚本、文档、自绘像素美术与 Web Audio 合成音效：**MIT**，见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。
- `donate/reward_qrcode.png` 为站长提供的赞赏码，**不纳入 MIT**；如平台/权利人要求会更换或移除。
- 无第三方代码/模型/字体/图片/音频随仓库分发；页面运行时会请求外部服务（主站共享外壳、支持页计数 abacus、可选的更新检查/分享），这些服务不随仓库分发，受各自条款约束。历史补丁/旧快照里出现的主站路径仅作留档。

## 维护者

- 作者/维护者：**maomao1OvO1**（毛毛）
- 主站：<https://maomaowang.top/> · 主站源码：<https://github.com/maomao1OvO1/maomao1OvO1.github.io>
- 问题/建议：欢迎在 GitHub 提 Issue 或 PR。
