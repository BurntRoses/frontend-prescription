import '@fluid-ds/components/define/badge';
import '@fluid-ds/components/define/avatar';
import '@fluid-ds/components/define/card';
import '@fluid-ds/components/define/button';
import {createElement as el} from 'react';
import {FluidDisplayCard,FluidPeople,FluidStatus} from '../control-examples/FluidDisplay';
import {displayPeople} from '../control-examples/display-assets';
import type {SpecimenProps} from '../types';
export default function Display({name,disabled,variant,parameters}:SpecimenProps) {
 const comparison=parameters?.comparison===true;

 let node;
 switch(name){
 case 'Badge':node=comparison?el('fluid-badge',{variant:'info',size:'md'},'24 份记录'):<FluidStatus disabled={disabled}/>;break;
 case 'Avatar':node=comparison?el('div',{style:{display:'flex',gap:4}},...displayPeople.slice(0,3).map(person=>el('fluid-avatar',{key:person.name,image:person.image,initials:person.initials,label:person.name,size:'sm'}))):<FluidPeople disabled={disabled}/>;break;
 case 'Card':node=<FluidDisplayCard disabled={disabled} variant={variant}/>;break;
 default:node=null;
 }
 return node;
}
