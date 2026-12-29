# 30-1-2201 3D Home

Home Assistant 真 3D 房屋卡片（基于 floor3d-card 1.5.3）+ 本户型 OBJ/MTL 模型。

- `floor3d-card.js` — 3D 卡片前端资源
- `house.obj` / `house.mtl` — 本户 30-1-2201 的 3D 模型（单位 cm）

卡片配置示例：

```yaml
type: custom:floor3d-card
path: /local/community/ha-3d-home-2201/
objfile: house.obj
mtlfile: house.mtl
```
