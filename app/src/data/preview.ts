export type PreviewSceneId = 'preset';
export const previewScenes = [{id:'preset',label:'开源模板'}] as const;
export type LayoutFocus = 'selection' | 'preview';
export type PreviewDevice = 'desktop' | 'phone';
export function portraitPaneWidth(height: number) {
  return Math.max(316, Math.min(440, 408 * Math.min(1, (height - 88) / 848) + 32));
}
export function splitWidth(width: number, fraction: number) {
  return Math.max(316, Math.min(width - 328, width * fraction));
}
export function defaultEditorWidth(width: number, height: number, focus: LayoutFocus) {
  const narrow = portraitPaneWidth(height);
  return splitWidth(width, (focus === 'selection' ? width - narrow - 12 : narrow) / width);
}
export function previewViewport(width: number, height: number, device: PreviewDevice, framed = true, orientation?: string, compactDesktop = false) {
  const phone = device === 'phone';
  const portrait = orientation === 'portrait' || phone && orientation !== 'landscape';
  const viewportWidth = phone ? portrait ? 390 : 780 : portrait ? 700 : compactDesktop ? Math.round(Math.max(680,Math.min(1120,width-(framed?48:24)))) : 1120;
  const viewportHeight = phone ? portrait ? 780 : 390 : portrait ? 1120 : Math.round(viewportWidth*5/8);
  const outerWidth = viewportWidth + (framed ? phone ? 18 : 24 : 0);
  const outerHeight = viewportHeight + (framed ? phone ? 68 : 100 : 0);
  return { phone, width: viewportWidth, height: viewportHeight, outerWidth, outerHeight,
    scale: Math.min(1, Math.max(.1, Math.min((width - 24) / outerWidth, (height - 32) / outerHeight))) };
}
