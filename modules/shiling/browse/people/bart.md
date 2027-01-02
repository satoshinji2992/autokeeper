# 巴特·伯格曼（特工霍华德）

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: bart
name: 巴特·伯格曼（特工霍华德）
role: 特工的前队友，美国缉毒局地方办事处探员，已调往旧金山
look: 结实，行动派的样子
personality: 直来直去，重情义
voice: 爽快，爱开玩笑
goal: 追踪制毒者；另一现实里的他在追踪与特工同代号的「特工A」
knows:
- 一两个月前调离奥克兰，对新的不幸一无所知
- 另一现实的巴特：自认在执行坎蒂发布的「停机行动」，追踪的特工A汇报被腐化后从房间里消失；那里特工A、亚当森、巴特是三人组，亚当森在黑线行动中牺牲
secrets:
- 酒吧里出现的巴特（阈值 21，腐化 15）来自另一个现实，经剧院而来；不轻易暴露身份，在惊人一致的证据下才被说服交换信息；迈出腐化之地就进入别的现实，帮不了忙
clues:
- c_bart_call
- c_bart_other
portrait: bart
stats:
  力量: 75
  体质: 65
  敏捷: 65
  生命: 14
  徒手搏斗: 60
  近战武器: 50
  射击: 40
  闪避: 26
called: 结实的短发男人
attacks:
- skill: 徒手搏斗
  damage: 1D4+1
  name: 徒手
  value: 60
  natural: true
- skill: 近战武器
  damage: 1D6+1
  impale: true
  name: 战斗用小刀
  value: 60
  natural: false
- skill: 射击
  damage: 1D10
  firearm: true
  impale: true
  range: 15
  capacity: 12
  loaded: 12
  volley: 3
  mechanism: auto
  loading: magazine
  name: 手枪
  value: 40
  natural: false
```
