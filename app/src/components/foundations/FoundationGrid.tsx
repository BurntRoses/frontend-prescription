import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import type {RecipeV2} from '../../data/catalog';
import {gridVariables,resolveGrid} from '../../data/grid-system';

export function useFoundationGrid(recipe:RecipeV2){
  const ref=useRef<HTMLDivElement>(null),[width,setWidth]=useState(1200);
  useLayoutEffect(()=>{
    const element=ref.current;if(!element)return;
    const measure=()=>{if(element.clientWidth>0)setWidth(element.clientWidth);};
    measure();const observer=new ResizeObserver(measure);observer.observe(element);
    return()=>observer.disconnect();
  },[]);
  return {ref,grid:resolveGrid(recipe.foundations,width),style:gridVariables(recipe.foundations,width) as CSSProperties};
}
export function FoundationGridGuides({columns,visible}:{columns:number;visible:boolean}){
  return <div className="f-grid-guides" data-visible={visible} aria-hidden="true">{Array.from({length:columns},(_,i)=><span key={i}/>)}</div>;
}
