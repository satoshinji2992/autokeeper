# 模组格式

一个模组是一个目录：

```text
modules/<id>/
  module.yaml        标题、年代、背景、钩子、真相、守秘人须知、开场、标记、起点、插件列表
  places.yaml        地点（locations）
  people.yaml        NPC、怪物、预设调查员、车卡规则（npcs、creatures、pregens、creation）
  clues.yaml         线索、物件、手稿、手绘题（clues、items、handouts、sketches）
  story.yaml         事件、结论、结局、大场景、开局演出（events、conclusions、endings、showcases、prelude）
  situation.yaml     局面：人物关系、各人的打算、伏笔、私人牵连、插件清单、前史（relations、agendas、foreshadow、ties、mechanics、history）
  art/places/<键>.jpg   场景照片和原作场景图（也支持 png、jpeg、webp）
  art/people/<键>.jpg   人物头像
  art/items/<键>.png    手稿、地图、封面和其他图
  art/ascii/<键>.txt    ASCII 图（只用可打印 ASCII；场景 ≤56×14，头像 ≤18×7）
  art/ascii/<键>.color  同形状的配色蒙版，每个字符一个颜色键，“.”为默认色
  art/credits.yaml      每张图的来源与授权，按图片键记；AI 生成的写“AI 生成（Codex image_gen）”这样的来源和所依据的原图
  plugins/<id>/manifest.json  插件名称、版本、能力、动作与可执行测试
  plugins/<id>/plugin.py      自定义规则代码，独立进程执行
  source/            本地原书、所选页的文字和图、审读和验收记录
```

几个 YAML 文件读进来时合并成一个模组，字段放错文件也能读。只有一个 `module.yaml`、图都平放在 `art/` 下的小模组也能直接读，手写一个小模组不必拆文件。导入、创作和升级时，每个顶层字段只写一次。程序会在校验通过后整理文件。

编译得到的技能包、知识库和图片缓存都放在模组目录外。技能包可能包含完整原书和审读记录，分享前请检查其中的资料。

完整字段见 [`module-schema.json`](module-schema.json)；格式样例见 [`examples/module/`](../examples/module/)，演示常用字段的写法（仅供参考，未列出所有字段）。



## 主要字段

| 字段 | 说明 |
|---|---|
| `title` / `subtitle` / `era` / `public_setting` / `players` / `duration` / `source` | 选模组时展示的标题、年代、公开背景、人数、时长和出处。`era` 写原作年代，如 `1922 年`。未发现的地点和幕后关系只写在守秘人使用的 `setting` 中 |
| `system` | 默认 `CoC7`。其他体系须在 `plugins` 中列出唯一匹配的共享规则包。属性、技能基础值、专攻和核心规则说明见[编译时选择规则体系](#编译时选择规则体系) |
| `hook` / `opening` | 玩家已知的来意 / 守秘人开场素材；开场素材融入一次叙述，不重复朗读 |
| `opening_people` | 开局全桌已经认识的在场 NPC 的 id 和称呼。新模组必须写，没有就写 `{}`。见[开局与日常](#开局与日常) |
| `opening_places` | 除起点外，开局全桌已经听说过的地点 id 和当时的称呼，例如 `{office: 报社}` |
| `truth` / `keeper_notes` | 只给守秘人看的真相和跑团建议 |
| `cover` | 无剧透的原作封面图片键；选模组时显示 ASCII 预览，不作为开局场景 |
| `plugins` | 规则包和模组插件的 id 列表。模组插件放在 `plugins/<id>/`，共享规则包由程序提供。YAML 中不能填写运行时的 `extensions` |
| `start` / `start_time` | 起始地点 id 和时间（如 `D1 14:00`） |
| `locations` | 地点：`read_aloud`（读给玩家）、`keeper`（幕后资料）、`features`、`art`；`public: true` 表示可问路找到的公共地标；`within` 填外层地点 id，表示确实在它里面（书房在宅子里、陵墓在公墓里），地图上画在外层地点里，可留空，包含不代表连通；`scene_root: true` 是独立主持区域的边界（同一建筑的房间共用一位守秘人）；`entry` 只给没人站得进去的容器（楼层、整栋楼）填，指向进门落脚的房间；`looks` 是剧情变样后的场景图；`views` 是同一个地点的另外几张图（见下文）；`weather` 是画面上的天气与光（最多两种，不写就没有）；`outdoors`（是否露天、雨雪落不落得到）和 `ground`（地图上周围的地面：`graveyard`、`water`、`woods`、`fields`、`street`、`building`）按原文填写，游戏里不再按名字猜；`chase` 是从这里起跑的追逐沿着跑的路（见[战斗与追逐](#战斗与追逐)） |
| `locations[].exit_label` / `visible_places` | `exit_label` 是从相邻通路可见的出口短称，如“铁门”，留空按出口编号显示。`visible_places` 是抵达这里即可认出的地点 id 和称呼，如 `{tower: 钟楼}`。能看见出口不等于知道目的地真名 |
| `locations[].map_area` | 跨城市或独立区域调查时，填玩家可以看到的地区名。同地区的地点共用一张地区图，房间沿 `within` 继承最近的地区名。为各地区的最外层地点填写即可。单地区模组可留空。地区之间的移动仍由原有通路决定。 |
| `area_maps` / `area_coordinates` | `area_maps` 按地区名保存独立的室外地图，格式与 `geography` 相同。`area_coordinates` 为现实地名指定 WGS84 坐标，顺序为经度、纬度。 |
| `map_sources` | 地图编译使用的原图。每项填写 `image` 图片键，可附 `caption` 原图标题。室外分图填 `area`，室内图填 `building` 地点 id，两者都留空表示全局室外图。 |
| `passages` | 地点之间唯一的连通资料：`a` / `b` 两端（实际地点，不填容器）、`kind`（`road` 道路、`door` 门、`stairs` 楼梯、`corridor` 走廊、`opening` 门洞）、`minutes` 普通经过的分钟数（室内几步写 0）、`one_way`、`gate`（有门才写初始的 `open` / `locked` / `blocked`，开团后的状态只记在本局记录里）、`perception`（隔门能否听见看见的依据）；`secret: true` 是须发现才知道的暗门密道，`found` 写发现条件 `clue:线索id` 或 `flag:标记id`，没写就由守秘人登记或从另一端到过才算发现；`opens` / `closes` 写这条路什么时候通、什么时候不通，见[有条件的通路](#有条件的通路opens--closes)。见下文[建筑内部与平面图](#建筑内部与平面图) |
| `geography` | 全镇地图：地图地点的位置和图样、路、地形、无名房屋、标题和比例尺（见[全镇地图](#全镇地图geography)）。可用 `upgrade 模组 --only geography` 整理 |
| `plans` | 建筑平面图：`building`、`floors`（每层 `name`、`level`、`rooms` 的 `place`，大小 `size`，建筑本身那一间可写 `label`）、`basis` 依据，`layout` 是房间、门窗、楼梯、陈设的位置和四面朝向（见[平面布局](#平面布局layout)）。可用 `upgrade 模组 --only interiors,floorplans` 整理 |
| `npcs` | NPC：人设、`knows` / `secrets` / `lies`、能说出或交出的 `clues`（他说的、交出的，和他亲身知道、能转述的）和对应的社交门槛 `gates`、`portrait`、变样头像 `looks`；`important: true` 标出重要 NPC（最多 6 个），他们有自己的目标和打算，调查员不在时也会行动；会动手的人在 `stats` 写战斗数值、`attacks` 写攻击；`called` 是调查员还不知道他是谁时的叫法；`perceived_by` 标出只有部分人感知得到的人物（幻象、亡魂），见[只有部分人感知得到的人物](#只有部分人感知得到的人物perceived_by) |
| `creatures` | 怪物的未识别称呼 `called`、可见外观 `description`、照面时的理智检定 `sanity`、属性 `stats`、攻击 `attacks`、战斗参数 `combat`、追击意愿 `pursues`。`notes` 只供主持人参考。NPC 的战斗形态另写 `npc`，详见[战斗与追逐](#战斗与追逐)。`perceived_by` 同 NPC |
| `items` | 重要物品的 `id`、`name`、外观 `description`、地点 `where`、持有者 `owner`（可空）、配图 `art`。携带方式、数量、状况和隐藏标记分别用 `equipment`、`quantity`、`status`、`hidden`。武器数值写入 `weapon` |
| `clues` | 线索：在哪找到（`where` / `feature`）、出自谁（`npc`）、检定（`check`）、支持结论（`points_to`）、关键性（`core`）、理智损失、附带手稿；`requires` 列出必须全部满足的前置线索 id 或 `flag:标记`，引擎会阻止提前发出；`art` 随模组保存，游戏中不单独展示。`title` 与 `text` 只给守秘人及结局复盘，游玩中由叙述、NPC 台词或手稿交代内容。见下文[线索的出处](#线索的出处) |
| `handouts` | 用 `text` 写完整文字，`paper` 选纸张样式（`letter`、`diary`、`news`、`wire`、`book`、`card`）。`images` 关联图片键，`originals` 列本地原件的相对路径。见[原作图片与信息完整性](#原作图片与信息完整性) |
| `conclusions` | 玩家需要推出的结论，校验时要求每个结论至少两条线索 |
| `flags` | 剧情标记及其含义；守秘人只会在行动真正达成含义时设置 |
| `events` | 定时（`D1 21:00`）、到达（`visit:地点`）、标记（`flag:x`）或遭遇完成轮数（`after_rounds`）触发；`where` 写实际发生地点，`move_to` 才表示事件发生时把队伍带走（被抓走、抬走、在别处醒来、穿过一道门；写法见[事件的时机与后果](#事件的时机与后果)）；`present` 写实际出场的 NPC，电话或传闻不算出场。`effects` 写原文明定的确定身体后果，`sanity` 是理智检定，`performer` / `performance` 指定 NPC 表演；`art` 是这一刻的图。`fight` / `chase` 开始袭击或追逐，`stakes` 写胜负后果，`sights` 写本次理智检定已覆盖的怪物照面 |
| `endings` | `condition` 有三种成立方式：写 `flag:x`，标记立起时按顺序判定并结束；事件的 `ending` 写了这个结局 id，事件发生时结局成立；其余写成一句话描述原作里结局成立的情形，由守秘人判断已经成立后宣告结束（引擎不会自动触发一句话的条件，也不要在里面夹 `flag:`）。`requires` 是宣告或判定之前必须已经成立的前置：实际取得的线索 id，或已声明的 `flag:` 标记（事件或守秘人能立起的）。`requires` 里拿不到的线索、没有人能立起的标记会让结局到不了，`check` 报错。`sanity_gain: 1D6` 恢复理智，`sanity_loss: 1D6` 直接失去理智，两者选其一。附条件的恢复可交给插件 `ending`，`reward` 仅供阅读 |
| `sketches` | 玩家手绘任务：`target` 写真实样子，读图员相似度过 `threshold` 时触发理智检定或线索 |
| `showcases` | 大场景：在重要节点整屏展示一张大图，每个模组 5–15 个，见下文 |
| `prelude` | 开局演出：进入游戏前播放的几幕，图和字介绍故事背景，见下文 |
| `pregens` | 预设调查员（属性用中文名：力量、体质、体型、敏捷、外貌、智力、意志、教育；规则包的体系用包清单 `serves.characteristics` 列的属性）。可带 `tracked: {插件 id: {键: 值}}`，写规则插件记在人物卡上的开局数值（如绿色三角洲的 `wp` 毅力、`breaking` 崩溃点、`bonds` 重要关系分数）：插件要在 `plugins` 里，键要是它清单 `tracks` 声明过的，`pool` 在 0 到上限、`number` 是整数、`scores` 是 `{分项名: 分数}`，否则 `check` 报错；原文没给的值不写，由插件开局自己算 |
| `creation` | 仅填写公开要求 `summary` 和是否限用预设 `pregens_only`。分配规则与配发物品由插件声明，见[车卡规则](#车卡规则creation) |

地点可用 `ascii_fallback: true` 指定手绘场景。照片缺失或无法解码时，使用 `art` 对应的 `art/ascii/<键>.txt`，可附同名 `.color` 配色蒙版。

每个 NPC 在导入编译或即兴创建时准备 `called`，作为未通名短称呼，例如“戴灰帽的青年”“白大褂男子”，20 字以内，不加“未通名的人”前缀。只写初见可见特征或当时明确可知的职务，不写姓名、秘密身份和待调查事实。对话、地图与联机统一显示“未通名的人（短称呼）”，战斗的按钮和行列只显示短称呼本身；已经介绍过的名字按各玩家的知情记录显示，电话接触不提供尚未见过的外貌。

调查员的 `known_locations` 是本人背景明确熟悉的地点 id 列表，必须引用 `locations`。根据原文或明确背景填写本人家、工作地点、已知亲友地址；没有依据时留空，不按姓名猜地点。它只说明本人知道地址和路线，不标记本局到访，不解锁现场正文、线索或插图，也不向其他席位公开。

材料图片在 `art/credits.yaml` 中标记 `purpose: document`。在编译工作区根目录，可从 `autokeeper.module.materials` 导入 `copy_image`、`crop_page`。用 `from pathlib import Path` 引入路径，再设 `root = Path(".")`。按素材选用下列方式。

- `copy_image(root, "source/images/map.png", "map", purpose="document")` 保留已提供的内嵌原图。
- `crop_page(root, 3, "map", (0, 0, 0.5, 1))` 从工作区第 3 页的高清图裁出左半幅，保存为 PNG。只可使用实际提供的选页高清图。四个坐标从左上角起算，依次为左、上、右、下，取值 0 到 1。

裁切时避开守秘人旁注。没有高清页图时优先找内嵌原图，不把 `source/pages/` 的低清预览当原件。

联机原件支持 PNG、JPEG、WebP，单张不超过 16 MiB、6000 万像素，接收端保留原字节与格式。多张材料随同步消息分段传输并校验，单次消息上限为 512 Mi 个字符。不要以有损缩图冒充原件；超限材料应另行提供原始附件。

事件的 `when` 可用 `&`、`|` 和 `!` 组合现有条件，如 `flag:watching & hour:0-6`；`where` 是实际发生地点，异地事件只记录世界变化，不把调查员带到现场。`check` 是触发后仍须通过的检定，每游戏日最多尝试一次。

`advance_to: '20:00'` 表示在场经历事件后，世界时间至少推进到当日 20:00；`'D2 08:00'` 则指定游戏日。已经过了目标时刻就不倒退。用于原文明写的昏迷到夜间、长时间探索等经过，不从正文推测时钟。目标先保存，再按正常时钟流程处理日界、NPC 和日程；断线恢复不会重复加时。异地事件不跳过玩家的时间。原作只给“夜间”而补具体钟点时，应注明补充。

## 建筑内部与平面图

只有会影响玩法的空间才分成房间：分头行动、人物在不在场、上锁或隐藏的通行、私下交谈、不同的调查和明显不同的画面。桌子、药柜、床铺仍写在 `features` 里。原有地点保留为建筑的主厅（进门处），房间写成 `within` 这栋楼的新地点，房间之间用 `passages` 连通。

```yaml
locations:
  - {id: church, name: 埃斯内尔的教堂, scene_root: true, read_aloud: …}
  - {id: church_vestry, name: 圣器室, within: church, read_aloud: …}
  - {id: church_cellar, name: 教堂地下室, within: church, read_aloud: …}
passages:
  - {id: church__church_vestry, a: church, b: church_vestry, kind: door}
  - {id: church_vestry__church_cellar, a: church_vestry, b: church_cellar, kind: stairs, secret: true, found: clue:c_trapdoor}
plans:
  - building: church
    basis: 原文写明圣器室和地下室；楼梯位置为 AutoKeeper 补充
    floors:
      - {name: 一层, level: 0, rooms: [{place: church, label: 礼拜堂, size: large}, {place: church_vestry, size: small}]}
      - {name: 地下室, level: -1, rooms: [{place: church_cellar}]}
    layout: …                             # 见下文「平面布局」
```

`autokeeper upgrade 模组 --only interiors` 可请辅助工具对照原文给出房间、楼层、大小（`size`：`small` 储藏间、`medium` 普通房间、`large` 大厅）、门和楼梯，以及原文写明在哪一间的人物、物件和线索。原文没写的结构可以为通行和分头行动补上，在 `basis` 和房间的守秘人资料里注明“AutoKeeper 补充”，不添新的案情。`check` 会拒绝不在楼里的房间、同一层级的两层和引用不存在的发现条件。增减房间后，也要核对这栋楼的 `layout`。

游戏中地图（F3）在有平面图的建筑里直接显示平面图，按 P 切换全局地图，`[` `]` 换楼层。每位玩家只看到自己到过的房间和从门口看得见的房间，未发现的暗室既不画出也不留空位；房间里标出本人看到的人。只从门口看见、或只听人说起的房间画出轮廓和连着已知房间的门，里面的陈设、窗、楼梯和别的门进去才看得见。

## 平面布局（layout）

`plans` 中每栋建筑的 `layout` 定义平面图的几何布局，包括房间的位置与尺寸、门窗与楼梯的位置、可调查对象的位置与图形，以及建筑四面的外部朝向。有原书平面图时优先照图摆放。没有图时按原文描述和通路安排。

```yaml
    layout:
      rooms:                              # 每个房间一块长方形
        - {place: office, x: 0, y: 0, w: 8, h: 6}
      doors:
        - {passage: square__office, at: [0, 3], main: true}   # 正门
        - {room: office, at: [8, 4.5]}                         # 原文写到、没有通路的外门
      windows:
        - {room: office, at: [2, 6], width: 1.5}
      stairs:
        - {passage: hall__attic, form: stairs, x: 6, y: 1, w: 1, h: 3}
      fixtures:
        - {room: office, feature: 旧报合订本, label: 旧报合订本, sketch: shelf, x: 1, y: 0, w: 6, h: 0.5}
        - {room: office, label: 编辑桌, sketch: desk, x: 3, y: 2.5, w: 1.5, h: 0.8}
      sides:
        - {side: w, faces: 广场, place: square}
        - {side: e, faces: 后巷}
      basis: 照原文描述；窗和家具位置为 AutoKeeper 补充
```

- 坐标单位是米，全楼各层同一张格子：x 由西向东、y 由北向南，和全镇地图一样上北下南，所以楼上的房间叠在楼下的房间上面，平面图能摆正了放在全镇地图旁边。墙是线：两间并排时一间的东墙 `x + w` 就是另一间的西墙 `x`。
- `rooms`：楼层里每个房间一块 `x` / `y` / `w` / `h`。
- `doors`：每条同层房间之间的通路一扇，开在两间共用的那段墙上；每条通往外面的通路一扇，开在它那个房间的外墙（不和同层别的房间贴着的墙）上；原文写到却没有通路的外门写 `room`。`at` 是门在墙线上的中点，`width` 门宽（默认 1 米），`main: true` 是正门，整栋一扇，开在进门的房间。
- `windows`：`room` 和 `at`（外墙上的中点）、`width`。
- `stairs`：每条两端在不同楼层的通路一段，长方形同时在上下两层的两个房间里；`form` 是 `stairs` 楼梯、`ladder` 梯子、`trapdoor` 活板门。
- `fixtures`：每个房间的每一项 `features` 一条（`feature` 逐字照抄，`label` 是图上写的几个字），再加原文写到的家具（`feature` 留空）。`sketch` 是画成什么：`bed` 床、`wardrobe` 柜子、`shelf` 书架货架、`desk` 书桌柜台、`table` 桌子、`longtable` 长桌、`chair` 椅子、`lounge` 沙发一组、`fireplace` 壁炉、`stove` 灶台炉子、`sink` 水槽浴缸便桶、`coffin` 棺木、`altar` 祭坛香炉、`boxes` 箱子、`papers` 纸张信件、`vessel` 花瓶罐子、`piano` 钢琴、`rug` 地毯、`clutter` 成堆的杂物、`machine` 机器仪器、`plant` 花草、`mark` 墙上地上的痕迹、`door` / `window` / `stairs`（这一项就是门窗楼梯，或在门那边、楼上楼下）、`path` 小路、`person` 当作陈设写的人、`animal` 动物、`area` 房间里的一块区域、`thing` 别的。放在房间里，不挡门、不压楼梯；门外的东西（门口的狗窝、屋后的小路）写 `outside: true`，放在外墙外三米以内。
- `sides`：东南西北四面各一条，`faces` 写外面是什么，对着全镇地图上的路写 `way`（`geography.ways` 的 id），对着某个地点写 `place`。

编译时程序核对：每个房间一块且在 0 到 100 米内，同一层不重叠，楼上、地下室的房间大半叠在一层上面；每条通路有门或楼梯，同层两间的门在它们共用的墙上，外门在外墙上，正门一扇且开在进门的房间；楼梯在它连着的两个房间里，尺寸符合楼梯的几何约束；窗在外墙上、不和门重叠；每一项可调查对象都有位置，在房间里（`outside` 的在外墙外三米内），不挡门、不压楼梯，有 `label`；四面各一条，引用的路和地点存在，方向和全镇地图上一致。`autokeeper check` 将不一致项列为提醒（比如后来加了房间或可调查的东西）。

缺少 `layout`，或布局与模组中的房间、通路、可调查对象不一致时，由程序自动生成平面图：每层从进门的房间起按门的连接排布，门开在共用的墙中间，外门开在朝着它通往的地方的那面，可调查对象在房间内依次排列，没有窗；相同模组数据生成的布局保持一致。可用 `autokeeper upgrade 模组 --only floorplans` 请求整理布局。

## 全镇地图（geography）

`places.yaml` 的 `geography` 定义全镇地图的地理数据，包括地点坐标与图形、道路走向、地形、无名房屋分布、标题和比例尺。地图地点包括最外层地点，以及通过 `road` 通路连接的建筑与场所，不受地点嵌套层级影响。村庄或城区等区域标在其中心或广场；建筑内部的房间，以及仅通过门或楼梯连接外部的房间、仓库，不单独作为全镇地图地点，而由建筑平面图呈现。有原书地图时优先照图定位，否则按原文方位和通路耗时估算。

例如，一份跨地区模组可以这样指定原图。图片键对应模组 `art/` 下的文件名（去掉扩展名），楼层名称可以保留原图的叫法。

```yaml
map_sources:
  - {area: 港区, image: harbour_survey, caption: 港务局测绘图}
  - {building: ferry, image: deck_b, caption: 乙板}
area_coordinates:
  波士顿: [-71.0589, 42.3601]
```

地图编译读取每张图所属的地区或建筑。室外使用归一化坐标描绘地点、道路与地块，室内使用既有楼层、房间和通路 id 放置门窗、楼梯与陈设。玩家在 F3 看到按本人探索进度绘制的地图。希望把原图交给玩家时，将相同图片键加入相应手稿的 `images`。

室外图的 `geography.palette`（或对应的 `area_maps` 条目）和室内图的 `layout.palette` 接受同一套纸墨颜色。例如 `{paper: "#18314a", ink: "#def1f3"}` 可绘制深蓝底的工程图。纸墨留空时沿用游戏用纸。

沙地、冰面、甲板、熔岩或人工围场等形状均可用 `regions[].kind: surface` 表示。`shape` 描绘边界，`color` 使用六位十六进制颜色，`pattern` 可选平涂 `plain`、排线 `hatch`、点纹 `stipple` 或街廓 `blocks`。后者只在指定多边形内生成概略建筑。无法确定建筑外形时，地点的 `glyph` 使用中性符号 `marker`。这些符号和纹理没有通行效果，移动仍按 `passages` 裁定。

```yaml
geography:
  title: 埃斯内尔                       # 镇或地方的名字
  subtitle: 北达科他州沃德县 · 一九二一年
  minutes_across: 65                    # 从图的西边走到东边几分钟，编译时按通路分钟数和坐标算出
  places:                               # 每个地图地点一条
    - {place: main_street, at: [0.58, 0.555], glyph: street}
    - {place: cardwell_farm, at: [0.87, 0.29], glyph: ruin}
  ways:
    - {id: main_street, kind: main, street: main_street, points: [[0.44, 0.59], [0.55, 0.554], [0.70, 0.556]]}
    - {id: ratger_road, kind: lane, passage: main_street__ratger_house, points: [[0.435, 0.592], [0.41, 0.5], [0.4, 0.42]]}
  regions:
    - {kind: fields, near: brucker_farm, shape: [[0.0, 0.08], [0.11, 0.08], [0.12, 0.3], [0.0, 0.32]]}
  houses:
    - {along: main_street, span: [0.1, 0.9], density: dense}
  landmarks:
    - {name: 学校, at: [0.52, 0.5], glyph: public}
  basis: 照原书分发材料 1 换算
```

- 坐标 `[x, y]`：x 由西（0）向东（1），y 由北（0）向南（1），上北下南。图宽是高的 1.5 倍，两点距离按 √((Δx×1.5)²+Δy²) 算。
- `glyph`：`church` 教堂、`clinic` 诊所医院、`house` 普通住家、`farm` 谷仓农场、`ruin` 废屋、`shop` 邮局商铺饭馆、`public` 学校警局银行车站等公共建筑、`hill` 山丘、`woods` 树林、`graveyard` 墓地、`street` 街道广场、`other` 其他建筑、`marker` 中性定位点。
- `ways`：`kind` 是 `main` 主路、`lane` 小路、`path` 步道；`passage` 写这条路走的通路（两端在不同地图地点的通路，房间的门和楼梯不算），`street` 写这条路本身是哪个街道地点，穿镇而过的公路两样都不写，可以伸出图边。
- `regions`：`woods`、`fields`、`hills`、`water` 及自定义地表 `surface` 的范围（三到八个顶点的多边形），`near` 是它挨着、随着一起显现的地点。
- `houses`：没有名字的房子沿哪条路（`along`）的哪一段（`span`，按路长的比例）分布，`dense` 是镇中心成排的房子和店铺，`sparse` 是零星的农舍。
- `landmarks`：原书地图上标着、模组地点里没有的建筑。

编译时程序核对：每个地图地点都有坐标且在图内，推算的地点相距不少于 0.08，原图上紧邻的地点保留原有间距，每条地图通路都有一条从两端地点 0.1 以内经过的路（街道地点按它自己那条路的线算），引用的通路、地点和路都存在。`autokeeper check` 将不一致项列为提醒（比如后来加了地图地点）。

游戏中导演新增的地点不在这份数据里：它们画在相连地点旁边，原有地点不移动；位于其他地点内部的地点（有平面图的建筑里的房间除外）画在所在地点周围。没有这份数据、或它和模组对不上时，地图由程序按通路的分钟数排出来：远近照分钟数（取平方根，远处的农场不至于把镇子挤成一点），挤在一起的推开，每条通路一条直路；相同模组数据生成的布局保持一致。可用 `autokeeper upgrade 模组 --only geography` 请求整理地图。

## 事件的时机与后果

朗读、表演要求和剧情标记不代替身体记录。原文明确“当场击毙，无须掷骰”的事件，填写 `effects: [{kind: die, target: 人物id, why: 原文依据}]`。普通攻击、可能致死的危险和仍需玩家选择的结果由战斗或检定结算，不预填死亡。

只演一次的初次会面可以填 `unless_met: NPC的id`。已有会面记录时跳过。候选触发方式为“找到船或到了 04:40”时，可将找船与 `after:280` 写进同一个事件的 `when` 并以 `|` 连接。

原文写“交锋三轮后”，填写 `after_rounds: {event: 开启遭遇的事件id, completed: 3}`，不换算成任意钟点。没有其他条件时省略 `when`；有 `when` 时两项须同时成立。计数只包含实际结算完的轮次，中断恢复不重计；已归档的同源遭遇仍可满足条件，其他遭遇不算。若原遭遇提前结束且不足指定轮数，此条件不会自动满足，后续如何发展仍需另行准备。

事件发生时先提交确定后果，再展示正文与标记。涉及当前遭遇的死亡会解除控制、取消死者尚未执行的动作，并按实际局面结束遭遇。异地事件不搬运调查员，通知只送给实际见证者。

单席退场事件写一个 `flag:标记` 条件、发生地点 `where` 和一项 `effects: [{kind: retire, who: actor, condition: 退出调查, sanity_loss: 1D8, note: 本人经历}]`。实际完成相应行动后，守秘人在当拍的 `settle.scene.flags` 选择此标记。引擎只处理该席位；固定理智损失写在 `sanity_loss`，旁人观察到的反应写在 `read_aloud`，可用 `{name}` 代入退场者姓名。标记只作本拍触发使用。调查员状态可填 `退出调查`、`转化`、`失踪`、`死亡` 或 `永久疯狂`。指定 `who` 为调查员 id 时，仅该调查员本人行动可触发。

全团结局可填写 `outcome_condition`，将离场状态写入受影响的角色卡，并跳过这些调查员的生还奖励和成长。设置 `outcome_where` 后，仅作用于该地及内部房间的调查员；省略时作用于全团。终局同时封存尚未结束的遭遇及待回复选择。

### 事件带走队伍：move_to

`move_to` 是事件发生时把调查员带去别处，不是事件发生的地点（那是 `where`）。三种写法：

- 没有时刻的事件（`when` 只有 `flag:`、`at:` 这样的条件）：不写 `where`，队伍在哪都被带去 `move_to`。
- 定了时刻（`D3 18:00`）、带走在某处的人：写 `where`，那里的人被带去 `move_to`。
- 定了时刻、带走所有调查员无论在哪（被抓走、醒来已在别处、船按时开走）：写 `anywhere: true`，和没有时刻的事件一样处理，进行中的遭遇不被打断；分头行动时和没有时刻的事件一样，由经历到它的那一组被带走。

定了时刻却只写 `move_to`，带不走任何人（引擎把它当作事件发生的地方，队伍留在原地），`check` 报错；`anywhere` 同 `where` 一起写、或没有 `move_to`，也报错。事件本来就发生在某处、不带走谁，写 `where`。

## 有条件的通路（opens / closes）

通路的 `gate` 只写开局的状态（开着、锁着、堵着）。路要等某件事成立才通，在通路上写 `opens`；成立后就不通了，写 `closes`。写法和事件的 `when` 一样：`flag:标记`、`knows:players:clue:线索id`、`at:谁:地点`、`gone:谁`、`hour:22-6`、`D2 20:00`，用 `&`、`|`、`!` 连接（不写 `visit:`）。

```yaml
passages:
  - {id: hall__vault, a: hall, b: vault, kind: door, opens: "flag:lever_pulled"}      # 拉下拉杆才通
  - {id: street__gate, a: street, b: gate, kind: door, opens: "hour:22-6", closes: "flag:gate_welded"}
```

- 条件是在读通路的地方判断的：路线、走过去、追逐都按此刻的条件，`opens` 成立前一律不通，不用再改 `gate`。没有 `gate` 的通路写了 `opens` 也一样，成立前就是关着的。
- 守秘人看见这条路时，会被告知它在等什么（“`flag:lever_pulled` 成立时打开”），也知道条件说不清的理由（幻境、梦里的地方何时可达）由它裁定，可以用 `gate` 操作直接打开或关上；这样改过的通路以守秘人定的为准，不再看 `opens` / `closes`。
- 插件可以用 `flag` 效果将数值门槛转为剧情标记，例如通路写 `opens: "flag:lever_pulled"`。该标记影响全桌。门槛失效时可用同一 `key` 和 `on: false` 撤销标记，重新判断条件。已触发的事件不会因此回滚。
- `check` 的可达性推演认这些条件：写了 `opens` 的路，条件能成立就算通（标记有事件或守秘人能立、线索拿得到），成立不了就算关着；`gate.blocked` 又没有 `opens` 的路算关着，路那一头的地点、线索、事件和结局会按走不到报出来；锁着的门算能开（钥匙、技能、撬开都是守秘人在局里的裁定）。

## NPC 的对白样本

`people.yaml` 中的 NPC 可以写 `voice` 描述说话方式，再用可选的 `voice_examples` 提供最多三段台词或一问一答，保留完整的语序和节奏。平常说话、拒绝或主动请人帮忙的句子都适合。样本只供扮演参考，案情与披露条件仍写在对应的事实和线索里。

```yaml
voice: 和街坊说话随意。遇到公事，先问来由。
voice_examples:
  - “他这会儿还没来。你留个姓吧，等他进门我就替你问一声。”
  - “你帮我把门扶着就好，下面那箱别抬，它那底一提就要掉。”
```

## 只有部分人感知得到的人物（perceived_by）

幻象、亡魂、只存在于某个调查员感知里的同伴，在 NPC（或怪物）上写 `perceived_by`：`players` 是所有调查员，也可以写具体的调查员或人物 id。

```yaml
npcs:
  - id: adamson
    name: 亚当森
    perceived_by: [players]      # 或 [investigator_id]；不写，在场的人都看得见
```

- 其他人（没有列在里面的 NPC 和调查员）看不见、听不见他：NPC 自己的资料里“身边的人”没有他，联机里没有感知到他的调查员的地图、人物栏和他的台词里都没有他，他的举动不会被旁人记住或看到。
- 战斗和追逐里，没感知到他的人选不了他、打不了他；旁人也不能对他说话、交给他东西、同行或立约，守秘人这样记会被退回。
- 守秘人在每处告知在场的人时，会被明说其中谁只有谁感知得到（只在有这样的人在场时才有这一句）。守秘人得知或决定一个人其实不在场，或他让所有人都看见了，用 `perceive` 操作（`who`、`by`；`by` 留空是所有人都看得见）改记录；存档里保留。

## 线索的出处

`npc` 写线索出自的人：他说的话、交出的东西、在他身上看到的样子，或要他当场点头才拿得到的（交涉检定写进他的 `gates`）。这样的线索跟着人走：那个人（按本局的世界记录，活着、没有失踪）和调查员在一处时才拿得到，在哪都一样；`where` / `feature` 写平时在哪见到他。东西在别处找到、这个人只是指路、给钥匙或转述的，不写 `npc`，线索就在 `where` 那里。没有 `npc` 的线索在 `where` 找到。

`feature` 应说明取得发现所需接触的对象。观察尸体外表与剖检内脏是不同的行动，不能都只写“棺木”。`text` 只写此次取得的发现；成功、失败各自的结果和操作条件完整放在当地 `keeper`。`sanity` 表示取得该发现时必然进行的理智检定，失败才有的损失应留在失败规则里，避免成功后也结算。

NPC 的 `clues` 只列他能说出或交出的：他说的、交出的，和他亲身知道、能转述的；列着的线索他在场时也能说出。在他身上看到的样子不列：那是调查员看到的，不是他说的（变装被识破、施法的场面）；对他过心理学才看得出的照旧列进 `clues`、`gates` 写心理学，引擎当作调查员看出来的，不等他说。出自他本人（`npc` 是他）、又带 `check` 的线索列进他的 `clues` 时必须在 `gates` 写上门槛，否则他会自己说出来、检定落空，`autokeeper check` 报错。裁定员看到的「本场景可得线索」、引擎认不认一条线索、守秘人幕后简报里「还没被找到的东西」都照这些算（`module/graph.at_hand`）；和他交谈时裁定出的线索，只有他 `clues` 里的才等他自己说出来，其余的当场找到。

线索的 `text` 只写拿到时就成立的事。原文写着被问到才说的话（“如果问及此事，他会说……”）、要检定或某件事发生以后才有的事，写进那个人的 `knows`、`lies`（要交涉才肯说的，交涉检定写进 `gates`），或另写一条带检定、前置条件（`requires`）的线索，不写成无条件的事实。

线索的 `sanity` 在实际发现或 NPC 已经说出要点时结算，`mythos: 3` 表示同时增加 3 个克苏鲁神话百分点。交涉成功只是获准问，尚未说出的线索不算已得到，不能据此终局。需要听完真相的结局在 `requires` 列出对应线索。

事件可以写 `where` 指定实际发生地点；到点发生在别处的事件只进入当地世界记录，不强行移动调查员、不向异地玩家展示现场，也不扣异地调查员的理智或生命。写了 `present`、`fight` 或 `chase` 的事件演给在场的人看：到点时同一栋楼（房间用 `within` 归到这栋楼）里有调查员、却没人在事件地点，就等有人走到那里再发生；楼里没有调查员，才只记入当地世界记录。分头行动时，有地点的事件只由人在那栋楼里的一组发生，不会被时钟先走到那一刻的另一组用掉；楼里没有人的，等各组都过了那一刻再记入。`move_to` 表示实际遭遇导致的移动；定时事件若要带走人，须写 `where`（带走那里的人）或 `anywhere: true`（带走所有调查员），见[事件带走队伍](#事件带走队伍move_to)。确实会把在场者带去别处的事故需同时写起点 `where` 与结果 `move_to`，例如楼板塌陷后的坠落。`when` 除时间、`visit:` 外，可复用人物打算的条件：如 `flag:watching & hour:0-6`，`D2 08:00 & !flag:already_met`；`at:players:地点` 可约束玩家在场（任一调查员在那里即成立，分头行动时不看当前是谁在行动），`knows:players:clue:线索` 约束实际获知。条件满足后还需过检定的写 `check: {skill: 幸运}`，每游戏日最多尝试一次，失败保持待定，下个游戏日才可再试；事件发生后不重复播放。

手稿解锁代表玩家已经能阅读材料，不自动转移被观察的原物。KP 在 `scene.holds` 明确写出已取得手稿的持有场面时，系统把材料登记为证物并保存归属；只知道材料存在、尚未获得的线索，以及无实物的信息，都不能靠这个接口变成随身物品。

`autokeeper check` 会提醒：线索出自的人平时不在 `where`，也没有事件的 `present` 或打算的 `does: at:` 把他带去；定时或有条件的事件（只写 `visit:` 的除外）在某地开始袭击或追逐（`fight` / `chase`），动手的人 `location` 却已经是那里：事件之前调查员在那里就会见到他，开局就在那里时，守秘人会在开场把这次袭击提前讲成已经发生。这样的人 `location` 写袭击之前实际所在的地方或留空，由 `present` 带他出场；事件只写在场（`present`）、本来就待在那里的人不算。

## 剧情变样（looks）

原文写明某个地点或人物会明显变样（被烧毁、被淹、受伤、死去），而且有标记表示这件事发生了，就在那个地点或 NPC 下写：

```yaml
looks:
  - when: flag:church_burned        # 标记成立后换图
    change: 礼拜堂烧成焦黑的空壳，屋顶塌了一半
    art: church_burned              # 可省，默认 <原图键>_<标记>
```

如果指定了变样图的图片键，请把对应图片放进模组，例如 `art/places/church_burned.jpg`。昼夜不用写，画面按时间自动调光。每个地点或人物一般最多两种，全模组最多 6 处（伏笔步骤的变样图也算在内）。关联伏笔步骤标记的变样图不在导入时生成，而在前一步骤触发后准备，参见[伏笔](#局面situationyaml)。

### 背景差分：时有时无的样子

地点的图还可以有「状态成立时才用」的差分：某人在场时停着的车、摆开的货摊、找到线索以后墙上露出的符号。`when` 写状态而不是单独一个标记，状态成立时场景换成差分，不成立就换回原图：

```yaml
looks:
  - when: at:erie:main_street       # 埃里在主街时
    change: 街角停着一辆卡车，车斗里并排两口盖好的木箱
  - when: knows:players:clue:c_wall_symbol
    on: cardwell_wall               # 可省：哪张图的差分，留空是地点本身的图，也可以是下面 views 里的一张特写
    change: 剥掉墙皮的地方露出一个用火烧在木头上的怪异符号
```

状态用条件语言：`at:人物:地点`、`knows:players:clue:线索`、`hour:22-6`、`flag:标记`，`&` 连接；不写某一刻的时间。差分照原图画，只加上变化，构图不变。随模组提供的差分放在 `art/`。几种状态同时成立时（卡车和人群）用一张图，从已经画好、最接近的那张往上加缺的部分，画好之前先显示最接近的那张；这一局里地点已经永久变样（烧毁）的，差分照变样后的图重画，只属于这一局。人物的脸由场景角上的小像显示，差分里不画人。可用 `upgrade 模组 --only variants` 请求补充。

## 一个地点的几张图（views）

场景区默认放地点自己的图（`art`）。同一个地点还可以有最多 4 张别的图：

```yaml
views:
  - key: shufang_2              # 图片键，art/places/shufang_2.jpg
    label: 书桌与窗              # 拍的是哪儿
    features: [写字台]           # 调查员查看写字台时换成这张；不对着具体东西就不写
    prompt: 窗下一张旧写字台，抽屉半开，散着纸   # 给找照片和画图用，不写人名和剧透
  - key: mudi_3
    label: 夜里的墓地
    time: night                  # 夜里到这里时默认放这张
```

行动对着的东西名字里有 `features` 里的一项，场景就换成那一张；转去对别的东西做事、和人说话时换回来，等待和闲逛不换。只有名字完整出现才算：查看“陵墓”不会换成对着“陵墓内部”的那张。事件的 `art` 和这里一样放在场景区，下一次行动后换回。

可以自己把图放进 `art/places/` 并在这里登记；也可用 `upgrade 模组 --only closeups` 请求按原文给值得单独看一眼的东西（地下室里的香炉、剥落墙皮的墙面）补上特写，画面只写走近时一眼看得见的，找图和画图同地点的图一样（`prompt` 给找照片用）。这里有一条线索、找到以后画面会不一样的，同时写一条挂在这张特写上的差分（`on`，见上面的背景差分）。守秘人也能把这些特写当作可呈现的图展示。

## 局面（situation.yaml）

模组写的是局面，不是剧情：谁想要什么、彼此怎样、没人插手时事情会怎么发展。不分幕，也不预设调查员会怎么走。

```yaml
relations:                      # 冲突图：谁怎样看谁，开局就在本局的世界记录里
  - a: jefferson                # NPC id
    b: douglas                  # NPC id，或 players 表示调查员们
    kind: 恐惧
    value: -55                  # -100..100
    why: 深夜在墓碑旁见过人影，认定是老金博尔的鬼魂
agendas:                        # 重要 NPC 的打算：调查员不在时照着做
  - npc: douglas
    goals: [在出口封死前把剩下的书搬走]
    steps:
      - id: take_books
        text: 等屋里人睡熟，从书房松动的窗户翻进去，抱走几本书
        when: D2 23:00          # 到这个时间去做；也可以写条件 flag:标记、at:谁:地点、gone:谁、hour:22-6（几点到几点），& 连接
      - id: seal
        text: 天亮前抱着书回到隧道，和食尸鬼们一起封死出口
        when: D3 05:00
        does: at:douglas:suidao & flag:douglas_escaped   # 做成以后实际成立的事：到时直接照做，不用模型
      - id: greet
        text: 地下撞见调查员时先问好，对方不动手就领他们看自己堆书的角落
        meet: true              # 见面时的反应：调查员在场时由他自己演，不在幕后想；不写 when 和 does
        once: true              # 只做一次（应门、安顿行李），演过就算完成；一贯的态度写 false
        source: c_douglas_truth # 依据：原作哪里写到（地点、线索、NPC 的 id，或 真相、守秘人须知）；推出来的写 补写
  - npc: jefferson
    steps:
      - id: take_bribe
        text: 收下酒，态度松动，说出深夜在墓碑旁见过人影
        when: flag:has_liquor
        only_if: 调查员当面把酒递给他、他收下以后；只是买到了酒不算   # 条件语法写不出的实际依据
        meet: true
        once: true
      - id: help_search
        text: 过来帮忙，在旧书桌里翻出日记
        ruling: true            # 要守秘人先裁定才发生的结果：不给人物当成见面就做的事
        only_if: 调查员在书房侦查失败后孤注一掷成功
foreshadow:                     # 伏笔候选：供守秘人判断发现方式与呈现时机
  - id: f_mud
    hint: 书房窗台外沿蹭着一道干了的湿泥
    where: shufang
    pays_off: k_not_burglar     # 最后指向的结论、事件或结局
    when: hour:17-20            # 可选：端倪只在这个时候才有（傍晚的声音、夜里的灯），写法同下面步骤的 when；不写表示无额外时间条件，不代表到场即发现
    stages:                     # 可选：端倪后续的变化，按先后排，每次采用一步
      - hint: 窗台外沿的泥印多了一道，还是新的
      - hint: 窗框上多了几道指甲的划痕
        when: D2 18:00          # 最早什么时候露出：时间、hour:17-20（每天这个时段），或 flag:标记；不写表示无额外时间条件
        where: shufang          # 在别的地点露出时写那个地点；不写就是伏笔原来的地点
        flag: window_scratched  # 可选：露出时设上的标记（要在 flags 里声明），配合地点的 looks 换场景图（那张图前一步露出时才画）
ties:                           # 私人牵连：导演开局改编时按调查员背景挑着用
  - id: t_grave
    hook: 调查员小时候在这片公墓给祖父上过坟
    place: mudi
    fits: [意义非凡之地]
history:                        # 前史：开局以前发生过、至今还在起作用的事，按先后
  - when: 五年前
    text: 道格拉斯在墓地读书时结识了一头食尸鬼
    who: [douglas]
    where: mudi
    known_by: []                # 另外还有谁知道；牵涉的人本来就知道
mechanics:                      # 引擎自己不管、要插件来管的规则
  - name: 最后一夜
    rules: 道格拉斯只剩今晚能回来取书……
    plugin: ""                  # 写好的插件 id；没写就留空，导演看得到这条
    runs: 守秘人                 # 谁执行：核心规则、插件（填 plugin）、守秘人（临场裁定）；留空时有插件算插件，没有算守秘人
```

伏笔是主持准备资料。调查员到达 `where` 后，当前步骤会作为尚未发现的候选交给守秘人；到场、时间条件成立或候选被读取，都不会自动向玩家展示。守秘人结合玩家行动和现场判断是否发现、是否需要调查或检定，再在定案中采用并交代实际所见。没有采用的步骤保留，之后仍可在同一地点发现，不要求先离开再返回。

`when` 表示最早可采用的条件，不是自动披露指令。采用时保存具体步骤和接收者的呈现安排；存档的 `signs` 记录已采用到第几步，中断重试沿用原定案，不重复推进。后续步骤同时提供上次采用的内容，供守秘人描述变化。步骤写了 `flag` 的，采用时设置该标记，相关事件与地点 `looks` 按现有流程执行。

伏笔步骤的变样图不提前画：导入和 `autokeeper art fetch` 跳过挂在步骤标记上的变样图，开局也不画。前一步（或第一次的端倪）露出时，游戏才照这个地点此刻的图在后台画下一步的图，后续采用时可直接使用；画好的图先收着，标记成立时才换上，到时还没画完就先用原来的图，画完再换。每张图一局只画一次（存档的 `looks` 记着），没画成的到标记成立时照常再画。不能用 AI 画图、关了 AI 画图或这一局能画的图已经用完时不画，场景照旧用文字交代变化。调查员一直没遇到的伏笔不花一张图。

`autokeeper check` 核对步骤的地点、标记和 `when`，挂在步骤标记上的变样图要写在地点的 `looks` 里，不能写在 NPC 上。可用 `upgrade 模组 --only foreshadow` 请求整理伏笔和后续步骤。某一步的变化在场景图里看得出来（画里多了一个人影、天花板上的水渍又大了一圈），而那个地点有自己的图（`art`），就给这一步设一个标记 `sign_<伏笔 id>_<第几步>`（写进 `flags`，注明露出时由引擎设置），在那个地点的 `looks` 里挂上这一步的变样图，只写 `change`，不写 `art`；每个地点最多两种，全模组最多 6 处，画面上看不出来的步骤不设。补写同样按原作条件核对，复核拿掉的步骤只去掉那一步，连同它的标记和变样图。

打算的每一步分清三种东西：人物已经知道的事写进 NPC 的 `knows`；见面时可以这样演的写 `meet: true`，是素材不是剧本；要守秘人先裁定（某次检定、孤注一掷的结果，调查员的具体做法）才发生的写 `ruling: true`，它不进人物的打算，只在条件到了、人物在场时出现在守秘人的幕后简报里（「要你裁定以后才可能的」）。条件写实际成立的依据：`has_liquor` 只说明调查员有酒，`learned_telescope` 只说明调查员知道了；要等对方当面递酒、有人报告的，能用条件写的用条件（`owner:物件:他`、`knows:他:事实`，线索找到以后用 `knows:players:clue:线索id`），写不出的写进 `only_if`，人物读到的这一步会带上「只在……时才这样」。`once: true` 的见面反应演过一次（回应里的 `played`）就算完成；`once: false` 是一贯的态度，一直留着，写明碰上了才带出；没标的照旧演过就完成。

写了 `agendas` 的 NPC 自动算重要 NPC（每局最多 6 个）。打算的每一步可以写 `does`：做成以后实际成立的事，用 `&` 连接——`at:他自己:地点`（他去哪）、`owner:物件:持有者`（东西到谁手里）、`flag:标记`（剧情标记，可以是某个结局的标记）、`gone:谁`（死了或不见了）。写了 `does` 的步骤到时直接照做，不用调用模型；发生在调查员眼前的会等守秘人来演，立起的标记照常触发挂在上面的事件和结局。没写的步骤到时由重要 NPC 自己决定怎么做。见面时的反应（应门招呼、领人去看、被问到时怎么说）写 `meet: true`，不写 `when` 和 `does`：它是人物资料，调查员在场时交给 NPC 自己演，不在幕后叫醒人物；要他自己在幕后去做的写 `meet: false` 或不写。可用 `upgrade 模组 --only meet,agendas` 请求整理见面反应和人物的打算。

可用 `upgrade 模组 --only present` 对照原文整理事件的 `present`。只填写当场出现在调查员眼前的 NPC。

## 战斗与追逐

战斗与追逐由引擎逐轮结算。模组写明人物、装备、路线和胜负后果。检定使用本局规则体系，插件可处理已声明的判定或响应实际受伤等事件。

物件直接填写武器数值，名称自由。预设调查员在 `weapons` 中以 `inventory` 内唯一的物品全名为键。枪械要分别记录余弹或卡壳时，给每件实物独立的 id。开局后，武器状态跟着实物转移。

```yaml
inventory: [旧手杖, 车票]
weapons:
  旧手杖: {skill: 格斗(斗殴), damage: 1D6+DB}
```

```yaml
items:
  - id: pocket_revolver
    name: 象牙柄左轮
    description: 握柄上有一道旧裂纹。
    where: office
    weapon: {skill: 射击(手枪), damage: 1D10, firearm: true, capacity: 6, loaded: 4, volley: 3}
```

枪械须填容量与实际装弹数。省略 `spare` 时按常规备弹处理，装填消耗行动。限量时填非负整数，0 表示没有备弹。随身物品首次作为武器使用时，守秘人可当轮补判并存入该物品。现场临时抄起的物件只在这场遭遇可用。

```yaml
creatures:
  - id: coil
    name: 齿轮背后的藤               # 守秘人的叫法
    called: 缠在齿轮上的东西          # 调查员认出它以前的叫法：只写看得见的样子，不写学名、真名和真相；留空用 name
    description: 缠在齿轮背后、还在动的东西
    sanity: 1/1D6                    # 第一次照面时的理智检定
    stats: {生命: 9, 敏捷: 60, 力量: 70, 体型: 50, 闪避: 30, 移动: 7}
    attacks:
      - {name: 缠绕, skill: 格斗(斗殴), value: 45, damage: 1D4+DB, natural: true}
    combat: {armor: 2, guns_halved: true, regen: 1, per_round: 2}
    pursues: false                    # 调查员逃跑时追不追；看情形就不写
  - id: douglas_ghoul
    name: 食尸鬼道格拉斯·金博尔
    npc: douglas                      # 这张卡是 NPC douglas 打起来的样子：同一个人，一条命、一个位置
npcs:
  - id: warden
    called: 楼梯口打盹的老人           # 调查员还不知道他是谁时的叫法，只写看得见的样子
    stats: {力量: 60, 敏捷: 50, 生命: 11, 闪避: 25, 格斗(斗殴): 45}   # 会动手的人才写；空着按普通人
    attacks:
      - {name: 拳击, skill: 格斗(斗殴), value: 45, damage: 1D3+DB, natural: true}
      - {name: .38 左轮, skill: 射击(手枪), value: 40, damage: 1D10, natural: false,
         firearm: true, capacity: 6, loaded: 4, mechanism: revolver, impale: true}
locations:
  - id: office
    chase:                            # 从这里（和它里面的地方）起跑的追逐沿这条路跑，4–12 段
      - id: office_stairs
        name: 报社的楼梯
        look: 楼梯上也堆着一捆捆旧报
        place: office                 # 这一段在哪个地点里；跑进去就算到了那里
        obstacle:
          kind: hazard                # 险阻：边跑边过，失败耽搁、可能受伤，人还是过去了
          what: 堆着报纸的楼梯
          skill: 敏捷
          harm: 1D3
          methods:
            - {id: run, label: 冲下去, skill: 敏捷}
            - {id: slide, label: 顺着扶手滑下去, skill: 攀爬}
      - id: office_door
        name: 报社大门
        place: office
        obstacle:
          kind: barrier               # 路障：过了检定才过得去
          what: 锁上的大门
          skill: 锁匠
          hp: 15                      # 打得破的写耐久，照规则书
          methods:
            - {id: pick, label: 撬锁, skill: 锁匠, opens: true}   # 成功后门开了，后面的人直接过
            - {id: shove, label: 撞开, skill: 力量, opens: true}
      - id: lamp_street
        name: 去广场的街
        links: [back_alley]           # 岔路：从这一段还能去哪几段
      - id: fog_square
        name: 雾里的广场
        place: square
        exit: true                    # 跑到这里就脱身；也是这条岔路的尽头
      - id: back_alley                # 出口后面的段不接着出口，由 links 连过来
        name: 报社后巷
        exit: true
events:
  - id: e_coil
    title: 藤扑了出来
    when: flag:gears_opened
    text: 门一开，藤就扑向离它最近的人。
    sanity: 1/1D6
    sights: [coil]                    # 这次理智检定就是看见 coil 的那一次，照面时不再另扣
    fight: [coil]                     # 当场动手的：调查员在场、还能行动就打起来，下一次输入就是第一轮
    surprise: party                   # party 调查员被偷袭，foe 对方毫无防备
    stakes:                           # 这场打斗的胜负会带来什么
      - when: down:coil | ended:won
        flags: [coil_cut]
        note: 藤被砍断，齿轮又能转了
      - when: ended:fled
        flags: [tower_lost]
```

- **怪物** `stats` 的键用中文：力量、体质、体型、敏捷、意志、生命（`HP` 也认）、移动、闪避，还有追逐里用得着的侦查、潜行、攀爬、跳跃、聆听。生命和敏捷一定要写，没写的按力量、体质、体型各 60、敏捷 50 算。
- `attacks` 一项一种。`name` 是称呼，`skill` 用本桌技能，`value` 为使用者命中率，`damage` 填伤害骰式。`natural: true` 是天生攻击，不能被缴械。其他攻击对应实物，移交后，受让人使用自己的技能值，物品的伤害、余弹和卡壳状态随之移交。不同形态的同一件武器只能有一份数值，命中率可分别写。
- 枪械须填 `firearm: true`、容量 `capacity`、已装弹数 `loaded`。仅在明确限制备弹时填 `spare`，零表示没有备弹。`impale` 是贯穿，`range` 是基础射程。枪械可写 `shots`、`volley`、`mechanism`、`loading` 和 `malfunction`。`facts` 供模组或主持人登记规则包参数，联机玩家带入的卡不能自行加这些参数。
- `combat` 明写 `armor` 护甲、`guns_halved` 枪伤减半、`regen` 每轮恢复量、`knockout` 空手击晕阈值、`per_round` 每轮攻击次数、`swarm` 群体。`build` 和 `db` 可覆盖体格和伤害加值。移动填 `stats.移动`。`notes` 留给守秘人，追不追写 `pursues`，交由现场裁定则留空。
- `called` 是给玩家看的叫法：怪物的名字常常就是剧透（《追书人》的食尸鬼就是失踪的叔叔），在调查员认出它以前，屏幕和叙述用 `called`。
- **一个人一条命**：怪物卡就是某个 NPC 变成的样子时（《追书人》的 `douglas_ghoul` 就是 `douglas`，《冬雪之下》的 `erie_entity` 就是 `erie`），写 `npc: <NPC id>`。打起来是同一个人：生命、位置、伤势只有一份，事件和安排里写哪个 id 都指他；怪物卡上写了的数值（攻击、闪避、生命）照怪物卡，没写的（跳跃、攀爬、侦查、智力）用这个 NPC 自己的。一个 NPC 只能有一张这样的卡。
- **NPC** 的 `stats` 写属性、生命、移动、闪避和武器技能。持有实物可写 `attacks`，也可填 `items` 下的 `owner` 和 `weapon`。同时填写时同名物品的武器数据必须一致。技能值和 `look` 不授予武器。
- **追逐路线** 只给最可能发生追逐的地方写：怪物的巢穴、它够得着的户外、原文写到有人逃跑或追赶的地方。没写路线的地方，追逐沿世界地图上的地点和出口跑。
  - 事件用 `chase` 指定追逐对手。固定起点时填 `chase_start: [1, 3]`，先追者、后逃者，从 1 编号。两项都要在主路线内且可达。先按 `move_to`，没有时按 `where` 确定实际抵达地点。未发起追逐的事件不填。
  - 每段写 `id`（英文小写加下划线，别和地点 id 重名）、`name`、一句 `look`，`place` 写它在哪个地点里。追逐跑进这一段，人就到了那里。
  - 段与段连成一张图：一段接着列表里的下一段；`links` 写从这一段还能岔去的段（段的 id 或名字）；`exit: true` 的段跑到就脱身，它也是一条岔路的尽头，列在它后面的段不接着它，要由别的段的 `links` 连过来。
  - 附近地点的路线经过同一处时用同一个 `id`、同样的写法，引擎把起跑地点和两个出口以内的地点的路线按 id 合成一张图（《追书人》的金博尔家、公墓、陵墓和隧道就是一张图：从屋后的小路一直能跑进地底的岔路）。
  - 大约一半的段有一处 `obstacle`，照规则书分清两种：`hazard` 险阻边跑边过，失败耽搁、可能受伤，人还是到了下一段（矮墙、矮栅栏、灌木丛、泥地、湿滑的台阶）；`barrier` 路障不过检定就过不去（高墙、锁着的门、深沟、钉死的窗）。
  - `methods` 写过它的几种办法（最多 4 种），各有 `id`、给玩家的按钮 `label`、用的 `skill`（跳跃、攀爬、敏捷、力量、闪避、锁匠、游泳这类技能或属性）和难度；路障的办法成功后就打开了、后面的人直接过的写 `opens: true`。`skill` 写最常用的那一种；不写 `methods` 就只有它一种。
  - `harm` 是失败时受的伤，骰子式（`1D3`、`1D6`），照规则书的其他伤害表：摔一跤、撞一下 1D3，火、狗咬、摔到草地 1D6；只耽搁不受伤就不写。
  - 打得破的路障写 `hp`，照规则书的耐久表：室内门或薄围栏 5，普通后门 10，坚固的外门 15，9 寸砖墙 25，大树 50；打不破的和险阻不写。
  - 只写那里和周围真有的东西；追逐时玩家会看到跑过和看得见的路段，不写线索和秘密。
- **事件里写定的袭击** 只写原文明说这件事发生时就扑上来、开枪、动手的；要看调查员怎么做才动手的不写，由守秘人临场判。正在打的战斗里，新来的对手加入进去；追逐中不另开打斗。一开始就是追逐的写 `chase`（追或逃的人或怪物）和 `chase_party`（调查员是逃还是追，留空算逃）；写了 `fight` 就不写 `chase`，打起来以后调查员逃跑，会追的对手自己会追。
- **胜负后果**（`stakes`，最多 4 条）：写了 `fight` 或 `chase` 的事件，原文写明的每种收场一条。`when` 用条件写：世界的 `flag:标记`、`at:谁:地点`、`gone:谁`，加上遭遇的 `down:谁`（倒下）、`dead:谁`、`escaped:谁`（脱身）、`caught:谁`（被抓住）、`surrendered:谁`，谁写 NPC、怪物、预设调查员的 id 或 `players`（调查员一方）；`ended:` 写整场怎么收场：`won` 赢、`lost` 输、`fled` 逃了、`escaped` 脱身、`caught` 被抓、`parley` 谈和、`surrender` 投降、`dispersed` 散了。`&` 表示且，`|` 表示或。遭遇收场时条件成立，就设上 `flags`（已声明的标记），挂在标记上的事件和结局照常触发。
- **照面理智**（`sights`）：怪物第一次照面要过 `sanity`。事件自己的理智检定就是看见某个怪物的那一次时（《追书人》看清倒地人影的脸、几十只食尸鬼现身），把怪物 id 写进那个事件的 `sights`，照面时就不再另扣一次；没有 `fight` 的事件也可以写。`check` 会提醒事件有理智检定、打起来的怪物又有照面理智、却没写 `sights` 的。

- **理智损失的来源**（`sanity_kind`，可选）：线索、事件、怪物、草图写 `sanity` 的地方，可以在旁边写一个自由的短词，说明这是哪一类事，给在意它的规则插件读，例如 `暴力`、`无助`、`非自然`。CoC 的核心规则不看它，不写和以前完全一样。
`autokeeper check` 校验攻击的技能、伤害、弹量和实物归属，核对路线、地段、遭遇成员、胜负条件和照面理智。`upgrade 模组 --only combat` 可整理战斗数值和追逐路线。补充的数值注明依据，不新添能力和设定。

## 开局演出（prelude）

新开一局时，片头播放和守秘人准备开场同时开始。每幕一张图，配一两句字幕，只交代时代、地点、气氛和事情的由来。按任意键读完字幕或进入下一幕，Esc 跳过片头。单机跳过后直接进入游戏，已发出的请求会继续。联机按房主的播放时长统一开场，提前跳过的玩家会在最后一张画面等候。片头结束后，已就绪的对白、检定和正文依次显示，开场结束后即可行动。

```yaml
prelude:
  - art: huochezhan
    text: 火车驶进阿诺兹堡。木站台被行李车磨出两道白痕，蒸汽散开，站外小食铺窗上蒙着热气。
  - art: jinboer_jia
    text: 托马斯请你住进空置的房间，付 10 美元，找回书，也查清叔叔道格拉斯的下落。
```

- 2–6 幕，每幕字幕不超过 80 字；`art` 可以留空。
- 图只能用开局就能公开的：封面、开场地点、钩子或背景里点名的地点、标为 `public` 的地点。
- 字幕只写玩家开局就知道的事，不能和真相、守秘人须知、NPC 秘密、线索原文有重合（检查方式同 NPC 泄密检查）。
- 可用 `upgrade 模组 --only prelude` 请求整理开局演出。没有写的模组用模组名、时代与背景、钩子拼一段默认演出。

## 大场景（showcases）

开局的氛围、突发事件、生死关头、关键地点、怪物现身、最终 boss 和每个结局，各可以写一个大场景。到了那一刻，屏幕上只剩一张大图和一行短标题；叙述在后面照常进行，按任意键、点一下或约 8 秒后自动收起，要掷骰时让路。每局每个最多出现一次。

```yaml
showcases:
  - id: sc_horde
    kind: 最终boss                  # 开场 / 突发 / 危机 / 重要场景 / 怪物 / 最终boss / 结局
    when: event:e_horde             # opening / visit:地点 / event:事件 / creature:怪物 / flag:标记 / ending:结局
    title: 细碎的脚步声              # 玩家此刻看得见的短标题，不剧透
    prompt: 月光下的墓地，几十张犬一样的脸从墓碑后面探出来……   # 画面描述，只在房主这边
    base: mudi                      # 可省：照这张原图重画；默认用触发的地点的图
    art: ""                         # 可省：模组自带的、正好合适的图
```

图按这个顺序来：模组自带的 `art`；能用 AI 画图时照参考图（`base`、触发的地点，或联网搜到的照片）重画，没有参考就照描述画；不能用就不生成，只把模组里那个地点的图或搜到的照片原样放大（联网搜索关掉时不搜）。生成的图放在 `data/cache/showcases/<模组>/`，不进模组目录，计入每个模组 100 张的额度。游戏开始后在后台一张一张提前准备，开场优先；到点还没准备好就跳过，不等。`autokeeper showcase <模组>` 可以在开局前全部准备好。`creature:` 在怪物的名字第一次出现在事件或叙述里时触发，要精确控制就用 `event:` 或 `flag:`。导演即兴时也可以加，每局最多三个，图跟着存档。

## 编译时选择规则体系

在 `module.yaml` 明写 `system`。导入或创作时先读 `input/rules.md`。内置 CoC 7 版资料在 `input/rules/builtin/`，共享包资料在 `input/rules/packs/<id>/`。`catalog.json` 列出属性、技能、别名与专攻，`example.json` 展示预设卡写法，`SKILL.md` 是核心说明。模组格式和完整样例见 `input/schema.json`、`input/example/`。

内置 `CoC7` 无需体系插件。绿色三角洲使用 `system: DeltaGreen` 和 `plugins: [delta_green]`。非默认体系必须恰好绑定一个匹配的共享规则包，缺包、匹配不唯一或缺少核心说明时先解决问题再编译。导入规则书只建立检索索引，不能代替规则包。

新增模组规则时，将新 id 追加到 `plugins`，在 `output/module/plugins/<id>/` 只交付 `manifest.json` 和 `plugin.py`。插件和清单中的 id 必须与目录名一致。接口、权限和格式见 `input/` 下的 `API.md`、`permissions.json`、`manifest.schema.json` 和 `plugin-output.schema.json`。清单须附测试，不得内嵌代码、声明体系或占用共享插件 id。在工作区根目录运行 `python -B validate.py` 自检。宿主另行检查代码、权限、沙箱测试和完整模组，全部通过后才安装。

完整升级可追加新插件，须保留原体系、插件顺序及绑定。已装插件由宿主原样补回，工作区只取得声明。修改已有模组插件请使用 `autokeeper plugin author`。局部升级 `upgrade --only` 不得增删插件、改绑定或交付插件文件。

## 车卡规则（creation）

玩家在选人时能读到的要求写进 `people.yaml`。这个区块只接受两项。未限制角色时可省略。

```yaml
creation:
  summary: 调查员都是同一所学校的学生。
  pregens_only: false
```

年龄、点数和技能规则由本局的一个插件声明。插件须填写面向玩家的 `public`。下例以 YAML 展示清单字段，实际保存为 `manifest.json`。联机时玩家得到同一套建卡规则，插件代码留在房主端。

```yaml
creation:
  age:                            # 固定年龄只写 low；写 high 是范围
    low: 10
    adjust: false                 # 规则书的年龄调整（教育增强、扣减、外貌、第二次幸运）是否适用，默认 true
  caps:                           # 属性上限：each 按属性名，rest 是其余各项
    each: {力量: 50, 体型: 50, 教育: 50}
    rest: 70
  luck: best_of_two               # standard（默认）或 best_of_two（掷两次取较高）
  only: true                      # true：只能选下面 occupations 里的职业
  occupations:                    # 模组自己的职业，写法同规则书的职业
    - name: 小学生
      points: [教育×4]            # 职业技能点算法：教育×4、教育×2+敏捷×2、教育×2+力量×2、教育×2+外貌×2、教育×2+意志×2
      credit: [0, 49]             # 信用评级的范围
      skills:                     # 本职技能；只写技能名是固定的一项，pick 是从 of 里任选几项
        - 侦查
        - 母语
        - {pick: 1, of: [魅惑, 话术, 说服]}
        - {pick: 2, of: [图书馆使用, 心理学, 艺术与手艺(任一), 科学(任一), 历史]}
  skill_caps: {occupation: 70, interest: 55}   # 建卡时技能上限：本职技能和兴趣技能各自的
  barred_skills: [会计, 法律, 射击]            # 不能分配点数的技能；写技能类名（射击）则整类不能
  credit_label: 家庭信用评级      # 人物卡上信用评级的叫法
  connection_label: 关键玩具      # 人物卡上关键连接的叫法，背景里按这个名字写
  independent_credit: true        # 评级单列，不消耗职业点或兴趣点
  connection_required: true       # 带入角色时也要填写
  extra_interest: 0               # 另给的兴趣点
```

| 字段 | 说明 |
|---|---|
| 模组 `summary` | 选人和建卡时可公开的要求，AI 协助车卡时也能读到 |
| `age` | 调查员的年龄。`low` 单独出现是固定年龄；`low` 和 `high` 是范围。`adjust: false` 时年龄不再调整属性，也不进行教育增强检定 |
| `caps` | 属性最高多少。掷骰或快速开桌得到的数值超过上限，按上限计；购点不能买过上限 |
| `luck` | `best_of_two`：幸运掷两次，取较高的一次（规则书里 15–19 岁调查员本来就可以这样） |
| `occupations` / `only` | 职业的写法同规则书：名字、职业技能点算法、信用评级范围和本职技能栏。`only: true` 时只能选这些，不能选规则书的职业，也不能自定职业；不写 `only` 时它们是另外几个可选的职业 |
| `skill_caps` | 本职技能、兴趣技能加点后的上限。基础值已达到上限时保留基础值，不再加点。玩家在设置里开了“技能最高 75”时取较低的 |
| `barred_skills` | 不能分配任何技能点的技能（职业点和兴趣点都不行） |
| `credit_label` / `connection_label` | 信用评级的检定别名和背景栏名。独立计分、必填和附加兴趣点须分别声明 |
| `issued` | 按物品名声明统一配发的武器，数值格式同 `items[].weapon`。技能须属于本体系，入座时保留同一武器的当前弹量 |
| 模组 `pregens_only` | 只能使用 `pregens`，自建卡和导入的卡都不能带入 |

预设角色可以因剧情需要超出自建角色的职业或年龄范围。校验仍会拦截属性与体系不符、无法入座、追踪值无效或配发武器冲突的卡。混用预设和自建卡时，声明为必填的关系也要写入预设卡的 `backstory`。

手动与 AI 建卡都按本局规则验卡。带现成卡时，可先预览规则调整，再手填所需背景或请 AI 衔接本局。AI 只按公开开场和必要的人物资料提出本局调整，不改武器或弹量。结团时，经过规则调整的卡只能把经历记入原卡。其余库卡可保存从入座起发生的成长变化，临时职业、住处和出发装备不会覆盖原卡。

局内规则通过插件的事件、判定和追踪栏实现。开局后不能用临时家规改写建卡要求。

## 六属性特工

`agent` 使用自创职业方案。六项属性各 15–90，以 5 为一档，合计 360。重要关系 1–4 人，三人时职业点为 400，每多一人少 50 点，每少一人多 50 点。职业点分给十项本职技能，单项加点后最高 60。另有八次各 20 点的训练，可重复，最终最高 80。关系用 `connections` 写称呼，分数放在体系包的追踪栏里。

## 开局与日常

`start` 是玩家第一次能行动的位置。可以从车站、街口或旅店引入，再由玩家决定怎么赴约；不要在 `opening` 里提前替玩家见完委托人、安顿完行李、选好调查方向。开局地点必须在 `locations` 中，并用 `passages` 接入地图。

导入、创作或升级的模组要显式填写 `opening_people`。只列开场实际在场、全桌可见且已经认识的 NPC。值写调查员当时知道的称呼，可以是“陈医生”，不必透露真名。未通名、只有个别调查员能看见或尚未到场的人都不要列入。

```yaml
opening_people:
  doctor: 陈医生
opening_places:
  office: 报社
```

没有已知人物时写 `opening_people: {}`。这样即使开场文字出现某个人名，游戏也不会据此自动认人。只有省略此字段的旧模组，才会从 `opening` 和 `prelude` 字幕中寻找开场在场、全桌可见且称呼不重名的 NPC。

《追书人》从火车站开始，经过镇中心与艾尔斯伯里大街到金博尔家。玩家可以沿途问路、吃早饭、闲聊，也可以直接赶路；直接前往远处时，守秘人会收到沿途地点的公开描述。路过不等于进门调查或取得线索。

生活场景可以没有线索、检定或恐怖事件。NPC 要有自己的营生和牵挂，按玩家兴趣展开；已有的剧情时钟仍会走。导入时补的抵达场景和普通人物，在 `keeper_notes` 中注明“AutoKeeper 补充”，不改原作案情与必需事件。

每条通路用 `minutes` 填普通经过的分钟数，室内几步可填 0。路线选择按累计耗时计算。普通一句问答可以不推进时钟，吃饭、搜索和休息才按实际耗时推进。不要把秘密入口标成 `public`。

## 原作图片与信息完整性

导入 PDF 时，完整原文件留在本机。辅助工具可读取所选页的原文、页面图、内嵌图和另附的图片。模组的 `source/images/index.json` 记录提取的图片。场景原图的键与 `locations.art` 对应。验收按素材署名中的候选图编号、页码和裁切区域，或手稿 `originals` 的文件路径核对归属。没有明确指派的图片列入验收意见，邻近标题不会自动绑定图片。

手稿可用 `images: [letter]` 引用 `art/items/letter.png`，也可用 `originals: [source/images/letter.png]` 指向模组内已有的独立原图。新导入或升级时会检查文件和路径。只有整页扫描时，先裁出手稿正文，避免带出旁边的守秘人资料。不要直接引用 `source/pages/` 的预览或整页打印图。玩家得到手稿后，可在 F2 查看文字和原件。

默认用彩色 ASCII 显示，原图仍保存；文字转录必须可独立阅读，字迹无法辨认时注明不确定，不猜写。完整版地图、怪物真容和带幕后文字的整页不能提前展示。联机只传已公开的场景图和已发现的手稿图；手稿传送较大尺寸供放大阅读，房主仍保留完整原文件。原作特有但引擎未实现的规则须在 `keeper_notes` 明确记录，不能改成无条件伤害或虚构固定时间线。

手动打包的 `.akmod` 会跳过 `source/acceptance.json`，但可能带上原书、页面图片和审读记录，分享前请检查授权。模组库的 `.akmod` 下载包只保存一份字节完全相同的大文件。安装时按清单恢复原路径与文件内容。使用重复文件清单的包需要支持该格式的客户端。

## 校验与编译

下列命令中的 `mymod` 是模组短名，也可换成模组目录。

```bash
autokeeper check mymod
autokeeper check mymod --accept --offline
autokeeper check mymod --accept
autokeeper compile mymod
autokeeper upgrade mymod --dry-run
autokeeper upgrade mymod --only npcs,geography --review --no-photos
```

**本机检查与编译。** `check` 核对字段、引用、空间、资源、预设卡与规则声明，验证插件并推演剧情。`upgrade --dry-run` 也只做本机校验和推演，不能与 `--review`、`--repair` 同用。`compile` 先校验再重建技能包，不调用模型。导入、创作和升级会自动编译。技能包会复制模组的 `source/` 目录，分享前请检查是否包含原书及受限资料。

默认导入时会独立对照原文验收。命令行加 `--no-accept` 可跳过这一步，结构、资源和规则校验仍会执行。选择 `upgrade --only` 时会限制可修改的字段，保留原图和已有条目。新增特写可以附上与新视图同名的图片。单选 `verify` 只写审读记录。

**对照原文验收。** `check --accept` 使用 `source/source.md`。辅助工具逐项核对线索门槛、人物的位置与知情范围、事件和结局。原文支持或与原文矛盾的判断都要附引句，补写的内容需说明理由。开场、抵达描述和人物初见外貌另审公开范围，记录当时可以知道什么、哪些信息仍应保密。提前泄露或依据不足时，验收显示未完成。本机结构检查通过不代表已做完这项审阅。

另两轮用例编写只读取原文和供定位的索引，逐段核对原文要求。正反用例成对验证同一目标，不能表达的规则和跳过的段落都要说明原因。程序检查字段覆盖和引句出处，再在当前模组上执行用例，列出提前取得线索、条件矛盾或无法推进等问题。

记录保存在 `source/acceptance.json`，含原文片段、页码及位置。原文、受审数据或保密依据变化后，需要重新核对相关项。`check --accept --offline` 只验证已有记录并重跑用例，不启动辅助工具，也不覆盖旧记录。缺少原文会跳过验收。缺少证据或审阅未完成时，命令返回失败并保留原记录。

**升级和审读。** `upgrade` 会调用后台辅助工具整理模组，成功后替换原模组和技能包。可用 `--only` 指定要整理的内容，多项用英文逗号分隔。`--review` 要求对照原文列出依据和待确认项，另存 `source/review.md`。`--repair` 请求修正数据错误和引用冲突。升级默认允许检索授权配图（`--photos`）并按原文验收（`--accept`），分别用 `--no-photos` 和 `--no-accept` 关闭。关掉两项后，升级仍会调用模型。校验或安装失败时，原模组和原技能包保留。

**考据。** 原创模组若有 `source/research.md`，运行 `autokeeper research mymod` 可联网核查其中的资料。此命令只更新考据记录，保留模组剧情和数据。

`check` 的推演不调用模型：从起点出发，把模组里能走的路都走一遍，报告走不到的地点、拿不到的线索、不会发生的事件、到不了的结局（这一项报错，前置拿不到或标记没人能立也一样）、少于三条线索的结论，以及离不开某一处或某一个人的结论；再按模组自己的日程把没人插手时的三天走一遍，指出哪一步之后某个结论再也拿不到。

疾病、计数器和自定义行动可用规则插件实现。运行 `autokeeper plugin author mymod "每次换班记录一次值勤"` 可为指定模组编写规则。所有沙箱用例和模组检查通过后才更新模组及其技能包。模组升级会保留已有插件。想给当前存档单独添加家规，见[玩家指南](playing.md#导入生成与观战)。编写模组插件见[插件开发](plugins.md)。
