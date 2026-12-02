import css from 'daisyui/daisyui.css?inline';
import layout from '../../styles/system-lab.css?inline';
import runtimeText from './system-runtime/daisy-runtime.js?raw';
import runtimeUrl from './system-runtime/daisy-runtime.js?url';
import {SystemFrame,systemFrameHeight} from './SystemFrame';
import type {SpecimenProps} from './types';
const styles=css+layout;
const runtime=import.meta.env.MODE==='portable'?runtimeText:runtimeUrl;
export default function DaisySpecimen(value:SpecimenProps){
 return <SystemFrame css={styles} runtime={runtime} value={value} label={'主题体系'+' · '+value.name} full={value.name==='System'} height={systemFrameHeight(value.name,!!value.parameters?.thumbnail,!!value.parameters?.comparison,!!value.parameters?.sample)}/>;
}
