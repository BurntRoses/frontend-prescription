import {PaperTexture,paperTexturePresets} from '@paper-design/shaders-react';
import {usePreset} from '../../../presets/PresetPrimitives';
export default function PaperSurface(){
 const {recipe}=usePreset(),selection=recipe.components?.find(component=>component.id==='paper-shaders/paper-texture');
 if(!selection)return null;
 const preset=paperTexturePresets.find(preset=>preset.name.toLowerCase()===selection.variant.toLowerCase())??paperTexturePresets[0];
 const uniforms={...preset.params,...Object.fromEntries(Object.entries(selection.parameters??{}).filter(([key])=>key in preset.params))};
 return <div className="editorial-paper-surface" aria-hidden="true" style={{position:'absolute',inset:0,pointerEvents:'none',opacity:.18,mixBlendMode:'multiply',zIndex:-1}}><PaperTexture {...uniforms} speed={0} minPixelRatio={1} maxPixelCount={1000000} style={{width:'100%',height:'100%'}}/></div>;
}
