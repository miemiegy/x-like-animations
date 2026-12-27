# 🦌 X (Twitter) 官方限定点赞动效收藏馆

[English README](./README.md)

永久恢复 X（原 Twitter）官方限时推出的节日与活动**点赞动效**（2026 圣诞小驯鹿、2024 圣诞限定、跨年烟花、橄榄球等），全站任意帖子均可触发！

![效果预览](https://raw.githubusercontent.com/miemiegy/x-like-animations/main/assets/preview.png)

> [!NOTE]
> **支持平台说明**：本脚本仅适用于 **Web 网页端（`x.com` / `twitter.com`）**，推荐在桌面浏览器（Chrome / Edge / Firefox / Safari）搭配篡改猴或暴力猴使用；**不支持 X 官方 iOS / Android 手机 App**（手机端仅限支持油猴扩展的移动浏览器访问网页版）。

## ✨ 特性

- **官方原版矢量动效**：直接从 X 官方 CDN（`abs.twimg.com`）按需拉取原版 Lottie JSON 矢量文件，60fps 高清不模糊。
- **全站帖子生效**：不再受限于 `#Christmas` 等特定标签，给任意帖子点赞都能触发专属动画。
- **多版本一键切换**：持续收录 X 历年不同节日与活动点赞动效，在油猴菜单里随时切换。
- **支持自定义 Lottie JSON**：可直接粘贴任意 Lottie `.json` 链接（如 LottieFiles / GitHub Raw）或直接粘贴 JSON 原文，把你自己设计的动效装进真实的 X 网页里！
- **已赞图标可选**：支持在「默认红心」与「主题静态图标（如圣诞礼盒 🎁）」之间自由切换。
- **全面适配新版前端**：同时兼容 X 2026 新版前端（Base UI）与旧版前端（`data-testid="like"`）。

## 📦 已收录动效

| 主题 | 图标 | 官方活动 ID |
| --- | :---: | --- |
| **2026 圣诞小驯鹿** | 🦌 | `HolidaysCustomLikeAnimation2026` |
| **2027 新年限定（抢先原创版）** | 🎉 | `animations/newyear-2027.json` |
| **2024 跨年烟花** | 🎆 | `HappyNewYear_Custom_Like_2024` |
| **2026 橄榄球限定** | 🏈 | `2026FootballCustomLikeEvergreenv3` |

## 🚀 安装方法

### 方式一：Chrome / Edge 独立浏览器扩展（无需安装油猴，推荐）
1. 下载或克隆本仓库；
2. 打开 `chrome://extensions`（或 `edge://extensions`），开启右上角 **开发者模式**；
3. 点击 **加载已解压的扩展程序**，选择本仓库中的 [`extension/`](./extension) 目录；
4. 在 `x.com` 点击扩展图标即可打开可视化弹窗，**无需刷新页面即时切换**！

### 方式二：油猴脚本（Tampermonkey / Violentmonkey）
1. 安装浏览器油猴扩展：[篡改猴 Tampermonkey](https://www.tampermonkey.net/) 或 [暴力猴 Violentmonkey](https://violentmonkey.github.io/)。
2. 点击下方链接一键安装：
   - 👉 **[从 Greasy Fork 一键安装](https://greasyfork.org/zh-CN/scripts/613174-x-twitter-custom-like-animations)**
   - 👉 **[从 GitHub 一键安装](https://raw.githubusercontent.com/miemiegy/x-like-animations/main/x-like-animations.user.js)**
3. 刷新 `x.com`，随便给一条帖子点赞即可体验！

## ⚙️ 切换动效

在 `x.com` 页面点击浏览器右上角的油猴图标，即可在菜单中：
- 点击不同节日/活动名称，一键切换内置点赞动效；
- 点击 **「🛠️ 设置自定义 Lottie（粘贴 URL 或 JSON）」**，导入你自己的任意 Lottie 动效；
- 点击 **「已赞静态图标」**，切换动画播完后显示默认红心还是主题小图标。

## 🤝 欢迎投稿新动效

如果你发现了其他 X 官方限定点赞动效（格式通常为 `https://abs.twimg.com/hashflags/<Campaign>/<Campaign>_sakura_0.json`），欢迎提 Issue 或 PR，把它加入到 [`x-like-animations.user.js`](./x-like-animations.user.js) 的 `ANIMATIONS` 列表中！

## 📄 声明与开源协议

- 本项目为非官方趣味用户脚本，所有动效资源均直接从 X 官方 CDN（`abs.twimg.com`）实时加载，素材版权归 X Corp. 及相关活动方所有。
- 脚本源码采用 [MIT License](./LICENSE) 开源。
