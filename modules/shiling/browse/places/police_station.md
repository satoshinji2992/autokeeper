# 奥克兰警署档案室

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: police_station
name: 奥克兰警署档案室
read_aloud: 警署的档案室，铁柜一排排立着，值班警员懒洋洋地抬了下眼。
keeper: AutoKeeper 补充的场景：原文提到在警署可以查到吉姆失踪案和马里亚诺自杀案的卷宗，没有单独描写。调取卷宗需要官方身份。
features:
- 吉姆·格林伍德失踪案卷宗
- 马里亚诺·格林伍德自杀案卷宗
art: police_station
public: true
aliases:
- 警署
- 警察局
map_area: 奥克兰
scene_root: true
outdoors: false
ground: building
views:
- key: police_case_files
  label: 两起旧案的卷宗
  features:
  - 吉姆·格林伍德失踪案卷宗
  - 马里亚诺·格林伍德自杀案卷宗
  prompt: 档案室桌上摊开两只泛黄的牛皮纸卷宗夹，标签写着 1995 年，背后是一排排铁皮档案柜
```
