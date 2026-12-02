import {useContext} from 'react';
import {MotionConfigContext,useReducedMotion} from 'motion/react';

/** Honour both the workspace setting and the operating system preference. */
export function useWorkbenchMotion(){
 const {reducedMotion}=useContext(MotionConfigContext);
 const system=useReducedMotion();
 return reducedMotion==='always'||reducedMotion!=='never'&&!!system;
}
