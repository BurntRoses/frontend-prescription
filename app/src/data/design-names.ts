import type { AtlasItem } from './atlas';
import { familyLabels } from './atlas';
import { specimenAdapter } from './specimen-adapters';

// Product names and implementation identifiers belong to provenance metadata.
// Picker labels describe the design the user can see or operate.
const names: Record<string, string> = {
  Accordion:'分段折叠', Disclosure:'展开面板', Collapsible:'折叠面板', Collapse:'折叠列表', Spoiler:'长文展开',
  Button:'按钮', ActionIcon:'图标按钮', CloseButton:'关闭按钮', CopyButton:'复制按钮', Clipboard:'复制按钮', 'Copy Button':'图标复制', UnstyledButton:'文字按钮',
  FloatButton:'悬浮操作', 'Floating Action Button':'悬浮按钮', 'Button Group':'并排按钮', 'Toggle Button':'互斥切换', Toggle:'格式切换',
  Checkbox:'复选框', Chip:'可选标签', Input:'文本框', TextInput:'文本框', Textarea:'多行文本框', 'Text Field':'浮动标签文本框',
  TextField:'文本框', SearchField:'搜索与清空', JsonInput:'结构化文本', Editable:'行内编辑', Mentions:'成员提及', FileInput:'文件选择',
  InputNumber:'数字步进', NumberInput:'数字步进', NumberField:'数字步进', 'Number Field':'数字步进', 'Number Input':'数字步进',
  PasswordInput:'密码显隐', PinInput:'分格验证码', 'Pin Input':'分格验证码', Select:'下拉选择', Listbox:'列表选择', ListBox:'多选列表',
  ComboBox:'搜索选择', Combobox:'搜索选择', Autocomplete:'联想搜索', AutoComplete:'联想搜索', MultiSelect:'多项选择', Cascader:'逐级选择',
  Switch:'开关', Tabs:'页签', Radio:'单选组', RadioGroup:'单选组', 'Radio Group':'单选组',
  SegmentedControl:'分段选择', Segmented:'分段选择', 'Segment Group':'分段选择',
  Slider:'滑块', RangeSlider:'范围滑块', Rating:'星级评分', Rate:'星级评分', 'Rating Group':'星级评分',
  ColorInput:'色值输入', ColorPicker:'色彩选择', 'Color Picker':'色彩选择', ColorSwatch:'色块组合',
  AspectRatio:'固定比例', Center:'居中布局', Container:'限宽容器', Flex:'弹性排列', Grid:'比例网格', SimpleGrid:'等分网格',
  Group:'两端排列', Stack:'纵向排列', Timeline:'纵向时间线', List:'内容列表', Box:'留白容器', Divider:'分组分隔线',
  Space:'水平间隔', Splitter:'拖动分栏', Carousel:'轮播切换', 'Transfer List':'可选列表', 'Image List':'图像网格', ScrollArea:'局部滚动',
  Pill:'可移除标签', Badge:'状态徽标', Indicator:'角标', Kbd:'快捷键', Mark:'文字标记', Tag:'标签', Watermark:'页面水印',
  TagsInput:'标签输入', 'Tags Input':'标签输入', TagGroup:'标签删除', Anchor:'文字链接', Breadcrumbs:'面包屑', Breadcrumb:'面包屑',
  NavLink:'纵向导航', 'Bottom Navigation':'底部导航', Link:'文字链接', 'Navigation Menu':'分组导航',
  Pagination:'分页', Stepper:'步骤导航', Steps:'步骤流程', Alert:'状态通知', Empty:'空状态', Result:'完成结果',
  Loader:'加载指示', Spinner:'旋转加载', Spin:'加载遮罩', Progress:'进度展示', ProgressBar:'条形进度', 'Progress Bar':'条形进度',
  RingProgress:'环形进度', SemiCircleProgress:'半环进度', Meter:'容量刻度', 'Progress Ring':'环形进度',
  'Progress - Circular':'环形进度', 'Progress - Linear':'条形进度', Notification:'消息通知', Message:'短时反馈',
  Snackbar:'归档与撤销', Toast:'操作反馈', Skeleton:'加载骨架', Drawer:'侧边抽屉', Popover:'点击面板', HoverCard:'悬停面板',
  Menu:'操作菜单', Dropdown:'下拉菜单', Modal:'编辑对话框', Dialog:'编辑对话框', Tooltip:'悬停提示', Avatar:'头像组合',
  Card:'内容卡片', Paper:'内容面板', Image:'图像展示', Blockquote:'引用段落', Code:'代码片段', Highlight:'关键词高亮',
  Text:'标题与正文', Title:'标题排版', Typography:'文章排版', QRCode:'二维码', Table:'数据表格', Sorting:'排序与筛选',
  DatePicker:'日期选择', 'Date Picker':'日期选择', DateField:'分段日期输入', TimeField:'分段时间输入', TimePicker:'时间选择',
  Calendar:'月历选择', TreeSelect:'树形选择', Tree:'层级树', Upload:'拖放上传', Fieldset:'分组表单', ThemeIcon:'图标底色',
  Transfer:'双栏穿梭', Descriptions:'属性清单', Statistic:'数字摘要', Tour:'操作引导', Popconfirm:'二次确认',
  Backdrop:'加载遮罩', 'App Bar':'顶部操作栏', 'Speed Dial':'展开式悬浮菜单',
};

const designLanguage: Record<string, string> = {
  'radix-themes':'圆润',daisyui:'主题',shadcn:'极简', mantine:'圆角', antd:'紧凑', mui:'分层', radix:'细线',
  'react-aria':'高对比', baseui:'轻量', headlessui:'留白', ark:'清爽', fluid:'柔和',
};

const precise: Record<string, string> = {
  'mantine/table':'素材登记表','antd/table':'版本发布表','mui/table':'应收账款表',
  'magic/ripple-button':'点击涟漪','magic/shimmer-button':'环绕高光','magic/interactive-hover-button':'滑入填充',
  'radix-themes/design-system':'柔和协作体系','daisyui/design-system':'主题工坊体系','daisyui/toggle':'主题开关','daisyui/range':'主题滑块',
  'shadcn/button':'极简实心', 'mantine/button':'圆角实心', 'antd/button':'紧凑实心',
  'mui/button':'阴影按钮', 'react-aria/button':'纯色按钮', 'baseui/button':'纯色按钮', 'headlessui/button':'纯色按钮', 'fluid/button':'柔光按钮',
  'mantine/actionicon':'圆角图标', 'mantine/closebutton':'简洁关闭', 'mantine/unstyledbutton':'文字加号',
  'mantine/copybutton':'文字复制', 'ark/clipboard':'实心复制', 'fluid/copy-button':'图标复制',
  'mantine/tabs':'底线页签', 'antd/tabs':'紧凑页签', 'mui/tabs':'滑动底线', 'shadcn/tabs':'底色分段',
  'mantine/input':'圆角文本框', 'antd/input':'紧凑文本框', 'mui/text-field':'浮动标签', 'react-aria/searchfield':'搜索与清空',
  'mantine/segmentedcontrol':'底色分段', 'antd/segmented':'紧凑分段', 'ark/segment-group':'滑动分段',
  'phosphor/regular':'可变字重图标', 'tabler/outline':'细线图标', 'lucide/stroke-width':'圆角线性图标', 'remix/line':'线面双态图标',
  'fflate/zip-export':'文件打包', 'codemirror/editorview':'代码编辑', 'xyflow/reactflow':'节点连线', 'tiptap/editor-content':'富文本编辑',
  'rdev-glass/refraction-engine':'液态玻璃', 'paper-shaders/god-rays':'体积光束', 'drei/meshtransmissionmaterial':'三维材质', 'paper-shaders/liquid-metal':'液态金属', 'paper-shaders/mesh-gradient':'流动色场', 'paper-shaders/grain-gradient':'颗粒色场', 'paper-shaders/warp':'扭曲流场', 'paper-shaders/metaballs':'融合液滴', 'paper-shaders/paper-texture':'纸面纤维', 'motion/scroll-animation':'滚动叙事', 'cobe/globe':'地球航线',
  'ogl/renderer':'指针流体', 'lenis/smooth-scroll':'惯性滚动', 'mantine/scrollarea':'局部滚动',
  'magic/number-ticker':'数字滚动', 'magic/blur-fade':'模糊淡入', 'motion-primitives/magnetic':'磁力吸附',
};

const chartNames: Record<string, string> = {area:'渐变面积图',bar:'分组柱状图',line:'平滑折线图',pie:'分段环形图',radar:'多维雷达图',radial:'径向进度图',scatter:'双轴散点图',tree:'矩形树图',funnel:'分层漏斗图'};

export function designName(item: AtlasItem): string {
  if (precise[item.id]) return precise[item.id];
  const adapter=specimenAdapter(item);
  if (adapter?.id==='optical') return item.name==='Liquid Metal'?'液态金属':'体积光束';
  if (item.family==='icons') return ({phosphor:'可变字重图标',tabler:'细线图标',lucide:'圆角线性图标',remix:'线面双态图标'} as Record<string,string>)[item.source];
  if (item.family==='chart'&&adapter?.id==='collection')return ({AreaChart:'访问趋势',BarChart:'渠道净额',LineChart:'投放成本',PieChart:'访问来源'} as Record<string,string>)[item.name]??'交互图表';
  if (item.family==='chart') return item.source==='visx'?(/line|area/i.test(item.name)?'几何折线图':'单列柱状图'):(chartNames[adapter?.signature.split(':').at(-1)??'']??'数据图表');
  return (designLanguage[item.source]??'')+(names[item.name]??familyLabels[item.family]);
}
