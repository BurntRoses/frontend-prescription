import type {ComponentType} from 'react';
import type {LucideProps} from 'lucide-react';
import * as L from 'lucide-react';
import {ArrowDown as PDown,ArrowRight as PRight,ArrowUp as PUp,CheckCircle as PCheckCircle,Circle as PCircle,Prohibit,Question,Timer as PTimer,GearSix,CaretLeft,CaretRight,CaretDoubleLeft,CaretDoubleRight,Check as PCheck,PlusCircle as PPlusCircle,BookmarkSimple,X as PX,DotsThree,CaretUpDown,EyeSlash} from '@phosphor-icons/react';
import {usePreset} from '../../../presets/PresetPrimitives';

/** Preserve source icons in the base template; the collaboration preset selects Phosphor. */
function adapt(Original:ComponentType<LucideProps>,Selected:unknown){
 const Native=Selected as ComponentType<LucideProps>;
 return function TaskIcon(props:LucideProps){
  const {recipe}=usePreset();
  return recipe?.compositionId==='team-toolkit'?<Native {...props}/>:<Original {...props}/>;
 };
}
export const ArrowDown=adapt(L.ArrowDown,PDown),ArrowRight=adapt(L.ArrowRight,PRight),ArrowUp=adapt(L.ArrowUp,PUp);
export const CheckCircle=adapt(L.CheckCircle,PCheckCircle),Circle=adapt(L.Circle,PCircle),CircleOff=adapt(L.CircleOff,Prohibit),HelpCircle=adapt(L.HelpCircle,Question),Timer=adapt(L.Timer,PTimer);
export const Settings2=adapt(L.Settings2,GearSix),ChevronLeft=adapt(L.ChevronLeft,CaretLeft),ChevronRight=adapt(L.ChevronRight,CaretRight),ChevronsLeft=adapt(L.ChevronsLeft,CaretDoubleLeft),ChevronsRight=adapt(L.ChevronsRight,CaretDoubleRight);
export const Check=adapt(L.Check,PCheck),PlusCircle=adapt(L.PlusCircle,PPlusCircle),Bookmark=adapt(L.Bookmark,BookmarkSimple),X=adapt(L.X,PX),MoreHorizontal=adapt(L.MoreHorizontal,DotsThree),ChevronsUpDown=adapt(L.ChevronsUpDown,CaretUpDown),EyeOff=adapt(L.EyeOff,EyeSlash);
