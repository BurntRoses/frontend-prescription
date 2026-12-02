import {useMemo} from 'react';
import OpticalSpecimen from '../atlas/OpticalSpecimen';
import {lightFieldSettings} from '../../data/effect-runtime';
import type {SystemBackdropProps} from './SystemBackdropLayers';

export default function LightFieldLayer({amount,reduced,colors,variant,speed=30,scale=50,placement}:SystemBackdropProps){
 const settings=useMemo(()=>lightFieldSettings({enabled:true,variant,speed,scale},colors,'economy'),[variant,speed,scale,colors.background,colors.surface,colors.accent]);
 return <div className="ds-light-field" data-placement={placement} style={{opacity:amount/100}} aria-hidden="true">
  <OpticalSpecimen name={settings.name} variant={settings.preset} reduced={reduced} parameters={settings.parameters}/>
 </div>;
}
