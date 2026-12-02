import type {AtlasItem} from './atlas';

/** A pool groups equivalent tasks; data workflows and effect engines stay distinct. */
const roles:Record<string,string>={
 Table:'数据表格',AreaChart:'面积图',BarChart:'柱状图',LineChart:'折线图',PieChart:'环形图',EditorView:'代码编辑','Editor Content':'内容编辑',ReactFlow:'节点画布',
 'God Rays':'体积光束','Liquid Metal':'液态金属','Paper Texture':'纸面肌理','Mesh Gradient':'流动色场','Grain Gradient':'颗粒色场',Warp:'扭曲流场',Metaballs:'融合液滴','Refraction Engine':'液态玻璃','Scroll Animation':'滚动叙事',
 Magnetic:'磁力吸附','Blur Fade':'模糊入场','Number Ticker':'数字滚动','Ripple Button':'涟漪按钮','Shimmer Button':'高光按钮','Interactive Hover Button':'滑入填充',
 Regular:'图标字重',Outline:'细线图标','Stroke Width':'线宽图标',Line:'线面图标',System:'设计体系',
 Button:'标准按钮',ActionIcon:'图标按钮',IconButton:'图标按钮',CloseButton:'关闭按钮',CopyButton:'复制按钮','Copy Button':'复制按钮',FloatButton:'悬浮按钮','Floating Action Button':'悬浮按钮','Button Group':'按钮组','Toggle Button':'互斥切换','Speed Dial':'悬浮菜单',Toggle:'开关',Switch:'开关',
 NumberInput:'数字步进',InputNumber:'数字步进',PasswordInput:'密码显隐',PinInput:'分格验证码',TagsInput:'标签输入',Skeleton:'加载骨架',Avatar:'头像组合',
 TextInput:'单行文本',Input:'单行文本',TextField:'单行文本','Text Field':'单行文本',
 Textarea:'多行文本',TextArea:'多行文本',JsonInput:'结构化文本',Mentions:'成员提及',SearchField:'搜索与清空',Editable:'行内编辑',
 Select:'下拉单选',Listbox:'列表选择',ListBox:'列表选择',Autocomplete:'搜索单选',AutoComplete:'搜索单选',ComboBox:'搜索单选',Combobox:'搜索单选',MultiSelect:'搜索多选',Cascader:'逐级选择',TreeSelect:'树形选择',
 Checkbox:'复选框',Chip:'可选标签',Radio:'单选组',RadioGroup:'单选组','Radio Group':'单选组',Segmented:'分段选择',SegmentedControl:'分段选择','Segment Group':'分段选择',
 Slider:'单值滑块',Range:'单值滑块',RangeSlider:'范围滑块',Rating:'星级评分',Rate:'星级评分','Rating Group':'星级评分',
 ColorInput:'色值输入',ColorPicker:'色彩选择','Color Picker':'色彩选择',ColorSwatch:'色块组合',
 RingProgress:'环形进度','Progress Ring':'环形进度',SemiCircleProgress:'半环进度',Progress:'条形进度','Progress Bar':'条形进度',ProgressBar:'条形进度',
 Loader:'旋转加载',Spinner:'旋转加载',Spin:'加载遮罩',Backdrop:'加载遮罩',
 Alert:'状态通知',Notification:'消息通知',Message:'短时反馈',Toast:'短时反馈',Snackbar:'归档与撤销',Empty:'空状态',Result:'完成结果',
 Badge:'状态徽标',Pill:'可移除标签',Indicator:'角标',Kbd:'快捷键',Mark:'文字标记',Tag:'标签',Watermark:'页面水印',ThemeIcon:'图标底色',
 Tabs:'页签',Breadcrumbs:'面包屑',Breadcrumb:'面包屑',NavLink:'纵向导航','Bottom Navigation':'底部导航','App Bar':'顶部操作栏',
 Pagination:'分页',Stepper:'步骤导航',Steps:'步骤导航',Accordion:'手风琴',Collapse:'折叠列表',Collapsible:'独立折叠',Disclosure:'独立折叠',Spoiler:'长文展开',
 Menu:'操作菜单',Dropdown:'操作菜单',Dialog:'对话框',Modal:'对话框',Drawer:'抽屉',Popover:'点击面板',HoverCard:'悬停面板',Tooltip:'悬停提示',Popconfirm:'二次确认',
 DatePicker:'日期选择','Date Picker':'日期选择',DateField:'分段日期',TimePicker:'时间选择',TimeField:'分段时间',Calendar:'月历',
 FileInput:'文件选择',Upload:'拖放上传',Transfer:'双栏穿梭',Tree:'层级树',
 Card:'内容卡片',Paper:'内容面板',Typography:'文章排版',Text:'标题与正文',Blockquote:'引用段落',Code:'代码片段',Highlight:'关键词高亮',
 List:'内容列表',Timeline:'纵向时间线',Divider:'分组分隔线',Splitter:'拖动分栏',ScrollArea:'局部滚动',Descriptions:'属性清单',Statistic:'数字摘要',QRCode:'二维码',Fieldset:'分组表单',
};
export const componentLanguage=(source:string)=>({shadcn:'极简', 'radix-themes':'圆润',daisyui:'主题',mantine:'圆角',antd:'紧凑',mui:'分层',fluid:'柔和',radix:'细线','react-aria':'高对比',baseui:'轻量',headlessui:'留白',ark:'清爽'} as Record<string,string>)[source]??'原样';
export function componentRole(item:AtlasItem){return roles[item.name]??item.name;}
export function componentPoolKey(item:AtlasItem){
 const distinct=['table','chart','icons','motion','scroll','spatial','optical'].includes(item.family)||item.name==='System'||['magic','motion-primitives','paper-shaders','rdev-glass'].includes(item.source);
 return distinct?item.id:item.family+':'+componentRole(item);
}
