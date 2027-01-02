# 吉姆的卧室

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: jim_room
name: 吉姆的卧室
read_aloud: 顶楼，斜顶低矮压抑。正门对着从二楼上来的楼梯，能听清二楼的动静。临路一侧是巨大的落地窗，其余墙面漆成海蓝，画满海草和水母，低处有突兀的水粉笔触。斜天花板上吊着一盏浅蓝灯罩的白炽灯，灯罩上的鲸鱼装饰投下摇晃的鲸影。一张约一米五的床，书桌靠着书柜，桌上是纸团堆和装着干颜料的工具盒。
keeper: 环境腐化 15。夜里是悖论进入宅邸的通道。可以经剧院事件「吉姆的幼年」抵达，也可以从这里进入该事件（阈值 30）。窗外是离地半米高的门（剧院门）。
features:
- 书桌上的团圆照
- 纸团堆
- 书柜
- 鲸鱼灯罩
- 落地窗
art: jim_room
within: greenwood_house
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_name_papers
  change: 展开的纸团上用不同的笔反复写着同一个名字，落着不同的年份
  'on': jim_paper_heap
views:
- key: jim_family_photo
  label: 书桌上的团圆照
  features:
  - 书桌上的团圆照
  prompt: 书桌上一张三口之家的合照，三分之一被撕掉，两人站在水上游乐设施前，背景有半截招牌「……aterpark」
- key: jim_paper_heap
  label: 书桌上的纸团
  features:
  - 纸团堆
  prompt: 满是水粉笔触的书桌上堆着一大堆揉皱的纸团，工具盒里放着水粉笔和干掉的颜料
- key: jim_whale_lamp
  label: 鲸鱼灯罩
  features:
  - 鲸鱼灯罩
  - 落地窗
  prompt: 低矮斜顶下吊着浅蓝灯罩的白炽灯，灯罩上的鲸鱼装饰在海蓝色、画满海草水母的墙上投下摇晃的鲸影，一侧是巨大的落地窗
- key: jim_bookcase
  label: 书柜
  features:
  - 书柜
  prompt: 靠着书桌的书柜塞满各个年代的书，从百科全书到爱情读物，书脊新旧不一
```
