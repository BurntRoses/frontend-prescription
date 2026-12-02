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

export const specialInputFrameworks: ResourceFramework[] = [
  {
    id: 'color-editing',
    family: 'color',
    label: '颜色与色域',
    group: 'input',
    goal: '选择和核对色值，并保留颜色在设计体系中的语义。',
    inputs: ['颜色空间', '允许透明度', '目标色域', '颜色角色'],
    outputs: ['规范化色值', '透明度', '角色引用'],
    responsibilities: [
      { part: '色板', role: '比较已有组合与角色' },
      { part: '色域面板', role: '调整颜色参数' },
      { part: '数值输入', role: '精确输入与复制' },
      { part: '对比样本', role: '展示文字与背景关系' },
    ],
    decisions: [
      decision('color-task', '选择目标', [
        option('roles', '配色关系', '建立项目共用体系', '选择颜色角色组合，后续可独立调整'),
        option('value', '单色编辑', '具体项目需要自定义色值', '保留格式、透明度和色域约束'),
      ]),
    ],
    process: process(
      ['确定颜色职责', '区分背景、内容、强调与状态'],
      ['选取组合或色值', '在目标背景上显示样本'],
      ['检查对比与色域', '修正当前组合'],
      ['保存颜色意图', '角色引用进入规范'],
    ),
    states: [
      state('valid', '有效颜色', '真实色块与数值'),
      state('editing', '调整中', '连续预览'),
      state('invalid', '无效输入', '保留输入与格式错误'),
    ],
    transitions: [
      transition('valid', 'edit', 'editing'),
      transition('editing', 'parse-valid', 'valid'),
      transition('editing', 'parse-invalid', 'invalid'),
      transition('invalid', 'edit', 'editing'),
    ],
    contracts,
    checks: [
      check(
        'color-alpha',
        '允许透明色',
        '在深浅背景上检查透明色与白色色块。',
        '透明区域有可辨背景，白色不会与展示底色混合消失。',
      ),
      check(
        'color-role',
        '导出设计规范',
        '检查颜色引用及文字对比。',
        '角色与数值分别表达，状态信息同时有文字或图标。',
      ),
    ],
    variable: ['色域', '色卡数量', '色值格式', '透明度', '语义角色'],
    relations: ['强调色与状态色分别承担职责', '预设配色不锁定具体项目全部颜色'],
    references: [
      reference(
        'react-aria-color',
        'https://react-spectrum.adobe.com/react-aria/ColorPicker.html',
        '颜色空间、字段与通道',
      ),
      reference('dtcg-color', 'https://www.designtokens.org/tr/2025.10/color/', '可交换颜色数据'),
    ],
  },
  {
    id: 'ordinal-rating',
    family: 'rating',
    label: '等级评价',
    group: 'input',
    goal: '以明确量表提交或展示等级，区分用户评分与汇总统计。',
    inputs: ['等级定义', '级数与精度', '可编辑或只读'],
    outputs: ['评分值', '评分人数或分布'],
    responsibilities: [
      { part: '量表', role: '表达有序等级' },
      { part: '当前值', role: '显示已确认等级' },
      { part: '汇总', role: '说明样本规模与统计含义' },
    ],
    decisions: [
      decision('rating-role', '使用方式', [
        option('entry', '提交评价', '用户需要表达等级', '键盘与指针均可选择、清除'),
        option('summary', '展示汇总', '仅提供评价统计', '显示数值及人数，移除编辑交互'),
      ]),
    ],
    process: process(
      ['定义等级含义', '建立有限值集合'],
      ['浏览与选择', '临时预览独立于确认值'],
      ['确认或取消', '仅提交有效等级'],
      ['显示结果', '汇总数据独立更新'],
    ),
    states: [
      state('empty', '未评价', '没有评分'),
      state('preview', '预览等级', '指针或键盘指向值'),
      state('rated', '已评价', '确认等级'),
    ],
    transitions: [
      transition('empty', 'preview', 'preview'),
      transition('preview', 'commit', 'rated'),
      transition('preview', 'cancel', 'empty'),
      transition('rated', 'clear', 'empty'),
    ],
    contracts,
    checks: [
      check(
        'rating-readonly',
        '只读汇总',
        '尝试键盘和点击操作并读取名称。',
        '汇总不模拟可编辑控件；等级和人数可读。',
      ),
    ],
    variable: ['图形符号', '级数', '分数精度', '清除方式'],
    relations: ['预览值与确认值分开', '图形数量不替代数值和量表定义'],
    references: [
      reference(
        'ark-rating',
        'https://ark-ui.com/react/docs/components/rating-group',
        '分数、悬停与只读状态',
      ),
    ],
  },
  {
    id: 'date-time-entry',
    family: 'date',
    label: '日期与时间',
    group: 'input',
    goal: '按照真实日历、地区与时区选择日期、时间或区间。',
    inputs: ['日历系统', '日期或时间类型', '时区', '有效区间和不可用日期'],
    outputs: ['规范化日期或时间', '显示格式', '区间校验'],
    responsibilities: [
      { part: '日期字段', role: '支持分段或完整输入' },
      { part: '日历视图', role: '浏览和选择日期' },
      { part: '时区与范围', role: '表达时间的业务含义' },
    ],
    decisions: [
      decision('date-model', '时间语义', [
        option('date', '日历日期', '生日、截止日等不对应瞬间', '保存年月日，不经 UTC 偏移改写'),
        option('instant', '具体时刻', '预约、交易和日志对应时间点', '保存时刻及显示时区'),
        option('range', '日期区间', '预订、筛选或统计覆盖时段', '分别验证起止与包含边界'),
      ]),
    ],
    process: process(
      ['确定时间语义', '选择日期、时刻或区间模型'],
      ['录入或浏览', '显示当前视图和选择'],
      ['校验有效范围', '保持未完成输入'],
      ['提交标准值', '按地区和时区显示'],
    ),
    states: [
      state('empty', '未填写', '日期段未完成'),
      state('browsing', '浏览日历', '视图月份与选择独立'),
      state('partial', '区间未完成', '保留起点'),
      state('selected', '已选择', '有效值'),
      state('invalid', '日期无效', '具体约束错误'),
    ],
    transitions: [
      transition('empty', 'open', 'browsing'),
      transition('browsing', 'start-range', 'partial'),
      transition('partial', 'end-range', 'selected'),
      transition('browsing', 'select-date', 'selected'),
      transition('selected', 'invalid-edit', 'invalid'),
      transition('invalid', 'valid-edit', 'selected'),
    ],
    contracts,
    checks: [
      check(
        'calendar-boundary',
        '跨月、闰年或时区',
        '检查月末、闰日、夏令时切换和跨日显示。',
        '有效区间准确，日历日期不因时区改变日期，具体时刻显示正确偏移。',
      ),
    ],
    variable: ['日历系统', '首日', '时间粒度', '可用日期', '时区'],
    relations: ['浏览月份不改写选中日期', '显示字符串不承担存储协议'],
    references: [
      apg('dialog-modal/examples/datepicker-dialog', '日历与对话框键盘'),
      reference(
        'react-aria-date',
        'https://react-spectrum.adobe.com/react-aria/DatePicker.html',
        '国际化日期与时区',
      ),
    ],
  },
  {
    id: 'file-intake',
    family: 'upload',
    label: '文件接收',
    group: 'input',
    goal: '接收、检查和处理文件，明确每个文件的进度和结果。',
    inputs: ['文件类型与大小', '数量上限', '上传服务或本地处理器'],
    outputs: ['文件描述', '处理结果', '逐项错误'],
    responsibilities: [
      { part: '接收入口', role: '同时提供文件选择与拖放' },
      { part: '文件队列', role: '逐项展示状态和可用操作' },
      { part: '处理任务', role: '执行上传、解析或转换' },
    ],
    decisions: [
      decision('file-destination', '处理位置', [
        option('local', '本地处理', '读取、转换或预览即可完成任务', '处理器不发起上传'),
        option('server', '服务上传', '任务需要共享或服务端加工', '记录真实进度、取消和重试'),
      ]),
      decision('file-queue', '队列方式', [
        option('single', '单文件', '内容唯一', '替换前保留原文件'),
        option('multiple', '批量队列', '支持多项独立处理', '逐项反馈，部分失败不重置成功项'),
      ]),
    ],
    process: process(
      ['检查文件描述', '按类型、大小和数量筛选'],
      ['加入任务队列', '使用独立任务标识'],
      ['执行处理', '更新当前文件进度'],
      ['接收、取消或重试', '保留已完成结果并释放资源'],
    ),
    states: [
      state('queued', '待处理', '文件信息'),
      state('processing', '处理中', '真实阶段或进度'),
      state('completed', '已完成', '结果入口'),
      state('failed', '处理失败', '原因与重试'),
      state('cancelled', '已取消', '停止后可移除或重新提交'),
    ],
    transitions: [
      transition('queued', 'start', 'processing'),
      transition('processing', 'resolve', 'completed'),
      transition('processing', 'reject', 'failed'),
      transition('processing', 'cancel', 'cancelled'),
      transition('failed', 'retry', 'processing'),
    ],
    contracts: [...contracts, 'async-order', 'motion-lifecycle', 'data-identity'],
    checks: [
      check(
        'file-release',
        '预览或解析文件',
        '连续添加、取消、移除文件并离开页面。',
        'Blob URL、读取器与工作线程按生命周期释放，失败项仍可重试。',
      ),
      check(
        'file-truth',
        '上传任务',
        '检查本地接受、网络完成与业务处理完成三个时机。',
        '反馈区分各阶段，不以文件选中冒充上传完成。',
      ),
    ],
    variable: ['可接受文件', '队列布局', '并发数', '本地或远程', '预览形式'],
    relations: ['文件元数据、任务进度和处理结果分开', '拖放始终有键盘可用入口'],
    references: [
      reference(
        'react-aria-dropzone',
        'https://react-spectrum.adobe.com/react-aria/DropZone.html',
        '拖放与文件入口',
      ),
      reference('uppy', 'https://uppy.io/docs/uppy/', '文件队列、状态与上传生命周期'),
    ],
  },
  {
    id: 'token-entry',
    family: 'tags',
    label: '标签与多值录入',
    group: 'input',
    goal: '录入和维护可移除的值集合，区分自由文本与已有对象。',
    inputs: ['值类型', '去重规则', '分隔与确认条件'],
    outputs: ['有序值集合', '当前未确认文本'],
    responsibilities: [
      { part: '未确认输入', role: '保存当前文本' },
      { part: '已确认项', role: '显示稳定值与移除操作' },
      { part: '建议集合', role: '提供已有对象候选' },
    ],
    decisions: [
      decision('tag-origin', '值来源', [
        option('free', '自由录入', '允许新建关键词', '按业务规则标准化和去重'),
        option('known', '已有对象', '成员、资源等必须存在', '只保存对象标识，不从标签伪造对象'),
      ]),
    ],
    process: process(
      ['确定值与去重语义', '显示名称与标识分开'],
      ['输入或选择', '保留未确认文字'],
      ['确认加入', '校验重复、数量与格式'],
      ['移除和恢复', '焦点转移至相邻项或输入'],
    ),
    states: [
      state('idle', '等待录入', '已有项集合'),
      state('typing', '输入中', '未确认文本'),
      state('invalid', '无法加入', '具体约束'),
      state('selected', '项已确认', '可定位和移除'),
    ],
    transitions: [
      transition('idle', 'input', 'typing'),
      transition('typing', 'commit-valid', 'selected'),
      transition('typing', 'commit-invalid', 'invalid'),
      transition('invalid', 'edit', 'typing'),
      transition('selected', 'input', 'typing'),
    ],
    contracts: [...contracts, 'data-identity'],
    checks: [
      check(
        'tags-composition',
        '分隔符确认',
        '中文组合输入、粘贴多项和删除最后一项。',
        '组合输入不提前确认，重复规则一致，删除后焦点可预测。',
      ),
    ],
    variable: ['自由或限定集合', '最大数量', '分隔符', '排序', '移除形式'],
    relations: ['项的业务标识不依赖显示文字', '删除键与文本编辑按焦点位置区分'],
    references: [
      reference(
        'react-aria-tags',
        'https://react-spectrum.adobe.com/react-aria/TagGroup.html',
        '标签集合与移除导航',
      ),
    ],
  },
];
