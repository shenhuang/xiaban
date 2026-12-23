# 像素字体与文字检查

首页、自拍和好友房共用 `Arcade`。日常界面使用 [game-ui.woff2](../assets/game-ui.woff2)，昵称等动态文字可以回退到完整的 [Ark Pixel 字体](../assets/pixel.woff2)。原字体不支持的字交给系统字库，避免收到一个缺字就加载整个字体。

在正式仓库根目录创建独立环境。以下命令使用 Python 3.13，依赖装在仓库外。

```sh
python3 -m venv ~/.venvs/night-run-font
~/.venvs/night-run-font/bin/python -m pip install fonttools==4.69.1 brotli==1.2.1
~/.venvs/night-run-font/bin/python _build/font.py --check
```

新增或修改界面文案后执行 `--check`。它只读文件，允许子集多收字。缺字、字形或度量变化、授权信息不完整、回退范围错误都会返回非零。末尾的 `System fallback` 列出原字体不支持的字符，只要 CSS 已排除这些字符就通过。

确需补字或刷新回退范围时执行以下命令。

```sh
~/.venvs/night-run-font/bin/python _build/font.py --update
~/.venvs/night-run-font/bin/python _build/font.py --check
git diff --stat -- assets/game-ui.woff2 style.css rooms/lobby.css
```

- [生成器](font.py)直接读取根目录、`rooms`、`assets`、`_rooms` 和 `_worker` 目录第一层的 JS、TS、HTML、CSS 与 SVG，包括待提交的新文件和转义字符。它忽略主包、编辑器包、房间生成引擎、依赖和本机部署配置。扫描会保守地计入注释、朗读文字和独立试听页。新建文案目录或格式时同步扩充 `requested()`。
- 更新只写有变化的子集和两份 CSS 中完整字体的 `unicode-range`。子集改名为 Night Run UI，核对版权、授权、字符轮廓、字宽与行高，保留 [OFL.txt](../assets/OFL.txt)。完整字体的规则在前，子集在后。
- 如字体有变，在 `style.css`、`rooms/lobby.css` 和首页、自拍和好友房的字体预载中统一更换字体版本，再更新三个入口相应的样式表引用，包括 `self.html` 与 `rooms.html` 的 `noscript`。脚本不改版本号。
- 按[构建说明](README.md)核对入口和产物。冷缓存下检查三个入口，常规文案不应请求完整字体。好友房昵称、邀请码、座位、赛道标签和抢菜都使用 Arcade，检查输入框与画布实际使用的字体。用子集外、原字体支持的昵称触发完整字体，检查房间邀请图和战报的文字布局。
