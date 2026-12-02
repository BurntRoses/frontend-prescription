import {usePreviewValue} from '../../preview/PreviewState';
import {useStoredJson} from '../../../hooks/useStoredJson';
import {normalizeButtonFlow,type ButtonFlowState} from './flow';
const storageKey='frontend-prescription:button-flow:v1';
function initialFlow(){try{return normalizeButtonFlow(JSON.parse(localStorage.getItem(storageKey)??'null'));}catch{return normalizeButtonFlow(null);}}
/** Editor progress stays out of the recipe and detached demonstration windows. */
export function useButtonFlow(){
 const [flow,setFlow]=usePreviewValue<ButtonFlowState>('component.buttonFlow',initialFlow);
 useStoredJson('localStorage',storageKey,flow);
 return [flow,setFlow] as const;
}
