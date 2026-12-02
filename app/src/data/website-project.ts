import focusCss from '../styles/focus-policy.css?raw';
import { strFromU8, strToU8 } from 'fflate';
import {createArchive,readArchive} from './archive';
import { websitePresetFor, normalizeWebsiteSettings, type WebsiteSettings } from './website-presets';

const archives=import.meta.glob('../vendor/site-presets/*/project.b64',{query:'?archive',import:'default'}) as Record<string,()=>Promise<string>>;
export async function websiteProjectFiles(input: WebsiteSettings): Promise<Record<string,Uint8Array>> {
  const settings=normalizeWebsiteSettings(input);
  if(!settings)throw new Error('请选择网站预设');
  const preset=websitePresetFor(settings.presetId)!;
  const response=await fetch(await archives['../vendor/site-presets/'+preset.id+'/project.b64']());
  if(!response.ok)throw new Error('网站源码加载失败');
  const files=await readArchive(new Uint8Array(await response.arrayBuffer()));
  const read=(path:string)=>strFromU8(files[path]);
  const write=(path:string,value:string)=>{files[path]=strToU8(value);};
  const patch=(path:string,edit:(text:string)=>string)=>{
    files['generation-originals/'+path+'.source']=files[path];
    write(path,edit(read(path)));
  };
  const url=new URL(settings.url);
  if(!['http:','https:'].includes(url.protocol))throw new Error('请输入网站的 HTTP 或 HTTPS 地址');
  if(!settings.name.trim())throw new Error('请输入网站名称');
  const data={...settings,name:settings.name.trim(),url:url.href};
  write('website.config.json',JSON.stringify(data,null,2)+'\n');
  write('src/prescription.config.ts','export default '+JSON.stringify(data,null,2)+';\n');
  if(preset.id==='astrowind'){
    const variant=preset.variants.find(item=>item.id===data.variantId)!;
    let page=read(variant.source);
    page=page.replace(/^---\n/,"---\nimport prescription from '~/prescription.config';\n");
    // Preserve the upstream Hero slots and components; substitute escaped text nodes only.
    page=page.replace(/<Fragment slot="title">[\s\S]*?<\/Fragment>/,'<Fragment slot="title">{prescription.name}</Fragment>')
      .replace(/<Fragment slot="subtitle">[\s\S]*?<\/Fragment>/,'<Fragment slot="subtitle">{prescription.description}</Fragment>')
      .replace(/title: '[^']*'/,'title: prescription.name');
    patch('src/pages/index.astro',()=>page);
    patch('src/config.yaml',text=>text.replace(/^  name:.*$/m,'  name: '+JSON.stringify(data.name)).replace(/^  site:.*$/m,'  site: '+JSON.stringify(data.url)).replace(/^    default:.*$/m,'    default: '+JSON.stringify(data.name)).replace(/^    template:.*$/m,"    template: '%s'").replace(/^  description:.*$/m,'  description: '+JSON.stringify(data.description)).replace(/^  googleSiteVerificationId:.*$/m,"  googleSiteVerificationId: ''"));
  }else if(preset.id==='astro-paper'){
    patch('astro-paper.config.ts',text=>"import prescription from './src/prescription.config';\n"+text.replace(/url: "https:\/\/astro-paper.pages.dev\/"/,'url: prescription.url').replace('title: "AstroPaper"','title: prescription.name').replace(/description: "[^"]*"/,'description: prescription.description'));
    patch('src/pages/index.astro',text=>text.replace('        Mingalaba','        {config.site.title}').replace(/<p>\s*AstroPaper is[\s\S]*?<\/p>/,'<p>{config.site.description}</p>'));
  }else{
    patch('astro.config.mjs',text=>"import prescription from './src/prescription.config.ts';\n"+text.replace('defineConfig({','defineConfig({\n  site: prescription.url,').replace("title: 'My Docs'",'title: prescription.name'));
    patch('src/content/docs/index.mdx',text=>text.replace(/^title:.*$/m,'title: '+JSON.stringify(data.name)).replace(/^description:.*$/m,'description: '+JSON.stringify(data.description)).replace(/^  tagline:.*$/m,'  tagline: '+JSON.stringify(data.description)));
  }
  write('src/styles/frontend-focus-policy.css',focusCss);
  if(preset.id==='starlight'){
    patch('astro.config.mjs',text=>text.replace('starlight({',"starlight({\n      customCss: ['./src/styles/frontend-focus-policy.css'],"));
  }else{
    patch('src/layouts/Layout.astro',text=>text.replace(/^---\n/,"---\nimport '../styles/frontend-focus-policy.css';\n"));
  }
  const origin=JSON.parse(read('UPSTREAM.json'));
  origin.generation={...data,changes:['站点名称、简介、域名','首页标题与元数据',...(preset.id==='astrowind'?['采用 '+data.variantId+' 官方整页作为首页']:[])]};
  write('UPSTREAM.json',JSON.stringify(origin,null,2)+'\n');
  write('README.前端处方.md','# '+data.name+'\n\n## 运行\n\n需要 Node.js 22.23.4 或更新版本。\n\n```sh\npnpm install --frozen-lockfile\npnpm dev\n```\n\n构建：`pnpm build`。构建结果位于 `dist/`。\n\n## 修改\n\n名称、简介和域名保存在 `website.config.json`；运行配置位于 `src/prescription.config.ts`。修改运行配置后重新构建。页面、导航和内容保留在原项目目录。原示例文章、图片、功能文案和外部链接随模板保留，发布前替换为自己的内容。\n\n## 来源\n\n'+preset.project+'\n\n'+preset.repository+'/tree/'+preset.commit+'/'+preset.originalPath+'\n\n'+preset.license+'；原始许可证、逐文件来源和兼容调整见 LICENSE 文件与 UPSTREAM.json。字体授权随字体文件保留。\n');
  return files;
}
export async function createWebsiteProject(settings:WebsiteSettings){return createArchive(await websiteProjectFiles(settings));}
