# 好友夜跑内测

[独立入口](https://shenhuang.github.io/xiaban/rooms.html) 支持两间好友房，每间 2–8 人。房主选择上海或海滩、1 或 2 公里，复制邀请链接或发送 6 位房间号。所有人准备完成后由房主开跑。链接里只放房间号。已开跑的房间允许原队员重连。

## 加载与规则

- 单人首页不引用联机代码。打开 rooms.html 只加载选人和建房界面。成功进房后才动态载入 rooms/engine.js、所选赛道、自己的角色动作和对手头像。音乐由玩家手动开启。
- 联机只读取本机单人的角色解锁信息。临时连接身份保存在当前标签页的历史记录，比赛中的操作存在 sessionStorage 用于刷新续跑。离房会清除该局记录。内测成绩不写入个人纪录或金币。
- 全员使用同一份地图、距离和随机种子，保留角色差异。当前联机跑步规则固定在 night26 快速模式，不含 night27 的饮料。客户端按 120 Hz 推进物理，通常每秒 5 次传送进度。对手以头像、动作和进度条呈现。
- 本局按距离、用时、得分依次比较，三项相同则并列，退出者不参与名次。成绩由客户端上报，只适合好友内测。
- 服务器为独立的 xiaban-rooms Worker 和 SQLite Durable Object。默认经 xiaban-rooms.pages.dev 的服务绑定转发 WebSocket，备用 workers.dev 也连接同一个协调器。与单人的挑战码服务、数据库和域名配置分开。使用免费方案，受平台配额和所在地网络影响。
- 等待开跑最多 10 分钟，比赛最多 5 分钟，结算后最多保留 2 分钟。服务端检测到断线后预留 15 秒重连，异常网络可能延迟断线检测。主动退出会立即离开，空房自动回收。

## 开发和发布

在仓库根目录启动静态服务，另开终端在 _rooms 目录运行 Wrangler。浏览器打开 http://127.0.0.1:8794/rooms.html ，本地入口只连本地房间。

```sh
python3 -m http.server 8794 --bind 127.0.0.1
# 另一终端
cd _rooms
wrangler dev --local --port 8793
```

只有调整赛道适配代码、引擎样式或基准版本时才需要重新生成引擎。需保留 build.mjs 中指定版本的 Git 历史。使用 Node 22，仓库根目录执行以下命令。

```sh
npm install --prefix _rooms --no-save --no-package-lock esbuild@0.28.2
node _rooms/build.mjs
```

提交生成文件，修改静态资源后更新 rooms.html 和 rooms/lobby.js 对应的版本查询串。前端通过 GitHub Pages 的 main 分支发布。仅在更新房间服务或转发配置时执行各自的部署命令，先验证本地双人及八人比赛。

```sh
(cd _rooms && wrangler deploy)
(cd _rooms/pages && wrangler pages deploy public --project-name xiaban-rooms --branch main)
```

[网关健康检查](https://xiaban-rooms.pages.dev/health) 仅检查转发可达性。上线后需用两个浏览器环境完成建房、邀请加入、开跑、进度同步、结算和离房，验证单人存档未被修改。
