export type TypographyFamily = 'sans' | 'serif' | 'mono' | 'handwriting';

type LocalTypeface = { family: string; faces: string[]; license: 'system' | 'OFL-1.1' };
export type TypographyFont = {
  id: string;
  label: string;
  family: TypographyFamily;
  css: string;
  sample: string;
  localFaces: LocalTypeface[];
  fallback: 'system' | 'serif' | 'mono';
  alwaysAvailable?: boolean;
};

export const typographyFamilies: { id: TypographyFamily | 'all'; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'sans', label: '无衬线' },
  { id: 'serif', label: '衬线' },
  { id: 'mono', label: '等宽' },
  { id: 'handwriting', label: '楷体' },
];

const local = (family: string, faces: string[] = [family], license: LocalTypeface['license'] = 'system'): LocalTypeface => ({ family, faces, license });
const sample = '文字与秩序 Aa 0123456789';

/** CSS stacks contain local family names and generic fallbacks; no font binaries or remote URLs. */
export const typographyFonts: TypographyFont[] = [
  {
    id: 'system', label: '系统无衬线', family: 'sans', sample,
    css: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    localFaces: [], fallback: 'system', alwaysAvailable: true,
  },
  {
    id: 'humanist', label: '人文无衬线', family: 'sans', sample,
    css: "'Avenir Next', 'Trebuchet MS', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    localFaces: [local('Avenir Next', ['AvenirNext-Regular', 'Avenir Next Regular', 'Avenir Next']), local('Trebuchet MS')],
    fallback: 'system',
  },
  {
    id: 'geometric', label: '几何无衬线', family: 'sans', sample,
    css: "Futura, 'Century Gothic', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    localFaces: [local('Futura', ['Futura-Medium', 'Futura Medium', 'Futura']), local('Century Gothic')],
    fallback: 'system',
  },
  {
    id: 'grotesque', label: '现代无衬线', family: 'sans', sample,
    css: "'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    localFaces: [local('Helvetica Neue', ['HelveticaNeue', 'Helvetica Neue']), local('Arial', ['ArialMT', 'Arial'])],
    fallback: 'system',
  },
  {
    id: 'editorial', label: '书刊衬线', family: 'serif', sample,
    css: "'Iowan Old Style', Baskerville, 'Songti SC', Georgia, 'SimSun', serif",
    localFaces: [local('Iowan Old Style', ['IowanOldStyle-Roman', 'Iowan Old Style Roman', 'Iowan Old Style']), local('Baskerville'), local('Songti SC', ['Songti SC Regular', 'STSongti-SC-Regular', 'Songti SC']), local('Georgia'), local('SimSun')],
    fallback: 'serif', alwaysAvailable: true,
  },
  {
    id: 'songti', label: '中文宋体', family: 'serif', sample,
    css: "'Songti SC', STSong, SimSun, 'Noto Serif CJK SC', 'Source Han Serif SC', serif",
    localFaces: [local('Songti SC', ['Songti SC Regular', 'STSongti-SC-Regular', 'Songti SC']), local('STSong'), local('SimSun'), local('Noto Serif CJK SC', ['NotoSerifCJKsc-Regular', 'Noto Serif CJK SC'], 'OFL-1.1'), local('Source Han Serif SC', ['SourceHanSerifSC-Regular', 'Source Han Serif SC'], 'OFL-1.1')],
    fallback: 'serif',
  },
  {
    id: 'classical', label: '经典衬线', family: 'serif', sample,
    css: "Georgia, 'Times New Roman', 'Songti SC', SimSun, serif",
    localFaces: [local('Georgia'), local('Times New Roman', ['TimesNewRomanPSMT', 'Times New Roman'])],
    fallback: 'serif',
  },
  {
    id: 'mono', label: '技术等宽', family: 'mono', sample,
    css: "'SF Mono', 'JetBrains Mono', Menlo, Consolas, ui-monospace, 'PingFang SC', monospace",
    localFaces: [local('SF Mono', ['SFMono-Regular', 'SF Mono Regular', 'SF Mono']), local('JetBrains Mono', ['JetBrainsMono-Regular', 'JetBrains Mono'], 'OFL-1.1'), local('Menlo', ['Menlo-Regular', 'Menlo']), local('Consolas')],
    fallback: 'mono', alwaysAvailable: true,
  },
  {
    id: 'typewriter', label: '打字机等宽', family: 'mono', sample,
    css: "'Courier New', Courier, ui-monospace, 'PingFang SC', 'Microsoft YaHei', monospace",
    localFaces: [local('Courier New', ['CourierNewPSMT', 'Courier New']), local('Courier')],
    fallback: 'mono',
  },
  {
    id: 'kaiti', label: '中文楷体', family: 'handwriting', sample,
    css: "'Kaiti SC', STKaiti, KaiTi, 'Songti SC', SimSun, serif",
    localFaces: [local('Kaiti SC', ['Kaiti SC Regular', 'STKaitiSC-Regular', 'Kaiti SC']), local('STKaiti'), local('KaiTi')],
    fallback: 'serif',
  },
];

/** Drop-in catalog data: every existing resolver/exporter can keep using fonts.find(...). */
export const typographyCatalog = typographyFonts.map(({ id, label, css, sample: fontSample }) => ({ id, label, css, sample: fontSample }));

export const typographySamples = {
  chinese: '文字清楚，阅读自然。\n以字形、间距与层次，组织每一页内容。',
  mixed: '文字与秩序\nDesign is in the details. 0123456789',
};

export type TypographyAvailability = { id: string; available: boolean; resolvedFamily: string; fallback: boolean };
const fallbackNames = { system: '系统无衬线', serif: '系统衬线', mono: '系统等宽' };
let availabilityPromise: Promise<TypographyAvailability[]> | undefined;
let probeId = 0;

async function findLocalTypeface(font: TypographyFont): Promise<string | undefined> {
  if (typeof FontFace === 'undefined') return undefined;
  for (const candidate of font.localFaces) {
    const source = candidate.faces.map(face => 'local(' + JSON.stringify(face) + ')').join(', ');
    try {
      // local() succeeds only when a matching face is available. FontFaceSet.check()
      // alone can return true when no face matches and therefore cannot prove availability.
      await new FontFace('prescription-font-probe-' + ++probeId, source).load();
      return candidate.family;
    } catch {
      // Try the next explicit local face. No network source is present.
    }
  }
  return undefined;
}

export function loadTypographyAvailability(): Promise<TypographyAvailability[]> {
  availabilityPromise ??= Promise.all(typographyFonts.map(async font => {
    const resolved = await findLocalTypeface(font);
    return {
      id: font.id,
      available: !!resolved || !!font.alwaysAvailable,
      resolvedFamily: resolved ?? fallbackNames[font.fallback],
      fallback: !resolved && font.id !== 'system',
    };
  }));
  return availabilityPromise;
}

export function getTypographyFont(id: string): TypographyFont {
  return typographyFonts.find(font => font.id === id) ?? typographyFonts[0];
}

/** Prefer an available current choice when two stacks resolve to the same face. */
export function availableTypographyFonts(availability: TypographyAvailability[], selectedId: string): TypographyFont[] {
  const seen = new Set<string>();
  const included = new Set<string>();
  const selected = availability.some(item => item.id === selectedId && item.available) ? typographyFonts.find(font => font.id === selectedId) : undefined;
  const ordered = selected ? [selected, ...typographyFonts.filter(font => font !== selected)] : typographyFonts;
  for (const font of ordered) {
    const state = availability.find(item => item.id === font.id);
    if (!state?.available) continue;
    const key = state.resolvedFamily.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    included.add(font.id);
  }
  return typographyFonts.filter(font => included.has(font.id));
}

/** Research and delivery metadata; kept out of the selection UI. */
export const typographyResearch = {
  reviewed: '2026-11-01',
  delivery: '仅保存 CSS 字体栈；不分发系统字体文件，不发起远程字体请求。',
  availability: '使用 FontFace 与仅含 local() 的源逐一加载字面；不可用项不进入可选目录。导入的旧选择保留并报告系统回退。不同字体栈解析到同一个本机字体时合并。',
  coverage: '字体匹配按字形进行。拉丁字体缺少的汉字继续匹配同一 CSS 栈内的中文字体及系统回退；不将其标为支持中文的字体文件。',
  licenses: {
    system: { label: '随设备字体许可使用；仅引用已安装字面，不随项目复制或嵌入字体文件。', sources: ['https://www.apple.com/legal/sla/', 'https://learn.microsoft.com/en-us/typography/fonts/font-faq'] },
    'OFL-1.1': { label: '本机已安装的开源字体候选，当前交付不包含其二进制文件。', sources: ['https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt', 'https://github.com/notofonts/noto-cjk/blob/main/Serif/LICENSE', 'https://github.com/adobe-fonts/source-han-serif/blob/release/LICENSE.txt'] },
  },
  sources: [
    { id: 'css-font-loading', url: 'https://www.w3.org/TR/css-font-loading/', adopted: 'FontFace.load() 的完成结果用于确认仅本地字面的加载。' },
    { id: 'css-font-matching', url: 'https://www.w3.org/TR/css-fonts-4/#local-font-fallback', adopted: 'local() 使用具体字面名；缺失字形按 font-family 顺序回退。' },
    { id: 'wai-radio', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/', adopted: '单选组支持 Tab 进入、方向键选择、空格确认；通过 Radix Radio Group 实现。' },
    { id: 'apple-fonts', url: 'https://support.apple.com/en-gb/120414', adopted: '核对 macOS 字体家族与按需下载事实；实际可用性以本机加载结果为准。' },
    { id: 'windows-font-rights', url: 'https://learn.microsoft.com/en-us/typography/fonts/font-faq', adopted: 'Windows 字体作为本机资源使用，不作为 Web 字体重新分发。' },
  ],
};
