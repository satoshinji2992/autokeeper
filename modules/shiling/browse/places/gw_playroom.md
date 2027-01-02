# 宅邸娱乐室

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: gw_playroom
name: 宅邸娱乐室
read_aloud: 血、精液、汗水混在一起的腥臊味。中央一张标准台球桌，几把靠椅，角落立着台球杆。门把手上挂着沾血的鞭子，架子上挂着刑具般的金属制品和粗细不一的绑带。
keeper: 吉姆与约瑟芬「爱之仪式」的地点。午夜时分在这里撞见正在举行仪式的吉姆和约瑟芬，接剧院事件「通往愉悦之路」（见 joy_car）。
features:
- 台球桌
- 门把手上的鞭子
- 刑具架
art: gw_playroom
within: greenwood_house
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_playroom_table
  change: 斑驳的血迹一组组构成同一个符号
  'on': gw_billiard_table
views:
- key: gw_billiard_table
  label: 染血的台球桌
  features:
  - 台球桌
  prompt: 标准台球桌的台呢被褐色血迹染得斑驳，有些还很新鲜，旁边几把靠椅，角落立着台球杆
- key: gw_whip_rack
  label: 鞭子和刑具架
  features:
  - 门把手上的鞭子
  - 刑具架
  prompt: 门把手上挂着一根沾血的鞭子，原本放球杆的架子上挂着刑具般的金属制品和粗细不一的绑带
```
