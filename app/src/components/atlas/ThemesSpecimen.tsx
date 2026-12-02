import css from '@radix-ui/themes/styles.css?inline';
import layout from '../../styles/system-lab.css?inline';
import runtimeText from './system-runtime/themes-runtime.js?raw';
import runtimeUrl from './system-runtime/themes-runtime.js?url';
import {SystemFrame,systemFrameHeight} from './SystemFrame';
import type {SpecimenProps} from './types';
const styles=css+layout;
const runtime=import.meta.env.MODE==='portable'?runtimeText:runtimeUrl;
export default function ThemesSpecimen(value:SpecimenProps){
 return <SystemFrame css={styles} runtime={runtime} value={value} label={'圆润体系'+' · '+value.name} full={value.name==='System'} height={systemFrameHeight(value.name,!!value.parameters?.thumbnail,!!value.parameters?.comparison,!!value.parameters?.sample)}/>;
}
