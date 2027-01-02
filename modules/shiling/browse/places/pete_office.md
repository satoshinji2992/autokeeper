# 皮特的办公室

[返回《失灵》](../../README.md) · 主持资料，含剧透

```yaml
id: pete_office
name: 皮特的办公室
read_aloud: 角落的办公室，落地窗外是街景。磁带架倒在地上，磁带散了一地。桌面空荡荡的，电脑不翼而飞。
keeper: 环境腐化 3。奥斯丁以私人空间为由婉拒，出示警方等官方身份就立刻同意（他担心皮特）。剧院门（阈值 30）：落地窗变成木质推拉门，通向剧院走廊。
features:
- 散落的磁带
- 空荡的桌面
- 书桌抽屉
- 落地窗
art: pete_office
within: antler_media
outdoors: false
ground: building
looks:
- when: knows:players:clue:c_pete_photos
  change: 拉开的抽屉里躺着一沓照片，有的是夜里隔窗偷拍、噪点很重的画面，其中一张拍到了路牌
  'on': pete_desk_drawer
views:
- key: pete_fallen_tapes
  label: 倒下的磁带架
  features:
  - 散落的磁带
  - 空荡的桌面
  - 落地窗
  prompt: 办公室一角，靠落地窗的磁带架倒在地上，盒式磁带散了一地；办公桌反常地空荡，没有电脑；窗外是街景
- key: pete_desk_drawer
  label: 书桌抽屉
  features:
  - 书桌抽屉
  prompt: 空荡办公桌的抽屉，拉手旁有磨痕，抽屉合着
```
