/** Shared by the template and component source exporters. */
export function normalizeSourcePath(path:string) {
 const parts:string[]=[];
 for(const part of path.split('/')){
  if(part==='..')parts.pop();
  else if(part!=='.'&&part)parts.push(part);
 }
 return parts.join('/');
}

export function dependencyPackage(specifier:string) {
 const clean=specifier.split('?')[0];
 return clean.startsWith('@')?clean.split('/').slice(0,2).join('/'):clean.split('/')[0];
}

export function* sourceImports(source:string,path:string) {
 // Export graphs include JSON and CSS assets. Their values are data, even when
 // a value happens to end in “import” or contain the word “from”.
 if(!/\.(?:[cm]?js|jsx|ts|tsx)$/.test(path))return;
 for(const match of source.matchAll(/\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]/g)){
  yield match[1]??match[2]??match[3];
 }
}

export function resolveSourceModule(path:string,specifier:string,has:(candidate:string)=>boolean) {
 const relative=normalizeSourcePath(path.slice(0,path.lastIndexOf('/')+1)+specifier.split('?')[0]);
 return [relative,relative+'.tsx',relative+'.ts',relative+'.json',relative+'/index.ts',relative+'/index.tsx'].find(has);
}
