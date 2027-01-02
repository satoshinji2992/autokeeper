# 亚当森的卧室

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: adamson_bedroom
name: 亚当森的卧室
read_aloud: 二楼卧室。纸张散了一地，一支笔尖歪了的钢笔泡在墨水里，快餐盒发出恶臭。座机旁的电脑歪在桌上，电源线被拔掉了。床被挪到窗边，掀起来挡住了窗户。书桌上压着两张纸条。
keeper: '床是特工自己挪的。腐化 ≥7 时，亚当森（幻象）坐在椅子上。

  再回到卧室：没人报过案。腐化 <7 时尸体不翼而飞，材料变成潦草的图画，房间仍乱；否则一切如上次离开，亚当森平静地品味着死亡。

  从这里进入剧院（阈值 30）：窗户变成木门，整面墙变成木质；推开是行驶中的火车走廊。

  '
features:
- 书桌上的第一张纸条
- 书桌上的第二张纸条
- 电脑
- 座机
- 挡住窗户的床
- 椅子
art: adamson_bedroom
within: adamson_house
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_invitation
  change: 纸条旁多了一张崭新精致的邀请函，印着一行花体字和一个网址，结尾是一个符号
  'on': adamson_desk_notes
- when: knows:players:clue:c_adamson_ghost
  change: 椅子上坐着一个干枯瘦弱的男人，领带皱着，衬衫上有血迹，额头有一片烫伤
  'on': adamson_bed_window
- when: flag:sign_fs_bedroom_window_2
  change: 挡住窗户的床板边缘透出一线幽暗的水绿色微光
views:
- key: adamson_desk_notes
  label: 书桌上的纸条和电脑
  features:
  - 书桌上的第一张纸条
  - 书桌上的第二张纸条
  - 电脑
  prompt: 凌乱的书桌：一台歪倒的电脑，电源线被拔出垂在桌边；一张皱巴巴的打印纸，上面是工整的手写乱码；一支笔尖歪了的钢笔泡在洒开的墨水里，旁边堆着发臭的快餐盒，地上散着纸张
- key: adamson_bed_window
  label: 挡住窗户的床
  features:
  - 挡住窗户的床
  - 椅子
  prompt: 二楼卧室里，一张床被挪到窗边掀起来竖着，整个挡住了窗户；书桌前一把空椅子，房间昏暗凌乱
```
