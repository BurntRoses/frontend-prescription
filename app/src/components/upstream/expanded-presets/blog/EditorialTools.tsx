import {useState} from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import RichTextEditor from '../../../atlas/collections/RichTextEditor';
import css from '../../../../styles/editorial-composition.css?inline';
export type ArticleContent={title:string;description:string;html:string};
export default function EditorialTools({value,onSave,onCancel}:{value:ArticleContent;onSave:(value:ArticleContent)=>void;onCancel:()=>void}){
 const [draft,setDraft]=useState(value),[invalid,setInvalid]=useState(false);
 return <section className="editorial-article-editor" aria-label="编辑文章"><style>{css}</style><TextField label="文章标题" value={draft.title} error={invalid&&!draft.title.trim()} helperText={invalid&&!draft.title.trim()?'请输入标题':undefined} onChange={event=>setDraft(current=>({...current,title:event.target.value}))}/><TextField label="文章摘要" value={draft.description} multiline minRows={2} onChange={event=>setDraft(current=>({...current,description:event.target.value}))}/><RichTextEditor content={draft.html} onChange={html=>setDraft(current=>({...current,html}))}/><Stack direction="row" spacing={2} sx={{justifyContent:'flex-end'}}><Button onClick={onCancel}>取消编辑</Button><Button variant="contained" onClick={()=>{if(!draft.title.trim()){setInvalid(true);return;}onSave({...draft,title:draft.title.trim()});}}>保存文章</Button></Stack></section>;
}
export function ArticleBody({html}:{html:string}){return <><style>{css}</style><RichTextEditor content={html} editable={false}/></>;}
