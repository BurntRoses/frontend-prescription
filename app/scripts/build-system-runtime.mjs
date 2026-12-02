import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {existsSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve,join} from 'node:path';
const licenseOverrides=JSON.parse(await readFile(new URL('./system-runtime-licenses.json',import.meta.url),'utf8'));

async function bundledNotices(modules){
 const packages=new Map(),missing=new Set();
 for(const [id,info]of Object.entries(modules)){
  if(!id.includes('/node_modules/')||!info.renderedLength)continue;
  let directory=dirname(id.split('?')[0]);
  while(directory!==dirname(directory)){
   let manifest;try{manifest=JSON.parse(await readFile(join(directory,'package.json'),'utf8'));}catch{}
   if(manifest?.name){
    if(!packages.has(manifest.name)){
     let text='';for(const name of ['LICENSE','LICENSE.md','LICENSE.txt','LICENSE-MIT','license','License.md','License.txt'])try{text=await readFile(join(directory,name),'utf8');break;}catch{}
     const override=licenseOverrides[manifest.name];
     if(!text&&override?.version===manifest.version)text=override.text;
     if(!text)missing.add(manifest.name);
     try{text=(await readFile(join(directory,'CopyrightNotice.txt'),'utf8'))+'\n\n'+text;}catch{}
     packages.set(manifest.name,{name:manifest.name,version:manifest.version,license:manifest.license,...(override?.version===manifest.version?{source:override.source}:{}),text});
    }break;
   }directory=dirname(directory);
  }
 }
 if(missing.size)throw new Error('Missing bundled licenses: '+[...missing].join(', '));
 return [...packages.values()].sort((a,b)=>a.name.localeCompare(b.name));
}


for(const name of ['themes','daisy']){
 const base=resolve('src/components/atlas/system-runtime'),entry=resolve(base,name+'-entry.tsx');
 if(!existsSync(entry))continue;
 const result=await build({configFile:false,define:{'process.env.NODE_ENV':JSON.stringify('production')},plugins:[react()],logLevel:'error',build:{write:false,minify:true,target:'es2022',lib:{entry,formats:['iife'],name:'SystemRuntime'},rolldownOptions:{output:{codeSplitting:false}}}});
 const output=(Array.isArray(result)?result:[result]).flatMap(item=>item.output);
 const script=output.find(item=>item.type==='chunk'&&item.isEntry);
 if(!script)throw new Error('Missing system runtime: '+name);
 const notices=await bundledNotices(script.modules);
 const attribution='/*! Bundled component licenses\n'+notices.map(n=>n.name+' '+n.version+'\n'+n.text).join('\n\n').replace(/\*\//g,'* /')+'\n*/\n';
 await writeFile(resolve(base,name+'-runtime.js'),attribution+script.code);
 await writeFile(resolve(base,name+'-notices.json'),JSON.stringify(notices,null,2));
 console.log('System runtime:',name,Buffer.byteLength(script.code),'B');
}
