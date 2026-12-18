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
