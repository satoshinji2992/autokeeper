# 刺客

[返回《直到我们灰飞烟灭》](../../README.md) · 主持资料，含剧透

```yaml
id: assassin
name: 刺客
role: 英国或苏联的间谍（由守秘人定）
look: 不起眼的大衣，手里一把外国产的手枪
personality: 冷静，被抓住就自尽
voice: 一言不发
goal: 暗杀艾伯哈德
secrets:
- 口中藏着氰化物胶囊
portrait: assassin
stats:
  力量: 55
  体质: 55
  体型: 60
  敏捷: 65
  生命: 11
  格斗(斗殴): 50
  射击(手枪): 55
  闪避: 40
  移动: 8
called: 暗处持枪的男人
attacks:
- skill: 射击(手枪)
  damage: 1D10
  firearm: true
  impale: true
  range: 15
  capacity: 6
  loaded: 6
  volley: 3
  mechanism: revolver
  name: .38 左轮手枪
  value: 55
  natural: false
- skill: 格斗(斗殴)
  damage: 1D3+DB
  name: 徒手
  value: 50
  natural: true
```
