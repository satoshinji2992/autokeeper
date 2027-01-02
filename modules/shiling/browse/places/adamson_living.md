# 亚当森住所·一层

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: adamson_living
name: 亚当森住所·一层
read_aloud: 灯全关着，水电却正常。进门就是楼梯。生活区有人打扫过，很多房间却久未使用，空气里一股腐败的潮味。客厅里摞着几堆书。
keeper: 书摞中有《博尔赫斯小说集》《纸牌大学（第二卷）》（特工家里或许有第一卷）。腐化 >25 时，客厅书堆里的某本书会被看成《瓦普内克剧院》。
features:
- 客厅的书堆
- 楼梯
art: adamson_living
within: adamson_house
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_warpneck
  change: 书堆里多出一本棉线装订的正方形手绘画册，封面是黑色涂鸦字体
  'on': adamson_book_stacks
views:
- key: adamson_book_stacks
  label: 客厅里摞着的书
  features:
  - 客厅的书堆
  prompt: 灯全关着的客厅，桌面上摞着几堆旧书，书脊朝外，薄灰，窗外的微光照在书堆上，空气潮闷
```
