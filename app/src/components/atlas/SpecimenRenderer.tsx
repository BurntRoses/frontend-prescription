import { useReducedPreference } from './useReducedPreference';
import { Component, lazy, memo, Suspense, type ReactNode } from 'react';
import type { AtlasItem } from '../../data/atlas';
import type { SpecimenProps } from './types';
const Upstream=lazy(()=>import('./UpstreamSpecimen'));
import { specimenAdapter } from '../../data/specimen-adapters';
const Registry=lazy(()=>import('./RegistrySpecimen'));
const Fluid=lazy(()=>import('./FluidSpecimen'));
const Mantine=lazy(()=>import('./MantineSpecimen'));
const Ant=lazy(()=>import('./AntSpecimen'));
const Material=lazy(()=>import('./MaterialSpecimen'));
const Optical=lazy(()=>import('./OpticalSpecimen'));
const Glass=lazy(()=>import('../materials/GlassSpecimen'));
const Spatial=lazy(()=>import('../materials/SpatialSpecimen'));
const Collection=lazy(()=>import('./CollectionSpecimen'));
const Scroll=lazy(()=>import('./ScrollSpecimen'));
const Themes=lazy(()=>import('./ThemesSpecimen'));
const Daisy=lazy(()=>import('./DaisySpecimen'));
const Icons=lazy(()=>import('./IconSpecimen'));
export class SpecimenBoundary extends Component<{children:ReactNode;name:string},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?<div className="specimen-error"><strong>{this.props.name}</strong><span>此样本加载失败</span><button onClick={()=>this.setState({failed:false})}>重试</button></div>:this.props.children;}}
type RendererProps={item:AtlasItem}&Omit<SpecimenProps,'name'>;
function sameFields(a:Record<string,unknown>|undefined,b:Record<string,unknown>|undefined){
 if(a===b)return true;
 if(!a||!b)return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(key=>Object.hasOwn(b,key)&&Object.is(a[key],b[key]));
}
/** Settings chrome may update without changing any input to the running sample. */
export const SpecimenRenderer=memo(function SpecimenRenderer({item,...props}:RendererProps){
 const systemReduced=useReducedPreference();
 const p={...props,reduced:props.reduced||!!systemReduced,name:item.name};
 const adapter=specimenAdapter(item);
 let node;
 switch(adapter?.id){
  case 'themes':node=<Themes {...p}/>;break;
  case 'daisy':node=<Daisy {...p}/>;break;
  case 'upstream':node=<Upstream {...p}/>;break;
  case 'registry':node=<Registry {...p}/>;break;
  case 'glass':node=<Glass {...p}/>;break;
  case 'spatial':node=<Spatial {...p}/>;break;
  case 'collection':node=<Collection {...p}/>;break;
  case 'scroll':node=<Scroll {...p}/>;break;
  case 'optical':node=<Optical {...p}/>;break;
  case 'fluid':node=<Fluid {...p}/>;break;
  case 'mantine':node=<Mantine {...p}/>;break;
  case 'ant':node=<Ant {...p}/>;break;
  case 'material':node=<Material {...p}/>;break;
  case 'icons':node=<Icons source={item.source} parameters={p.parameters} reduced={p.reduced}/>;break;
  default:node=<span>请选择一个设计</span>;
 }
 return <SpecimenBoundary key={item.id} name={item.name}><Suspense fallback={<div className="atlas-loading" role="status"><span/>载入组件</div>}>{node}</Suspense></SpecimenBoundary>;
},(before,after)=>before.item===after.item&&before.reduced===after.reduced&&before.disabled===after.disabled&&before.invalid===after.invalid&&before.variant===after.variant&&sameFields(before.parameters,after.parameters)&&sameFields(before.design,after.design));
