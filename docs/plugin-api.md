# AutoKeeper 插件 API v1

插件增加需要持续数值/状态的玩法，例如疾病、体温、交易、食物、追逐、法术。普通闲聊、一次性场景和已有规则不需要新插件。不得改写原作真相或替玩家作决定。保留 ASCII 界面。

## 交付与启用

- 单独编写家规时，需求见 `input/request.txt`，可引用的 id 和已装规则见 `input/context.json`。在 `output/plugin/` 只交 `manifest.json` 和 `plugin.py`。
- 随模组新建插件时，每份放在 `output/module/plugins/<id>/`，文件同上。目录名须与清单 id 一致，且在 `module.yaml` 的 `plugins` 列表登记一次。每个模组最多 8 个插件。全量升级可追加新插件，不得重用共享插件的 id 或重交已有插件。局部升级不能增改插件或绑定。
- 两种工作区都提供 `input/permissions.json`、`input/manifest.schema.json` 和 `input/plugin-output.schema.json`。清单含测试，不含 `code`，源码只放在 `plugin.py`。在工作区根目录运行 `python -B validate.py` 自检。宿主独立核对源码、权限和冲突，在沙箱执行测试。
- 更新家规沿用 id，内容有变须提高 `version`（三段数字）并兼容已有 `state`。同一个核心判定只能由一个插件处理。命令名避开内置命令和其他插件的命令。局内家规只安装到当前游戏，源码随存档保存，不能改建卡要求或替换体系包。

清单必填 `id`（小写字母开头，只含小写字母、数字和下划线）、`name`、`description` 和 `tests`。可选字段包括 `version: "0.1.0"`、`api_version: 1`、`hooks`、`capabilities`、`actions`、`flags` 和 `initial`。默认订阅 `turn`。

`description` 和行动参数供守秘人阅读。`public` 是面向玩家的规则简介，填写后公开名称、命令和行动的 `hint`。声明 `creation` 时必须填写 `public`。若只实现核心判定，明确写 `"hooks": []` 和要处理的 `rules`。家规不能声明 `serves`。

`plugin.py` 用纯 Python 定义 `handle(event, ctx, api)`，返回 `{"state": {...}, "effects": [...]}`，可加 `status` 公开一行状态。只能调用允许的容器和算术内建函数与 api。禁止导入模块、读写文件、联网、访问私有属性或帧和全局对象，以及使用 eval、exec、compile、getattr、open、type、object、super、str.format 等。插件在独立进程运行，有执行时间、输出大小和检定次数限制。支持资源限额的平台还会限制内存。运行出错时宿主会暂停插件。

一次行动跨过多个周期时，可返回 `repeat: true`，宿主先完成这段效果，再以更新后的属性和状态重新调用，最多连续 8 段。下一段的检定会使用上一段扣减后的真实属性；不要把数天的检定在一次输出内用旧属性重复掷完。每段和整个事件分别保存执行记录，恢复时不重复结算。

- `event.hook`：`start`（本插件首次启用）、`turn`（行动和耗时结算后）、`visit`（到达地点）、`action`（守秘人在定案里调用已声明动作，Settlement.plugins）。`event.action`/`event.arguments` 用于 action；turn 带 `action` 的行动摘要字典。
- `event` 和 `ctx` 都是字典，下文的 `ctx.state` 在代码里写成 `ctx["state"]`，首次取 `initial`。可读 `turn`、`minutes`、`location`、`flags`、`clues`、`previous_version`。`investigators` 列出调查员的 id、location、characteristics、hp、san、inventory、conditions 等，不含整份背景。
- `ctx.acting` 给出本次行动者 id；`ctx.encounter` 是进行中的遭遇，包含 id、mode、round、source_event 和 participants（id、kind、side、presence），当前没有遭遇时为 null。
- `ending` 在终局状态落实后触发一次。`event.ending` 是结局 id，`event.flags` 是全桌标记，`event.survivors` 列出未退场的调查员 id。此时可以更新自身状态、用 `api.roll` 掷骰，效果限给未退场者恢复理智或增加本规则体系的神话知识（`skill`，`key` 取 `event.lore`），每条指定一人，如 `{"kind":"regain","who":"alice","key":"san","amount":2}`。禁止 `api.check` 和面板。条件奖励须附测试，固定奖惩写在结局数据里，同一笔只写一次。
- 声明 `serves` 的规则包可在非 `rule` 钩子中调用 `api.canonical(name)`。它只查本包公开的技能和属性，返回规范名，未知项或缺少专攻时返回空串。查询不读取人物卡，不掷骰。
- `api.roll("2D10") -> [3, 8]` 返回每颗骰值；支持 1–20 颗 D1–D999，由房主骰子服务实际掷骰。需要 `dice` 能力。
- `api.check(who, "体质", "常规", bonus=0) -> {passed, value, target, text}` 使用宿主统一检定接口，需要 `dice`。who 为调查员 id，难度可为常规、困难、极难，bonus 为 -2 至 2 的奖惩骰。不能提供自定目标值、来源或受众；插件检定默认不勾技能成长。
- `effects` 中每种效果都要在 `capabilities` 声明。`note` 写公开叙事 `text`。`attribute` 指定 `who`、本体系属性 `key` 与永久增减量 `amount`。同一次返回先合计各属性变化，按本桌规则更新生命和魔法上限，上限提高时不补点，上限降低时截去超出部分。随后结算伤害和检定。`condition` 的 `amount` 为 1 时添加状态，-1 时移除。`damage` 指定 `who` 与非负伤害 `amount`。`sanity` 见下例。`clue` 的 `key` 必须是当前地点已满足前置条件的线索。
- `flag` 的 `key` 须在模组或插件的 `flags` 中声明。默认开启，`"on": false` 取消当前标记，重新检查 `!flag:…` 等条件。取消不撤销已发生的事件。剧情标记全桌共用，个人阈值请按调查员 id 记在 `state` 或个人追踪栏。
- `harm` 在一次实际扣血的攻击提交后触发。事件含伤号 `injury`、出手者 `who`、实际伤者 `target`、武器实体 `item`（可空）、实扣生命 `amount`、伤者是否人类 `human` 及 `dead`。未扣血不触发。连发逐击记录，重连沿用原伤号。核对配发枪请用 `ctx.investigators` 中的 `weapons`（实体 id 到名称）。
- 只有声明 `before_time: true` 的普通行动可返回 `delay`，需单独声明此能力。用 `minutes` 指定额外耗时，每次输出合计至多 1440 分钟。截止时间和中途事件仍可中断行动，`flag` 等到行动完成才落实。战斗和追逐不提供这类动作。
- `ctx["items"]` 给出模组物品 id 到持有者或地点 id 的映射，按行动者此刻的时间读取，背包和武器栏使用同一时点。数量已耗尽的物品不在其中。按 id 核实原件，不按背包文字判断。
- `skill` 指定 `who`、具体技能 `key` 与增长量 `amount`（1–99）。禁止属性、资源、未指明专攻的技能和其他体系的技能。规则体系的神话知识增长会同步更新理智上限。
- `luck` 指定 `who` 与正负 `amount`，幸运保持在 0–99。用 `regain` 回升理智时，只有明确的恢复条款才填 `recover: true`，解除不定性疯狂，保留临时和永久状态。
- `lose_action` 使指定 `who`（当前遭遇里的 NPC 或生物 id）失去下一次行动，`text` 写停动原因。引擎用现有先攻位落实，同一先攻位只失去一次。
- 只输出已发生的事实；私有计数器写 state，不用 note 公开。不要通过 attribute 改写 HP/SAN；用宿主的 damage/sanity 以保留重伤、疯狂等规则。
- `status` 是一行可选的公开进度，如 `"风寒：第 2 天"`，联机也会同步。不要写入私人计数和隐藏条件。
- 清单里用 `"actions":[{"name":"buy","description":"可调用的时机和 arguments 的字段、类型、范围","hint":"向摊主买东西"}]` 声明动作，并在 `hooks` 中订阅 `action`。守秘人按实际行动调用，插件仍须核实条件和参数。

工作区测试用 `name`、`event`、`state` 和 `context` 设置场景。`dice` 依次给出 `api.roll` 的单颗骰值，`checks` 依次给出 `api.check` 的通过与否，预设值要用完。`expected_state` 按子集断言，`expected_effects` 按补全默认值后的完整列表断言。`expected_panels` 按顺序逐项比较，可只写关心的字段。每个钩子、动作、命令和核心判定都要有对应测试。覆盖正常流程和边界或失败情况，至少一项断言具体变化。规则判定的 `expected_rule` 和 `expected_dice` 见下文。

理智效果的合法例子：`{"kind":"sanity","who":"某调查员id","success":"0","failure":"1D6"}`。测试 expected_effects 可写完全相同的对象，也可省略值恰为默认值的 success/failure。

最小例子（计数仅用于自定义练习，不改变原作）：

```python
def handle(event, ctx, api):
    state = dict(ctx["state"])
    state["count"] = state.get("count", 0) + 1
    return {"state": state, "effects": []}
```

对应测试：`{"name":"第一次", "state":{}, "expected_state":{"count":1}, "expected_effects":[]}`。hooks 可以只写 `["turn"]`，capabilities 留空。

## 面板、演出、小游戏与更多玩法

插件不只记数值：还可以在右栏放面板、在场景上或故事里放几秒演出、给玩家出题做小游戏、定时、给物品、提醒守秘人、改 NPC 态度、加斜杠命令。代码照旧只在沙箱里跑；它交出的是数据，由游戏自己画出来。场面需要一个机制、一个小游戏、一段演出或一个进度条时（仪式倒数、调查板、追逐、谜题、降神会、电台频率），鼓励写插件。

面板和演出默认所有玩家都看得见（联机时也同步）；写 `"to": ["调查员 id"]` 就只给这几位看，其他座位、观战者都收不到，用于只有某人听见的低语、某人的幻觉。题目只给作答的人。公开的只放已经发生、可以公开的东西，不写真相、NPC 秘密和还没找到的线索。`ctx.avoid` 是玩家的雷区题材，演出和题目都不碰。小游戏可玩可不玩，不能卡住主线。每样东西都会小字标上插件名。

- 新 hooks：`answer`（玩家回答了你的 prompt：`event.prompt` 是 prompt 的 key，`event.value` 是答案，`event.by` 为 player/skip/timeout/ai，`event.step` 是这一局小游戏第几步）、`timer`（计时到点：`event.key`）、`roll`（一次检定最终结算后：`event.check_id/who/source/purpose/skill/passed/level/value/target/difficulty/bonus/pushed/luck_spent`）、`clue`（找到线索：`event.clue` 线索 id、`event.title`）、`command`（玩家输入了你的斜杠命令：`event.command`、`event.text` 命令后面的话、`event.who`）。订阅了这些事件，tests 里每种至少一项。
- 新能力与效果：`panel`、`show`、`prompt`、`timer`（含 schedule）、`item`、`hint`、`attitude`。
- `ctx.acting` 是正在行动的调查员 id；`ctx.npcs` 是当前地点的 NPC（id、name）。

面板：返回里加 `panels`（最多 2 个）就是此刻的样子；不写表示不变，`[]` 表示收起。`{"key":"ritual","title":"仪式倒数","rows":[...]}`，title 最多 12 字，rows 最多 12 行，每行 `kind` 为：
- `text`：`{"kind":"text","text":"一行字","color":"warning"}`
- `bar`：`{"kind":"bar","text":"理智","value":40,"max":99,"color":"error"}`
- `list`：`{"kind":"list","text":"标题","items":["最多 8 项"]}`
- `table`：`{"kind":"table","cells":[["名字","价钱"],["煤油","2 角"]]}`，第一行是表头，最多 7 行 4 列
- `art`：`{"kind":"art","art":"多行 ASCII，最多 10 行 36 列"}`
颜色用 primary、secondary、accent、warning、error、success、foreground、dim 或 `#rrggbb`。测试可写 `expected_panels`（按顺序、按子集比对）。

演出：`{"kind":"show","shape":"stage","title":"号外","frames":[{"art":"ASCII，最多 16 行 60 列","text":"一句话","color":"warning","ms":1200}]}`。`stage` 盖在场景图上，`inline` 是故事里的一块；最多 12 帧、合计 20 秒；玩家可以点掉，关了动画只看最后一帧；不挡叙述。每个插件每轮最多一段公开演出。用 `to` 定向回复时，各席的私人回执独立投递。

题目和小游戏：`{"kind":"prompt","key":"dial1","who":"调查员 id（不写就是正在行动的人）","title":"保险箱","text":"第一个转盘拨到几？","style":"number","low":0,"high":9}`。`style`：`choice`（options 2–8 个按钮，答案是选中的那项）、`text`（最多 80 字）、`number`（low–high 的整数）、`order`（把 options 排成顺序，答案是列表）、`pick`（挑若干项，答案是列表）、`board`（`board` 是最多 8×8 的格子，每格最多 4 字宽，答案是 `[行, 列]`，从 0 数）。可选 `default`（没人答时用；不写就取第一项、low、空字、原顺序、不选、左上角），`timeout` 秒（10–900，默认 180），`ai`（AI 调查员怎么答：`default` 或 `random`）。答案作为新的 `answer` 事件回到同一个 handle，state 照常保存，所以多步小游戏就是 prompt → answer → prompt 的循环。一次输出最多一个 prompt；每人同时只开一道题；一局小游戏最多 30 步；非 answer 事件每轮最多开 2 道题。`by` 不是 player 时多半表示玩家没空，按默认收场就好。

例如开始守夜要先询问轮班顺序。动作声明 `before_time: true`，守秘人通过 `Settlement.plugins` 调用。返回带 `interrupt: true` 的 `note` 可让这一拍在原时刻停住，等玩家决定。其余动作在结算时生效。
`ctx.members` 列出当前组的调查员 id，`ctx.investigators` 中的每位调查员带有 `location`、`can_act` 和 `luck`。多组共用插件状态，规则需按参与者分别记账。

其他效果：
- `timer`：`{"kind":"timer","key":"candle","minutes":30}` 或 `"rounds":3`，到点触发 `timer` 事件；两样都不写表示取消。`schedule`：`{"kind":"schedule","key":"dawn","at":"D2 06:00"}`。可填 who 跟随该调查员所在组，按插件、key、who 替换或取消。个人计时按本人时间结算，默认只有本人收到结果。分钟计时填 `interrupt: true` 会在到点时交回行动权。需要集体检定时填 `collective: true`。同组同室、同 key 同截止的登记者都到点后，timer 钩子收到原 key、who 和 participants。只有参与者收到结果。用绝对时间 schedule 对齐时钟有差异的同伴。
- `item`：`{"kind":"item","who":"调查员 id","key":"铜钥匙","amount":1}`，`-1` 拿走。
- `hint`：`{"kind":"hint","text":"一句话"}`，守秘人这一轮必须用一句话写进叙述，标明来自规则；一次一句，最多 80 字。
- `attitude` 改变已登记 NPC 对指定调查员的态度，如 `{"kind":"attitude","npc":"shopkeeper","who":"alice","amount":1,"text":"守约"}`。省略 `who` 时取行动者。`amount` 为 -3 至 3 的非零整数。理由仅该 NPC 知道，不写入公开提示。
- 斜杠命令：manifest 写 `"commands":[{"name":"占卜","description":"一句话说何时用"}]`（最多 3 个，不带斜杠，hooks 要有 command），玩家输入 `/占卜 后面的话` 就收到 `command` 事件；输入框补全、Ctrl+K 和菜单都会列出来。

小例子：降神会。hooks `["command","answer"]`，capabilities `["prompt","show"]`。

```python
def handle(event, ctx, api):
    state = dict(ctx["state"])
    if event["hook"] == "command":
        return {"state": state, "effects": [{"kind": "prompt", "key": "ask", "title": "降神会", "style": "choice",
                "text": "烛火一跳。你想问什么？", "options": ["你是谁", "你在找什么"]}]}
    if event["hook"] == "answer" and event["by"] == "player":
        word = "玛丽" if event["value"] == "你是谁" else "钥匙"
        frames = [{"text": "指针慢慢滑向……", "ms": 900}] + [{"art": letter, "ms": 600} for letter in word]
        return {"state": state, "effects": [{"kind": "show", "shape": "stage", "title": "降神会", "frames": frames}]}
    return {"state": state, "effects": []}
```

对应测试：`{"name":"开场","event":{"hook":"command","command":"降神","text":""},"expected_effects":[{"kind":"prompt","key":"ask","title":"降神会","style":"choice","text":"烛火一跳。你想问什么？","options":["你是谁","你在找什么"]}]}`，再加一项 answer 事件的测试。

`roll` 的 `who` 是实际检定者，可能是队友、NPC 或怪物，不等同于 `ctx.acting`。用 `source` 和 `purpose` 过滤关心的检定；普通行动、事件、战斗、追逐及理智／伤势连带检定均可产生通知。等待幸运或孤注一掷选择时不提前投递最终结果，同一结果只处理一次；插件不能监听自己发起的检定。插件造成的理智检定会通知其他插件，并带上来源 `issued_by`。

## 建卡要求

模组在 `people.yaml` 的 `creation` 声明公开简介 `summary` 和是否限定预设卡 `pregens_only`。改变分配规则时，由一个插件在清单中给出 `creation` 和面向玩家的 `public`。它们会下发给玩家。游戏开始后不能更换建卡插件。

- 年龄用 `age`。背景栏名用 `connection_label`，必须填写时再声明 `connection_required`。例如 `{"connection_label":"与机构的关系","connection_required":true}`。调查经历只留在本机。
- 经典调查员可以指定 `caps`、`luck`、`occupations`、`only`、`skill_caps`、`barred_skills`、`credit_label`。单列评级用 `independent_credit`，额外可自由分配的技能点用 `extra_interest`。
- 特工使用六属性、自创职业和重要关系。调整关系数量会改变职业预算。经典调查员专用的条款不能放在特工包里。

- `issued` 声明本局配发的武器，键是物品名，值是武器数据。每个新入座角色获得独立实体。读档、重连和刷新人卡都不会重新配发。
- 只有定义 `creation` 的插件在 `start` 和行动钩子里可读取各自声明的 `connection`、`occupation_skills` 与可选 `skills`。开局给各席，之后仅给行动者。不要在公开状态里复述个人内容。

## 声明独立规则体系

只有共享规则包可以在清单中声明 `serves`。普通模组插件可以改判定，但不能替换整桌的技能表。一个模组只选一个体系，`system` 须对应规则包的体系名或别名。内置 `CoC7` 名称保留。

- 用 `characteristics` 声明属性，用 `skills` 给出技能及其百分制基础值。`families` 列出允许专攻的技能，`aliases` 指向正式名称。检定、人物卡、预设、战斗和编译都读同一份表。
- `sheet` 选取派生值算法。`classic` 需要力量、体质、体型、敏捷、外貌、智力、意志、教育八项。`agent` 去掉体型与教育，其余六项不变。`core_skill` 指向该体系的规则说明。
- `unarmed` 与 `unarmed_damage` 描述徒手攻击。`melee`、`firearm`、`stealth`、`spot`、`climb`、`lore` 都要能在本体系中取值。可选的 `track` 与 `repair` 分别用于追丢目标与排除卡壳。留空时只用观察技能或枪械本身的技能。
- 本局体系包的 `action` 钩子可从本组动作对象的 `ratings` 读取技能数值。未学专攻按该族的基础值算。行动参数只需技能名。
- 本局的体系包开局可读各席填写的 `connections`。之后只读动作所针对的本组调查员的关系，未指定对象时取行动者。`track` 可在声明了 `connections` 的分项上同时用 `name` 指定槽位、`connection` 登记称呼。角色背景不交给插件。联机只分发公开规则资料和标为公开的追踪栏格式，关系和栏内数值仅发本人。
- 存档内保留已验证的规则包。读档时先恢复包，再读取人物卡。缺少必需包或派生值规则失败会中止，房主修正后可重试。

## 改核心规则、记数值、给守秘人的暗账

家规与别的百分骰体系要改的往往是核心判定本身，不只是结算之后追加效果。插件可以回答核心规则的判定：manifest 写 `rules: ["sanity_effect"]`（一个判定只能有一个启用的插件回答，两个同名是错误）。每次游戏要做这个判定时，宿主先算出核心规则的答案，再以 `{"hook":"rule","rule":"判定名","input":{...},"core":{...}}` 调用你的 `handle`：`input` 是判定的输入，`core` 是核心规则对这个输入的答案。返回里加 `rule`，写你要改的字段（没写的保持核心的值）；不写 `rule` 表示核心的答案照旧。同一次返回里的 `state` 照常保存。

可回答的判定与字段（等级是整数：0 大失败、1 失败、2 常规、3 困难、4 极难、5 大成功）：
- `roll_level`：入 value（算数的 d100）、target、who、skill；出 level。
- `check_terms`：入 target、difficulty（常规/困难/极难）、bonus（奖惩骰数）、who、skill；出 target、bonus、needed、thresholds。
- `can_push`：入 skill、passed、pushed、level、who；出 can_push。
- `luck_needed`：入同上加 value、target、threshold（掷骰时该难度的门槛）、difficulty、luck；出 need（转成功要花的点数，不能为 null）、affordable。
- `opposed` 比较 `a` 和 `b` 两份检定记录，各含 level、value、target、passed。返回 winner（a、b 或 tie）。
- `shot_damage` 在射击命中后读取 who、level、impale_needs、human 和 weapon。返回 mode（normal 普通伤害、extreme 极难伤害、none 交给伤势判定）和正整数 multiplier，按实际掷出的伤害乘算。命中的等级随 weapon.level 传给伤势判定。
- `first_aid` 读取 passed、level 和伤者当前 hp。返回 amount（回复点数，大失败可用负数表示反伤）和 wake（能否唤醒昏迷者）。需要骰点时按下文申请。
- `sanity_terms` 在真正掷理智骰前调用一次。输入 `who`、`kind`、`success` 和 `failure`，返回 `bonus`（−2 到 2）及 `minimum`（按损失骰式下限结算）。直接扣除和查看已有骰点不触发。
- `sanity_effect`：入 who、loss、kind（模组、守秘人或插件在写这次理智损失时说的“是哪一类事”，如 暴力、无助、非自然，没写是 `""`）、passed（理智检定过了没有：true/false，没有检定的损失是 null）、success_loss、failure_loss（检定过了、没过各损失的骰式）、san、san_start_of_day、san_lost_today、underlying、int_passed、level（理智检定的等级，没有检定时没有这个键）；出 after、permanent、indefinite、int_check、temporary、relapse、duration_dice。需要先掷智力时 `int_check` 为真，带着结果会再问一次。理智检定的 `roll` 事件另带 `sanity_kind`（同上）。
- `wound_assess`、`wound_apply`：入出为伤害与身体的字典；入里的 `weapon` 是打出这一下的武器 `{"name","damage"（伤害骰式）,"impale"（是否贯穿）,"firearm","facts"}`，`facts` 是模组里这一条攻击写的 `facts`（`{键: 数字/文字/真假}`）原样给你；不知道武器的伤害（守秘人裁定、插件自己的伤害）是 `{}`。`derive_sheet`：入 sheet、characteristics、age、skills、lore（本体系禁忌知识的当前数值）、who；出 hp_max、mp_max、san、san_max、damage_bonus、build、move。`ending_gains` 输出 `improve` 技能名列表。默认 `serves.advancement="checks"` 对符合条件的成功打勾，结团掷成长检定，通过后再掷 1D10。`"awards"` 由体系包自行记录成长，须提供 `ending_gains` 和 `improvement`。结团直接结算，`roll` 和 `gain_roll` 均为空，规则包可按需返回 `dice`。`improvement` 读 who、skill、before、roll、gain_roll，返回 improves、gain。
- 答案按核心字段校验，未知字段或类型错误会使整份作废（`luck_needed.need` 可为 null）。可选修正出错时暂停，使用核心答案。本局的体系包、建卡插件或派生规则不可用会中止裁定。规则钩子须在 1 秒内回答，不可直接调用 `api.roll` 或 `api.check`。效果限 `track`、`flag`、`hint`、`note`。`derive_sheet` 按输入派生，宿主会缓存结果，不能附带效果或请求骰子。
- 需要骰点时，第一次只返回 `"dice": ["1D100", "1D4"]`，不能同时给 `rule` 或 `effects`。至多 6 项，每项 1–20 颗 D1–D999，合计至多 20 颗。宿主把骰点记入本次结算，再用相同的 `input` 和 `core` 调用一次。`event["dice"]` 按顺序给出每项合计，第二次必须给出最终答案。中断重试沿用原骰点。没有结算日志可记时宿主拒绝掷骰，必需体系包的请求会中止判定，可选修正不生效。
- tests 里每个 `rules` 里的判定至少一项：`event` 写上面的结构（`core` 必须就是核心规则对 `input` 的答案），`expected_rule` 写你改的字段（`{}` 表示不改）。要骰子的那一次写 `expected_dice`（你要的骰式列表），带结果的那一次在 `event` 里加 `"dice": [点数]`、再写 `expected_rule`。

`rules_text`：一小段 Markdown，写这一局规则与核心规则不同的地方；会放在核心规则之后，标明以这里为准，守秘人和所有读规则的角色都看得到。只写规则本身，不写剧情。

数值：manifest 的 `tracks` 声明记在每个调查员人物卡上的值 `{"key":"corruption","label":"腐化","kind":"pool|number|scores","max":9,"scores":["分项"]}`（pool 在 0 到 max，开局满；scores 要列分项名）。pool 可以写 `"stands_for": "mp"`（`hp`、`mp`、`san`、`luck` 之一）表示人物卡上这一行由它顶替、换成它的名字显示，不写就是在核心的行旁边另起一行。只有本插件的 `track` 效果能写，需要 `track` 能力：`{"kind":"track","who":"调查员 id","key":"corruption","amount":1}`（增减），或 `"value":3`（设成），scores 加 `"name":"分项"`。`ctx.investigators[].tracked` 里能读到。

守秘人的暗账：返回里加 `keeper`（一行，最多 120 字；`""` 清除），只给守秘人看，写在“插件记录”里，不发给任何玩家。适合玩家不该知道的计数。`unreal` 效果（能力 `unreal`）为某位调查员打开或关上幻觉的通道：`{"kind":"unreal","who":"调查员 id","on":true,"text":"几个字的理由"}`。核心规则只在疯狂时允许守秘人给幻觉；打开后即使神志清醒也可以，守秘人会被告知理由；`"on":false` 关上。

最小例子：理智损失加倍，并在人物卡上记腐化。manifest：`rules: ["sanity_effect"]`、`capabilities: ["track"]`、`tracks: [{"key":"corruption","label":"腐化","kind":"number"}]`。

```python
def handle(event, ctx, api):
    state = ctx["state"]
    if event["hook"] != "rule" or event["rule"] != "sanity_effect" or event["core"]["int_check"] or event["input"]["loss"] <= 0:
        return {"state": state, "effects": []}
    i = event["input"]
    return {"state": state, "rule": {"after": max(0, i["san"] - 2 * i["loss"])},
            "effects": [{"kind": "track", "who": i["who"], "key": "corruption", "amount": i["loss"]}]}
```

对应测试：`{"name":"损失加倍","event":{"hook":"rule","rule":"sanity_effect","input":{"who":"x","loss":3,"kind":"","san":60,"san_start_of_day":60,"san_lost_today":0,"underlying":false,"int_passed":null},"core":{"after":57,"permanent":false,"indefinite":false,"int_check":false,"temporary":false,"relapse":false,"duration_dice":""}},"expected_rule":{"after":54},"expected_effects":[{"kind":"track","who":"x","key":"corruption","amount":3}]}`。
