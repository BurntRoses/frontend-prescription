import {spatialLimits,spatialPresets,spatialShapes,spatialEnvironments,spatialBackdrops} from './spatial-presets';
export type MaterialParameters=Record<string,string|number|boolean>;
export type MaterialControl={key:string;label:string;type:'range';min:number;max:number;step:number;value:number}|{key:string;label:string;type:'choice';options:{id:string;label:string}[];value:string}|{key:string;label:string;type:'toggle';value:boolean};
const range=(key:string,label:string,min:number,max:number,step:number,value:number):MaterialControl=>({key,label,type:'range',min,max,step,value});
const choice=(key:string,label:string,options:[string,string][],value=options[0][0]):MaterialControl=>({key,label,type:'choice',options:options.map(([id,label])=>({id,label})),value});
export const opticalCatalog:Record<string,{label:string;variants:{id:string;label:string}[];controls:MaterialControl[]}>= {
 'God Rays':{label:'放射光束',variants:[{id:'linear',label:'斜向细光束'},{id:'default',label:'蓝紫放射光'},{id:'warp',label:'金粉星芒'},{id:'ether',label:'雾中点光'}],controls:[range('density','光束密度',0,1,.01,.3),range('spotty','光斑',0,1,.01,.3),range('midSize','中心范围',0,1,.01,.2),range('midIntensity','中心亮度',0,1,.01,.4),range('intensity','光强',0,1,.01,.8),range('bloom','辉光',0,1,.01,.4)]},
 'Liquid Metal':{label:'液态金属',variants:[{id:'default',label:'银色菱面'},{id:'noir',label:'黑底铬面'},{id:'backdrop',label:'全幅金属波纹'},{id:'stripes',label:'环纹金属球'}],controls:[choice('shape','形态',[['none','全幅'],['circle','圆形'],['daisy','花瓣'],['diamond','菱形'],['metaballs','液滴']]),range('repetition','条纹密度',1,10,.1,2),range('distortion','扭曲',0,1,.01,.07),range('contour','轮廓',0,1,.01,.4),range('softness','柔度',0,1,.01,.1),range('shiftRed','红色偏移',-1,1,.01,.3),range('shiftBlue','蓝色偏移',-1,1,.01,.3),range('angle','光照方向',0,360,1,0)]},
 'Mesh Gradient':{label:'流动渐变',variants:[{id:'beach',label:'浅蓝与暖黄'},{id:'ink',label:'黑白渐变'},{id:'purple',label:'双层蓝紫'},{id:'default',label:'玫红与靛蓝'}],controls:[range('distortion','扭曲',0,1,.01,.8),range('swirl','旋流',0,1,.01,.1),range('grainMixer','混色颗粒',0,1,.01,0),range('grainOverlay','表面颗粒',0,1,.01,0)]},
 'Grain Gradient':{label:'颗粒渐变',variants:[{id:'wave',label:'金色沙丘'},{id:'dots',label:'彩色网点'},{id:'truchet',label:'拼接弧线'},{id:'ripple',label:'同心涟漪'},{id:'blob',label:'暗色粒团'},{id:'default',label:'蓝紫色角'}],controls:[choice('shape','形态',[['wave','波面'],['dots','网点'],['truchet','拼接'],['corners','角点'],['ripple','涟漪'],['blob','团簇'],['sphere','球面']]),range('noise','颗粒',0,1,.01,.25),range('softness','过渡',0,1,.01,.5),range('intensity','强度',0,1,.01,.5)]},
 'Warp':{label:'扭曲色带',variants:[{id:'live-ink',label:'黑白墨流'},{id:'kelp',label:'青绿条纹'},{id:'nectar',label:'琥珀光带'},{id:'passion',label:'暖红折带'},{id:'cauldron-pot',label:'深绿漩涡'},{id:'default',label:'紫色卷纹'}],controls:[choice('shape','形态',[['checks','格纹'],['stripes','条纹'],['edge','分界']]),range('proportion','色彩占比',0,1,.01,.5),range('distortion','扭曲',0,1,.01,.25),range('swirl','旋流',0,1,.01,.8),range('swirlIterations','旋流层数',2,20,1,10),range('shapeScale','纹样尺度',0,1,.01,.1),range('softness','过渡',0,2,.01,1)]},
 'Metaballs':{label:'融合液滴',variants:[{id:'ink-drops',label:'黑色小墨滴'},{id:'default',label:'暖色液滴'},{id:'background',label:'全幅融色'},{id:'solar',label:'蓝底金滴'}],controls:[range('count','液滴数量',1,20,.1,10),range('size','液滴尺寸',0,1,.01,.5)]},
 'Paper Texture':{label:'纸张纹理',variants:[{id:'default',label:'交叉折痕'},{id:'spread',label:'方格折纸'},{id:'creased',label:'斜向折纹'},{id:'flat',label:'平整纤维'}],controls:[range('angle','光照方向',0,360,1,300),range('seed','纹理种子',0,1000,1,4),range('roughness','粗糙',0,1,.01,.4),range('roughnessSize','颗粒尺度',0,1,.01,.5),range('roughnessRows','纤维排列',0,1,.01,0),range('fiber','纤维',0,1,.01,.4),range('fiberSize','纤维尺度',0,1,.01,.5),range('folds','折痕',0,1,.01,.5),range('foldSizeX','横向折幅',0,1,.01,1),range('foldSizeY','纵向折幅',0,1,.01,1),range('foldOffsetX','横向折位',0,1,.01,0),range('foldOffsetY','纵向折位',0,1,.01,0),range('wrinkles','褶皱',0,1,.01,1),range('wrinkleSize','褶皱尺度',0,1,.01,.65),range('crumples','揉皱',0,1,.01,0),range('crumpleCount','揉皱数量',2,15,1,6),range('drops','水痕',0,1,.01,.4)]},
};
export const materialControlsFor=(name:string)=>opticalCatalog[name]?.controls??[];
export {glassVariants} from './glass-settings';
export const spatialVariants=[{id:'glass',label:'玻璃'},{id:'chrome',label:'镀铬'},{id:'ceramic',label:'陶瓷'}];
export const spatialControls:MaterialControl[]=[
 {key:'shape',label:'形体',type:'choice',value:'ring',options:[...spatialShapes]},
 {key:'environment',label:'灯光',type:'choice',value:'studio',options:[...spatialEnvironments]},
 {key:'backdrop',label:'背景',type:'choice',value:'field',options:[...spatialBackdrops]},
 ...(['roughness','thickness','ior','speed'] as const).map(key=>{const [min,max,step]=spatialLimits[key];return range(key,({roughness:'粗糙度',thickness:'厚度',ior:'折射率',speed:'速度'})[key],min,max,step,spatialPresets[0][key]);}),
 {key:'running',label:'自动旋转',type:'toggle',value:true},
];
export const shaderId=(name:string)=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
