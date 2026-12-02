import SpatialSpecimen from '../materials/SpatialSpecimen';
import type {SystemBackdropProps} from './SystemBackdropLayers';

export default function SpatialLayer({amount,reduced,colors,variant='glass',speed=30,shape='ring',roughness,ior,environment,placement,neutral}:SystemBackdropProps){
 return <div className="ds-spatial"><SpatialSpecimen variant={variant} reduced={reduced} neutral={neutral} comparison={neutral!==undefined} transparentBackground={placement==='object'} occupancy={.45+amount*.0035} parameters={{running:true,speed:speed/100,shape,roughness,ior,environment,color:variant==='chrome'?colors.surface:variant==='glass'?'#edf6ff':colors.accent}}/></div>;
}
