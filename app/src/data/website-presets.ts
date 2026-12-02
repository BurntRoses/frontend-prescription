export type WebsiteSettings = {
  presetId: string;
  variantId: string;
  name: string;
  description: string;
  url: string;
};
export type WebsiteSettingsPatch=Partial<Pick<WebsiteSettings,'name'|'description'|'url'>>;
export type WebsitePreset = {
  id: string;
  name: string;
  project: string;
  category: string;
  repository: string;
  commit: string;
  originalPath: string;
  license: string;
  website: string;
  capabilities: string[];
  variants: { id: string; name: string; route: string; source: string }[];
};

export const websitePresets: WebsitePreset[] = [
  {
    id: 'astrowind', name: '品牌宣传', project: 'AstroWind', category: '宣传网站',
    repository: 'https://github.com/arthelokyo/astrowind',
    commit: '59b7e373d87503686b81bcfb6c7d8f3923eaf698', originalPath: '.', license: 'MIT',
    website: 'https://astrowind.vercel.app',
    capabilities: ['导航与主题', '图文叙事', '定价与问答', '滚动入场', '博客与内容'],
    variants: [
      {id:'brand', name:'品牌首页', route:'/', source:'src/pages/index.astro'},
      {id:'saas', name:'软件服务', route:'/homes/saas', source:'src/pages/homes/saas.astro'},
      {id:'startup', name:'创业产品', route:'/homes/startup', source:'src/pages/homes/startup.astro'},
      {id:'app', name:'应用发布', route:'/homes/mobile-app', source:'src/pages/homes/mobile-app.astro'},
    ],
  },
  {
    id: 'astro-paper', name: '内容博客', project: 'AstroPaper', category: '内容网站',
    repository: 'https://github.com/satnaing/astro-paper',
    commit: '3d19c2dcd14ee788aaf303f380a4cd0dcb9f248a', originalPath: '.', license: 'MIT',
    website: 'https://astro-paper.pages.dev',
    capabilities: ['文章与标签', '全文搜索', '归档与分页', '阅读目录', '明暗主题'],
    variants: [{id:'blog', name:'博客首页', route:'/', source:'src/pages/index.astro'}],
  },
  {
    id: 'starlight', name: '产品文档', project: 'Astro Starlight', category: '文档网站',
    repository: 'https://github.com/withastro/starlight',
    commit: '6c9ca431629bbd37d969876f5f4281b5f5a34d38', originalPath: 'examples/basics', license: 'MIT',
    website: 'https://starlight.astro.build',
    capabilities: ['层级目录', '全文搜索', '页内导航', '代码与提示', '明暗主题'],
    variants: [{id:'docs', name:'文档首页', route:'/', source:'src/content/docs/index.mdx'}],
  },
];

export const websitePresetFor = (id?: string) => websitePresets.find(preset => preset.id === id);
export function defaultWebsiteSettings(preset: WebsitePreset): WebsiteSettings {
  return {presetId:preset.id,variantId:preset.variants[0].id,name:'我的网站',description:({astrowind:'介绍产品、展示功能与服务。','astro-paper':'记录观点、研究与实践。',starlight:'查阅指南、接口与使用方法。'} as Record<string,string>)[preset.id],url:'https://example.com'};
}
export function normalizeWebsiteSettings(value: Partial<WebsiteSettings> | undefined): WebsiteSettings | undefined {
  const preset=websitePresetFor(value?.presetId);
  if(!preset)return;
  const defaults=defaultWebsiteSettings(preset);
  return {...defaults,...value,presetId:preset.id,variantId:preset.variants.some(v=>v.id===value?.variantId)?value!.variantId!:defaults.variantId};
}
export function websitePreviewUrl(preset: WebsitePreset, variantId?: string) {
  const route=(preset.variants.find(variant=>variant.id===variantId)??preset.variants[0]).route;
  // Full previews are mounted by EmbeddedWebsiteFrame, including portable file:// use.
  return new URL('site-previews/'+preset.id+route.replace(/\/?$/,'/'),new URL('./',location.href)).href;
}
