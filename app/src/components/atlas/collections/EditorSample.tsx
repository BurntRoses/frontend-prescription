import {useState} from 'react';
import RichTextEditor from './RichTextEditor';
const original='<h2>设计记录</h2><p>选中文字，调整强调与段落结构。</p><ul><li>检查内容层级</li><li>验证组件状态</li></ul>';
export default function EditorSample(){
 const [content,setContent]=useState(original),[saved,setSaved]=useState(false),[error,setError]=useState(false);
 return <><header className="collection-toolbar"><span>设计记录</span><div><button type="button" onClick={()=>{const value=localStorage.getItem('prescription-text-sample');if(value)setContent(value);}}>载入</button><button type="button" onClick={()=>{try{localStorage.setItem('prescription-text-sample',content);setSaved(true);setError(false);}catch{setError(true);}}}>{error?'重试保存':saved?'已保存':'保存'}</button></div></header><RichTextEditor content={content} label="富文本编辑器" onChange={value=>{setContent(value);setSaved(false);}}/></>;
}
