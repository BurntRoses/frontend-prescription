import type { AtlasItem, Family } from '../atlas-model';

export type CapabilityBinding = {
  frameworkIds: string[];
  variant?: string;
  label?: string;
  role: 'component' | 'example' | 'primitive' | 'support';
  parentId?: string;
};
const bind = (ids: string | string[], variant?: string, label?: string, role: CapabilityBinding['role'] = 'component'): CapabilityBinding => ({
  frameworkIds: Array.isArray(ids) ? ids : [ids], ...(variant ? { variant } : {}), ...(label ? { label } : {}), role,
});

/** Families describe legacy display pools. Capability classification follows actual behavior. */
const families: Record<Family, string> = {
  button: 'command-action', input: 'text-entry', number: 'numeric-entry', password: 'secret-entry',
  otp: 'verification-code', select: 'finite-choice', combobox: 'search-choice', checkbox: 'multiple-choice',
  radio: 'exclusive-choice', switch: 'immediate-setting', slider: 'continuous-value', color: 'color-editing',
  rating: 'ordinal-rating', date: 'date-time-entry', upload: 'file-intake', tags: 'token-entry',
  tree: 'hierarchical-collection', table: 'structured-records', tabs: 'peer-panels', navigation: 'location-navigation',
  stepper: 'guided-progression', pagination: 'paged-results', accordion: 'progressive-disclosure', dialog: 'modal-task',
  drawer: 'context-drawer', menu: 'contextual-commands', popover: 'anchored-panel', tooltip: 'supplementary-hint',
  toast: 'transient-feedback', alert: 'persistent-status', progress: 'task-progress', skeleton: 'loading-placeholder',
  avatar: 'identity-marker', badge: 'semantic-marker', card: 'content-container', layout: 'content-layout',
  typography: 'typographic-hierarchy', editor: 'document-editing', code: 'code-editing', chart: 'analytical-chart',
  nodes: 'connected-canvas', motion: 'state-motion', scroll: 'scroll-narrative', spatial: 'spatial-scene',
  icons: 'icon-language', archive: 'portable-export', utility: 'source-integration',
};

export function classifyCapability(item: AtlasItem): CapabilityBinding {
  const name = item.name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
  const path = item.sourcePath ?? '';
  const exact: Record<string, string | string[]> = {
    collapsible: 'progressive-disclosure', dropdown: 'contextual-commands', transfer: 'multiple-choice',
    'transfer list': 'multiple-choice', descriptions: 'structured-records', 'pro descriptions': 'structured-records',
    'description list': 'structured-records', listy: 'structured-records', statistic: 'typographic-hierarchy',
    stat: 'typographic-hierarchy', 'number formatter': 'typographic-hierarchy', 'format number': 'typographic-hierarchy',
    'format bytes': 'typographic-hierarchy', 'display value': 'typographic-hierarchy',
    tour: 'guided-progression', questionnaire: 'guided-progression', popconfirm: ['modal-task', 'command-action'],
    affix: 'content-layout', 'app shell': 'content-layout', 'app bar': 'location-navigation',
    'action bar': 'contextual-commands', 'speed dial': 'contextual-commands',
    overlay: 'modal-task', backdrop: 'modal-task', 'focus trap': 'modal-task',
    'click away listener': 'anchored-panel', popper: 'anchored-panel',
    trace: ['task-progress', 'progressive-disclosure'], icon: 'icon-language', span: 'typographic-hierarchy',
    marker: 'semantic-marker', label: 'text-entry', fieldset: 'text-entry', 'drop zone': 'file-intake',
    chart: 'analytical-chart', 'code block': 'code-editing', item: 'content-container', bubble: 'content-container',
    'use media query': 'content-layout', 'match media': 'content-layout', direction: 'shared-token-language',
    app: 'shared-token-language', 'config provider': 'shared-token-language', 'css baseline': 'shared-token-language',
    'typeahead': 'search-choice', 'rich text editor': 'document-editing', 'node graph': 'connected-canvas',
    'availability editor': 'schedule-planning', scheduler: 'schedule-planning', 'event calendar': 'schedule-planning',
    'time slots': 'schedule-planning', kanban: ['reorderable-collection', 'structured-records'],
    'file parser': 'data-import', 'column mapper': 'data-import',
    'qr code': 'encoded-transfer', 'qrcode': 'encoded-transfer',
    'signature pad': 'drawing-input', 'image cropper': 'image-transform',
    'countdown': 'temporal-display', 'relative time': 'temporal-display', 'format date': 'temporal-display',
    'timer': 'temporal-display', 'hotkey': 'contextual-commands', fold: 'progressive-disclosure', faq: 'progressive-disclosure',
    popup: 'anchored-panel', banner: 'persistent-status', callout: 'persistent-status',
    'list': 'structured-records', 'gridlist': 'structured-records', 'grid list': 'structured-records',
    'pro list': 'structured-records', 'overflow list': 'structured-records', timeline: 'time-ordered-content',
    'animatedtimeline': 'time-ordered-content', 'animated timeline': 'time-ordered-content',
    'audio': 'media-playback', 'video': 'media-playback', 'video playlist': ['media-playback', 'media-sequence'],
    'comparison': 'media-comparison', 'compare': 'media-comparison', 'image comparison': 'media-comparison',
    'code comparison': 'code-editing', 'terminal': 'code-editing',
    'android': 'presentation-frame', 'iphone': 'presentation-frame', 'safari': 'presentation-frame',
    'map': 'geographic-view', 'world map': 'geographic-view', 'dotted map': 'geographic-view',
    'zoomable frame': 'image-inspection', 'lens': 'image-inspection',
    'grid': 'content-layout', 'stack': 'content-layout', 'divider': 'content-layout', 'aspect ratio': 'content-layout',
    'split panel': 'content-layout', 'layout grid': 'content-layout', 'bento grid': 'content-layout',
    'hero': 'content-layout', 'hero section': 'content-layout', 'page': 'content-layout', 'mosaic': 'content-layout',
    'intersection observer': 'state-ownership', 'resize observer': 'state-ownership', 'mutation observer': 'state-ownership',
    'include': 'source-integration', 'truncate': 'typographic-hierarchy',
  };

  if (/animated beam/.test(name)) return bind(['connected-canvas', 'state-motion'], 'connection', '连接流向');
  if (/draggable|^drag$/.test(name)) return bind('object-manipulation');
  // Source paths disambiguate names such as “code” (skeleton) and “grid” (background).
  if (item.source === 'animata') {
    if (path.includes('/preloader/split-reveal/')) return { ...bind('task-progress', 'sequence', '序列加载', 'support'), parentId: 'animata/split-reveal' };
    if (path.includes('/preloader/')) return bind('task-progress', 'sequence', '序列加载');
    if (path.includes('/skeleton/')) return bind('loading-placeholder', undefined, undefined, 'example');
    if (path.includes('/button/')) return bind('command-action');
    if (path.includes('/tabs/')) return bind('peer-panels');
    if (path.includes('/background/')) return bind('procedural-field', fieldVariant(name), fieldLabel(name));
    if (path.includes('/bento-grid/')) return bind('content-layout', 'grid-example', '网格编排', 'example');
    if (path.includes('/text/')) return bind('kinetic-typography', textVariant(name), textLabel(name));
    if (path.includes('/graphs/')) return bind('analytical-chart', chartVariant(name), chartLabel(name));
    if (path.includes('/scroll/')) return bind('scroll-narrative');
    if (path.includes('/icon/')) return bind(['icon-language', 'state-motion'], 'animated-icon', '图标状态');
    if (path.includes('/widget/')) {
      if (/clock|timer/.test(name)) return bind('temporal-display', undefined, undefined, 'example');
      if (/music|video chat/.test(name)) return bind('media-playback', undefined, undefined, 'example');
      if (/calendar|reminder/.test(name)) return bind('schedule-planning', undefined, undefined, 'example');
      if (/battery|storage|progress/.test(name)) return bind('task-progress', undefined, undefined, 'example');
      if (/list|score|expense|fund/.test(name)) return bind('structured-records', undefined, undefined, 'example');
      return bind('content-container', 'context-example', '情境内容', 'example');
    }
    if (path.includes('/hero/') && !/text/.test(name)) return bind('content-layout', 'hero-example', '主视觉编排', 'example');
    if (path.includes('/section/')) return bind('structured-records', 'comparison', '方案比较', 'example');
    if (path.includes('/carousel/')) return bind('media-sequence');
  }
  if (item.name === 'System' && ['radix-themes', 'daisyui'].includes(item.source)) return bind(['shared-token-language', 'content-layout']);
  if (item.source === 'mantine' && name === 'text') return bind('typographic-hierarchy');
  if (item.source === 'mantine' && name === 'background image') return bind('content-container');
  if (item.source === 'mantine' && name === 'theme icon') return bind('icon-language');
  if (item.source === 'gsap' && name === 'timeline') return bind('state-motion', 'timeline', '时间线编排', 'primitive');
  if (name === 'transition' || name === 'animation') return bind('state-motion');
  if (/marquee/.test(name)) return bind('media-sequence', 'continuous', '连续内容序列');
  if (/border beam|border trail|moving border|shine border|animated border trail/.test(name)) return bind('state-motion', 'edge', '边缘转场');
  if (name === 'pointer') return bind('pointer-response', 'cursor', '指针跟随');
  if (/glow effect/.test(name)) return bind('procedural-field', 'light', '光场');
  if (/glyph matrix|led board|hero highlight|^highlighter$|^cover$/.test(name)) return bind('kinetic-typography', 'treatment', '文字表面');
  if (/orbiting|icon cloud/.test(name)) return bind('spatial-scene', 'orbit', '轨道排列');
  if (item.source === 'animata' && path.includes('/card/')) {
    if (/reminder/.test(name)) return bind('schedule-planning', undefined, undefined, 'example');
    if (/notify/.test(name)) return bind('persistent-status', undefined, undefined, 'example');
    return bind('content-container', undefined, undefined, 'example');
  }
  if (item.source === 'animata' && path.includes('/feature-cards/')) return bind('content-container', undefined, undefined, 'example');
  if (name === 'announcement ribbon') return bind('persistent-status');
  if (item.source === 'paper-shaders') return bind('procedural-field', fieldVariant(name), fieldLabel(name));
  if (['rdev-glass', 'liquid-glass'].includes(item.source) || /liquid glass|refraction engine/.test(name)) return bind('optical-surface');
  if (item.source === 'cobe' || /\bglobe\b/.test(name)) return bind(['geographic-view', 'spatial-scene']);
  if (/chart|sparkline/.test(name) && !/flow|node/.test(name)) return bind('analytical-chart', chartVariant(name), chartLabel(name));
  if (/reorder|sortable|drag and drop|\bdnd\b/.test(name)) return bind('reorderable-collection');
  if (/carousel|image gallery|slideshow|infinite slider|images slider|animated testimonials|infinite moving cards/.test(name)) return bind('media-sequence');
  if (/image comparison|before after/.test(name)) return bind('media-comparison');
  if (/zoom image/.test(name)) return bind('image-inspection');
  if (/following pointer|smooth cursor|cursor|magnetic|glare|spotlight|direction aware hover|pointer highlight|tilt|3d card|3d pin|hover interaction/.test(name)) {
    const type = /magnetic/.test(name) ? 'magnetic' : /tilt|3d/.test(name) ? 'tilt' : /glare|spotlight|light/.test(name) ? 'light' : 'cursor';
    return bind('pointer-response', type, ({ magnetic: '磁力位移', tilt: '透视倾斜', light: '跟随光感', cursor: '指针跟随' })[type]);
  }
  if (/\btext\b|typewriter|typing|word rotate|rolling number|animated number|sliding number|number ticker|counter|ticker/.test(name) && ['magic', 'aceternity', 'motion-primitives', 'animata', 'gsap', 'mantine'].includes(item.source) && !/input|textarea|context|text area|text field/.test(name)) return bind('kinetic-typography', textVariant(name), textLabel(name));
  if (/noise texture|dot pattern|grid pattern|hexagon pattern|striped pattern|flickering grid|interactive grid|retro grid|aurora|background|light rays|backlight|meteors|shooting stars|sparkles|particles|vortex|wavy|blurry blob|confetti|warp|fibonacci lines|lamp effect|animated beam/.test(name)) return bind('procedural-field', fieldVariant(name), fieldLabel(name));
  if (exact[name]) return bind(exact[name]);
  if (/command|spotlight/.test(name)) return bind(['contextual-commands', 'search-choice']);
  if (/virtual/.test(name)) return bind('large-collection');
  if (/theme|token|color scheme|css variable|style provider/.test(name)) return bind('shared-token-language');
  if (/async|query client|query cache|mutation|infinite query/.test(name)) return bind('async-resource');
  if (/controll|persist|local storage|reducer|history/.test(name)) return bind('state-ownership');
  if (/timeline/.test(name) && item.source !== 'gsap') return bind('time-ordered-content');
  if (/list/.test(name) && item.family !== 'navigation' && !/playlist|listbox|list box/.test(name)) return bind('structured-records');
  if (/^hover$|^tap$/.test(name)) return bind('pointer-response');
  if (/card|image|photo/.test(name) && ['magic', 'aceternity', 'animata'].includes(item.source)) return bind('content-container', undefined, undefined, 'example');
  const id = families[item.family];
  return bind(id, undefined, undefined, ['r3f', 'drei', 'three', 'ogl', 'gsap', 'motion'].includes(item.source) ? 'primitive' : 'component');
}

function fieldVariant(name: string): string {
  if (/noise|grain|texture|paper/.test(name)) return 'texture';
  if (/dot|grid|line|hexagon|stripe|box|fibonacci/.test(name) && !/gradient|light/.test(name)) return 'pattern';
  if (/particle|star|sparkle|confetti|meteor|boid/.test(name)) return 'particles';
  if (/light|ray|beam|lamp|glow/.test(name)) return 'light';
  return 'flow';
}
function fieldLabel(name: string) { return ({ texture: '程序化肌理', pattern: '几何图案', particles: '粒子场', light: '光场', flow: '流动色场' })[fieldVariant(name)]; }
function textVariant(name: string): string {
  if (/number|counter|ticker/.test(name)) return 'number';
  if (/type|typing/.test(name)) return 'typing';
  if (/morph|loop|cycle|swap|rotate|flip|roll/.test(name)) return 'replace';
  if (/shimmer|gradient|shine|glitch|scramble|gibberish/.test(name)) return 'treatment';
  return 'reveal';
}
function textLabel(name: string) { return ({ number: '数值转场', typing: '逐字呈现', replace: '文字替换', treatment: '文字表面', reveal: '文字进入' })[textVariant(name)]; }
function chartVariant(name: string): string {
  if (/spark|line|area/.test(name) && !/polar/.test(name)) return 'trend';
  if (/pie|donut|doughnut|ring/.test(name)) return 'part';
  if (/scatter|bubble/.test(name)) return 'distribution';
  if (/radar|polar/.test(name)) return 'radial';
  if (/gauge/.test(name)) return 'gauge';
  return 'comparison';
}
function chartLabel(name: string) { return ({ trend: '趋势', part: '构成', distribution: '分布', radial: '多维比较', gauge: '范围读数', comparison: '数值比较' })[chartVariant(name)]; }
