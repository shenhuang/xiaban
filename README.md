# 漫游家夜跑

[单人夜跑](https://shenhuang.github.io/xiaban/) · [江湾好友竞速](https://shenhuang.github.io/xiaban/rooms.html) · [自定义角色](https://shenhuang.github.io/xiaban/self.html)

这是一个直接在浏览器里玩的像素跑酷游戏。选好角色、地图和模式就能出发。多数角色轻点跳跃，璐姐轻点出拳。海滩潜水时按住上浮，松开下潜。

有战报上的 8 位挑战码，可以点首页「加入挑战」或粘贴完整链接。想和好友同时开跑，点「实时竞速」创建房间，也可以输入 6 位房间码加入。

有活动时，点标题下的「本周整活」即可参加，无需解锁角色。第一期「今天我当狗」要在 60 秒内追上小陈。轻点跳过路障、鸡腿和人群，接近小陈后按住蓄力，等「松手！」出现时松开飞扑。扑空会滚两圈。咬住裤腿立即停表，单独记录本期最快用时。

点「铁人三项」，一个人依次操控三位队员。大聪明游 100 米蝶泳，路飞在江湾跑 1200 米跨栏，最后子葳滑 300 米单板。未解锁的队员本场可用。跳栏时捡饮料加速，滑上障碍后记得在末端再跳。滑雪四颗心用完可以只重试第三棒，保留前两棒成绩。

三棒分别计时到百分之一秒后相加，总用时短者胜。暂停、加载和等候交棒都不计时。刷新后可以从本棒或交棒处继续，主动放弃则清除本场进度。完赛点「晒战报」邀请好友挑战同一赛程。比赛时，计时器下方的好友时间是对方完成当前棒时的累计用时。铁三单独记本机最佳，不影响单项纪录。

室内泳池只用大聪明。还没解锁也能接受好友的游泳挑战，退出挑战就会回到原角色。首次默认 200 米，点「−」或「＋」每次调 50 米，最短 50 米。800 米再加一档就是无限，想收尾时在暂停里选「触壁结束」。定距记最快时间，无限记最远距离。

跳发指针从浅到深向水面扫一次，进红区出现手势时轻点，漏点会脚滑落水。出水后自动游蝶泳。氧气条进黄区时准备，进红区时轻点换气。跳发和换气都是红区 PERFECT、黄区 GREAT，同色区内提速效果相同，氧气耗尽就会呛水。看到金色回转箭头就不用再换气。靠墙时看脚掌处的两圈，重合时轻点一次蹬出。方格旗代表最后一趟，触壁停表，泳者会扶住池沿喘口气。完美提速后，泳者周围会出现一只若隐若现的海豚虚影，高速时显出整条半透明海豚。

定距游完点「晒战报」，好友扫码或输入挑战码就能和你同程比赛。自己在近道，蓝色的回放在远道，每 50 米显示累计时间差。按百分之一秒比较用时，成绩相同算平局。在「模式选择」里勾选「挑战个人最佳」，就能和本机同距离的最快回放比赛。旧纪录没有回放时，追平或刷新一次即可。

点暂停里的「玩法教学」看本局的动作、规则和计分演示。手指点出波纹时轻点，蓝圈里的手指表示按住，手指旁的向上箭头表示松手。点画面可以暂停，点演示标题可以直接挑一条看。

在[自定义角色](https://shenhuang.github.io/xiaban/self.html)里填写「角色名」并保存，清空后恢复「自己」。名字和照片保存在这台设备的浏览器里，分享战报图时会显示。好友房昵称在房间里单独设置。

仓库已含构建产物。本地预览时在这里运行 `python3 -m http.server 8080 --bind 127.0.0.1`，然后打开 [本机首页](http://127.0.0.1:8080/)。

## 开发入口

| 改动范围 | 主要源码 | 维护说明 |
| --- | --- | --- |
| 每周整活 | [排期和资格](weekly.js) · [首页入口](weekly-ui.js) · [追逐](hound-game.js) · [演示和绘制](hound-art.js) · [活动页](hound-page.js) | [排期与存档检查](_build/check-weekly.mjs) |
| 铁人三项 | [relay.js](relay.js) · [relay-ui.js](relay-ui.js) · [relay.css](relay.css) | [铁三挑战码](_worker/README.md#铁人三项挑战) |
| 单人运行、界面与存档 | [game.js](game.js) · [race.js](race.js) · [home-assets.js](home-assets.js) · [persistence.js](persistence.js) | [构建、验证与发布](_build/README.md) |
| 选角、地图与模式 | [runners.js](runners.js) · [selections.js](selections.js) · [run-guide.js](run-guide.js) | [交互规范](_build/interface.md) · [字体](_build/font.md) |
| 暂停与玩法教学 | [pause.js](pause.js) · [lessons.js](lessons.js) · [tutorial.js](tutorial.js) · [gestures.js](gestures.js) | [逐条演示与验证](_build/interface.md#暂停与教学) |
| 水陆玩法 | [surf.js](surf.js) · [tide.js](tide.js) · [sea-assets.js](sea-assets.js) | [海滩与人鱼](_build/sea.md) |
| 室内泳池 | [swim.js](swim.js) · [swim-duel.js](swim-duel.js) · [swim-replay.js](swim-replay.js) · [swim-home.js](swim-home.js) · [swim-stage.js](swim-stage.js) · [swim-audio.js](swim-audio.js) · [swim-camera.js](swim-camera.js) · [swim-qte.js](swim-qte.js) · [swim-icons.js](swim-icons.js) · [swim-lesson.js](swim-lesson.js) · [butterfly-art.js](butterfly-art.js) · [dolphin.js](dolphin.js) · [natatorium.js](natatorium.js) | [蝶泳](_build/swim.md) |
| 滑雪与演出 | [snowboard.js](snowboard.js) · [snow-park.js](snow-park.js) | [雪场](_build/snow.md) |
| 自定义角色与名字 | [self-editor.js](self-editor.js) · [self-runner.js](self-runner.js) · [player-name.js](player-name.js) | [名字和照片](_build/interface.md#名字和照片) |
| 战报、挑战与回放 | [summary.js](summary.js) · [challenge.js](challenge.js) | [挑战服务](_worker/README.md) |
| 好友房 | [rooms.html](rooms.html) · [lobby.js](rooms/lobby.js) | [房间服务与赛道](_rooms/README.md) |

修改后从[开发流程](_build/README.md)开始验证。单人主包、雪场专属舞台、自拍编辑器和房间赛道有各自的构建入口，勿手改生成文件。
