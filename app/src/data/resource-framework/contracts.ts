import { check, type SharedContract } from './model';

export const sharedContracts: SharedContract[] = [
  {
    id: 'semantic-structure',
    label: '语义与职责',
    rule: '每个区域承担明确任务，导航使用链接，命令使用按钮，输入具有名称；文档顺序与阅读顺序一致。',
    checks: [
      check(
        'semantic-task',
        '新增区域或操作',
        '从键盘和可访问树定位区域、操作与字段。',
        '角色、名称与实际行为相符，标签无需依赖位置或颜色解释。',
      ),
    ],
  },
  {
    id: 'shared-language',
    label: '共用设计语言',
    rule: '颜色按角色引用，尺寸按尺度引用；同级内容对齐，组内间距小于组间间距，圆角与嵌套内距连续。',
    checks: [
      check(
        'language-propagation',
        '切换一项设计轴',
        '同时检查操作、输入、导航、容器和浮层。',
        '该轴在适用对象上同步生效，未修改的轴保持原值。',
      ),
    ],
  },
  {
    id: 'single-boundary',
    label: '单一边界',
    rule: '组件自身绘制边界，选中与焦点使用内部表面、文字或图标；层级依靠留白、底色和内容关系。',
    checks: [
      check(
        'boundary-owner',
        '聚焦、选中或嵌套组件',
        '依次使用 Tab、点击、选中和错误状态检查边界。',
        '保留真实组件边线和错误状态；没有额外 ring、外框、左条或底线。',
      ),
    ],
  },
  {
    id: 'input-modality',
    label: '设备与输入',
    rule: '容器宽度、方向和输入方式分别判断；悬停服务指针，触屏常用操作直接可见，键盘保留可见内部焦点。',
    checks: [
      check(
        'modality-route',
        '声明支持一种输入方式',
        '使用该输入方式完成主要任务，不借助另一种输入补充。',
        '热区、滚动、拖放替代和焦点顺序满足所声明的输入范围。',
      ),
    ],
  },
  {
    id: 'state-continuity',
    label: '状态与局部更新',
    rule: '设计配置、业务数据、查看位置与临时状态分开管理；局部更新保留输入、滚动、选择和撤销。',
    checks: [
      check(
        'state-survival',
        '修改设计、筛选或切换视图',
        '先输入内容并滚动，再执行修改和返回。',
        '无关状态保持，隐藏区域退出焦点顺序，重新显示时继续原任务。',
      ),
    ],
  },
  {
    id: 'result-feedback',
    label: '操作与结果',
    rule: '加载、成功和错误来自真实执行结果；操作内部显示短时反馈，保留宽度和重试入口。',
    checks: [
      check(
        'actual-result',
        '同步或异步命令',
        '分别触发成功、失败和连续点击。',
        '重复提交受到控制，失败仍可操作，文案与实际结果一致。',
      ),
    ],
  },
  {
    id: 'data-identity',
    label: '数据标识与范围',
    rule: '数据使用稳定标识；显示顺序、查询范围、选择范围和编辑对象分别记录，筛选不改写原始集合。',
    checks: [
      check(
        'identity-after-query',
        '筛选、排序或分页',
        '选择一项后改变查询并返回。',
        '选择与编辑仍指向同一标识，全选范围明确，源数据未被视图排序改写。',
      ),
    ],
  },
  {
    id: 'async-order',
    label: '异步执行顺序',
    rule: '请求具有当前任务标识，过期结果不得覆盖新任务；取消、重试与重复提交依据任务可逆性设计。',
    checks: [
      check(
        'stale-result',
        '请求可能交错完成',
        '连续发起不同输入的请求，令早期请求晚完成。',
        '最终显示最新有效结果，取消和失败保留可继续的输入。',
      ),
    ],
  },
  {
    id: 'motion-lifecycle',
    label: '动态与资源生命周期',
    rule: '动画绑定状态，使用非线性缓动与可中断转场；减少动态、离屏、隐藏页和销毁分别释放或暂停资源。',
    checks: [
      check(
        'motion-interruption',
        '启用动画或实时画布',
        '快速反向操作、隐藏页面、离开视口并启用减少动态。',
        '状态连续，静止模式保留结果，监听、计时器和渲染循环随生命周期清理。',
      ),
    ],
  },
  {
    id: 'content-adaptation',
    label: '内容适配',
    rule: '内容决定布局与组件组合；样本中的文案、记录、图片和固定排列不进入共享规范。',
    checks: [
      check(
        'content-substitution',
        '形成共享规范或模板',
        '替换长短中文、数值位数、空集合和多项内容。',
        '主要任务仍可完成，布局无溢出；导出规则保留设计关系，排除样本数据。',
      ),
    ],
  },
  {
    id: 'source-adoption',
    label: '来源与采用',
    rule: '运行实现、源码档案和文档参考分别记录；原稿标明版本、许可与采用范围，派生改动保留归属。',
    checks: [
      check(
        'source-trace',
        '收录或导出第三方资产',
        '从目录定位原稿、版本、许可证和实际运行入口。',
        '采用声明与文件相符；导出保留所需实现和许可，参考资料不标记成运行能力。',
      ),
    ],
  },
  {
    id: 'copy-precision',
    label: '中文表达',
    rule: '标题和标签写对象，按钮写动作，状态写结果；同一信息出现一次，必要错误与单位靠近对应对象。',
    checks: [
      check(
        'copy-purpose',
        '新增标题、提示或状态',
        '逐项核对文字承担的操作、对象或结果。',
        '删除重复解释、假口语、空话、装饰比喻和防御性小字，保留任务所需信息。',
      ),
    ],
  },
];

export const contractsById = new Map(sharedContracts.map((contract) => [contract.id, contract]));
