import * as Popover from '@radix-ui/react-popover';
import { Check, DownloadSimple, SlidersHorizontal } from '@phosphor-icons/react';
import { useState } from 'react';
import { ActionButton } from '../StudioControls';
import { ChoiceGroup } from './ChoiceGroup';
import { PresetChoice, PresetExportButton } from './PresetChoice';
import { defaultWebsiteSettings, type WebsitePreset, type WebsiteSettings, type WebsiteSettingsPatch } from '../../data/website-presets';
import { downloadWebsite } from '../../data/downloads';
import '../../styles/website-presets.css';

const thumbnails=import.meta.glob('../../assets/sites/*.jpg',{query:'?url',import:'default',eager:true}) as Record<string,string>;
export function WebsitePresetThumbnail({presetId,variantId}:{presetId:string;variantId?:string}){
 return <div className="style-specimen preset-thumbnail upstream-thumbnail" aria-hidden="true"><img src={thumbnails['../../assets/sites/'+presetId+'-'+variantId+'.jpg']??thumbnails['../../assets/sites/'+presetId+'.jpg']} alt="" loading="lazy"/></div>;
}
export function WebsitePresetTile({preset,selected,onSelect}:{preset:WebsitePreset;selected?:WebsiteSettings;onSelect:(settings:WebsiteSettings)=>void}){
  const sameFamily=selected?.presetId===preset.id;
  const active=sameFamily&&preset.variants.some(variant=>variant.id===selected.variantId);
  const variant=preset.variants.find(variant=>active&&variant.id===selected.variantId)??preset.variants[0];
  const settings={...(sameFamily?selected:defaultWebsiteSettings(preset)),variantId:variant.id};
  return <article className="style-tile website-preset-tile">
    <PresetChoice name={preset.name} selected={active} onSelect={()=>onSelect(settings)} detail={`${preset.project} · ${variant.name}`}>
      <WebsitePresetThumbnail presetId={preset.id} variantId={variant.id}/>
    </PresetChoice>
    <PresetExportButton name={variant.name} onExport={()=>downloadWebsite(settings)}/>
    {preset.variants.length>1&&<ChoiceGroup className="website-preset-variants" label={preset.name+'版式'} value={active?variant.id:null} variant="visual" options={preset.variants.map(option=>({id:option.id,label:option.name,visual:<span title={option.name}><WebsitePresetThumbnail presetId={preset.id} variantId={option.id}/></span>}))} onChange={variantId=>onSelect({...settings,variantId})}/>}
  </article>;
}

export function WebsiteGenerationControls({settings,onChange}:{settings:WebsiteSettings;onChange:(patch:WebsiteSettingsPatch)=>void}){
  const [open,setOpen]=useState(false);
  return <div className="website-generation-actions"><Popover.Root open={open} onOpenChange={setOpen}><Popover.Trigger className="website-settings-trigger" aria-label="网站设置" title="网站设置"><SlidersHorizontal size={19}/></Popover.Trigger><Popover.Portal container={document.querySelector('.app-root')}><Popover.Content className="website-settings-panel" sideOffset={12} align="end" aria-label="网站设置"><h2>网站设置</h2><label>名称<input aria-label="网站名称" value={settings.name} onChange={event=>onChange({name:event.target.value})}/></label><label>简介<textarea aria-label="网站简介" rows={3} value={settings.description} onChange={event=>onChange({description:event.target.value})}/></label><label>域名<input aria-label="网站域名" type="url" value={settings.url} onChange={event=>onChange({url:event.target.value})}/></label><Popover.Close className="website-settings-done">完成<Check size={17}/></Popover.Close></Popover.Content></Popover.Portal></Popover.Root><ActionButton className="website-generate" onAction={()=>downloadWebsite(settings)} success="已生成"><DownloadSimple size={16}/>生成网站</ActionButton></div>;
}
