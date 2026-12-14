# 漫游华东师大 · 普陀校区

[打开 3D 校园](https://faustrazor.github.io/ecnu-putuo-3d/)

从中山北路 3663 号的东大门出发，沿华夏路往西走。路上经过爱之坪和两座桥，可以绕到图书馆，也可以沿丽娃河上行，到夏雨岛走一走。

这是一个**非官方**的校园室外漫游作品。模型依据公开校园地图和建筑资料手工简化。楼间距离、建筑细部、门禁、植被和道路均有艺术化处理。它不提供实地导航，也不反映当前的入校安排。

## 怎么逛

| 模式 | 操作 |
| --- | --- |
| 俯瞰 | 拖动旋转，滚轮缩放，右键拖动或方向键平移。手机支持双指缩放与平移。 |
| 漫步 | 双击地面，或从地标介绍中选择“在此漫步”。按 WASD 或方向键走，按住 Shift 加速，拖动环顾。手机用左下方摇杆。 |
| 导览 | 自动游览十站，支持暂停、继续、上一站和下一站。 |
| 定位 | 点按画面中的地标、底部插画或小地图。按 M 打开地图，H 显隐标签，Home 回到全景，Esc 退出当前模式。 |
| 氛围 | 右上角切换日间、黄昏和夜晚。环境音默认关闭，开启后会合成风声和鸟鸣。 |

推荐使用支持 WebGL 2 的新版浏览器。无法获得 WebGL 2 上下文时，页面会提供可平移、缩放和点选地标的平面导览。

## 本地使用

下载并解压整个项目，直接用浏览器打开 `index.html`。也可以在项目根目录运行 `python -m http.server 8080`，再访问 `http://localhost:8080/`。页面不需要 API 密钥、外部模型服务或在线地图接口。点击“延伸阅读”会前往外部资料页面。

所有脚本均为静态资源。发布到 GitHub Pages 时，在仓库的 Settings → Pages 中选择 Deploy from a branch，使用 main 分支根目录。

## 源文件

- `index.html`、`style.css`、`icons.js` 构成界面与地标插画。
- `campus.js` 保存局部坐标、游览点、步行落点及导览顺序。
- `scene.js`、`buildings.js`、`gardens.js`、`water.js` 生成三维场景、日照、人物和水面。
- `explore.js` 处理相机、键盘、指针、触屏和导览状态。
- `maps.js` 与 `fallback.js` 绘制方位图及无 WebGL 时的平面导览。
- `three.min.js` 是随站点分发的 [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) 浏览器构建，许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。

## 参考资料

场景与插画使用代码绘制。学校地图和建筑照片仅用于核对空间关系与外观，未打包进网站。

- [华东师范大学地理科学学院 · 普陀校区地图](https://geo.ecnu.edu.cn/2c/a6/c43032a601254/page.htm) 与 [中北校区地图](https://life.ecnu.edu.cn/05/a4/c18590a198052/page.htm)
- [中山北路校门](https://www.ecnu.edu.cn/info/1094/54917.htm)、[群贤堂与华夏路](https://www.ecnu.edu.cn/info/1095/58394.htm)、[思群堂](https://www.ecnu.edu.cn/info/1426/70396.htm)
- [丽娃河与丽虹桥](https://ieeic.ecnu.edu.cn/e1/48/c4179a516424/page.htm)、[夏雨岛](https://foundation.ecnu.edu.cn/1f/dd/c30552a335837/page.htm)、[校园里的桥](https://www.shobserver.cn/wx/detail.do?id=84227)
- [普陀校区图书馆](https://lib.ecnu.edu.cn/zbtsgbj/list.htm)、[共青场](https://jjc.ecnu.edu.cn/e0/d4/c46160a712916/page.htm)、[理科三馆](https://www.ecnu.edu.cn/info/1095/1633.htm)、[办公楼](https://jjc.ecnu.edu.cn/5f/2e/c19424a220974/page.htm)
