# 小兵

[返回《直到我们灰飞烟灭》](../../README.md) · 主持资料，含剧透

```yaml
id: soldier
name: 小兵
role: 从埃森办事处带出来的司机兼保镖
look: 灰色制服，腰间别着配枪
personality: 服从命令
voice: “是，长官！”
goal: 执行命令
location: sd_office
portrait: soldier
stats:
  力量: 60
  体质: 60
  体型: 65
  敏捷: 55
  生命: 12
  格斗(斗殴): 50
  射击(手枪): 40
  闪避: 27
  移动: 8
called: 穿制服的年轻士兵
attacks:
- skill: 格斗(斗殴)
  damage: 1D3+DB
  name: 徒手
  value: 50
  natural: true
- skill: 射击(手枪)
  damage: 1D8
  firearm: true
  impale: true
  range: 15
  capacity: 7
  loaded: 7
  volley: 3
  mechanism: auto
  loading: magazine
  name: 配枪
  value: 40
  natural: false
```
