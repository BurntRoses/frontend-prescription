import {useEffect,useRef,useState} from 'react';
import {RotateCcw,Copy,Check} from 'lucide-react';
import CodeEditor from './CodeEditor';
const initialCode='const palette = {\n  surface: "#f4f1eb",\n  accent: "#356b59",\n};\n\nexport function greeting(name) {\n  return `你好，${name}`;\n}\n';
export default function CodeSample(){
 const [content,setContent]=useState(initialCode),[saved,setSaved]=useState(false),[copied,setCopied]=useState(false),timer=useRef(0);
 useEffect(()=>()=>window.clearTimeout(timer.current),[]);
 return <><header className="collection-toolbar"><strong>配色代码</strong><div><button type="button" onClick={()=>{setContent(initialCode);setSaved(false);}} aria-label="恢复初始代码"><RotateCcw size={16}/></button><button type="button" onClick={async()=>{await navigator.clipboard.writeText(content);setCopied(true);window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>setCopied(false),1500);}} aria-label={copied?'已复制代码':'复制代码'}>{copied?<Check size={16}/>:<Copy size={16}/>}</button><button type="button" onClick={()=>{localStorage.setItem('prescription-code-sample',content);setSaved(true);}}>{saved?'已保存':'保存'}</button><button type="button" onClick={()=>{const text=localStorage.getItem('prescription-code-sample');if(text!==null){setContent(text);setSaved(false);}}}>载入</button></div></header><CodeEditor content={content} label="JavaScript 代码编辑器" onChange={value=>{setContent(value);setSaved(false);}}/></>;
}
