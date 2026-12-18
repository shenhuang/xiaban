# 漫游家夜跑 · 挑战码

玩家点「晒战报」时，浏览器把本局的回放编码提交到 `POST /api/challenges`。战报 PNG 仍在本机合成。D1 只存八位挑战码与回放编码，不设置自动过期。持码人都能读取挑战。相同编码重复提交会返回同一个码。任何公开排行榜仍需要另行核实成绩。

二维码直接指向游戏的 `?r=XXXXXXXX`。浏览器从 `GET /api/challenges/XXXXXXXX` 取回回放，并沿用游戏的校验、选角、存档和幽灵逻辑。Cloudflare Pages 通过服务绑定转给同一个 Worker。连接失败时客户端可以改用 Worker 的直接地址。两个地址共享数据和限流。老版 `?c=` 和 `#c=` 链接可在游戏里直接解析。

## 淘气堡与第 17 个角色

night55 新增 `diver`（角色号 16）和 `playland`（场景槽 7）。只有玩家或原房主是淘气堡堡主，或场景为淘气堡时使用 v6。原六张地图和前 16 个角色的组合继续按旧格式编码。v6 每个关卡占 8 个场景槽，6 仍表示江湾体育场跨栏。种子之后新增一个扩展字节，低四位依次是玩家角色号的第 5 位、原房主角色号的第 5 位、路线编号的第 7 位和沿用旧饮料规则的标志，高四位保留为零。目标和轨迹沿用 v5，仍以 293 字节为轨迹上限。短码长度、接口和 D1 表均不变。

## 海豹 CY 的回放

night50 将角色编号 15 分配给海豹 CY。常规 CY 仍使用编号 4。v2 至 v5 的两个 4 位角色字段在这一版用满。海豹用原先互斥的出拳和悬停标志组合表示蓄力跳，记录起跳时刻、时长和高度。旧角色的格式不变。长局在 293 字节的轨迹预算内优先保留水陆切换和摔倒，抽样保留跳跃与中途位置。结算成绩单独存储。

## 发布

在本目录操作。首次配置时，复制 `wrangler.example.jsonc` 到 `wrangler.jsonc`，填入现有 D1 数据库 `xiaban-challenges` 的 ID。开发电脑已有本地配置。新建空库时才需要运行 `wrangler d1 execute DB --remote --file=schema.sql`。

```sh
wrangler deploy --dry-run
wrangler deploy
```

Worker 直接打包上层游戏的挑战解码逻辑。回放格式有变动时先更新 Worker，确认兼容旧格式再发布游戏。只有 Pages 服务绑定或入口代码变动时才需要在 `pages` 子目录执行 `wrangler pages deploy --branch main`。本地开发可执行 `wrangler d1 execute DB --local --file=schema.sql`，随后用 `wrangler dev --local --var LOCAL_DEV:1` 启动模拟服务。生产保持 LOCAL_DEV 未设置。
