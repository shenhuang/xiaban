# 单人游戏构建

GitHub Pages 直接发布仓库根目录。改动源码后在仓库根目录运行下列命令。首次安装需要 Node 和 npm，本地预览已提交的版本无需安装依赖。

```sh
npm install --prefix _build --no-save --no-package-lock esbuild@0.28.2
node _build/build.mjs
node _build/build.mjs --check
```

- 编辑 `game.js`、`self-editor.js` 和它们引用的源码。将生成的 `game.min.js`、`self-editor.min.js` 与改动的源码一同提交。`--check` 只比较文件，未同步时返回错误。
- 发布时更新 `index.html` 的首页脚本版本。如果修改了自拍编辑器，先更新 `self-page.js` 的编辑器版本和 `self.html` 的入口版本，再构建首页。保留原有模块的独立访问路径，好友房也使用其中一些模块。
- 自拍、战报、二维码和好友房按需加载。动态导入使用变量，避免构建工具把路径拼接展开成整个目录。生成文件与源码同级，保持相对资源路径有效。
- 预览时检查首次启动、二次打开、自拍重试、战报分享和好友房。多人赛道有独立的[维护说明](../_rooms/README.md)。

## 选择界面

- 单人选角、自拍造型和好友房共用 [role-card.js](../role-card.js) 和 [choices.css](../choices.css)。加角色或形态时用 `roleCard(portrait,name,lives)` 创建按钮，切换名称用 `nameRoleCard`。特殊背景、滤镜和动画都放在 `.runnerArt` 内。名字与爱心由卡片布局，避免给单个角色单独改字号或边框。
- 角色卡与关卡大选项分别用 `.roleCard` 和 `.choiceTile`，紧凑选项用 `.choiceGroup`，单人选择面板用 `.choicePanel`。用 `aria-pressed` 表示选中，边框和对勾由公共样式绘制。焦点和选中状态分别保留。外层页面负责网格、滚动和尺寸，按需设置 `--frame`、`--name-size`、`--check-size`。
- 更新公共文件时，同步三处引用版本并更新各自的入口版本。构建和 `--check` 都会检查公共资源版本。至少核对小屏横竖屏、九张卡、长名称、连续点按切换、竞速、自拍保存返回、多人换角和滚动区的最后一项。
