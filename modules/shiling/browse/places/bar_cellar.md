# 酒吧地窖

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: bar_cellar
name: 酒吧地窖
read_aloud: 储酒的地窖，中间一条两人宽的通道，两侧是货架。临街的墙上开着窄小的通风口。地上有频繁走动的痕迹。
keeper: '幻象「地窖」（阈值 25）：腐化 <25 时，地窖门只是一幅画着门的装饰画；掀开装饰画它变成木门，理智 0/1D3，腐化 +2。门没锁；悖论发现了也不阻止；向约瑟芬申请她干脆地同意。但只要悖论发现特工进了地窖，就偷偷锁门（设
  cellar_locked，见事件 e_cellar_trap）。进入腐化 +1。皮特每天下午两点左右进地窖检查中央广场的程序。

  '
features:
- 货架
- 藏在货架后的手提电脑
- 通风口
- 木门
art: bar_cellar
within: simpson_building
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_cellar_laptop
  change: 货架后藏着一台手提电脑，连着一根数据线
  'on': cellar_shelves
views:
- key: cellar_shelves
  label: 地窖的货架
  features:
  - 货架
  - 藏在货架后的手提电脑
  prompt: 储酒地窖中间两人宽的通道，两侧货架上摆满瓶瓶罐罐，地上有频繁走动的痕迹
- key: cellar_vent
  label: 临街的通风口
  features:
  - 通风口
  - 木门
  prompt: 临街墙上一个窄小的通风口，透进街上的光和声音；另一头是残旧的木门
```
