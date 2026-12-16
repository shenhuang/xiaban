# 漫游家夜跑 · 挑战码

玩家点「晒战报」时，浏览器把本局的回放编码提交到 `POST /api/challenges`。战报 PNG 仍在本机合成。D1 只存八位挑战码与回放编码，不设置自动过期。持码人都能读取挑战。相同编码重复提交会返回同一个码。任何公开排行榜仍需要另行核实成绩。

二维码直接指向游戏的 `?r=XXXXXXXX`。浏览器从 `GET /api/challenges/XXXXXXXX` 取回回放，并沿用游戏的校验、选角、存档和幽灵逻辑。Cloudflare Pages 通过服务绑定转给同一个 Worker。连接失败时客户端可以改用 Worker 的直接地址。两个地址共享数据和限流。老版 `?c=` 和 `#c=` 链接可在游戏里直接解析。

## 发布

在本目录操作。首次配置时，复制 `wrangler.example.jsonc` 到 `wrangler.jsonc`，填入现有 D1 数据库 `xiaban-challenges` 的 ID。开发电脑已有本地配置。新建空库时才需要运行 `wrangler d1 execute DB --remote --file=schema.sql`。

```sh
wrangler deploy --dry-run
wrangler deploy
```

Worker 直接打包上层游戏的挑战解码逻辑。回放格式有变动时先更新 Worker，确认兼容旧格式再发布游戏。只有 Pages 服务绑定或入口代码变动时才需要在 `pages` 子目录执行 `wrangler pages deploy --branch main`。本地开发可执行 `wrangler d1 execute DB --local --file=schema.sql`，随后用 `wrangler dev --local --var LOCAL_DEV:1` 启动模拟服务。生产保持 LOCAL_DEV 未设置。
