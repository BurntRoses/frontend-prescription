type ScreenshotRule = {
  number: number;
  rule: string;
  topic: string;
  adoption: string;
  action: string;
};

export const screenshotRules: ScreenshotRule[] = [
  {number:640,rule:'surface',topic:'界面细节与表面',adoption:'通过色阶、留白和字重区分层级。动态数值用等宽数字，焦点变化保持几何稳定。',action:'切换细线与底色分区，在表单里按 Tab 比较焦点的尺寸。'},
  {number:641,rule:'feedback',topic:'提示、确认与详情',adoption:'按后果与持续时间选择行内反馈、短时通知、局部确认或阻断确认。',action:'分别试用按钮内部与短时通知，提交失败后观察错误留在哪里。'},
  {number:642,rule:'color',topic:'浅深主题和清晰对比',adoption:'用表面层级区分信息，文字在浅深背景上分别校验。逐字出现仅用于适合阅读节奏的场景。',action:'切换深浅模式，查看同一作品、文字和主次操作。'},
  {number:643,rule:'rebound',topic:'完成反馈与共享位置',adoption:'动作反馈跟随真实结果，运动说明对象怎样移动或恢复。粒子和共享元素仅作为场景选项。',action:'按住、松开和连续按收藏，观察状态和曲线。'},
  {number:644,rule:'feedback',topic:'操作反馈的阶段',adoption:'分开等待、成功和失败，每个阶段有对应的真实状态。',action:'填写作品名称，触发请求失败，再重试保存。'},
  {number:645,rule:'commands',topic:'选择器与命令菜单',adoption:'选择器保留值，菜单执行行命令。选项数量和搜索条件按数据与设备决定。',action:'选待校对，然后在一行的更多菜单标记已校对，筛选仍保留。'},
  {number:646,rule:'effects',topic:'抽屉停靠与面板展开',adoption:'频繁对照时参数在原区域展开。停靠点、翻面和堆叠根据内容与空间选择。',action:'展开效果参数，继续操作右栏；点放大后按 Escape 返回。'},
  {number:647,rule:'rebound',topic:'按压回弹与同步变化',adoption:'用按住、松手、峰值和归位解释回弹。缩放比例是可验证的参考值。',action:'切换三种归位方式，拖动曲线游标检查对应尺寸。'},
  {number:648,rule:'rhythm',topic:'进出场与缓动',adoption:'缓动与内容进出方向、距离、时间相关，按压和全页过渡分别选用。',action:'比较利落、柔顺和弹性的尺寸面板，快速开合。'},
  {number:649,rule:'direction',topic:'导航分组',adoption:'按任务归并入口，在短屏保留当前任务位置。',action:'切换主任务，检查第一屏的导航和主要动作；在窄屏打开目录。'},
  {number:650,rule:'commands',topic:'记录表和数字列',adoption:'同一字段保持固定列轨和可比单位，排序和过滤作用于实际记录。',action:'按高度切换升降序，筛选记录并查看详情。'},
  {number:651,rule:'density',topic:'网格和间距',adoption:'宽度、列数和留白随内容容器重排。对齐关系可视化校准。',action:'打开对齐标尺，切换密度后查看组内、组间和章节尺寸。'},
  {number:652,rule:'feedback',topic:'失败后保留内容',adoption:'未知进度展示活动状态，字段错误指向具体输入，重试复用草稿。',action:'先提交空字段，填入两项后重新提交，再从失败状态重试。'},
  {number:653,rule:'feedback',topic:'触屏输入与错误',adoption:'软键盘展开后保留当前字段、改法及提交入口。',action:'手机预览输入两项，触发错误并继续提交。'},
  {number:654,rule:'commands',topic:'导航与详情回退',adoption:'在行上下文打开详情，关闭后恢复原行、筛选和焦点。',action:'筛选后打开馆藏详情，按 Escape 返回原行菜单。'},
  {number:655,rule:'color',topic:'主要动作与克制用色',adoption:'将强调色集中到当前任务，功能页用颜色、留白与文字建立层级。',action:'比较三种强调关系，观察加入清单与展开尺寸的主次。'},
  {number:656,rule:'voice',topic:'真实对象与操作结果',adoption:'标题与反馈写清对象、动作和可执行下一步。展示数值时给单位。',action:'切换任务和语气，检查空状态、字段错误和保存结果。'},
  {number:657,rule:'rhythm',topic:'内容移动与空间关系',adoption:'过渡交代内容位置或状态。滚动、横向浏览与视差按任务采用，交互可打断。',action:'快速反向开合尺寸面板，确认展开状态与内容一致。'},
  {number:658,rule:'effects',topic:'视野触发与进入顺序',adoption:'进入效果服务阅读顺序。错峰、聚合或横向叙事按场景采用。',action:'在进入效果对照里调整间隔，重播并比较条目出现顺序。'},
  {number:659,rule:'effects',topic:'玻璃、光和材质范围',adoption:'为折射提供真实背景。在负责的区域使用光、纸纹和高光。',action:'对照同一茶壶的玻璃折射，再切换应用区域。'},
  {number:660,rule:'surface',topic:'卡片边界与材质',adoption:'表面、投影和边界各有作用，选中由区域自身表达。',action:'在同一表单切换细线、底色与悬浮分层，检查输入框与容器。'},
  {number:661,rule:'rhythm',topic:'局部展开与控制入口',adoption:'展开与收起保持来源，手势提供可见的按钮或键盘入口。',action:'用键盘展开尺寸并收起，确认作品选择保持。'},
  {number:662,rule:'organization',topic:'折叠结构和详情入口',adoption:'按任务选择手风琴、托盘或详情区。切换时让当前对象和数据仍可定位。',action:'展开尺寸后切换页面组织，检查尺寸和当前作品。'},
  {number:663,rule:'voice',topic:'分步操作和即时反馈',adoption:'在触发位置报告结果，状态文字交代下一步。',action:'比较保存结果和失败信息，继续重试同一条输入。'},
  {number:664,rule:'organization',topic:'记录、指标与主视觉',adoption:'主视觉、记录行和数值块按信息用途采用不同结构。',action:'同一作品分别用连续阅读和非对称布局，检查图像完整性。'},
  {number:665,rule:'shape',topic:'轮廓、开关与整面选中',adoption:'几何语言可以从案例借鉴，尺度、配色和边界由当前内容决定。',action:'在同一表单切换精确、连续和柔和轮廓，检查按钮与字段。'},
  {number:666,rule:'feedback',topic:'表单选值与字段校验',adoption:'选择输入方式时考虑值的类型、已知程度与精度。字段错误贴近字段，标签保持可读。',action:'提交空表单触发就地校验，再填入长名称并重试。'},
];
