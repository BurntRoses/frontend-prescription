import {lazy,Suspense} from 'react';
import type {SpecimenProps} from './types';
import css from '../../styles/collection-lab.css?inline';
const CodeSample=lazy(()=>import('./collections/CodeSample'));
const EditorSample=lazy(()=>import('./collections/EditorSample'));
const NodeSample=lazy(()=>import('./collections/NodeSample'));
const ChartSample=lazy(()=>import('./collections/ChartSample'));
export default function CollectionSpecimen(props:SpecimenProps){
 if(!['EditorView','Editor Content','ReactFlow'].includes(props.name))return <Suspense fallback={null}><ChartSample {...props}/></Suspense>;
 return <div className="collection-sample"><style>{css}</style><Suspense fallback={null}>{props.name==='EditorView'?<CodeSample/>:props.name==='Editor Content'?<EditorSample/>:<NodeSample/>}</Suspense></div>;
}
