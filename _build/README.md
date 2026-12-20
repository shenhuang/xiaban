# 单人游戏构建

GitHub Pages 直接发布仓库根目录。改动源码后在仓库根目录运行下列命令。首次安装需要 Node 和 npm，本地预览已提交的版本无需安装依赖。

```sh
npm install --prefix _build --no-save --no-package-lock esbuild@0.28.2
node _build/build.mjs
node _build/build.mjs --check
```

- 编辑 `game.js`、`self-editor.js` 和它们引用的源码。将生成的 `game.min.js`、`self-editor.min.js` 与改动的源码一同提交。`--check` 会运行检查并核对产物，不写文件。
- 发布时更新 `index.html` 的首页脚本版本。如果修改了自拍编辑器，先更新 `self-page.js` 的编辑器版本和 `self.html` 的入口版本，再构建首页。保留原有模块的独立访问路径，好友房也使用其中一些模块。
- 自拍、战报、二维码和好友房按需加载。动态导入使用变量，避免构建工具把路径拼接展开成整个目录。生成文件与源码同级，保持相对资源路径有效。
- 预览时检查首次启动、二次打开、自拍重试、战报分享和好友房。多人赛道有独立的[维护说明](../_rooms/README.md)。

## 全解锁调试

- 单人入口只加 `?debug=on` 就要开放所有内置角色、隐藏形态和对应能力。新角色和形态统一登记在 [runners.js](../runners.js) 的 `runners` 和 `variants`，调试选角和 `runner` 直选自动跟随。再次点击已选中的卡片切换形态。`story` 只触发演示，不改变解锁资格。
- 选角、开跑和续跑统一用 `available` 判断。新形态用 `unlockKey` 读写独立解锁键，仅旧存档需要 `unlockAs`。独立能力沿用 `unlocked-` 前缀并通过 [存档接口](../persistence.js) 读取。调试进度只在本页内存中生效，不生成私人自拍，不改变竞速、挑战或地图本身的规则。
- 构建和 `--check` 都会执行 [全解锁检查](check-debug.mjs)。新增角色功能时，在空白存档仅带 `debug=on` 从选角切换并实跑验证对应能力，再用普通入口核对解锁条件及存档隔离。

## 选择界面

- 单人选角、自拍造型和好友房共用 [role-card.js](../role-card.js) 和 [choices.css](../choices.css)。加角色或形态时用 `roleCard(portrait,name,lives)` 创建按钮，切换名称用 `nameRoleCard`。特殊背景、滤镜和动画都放在 `.runnerArt` 内。名字与爱心由卡片布局，避免给单个角色单独改字号或边框。
- 角色卡与关卡大选项分别用 `.roleCard` 和 `.choiceTile`，紧凑选项用 `.choiceGroup`，单人选择面板用 `.choicePanel`。用 `aria-pressed` 表示选中，边框和对勾由公共样式绘制。焦点和选中状态分别保留。外层页面负责网格、滚动和尺寸，按需设置 `--frame`、`--name-size`、`--check-size`。
- 更新公共文件时，同步三处引用版本并更新各自的入口版本。构建和 `--check` 都会检查公共资源版本。至少核对小屏横竖屏、九张卡、长名称、连续点按切换、竞速、自拍保存返回、多人换角和滚动区的最后一项。

## 地图与模式

- 单人首页的地图和模式分别在 [map-picker.js](../map-picker.js) 和 [modes.js](../modes.js)。预览使用实跑的场景绘制函数和首页跑姿。滑动、箭头、圆点都只改变预览，确认才写入地图。角色、自拍与房间仍用各自原有入口。
- [selections.js](../selections.js) 用 `map-角色ID` 记录手选地图，恢复默认清空该项。普通配置与上次选择分别用 `ordinary-mode` 和 `run-mode`，换图时保留原始自定义值，按场景启用水果、陆地补给或跨栏。竞速锁定江湾，挑战沿用原主地图，恶犬追逐保持独立。无手动模式时普通角色热身，索菲亚在浪漫上海默认浪漫告白。
- 自动选图先看角色，再由 [calendar.js](../calendar.js) 为普通上海匹配北京时间节日。2 月 14 日和农历七月初七优先进入浪漫上海，前者与春节重叠时也生效。七夕和春节日期表覆盖 2020–2100 年。好友房餐厅继续使用三种菜单。
- 浪漫上海使用陆家嘴原全景、[romance-art.js](../romance-art.js) 的灯光与演出、`assets/love-letter.mp3`。四次里程用 [race.js](../race.js) 的 `romancePresets`，终点演出不计成绩用时。新地图或模式需同步 `sceneFor`、战报、续跑与[挑战码](../_worker/README.md)，涉及新编码时先部署挑战 Worker。

## 人鱼 Sophia

- 普通索菲亚保留角色 ID `sophia`、原解锁条件和浪漫上海。她在海滩每 12 秒有 85% 机会遇见神秘药水，拾取时写入 `unlocked-mermaid`。同一选角位再点切换，`form-sophia` 记忆偏好。人鱼用 `mermaid`、独立地图键 `map-mermaid` 和挑战角色号 17，竞速回退原版。
- [魔法与药水](../mermaid.js)和食物、体力、饮料分别计算，药水不推进共用赛道随机序列。海滩开局在水中，魔法攒满触发[思念](../sophia.js)和上岸，耗尽回海。进出水沿用 [surf.js](../surf.js) 的 1.4 秒转场、碰撞清场及连击保护。淘气堡按大聪明的时间表进出球池，无魔法和思念。其他非竞速地图魔法耗尽结束。
- [礁石选角与变身](../mermaid-art.js)共用坐姿和浪花。泳姿图集 256 × 176、八列四行，依次为游泳、受伤、托腮伸手、跃出。第 3 行的末三帧与回放对齐到思念第 2.25、2.40、2.55 秒。`debug=on&story=mermaid` 可看解锁，`debug=on&runner=mermaid&roster=open` 可看选角。人鱼实跑除淘气堡外播放《椰风假日 · 人鱼变奏》。
