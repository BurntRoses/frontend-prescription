export type FocusClock={duration:number;remaining:number;deadline:number|null};
export const focusSeconds=(clock:FocusClock,now:number)=>clock.deadline===null?clock.remaining:Math.max(0,Math.ceil((clock.deadline-now)/1000));
export function pauseFocus(clock:FocusClock,now:number):FocusClock{return {...clock,remaining:focusSeconds(clock,now),deadline:null};}
export function startFocus(clock:FocusClock,now:number):FocusClock{const remaining=focusSeconds(clock,now)||clock.duration*60;return {...clock,remaining,deadline:now+remaining*1000};}
