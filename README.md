# 漫游华东师大 · 普陀校区

[从东大门进校园](https://faustrazor.github.io/ecnu-putuo-3d/) · [沿华夏路漫步](https://faustrazor.github.io/ecnu-putuo-3d/?mode=avenue) · [三馆前广场](https://faustrazor.github.io/ecnu-putuo-3d/?place=science) · [近观毛泽东像](https://faustrazor.github.io/ecnu-putuo-3d/?place=monument&mode=portrait) · [雕像与实拍对照](https://faustrazor.github.io/ecnu-putuo-3d/?place=monument&mode=compare) · [俯瞰全校](https://faustrazor.github.io/ecnu-putuo-3d/?place=home)

从中山北路 3663 号出发，穿过校门，沿华夏路向西走。过赤水桥和丽虹桥后，理科三馆和广场上的毛泽东像就在前方。也可以从桥头转向北，沿丽娃河去共青场和夏雨岛。

这是一个非官方的室外三维漫游项目。校区平面按米投影，建筑以公开轮廓和高度资料为基础，重点地标参照照片单独建模。缺少实测数据的楼高、立面、植被和雕塑细节有估算。模型不代表实时校况或实际通行条件。详见[资料、精度与许可](SOURCES.md)。

## 怎么逛

| 功能 | 操作 |
| --- | --- |
| 自由漫步 | 拖动环顾，WASD 或方向键行走，按住 Shift 加速。手机使用左下角摇杆。 |
| 沿华夏路漫步 | 点「导览」进入约 579 米的连续步行路线。可暂停、切换路段和 1×、2×、4× 步速。手动移动即可接管。 |
| 俯瞰 | 拖动旋转，滚轮缩放，右键拖动或方向键平移。手机双指缩放和平移。双击地面或选择「在此漫步」回到地面。 |
| 空中导览 | 依次查看 11 处地标。可暂停、继续或切换站点。 |
| 定位 | 点击场景地标、底部地点或小地图。按 M 打开地图，H 显隐标签，Home 回到全景，Esc 退出当前模式。 |
| 近观雕像 | 到毛泽东像或理科三馆后点「近观雕像」。可切换正面、侧前方和广场仰望。拖动或按方向键改变视角，用滚轮或双指缩放。按 Home 回到正面。 |
| 实拍对照 | 近观时点「实拍对照」，以相近仰角比对三维复原与 2013 年校内原照。点「查看全图」可见广场全貌。按 Esc 逐级返回。 |
| 校园实拍 | 在照片中左右切换，查看拍摄年份与出处，或点「前往此处」回到模型。 |
| 光照与声音 | 右上角切换日间、黄昏和夜晚。环境音默认关闭。 |

点选地标后，可复制浏览器地址分享该地点的预设视角。例如，添加 `?place=river` 从丽虹桥出发，或添加 `?mode=fly&place=science` 俯看理科三馆。可选地点为 `home`、`gate`、`qunxian`、`siqun`、`chishui`、`office`、`library`、`river`、`island`、`field`、`monument` 和 `science`。

## 本地运行与发布

下载并解压仓库，在含 `index.html` 的目录内运行以下命令，再访问 [本机预览](http://127.0.0.1:8080/)。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

推荐启用硬件加速并使用支持 WebGL 2 的浏览器。缺少 WebGL 2 时提供[平面导览](https://faustrazor.github.io/ecnu-putuo-3d/?mode=map)。本站自带场景、贴图、实拍和渲染库，无需 API 密钥。校方实景、原图和延伸阅读在新窗口打开，访问外部资料需要联网。

GitHub Pages 发布源为 `main` 分支根目录。仓库内自带可直接部署的 `application.js`。若修改源文件，运行 `node build.cjs` 重新合并脚本并更新缓存标识，随后一并提交 `application.js`、`index.html` 和改动的源文件即可。构建只用到 Node.js 标准库。

## 源码导读

- `survey.js` 保存按米投影的地图数据库。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
- `campus.js` 定义地点、碰撞边界与步行路线，`explore.js` 处理视角、输入、导览与图库。
- `geometry.js`、`scene.js`、`light.js`、`optics.js` 处理几何分组、材质、光照、反射和阴影。
- `buildings.js`、`monument.js`、`water.js`、`grove.js`、`gardens.js`、`street.js` 分别构建建筑、广场雕塑、水陆地形、树木和街景。
- `index.html`、`style.css`、`icons.js` 构成界面，`maps.js` 与 `fallback.js` 绘制地图及平面导览。
- 近观时按需生成更密的静态面部网格。[复原方法与局限](SOURCES.md#毛泽东像近观)说明了使用的资料和估算方法。
- `photos.js` 记录 [20 张实拍的来源和许可](SOURCES.md#校园实拍)。`photos/` 与 `textures/` 存放照片与贴图。
- `three.min.js` 为 [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) 的精简构建，随附 [MIT 许可](THREE-LICENSE.txt)。
