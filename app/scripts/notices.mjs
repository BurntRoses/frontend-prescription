import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url)));
const notices=[];
for(const name of Object.keys(pkg.dependencies)){
 let root;try{root=dirname(require.resolve(name));}catch{root=join(fileURLToPath(new URL('..',import.meta.url)),'node_modules',name);}
 for(let i=0;i<5;i++){
  try {const p=JSON.parse(await readFile(join(root,'package.json')));if(p.name===name){let text='';for(const file of ['LICENSE','LICENSE.md','LICENSE-MIT','license','License.md']){try{text=await readFile(join(root,file),'utf8');break;}catch{}}
  if(name==='embla-carousel-react'&&p.version==='8.6.0')text=await readFile(new URL('../src/vendor/runtime/embla/LICENSE',import.meta.url),'utf8');
  if(name==='@remixicon/react'&&p.version==='4.9.0')text=await readFile(new URL('../src/vendor/icons/remix/License',import.meta.url),'utf8');
  notices.push({name,version:p.version,repository:((typeof p.repository==='object'?p.repository.url:p.repository)??'https://www.npmjs.com/package/'+name).replace(/^git\+/, '').replace(/^(?!https?:|git:)([^/]+\/[^/]+)$/, 'https://github.com/$1'),license:p.license??'见源仓库',text:text||'License source: '+(typeof p.repository==='object'?p.repository.url:p.repository??'https://www.npmjs.com/package/'+name)});break;}}catch{}
  root=dirname(root);
 }
}
notices.push({name:'sohumsuthar/liquid-glass; archived rdev + shuding',version:'fb0e2dd45c1c76f2385dabffbb448c1099cd19cc',repository:'https://github.com/sohumsuthar/liquid-glass',license:'MIT',text:await readFile(new URL('../THIRD_PARTY_OPTICS.md',import.meta.url),'utf8')});
notices.push({name:'Apple Landmarks',version:'7cb327e44540',repository:'https://developer.apple.com/documentation/swiftui/landmarks-building-an-app-with-liquid-glass',license:'Apple Sample Code License (2026)',text:await readFile(new URL('../src/vendor/optics/apple-landmarks/LICENSE.txt',import.meta.url),'utf8')});
notices.push({name:'Landmarks replacement photography',version:'2026-11-13',repository:'https://unsplash.com/license',license:'Unsplash License / CC0-1.0',text:await readFile(new URL('../src/vendor/optics/apple-landmarks/media.json',import.meta.url),'utf8')});
await writeFile(new URL('../src/data/notices.json',import.meta.url),JSON.stringify(notices,null,2));
await writeFile(new URL('../src/data/package-metadata.json',import.meta.url),JSON.stringify(notices.map(({text,...metadata})=>metadata),null,2));
console.log('Packaged license notices:',notices.length);
