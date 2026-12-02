import {lazy,Suspense,type CSSProperties} from 'react';
import '@fluid-ds/tokens/base.css';
import '@fluid-ds/tokens/light.css';
import '@fluid-ds/icons/register-defaults';
import {useFluidSample} from './fluid/model';
import type {SpecimenProps} from './types';
const Actions=lazy(()=>import('./fluid/Actions'));
const Fields=lazy(()=>import('./fluid/Fields'));
const Selection=lazy(()=>import('./fluid/Selection'));
const Navigation=lazy(()=>import('./fluid/Navigation'));
const Display=lazy(()=>import('./fluid/Display'));
const Feedback=lazy(()=>import('./fluid/Feedback'));
const Dates=lazy(()=>import('./fluid/Dates'));
const contentByName={
 'Button':Actions,
 'Copy Button':Actions,
 'Input':Fields,
 'Textarea':Fields,
 'Select':Fields,
 'Color Picker':Fields,
 'Checkbox':Selection,
 'Switch':Selection,
 'Slider':Selection,
 'Rating':Selection,
 'Tabs':Navigation,
 'Accordion':Navigation,
 'Badge':Display,
 'Avatar':Display,
 'Card':Display,
 'Progress':Feedback,
 'Progress Bar':Feedback,
 'Progress Ring':Feedback,
 'Spinner':Feedback,
 'Skeleton':Feedback,
 'Calendar':Dates,
 'Date Picker':Dates,
} as const;
/** Register each source component with its pool before the sample mounts. */
export default function FluidSpecimen(props:SpecimenProps){
 const {name,design}=props,model=useFluidSample(props.reduced);
 const Content=contentByName[name as keyof typeof contentByName];
 return <div className="native-specimen fluid-specimen" style={design?{'--fluid-accent-base':design.accent,'--fluid-accent-hover':design.accent,'--fluid-accent-active':design.accent,'--fluid-accent-text':design.foreground,'--fluid-radius-md':design.radius+'px','--fluid-font-family-sans':design.font} as CSSProperties:undefined}><Suspense fallback={null}>{Content&&<Content {...props} model={model}/>}</Suspense></div>;
}
