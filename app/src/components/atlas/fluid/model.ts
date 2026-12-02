import {useState} from 'react';
import {useProgressJob} from '../control-examples/model';
export const choices=['设计系统','动态语言','字体排版'];
export function useFluidSample(reduced=false){
 const [done,setDone]=useState(false),job=useProgressJob(reduced);
 return {done,setDone,job};
}
export type FluidSample=ReturnType<typeof useFluidSample>;
