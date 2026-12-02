import {
  check,
  process,
  reference,
  type DesignCheck,
  type FrameworkProcess,
  type FrameworkReference,
} from './model';

export type CompositionPattern = {
  id: string;
  label: string;
  goal: string;
  when: string;
  core: string[];
  branches: { id: string; label: string; when: string; frameworks: string[] }[];
  process: (FrameworkProcess & { frameworks: string[] })[];
  relations: string[];
  checks: DesignCheck[];
  references: FrameworkReference[];
};
const flow = (...steps: [string, string, string[]][]): CompositionPattern['process'] =>
  process(...steps.map(([action, result]): [string, string] => [action, result])).map((step, index) => ({
    ...step,
    frameworks: steps[index][2],
  }));

/** Task structures describe dependencies; page content and visual direction stay independent. */
export const compositionPatterns: CompositionPattern[] = [
  {
    id: 'records-workspace',
    label: '记录处理',
    goal: '查找、比较和处理结构化记录。',
    when: '数据具有稳定字段，用户需要反复查询和操作。',
    core: ['content-layout', 'structured-records', 'search-choice', 'command-action', 'state-ownership'],
    branches: [
      {
        id: 'records-batch',
        label: '批量操作',
        when: '同一命令可作用于多个对象',
        frameworks: ['multiple-choice', 'contextual-commands'],
      },
      {
        id: 'records-detail',
        label: '侧栏编辑',
        when: '需要保留集合上下文',
        frameworks: ['context-drawer', 'text-entry', 'persistent-status'],
      },
      {
        id: 'records-large',
        label: '大集合',
        when: '完整渲染产生实际性能成本',
        frameworks: ['large-collection', 'paged-results', 'async-resource'],
      },
    ],
    process: flow(
      ['建立对象和字段', '稳定标识、列职责与来源', ['structured-records']],
      ['查找并比较', '查询、排序与选择分别管理', ['search-choice', 'structured-records']],
      ['处理当前对象', '命令范围来自有效标识', ['command-action']],
      ['确认执行结果', '局部更新并保留查看位置', ['state-ownership']],
    ),
    relations: [
      '筛选与排序改变视图，不改写实体数据',
      '详情与主集合引用同一对象',
      '批量选择范围与查询范围分别记录',
    ],
    checks: [
      check(
        'records-query-action',
        '查询后处理记录',
        '筛选、排序、选择后执行命令并返回原位置。',
        '操作目标正确，结果及时反映，筛选和滚动保留。',
      ),
    ],
    references: [
      reference('cloudscape-table', 'https://cloudscape.design/components/table/', '集合、筛选与选择'),
      reference(
        'carbon-table',
        'https://carbondesignsystem.com/components/data-table/usage/',
        '表格职责与批量操作',
      ),
    ],
  },
  {
    id: 'guided-application',
    label: '分步办理',
    goal: '完成依赖条件和校验的多阶段任务。',
    when: '信息收集存在依赖、分支或可恢复草稿。',
    core: [
      'guided-progression',
      'text-entry',
      'exclusive-choice',
      'persistent-status',
      'command-action',
      'state-ownership',
    ],
    branches: [
      {
        id: 'application-files',
        label: '材料提交',
        when: '流程需要附件',
        frameworks: ['file-intake', 'task-progress'],
      },
      { id: 'application-save', label: '草稿恢复', when: '任务跨会话', frameworks: ['async-resource'] },
      {
        id: 'application-review',
        label: '提交前核对',
        when: '提交产生正式业务结果',
        frameworks: ['content-container', 'progressive-disclosure'],
      },
    ],
    process: flow(
      ['识别必要信息与依赖', '只展示当前适用问题', ['guided-progression']],
      [
        '逐步输入和校验',
        '字段错误与步骤完成分别记录',
        ['text-entry', 'exclusive-choice', 'persistent-status'],
      ],
      ['核对当前有效输入', '保留返回编辑路径', ['guided-progression']],
      ['提交并确认', '成功由真实结果决定', ['command-action', 'state-ownership']],
    ),
    relations: [
      '流程分支由已确认事实决定',
      '完成态来自有效结果，浏览过一步不等于完成',
      '返回步骤保留有效输入',
    ],
    checks: [
      check(
        'application-branch',
        '改变前置条件',
        '完成后续步骤再改变前置答案，返回并提交。',
        '过期分支不提交，仍适用的输入保留，错误可定位。',
      ),
    ],
    references: [
      reference(
        'govuk-tasks',
        'https://design-system.service.gov.uk/patterns/complete-multiple-tasks/',
        '任务依赖与完成状态',
      ),
      reference(
        'govuk-errors',
        'https://design-system.service.gov.uk/components/error-summary/',
        '错误汇总与字段定位',
      ),
    ],
  },
  {
    id: 'product-narrative',
    label: '产品叙事',
    goal: '围绕事实、证据和使用价值组织连续展示。',
    when: '对象值得通过大尺度视觉和分段叙事介绍。',
    core: [
      'content-layout',
      'typographic-hierarchy',
      'content-container',
      'location-navigation',
      'command-action',
    ],
    branches: [
      {
        id: 'product-scroll',
        label: '滚动编排',
        when: '内容关系需要连续分镜',
        frameworks: ['scroll-narrative', 'state-motion'],
      },
      {
        id: 'product-spatial',
        label: '空间展示',
        when: '对象形态和视角提供有效信息',
        frameworks: ['spatial-scene'],
      },
      {
        id: 'product-compare',
        label: '规格比较',
        when: '用户需要据事实做选择',
        frameworks: ['structured-records', 'exclusive-choice'],
      },
      {
        id: 'product-gallery',
        label: '媒体序列',
        when: '多项真实媒体共同呈现对象',
        frameworks: ['media-sequence'],
      },
    ],
    process: flow(
      ['确定核心价值与证据', '每段内容有实际依据', ['content-container']],
      ['建立章节与视觉主次', '段落承担各自重点', ['content-layout', 'typographic-hierarchy']],
      ['按需要加入表现层', '视觉服务内容关系', ['content-layout']],
      ['提供行动路径', '动作与真实去向一致', ['location-navigation', 'command-action']],
    ),
    relations: [
      '正文在动态关闭后仍可完整阅读',
      '大尺度表现与操作热区独立',
      '示例品牌、物件和口号由实际产品内容替换',
    ],
    checks: [
      check(
        'narrative-evidence',
        '宣传展示',
        '检查章节证据、静止阅读和主操作。',
        '章节没有重复口号，动态表达有效信息，行动入口明确。',
      ),
    ],
    references: [
      reference('apple-mac', 'https://www.apple.com/macbook-pro/', '产品叙事与章节节奏，商业网站参考'),
    ],
  },
  {
    id: 'editorial-reading',
    label: '内容阅读',
    goal: '支持持续阅读、章节定位和关联内容发现。',
    when: '正文和文档结构承担主要价值。',
    core: ['typographic-hierarchy', 'content-layout', 'location-navigation', 'progressive-disclosure'],
    branches: [
      {
        id: 'reading-media',
        label: '图像与图表',
        when: '证据需要视觉内容',
        frameworks: ['media-sequence', 'analytical-chart'],
      },
      {
        id: 'reading-search',
        label: '文内检索',
        when: '内容规模超出直接浏览',
        frameworks: ['search-choice'],
      },
      {
        id: 'reading-notes',
        label: '阅读批注',
        when: '用户需要保存理解和位置',
        frameworks: ['document-editing', 'state-ownership'],
      },
    ],
    process: flow(
      ['建立内容语义结构', '层级反映实际章节', ['typographic-hierarchy']],
      ['配置阅读尺度', '行长、字阶和段距协调', ['content-layout']],
      ['定位与补充阅读', '末段、引用与折叠可访问', ['location-navigation', 'progressive-disclosure']],
    ),
    relations: ['标题层级与文档语义保持一致', '正文不套多层卡片', '目录与正文位置同步，短末段可定位'],
    checks: [
      check(
        'reading-last-section',
        '长文与短末段',
        '滚到页面底部并从目录返回，替换长标题与多段内容。',
        '当前章节准确，阅读行长稳定，目录不遮挡正文。',
      ),
    ],
    references: [reference('spectrum-type', 'https://spectrum.adobe.com/page/typography/', '字阶与阅读关系')],
  },
  {
    id: 'choice-conversion',
    label: '比较与决策',
    goal: '理解候选差异、完成配置并确认选择。',
    when: '用户需要依据属性、条件或价格决定。',
    core: ['content-container', 'exclusive-choice', 'command-action', 'persistent-status', 'state-ownership'],
    branches: [
      {
        id: 'choice-filter',
        label: '候选筛选',
        when: '候选多且属性可比较',
        frameworks: ['search-choice', 'multiple-choice', 'structured-records'],
      },
      {
        id: 'choice-quantity',
        label: '数量与总额',
        when: '选择包含数量或费用',
        frameworks: ['numeric-entry'],
      },
      {
        id: 'choice-availability',
        label: '可用性查询',
        when: '库存、资格或时间来自实时数据',
        frameworks: ['async-resource', 'date-time-entry'],
      },
    ],
    process: flow(
      ['列出可比较事实', '统一属性名称、单位与证据', ['content-container']],
      ['选择和配置', '独立维度分别保存', ['exclusive-choice']],
      ['汇总有效结果', '金额、资格和条件随真实数据更新', ['persistent-status', 'state-ownership']],
      ['确认并执行', '明确当前选择和下一动作', ['command-action']],
    ),
    relations: [
      '配色和材质等独立维度不会互相重置',
      '隐藏或失效选项不能继续进入结果',
      '实际交易动作由目标项目提供',
    ],
    checks: [
      check(
        'choice-independent',
        '多维配置',
        '依次改变候选、数量和某个独立属性。',
        '无关选择保留，依赖属性按实际条件更新，汇总正确。',
      ),
    ],
    references: [
      reference(
        'react-aria-listbox',
        'https://react-spectrum.adobe.com/react-aria/ListBox.html',
        '集合选择与状态',
      ),
    ],
  },
  {
    id: 'search-discovery',
    label: '检索发现',
    goal: '从大量候选中定位相关对象并继续任务。',
    when: '结果由关键词、过滤条件和排序共同决定。',
    core: ['search-choice', 'content-layout', 'content-container', 'async-resource', 'persistent-status'],
    branches: [
      {
        id: 'discovery-facets',
        label: '多维筛选',
        when: '对象具有清晰可筛属性',
        frameworks: ['multiple-choice', 'continuous-value'],
      },
      {
        id: 'discovery-pages',
        label: '分页浏览',
        when: '服务以页或游标提供结果',
        frameworks: ['paged-results'],
      },
      {
        id: 'discovery-compare',
        label: '并排比较',
        when: '需要跨结果保留候选',
        frameworks: ['structured-records', 'state-ownership'],
      },
    ],
    process: flow(
      ['表达查找意图', '查询与已选对象分开', ['search-choice']],
      ['获取有效候选', '请求身份包含实际条件', ['async-resource']],
      ['筛选并定位', '总量、条件和结果范围一致', ['content-container']],
      ['进入目标任务', '返回时恢复查询和位置', ['state-ownership']],
    ),
    relations: ['输入文字不自动等同于已确认选择', '旧查询结果不得覆盖新查询', '零结果提供当前查询的修改操作'],
    checks: [
      check(
        'discovery-race',
        '快速查询与返回',
        '连续输入不同查询并改变筛选，进入结果后返回。',
        '显示最新有效结果，查询、筛选和位置恢复。',
      ),
    ],
    references: [
      reference(
        'react-aria-async',
        'https://react-spectrum.adobe.com/react-stately/useAsyncList.html',
        '过滤和异步集合',
      ),
    ],
  },
  {
    id: 'document-workspace',
    label: '文档创作',
    goal: '持续编辑结构化内容并管理保存与历史。',
    when: '用户拥有可修改的文档或代码。',
    core: [
      'content-layout',
      'document-editing',
      'contextual-commands',
      'state-ownership',
      'persistent-status',
    ],
    branches: [
      {
        id: 'document-code',
        label: '代码编辑',
        when: '文本具有语言结构和诊断',
        frameworks: ['code-editing'],
      },
      {
        id: 'document-tree',
        label: '文档目录',
        when: '内容分为多个文件或章节',
        frameworks: ['hierarchical-collection'],
      },
      {
        id: 'document-reorder',
        label: '结构排序',
        when: '内容单元可重排',
        frameworks: ['reorderable-collection'],
      },
      { id: 'document-sync', label: '远程保存', when: '保存结果来自服务端', frameworks: ['async-resource'] },
    ],
    process: flow(
      ['定义文档与草稿边界', '内容、光标和历史分别管理', ['document-editing', 'state-ownership']],
      ['编辑并执行局部命令', '命令作用于当前选择', ['contextual-commands']],
      ['保存与恢复', '保存状态对应当前版本', ['persistent-status']],
    ),
    relations: [
      '设计配置变化保留文档、选择与撤销历史',
      '诊断和保存反馈具有文档版本',
      '工具条内容由目标文档能力决定',
    ],
    checks: [
      check(
        'document-history',
        '设计更新与连续编辑',
        '编辑、撤销、切换主题、返回并保存。',
        '文档版本、选择和历史连续，旧保存结果不会覆盖新稿。',
      ),
    ],
    references: [
      reference('codemirror-state', 'https://codemirror.net/docs/ref/#state', '事务与文档状态'),
      reference('tiptap', 'https://tiptap.dev/docs/editor/core-concepts/introduction', '文档模型与扩展'),
    ],
  },
  {
    id: 'spatial-exploration',
    label: '空间探索',
    goal: '通过位置、连接或视角理解和操作对象关系。',
    when: '空间关系本身承载任务信息。',
    core: ['content-layout', 'connected-canvas', 'contextual-commands', 'state-ownership'],
    branches: [
      {
        id: 'exploration-3d',
        label: '三维对象',
        when: '任务需要真实空间和相机',
        frameworks: ['spatial-scene'],
      },
      {
        id: 'exploration-inspect',
        label: '对象属性',
        when: '选中对象具有可编辑属性',
        frameworks: ['context-drawer', 'text-entry', 'numeric-entry'],
      },
      {
        id: 'exploration-field',
        label: '程序化视觉',
        when: '场和形态有实际表现职责',
        frameworks: ['procedural-field'],
      },
    ],
    process: flow(
      ['定义对象与空间含义', '稳定对象、坐标与关系', ['connected-canvas']],
      ['浏览与定位', '平移、缩放和选择分开', ['content-layout', 'connected-canvas']],
      ['编辑有效关系', '预览与提交分别管理', ['contextual-commands']],
      ['恢复与导出', '保留对象和查看状态', ['state-ownership']],
    ),
    relations: [
      '相机或视口变化不改写实体坐标',
      '拖动释放和取消立即退出操作状态',
      '空间视觉与文本操作层分别呈现',
    ],
    checks: [
      check(
        'exploration-pointer',
        '平移与对象编辑',
        '中键拖动后释放、移出区域再返回，随后选择和编辑对象。',
        '拖动立即结束，普通点击继续有效，查看位置保留。',
      ),
    ],
    references: [
      reference('xyflow', 'https://reactflow.dev/learn/concepts/the-viewport', '画布、坐标与视口'),
    ],
  },
  {
    id: 'monitoring-control',
    label: '监测与控制',
    goal: '识别当前状态、定位异常并执行有依据的操作。',
    when: '数据随时间更新，状态变化具有业务意义。',
    core: ['analytical-chart', 'structured-records', 'persistent-status', 'async-resource', 'command-action'],
    branches: [
      {
        id: 'monitoring-history',
        label: '历史范围',
        when: '需要按时间比较',
        frameworks: ['date-time-entry'],
      },
      {
        id: 'monitoring-settings',
        label: '即时设置',
        when: '可改变监测或控制条件',
        frameworks: ['immediate-setting', 'continuous-value'],
      },
      {
        id: 'monitoring-detail',
        label: '异常详情',
        when: '需要保留总体上下文',
        frameworks: ['context-drawer'],
      },
    ],
    process: flow(
      ['确认时间和单位', '指标含义与更新时间明确', ['analytical-chart']],
      ['呈现状态与变化', '颜色和图形表达实际含义', ['persistent-status', 'analytical-chart']],
      ['定位异常对象', '图表与记录使用稳定标识', ['structured-records']],
      ['执行并确认', '提交与刷新分开', ['command-action', 'async-resource']],
    ),
    relations: ['缺失、零值和过期数据分别表达', '更新频率遵循任务需要', '控制结果以实际确认状态为准'],
    checks: [
      check(
        'monitoring-stale',
        '过期与缺失数据',
        '暂停数据源、模拟零值和失败，再恢复更新。',
        '图表不伪造连续数据，状态准确，已有有效结果可继续查看。',
      ),
    ],
    references: [
      reference(
        'carbon-charts',
        'https://carbondesignsystem.com/data-visualization/overview/',
        '图表选择、色彩与信息编码',
      ),
    ],
  },
  {
    id: 'schedule-reservation',
    label: '时间安排',
    goal: '在资格、时区和可用性约束下确认时间。',
    when: '任务涉及日期、时段、容量或冲突。',
    core: ['date-time-entry', 'exclusive-choice', 'async-resource', 'persistent-status', 'command-action'],
    branches: [
      {
        id: 'schedule-capacity',
        label: '人数与容量',
        when: '可用性随数量改变',
        frameworks: ['numeric-entry'],
      },
      {
        id: 'schedule-recurring',
        label: '重复安排',
        when: '任务存在周期规则',
        frameworks: ['multiple-choice', 'finite-choice'],
      },
      { id: 'schedule-details', label: '参与信息', when: '确认前需要资料', frameworks: ['text-entry'] },
    ],
    process: flow(
      ['确定时间语义', '日期、时刻和时区分别定义', ['date-time-entry']],
      ['获取有效可用性', '查询身份包含实际约束', ['async-resource']],
      ['选择有效时段', '禁用范围和冲突来自真实数据', ['exclusive-choice', 'persistent-status']],
      ['确认安排', '处理提交前的可用性变化', ['command-action']],
    ),
    relations: ['日期值不经过无意时区转换', '显示时区与业务时间一致', '可用性变化保留仍有效的用户输入'],
    checks: [
      check(
        'schedule-time',
        '时区、冲突和失效时段',
        '跨夏令时和月份边界选择，提交前使时段失效。',
        '时间含义准确，失效选择不能提交，修正路径清楚。',
      ),
    ],
    references: [
      reference(
        'react-aria-calendar',
        'https://react-spectrum.adobe.com/react-aria/DatePicker.html',
        '国际化时间与可访问选择',
      ),
    ],
  },
  {
    id: 'identity-access',
    label: '身份与访问',
    goal: '完成身份校验、权限确认和账户状态管理。',
    when: '任务需要身份凭据或访问资格。',
    core: ['text-entry', 'secret-entry', 'command-action', 'persistent-status', 'state-ownership'],
    branches: [
      { id: 'identity-verify', label: '二次校验', when: '需要一次性凭据', frameworks: ['verification-code'] },
      {
        id: 'identity-consent',
        label: '授权选择',
        when: '权限必须由用户确认',
        frameworks: ['multiple-choice'],
      },
      {
        id: 'identity-settings',
        label: '账户设置',
        when: '身份与偏好可修改',
        frameworks: ['immediate-setting', 'identity-marker'],
      },
    ],
    process: flow(
      ['确认访问任务', '凭据和权限范围明确', ['text-entry']],
      ['输入并校验', '凭据停留在必要生命周期', ['secret-entry']],
      ['完成实际认证', '加载、错误和成功对应结果', ['command-action', 'persistent-status']],
      ['进入有效任务', '仅保留允许持久化的状态', ['state-ownership']],
    ),
    relations: [
      '角色眼神只依赖聚焦和显示状态，始终避开密码字段',
      '凭据不写入设计处方或普通日志',
      '权限改变不冒充认证结果',
    ],
    checks: [
      check(
        'identity-secret',
        '凭据与角色交互',
        '聚焦、显示和隐藏密码，再检查存储与导出。',
        '角色不读取字符，凭据不进入普通持久状态和设计文档。',
      ),
    ],
    references: [
      reference('wai-password', 'https://www.w3.org/WAI/tutorials/forms/', '表单名称、校验和任务反馈'),
    ],
  },
  {
    id: 'review-collaboration',
    label: '审核协作',
    goal: '围绕对象版本讨论、修改并作出可追踪结论。',
    when: '多人或多阶段共同处理同一内容。',
    core: ['content-container', 'document-editing', 'semantic-marker', 'command-action', 'state-ownership'],
    branches: [
      {
        id: 'review-queue',
        label: '审核队列',
        when: '多个对象等待处理',
        frameworks: ['structured-records', 'search-choice'],
      },
      {
        id: 'review-versions',
        label: '版本比较',
        when: '修改差异影响结论',
        frameworks: ['peer-panels', 'progressive-disclosure'],
      },
      {
        id: 'review-remote',
        label: '协作同步',
        when: '远程结果可能并发改变',
        frameworks: ['async-resource', 'persistent-status'],
      },
    ],
    process: flow(
      ['确认对象与版本', '讨论和结论引用明确对象', ['content-container', 'state-ownership']],
      ['记录意见与修改', '草稿和已发布意见分别管理', ['document-editing']],
      ['形成有效结论', '状态变化对应实际权限与结果', ['command-action', 'semantic-marker']],
    ),
    relations: ['结论引用对象版本', '并发修改保留可比较内容', '评论数、审核状态和在线状态分别表达'],
    checks: [
      check(
        'review-version',
        '审核期间对象更新',
        '编辑意见时更新原对象，再提交结论。',
        '版本变化可识别，草稿保留，结论不会无意指向新版本。',
      ),
    ],
    references: [reference('primer', 'https://primer.style/product/components/', '协作工具的组件与状态关系')],
  },
  {
    id: 'media-library',
    label: '媒体管理',
    goal: '导入、查找、比较并组织媒体资产。',
    when: '文件本身是主要工作对象。',
    core: ['file-intake', 'content-container', 'search-choice', 'multiple-choice', 'state-ownership'],
    branches: [
      { id: 'media-inspect', label: '序列查看', when: '需要连续检查媒体', frameworks: ['media-sequence'] },
      {
        id: 'media-organize',
        label: '分组与排序',
        when: '资产顺序或归属可调整',
        frameworks: ['hierarchical-collection', 'reorderable-collection'],
      },
      {
        id: 'media-process',
        label: '处理任务',
        when: '媒体有异步生成或转换',
        frameworks: ['task-progress', 'async-resource'],
      },
    ],
    process: flow(
      ['接收并识别文件', '本地校验与远程处理分开', ['file-intake']],
      ['组织和查找', '稳定文件标识与查询范围', ['search-choice', 'content-container']],
      ['比较与选择', '选择范围独立于显示顺序', ['multiple-choice']],
      ['保存处理结果', '资产与查看状态分别持久化', ['state-ownership']],
    ),
    relations: ['原件、派生文件和预览各有身份', '预览 URL 随对象生命周期释放', '拖入成功不等于远程处理完成'],
    checks: [
      check(
        'media-object',
        '导入、筛选与失败恢复',
        '导入重名和无效文件，筛选并选择，再触发处理失败。',
        '有效原件保留，选择不串对象，失败可定位，预览资源释放。',
      ),
    ],
    references: [reference('uppy', 'https://uppy.io/docs/uppy/', '文件身份、约束和处理生命周期')],
  },
  {
    id: 'learning-sequence',
    label: '学习推进',
    goal: '沿知识依赖完成学习、练习与有效反馈。',
    when: '内容有前置关系，理解需要实际任务检验。',
    core: ['guided-progression', 'typographic-hierarchy', 'location-navigation', 'persistent-status'],
    branches: [
      {
        id: 'learning-practice',
        label: '练习反馈',
        when: '需要依据输入判断结果',
        frameworks: ['exclusive-choice', 'text-entry', 'command-action'],
      },
      {
        id: 'learning-interactive',
        label: '交互推演',
        when: '参数变化能够展示内容机制',
        frameworks: ['continuous-value', 'analytical-chart'],
      },
      { id: 'learning-save', label: '进度恢复', when: '学习跨会话进行', frameworks: ['state-ownership'] },
    ],
    process: flow(
      ['建立知识与任务依赖', '每段内容对应明确目标', ['guided-progression']],
      ['呈现材料与实例', '阅读结构和操作实例关联', ['typographic-hierarchy']],
      ['检验当前理解', '反馈来自具体输入或计算', ['persistent-status']],
      ['继续或返回', '进度依据实际任务完成', ['location-navigation', 'guided-progression']],
    ),
    relations: ['浏览记录与掌握程度分别记录', '交互结果展示实际变化', '章节跳转指向存在的内容'],
    checks: [
      check(
        'learning-result',
        '练习与进度',
        '输入正确、错误和空结果，返回上一章节再继续。',
        '反馈针对具体输入，完成判定真实，进度和草稿按声明恢复。',
      ),
    ],
    references: [
      reference(
        'govuk-tasks',
        'https://design-system.service.gov.uk/patterns/complete-multiple-tasks/',
        '任务依赖和真实完成状态',
      ),
    ],
  },
];

export const patternsById = new Map(compositionPatterns.map((pattern) => [pattern.id, pattern]));
