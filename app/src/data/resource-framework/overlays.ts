import {
  apg,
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
  'input-modality',
  'state-continuity',
  'copy-precision',
];
const floating = reference('floating-ui', 'https://floating-ui.com/docs/react', '定位、碰撞与交互行为分离');

export const overlayFrameworks: ResourceFramework[] = [
  {
    id: 'modal-task',
    family: 'dialog',
    label: '模态任务',
    group: 'feedback',
    goal: '在确需中断当前任务时集中处理一项独立决策。',
    inputs: ['打开任务与对象', '确认或取消的结果', '关闭条件'],
    outputs: ['确认结果或取消', '恢复原任务焦点'],
    responsibilities: [
      { part: '触发对象', role: '记录返回位置与业务上下文' },
      { part: '模态区域', role: '承载标题、内容与操作' },
      { part: '焦点边界', role: '隔离背景交互并管理返回' },
    ],
    decisions: [
      decision('dialog-need', '中断程度', [
        option('modal', '独立确认', '结果会改变当前任务或数据', '背景交互隔离，焦点进入任务'),
        option('nonmodal', '并行工具', '用户需要参考背景继续操作', '使用非模态面板，保留明确返回路径'),
      ]),
      decision('dialog-dismiss', '关闭策略', [
        option('discardable', '可直接取消', '关闭不会丢失未保存内容', '支持关闭、取消及 Escape'),
        option('draft', '保留草稿', '任务可暂存并继续', '关闭保留草稿，再打开恢复'),
      ]),
    ],
    process: process(
      ['记录触发上下文', '确定确认和取消后果'],
      ['打开并定位焦点', '进入合适字段或标题'],
      ['完成独立任务', '错误与结果在当前区域'],
      ['关闭与恢复', '焦点回原触发器或其合理后继'],
    ),
    states: [
      state('closed', '关闭', '原任务可操作'),
      state('open', '打开', '焦点限定于模态区域'),
      state('submitting', '提交中', '保留内容与结果反馈'),
    ],
    transitions: [
      transition('closed', 'open', 'open'),
      transition('open', 'cancel', 'closed'),
      transition('open', 'submit', 'submitting'),
      transition('submitting', 'reject', 'open'),
      transition('submitting', 'resolve', 'closed'),
    ],
    contracts: [...contracts, 'result-feedback'],
    checks: [
      check(
        'dialog-focus',
        '打开和关闭',
        '从不同触发器打开，使用 Tab、Escape 和关闭按钮，再移除原触发器。',
        '焦点限制、返回和后继位置合理，背景不可误操作。',
      ),
    ],
    variable: ['尺寸', '内容', '确认动作', '关闭策略', '是否模态'],
    relations: ['模态与非模态根据任务决定', '对话框不是每项资源的默认详情入口'],
    references: [
      apg('dialog-modal', '焦点进入、限制和返回'),
      reference(
        'radix-dialog',
        'https://www.radix-ui.com/primitives/docs/components/dialog',
        '可组合模态原语',
      ),
    ],
  },
  {
    id: 'context-drawer',
    family: 'drawer',
    label: '上下文抽屉',
    group: 'feedback',
    goal: '在保留主任务上下文的同时，集中处理附属设置或详细内容。',
    inputs: ['主区域与附属任务', '可用宽高', '是否需要背景交互'],
    outputs: ['局部设置或内容结果', '抽屉开合状态'],
    responsibilities: [
      { part: '附属区域', role: '只处理当前对象的相关任务' },
      { part: '开合控制', role: '控制展开、收起和放大' },
      { part: '主任务', role: '保持内容和位置' },
    ],
    decisions: [
      decision('drawer-placement', '区域位置', [
        option('bottom', '底部抽屉', '桌面需要保留左右工作区', '从当前区域底部展开'),
        option('side', '侧边面板', '宽屏有足够并行空间', '挤压或独立占用明确区域'),
        option('sheet', '触屏底板', '主要输入为触屏且视口狭窄', '配置拖动阈值、停靠点与滚动冲突'),
      ]),
    ],
    process: process(
      ['确定附属任务范围', '与主区域职责分开'],
      ['展开相关内容', '保留当前对象和滚动'],
      ['调整、停靠或放大', '仅在放大时占用主区域'],
      ['收起', '状态持续保留并恢复触发位置'],
    ),
    states: [
      state('closed', '收起', '主任务完整'),
      state('open', '展开', '附属任务可见'),
      state('expanded', '放大', '独占编辑空间'),
      state('dragging', '拖动', '触屏停靠或面板尺寸变化'),
    ],
    transitions: [
      transition('closed', 'open', 'open'),
      transition('open', 'expand', 'expanded'),
      transition('expanded', 'restore', 'open'),
      transition('open', 'close', 'closed'),
      transition('open', 'drag-start', 'dragging'),
      transition('dragging', 'release', 'open'),
    ],
    contracts: [...contracts, 'motion-lifecycle'],
    checks: [
      check(
        'drawer-scope',
        '参数抽屉',
        '在双栏中打开、放大、恢复并关闭抽屉。',
        '默认只占所属区域，内容和焦点保留，放大与恢复互为逆操作。',
      ),
      check('drawer-pointer', '拖动或手势', '移出边界、松开或取消指针。', '指针捕获释放，滚动与拖动不残留。'),
    ],
    variable: ['归属区域', '方向', '停靠点', '模态性', '可放大范围'],
    relations: ['桌面面板与触屏底板各自适配输入模式', '拖动操作始终有按钮或键盘替代'],
    references: [
      reference('vaul', 'https://github.com/emilkowalski/vaul', '触屏抽屉、停靠和滚动协调'),
      reference(
        'radix-dialog',
        'https://www.radix-ui.com/primitives/docs/components/dialog',
        '模态与非模态基础行为',
      ),
    ],
  },
  {
    id: 'anchored-panel',
    family: 'popover',
    label: '锚定面板',
    group: 'feedback',
    goal: '在对象附近显示相关内容或轻量操作，随容器变化保持定位。',
    inputs: ['锚点元素', '面板内容', '交互方式与关闭条件'],
    outputs: ['面板开合状态', '局部操作结果'],
    responsibilities: [
      { part: '锚点', role: '建立对象与面板关系' },
      { part: '定位层', role: '处理偏移、碰撞与可用空间' },
      { part: '交互层', role: '处理点击、焦点与关闭' },
    ],
    decisions: [
      decision('popover-trigger', '触发方式', [
        option('click', '点击展开', '面板包含操作或表单', '确认开合与焦点返回'),
        option('preview', '指向预览', '内容为可选补充阅读', '提供键盘焦点和触屏可用入口'),
      ]),
    ],
    process: process(
      ['选择锚点与语义', '确定交互或只读内容'],
      ['测量可用空间', '偏移、翻转和收缩各司其职'],
      ['打开面板', '焦点按任务进入或保留'],
      ['响应滚动与尺寸变化', '只在可见时更新定位'],
      ['关闭', '释放监听并恢复上下文'],
    ),
    states: [
      state('closed', '关闭', '锚点可达'),
      state('open', '打开', '面板位于可用空间'),
      state('obscured', '锚点不可见', '按策略关闭或暂时隐藏'),
    ],
    transitions: [
      transition('closed', 'open', 'open'),
      transition('open', 'dismiss', 'closed'),
      transition('open', 'anchor-hidden', 'obscured'),
      transition('obscured', 'anchor-visible', 'open'),
    ],
    contracts: [...contracts, 'motion-lifecycle'],
    checks: [
      check(
        'popover-collision',
        '容器边缘与缩放',
        '滚动锚点、改变分屏尺寸并触发小空间碰撞。',
        '面板不溢出，锚定关系持续，隐藏后不保留测量循环。',
      ),
    ],
    variable: ['侧向', '偏移', '最大尺寸', '触发方式', '焦点策略'],
    relations: ['定位行为与视觉皮肤分开', '浮层使用真实容器边界进行碰撞计算'],
    references: [
      floating,
      reference('floating-auto-update', 'https://floating-ui.com/docs/autoupdate', '仅在可见时更新和清理'),
    ],
  },
  {
    id: 'supplementary-hint',
    family: 'tooltip',
    label: '补充提示',
    group: 'feedback',
    goal: '补充图标或缩略内容的信息，同时保持主要任务直接可理解。',
    inputs: ['触发对象', '简短补充内容'],
    outputs: ['可访问的补充描述'],
    responsibilities: [
      { part: '触发器', role: '本身具有可访问名称' },
      { part: '提示内容', role: '补充不含交互的说明' },
      { part: '延迟策略', role: '避免指针经过时频繁闪动' },
    ],
    decisions: [
      decision('hint-necessity', '提示用途', [
        option('icon-name', '图标名称', '控件缺少可见文字', '名称同时存在于可访问属性'),
        option('detail', '内容补充', '需要查看截断文字或简短说明', '主要决定所需内容仍直接可见'),
      ]),
    ],
    process: process(
      ['确认补充价值', '移除重复名称和无意义解释'],
      ['响应悬停或焦点', '延迟显示短提示'],
      ['保持可读', '指针可经过提示内容'],
      ['离开或取消', '关闭并清理延迟'],
    ),
    states: [
      state('closed', '隐藏', '无提示占位'),
      state('pending', '等待显示', '短延迟'),
      state('open', '显示', '补充说明可读'),
    ],
    transitions: [
      transition('closed', 'hover-or-focus', 'pending'),
      transition('pending', 'delay-complete', 'open'),
      transition('pending', 'leave', 'closed'),
      transition('open', 'escape-or-leave', 'closed'),
    ],
    contracts: [...contracts, 'motion-lifecycle'],
    checks: [
      check(
        'tooltip-focus',
        '纯图标控件',
        '使用 Tab 聚焦、Escape 关闭和指针移入提示。',
        '名称始终可读，提示本身不含操作，也不拦截主要点击。',
      ),
    ],
    variable: ['延迟', '位置', '宽度', '补充内容'],
    relations: ['关键错误、必填条件和操作后果直接显示', '可交互补充内容使用面板而非 tooltip'],
    references: [apg('tooltip', '提示与触发器关系')],
  },
  {
    id: 'transient-feedback',
    family: 'toast',
    label: '短时反馈',
    group: 'feedback',
    goal: '及时报告实际执行结果，必要时提供撤销或恢复。',
    inputs: ['真实操作结果', '关联对象', '可恢复动作'],
    outputs: ['可读结果', '撤销或重试结果'],
    responsibilities: [
      { part: '操作内部反馈', role: '保持来源清楚' },
      { part: '通知队列', role: '合并重复结果和控制显示顺序' },
      { part: '恢复操作', role: '在有效窗口内恢复对象' },
    ],
    decisions: [
      decision('feedback-scope', '反馈位置', [
        option('inline', '操作内部', '结果归属于刚执行的控件', '用原按钮表达完成或重试'),
        option('notice', '短时通知', '结果跨区域或提供撤销', '不抢占焦点，阅读和操作期间暂停关闭'),
      ]),
    ],
    process: process(
      ['接收实际结果', '区分成功、失败与部分完成'],
      ['合并关联反馈', '相同任务保持一条结果'],
      ['按范围表达', '操作内部或短时通知'],
      ['恢复或结束', '销毁计时器与过期动作'],
    ),
    states: [
      state('queued', '待展示', '按任务排队'),
      state('visible', '可见', '结果与可用动作'),
      state('paused', '暂停关闭', '用户正在阅读或操作'),
      state('dismissed', '已结束', '不再占用页面'),
    ],
    transitions: [
      transition('queued', 'show', 'visible'),
      transition('visible', 'interact', 'paused'),
      transition('paused', 'leave', 'visible'),
      transition('visible', 'expire-or-dismiss', 'dismissed'),
    ],
    contracts: [...contracts, 'result-feedback', 'motion-lifecycle'],
    checks: [
      check(
        'toast-dedup',
        '重复执行同一任务',
        '连续触发、聚焦撤销并延迟操作。',
        '通知按任务合并，焦点停留时不自动消失，过期动作不声称恢复成功。',
      ),
    ],
    variable: ['显示位置', '持续时间', '队列策略', '撤销能力'],
    relations: ['临时通知不承担必须阅读的持久错误', '反馈状态来自结果而非点击事件'],
    references: [
      reference(
        'radix-toast',
        'https://www.radix-ui.com/primitives/docs/components/toast',
        '队列、时长与可访问操作',
      ),
    ],
  },
  {
    id: 'persistent-status',
    family: 'alert',
    label: '持久状态',
    group: 'feedback',
    goal: '说明影响当前任务的状态，并提供与问题相关的下一步。',
    inputs: ['状态事实', '影响范围', '可执行修正'],
    outputs: ['状态理解', '修正、继续或完成结果'],
    responsibilities: [
      { part: '状态标题', role: '直述当前事实' },
      { part: '关联内容', role: '说明对象与必要影响' },
      { part: '下一步', role: '提供真实可用操作' },
    ],
    decisions: [
      decision('status-role', '状态类型', [
        option('empty', '空状态', '当前没有内容或未命中', '区分初次使用与筛选无结果'),
        option('error', '任务错误', '操作或服务失败', '保留输入并提供有效修正或重试'),
        option('complete', '完成结果', '流程已结束', '展示结果与后续入口'),
      ]),
    ],
    process: process(
      ['确定事实与影响范围', '只表达当前任务相关状态'],
      ['定位状态', '靠近受影响内容'],
      ['提供下一步', '操作与状态原因对应'],
      ['状态改变', '更新原区域而非累加说明'],
    ),
    states: [
      state('visible', '状态存在', '事实与下一步'),
      state('recovering', '正在处理', '真实修正进展'),
      state('resolved', '状态解除', '恢复内容或完成结果'),
    ],
    transitions: [
      transition('visible', 'act', 'recovering'),
      transition('recovering', 'reject', 'visible'),
      transition('recovering', 'resolve', 'resolved'),
    ],
    contracts: [...contracts, 'result-feedback'],
    checks: [
      check(
        'status-empty',
        '零项结果',
        '分别检查初次无数据、搜索未命中和加载失败。',
        '三种原因使用对应操作，不共用含糊空状态。',
      ),
    ],
    variable: ['状态原因', '严重程度', '布局', '修正动作'],
    relations: ['颜色辅以图标或文字', '错误说明仅出现于影响任务的位置'],
    references: [
      apg('alert', '不抢焦点的状态声明'),
      reference(
        'govuk-error',
        'https://design-system.service.gov.uk/components/error-message/',
        '保留字段与明确修正',
      ),
    ],
  },
  {
    id: 'task-progress',
    family: 'progress',
    label: '任务进度',
    group: 'feedback',
    goal: '依据真实处理状态表达进展，区分可计量与不可计量任务。',
    inputs: ['任务阶段', '已完成与总量', '取消或重试能力'],
    outputs: ['阶段和进度', '完成或失败结果'],
    responsibilities: [
      { part: '阶段名称', role: '说明正在进行的工作' },
      { part: '进度图形', role: '表达可计量比例或未知等待' },
      { part: '任务操作', role: '提供取消、重试或完成入口' },
    ],
    decisions: [
      decision('progress-measure', '计量方式', [
        option('determinate', '可计量进度', '服务提供可靠完成量和总量', '比例由真实数据计算'),
        option('indeterminate', '阶段等待', '处理时长与总量未知', '表达阶段，不模拟百分比'),
      ]),
    ],
    process: process(
      ['绑定真实任务', '记录任务标识与计量单位'],
      ['更新阶段与完成量', '处理阶段切换和部分失败'],
      ['完成、失败或取消', '停止进度并提供结果'],
    ),
    states: [
      state('pending', '待开始', '准备状态'),
      state('running', '执行中', '真实比例或阶段'),
      state('done', '完成', '结果可用'),
      state('error', '失败', '原因与重试'),
      state('cancelled', '取消', '停止后的有效状态'),
    ],
    transitions: [
      transition('pending', 'start', 'running'),
      transition('running', 'resolve', 'done'),
      transition('running', 'reject', 'error'),
      transition('running', 'cancel', 'cancelled'),
      transition('error', 'retry', 'running'),
    ],
    contracts: [...contracts, 'async-order', 'motion-lifecycle'],
    checks: [
      check(
        'progress-truth',
        '未知任务时长',
        '暂停任务、结束任务并启用减少动态。',
        '不编造百分比，动态停下仍能辨认当前状态，完成后资源释放。',
      ),
    ],
    variable: ['线形或环形', '阶段数量', '计量单位', '取消策略'],
    relations: ['进度与完成结果分别表达', '未知进度不使用假时间推动百分比'],
    references: [
      reference(
        'react-aria-progress',
        'https://react-spectrum.adobe.com/react-aria/ProgressBar.html',
        '已知与未知进度',
      ),
    ],
  },
  {
    id: 'loading-placeholder',
    family: 'skeleton',
    label: '加载占位',
    group: 'feedback',
    goal: '在内容加载期间保持结构稳定，降低实际内容出现时的跳动。',
    inputs: ['预期内容结构', '加载状态', '缓存内容'],
    outputs: ['占位布局', '平稳替换的真实内容'],
    responsibilities: [
      { part: '占位结构', role: '近似真实内容空间' },
      { part: '加载语义', role: '统一声明当前区域忙碌' },
      { part: '内容替换', role: '保持布局与焦点连续' },
    ],
    decisions: [
      decision('placeholder-cache', '已有内容', [
        option('initial', '首次加载', '无可用数据', '按真实版式保留空间'),
        option('refresh', '局部更新', '已有结果仍有参考价值', '保留旧内容并局部标记更新'),
      ]),
    ],
    process: process(
      ['确定加载范围', '只替换等待数据的区域'],
      ['保留布局空间', '占位块不进入焦点顺序'],
      ['取得真实内容', '原区域替换占位'],
      ['处理失败', '提供当前任务相关错误'],
    ),
    states: [
      state('loading', '加载', '结构占位'),
      state('ready', '内容就绪', '真实内容'),
      state('error', '加载失败', '可执行恢复'),
    ],
    transitions: [
      transition('loading', 'resolve', 'ready'),
      transition('loading', 'reject', 'error'),
      transition('error', 'retry', 'loading'),
    ],
    contracts: [...contracts, 'motion-lifecycle'],
    checks: [
      check(
        'skeleton-layout',
        '替换占位',
        '使用长短内容、慢加载与减少动态。',
        '主要结构稳定，占位不被读成业务内容，错误不会永久停留在骨架。',
      ),
    ],
    variable: ['布局轮廓', '密度', '动态强度', '缓存策略'],
    relations: ['占位跟随真实内容职责', '局部刷新保留已有内容'],
    references: [
      reference(
        'spectrum-progress',
        'https://spectrum.adobe.com/page/progress-circle/',
        '等待反馈与内容范围',
      ),
    ],
  },
];
