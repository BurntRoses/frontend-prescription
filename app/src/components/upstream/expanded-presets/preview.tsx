import {createRoot} from 'react-dom/client';
import {PresetContext} from '../../presets/PresetPrimitives';
import {initialRecipe} from '../../../data/catalog';
import BlogPreset from './BlogPreset';
import MarketingPreset from './MarketingPreset';
const selected=new URLSearchParams(location.search).get('preset');
createRoot(document.getElementById('root')!).render(<PresetContext.Provider value={{recipe:initialRecipe,portal:document.body}}>{selected==='marketing'?<MarketingPreset/>:<BlogPreset/>}</PresetContext.Provider>);
