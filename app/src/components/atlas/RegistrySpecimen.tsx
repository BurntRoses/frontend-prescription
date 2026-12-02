import {lazy,Suspense,useState,type CSSProperties,type ContextType} from 'react';
import {PresetContext} from '../presets/PresetPrimitives';
import {useRegistrySample} from './registry/model';
import type {SpecimenProps} from './types';
const Actions=lazy(()=>import('./registry/Actions'));
const Fields=lazy(()=>import('./registry/Fields'));
const Selection=lazy(()=>import('./registry/Selection'));
const Navigation=lazy(()=>import('./registry/Navigation'));
const Feedback=lazy(()=>import('./registry/Feedback'));
const contentByName={
 'Button':Actions,
 'Input':Fields,
 'Textarea':Fields,
 'Select':Fields,
 'Checkbox':Selection,
 'Switch':Selection,
 'Radio Group':Selection,
 'Slider':Selection,
 'Tabs':Navigation,
 'Accordion':Navigation,
 'Progress':Feedback,
} as const;
/** Original sources and local state stay isolated; only the selected pool loads. */
export default function RegistrySpecimen(props:SpecimenProps){
 const {name,design,reduced}=props;
 const [portal,setPortal]=useState<HTMLDivElement|null>(null),model=useRegistrySample(reduced);
 const Content=contentByName[name as keyof typeof contentByName];
 const style=design?{'--primary':design.accent,'--primary-foreground':design.foreground,'--radius':design.radius+'px',fontFamily:design.font} as CSSProperties:undefined;
 return <div ref={setPortal} className="native-specimen upstream-shadcn upstream-component" style={style} data-reduced={reduced}><PresetContext.Provider value={{portal} as ContextType<typeof PresetContext>}><Suspense fallback={null}>{Content&&<Content {...props} variant={props.variant??'filled'} model={model}/>}</Suspense></PresetContext.Provider></div>;
}
