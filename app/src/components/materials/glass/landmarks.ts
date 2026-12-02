import {landmarkImages} from './landmarks-media';

/** IDs, positions and elevations retain Apple's LandmarkData.swift records.
 * Chinese descriptions condense the corresponding English sample entries. */
export type Landmark={id:number;name:string;location:string;continent:string;latitude:number;longitude:number;elevation:string;image:string;description:string[]};
export const landmarkContinents=['亚洲','欧洲','北美洲','非洲'];
export const landmarks:Landmark[]=[
 {id:1016,name:'富士山',location:'日本',continent:'亚洲',latitude:35.36072,longitude:138.72744,elevation:'3,776 米',image:landmarkImages.fuji,description:['富士山是日本最高的山峰。山体呈近乎对称的火山锥，山顶常有积雪；天气晴朗时，东京也能望见它。富士山仍是一座活火山，上一次喷发发生于 1707 年。','山麓森林与高山地带形成不同的生态区域。海拔上升后，乔木逐渐减少，耐寒植物覆盖岩石与火山土。']},
 {id:1015,name:'阿尔卑斯山',location:'欧洲',continent:'欧洲',latitude:46.77367,longitude:10.54773,elevation:'最高约 4,800 米',image:landmarkImages.alps,description:['阿尔卑斯山西起法国尼斯，东至意大利的里雅斯特，横跨八个国家。板块碰撞持续抬升岩层，塑造了今天的山峰与山谷。','高海拔环境孕育出独特的动植物。雪绒花生长于石灰岩间，土拨鼠在地下筑巢，山羊和羚羊栖息于高低不同的山地。']},
 {id:1004,name:'大峡谷',location:'美国 · 亚利桑那州',continent:'北美洲',latitude:36.21904,longitude:-113.16096,elevation:'800–2,000 米',image:landmarkImages.canyon,description:['科罗拉多河经过数百万年的侵蚀，形成了长约 446 公里的大峡谷。红、橙与紫色岩层记录了地球漫长的地质变化。','从谷底的古老岩层到边缘较年轻的石灰岩，风与水持续改变悬崖、台地和支谷。植被也随海拔变化，从沙漠仙人掌过渡到高处的松杉林。']},
 {id:1005,name:'尼亚加拉瀑布',location:'加拿大 · 安大略省 / 美国 · 纽约州',continent:'北美洲',latitude:43.07792,longitude:-79.07401,elevation:'108 米',image:landmarkImages.niagara,description:['尼亚加拉瀑布由马蹄瀑布、美国瀑布和新娘面纱瀑布组成，横跨加拿大与美国边界。水流来自五大湖中的伊利湖。','瀑布始于上一次冰期结束后的地貌变化。奔流持续侵蚀沉积岩层，河岸植被与水雾共同维系周围的生态环境。']},
 {id:1009,name:'缪尔红木森林',location:'美国 · 加利福尼亚州',continent:'北美洲',latitude:37.8922,longitude:-122.57482,elevation:'166 米',image:landmarkImages.muir,description:['缪尔红木森林位于加利福尼亚州海岸山地。高大的海岸红杉构成浓密树冠，林下步道沿溪流穿过森林。','凉爽的海雾为森林补充水分。蕨类和苔藓生长于阴湿的林地，倒木与树洞为多种动物提供栖息环境。']},
 {id:1001,name:'撒哈拉沙漠',location:'非洲',continent:'非洲',latitude:23.90013,longitude:10.33569,elevation:'约 300 米',image:landmarkImages.sahara,description:['撒哈拉沙漠覆盖非洲北部大片区域，面积约 920 万平方公里。沙丘、砾石平原与岩石高原构成多种地貌。','风蚀塑造了悬崖、岩拱与峡谷。地下含水层保存着古老水源，绿洲则为耐旱植物、动物及迁徙鸟类提供生存条件。']},
];
