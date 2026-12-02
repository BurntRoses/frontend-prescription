import {lazy,Suspense,type ElementType} from 'react';
import {iconCatalog,iconUsage,type IconParameters,type IconSource} from './model';

type Props={source:IconSource;id:string;parameters?:IconParameters;active?:boolean;size?:number};
type NativeMap=Record<string,readonly [ElementType,ElementType]>;
function renderer(icons:NativeMap) {
  return function NativeGlyph({source,id,parameters,active=false,size}:Props) {
    const entry=iconCatalog.find(entry=>entry.id===id);
    if(!entry)return null;
    const usage=iconUsage(source,entry,parameters,active),pair=icons[id];
    if(!pair)return null;
    const Icon=pair[entry.names[source][1]===usage.name?1:0];
    return <Icon {...usage.props} {...(size?{size}:{} )} aria-hidden={true} focusable="false"/>;
  };
}
const engines={
  phosphor:lazy(()=>import('./engines/phosphor').then(module=>({default:renderer(module.default)}))),
  lucide:lazy(()=>import('./engines/lucide').then(module=>({default:renderer(module.default)}))),
  tabler:lazy(()=>import('./engines/tabler').then(module=>({default:renderer(module.default)}))),
  remix:lazy(()=>import('./engines/remix').then(module=>({default:renderer(module.default)}))),
};
export function IconGlyph(props:Props) {
  const Glyph=engines[props.source];
  return <Suspense fallback={<span className="icon-glyph-loading"/>}><Glyph {...props}/></Suspense>;
}
