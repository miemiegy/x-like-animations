# 🦌 X (Twitter) Custom Like Animations

[中文文档](./README.zh-CN.md)

Bring back X (Twitter)'s official limited-time seasonal & event **Like Animations** (Christmas Reindeer 2026, Holiday 2024, New Year Fireworks, Football, and more) — permanently, on **every post**!

![Preview](https://raw.githubusercontent.com/miemiegy/x-like-animations/main/assets/preview.png)

> [!NOTE]
> **Platform Support**: This userscript works on **X Web (`x.com` / `twitter.com`)** in desktop browsers (Chrome, Edge, Firefox, Safari) with Tampermonkey / Violentmonkey. It **does not** work inside the official iOS / Android X mobile app (on mobile, only browsers that support userscript extensions on the web version are supported).

## ✨ Features

- **Official Vector Animations**: Dynamically loads X's authentic Lottie JSON animations directly from `abs.twimg.com` (crisp vector rendering at 60fps).
- **Works on Every Post**: No `#Christmas` or campaign hashtag required — every Like click triggers your chosen animation.
- **Multi-Theme Collection**: Switch between collected official animations anytime from the Tampermonkey / Violentmonkey menu.
- **Custom Lottie JSON Support**: Import any custom Lottie `.json` URL (e.g., from LottieFiles or GitHub Raw) or paste raw Lottie JSON directly to run your own Like animation on X.
- **Optional Static Liked Icon**: Toggle whether liked posts fall back to the default red heart or display the theme's custom icon (e.g., Christmas Gift Box 🎁).
- **2026 X Web UI Ready**: Compatible with both the new 2026 X Web UI (Base UI) and the legacy X Web UI (`data-testid="like"`).

## 📦 Included Animations

| Theme | Icon | Event / Campaign |
| --- | :---: | --- |
| **Christmas Reindeer (2026)** | 🦌 | `HolidaysCustomLikeAnimation2026` |
| **Happy New Year 2027 (Early Edition)** | 🎉 | `animations/newyear-2027.json` (Original) |
| **Happy New Year (2024)** | 🎆 | `HappyNewYear_Custom_Like_2024` |
| **Football (2026)** | 🏈 | `2026FootballCustomLikeEvergreenv3` |

## 🚀 Installation

### Option 1: Chrome / Edge Browser Extension (No Tampermonkey required)
1. Download or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and select the [`extension/`](./extension) folder.
4. Click the extension icon on `x.com` to visually preview & switch animations (no page reload needed!).

### Option 2: Userscript (Tampermonkey / Violentmonkey)
1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click the link below to install:
   - 👉 **[Install from Greasy Fork](https://greasyfork.org/en/scripts/613174-x-twitter-custom-like-animations)**
   - 👉 **[Install from GitHub (Direct)](https://raw.githubusercontent.com/miemiegy/x-like-animations/main/x-like-animations.user.js)**
3. Refresh `x.com` and like any post!

## ⚙️ Usage

Click the Tampermonkey / Violentmonkey extension icon while on `x.com`:
- Pick any built-in animation from the menu to switch themes.
- Click **Set Custom Lottie (URL or JSON)** to import your own Lottie animation (via `.json` URL or raw JSON paste).
- Click **Liked Icon** to toggle between the default red heart and the theme's static icon.

## 🤝 Contributing New Animations

Found another official X custom like animation (`https://abs.twimg.com/hashflags/<Campaign>/<Campaign>_sakura_0.json`)?
Feel free to open a Pull Request or Issue to add it to the `ANIMATIONS` catalog in [`x-like-animations.user.js`](./x-like-animations.user.js)!

## 📄 Disclaimer & License

- This is an unofficial fan-made userscript. All animation assets are loaded directly from X's official CDN (`abs.twimg.com`) and remain the property of X Corp. / their respective owners.
- Script code is licensed under the [MIT License](./LICENSE).
