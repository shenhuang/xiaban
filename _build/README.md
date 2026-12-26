# 开发、验证与发布

[项目目录](../README.md) · [界面与教学](interface.md) · [水陆](sea.md) · [蝶泳](swim.md) · [雪场](snow.md) · [字体](font.md) · [好友房](../_rooms/README.md) · [挑战](../_worker/README.md)

## 首次准备

在仓库根目录运行。静态预览只需要 Python。构建使用 Node 20.19 或更新的兼容版本和 esbuild 0.28.2。完整检查还会用到 Bash、Git、curl、Playwright 和[字体环境](font.md)。

```sh
npm install --prefix _build --no-save --no-package-lock esbuild@0.28.2 playwright@1.64.1
_build/node_modules/.bin/playwright install chromium webkit
python3 -m venv ~/.venvs/night-run-font
~/.venvs/night-run-font/bin/python -m pip install fonttools==4.69.1 brotli==1.2.1
```

已有环境可以用 `PW` 指定 Playwright 包的绝对路径，`CHROMIUM_PATH` 和 `WEBKIT_PATH` 指向兼容的浏览器可执行文件。只构建时可单独安装 esbuild。

## 一次改动的流程

1. 确认分支、工作区和线上基线。记录复现路径、用户已确定的行为和预期结果。复现问题后再改，涉及玩法取舍时先确认。优化需保留同角色、同存档、同视口、同缓存与网络条件的对照。
2. 从[模块目录](../README.md)定位源码。游戏状态和输入由 `game.js` 协调。规则、绘制和资源选择分开维护，优先引用已有规则和共用控件。修复可重复的问题时补对应的检查。
3. 更新受影响的缓存版本和字体。构建后检查差异，在一个终端启动本地服务。

```sh
node _build/build.mjs
node _build/build.mjs --check
python3 -m http.server 8080 --bind 127.0.0.1
```

4. 在另一终端从仓库根目录做发布前检查。将 `BASE_REF` 指向上次发布的提交。已确认与线上一致时可使用本地的 `origin/main`。

```sh
export FONT_PYTHON="$HOME/.venvs/night-run-font/bin/python"
BASE_REF=origin/main bash _build/verify.sh
```

[verify.sh](verify.sh) 依次检查 Git 空白错误、构建与产物、字体、站点字节和两种浏览器的实际操作。任何一步失败都会以非零状态退出。脚本不会改写产物、提交或发布。省略 `BASE_REF` 时仍检查每个入口内部及跨入口版本一致，跳过相对旧版本的对照。通过 `SITE` 更改本机地址，保留结尾的斜杠。

## 哪些地方要同步

- [build.mjs](build.mjs) 从 `game.js`、`self-editor.js` 和 `snow-stage.js` 生成同目录的三个 `.min.js`。提交时带上实际变化的产物。`--check` 在内存中构建，拦截过期产物、重复模块版本、主包误带房间或战报依赖。两种模式都会执行教学、调试全解锁、跑道、海滩、蝶泳、滑雪和挑战测试。
- [check-entries.mjs](check-entries.mjs) 维护入口与共享资源的引用关系。主包变化更新 `index.html`。雪场舞台包变化时先更新 `game.js` 的引用。自拍编辑器变化依次更新 `self-page.js`、`self.html` 和 `game.js`。检查预载、无脚本回退、好友房的原生模块及所有共享样式。新入口或跨页依赖要扩充清单。可单跑 `node _build/build.mjs --check --base origin/main`。
- [名字检查](check-names.mjs)随构建核对混排、旧档、改名、清空和删除。修改名字或战报时，另测中文合成、取消、刷新续跑和图片导出。用同造型应战并进入好友房，确认本机角色名和照片不会出现在挑战数据或房间消息里。
- [字体工具](font.md) 检查新文案、授权、字形和回退范围。确需补字时使用 `--update`，再更新字体和样式表引用。图集或音频换成同名文件时另核对 `spriteUrl`、音乐与房间各自的版本。
- [江岸图层](../scenery.js)按地图选择跑道与江堤，圣诞版单独加载。切图预览等待底图时保持跑道中线，实际开跑需要两张底图就绪。轮渡为可选装饰。模式选择面板首次打开时创建。
- 首页只预取已确定的场景。自拍、战报、二维码与好友房继续按需加载。动态导入用变量以免打包整个目录。保留被房间直接引用的源码地址。慢请求要有超时、重试和迟到结果测试。

## 按影响范围补测

[smoke.mjs](smoke.mjs) 用临时浏览器档案检查预览与取消、教学各分类的画面变化、减少动态、切换示例、暂停和恢复、全解锁、自拍入口及大厅控件。仅允许站内 GET，不建房或发卡。以下场景要结合具体改动补测。

| 范围 | 验收要点 |
| --- | --- |
| [选择界面](interface.md#选择界面)与教学 | 保持像素轮廓、统一字号层级和反馈。看同屏截图。新增动作、规则或计分时，按[暂停与教学](interface.md#暂停与教学)补齐演示和对应的检查。320 × 480、320 × 568、410 × 270、469 × 270、480 × 270、568 × 320 和平板验证最后一项、确认与返回、长数字、触摸、键盘、读屏及减少动态。 |
| 角色、动作、地图 | 首页、预览、实跑的落脚中线一致。对照普通与调试档、形态、自拍、好友房、暂停、续跑、战报与对手回放。隐藏彩蛋不在说明中透露。 |
| 资源和加载 | 冷热缓存各跑，记请求清单、文件字节、主包 gzip 及开跑时间。模拟断图、延迟和重试。检查旧档已有物品，切图或换装后无缺图。 |
| 音频和特效 | 检查静音、暂停、恢复、切后台、慢解码和混音。核对视觉演出不改变得分、时钟、物理或随机序列。 |
| 存档、挑战与房间 | 用旧档、旧码、本地服务测试恢复与兼容。核对邀请、分享和出站包不含照片或私人凭据。服务变更分别遵循各自的构建和部署说明。 |

## 发布与留证

核对暂存差异、未跟踪文件和远端基线。GitHub Pages 从 `main` 根目录发布。仅服务端或协议变更需要考虑部署对应 Worker，先保证旧客户端兼容。Pages 部署完成后，保持工作区与发布提交一致，重复站点和浏览器检查。

```sh
SITE=https://shenhuang.github.io/xiaban/ bash _build/verify.sh --retries 4 --delay 3
```

[verify-site.mjs](verify-site.mjs) 从本地四个入口追踪静态引用，按实际路径和版本对照响应大小与 SHA-256。动态拼接的素材不能全部自动发现，把本轮涉及的文件作为附加参数传给以上命令，如 `'assets/seal-faces.png?v=night59'`。本地与线上使用同一清单。可用 `HTTPS_PROXY` 和 `BROWSER_PROXY` 分别指定 curl 和浏览器代理。

记录版本、提交、部署链接、对照数据、浏览器与视口、截图、未覆盖范围和后续决定。移动模拟与真机结果分开记录。失败时先定位是产物、缓存、网络还是逻辑问题。需要回退时使用正常的回退提交，一起还原引用与产物，再完整复验。不要改写已发布的历史。
