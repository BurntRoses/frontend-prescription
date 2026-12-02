/** Project-owned combinations of shadcn Button, Phosphor and Motion. */
export const buttonItemId='shadcn/button';
export const buttonAxes={
 role:{label:'用途',options:[['action','操作'],['save','保存'],['copy','复制'],['toggle','收藏'],['danger','移除']]},
 content:{label:'内容',options:[['text','文字'],['leading','图标＋文字'],['trailing','文字＋图标'],['icon','图标']]},
 shape:{label:'形状',options:[['auto','随内容'],['wide','宽幅'],['tile','方形']]},
 radius:{label:'圆角',options:[['sharp','直角'],['small','小圆角'],['soft','大圆角'],['pill','全圆角']]},
 size:{label:'尺寸',options:[['compact','紧凑'],['regular','标准'],['large','宽松']]},
 emphasis:{label:'层级',options:[['solid','实心'],['soft','柔色'],['outline','线框'],['ghost','透明']]},
 color:{label:'颜色',options:[['neutral','中性'],['accent','项目色'],['green','绿色'],['amber','琥珀'],['red','红色']]},
 surface:{label:'材质',options:[['flat','平面'],['gloss','亮面'],['satin','缎面']]},
 border:{label:'边线',options:[['auto','随层级'],['none','无'],['fine','细线'],['strong','粗线'],['dashed','虚线']]},
 borderColor:{label:'线色',options:[['auto','随按钮'],['neutral','中性'],['accent','项目色']]},
 shadow:{label:'阴影',options:[['none','无'],['contact','贴合'],['raised','悬浮']]},
 light:{label:'光感',options:[['none','无'],['edge','边缘光'],['sweep','扫光'],['pointer','随指光']]},
 motion:{label:'动态',options:[['precise','轻触'],['spring','回弹'],['lift','抬升'],['ripple','涟漪']]},
 feedback:{label:'反馈',options:[['instant','即时'],['label','文字结果'],['icon','图标结果'],['progress','加载与结果']]},
} as const;
export type ButtonAxis=keyof typeof buttonAxes;
export type ButtonConfig={[K in ButtonAxis]:typeof buttonAxes[K]['options'][number][0]}&{accent:string;radiusPx?:number;heightPx?:number;inputMode?:string};
export const defaultButtonConfig:ButtonConfig={role:'action',content:'leading',shape:'auto',radius:'small',size:'regular',emphasis:'solid',color:'neutral',surface:'flat',border:'auto',borderColor:'auto',shadow:'none',light:'none',motion:'precise',feedback:'icon',accent:'#38664c'};
/** Style decisions are shared by every asset. Role and content belong to usage examples. */
export const buttonStyleAxes=['emphasis','color','surface','border','borderColor','shadow','light','motion','feedback'] as const satisfies readonly ButtonAxis[];
export type ButtonStyleAxis=typeof buttonStyleAxes[number];
export const bookmarkButtonAsset = {id:'toggle',label:'图标切换',role:'toggle',content:'icon'} as const;
export const buttonAssets=[
 {id:'command',label:'图文按钮',role:'action',content:'leading'},
 {id:'submit',label:'提交按钮',role:'save',content:'leading'},
 {id:'clipboard',label:'剪贴板',role:'copy',content:'leading'},
 bookmarkButtonAsset,
 {id:'destructive',label:'危险操作',role:'danger',content:'leading'},
] as const satisfies readonly {id:string;label:string;role:ButtonConfig['role'];content:ButtonConfig['content']}[];
export function buttonAssetConfig(style:ButtonConfig,asset:typeof buttonAssets[number]):ButtonConfig{
 return {...style,role:asset.role,content:asset.content,shape:'auto',...(asset.role==='danger'?{color:'red' as const}:{})};
}
export const buttonPresets=[
 {id:'essential',label:'平面实色',config:{...defaultButtonConfig,color:'accent'}},
 {id:'quiet',label:'透明轻量',config:{...defaultButtonConfig,emphasis:'ghost'}},
 {id:'outline',label:'细线轮廓',config:{...defaultButtonConfig,color:'accent',emphasis:'outline',border:'fine'}},
 {id:'surface',label:'亮面高光',config:{...defaultButtonConfig,color:'accent',surface:'gloss',shadow:'contact',light:'edge',motion:'spring',feedback:'label'}},
 {id:'soft',label:'柔色表面',config:{...defaultButtonConfig,emphasis:'soft',color:'accent',motion:'spring'}},
 {id:'raised',label:'悬浮层次',config:{...defaultButtonConfig,color:'accent',shadow:'raised',motion:'lift',feedback:'progress'}},
] satisfies {id:string;label:string;config:ButtonConfig}[];
// Both transparent levels use the same fill. An explicit border determines which level is visible.
function transparentLevel({emphasis,border}:ButtonConfig):ButtonConfig['emphasis']{
 if(border==='auto'||emphasis==='solid'||emphasis==='soft')return emphasis;
 return border==='none'?'ghost':'outline';
}

export function buttonStyleChange(config:ButtonConfig,axis:ButtonStyleAxis,value:string):Partial<ButtonConfig>{
 const change:Partial<ButtonConfig>={[axis]:value};
 const next={...config,...change};
 const level=transparentLevel(next);
 if(axis==='emphasis'&&level!==next.emphasis)return {...change,border:'auto'};
 if(axis==='border'&&level!==config.emphasis)return {...change,emphasis:level};
 return change;
}

export function readButtonConfig(parameters:Record<string,string|number|boolean>={}):ButtonConfig{
 const result={...defaultButtonConfig};
 for(const key of Object.keys(buttonAxes) as ButtonAxis[]){const value=parameters['button_'+key];if(buttonAxes[key].options.some(option=>option[0]===value))Object.assign(result,{[key]:value});}
 if(typeof parameters.button_accent==='string'&&/^#[\da-f]{6}$/i.test(parameters.button_accent))result.accent=parameters.button_accent;
 if(typeof parameters.button_radiusPx==='number'&&Number.isFinite(parameters.button_radiusPx))result.radiusPx=Math.max(0,Math.min(999,parameters.button_radiusPx));
 if(typeof parameters.button_heightPx==='number'&&Number.isFinite(parameters.button_heightPx))result.heightPx=Math.max(28,Math.min(72,parameters.button_heightPx));
 if(['pointer','touch','hybrid'].includes(String(parameters.button_inputMode)))result.inputMode=String(parameters.button_inputMode);
 result.emphasis=transparentLevel(result);
 return result;
}
export function buttonParameters(config:ButtonConfig):Record<string,string|number|boolean>{return {buttonSystem:true,...Object.fromEntries(Object.entries(config).filter(([,value])=>value!==undefined).map(([key,value])=>['button_'+key,value]))};}
/** New prescriptions carry a style, without the currently demonstrated business action. */
export function buttonStyleParameters(parameters:Record<string,string|number|boolean>):Record<string,string|number|boolean>{
 const config=readButtonConfig(parameters);
 return {buttonSystem:true,...Object.fromEntries(buttonStyleAxes.map(key=>['button_'+key,config[key]])),button_inherit:typeof parameters.button_inherit==='string'?parameters.button_inherit:'',...Object.fromEntries(['radius','size','radiusPx','heightPx','inputMode','accent'].flatMap(key=>parameters['button_'+key]===undefined?[]:[['button_'+key,parameters['button_'+key]]]))};
}
export function buttonDimensions(config:ButtonConfig){
 return {
  radius:config.radiusPx??({sharp:0,small:6,soft:12,pill:999})[config.radius],
  height:config.heightPx??({compact:32,regular:40,large:48})[config.size],
 };
}
export function buttonSpecification(parameters: Record<string,string|number|boolean>) {
 const config = readButtonConfig(parameters);
 return {
  schema: 'frontend-button/v2',
  axes: Object.fromEntries(buttonStyleAxes.map(key => [key, {
   value: config[key], label: buttonAxes[key].options.find(option => option[0] === config[key])![1],
  }])),
  accent: config.accent,
  projectLinks: typeof parameters.button_inherit === 'string' ? parameters.button_inherit.split(',').filter(Boolean) : [],
  inputMode: config.inputMode ?? 'pointer',
  resolved: buttonDimensions(config),
  assets: {
   forms: ['文字按钮','图文按钮','图标按钮','按钮组'],
   states: ['默认','悬停','聚焦','按下','加载','完成','错误','禁用','切换'],
   content: '由目标任务提供动作、标签、图标及数据；试用内容不构成页面需求。',
  },
  implementation: {primitive:'shadcn/ui Button',icons:'Phosphor',motion:'Motion',composition:'共享组件及样式规则，业务操作通过回调接入。'},
  rules: [
   '按钮轮廓、圆角和尺寸来自基础规范，各组件共用同一尺度。',
   '主操作、次操作、文字操作、切换和危险操作采用同一风格，按语义分配层级及颜色。',
   '填充、边线、材质、阴影和光感独立组合，线框层级默认使用细线。',
   '具体动作由目标任务确定，按动作生成相应组件、状态和回调。',
   '危险操作使用语义色，移除提供撤销。',
   '加载期间阻止重复提交，完成和失败在按钮内部反馈。',
   '独立图标按钮提供可访问名称。切换按钮的操作名称固定，aria-pressed 与选中值同步。',
   '选中底色覆盖按钮表面，键盘焦点显示在内侧。高对比模式使用系统高亮底色和配套文字色。',
   '减少动态时保留可见状态，取消位移、涟漪与扫光。',
  ],
 };
}
