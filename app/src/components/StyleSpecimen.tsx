import type { StyleEntry } from '../data/registry';
import tasksPreview from '../assets/shadcn-tasks.jpg';
import dashboardPreview from '../assets/shadcn-dashboard.jpg';
const previews=import.meta.glob('../assets/presets/*.jpg',{query:'?url',import:'default',eager:true}) as Record<string,string>;
export function StyleSpecimen({entry}:{entry:StyleEntry;large?:boolean}) {
 const src=entry.id==='upstream-tasks'?tasksPreview:entry.id==='upstream-dashboard'?dashboardPreview:previews['../assets/presets/'+entry.id+'.jpg'];
 return <div className="style-specimen preset-thumbnail upstream-thumbnail" aria-hidden="true">{src&&<img src={src} alt="" loading="lazy"/>}</div>;
}
