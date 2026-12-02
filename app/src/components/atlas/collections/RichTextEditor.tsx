import {useEffect,useState} from 'react';
import {useEditor,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {Bold,Italic,List,ListOrdered,RotateCcw,RotateCw} from 'lucide-react';
export type RichTextEditorProps={content:string;onChange?:(html:string)=>void;editable?:boolean;label?:string};
/** Shared Tiptap implementation for the resource sample and publication template. */
export default function RichTextEditor({content,onChange,editable=true,label='文章正文'}:RichTextEditorProps){
 const [,redraw]=useState(0);
 const editor=useEditor({extensions:[StarterKit],content,editable,editorProps:{attributes:{'aria-label':label,class:'collection-prose'}},onUpdate:({editor})=>{onChange?.(editor.getHTML());redraw(n=>n+1);},onSelectionUpdate:()=>redraw(n=>n+1)});
 useEffect(()=>{if(editor&&editor.getHTML()!==content)editor.commands.setContent(content,{emitUpdate:false});},[editor,content]);
 useEffect(()=>{editor?.setEditable(editable);},[editor,editable]);
 if(!editor)return null;
 const actions=[{label:'加粗',icon:Bold,active:editor.isActive('bold'),action:()=>editor.chain().focus().toggleBold().run()},{label:'斜体',icon:Italic,active:editor.isActive('italic'),action:()=>editor.chain().focus().toggleItalic().run()},{label:'项目列表',icon:List,active:editor.isActive('bulletList'),action:()=>editor.chain().focus().toggleBulletList().run()},{label:'编号列表',icon:ListOrdered,active:editor.isActive('orderedList'),action:()=>editor.chain().focus().toggleOrderedList().run()},{label:'撤销',icon:RotateCcw,disabled:!editor.can().undo(),action:()=>editor.chain().focus().undo().run()},{label:'重做',icon:RotateCw,disabled:!editor.can().redo(),action:()=>editor.chain().focus().redo().run()}];
 return <div className="shared-rich-editor" data-editable={editable}>{editable&&<div className="collection-toolbar" role="toolbar" aria-label="正文格式">{actions.map(({label,icon:Icon,active,disabled,action})=><button type="button" key={label} aria-label={label} title={label} aria-pressed={active} disabled={disabled} onClick={action}><Icon size={18}/></button>)}</div>}<EditorContent editor={editor}/></div>;
}
