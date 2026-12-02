import {motion} from 'motion/react';
import {useWorkbenchMotion} from './useWorkbenchMotion';
import {studioMotion} from '../../data/studio-motion';

/** Shared intrinsic selection surface; never adds a second component boundary. */
export function SelectionPill({className='selection-surface',reduced=false}:{className?:string;reduced?:boolean}){
 const prefersReduced=useWorkbenchMotion();
 return <motion.span aria-hidden="true" className={className} layoutId="selection" transition={reduced||prefersReduced?{duration:0}:studioMotion.selection}/>;
}
