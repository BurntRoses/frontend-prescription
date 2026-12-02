import {readFile,writeFile,mkdir,readdir,cp,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {zipSync,strToU8} from 'fflate';
import {resolve,relative} from 'node:path';
import {execFileSync} from 'node:child_process';
import {collectWebsiteMedia,replaceWebsiteMedia,websiteMediaNotice} from './website-media.mjs';

const root=resolve(import.meta.dirname,'..');
const records=[
 {id:'astrowind',directory:'astrowind',repository:'https://github.com/arthelokyo/astrowind',commit:'59b7e373d87503686b81bcfb6c7d8f3923eaf698',originalPath:'.',license:'LICENSE.md',changes:['按原始 package-lock 固定直接依赖','SSR 内联 zod，修复嵌入组件的 ESM/CJS 互操作','声明 pnpm 原生构建依赖']},
 {id:'astro-paper',directory:'astro-paper',repository:'https://github.com/satnaing/astro-paper',commit:'3d19c2dcd14ee788aaf303f380a4cd0dcb9f248a',originalPath:'.',license:'LICENSE',changes:['Google Sans Code 改为本地字体提供器，保留 OFL','为 Satori 生成 400/700 静态字重，网页保留可变字重','字体路径识别支持 variable weight 范围']},
 {id:'starlight',directory:'starlight-starter',repository:'https://github.com/withastro/starlight',commit:'6c9ca431629bbd37d969876f5f4281b5f5a34d38',originalPath:'examples/basics',license:'LICENSE',changes:['提取官方 basics 独立项目','发布包版本固定为 0.42.8','保留仓库 MIT 许可','声明 pnpm 原生构建依赖']},
];
const skip=new Set(['node_modules','.git','.github','.agents','.vscode','.astro','dist','.DS_Store']);
async function walk(directory){const files=[];for(const entry of await readdir(directory,{withFileTypes:true})){if(skip.has(entry.name)||entry.name.endsWith('.log'))continue;const path=resolve(directory,entry.name);if(entry.isDirectory())files.push(...await walk(path));else if(entry.isFile())files.push(path);}return files;}
for(const record of records){
 const source=resolve(root,'work/site-presets',record.directory),destination=resolve(root,'src/vendor/site-presets',record.id);
 await mkdir(destination,{recursive:true});
 const files={},mapping=[];
 const tar=resolve(root,'work/site-presets',record.id+'.tgz');
 const originals=JSON.parse(execFileSync('python3',['-c',`import tarfile,base64,json,sys
result={}
with tarfile.open(sys.argv[1]) as archive:
 for member in archive.getmembers():
  path='/'.join(member.name.split('/')[1:])
  if member.isfile() and (sys.argv[2]=='.' or path.startswith(sys.argv[2]+'/') or path=='LICENSE'):
   result[path]=base64.b64encode(archive.extractfile(member).read()).decode()
print(json.dumps(result))`,tar,record.originalPath],{encoding:'utf8',maxBuffer:40*1024*1024}));
 const sourcePaths=await walk(source);
 const media=await collectWebsiteMedia(root,sourcePaths);
 for(const path of sourcePaths){
  const name=relative(source,path);let bytes=await readFile(path);
  if(/\.(?:astro|md|mdx|ts|js|yaml|yml|css)$/.test(name))bytes=Buffer.from(replaceWebsiteMedia(bytes.toString(),media,entry=>record.id==='astrowind'?'~/assets/images/vendor/'+entry.filename:'/vendor-images/'+entry.filename));
  files[name]=new Uint8Array(bytes);
  const originalPath=record.id==='starlight'&&name==='LICENSE'?'LICENSE':(record.originalPath==='.'?'':record.originalPath+'/')+name;
  const original=originals[originalPath]?Buffer.from(originals[originalPath],'base64'):null;
  const sha256=createHash('sha256').update(bytes).digest('hex');
  const originalSha256=original?createHash('sha256').update(original).digest('hex'):undefined;
  const modified=!!original&&sha256!==originalSha256;
  if(modified)files['upstream-originals/'+name+'.source']=new Uint8Array(original);
  mapping.push({path:name,originalPath:original?originalPath:undefined,sha256,originalSha256,modified,added:!original});
 }
 for(const image of media){const name=(record.id==='astrowind'?'src/assets/images/vendor/':'public/vendor-images/')+image.filename;files[name]=new Uint8Array(image.bytes);mapping.push({path:name,sha256:image.sha256,modified:false,added:true,license:image.license,source:image.originalUrls[0]})}
 const mediaManifest=media.map(({bytes,...entry})=>entry);
 files['MEDIA_LICENSES.md']=strToU8(websiteMediaNotice(media));
 files['MEDIA_SOURCES.json']=strToU8(JSON.stringify(mediaManifest,null,2)+'\n');
 const provenance={schema:'frontend-prescription/website-source-v1',...record,license:'MIT',licenseFile:record.license,files:mapping,media:mediaManifest,font:record.id==='astro-paper'?{name:'Google Sans Code',license:'OFL-1.1',repository:'https://github.com/google/fonts/tree/main/ofl/googlesanscode',licenseFile:'src/assets/fonts/OFL.txt'}:undefined};
 const manifest=JSON.parse(await readFile(resolve(source,'package.json'),'utf8'));
 const dependencies=[];
 for(const name of Object.keys(manifest.dependencies??{})){
  const directory=resolve(source,'node_modules',name),pkg=JSON.parse(await readFile(resolve(directory,'package.json'),'utf8'));
  let text='';
  for(const file of ['LICENSE','LICENSE.md','LICENSE.txt','LICENSE-MIT','license','license.md','LICENCE']){try{text=await readFile(resolve(directory,file),'utf8');break;}catch{}}
  dependencies.push({name,version:pkg.version,license:pkg.license,repository:pkg.repository,text});
 }
 const dependencyNotices=dependencies.map(pkg=>'## '+pkg.name+' '+pkg.version+'\n\n'+pkg.license+'\n\n'+(pkg.text||JSON.stringify(pkg.repository))).join('\n\n');
 files['DEPENDENCIES.json']=strToU8(JSON.stringify(dependencies.map(({text,...pkg})=>pkg),null,2)+'\n');
 files['THIRD_PARTY_NOTICES.md']=strToU8('# 运行依赖许可\n\n'+dependencyNotices+'\n');
 files['UPSTREAM.json']=strToU8(JSON.stringify(provenance,null,2)+'\n');
 const archive=zipSync(files,{level:9});
 await writeFile(resolve(destination,'project.b64'),Buffer.from(archive).toString('base64'));
 await writeFile(resolve(destination,'provenance.json'),JSON.stringify({...provenance,archiveSha256:createHash('sha256').update(archive).digest('hex')},null,2)+'\n');
 await writeFile(resolve(destination,'LICENSE'),files[record.license]);
 const preview=resolve(root,'public/site-previews',record.id);
 await rm(preview,{recursive:true,force:true});await mkdir(preview,{recursive:true});
 await cp(resolve(source,'dist'),preview,{recursive:true});
 await mkdir(resolve(preview,'vendor-images'),{recursive:true});
 for(const image of media)await writeFile(resolve(preview,'vendor-images',image.filename),image.bytes);
 for(const path of await walk(preview))if(/\.(?:html|css|js)$/.test(path))await writeFile(path,replaceWebsiteMedia(await readFile(path,'utf8'),media,entry=>'/site-previews/'+record.id+'/vendor-images/'+entry.filename));
 await writeFile(resolve(preview,'MEDIA_LICENSES.md'),websiteMediaNotice(media));
 await writeFile(resolve(preview,'MEDIA_SOURCES.json'),JSON.stringify(mediaManifest,null,2)+'\n');
 await writeFile(resolve(preview,'LICENSE'),files[record.license]);
 await writeFile(resolve(preview,'THIRD_PARTY_NOTICES.md'),files['THIRD_PARTY_NOTICES.md']);
 if(record.id==='astro-paper')await writeFile(resolve(preview,'FONT_OFL.txt'),files['src/assets/fonts/OFL.txt']);
 const previewFiles={};
 for(const path of await walk(preview)){
  const name=relative(preview,path),content=await readFile(path);
  // An embedded preview never needs the content-management service shell.
  if(name.startsWith('admin/'))continue;
  previewFiles[name]=new Uint8Array(content);
 }
 const previewArchive=zipSync(previewFiles,{level:9});
 await writeFile(resolve(destination,'preview.b64'),Buffer.from(previewArchive).toString('base64'));
 await writeFile(resolve(destination,'preview-manifest.json'),JSON.stringify({schema:'frontend-prescription/embedded-website-v1',id:record.id,commit:record.commit,pages:Object.keys(previewFiles).filter(name=>name.endsWith('.html')),files:Object.keys(previewFiles).length,archiveSha256:createHash('sha256').update(previewArchive).digest('hex')},null,2)+'\n');
 console.log(record.id+': '+mapping.length+' source files; '+Math.round(archive.byteLength/1024)+' KB source archive');
}
