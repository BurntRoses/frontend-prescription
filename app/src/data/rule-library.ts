import type {DesignStep} from './design-brief';

type RuleDefinition = {
  id: string;
  title: string;
  step: DesignStep;
  purpose: string;
  verify: string;
  decisions?: string[];
  axes?: string[];
};

export const ruleGroups: {label: string; rules: RuleDefinition[]}[] = [
  {label: '布局与密度', rules: [
    {id:'direction',title:'页面的首要任务',step:'intent',purpose:'按用户首先要完成的任务安排导航、正文和主操作。',verify:'切换同一尺寸的样张，检查首屏先出现的信息和操作。',decisions:['direction','environment']},
    {id:'organization',title:'页面组织',step:'structure',purpose:'按内容关系选择分栏、连续阅读或主视觉编排。',verify:'比较同一批项目记录在不同布局中的顺序、版心和窄栏重排。',decisions:['composition']},
    {id:'density',title:'间距与密度',step:'structure',purpose:'调整一屏能扫读多少记录，用间距显示组内与组间关系。',verify:'打开对齐标尺，查看记录、标题和数字的起点。',axes:['visual.density','foundations.spacingSystem','foundations.contentWidth']},
  ]},
  {label: '排版与色彩', rules: [
    {id:'typography',title:'文字层级',step:'visual',purpose:'让标题、正文、标签和数字各有清楚的阅读顺序。',verify:'检查长标题换行、正文行宽和数字列对齐。',decisions:['type'],axes:['foundations.fontFamily']},
    {id:'color',title:'色彩与主次',step:'visual',purpose:'用颜色区分背景、内容、主操作与状态。',verify:'在浅色和深色下比较主要操作、次要操作和数字的可读性。',decisions:['emphasis'],axes:['designBrief.colorPolicy','visual.palette','foundations.colorMode']},
  ]},
  {label: '组件与表面', rules: [
    {id:'shape',title:'控件轮廓与图标',step:'components',purpose:'让按钮、输入框和图标形成一致的尺度与轮廓。',verify:'在同一表单里对照按钮、输入框和图标的尺寸与圆角。',decisions:['shape'],axes:['visual.iconLanguage']},
    {id:'surface',title:'分区与材质',step:'components',purpose:'用底色、间距、细线或投影交代区域关系。',verify:'观察容器和子控件的边界是否重复，以及内容能否读清。',decisions:['partition'],axes:['visual.material','designLanguage.edges.shadow','designLanguage.edges.highlight']},
    {id:'effects',title:'光学与进入效果',step:'effects',purpose:'在同一件馆藏作品上试折射、纸纹、光场、空间材质与进入效果。',verify:'切换「当前／试用」，检查应用范围、背景透过的细节和文字可读性。'},
  ]},
  {label: '操作与反馈', rules: [
    {id:'commands',title:'选择值与执行命令',step:'interaction',purpose:'筛选器保留一个值，行菜单对指定记录执行命令。',verify:'筛选项目、重新排序，再用某一行的更多菜单查看详情或更新状态。',axes:['designLanguage.interaction.selection','designLanguage.interaction.hover']},
    {id:'feedback',title:'提交失败与重试',step:'interaction',purpose:'让人知道提交到了哪一步、哪里有问题，以及如何继续。',verify:'提交空表单，再填入有效内容触发一次请求失败，检查重试时的数据。',axes:['designLanguage.interaction.feedback']},
  ]},
  {label: '动效', rules: [
    {id:'rebound',title:'按钮按压与回弹',step:'interaction',purpose:'用按住、松手和归位区分触发过程。适用于收藏等可以连续操作的按钮。',verify:'按住「收藏」再松手。对照曲线的峰值和归位时间，再试一次快速连按。'},
    {id:'rhythm',title:'过渡节奏',step:'interaction',purpose:'用过渡交代面板的展开和收起，让人跟得上内容位置。',verify:'重复打开和关闭同一块详情，观察速度与衔接。',decisions:['timing']},
  ]},
  {label: '文案', rules: [
    {id:'voice',title:'操作与状态文案',step:'voice',purpose:'用具体对象、操作和结果说明下一步。',verify:'从空状态开始，试一次保存失败和重试成功。',axes:['content.toneId']},
  ]},
];

export const libraryRules = ruleGroups.flatMap(group=>group.rules);
export const homeRule = 'rebound';
const stepDefaults: Record<DesignStep,string> = {
  intent:'direction',structure:'organization',visual:'typography',components:'shape',interaction:homeRule,effects:'effects',voice:'voice',
};
export function ruleFor(step: DesignStep, id?: string) {
  return libraryRules.find(rule=>rule.id===id&&rule.step===step)
    ?? libraryRules.find(rule=>rule.id===stepDefaults[step])!;
}
