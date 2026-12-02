import {
  check,
  decision,
  option,
  process,
  reference,
  state,
  transition,
  type ResourceFramework,
} from './model';

const contracts = [
  'semantic-structure',
  'shared-language',
  'single-boundary',
  'content-adaptation',
  'copy-precision',
];

export const contentFrameworks: ResourceFramework[] = [
  {
    id: 'identity-marker',
    family: 'avatar',
    label: '身份与头像',
    group: 'content',
    goal: '在一致尺度内识别人物、组织或对象，并正确处理缺失图像。',
    inputs: ['对象标识和名称', '可用图像', '身份或在线状态'],
    outputs: ['可识别对象', '图像回退结果'],
    responsibilities: [
      { part: '图像', role: '提供对象视觉识别' },
      { part: '文字回退', role: '图像缺失时保留身份' },
      { part: '状态', role: '表达独立的在线或任务含义' },
    ],
    decisions: [
      decision('avatar-role', '对象关系', [
        option('single', '单个对象', '人物或组织承担独立身份', '与名称及相关操作关联'),
        option('group', '对象集合', '展示参与者或协作范围', '明确显示上限和剩余人数'),
      ]),
    ],
    process: process(
      ['读取身份与图像', '名称使用真实对象数据'],
      ['加载或回退', '保持尺寸与对象关联'],
      ['表达附属状态', '状态含义不依赖头像颜色'],
    ),
    states: [
      state('loading', '图像加载', '保留固定占位'),
      state('image', '图像可用', '有效图像'),
      state('fallback', '文字回退', '名称或首字'),
    ],
    transitions: [
      transition('loading', 'resolve', 'image'),
      transition('loading', 'reject-or-missing', 'fallback'),
      transition('image', 'source-change', 'loading'),
    ],
    contracts,
    checks: [
      check(
        'avatar-fallback',
        '图片缺失或名称变化',
        '使用长中文、无图像、失败地址和多人集合。',
        '身份可读、占位稳定，组合中每个对象仍能识别。',
      ),
    ],
    variable: ['图像', '名称', '集合规模', '形状', '状态符号'],
    relations: ['身份图像与在线状态分开', '旁边已有名称时避免重复播报'],
    references: [
      reference(
        'radix-avatar',
        'https://www.radix-ui.com/primitives/docs/components/avatar',
        '图像、加载与回退层',
      ),
    ],
  },
  {
    id: 'semantic-marker',
    family: 'badge',
    label: '语义标记',
    group: 'content',
    goal: '以紧凑形式表达对象属性、数量或状态，避免含义混用。',
    inputs: ['标记含义', '关联对象', '可否操作'],
    outputs: ['属性或状态识别', '可选的集合修改'],
    responsibilities: [
      { part: '标记内容', role: '表达状态、分类或数量' },
      { part: '语义外观', role: '按含义引用角色颜色' },
      { part: '可用操作', role: '仅在可操作时提供按钮行为' },
    ],
    decisions: [
      decision('badge-semantics', '标记含义', [
        option('status', '状态', '对象处于有限阶段', '文本和颜色对应真实状态'),
        option('category', '分类', '对象属于某类内容', '使用分类名称，不模拟按钮'),
        option('count', '数量', '需要表达未读或集合规模', '保留真实值和可读上限'),
        option('removable', '可移除项', '代表已加入的集合成员', '提供独立可命名的移除操作'),
      ]),
    ],
    process: process(
      ['确定含义和对象', '状态、分类和计数分别建模'],
      ['引用语义色与尺寸', '与正文层级协调'],
      ['更新或移除', '仅对真实可操作标记增加行为'],
    ),
    states: [
      state('shown', '显示', '当前属性或数量'),
      state('updated', '内容变化', '更新后的实际值'),
      state('removed', '已移除', '从集合退出'),
    ],
    transitions: [
      transition('shown', 'data-change', 'updated'),
      transition('updated', 'settle', 'shown'),
      transition('shown', 'remove', 'removed', '标记可移除'),
    ],
    contracts,
    checks: [
      check(
        'badge-semantic',
        '分类与状态混排',
        '取消颜色后检查内容，再使用键盘访问标记。',
        '含义仍清楚，只读标记不占 Tab 顺序，可操作项名称准确。',
      ),
    ],
    variable: ['文字', '数值', '角色颜色', '是否可移除'],
    relations: ['标记不承担整页导航层级', '状态颜色与全局语义一致'],
    references: [
      reference('spectrum-status', 'https://spectrum.adobe.com/page/status-light/', '状态文字与语义色'),
    ],
  },
  {
    id: 'content-container',
    family: 'card',
    label: '内容单元',
    group: 'content',
    goal: '组织一个相关内容对象，明确标题、证据、元信息与操作层级。',
    inputs: ['内容对象与优先级', '信息密度', '可用操作'],
    outputs: ['可比较内容单元', '明确任务入口'],
    responsibilities: [
      { part: '标题', role: '识别内容对象' },
      { part: '主体', role: '呈现任务相关事实或视觉' },
      { part: '元信息', role: '补充时间、分类或状态' },
      { part: '操作', role: '完成当前对象的任务' },
    ],
    decisions: [
      decision('container-structure', '组织形式', [
        option('row', '紧凑行', '用户需要密集扫描和筛选', '同级字段共用列轨'),
        option('card', '内容卡片', '视觉或多项内容需要共同分组', '内部统一内缩，留白表达层级'),
        option('editorial', '开放版式', '内容连续阅读或展示优先', '使用章节与网格，减少封闭容器'),
      ]),
    ],
    process: process(
      ['确定对象和主要信息', '删去无任务价值的元数据'],
      ['选择组织形式', '由内容和比较方式决定'],
      ['建立内部对齐', '标题、正文和操作共享内距'],
      ['接入对象交互', '阅读、选择和命令语义分开'],
    ),
    states: [
      state('default', '展示', '内容层级清楚'),
      state('selected', '选中', '组件自身状态'),
      state('unavailable', '不可操作', '内容保留与状态说明'),
    ],
    transitions: [
      transition('default', 'choose', 'selected', '单元用于选择'),
      transition('selected', 'unchoose', 'default'),
      transition('default', 'availability-change', 'unavailable'),
    ],
    contracts: [...contracts, 'input-modality'],
    checks: [
      check(
        'container-inset',
        '大型内容单元',
        '比较标题、字段和底部操作的左右起点。',
        '同级对齐，内容向内收，组内留白与章节留白有层次。',
      ),
      check(
        'container-nesting',
        '卡片包含多个按钮',
        '检查 DOM、键盘和整面点击。',
        '交互元素不嵌套为按钮，选择与命令互不误触。',
      ),
    ],
    variable: ['对象内容', '开放或封闭', '排列', '密度', '媒体'],
    relations: ['组织形式由内容关系决定', '同级样本共用尺寸和名称位置，悬停不放大'],
    references: [reference('spectrum-card', 'https://spectrum.adobe.com/page/card/', '内容单元与操作关系')],
  },
  {
    id: 'content-layout',
    family: 'layout',
    label: '网格与区域组织',
    group: 'structure',
    goal: '根据任务优先级组织区域与阅读顺序，适配真实容器。',
    inputs: ['主要任务与辅助任务', '内容宽度需求', '设备、方向与输入范围'],
    outputs: ['区域职责', '网格和留白关系', '收起与适配策略'],
    responsibilities: [
      { part: '页面结构', role: '分配任务区域' },
      { part: '网格', role: '统一内容起点和列轨' },
      { part: '间距尺度', role: '表达组内、组间和章节关系' },
      { part: '容器适配', role: '根据可用空间重排或收起' },
    ],
    decisions: [
      decision('layout-task', '主要组织', [
        option('workspace', '并行工作区', '需要操作与结果同时可见', '主辅天然不对称，可切换和完整折叠'),
        option('reading', '连续阅读', '任务依赖内容顺序', '限制阅读行长，章节建立节奏'),
        option('catalog', '阵列比较', '需要快速扫描同类对象', '统一大小和取景，按类型分割'),
        option('narrative', '分段展示', '围绕产品价值和视觉叙事', '每段集中一个重点，信息密度可降低'),
      ]),
    ],
    process: process(
      ['确定区域职责', '每个区域只承担明确任务'],
      ['划分主辅关系', '网格和共同起点先于装饰'],
      ['建立内容尺度', '字号、内距与行长协调'],
      ['选择适配策略', '只覆盖声明的设备和输入'],
      ['检查动态重排', '状态和查看位置持续保留'],
    ),
    states: [
      state('full', '完整布局', '当前内容与主辅关系'),
      state('compact', '紧凑布局', '按容器减少列数和低频内容'),
      state('focused', '集中区域', '当前任务独占空间'),
    ],
    transitions: [
      transition('full', 'container-shrinks', 'compact'),
      transition('compact', 'container-grows', 'full'),
      transition('full', 'focus-region', 'focused'),
      transition('focused', 'restore-layout', 'full'),
    ],
    contracts: [...contracts, 'input-modality', 'state-continuity'],
    checks: [
      check(
        'layout-boundaries',
        '窄栏和重排',
        '改变左右比例、折叠区域、替换长内容和最后一个分组。',
        '工具栏不遮挡内容，所有组可定位，操作和预览可完全恢复。',
      ),
    ],
    variable: ['列数', '主辅比例', '区域顺序', '行长', '间距', '收起策略'],
    relations: ['组内间距小于组间间距，章节留白最大', '比例为设计关系，具体宽度随内容与容器变化'],
    references: [
      reference('carbon-grid', 'https://carbondesignsystem.com/elements/2x-grid/overview/', '列轨与尺度'),
      reference('spectrum-layout', 'https://spectrum.adobe.com/page/layout/', '内容层级与布局系统'),
    ],
  },
  {
    id: 'typographic-hierarchy',
    family: 'typography',
    label: '文字层级与阅读',
    group: 'content',
    goal: '根据内容职责建立稳定字阶、行长与阅读节奏。',
    inputs: ['内容类型与语言', '信息层级', '真实可用字体'],
    outputs: ['语义文字样式', '回退链', '可读排版'],
    responsibilities: [
      { part: '语义层级', role: '标题、章节、正文、标签和数字分别定义' },
      { part: '字体栈', role: '保留真实字体与可预期回退' },
      { part: '排版尺度', role: '协调字阶、行高、行长与段距' },
    ],
    decisions: [
      decision('type-purpose', '文字用途', [
        option('functional', '功能阅读', '用户需要操作和扫描', '紧凑标题与明确标签，数值按列对齐'),
        option('editorial', '长文阅读', '用户持续阅读段落', '限宽正文、舒展行距和章节留白'),
        option('display', '展示标题', '产品和艺术表达占主导', '大尺度随容器变化，正文保持独立可读'),
      ]),
    ],
    process: process(
      ['定义内容层级', '每个样式对应职责'],
      ['检查字体可用性', '按真实字形展示选择'],
      ['建立字阶和阅读尺度', '中文与数字分别处理'],
      ['替换内容验证', '长标题和多段文字保持结构'],
    ),
    states: [
      state('available', '字体可用', '真实字形'),
      state('fallback', '系统回退', '明确回退链'),
      state('loaded', '字体已加载', '保留布局与阅读位置'),
    ],
    transitions: [
      transition('fallback', 'font-loaded', 'loaded'),
      transition('available', 'font-unavailable', 'fallback'),
    ],
    contracts,
    checks: [
      check(
        'type-real-font',
        '字体选择',
        '检查本机字体、加载状态与实际 computed font-family。',
        '选项使用真实字体，不伪造粗细或效果，缺失字体按实际链回退。',
      ),
      check(
        'type-cjk',
        '中英混排与长标题',
        '检查中文标点、数值位数、孤行和不同容器宽度。',
        '阅读层级清楚，标题不过度断裂，数字按语义对齐。',
      ),
    ],
    variable: ['字体', '字阶比例', '行高', '行长', '段距', '数字样式'],
    relations: ['标题、正文与标签保持相对层级', '字体许可与字体使用范围分别记录'],
    references: [
      reference('spectrum-type', 'https://spectrum.adobe.com/page/typography/', '语义字阶与阅读'),
      reference('css-fonts', 'https://www.w3.org/TR/css-fonts-4/', '字体匹配与回退'),
    ],
  },
  {
    id: 'media-sequence',
    family: 'layout',
    label: '媒体序列与轮播',
    group: 'content',
    goal: '按内容关系浏览媒体序列，提供可控制的切换和完整替代路径。',
    inputs: ['媒体对象与描述', '顺序或分组', '播放与切换策略'],
    outputs: ['当前媒体标识', '查看位置', '播放状态'],
    responsibilities: [
      { part: '媒体视口', role: '呈现当前内容与尺寸关系' },
      { part: '序列操作', role: '提供前后项和定位' },
      { part: '播放控制', role: '显式管理播放、暂停与减少动态' },
    ],
    decisions: [
      decision('media-layout', '浏览形式', [
        option('gallery', '静态画廊', '用户需要并行比较内容', '优先阵列与展开查看'),
        option('carousel', '连续序列', '内容适合逐项浏览且空间有限', '按钮、键盘和拖动均可导航'),
      ]),
      decision('media-play', '播放方式', [
        option('manual', '手动切换', '用户需要阅读或比较', '默认停留当前项'),
        option('autoplay', '受控播放', '连续视觉是明确任务', '可暂停，焦点、交互与减少动态停止自动推进'),
      ]),
    ],
    process: process(
      ['确定内容顺序与比例', '使用稳定对象标识'],
      ['建立视口与控制', '按钮状态从引擎推导'],
      ['切换或拖动', '保留实际当前位置'],
      ['暂停和恢复', '播放状态响应用户与环境'],
    ),
    states: [
      state('idle', '静止', '当前项'),
      state('dragging', '拖动', '连续位移'),
      state('playing', '自动推进', '可用暂停操作'),
      state('paused', '暂停', '当前项保持'),
    ],
    transitions: [
      transition('idle', 'drag', 'dragging'),
      transition('dragging', 'release', 'idle'),
      transition('idle', 'play', 'playing'),
      transition('playing', 'interaction-or-reduced-motion', 'paused'),
      transition('paused', 'explicit-play', 'playing'),
    ],
    contracts: [...contracts, 'input-modality', 'state-continuity', 'motion-lifecycle'],
    checks: [
      check(
        'media-controls',
        '序列浏览',
        '用按钮、键盘、触摸和减少动态浏览全部媒体。',
        '当前位置和边界准确，焦点不会进入不可见项，自动播放可停止。',
      ),
    ],
    variable: ['媒体内容', '比例', '分组', '循环', '播放策略'],
    relations: ['序列引擎与媒体内容分开', '轮播由内容需要决定，不能替代基本导航'],
    references: [
      reference('embla', 'https://www.embla-carousel.com/docs/v8/api/options/', '稳定版轮播配置与减少动态'),
      reference('wai-carousel', 'https://www.w3.org/WAI/ARIA/apg/patterns/carousel/', '序列控制与可访问性'),
    ],
  },
];
