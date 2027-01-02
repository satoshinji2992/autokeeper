# 伯莎·史密斯

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: bertha
name: 伯莎·史密斯
role: NPPD 第九区办公室现任负责人
look: 黑色短卷发，不涂口红，白细条纹的黑西装套装
personality: 干练规矩，有新教信仰，想保护无辜
voice: 公事公办，句子简短
goal: 在岗位上令人敬佩
knows:
- 一个月前从第八区调来，与 DG 无关
- 她被告知亚当森在一次网上恐怖分子联合调查中牺牲，并收到不要随意回答的指令
lies:
- 信任官方身份后，被问起亚当森，说自己才调来一两周、不熟、东西已经收拾了；追问具体时间就狐疑、不便回答
clues:
- c_bertha_info
gates:
  c_bertha_info:
    skill: 行政
location: nppd_office
stats:
  力量: 45
  体质: 45
  敏捷: 55
  生命: 9
  徒手搏斗: 50
  射击: 40
called: 黑西装的短发女人
attacks:
- skill: 徒手搏斗
  damage: 1D4
  name: 徒手
  value: 50
  natural: true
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
