export type Family='button'|'input'|'number'|'password'|'otp'|'select'|'combobox'|'checkbox'|'radio'|'switch'|'slider'|'color'|'rating'|'date'|'upload'|'tags'|'tree'|'table'|'tabs'|'navigation'|'stepper'|'pagination'|'accordion'|'dialog'|'drawer'|'menu'|'popover'|'tooltip'|'toast'|'alert'|'progress'|'skeleton'|'avatar'|'badge'|'card'|'layout'|'typography'|'editor'|'code'|'chart'|'nodes'|'motion'|'scroll'|'spatial'|'icons'|'archive'|'utility';
export const familyLabels:Record<Family,string>={button:'按钮与操作',input:'文字输入',number:'数字输入',password:'密码',otp:'验证码',select:'单值选择',combobox:'搜索选择',checkbox:'多选',radio:'单选',switch:'开关',slider:'滑杆',color:'颜色',rating:'评分',date:'日期与时间',upload:'上传',tags:'标签输入',tree:'树形集合',table:'数据表格',tabs:'页签',navigation:'导航',stepper:'步骤',pagination:'分页',accordion:'折叠',dialog:'对话框',drawer:'抽屉',menu:'命令菜单',popover:'气泡面板',tooltip:'提示',toast:'短时反馈',alert:'状态通知',progress:'进度',skeleton:'骨架屏',avatar:'头像',badge:'标记',card:'内容容器',layout:'布局',typography:'排版',editor:'内容编辑',code:'代码编辑',chart:'图表',nodes:'节点画布',motion:'动态构件',scroll:'滚动',spatial:'空间与材质',icons:'图标',archive:'打包',utility:'系统能力'};
export const groups=[{id:'all',label:'全部',families:[]},{id:'input',label:'输入与选择',families:['input','number','password','otp','select','combobox','checkbox','radio','switch','slider','color','rating','date','upload','tags']},{id:'action',label:'操作与导航',families:['button','tabs','navigation','stepper','pagination','accordion','menu']},{id:'overlay',label:'浮层与反馈',families:['dialog','drawer','popover','tooltip','toast','alert','progress','skeleton']},{id:'data',label:'数据与编辑',families:['table','tree','chart','nodes','editor','code']},{id:'display',label:'内容与布局',families:['avatar','badge','card','layout','typography']},{id:'art',label:'动态与空间',families:['motion','scroll','spatial','icons']},{id:'system',label:'系统能力',families:['archive','utility']}] as const;
export function inferFamily(name:string,source:string):Family {
 if(name==='System'&&['radix-themes','daisyui'].includes(source))return 'layout';
 if(name==='Toggle'&&source==='daisyui')return 'switch';
 if(name==='Range'&&source==='daisyui')return 'slider';
 const n=name.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
 if(/^(action icon|close button)$/.test(n))return 'button';
 if(['phosphor','tabler','lucide','remix'].includes(source))return 'icons';
 if(source==='fflate')return 'archive';
 if(['rdev-glass','paper-shaders','r3f','drei','three','ogl','cobe','liquid-glass'].includes(source))return 'spatial';
 if(source==='codemirror')return 'code';
 if(source==='tiptap')return 'editor';
 if(source==='xyflow')return 'nodes';
 if(['recharts','visx'].includes(source))return 'chart';
 if(source==='tanstack')return 'table';
 if(source==='lenis')return 'scroll';
 if(name==='Scroll Animation'&&source==='motion')return 'scroll';
 if(/scroll|in view|parallax|tracing/.test(n))return 'scroll';
 if(/dialog|modal|lightbox/.test(n))return 'dialog';
 if(/drawer|sheet|floating panel|floating window/.test(n))return 'drawer';
 if(/popover|hover.?card|preview card|lens/.test(n))return 'popover';
 if(/tooltip/.test(n))return 'tooltip';
 if(/toast|snackbar|notification|message$/.test(n))return 'toast';
 if(/alert|result|empty/.test(n))return 'alert';
 if(/skeleton/.test(n))return 'skeleton';
 if(/progress|loader|loading|spinner|meter|spin$/.test(n))return 'progress';
 if(/password/.test(n))return 'password';
 if(/pin.?input|otp|one.time/.test(n))return 'otp';
 if(/color|alpha.?slider|hue.?slider/.test(n))return 'color';
 if(/date|calendar|time.?picker|time.?field/.test(n))return 'date';
 if(/number.?input|input.?number|number.?field|numberformatter/.test(n))return 'number';
 if(/rating|rate$/.test(n))return 'rating';
 if(/slider/.test(n))return 'slider';
 if(/switch/.test(n))return 'switch';
 if(/radio|segment/.test(n))return 'radio';
 if(/checkbox|chip$/.test(n))return 'checkbox';
 if(/tags.?input|pills.?input|tag.?group/.test(n))return 'tags';
 if(/tree.?select/.test(n))return 'combobox';
 if(/tree|file tree/.test(n))return 'tree';
 if(/select|combo.?box|auto.?complete|list.?box|cascader/.test(n))return /combo|auto|multi|cascad/.test(n)?'combobox':'select';
 if(/upload|file.?input|file.?button|file.?trigger|dropzone|attachment/.test(n))return 'upload';
 if(/input|text.?area|field$|search.?field|mentions|editable|text.?field|form$/.test(n))return 'input';
 if(/pagination/.test(n))return 'pagination';
 if(/stepper|steps/.test(n))return 'stepper';
 if(/accordion|disclosure|collapse|spoiler/.test(n))return 'accordion';
 if(/tabs|transition panel/.test(n))return 'tabs';
 if(/menu|toolbar|dock/.test(n))return /navigation/.test(n)?'navigation':'menu';
 if(/nav|breadcrumb|anchor|link$|sidebar|burger/.test(n))return 'navigation';
 if(/button|toggle|actionicon|closebutton|clipboard|copy|cool mode/.test(n))return 'button';
 if(/table|datalist|data list/.test(n))return 'table';
 if(/avatar/.test(n))return 'avatar';
 if(/badge|tag$|pill$|indicator|kbd|mark$/.test(n))return 'badge';
 if(/card|paper|backgroundimage|image$/.test(n))return 'card';
 if(/typography|title|text$|blockquote|heading|highlight|code$/.test(n)&&!['motion','gsap','aceternity','magic','animata','motion-primitives','fluid'].includes(source))return 'typography';
 if(['motion','gsap','aceternity','magic','animata','motion-primitives','fluid'].includes(source))return 'motion';
 if(/grid|stack|flex|group|box|container|space$|aspect|layout|separator|divider|splitter|resizable|carousel|center|masonry|list$|timeline|overflow/.test(n))return 'layout';
 return 'utility';
}
export type AtlasItem={id:string;source:string;name:string;url:string;license:string;evidence:string;sourcePath?:string;localSource?:string;kind?:string;family:Family;native:boolean};

export type AtlasIndexItem = Omit<AtlasItem, 'family' | 'native'>;

/** Preserve catalogue order and metadata for both the live and source indexes. */
export function createAtlasItems(index: readonly AtlasIndexItem[], runtime: Record<string, string[]>): AtlasItem[] {
 return index.map(item => ({
  ...item,
  family: inferFamily(item.name, item.source),
  native: runtime[item.source]?.includes(item.name) ?? ['phosphor', 'tabler', 'lucide', 'remix'].includes(item.source),
 }));
}
