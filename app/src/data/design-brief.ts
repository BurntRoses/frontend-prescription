import {normalizeFoundationPasses,type FoundationPass} from './foundation-process';
import type { RecipeV2 } from './catalog';

/** Intent is separate from the reference tokens and from the asset inventory. */
export type DesignBrief = {
  version: 1;
  emphasis: 'functional' | 'editorial' | 'showcase' | 'immersive';
  colorPolicy: 'project' | 'reference';
  foundationRules: FoundationPass[];
};
export const designDirections = [
  { id: 'functional', label: '任务操作', task: '编辑记录、处理待办', rule: '列表、进度和操作对齐。新建、编辑或保存后，在原操作处显示结果。' },
  { id: 'editorial', label: '内容阅读', task: '读正文、查阅章节', rule: '正文保持稳定行长，标题和段落留出层次。目录按阅读顺序列出章节。' },
  { id: 'showcase', label: '产品展示', task: '看规格、挑选款式', rule: '主图展示外观，参数按项排列。把款式选择靠近主操作，确认时列出所选款式。' },
  { id: 'immersive', label: '沉浸浏览', task: '切换作品、放大细节', rule: '主体占据主要视野，切换和查看细节的控件保持原位。由用户控制放大，减少动态时直接切换。' },
] as const;
export function normalizeDesignBrief(value: unknown): DesignBrief {
  const brief = value && typeof value === 'object' ? value as Partial<DesignBrief> : {};
  return {
    version: 1,
    foundationRules:normalizeFoundationPasses(brief.foundationRules),
    emphasis: designDirections.some(direction => direction.id === brief.emphasis) ? brief.emphasis! : 'functional',
    colorPolicy: brief.colorPolicy === 'reference' ? 'reference' : 'project',
  };
}
export function directionFor(recipe: RecipeV2) {
  return designDirections.find(direction => direction.id === normalizeDesignBrief(recipe.designBrief).emphasis)!;
}

export type DesignChoice = { id: string; label: string; values: Record<string, string | number | boolean>; rule: string };
export type DesignDecision = { id: string; label: string; sample: string; choices: DesignChoice[] };
const choice = (id: string, label: string, values: DesignChoice['values'], rule: string): DesignChoice => ({ id, label, values, rule });

export const designSteps = [
  { id: 'intent', label: '用途与设备' },
  { id: 'structure', label: '布局与间距' },
  { id: 'visual', label: '字体与配色' },
  { id: 'components', label: '控件外观' },
  { id: 'interaction', label: '交互反馈' },
  { id: 'effects', label: '视觉效果' },
  { id: 'voice', label: '界面文案' },
] as const;
export type DesignStep = typeof designSteps[number]['id'];
export type PageOrganization='work'|'balanced'|'reading'|'editorial';
export function organizationForGrid(grid:string):PageOrganization{
  return grid==='carbon'?'work':grid==='reading'?'reading':grid==='editorial'?'editorial':'balanced';
}
export const stepDecisions: Record<DesignStep, DesignDecision[]> = {
  intent: [
    { id: 'direction', label: '设计方向', sample: 'direction', choices: designDirections.map(direction => choice(direction.id, direction.label, { 'designBrief.emphasis': direction.id }, direction.rule)) },
    { id: 'environment', label: '使用环境', sample: 'environment', choices: [
      choice('desktop', '桌面操作', { 'foundations.targetDevice': 'desktop', 'foundations.orientation': 'landscape', 'foundations.inputMode': 'pointer' }, '宽屏并列展示主次区域，鼠标与键盘都能完成操作。'),
      choice('phone', '手机触控', { 'foundations.targetDevice': 'phone', 'foundations.orientation': 'portrait', 'foundations.inputMode': 'touch' }, '竖屏按任务顺序排布，主要操作可直接点击，触控目标至少 44 × 44 px。'),
      choice('both', '多端适配', { 'foundations.targetDevice': 'both', 'foundations.orientation': 'adaptive', 'foundations.inputMode': 'hybrid' }, '随可用宽度重排，跨设备保留任务顺序、选值和操作结果。'),
    ] },
  ],
  structure: [
    { id: 'composition', label: '页面版式', sample: 'composition', choices: [
      choice('work', '主栏与侧栏', { 'foundations.gridSystem': 'carbon' }, '宽屏把目录放在主栏一侧，窄屏将相关操作排在内容后面。'),
      choice('balanced', '通栏加双列', { 'foundations.gridSystem': 'universal' }, '主图占一整行，说明与相关条目在下方并排。空间不足时按阅读顺序重排。'),
      choice('reading', '单栏阅读', { 'foundations.gridSystem': 'reading' }, '主图、正文和相关条目沿同一栏依次排列。'),
      choice('editorial', '侧置大图', { 'foundations.gridSystem': 'editorial' }, '宽屏给主图留出完整一侧，文字与操作排列在另一侧。窄屏先看图，再读说明。'),
    ] },
  ],
  visual: [
    { id: 'emphasis', label: '强调色用法', sample: 'emphasis', choices: [
      choice('neutral', '中性色为主', { 'foundations.actionHierarchy': 'neutral' }, '中性色承担主要结构，强调色用于少量定位与状态。主要动作通过对比与位置区分。'),
      choice('accent', '突出主操作', { 'foundations.actionHierarchy': 'accent' }, '强调色集中于当前任务的主要动作与选中状态。成功、警告和错误保留各自语义。'),
      choice('soft', '浅色分层', { 'foundations.actionHierarchy': 'soft' }, '低饱和表面表达分区与选中，文字保持清晰对比；主要动作与普通内容形成稳定区别。'),
    ] },
    { id: 'type', label: '文字层级', sample: 'type', choices: [
      choice('major', '界面字阶', { 'foundations.typeScale': 'major', 'foundations.lineHeight': 'standard' }, '标题、分组、正文和标签使用紧凑字阶。数字和重复信息对齐，长度变化保持操作稳定。'),
      choice('minor', '阅读字阶', { 'foundations.typeScale': 'minor', 'foundations.lineHeight': 'reading' }, '正文与章节形成连续阅读节奏，标题以字重、字号和前后间距区分；行长按语言与内容调整。'),
      choice('fluid', '展示字阶', { 'foundations.typeScale': 'fluid', 'foundations.lineHeight': 'standard' }, '主标题可随容器放大，正文与操作保持可读尺度。长标题自然换行，段落保留明确主次。'),
    ] },
  ],
  components: [
    { id: 'shape', label: '按钮形状', sample: 'shape', choices: [
      choice('sharp', '直角', { 'visual.geometry': 'sharp', 'foundations.buttonShape': 'square' }, '容器与控件采用低圆角和清晰轮廓，内外边缘依据嵌套内距衔接。图标、内容与点击区域共用尺度。'),
      choice('balanced', '圆角', { 'visual.geometry': 'balanced', 'foundations.buttonShape': 'rounded' }, '控件、容器与浮层共用圆角层级，嵌套圆角依据内距连续变化。不同组件保留一致的视觉重量。'),
      choice('soft', '胶囊形', { 'visual.geometry': 'soft', 'foundations.buttonShape': 'capsule' }, '操作采用柔和连续轮廓，内容容器保留明确结构。圆角按组件尺度调整，文本和命中区保持稳定。'),
    ] },
    { id: 'partition', label: '分区方式', sample: 'partition', choices: [
      choice('space', '留白分区', { 'foundations.boundary': 'space' }, '相关内容靠近，组与组之间留白。标题、正文和操作沿同一起点对齐。'),
      choice('surface', '底色分区', { 'foundations.boundary': 'surface' }, '用底色标明同一组内容。相邻区域保持足够的明暗差。'),
      choice('line', '细线分区', { 'foundations.boundary': 'line' }, '相邻区域共用一条分隔线。线宽、颜色和两侧留白统一。'),
    ] },
  ],
  interaction: [
    { id: 'states', label: '状态语法', sample: 'states', choices: [
      choice('quiet', '轻量反馈', { 'designLanguage.interaction.selection': 'mark', 'designLanguage.interaction.hover': 'surface', 'designLanguage.interaction.press': 'inset', 'designLanguage.interaction.feedback': 'inline' }, '选中使用文字与图标，悬停和按下改变内部表面。结果在操作内部反馈，布局保持稳定。'),
      choice('clear', '明确反馈', { 'designLanguage.interaction.selection': 'tint', 'designLanguage.interaction.hover': 'surface', 'designLanguage.interaction.press': 'inset', 'designLanguage.interaction.feedback': 'inline' }, '选中使用浅色表面与图标，悬停和按下明确区分。加载、成功和错误在原操作内转换。'),
      choice('tactile', '触感反馈', { 'designLanguage.interaction.selection': 'fill', 'designLanguage.interaction.hover': 'light', 'designLanguage.interaction.press': 'compress', 'designLanguage.interaction.feedback': 'inline' }, '选中使用实色表面，按下轻微压缩并弹性恢复。指针光感跟随位置，触屏以按压反馈为主。'),
    ] },
    { id: 'timing', label: '运动节奏', sample: 'motion', choices: [
      choice('precise', '利落', { 'motion.profile': 'precise' }, '短时非线性转场服务操作反馈，控件保持位置稳定；动画可中断并从当前状态继续。'),
      choice('spring', '弹性', { 'motion.profile': 'spring' }, '按压、展开和状态切换采用有节制的弹簧响应。质量和阻尼在同类组件间一致，快速反向操作保持连续。'),
      choice('fluid', '柔顺', { 'motion.profile': 'fluid' }, '布局与浮层采用平滑非线性过渡。时长随位移和层级调整，交互状态即时响应。'),
    ] },
  ],
  effects: [],
  voice: [],
};
