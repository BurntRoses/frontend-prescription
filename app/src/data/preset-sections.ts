export const presetSections = [
 {id:'applications',label:'应用模板'}, {id:'websites',label:'完整网站'},
 {id:'combinations',label:'组合方案'}, {id:'art',label:'艺术风格'}, {id:'saved',label:'我的预设'},
] as const;
export type PresetSection = typeof presetSections[number]['id'];
export const pagePresetGroups = [
 {id:'brand',label:'品牌与内容',websites:['astrowind','astro-paper','starlight'],templates:['material-marketing','material-editorial']},
 {id:'workspace',label:'工作与数据',websites:[],templates:['upstream-tasks','upstream-dashboard','mantine-team']},
 {id:'forms',label:'表单与账户',websites:[],templates:['material-checkout','material-signin','mantine-contact']},
] as const;
const aliases:Record<string,string>={
 '全部':'全部',all:'全部',effects:'effects',systems:'applications','设计体系':'applications','艺术方向':'art',
 pages:'websites','页面模板':'websites','网站预设':'websites','网站参考':'websites','开源模板':'websites',
 '宣传网站':'websites','内容网站':'websites','文档网站':'websites','产品宣传':'websites',
 '应用界面':'applications','服务表单':'applications','交易与账户':'applications',
 workbench:'combinations',combinations:'combinations','组合':'combinations','组合方案':'combinations',
 assets:'effects','视觉效果':'effects','效果预设':'effects',materials:'effects',light:'effects',space:'effects',motion:'effects',scroll:'effects',
 '我的预设':'saved','已存':'saved',
};
export function normalizePresetSection(value:string){return presetSections.some(section=>section.id===value)?value:aliases[value]??'全部';}
