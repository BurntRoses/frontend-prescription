import {useEffect,useRef} from 'react';
import {EditorView,lineNumbers,highlightActiveLine,keymap} from '@codemirror/view';
import {EditorState} from '@codemirror/state';
import {javascript} from '@codemirror/lang-javascript';
import {history,historyKeymap,defaultKeymap} from '@codemirror/commands';
/** One CodeMirror view survives controlled edits; external replacements preserve its lifecycle. */
export default function CodeEditor({content,onChange,label='代码编辑器'}:{content:string;onChange:(value:string)=>void;label?:string}){
 const host=useRef<HTMLDivElement>(null),view=useRef<EditorView|null>(null),change=useRef(onChange);change.current=onChange;
 useEffect(()=>{
  if(!host.current)return;
  const editor=new EditorView({parent:host.current,state:EditorState.create({doc:content,extensions:[lineNumbers(),highlightActiveLine(),javascript(),history(),keymap.of([...defaultKeymap,...historyKeymap]),EditorView.lineWrapping,EditorView.contentAttributes.of({'aria-label':label}),EditorView.theme({'&':{fontSize:'15px',background:'var(--v-panel,#f5f6f7)'},'.cm-scroller':{maxHeight:'460px',overflow:'auto'},'.cm-content':{minHeight:'220px',fontFamily:'ui-monospace,monospace',padding:'16px 0'},'.cm-gutters':{background:'transparent',border:'none'},'.cm-line':{padding:'0 16px'},'&.cm-focused':{outline:'none'}}),EditorView.updateListener.of(update=>{if(update.docChanged)change.current(update.state.doc.toString())})]})});
  view.current=editor;return()=>{view.current=null;editor.destroy();};
 },[]);
 useEffect(()=>{const editor=view.current;if(editor&&editor.state.doc.toString()!==content)editor.dispatch({changes:{from:0,to:editor.state.doc.length,insert:content}});},[content]);
 return <div ref={host}/>;
}
