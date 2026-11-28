# 长明自习室 · CHANG MING

一款「伪日常 App + 中式微恐」的互动叙事网页，纯静态（HTML/CSS/JS + WebAudio 合成音效），
无后端、无任何数据上传，进度只存在你自己浏览器的 localStorage 里。

> 24 小时无人值守自习室，9.9 元通宵。17 号座的台灯永远关不掉。
> 全程约 10～15 分钟，建议戴耳机、关灯。

![首页](screenshots/01-home.jpg)

| | |
|---|---|
| ![店铺页](screenshots/02-shop.jpg) | ![相册](screenshots/03-photo.jpg) |
| ![手电筒](screenshots/04-torch.jpg) | ![结局](screenshots/06-ending.jpg) |

## 在线玩

**https://liyibai0616.github.io/changming/**

手机可直接打开，建议竖屏 + 耳机。本地双击也能玩，见下。

## 怎么打开

**方式一（推荐）**：双击 `index.html`。用 Chrome / Edge 打开即可，不需要装任何东西。

**方式二**：本机起一个静态服务，手机同 WiFi 下用手机看（体验最好，VR 段落是全屏的）。

```bash
cd changming
python -m http.server 8931
# 浏览器打开 http://127.0.0.1:8931/index.html
```

## 玩法提示（不剧透）

- 全程约 **10～15 分钟**。开头是一个完全正常的 24 小时自习室 App，请像用真 App 一样随便点。
- 一些东西藏在细节里：**相册多翻几下**、**评价区点「展开更多」**、**监控多看几路**、**入座须知的第三条**。
- **17 号座**是主线，预约要回答四个问题——想清楚再点。
- 页面变暗以后，**别急着找返回键**，它已经不在了。
- VR 段落用鼠标当手电筒，**把光移到那个亮着的地方停一会儿**。
- 终局有**突然的画面和音效**，建议先调低音量。

## 如果是别人发链接给你的

链接里可能带 `?from=某某`——那是上一个坐在 17 号座的人留下的。**他不是想请你来自习。**

## 想重玩

地址栏加上 `#reset`（如 `index.html#reset`），或在「我的」页点「清除浏览记录」。
结局页面不需要重置也能重开，只是进度会留在本机。

## 目录

```
changming/
├─ index.html
├─ css/style.css
├─ js/
│  ├─ audio.js    WebAudio 实时合成音效（无音频文件）
│  ├─ data.js     文案、评价、监控、聊天、腐化词表
│  ├─ state.js    进度存档（localStorage）
│  ├─ app.js      路由、五个页面、异化逻辑
│  ├─ vr.js       四幕沉浸场景
│  └─ ending.js   结局、分享、打赏
├─ img/           14 张场景图（JPG，约 2 MB）
├─ screenshots/   README 用图（约 0.7 MB）
└─ dev/           自动化走查脚本（CDP 驱动 Chrome，可删）
```

## 发布到 GitHub Pages

本仓库就是站点根目录，无需构建：

1. Settings → Pages → Source 选 `Deploy from a branch`
2. Branch 选 `main`，目录选 `/ (root)`，保存
3. 等 1 分钟左右，访问 `https://<用户名>.github.io/changming/`

所有资源都是相对路径（`img/xxx.jpg`、`js/xxx.js`），挂在子路径下也能正常工作。
当前已按此方式开启 Pages。

## 说明

本作品为**虚构互动叙事**，人物、店铺、事件均系虚构；打赏二维码是假的，不会有任何真实收款。