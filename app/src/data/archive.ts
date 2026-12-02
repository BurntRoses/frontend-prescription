import {zip,unzip,strToU8} from 'fflate';

/** Native decoding avoids allocating an intermediate JavaScript array for large site bundles. */
export function decodeBase64(source:string):Uint8Array {
 const encoded=source.trim();
 const native=(Uint8Array as typeof Uint8Array&{fromBase64?:(value:string)=>Uint8Array}).fromBase64;
 if(native)return native(encoded);
 const binary=atob(encoded),bytes=new Uint8Array(binary.length);
 for(let index=0;index<binary.length;index++)bytes[index]=binary.charCodeAt(index);
 return bytes;
}

/** Large entries are inflated in fflate workers, using the same archive bytes as the portable build. */
export function readArchive(bytes:Uint8Array):Promise<Record<string,Uint8Array>> {
 return new Promise((resolve,reject)=>{unzip(bytes,(error,files)=>error?reject(error):resolve(files));});
}

/** fflate compresses large entries in workers while the workbench remains interactive. */
export function createArchive(files:Record<string,string|Uint8Array>):Promise<Uint8Array>{
 const encoded=Object.fromEntries(Object.entries(files).map(([path,source])=>[path,typeof source==='string'?strToU8(source):source]));
 return new Promise((resolve,reject)=>{zip(encoded,{level:6},(error,data)=>error?reject(error):resolve(data));});
}
