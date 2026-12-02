import type {RecipeV2} from '../../data/catalog';
import {appearanceDensities,appearancePalettes,appearanceRatios} from '../../data/appearance';
import {ChoiceGroup} from '../studio/ChoiceGroup';
import '../../styles/appearance.css';
type Update=(path:string,value:string|number|boolean)=>void;
type Palette=typeof appearancePalettes[number];
export function AppearancePanel({recipe,update,section}:{recipe:RecipeV2;update:Update;section:string}){
 return <div className="appearance-panel" data-section={section}>
  {section==='palette'&&<ChoiceGroup label="选择配色" className="appearance-palette-choices" variant="visual" value={recipe.visual.palette} options={appearancePalettes.map(item=>({id:item.id,label:item.label,visual:<PaletteVisual palette={item}/>}))} onChange={value=>update('visual.palette',value)}/>}
  {section==='layout'&&<><div className="appearance-field"><h3>画板比例</h3><ChoiceGroup label="画板比例" className="appearance-ratio-choices" variant="visual" value={recipe.visual.aspectRatio} options={appearanceRatios.map(item=>({id:item.id,label:item.label,visual:<span className="appearance-ratio-swatch" aria-hidden="true"><i style={{aspectRatio:item.id.replace(':','/'),width:`min(100%, 126px, ${52*Number(item.id.split(':')[0])/Number(item.id.split(':')[1])}px)`}}><b>资料</b><b>目录</b><b>06</b></i></span>}))} onChange={value=>update('visual.aspectRatio',value)}/></div><div className="appearance-field"><h3>信息疏密</h3><ChoiceGroup label="信息疏密" className="appearance-density-choices" variant="visual" value={recipe.visual.density} options={appearanceDensities.map(item=>({id:item.id,label:item.label,visual:<span className="density-scene" aria-hidden="true" style={{gap:item.gap*.45,padding:item.inset*.3}}>{['组件目录','动态研究','字体选集'].map((text,index)=><span key={text}><b>{text}</b><i>{['12','08','06'][index]}</i></span>)}</span>}))} onChange={value=>update('visual.density',value)}/></div></>}
 </div>;
}
function PaletteVisual({palette}:{palette:Palette}){return <span className="palette-strip" aria-hidden="true"><span className="palette-colors">{[palette.colors[1],palette.colors[0],palette.colors[2]].map((color,index)=><i key={index} style={{background:color}}/>)}</span></span>;}
