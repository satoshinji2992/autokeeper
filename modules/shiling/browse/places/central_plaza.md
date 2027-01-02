# 奥克兰中央广场

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: central_plaza
name: 奥克兰中央广场
read_aloud: 曾经最繁华的地方，两条商业街在这里交汇，四角各立一座商城，每座腰上挂着一块巨大的电子屏。白天屏上滚着无趣的广告；入夜行人多起来，常有小型歌舞演出，屏幕跟着转播。
keeper: 四块屏是鹿角最重要的资产，由皮特负责，是 SI 正式演出转播的主场地，最可怕的威胁。2 月 18 日前一切正常。
features:
- 四块电子屏
- 中控室的门
- 商场管理处
art: central_plaza
public: true
aliases:
- 中央广场
map_area: 奥克兰
scene_root: true
outdoors: true
ground: street
looks:
- when: flag:rite_done
  change: 四块巨幕上是夜色里的公园草坪和巨型章鱼雕塑，广场中央的人群围成一圈，踏着同样的节奏
- when: at:plaza_manager:central_plaza & hour:19-23
  change: 入夜后广场中央搭起小舞台，行人围成一圈看歌舞演出，四块电子屏同步转播着舞台画面
- when: flag:sign_fs_sky_band_1
  change: 夜空里多了一道斜斜的淡光带，从商城楼顶上方横过
views:
- key: plaza_four_screens
  label: 商城腰上的巨幕
  features:
  - 四块电子屏
  prompt: 两条商业街交汇的广场，四角商城的腰部各挂着一块巨大的电子屏，滚动播放着无趣的商业广告，下面行人来来往往
```
