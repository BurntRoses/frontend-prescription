import {lazy,Suspense,useState} from 'react';
import {loadRecipe} from '../../data/recipe';
import {ArtDirectionCanvas} from '../art/ArtDirectionCanvas';
import {PresetExperience} from '../presets/PresetExperience';
import presetStyles from '../../styles/preset-css';

const GlassSpecimen=lazy(()=>import('../materials/GlassSpecimen'));
/** Portable page exports render directly, without mounting the editor workspace. */
export default function TemplateApp(){
 const [recipe]=useState(loadRecipe);
 const glass=recipe.systemPresetId&&recipe.components?.find(component=>component.id==='rdev-glass/refraction-engine');
 return glass?<Suspense fallback={null}><style>{'.liquid-glass-system{height:100dvh!important}'}</style><GlassSpecimen variant={glass.variant} reduced={recipe.motion.reducedMotion} parameters={{...glass.parameters,targetDevice:recipe.foundations.targetDevice??'desktop',orientation:recipe.foundations.orientation??'landscape',inputMode:recipe.foundations.inputMode??'pointer'}}/></Suspense>:recipe.artDirection?<ArtDirectionCanvas recipe={recipe}/>:<><style>{presetStyles}</style><PresetExperience recipe={recipe}/></>;
}
