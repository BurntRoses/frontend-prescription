import {useEffect,useMemo,useState} from 'react';
import * as RadioGroup from '@radix-ui/react-radio-group';
import {Check} from '@phosphor-icons/react/Check';
import type {RecipeV2} from '../../data/catalog';
import {useRadioGroupNavigation} from '../studio/ChoiceGroup';
import {SegmentedControl} from '../studio/SegmentedControl';
import {availableTypographyFonts,getTypographyFont,loadTypographyAvailability,typographyFamilies,type TypographyAvailability} from '../../data/typography';
import '../../styles/typography.css';

export function FontLibrary({recipe,update}:{recipe:RecipeV2;update:(path:string,value:string|number|boolean)=>void}){
 const [availability,setAvailability]=useState<TypographyAvailability[]|null>(null);
 const [family,setFamily]=useState('all');
 const selected=getTypographyFont(recipe.foundations.fontFamily);
 useEffect(()=>{let active=true;void loadTypographyAvailability().then(result=>{if(active)setAvailability(result);});return()=>{active=false;};},[]);
 const fonts=useMemo(()=>availability?availableTypographyFonts(availability,selected.id):[],[availability,selected.id]);
 const navigation=useRadioGroupNavigation({value:selected.id,onChange:value=>update('foundations.fontFamily',value)});
 const families=typographyFamilies.filter(group=>group.id==='all'||fonts.some(font=>font.family===group.id));
 return <div className="typography-library">
  <SegmentedControl label="字体分类" className="typography-family-filter" value={family} onChange={setFamily} options={families}/>
  <RadioGroup.Root className="typography-font-list" aria-label="选择字体" aria-busy={!availability} value={selected.id} {...navigation}>
   {!availability&&<div className="typography-loading" role="status">正在读取本机字体</div>}
   {fonts.filter(font=>family==='all'||font.family===family).map(font=>{
    const state=availability?.find(item=>item.id===font.id);
    return <RadioGroup.Item key={font.id} value={font.id} className="typography-font-option" aria-label={font.label} title={state?.fallback?'回退字体：'+state.resolvedFamily+' · '+font.css:font.css} style={{fontFamily:font.css}}>
     <span className="typography-font-name sample-name">{font.label}</span>
     <span className="typography-row-specimen" aria-hidden="true">文字 Aa 0123</span>
     <span className="typography-choice-state" aria-hidden="true"><RadioGroup.Indicator><Check size={16} weight="bold"/></RadioGroup.Indicator></span>
    </RadioGroup.Item>;
   })}
  </RadioGroup.Root>
 </div>;
}
