# 许可证范围 / License Scope

最后更新：2026-12-28

本文件说明根目录 [LICENSE](./LICENSE) 里的 MIT 许可在本仓库（`maomao1OvO1/maomao-td`）中的适用范围。它不构成法律意见，也不是对第三方内容的授权。

## 一、总则

1. [LICENSE](./LICENSE) 中的 MIT 许可**只适用于 `maomao1OvO1` 在本仓库原创的源代码、文档与自有素材**（除非具体文件内另有说明）。
2. 不属于本站原创的第三方代码、素材或外部服务不适用本仓库 MIT；它们归各自作者/权利人所有，按各自条款处理。
3. 本仓库中没有明确写出许可的文件，**默认保留所有权利**。

## 二、按 MIT 覆盖的原创/自有内容

- 游戏源码：`source/src/` 下的 HTML、CSS、JavaScript 与 `build.js`；`source/test/` 下的测试脚本；`source/patches/` 与 `source/_split_game.*` 历史留档脚本；`axml_probe.py` 工具脚本。
- 游戏原生内容：纯 Canvas 像素美术、Web Audio 合成音效/BGM、关卡/数值/文案、图鉴/成就/教学文本（当前不使用任何外部 BGM/音频/图片/字体文件）。
- 文档：`README.md`、`source/README.md`、`docs/manual.md`、`docs/modding.md`、本文件与 `support.html` 文案。
- 分享卡 `assets/share/og-td.png`（本站原创分享卡；与主站共享同一设计）。
- `version.json` 与构建配置。

## 三、不适用本仓库 MIT 的内容 / 例外

| 路径 / 内容 | 作者 / 来源 | 许可 / 授权状态 | 适用本仓库 MIT？ |
|---|---|---|---|
| `donate/reward_qrcode.png`（《共鸣之塔》赞赏码） | 站长提供、用于支持页 | 站长自有素材；按约定不纳入 MIT，如平台/权利人要求会更换或移除 | 否 |
| 主站公共外壳资源：`site-config.js`、`responsive.css`、`site-system.css`、`site-icons.css/js`、`share.js/css`、`share-lazy.js`、`/assets/icons/` 等 | 主站 `maomao1OvO1/maomao1OvO1.github.io` 原创共享设施（MIT 覆盖原创部分） | 由本仓库页面通过绝对 URL 从 `https://maomaowang.top/` 加载，**不随本仓库分发**；修改/替换以其主站仓库为准 | 否（按主站许可） |
| 外部服务：支持页的 abacus 计数接口、可选更新检查/主站分享入口、GitHub Pages | 各自服务提供方 | 仅运行时请求，不随本仓库分发；受各自服务条款/隐私政策约束 | 否 |
| 主站 20 张分享卡、图标生成脚本等主站素材 | 主站原创 | 仅 `og-td.png` 随本仓库保存；其余不随本仓库分发 | 否（按主站许可） |

## 四、第三方与外部素材

- 本仓库**不包含**第三方库、模型、字体、图片或音频；游戏为纯 HTML5 + Canvas + Web Audio 自实现。
- 页面会通过主站加载其公共外壳（样式/图标/分享面板），这些文件由主站仓库维护；若其中含第三方内容，按主站 [NOTICE.md](https://github.com/maomao1OvO1/maomao1OvO1.github.io/blob/main/NOTICE.md) 处理。
- 历史版本曾使用的外部 BGM/音频未随本仓库迁移，也没有在本仓库或线上页面引用。
- 本仓库 APK/源码包 Release 资产（`maomao-td-latest.apk`、`maomao-td-source.zip`）为 v9.19 迁移快照；APK 内含 WebView 壳与本仓库游戏源码，壳的打包工具链属各自上游（未随仓库再分发）。

## 五、联系方式

- 维护者：`maomao1OvO1`
- 仓库：<https://github.com/maomao1OvO1/maomao-td>
- 主站：<https://maomaowang.top/>
