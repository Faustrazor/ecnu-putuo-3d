# 资料与精度

本项目是华东师范大学普陀校区的非官方室外三维漫游。平面以公开地理数据为底图，建筑轮廓、构件与细节的证据强弱各不相同。学校不同年代的资料反映了改建前后的变化，演示场景没有统一的实测日期。

## 可核对的尺度

| 对象 | 建模依据与局限 |
| --- | --- |
| 校园平面 | [校区边界](https://www.openstreetmap.org/relation/6179557)、[丽娃河](https://www.openstreetmap.org/relation/5655265)、道路、建筑和部分树木取自 OpenStreetMap，结合下列校方地图核对。线段简化、缺漏和原始标注偏差会影响位置。 |
| 理科三馆前广场 | 以[地图点位](https://www.openstreetmap.org/node/1288652693)定位毛泽东像，正面朝向华夏路。按[校方刊载的介绍](https://www.ecnu.edu.cn/info/1095/1633.htm)取像身 7.1 米，含基座总高 12.26 米。参考[广场实拍](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_8.jpg)和[多角度照片](https://crt.com.cn/news2007/News/tgjx/2026/9/26928101930HK868J5C46D12KBKJ36K.html)建造静态模型。面部、衣褶、基座分层及台阶根据照片估计。 |
| 中山北路校门 | [校方改造纪实](https://www.ecnu.edu.cn/info/1094/54917.htm)记载原门高 15 米，宽 12 米，总宽 22 米。以此控制拱门比例，结合改造后的照片表现暖白石材与金色校名。字形为近似。 |
| 丽虹桥和华夏路 | 桥位取自[桥梁中心线](https://www.openstreetmap.org/way/97673851)，宽度参考[校园桥史](https://www.shobserver.cn/wx/detail.do?id=84227)。步行导览沿场景内的曲线累加距离约 579 米，包含校门外起点及绕行草坪的路段。实际步行距离因路线而异。 |
| 楼房 | 保留有标注的分段、底标高与屋顶轮廓。在 998 个带地图编号的建筑体块中，636 个有高度字段，218 个由楼层推算高度，144 个需估高。另有 5 个补绘体块。一栋楼常包含多个体块。窗洞、屋顶细节、色彩和局部立面主要依据照片和参数化规则重建。 |
| 其他 | 校内 834 个树木点位来自底图，其余树木为补植模拟。地形大致作平地处理。道路宽度、桥面拱度、水位、花木、栏杆、车辆、喷泉和背景楼群含估算或示意布置。夏雨岛局部参考改造方案。天空、水面、光照与环境音为渲染效果。 |

本项目缺少逐栋测距、全校点云和完整立面测绘资料。校园尺度以米表达，无法保证任一点位、外观和现状完全一致。仅供线上浏览，请勿据此判断通行条件或入校安排。

## 毛泽东像近观

[进入近观](https://faustrazor.github.io/ecnu-putuo-3d/?place=monument&mode=portrait) · [对照校内实拍](https://faustrazor.github.io/ecnu-putuo-3d/?place=monument&mode=compare)

正面比例依据 [Peter Potrowl 于 2010 年拍摄的广场照片](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_8.jpg)，侧前方轮廓及细节依据 [Jpbowen 于 2013 年拍摄的雕像照片](https://commons.wikimedia.org/wiki/File:Statue_of_Mao_Zedong,_East_China_Normal_University.JPG)。把眼角、眉弓、鼻翼、嘴角、耳廓和下颌投影到两个估计的仰拍机位，调整各部位的相对位置。结合两张照片的局部明暗估计表面起伏，并限制左右和相邻位置的偏差。额头、眼睑、口鼻、下巴上的痣及颈部连在同一曲面上。发束沿头部表面起伏，耳廓另外建模。

另参考[《人民画报》1963 年刊登的毛泽东侧面照片](https://commons.wikimedia.org/wiki/File:1963-11_1963_%E5%BA%86%E7%A5%9D%E4%B8%AD%E5%8D%8E%E4%BA%BA%E6%B0%91%E5%85%B1%E5%92%8C%E5%9B%BD%E6%88%90%E7%AB%8B%E5%8D%81%E5%9B%9B%E5%91%A8%E5%B9%B4_%E6%AF%9B%E6%B3%BD%E4%B8%9C%E5%9C%A8%E5%A4%A9%E5%AE%89%E9%97%A8%E5%9F%8E%E6%A5%BC.jpg)、[钱嗣杰 1965 年在武汉东湖宾馆等地的摄影作品](https://www.crt.com.cn/news2007/News/hsjt/2008/98/0898115922GAAKC5HFEBE075I1D256.html)和[共产党员网收录的历史照片](https://www.12371.cn/2021/12/26/ARTI1640485049308845.shtml)，核对发际线、眉眼和鼻唇侧影。人物历史照片仅供造型参考，网站不分发这些照片。

近观时使用同一雕像的高密度网格，视角为模拟长焦镜头。对照页的机位、太阳方向与照片显示范围均为估算。远距离仰拍会遮挡部分面部，明暗还受光线和石材风化影响。未获得原像扫描、面部实测数据或摄影测量标定资料，无法保证各角度与实物完全一致。

`monument.js` 及编译后的 `application.js` 中，`reliefGrid` 是根据上述两张校内照片估计的面部深度修正数据。原照片分别由 Peter Potrowl 按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) 和 Jpbowen 按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 授权。经投影、拟合和量化得到的修正数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。网格采样间隔代表建模分辨率，不能用于推断测量精度。

## 地图数据与许可

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。整理后的派生数据库 [survey.js](survey.js) 按 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 公开，可[下载完整数据文件](https://raw.githubusercontent.com/Faustrazor/ecnu-putuo-3d/main/survey.js)。地图摘取范围为东经 121.391° 至 121.411°、北纬 31.219° 至 31.237°。面要素经拼接、裁剪和简化，道路按宽度展开，另有人工补绘的部分。

坐标采用 WGS84，以丽虹桥附近的北纬 31.22890743°、东经 121.40144713° 为原点作方位等距投影。东向为 E，北向为 N，将 (E, −N) 在平面内旋转 15.817868° 得到 (x, z)，以对齐华夏路。y 轴向上。一个场景单位对应一米。坐标的保存位数仅用于绘图。

文件中的 `const SURVEY =` 之后、最后一个分号之前是标准 JSON。可读取以下字段。

- `outline` 为校界，`entry` 为校门外的可步行区域，`layers` 为地表与水岸，`roads` 为宽度、折线和步行道标记，`bridges` 为编号、两端平面坐标、宽度和模拟拱高。
- `footprints` 为占地边界，`buildings` 各行依次为编号、多边形、顶高、底高、层数、屋顶类型、屋顶高度、墙色、顶色、包围矩形和玻璃标记。负编号表示补绘。周边建筑另存于 `context`。
- `trees` 与 `infill` 分别为地图树木和补植点位，`benches`、`barriers`、`pitches`、`jets` 为座椅、围挡、球场和喷泉点位。三维细节在渲染时生成。

## 校园资料

- [华东师范大学地理科学学院 · 普陀校区地图](https://geo.ecnu.edu.cn/2c/a6/c43032a601254/page.htm) 与 [中北校区地图](https://life.ecnu.edu.cn/05/a4/c18590a198052/page.htm)
- [中山北路校门](https://www.ecnu.edu.cn/info/1094/54917.htm)、[群贤堂与华夏路](https://www.ecnu.edu.cn/info/1095/58394.htm)、[思群堂](https://www.ecnu.edu.cn/info/1426/70396.htm)
- [丽娃河与丽虹桥](https://ieeic.ecnu.edu.cn/e1/48/c4179a516424/page.htm)、[夏雨岛](https://foundation.ecnu.edu.cn/1f/dd/c30552a335837/page.htm)、[校园里的桥](https://www.shobserver.cn/wx/detail.do?id=84227)
- [普陀校区图书馆](https://lib.ecnu.edu.cn/zbtsgbj/list.htm)、[共青场](https://jjc.ecnu.edu.cn/e0/d4/c46160a712916/page.htm)、[理科三馆](https://www.ecnu.edu.cn/info/1095/1633.htm)、[办公楼](https://jjc.ecnu.edu.cn/5f/2e/c19424a220974/page.htm)
- [逸夫楼落成资料](https://www.ecnu.edu.cn/info/1095/8210.htm)、[校园景观](https://www.ecnu.edu.cn/info/1094/64583.htm)、[林荫道照片](https://touch.travel.qunar.com/comment/5999380)
- [校方三维地图「云萦丽娃」](https://3dmap.ecnu.edu.cn/)、[校方项目介绍](https://www.ecnu.edu.cn/info/1426/67239.htm)、[档案馆的实景项目](https://www.dag.ecnu.edu.cn/11173/list.htm)均为独立网站。页面仅提供前往这些网站的链接。校方图件、模型与全景资源未随本项目分发。

## 校园实拍

下列 20 张历史照片来自 Wikimedia Commons。点击说明文字可查看原始文件、原题名、作者信息与许可。Jpbowen 的雕像照片保留原始 JPEG 文件，对照时只显示局部，可点「查看全图」。其余 19 张照片经缩放和 WebP 压缩，保留各自的原许可。下表以简短的中文说明标识内容。拍摄年代不同，尤其是东大门的石材与校名样式会与模型存在差异。

载入画面用图 [intro.webp](textures/intro.webp) 为 Lt2818 的[丽娃河两岸实拍](https://commons.wikimedia.org/wiki/File:%E9%BA%97%E5%A8%83%E6%B2%B3.jpg)（2020）的缩小压缩版，沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。页面根据屏幕尺寸裁切显示并叠加深色渐变。

| 本地文件 | 说明与原图 | 拍摄年份 | 作者 | 许可 |
| --- | --- | --- | --- | --- |
| [c7.webp](photos/c7.webp) | [中山北路校门 · 翻新前](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_10.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c0.webp](photos/c0.webp) | [拱门和旧饰面](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_1.jpg) | 2009 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c8.webp](photos/c8.webp) | [旧门楣的近景](https://commons.wikimedia.org/wiki/File:Ecnu_zhongbei.jpg) | 2011 | Flsxx | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [c2.webp](photos/c2.webp) | [群贤堂与爱之坪](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_3.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c10.webp](photos/c10.webp) | [梧桐树下的草坪](https://commons.wikimedia.org/wiki/File:%E4%B8%8A%E6%B5%B7_%E6%99%AE%E9%99%80_%E5%8D%8E%E5%B8%88%E5%A4%A7_%E7%BE%A4%E8%B4%A4%E5%A0%82%E5%89%8D%E8%8D%89%E5%9D%AA.jpg) | 2010 | 上海道台 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [c9.webp](photos/c9.webp) | [思群堂东立面](https://commons.wikimedia.org/wiki/File:%E5%8D%8E%E4%B8%9C%E5%B8%88%E8%8C%83%E5%A4%A7%E5%AD%A6%E6%80%9D%E7%BE%A4%E5%A0%82.jpg) |  | Baidutieba985 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [c1.webp](photos/c1.webp) | [从草坪望向思群堂](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_2.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c4.webp](photos/c4.webp) | [共青场与看台](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_7.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c16.webp](photos/c16.webp) | [地理馆正面](https://commons.wikimedia.org/wiki/File:%E5%9C%B0%E7%90%86%E9%A6%86_-_Geography_Building_-_2010.12_-_panoramio.jpg) | 2010 | rheins | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c3.webp](photos/c3.webp) | [理科三馆前的草坪](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_6.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [monument.jpg](photos/monument.jpg) | [从三馆前广场仰望毛泽东像](https://commons.wikimedia.org/wiki/File:Statue_of_Mao_Zedong,_East_China_Normal_University.JPG) | 2013 | Jpbowen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [c5.webp](photos/c5.webp) | [理科三馆前的毛泽东像](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_8.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c15.webp](photos/c15.webp) | [丽虹桥畔](https://commons.wikimedia.org/wiki/File:%E4%B8%BD%E8%99%B9%E6%A1%A5_-_Lihong_Bridge_-_2010.12_-_panoramio.jpg) | 2010 | rheins | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [r5.webp](photos/r5.webp) | [丽娃河两岸](https://commons.wikimedia.org/wiki/File:%E9%BA%97%E5%A8%83%E6%B2%B3.jpg) | 2020 | Lt2818 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [r6.webp](photos/r6.webp) | [丽娃河夜景](https://commons.wikimedia.org/wiki/File:%E9%BA%97%E5%A8%83%E6%B2%B3%E5%A4%9C%E6%99%AF.jpg) | 2020 | Lt2818 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [r1.webp](photos/r1.webp) | [河畔的水杉](https://commons.wikimedia.org/wiki/File:East_China_Normal_University_-_Putuo_campus_4.jpg) | 2010 | Peter Potrowl | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [r0.webp](photos/r0.webp) | [河中的喷泉](https://commons.wikimedia.org/wiki/File:ECNU_Fountain.jpg) | 2005 | Adam Schorsch from Shanghai | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| [r3.webp](photos/r3.webp) | [丽娃河的浮叶植物](https://commons.wikimedia.org/wiki/File:Liwahe_ecnu.jpg) | 2011 | Flsxx | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [r4.webp](photos/r4.webp) | [水岸倒影](https://commons.wikimedia.org/wiki/File:%E4%B8%BD%E5%A8%83%E6%B2%B3_-_Liwa_River_-_2010.12_-_panoramio.jpg) | 2010 | rheins | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |
| [c17.webp](photos/c17.webp) | [心理学楼与河道](https://commons.wikimedia.org/wiki/File:Psychology_Building_at_East_China_Normal_University.jpg) | 2009 | Gaynor Barton | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |

## 材质与字体

以下资源来自 [Poly Haven](https://polyhaven.com/license)，以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 提供。地表与建筑纹理经处理后合并为 `textures/surfaces.webp`，天空贴图为 `textures/sky.webp`。

| 资源 | 作者 |
| --- | --- |
| [Grass Ground](https://polyhaven.com/a/grass_ground) | Charlotte Baglioni |
| [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) | Dimitrios Savva |
| [Asphalt 01](https://polyhaven.com/a/asphalt_01) | Dario Barresi, Charlotte Baglioni |
| [Concrete Pavement 02](https://polyhaven.com/a/concrete_pavement_02) | Charlotte Baglioni |
| [Concrete Pavers 02](https://polyhaven.com/a/concrete_pavers_02) | Amal Kumar |
| [Granite Tile 03](https://polyhaven.com/a/granite_tile_03) | Charlotte Baglioni |
| [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel |
| [Red Brick 03](https://polyhaven.com/a/red_brick_03) | Rob Tuytel |
| [Grey Roof 01](https://polyhaven.com/a/grey_roof_01) | Rob Tuytel |
| [Bark Platanus](https://polyhaven.com/a/bark_platanus) | Dimitrios Savva |
| [Stone Tiles 02](https://polyhaven.com/a/stone_tiles_02) | Charlotte Baglioni |
| [Concrete Floor Worn 02](https://polyhaven.com/a/concrete_floor_worn_02) | Dimitrios Savva |
| [Red Brick](https://polyhaven.com/a/red_brick) | Rob Tuytel |
| [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) | Amal Kumar |
| [Leafy Grass](https://polyhaven.com/a/leafy_grass) | Charlotte Baglioni |
| [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004) | Dario Barresi, Charlotte Baglioni |
| [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal, Jarod Guest |

树木贴图 `textures/woodland.webp` 使用程序生成的枝叶绘制。标牌贴图 `textures/type.png` 使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 等字体栅格化制作，项目不分发字体文件。渲染引擎使用 [Three.js r180](https://github.com/mrdoob/three.js/tree/r180)，详见 [MIT 许可](THREE-LICENSE.txt)。
