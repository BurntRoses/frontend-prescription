export const scrollVariants = [
  {id: 'reveal', label: '图片滚入显现'},
  {id: 'parallax', label: '图像错速移动'},
  {id: 'reading', label: '正文逐词加深'},
  {id: 'velocity', label: '滚速驱动横移'},
] as const;

export type ScrollVariant = typeof scrollVariants[number]['id'];
export type ScrollParameters = Record<string, string | number | boolean>;
export const readingText = '楼梯连接不同的楼层，也改变人观看建筑的角度。踏步的宽度、扶手的高度、转角的光线，共同决定行走的节奏。沿着路径前进，空间的结构逐渐显现。';

export function resolveScrollVariant(value: string): ScrollVariant {
  return scrollVariants.some(variant => variant.id === value) ? value as ScrollVariant : 'reveal';
}

export function resolveScrollParameters(parameters: ScrollParameters = {}) {
  const number = (key: string, fallback: number, min: number, max: number) => {
    const value = Number(parameters[key] ?? fallback);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };
  return {
    appearance: parameters.appearance === 'ink' ? 'ink' : 'paper',
    length: parameters.length === 'compact' ? .8 : parameters.length === 'extended' ? 1.3 : 1,
    intensity: number('intensity', 1, 0, 2),
    speed: number('speed', 6, 1, 20),
    running: parameters.running !== false,
    text: typeof parameters.text === 'string' ? parameters.text.slice(0, 400) : readingText,
  };
}

export const scrollChapters = [
  {id: 'structure', label: '结构', title: '构筑之间', image: 'stairs', alt: '混凝土台阶与细长扶手', line: '阶梯、栏杆与重复的线条。'},
  {id: 'light', label: '光线', title: '光线入内', image: 'gallery', alt: '光线穿过白色展廊', line: '自然光沿着墙面展开。'},
  {id: 'form', label: '形体', title: '曲面成形', image: 'sculpture', alt: '黑色背景中的螺旋曲面', line: '曲面围绕轴心连续转折。'},
] as const;
