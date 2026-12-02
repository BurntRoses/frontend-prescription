import {usePreviewValue} from '../preview/PreviewState';
import {useStoredJson} from '../../hooks/useStoredJson';
import {normalizeAssetFlow,type AssetFlowState} from './asset-flow';
const key='frontend-prescription:asset-flow:v1';
function initialFlow(){try{return normalizeAssetFlow(JSON.parse(localStorage.getItem(key)??'null'));}catch{return normalizeAssetFlow(null);}}
export function useAssetFlow(){
 const [flow,setFlow]=usePreviewValue<AssetFlowState>('component.assetFlow',initialFlow);
 useStoredJson('localStorage',key,flow);
 return [flow,setFlow] as const;
}
