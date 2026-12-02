import {memo,useEffect,useInsertionEffect,useLayoutEffect,useMemo,useRef,type ComponentRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {ContactShadows,Environment,Lightformer,MeshTransmissionMaterial,OrbitControls} from '@react-three/drei';
import {BackSide,Color,DoubleSide,Group,PerspectiveCamera,SphereGeometry,type Mesh} from 'three';
import {spatialCamera,spatialFitDistance,type SpatialSettings,type SpatialVariant} from '../../../data/spatial-presets';
import {ceramicTexture,disposeTexture,refractionTexture,softboxTexture,studioTexture} from './textures';
export type StudioView={camera:[number,number,number];phase:number;lastInteraction:number;reset:number};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const names={glass:'折射玻璃',chrome:'镜面金属',ceramic:'釉面陶瓷'};

export function SpatialStudio({material,options,playing,reduced,occupancy=.8,transparentBackground=false,neutral=false,comparison=false,view,onContextLost}:{material:SpatialVariant;options:SpatialSettings;playing:boolean;reduced:boolean;occupancy?:number;transparentBackground?:boolean;neutral?:boolean;comparison?:boolean;view:StudioView;onContextLost:()=>void}){
 const controls=useRef<ComponentRef<typeof OrbitControls>>(null),dragging=useRef(false);
 const {gl,camera,invalidate,setFrameloop,size}=useThree(),canvas=gl.domElement;
 // Fit the limiting field of view; resize and size controls preserve the orbit angle.
 const fittedDistance=useRef(Math.hypot(...spatialCamera.position));
 useLayoutEffect(()=>{
  if(!size.width||!size.height||!(camera instanceof PerspectiveCamera))return;
  const distance=spatialFitDistance(size.width/size.height,camera.fov,occupancy);
  fittedDistance.current=distance;camera.position.setLength(distance);
  camera.far=Math.max(spatialCamera.far,distance+12);camera.updateProjectionMatrix();
  controls.current?.update();camera.position.toArray(view.camera);invalidate();
 },[size.width,size.height,camera,occupancy,invalidate,view]);
 // Activity retains the renderer; stop its loop while the scene effects are disconnected.
 useEffect(()=>{setFrameloop(playing?'always':'demand');invalidate();return()=>setFrameloop('never');},[playing,setFrameloop,invalidate]);
 const reset=()=>{
  camera.position.set(...spatialCamera.position).setLength(fittedDistance.current);controls.current?.target.set(0,0,0);controls.current?.update();camera.position.toArray(view.camera);view.phase=0;view.lastInteraction=performance.now();invalidate();
 };
 useLayoutEffect(()=>{camera.layers.enable(1);canvas.setAttribute('role','img');canvas.tabIndex=0;canvas.setAttribute('aria-label','可拖动旋转的'+(neutral?'哑光样块':names[material]));canvas.setAttribute('aria-description','拖动旋转，方向键调整，Home归位');},[canvas,camera,material,neutral]);
 const lost=useRef(onContextLost);lost.current=onContextLost;
 useEffect(()=>{const handler=(event:Event)=>{event.preventDefault();lost.current();};canvas.addEventListener('webglcontextlost',handler);return()=>canvas.removeEventListener('webglcontextlost',handler);},[canvas]);
 // Unmounting a canvas intentionally loses its context. Remove our listener before that cleanup.
 useEffect(()=>{if(options.reset!==view.reset){view.reset=options.reset;reset();}},[options.reset]);
 useEffect(()=>{
  const key=(event:KeyboardEvent)=>{
   const orbit=controls.current;if(!orbit||event.altKey||event.ctrlKey||event.metaKey)return;
   if(event.key==='Home'){event.preventDefault();reset();return;}
   if(!event.key.startsWith('Arrow'))return;event.preventDefault();view.lastInteraction=performance.now();
   if(event.key==='ArrowLeft'||event.key==='ArrowRight')orbit.setAzimuthalAngle(orbit.getAzimuthalAngle()+(event.key==='ArrowLeft'?.1:-.1));
   else orbit.setPolarAngle(clamp(orbit.getPolarAngle()+(event.key==='ArrowUp'?-.1:.1),.6,2.1));
   invalidate();
  };canvas.addEventListener('keydown',key);return()=>canvas.removeEventListener('keydown',key);
 },[canvas,invalidate]);
 const background=options.environment==='contrast'?'#15171b':options.environment==='warm'?'#eae4db':'#e9ecec';
 return <>
  {!transparentBackground&&<color attach="background" args={[background]}/>}<ambientLight intensity={.65}/>
  <directionalLight position={[-3,5,4]} intensity={2} color={options.environment==='warm'?'#ffefda':'#fff'}/>
  <LightStudio profile={options.environment}/>
  <Sculpture material={material} options={options} playing={playing} view={view} dragging={dragging} transparentBackground={transparentBackground} neutral={neutral}/>
  {(material==='glass'||comparison)&&!transparentBackground&&<RefractionBackdrop options={options}/>}
  <StudioShadow material={neutral?'ceramic':material}/>
  <OrbitControls ref={controls} makeDefault enablePan={false} enableZoom={false} enableDamping={!reduced} dampingFactor={.1} rotateSpeed={.5} minPolarAngle={.6} maxPolarAngle={2.1} minAzimuthAngle={-Math.PI*.85} maxAzimuthAngle={Math.PI*.85} target={[0,0,0]} onStart={()=>{dragging.current=true;view.lastInteraction=performance.now();}} onEnd={()=>{dragging.current=false;view.lastInteraction=performance.now();}} onChange={()=>camera.position.toArray(view.camera)}/>
 </>;
}
const LightStudio=memo(function LightStudio({profile}:{profile:SpatialSettings['environment']}){
 // Activity disconnects ordinary effects while keeping these memoized resources.
 // Release their CPU/GPU data only when replaced or actually removed.
 const texture=useMemo(softboxTexture,[]);useInsertionEffect(()=>()=>disposeTexture(texture),[texture]);
 const studio=useMemo(()=>studioTexture(profile),[profile]);useInsertionEffect(()=>()=>disposeTexture(studio),[studio]);
 const warm=profile==='warm',contrast=profile==='contrast';
 return <Environment resolution={256} frames={1}>
  <mesh scale={12}><sphereGeometry args={[1,48,24]}/><meshBasicMaterial map={studio} side={BackSide} toneMapped={false}/></mesh>
  <Lightformer map={texture} intensity={4} position={[-4,3,3]} scale={[7,9,1]}/>
  <Lightformer map={texture} color={warm?'#ffdab4':'#eff5ff'} intensity={contrast?5:3} position={[4,1,2]} scale={[1.8,7,1]}/>
  <Lightformer map={texture} intensity={3} position={[1,5,-2]} scale={[9,4,1]}/>
  <Lightformer map={texture} color={warm?'#e7b483':'#bec9da'} intensity={1.5} position={[-2,-4,3]} scale={[6,2,1]}/>
  <Lightformer form="rect" color={contrast?'#131820':'#3e4449'} intensity={1} position={[.5,0,5]} scale={[1,9,1]}/>
  <Lightformer map={texture} intensity={2} position={[-1,0,-4]} scale={[4,6,1]}/>
 </Environment>;
});
function Sculpture({material,options,playing,view,dragging,transparentBackground,neutral}:{material:SpatialVariant;options:SpatialSettings;playing:boolean;view:StudioView;dragging:{current:boolean};transparentBackground:boolean;neutral:boolean}){
 const root=useRef<Group>(null),weight=useRef(0),color=useMemo(()=>new Color(options.color),[options.color]);
 const transmissionBackdrop=useMemo(()=>new Color(options.environment==='contrast'?'#535d66':options.environment==='warm'?'#c2a98c':'#879ca9'),[options.environment]);
 const glaze=useMemo(()=>material==='ceramic'?ceramicTexture():null,[material]);useInsertionEffect(()=>()=>{if(glaze)disposeTexture(glaze);},[glaze]);
 const pebble=useMemo(()=>{
  if(options.shape!=='pebble')return undefined;
  const geometry=new SphereGeometry(1.15,80,64),vertices=geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i),factor=1+.065*Math.sin(y*2)+.035*Math.cos(z*2.6)+x*y*.02;vertices.setXYZ(i,x*factor,y*factor,z*factor);}
  geometry.computeVertexNormals();return geometry;
 },[options.shape]);
 useInsertionEffect(()=>()=>pebble?.dispose(),[pebble]);
 const pose=()=>{if(root.current){root.current.rotation.set(.18+Math.sin(view.phase*.36)*.065,-.35+view.phase*.18,-.14);root.current.position.y=Math.sin(view.phase*.55)*.035;}};
 useLayoutEffect(pose,[options.shape,options.reset]);
 useFrame((_state,delta)=>{if(playing){const active=!dragging.current&&performance.now()-view.lastInteraction>350;weight.current+=(Number(active)-weight.current)*(1-Math.exp(-delta*6));view.phase+=Math.min(delta,.05)*options.speed*weight.current;}pose();});
 return <group ref={root}>
  <mesh castShadow scale={options.shape==='pebble'?[1,1.15,.82]:1}>
   {options.shape==='ring'?<torusGeometry args={[.98,.36,64,192]}/>:options.shape==='pebble'?<primitive object={pebble!} attach="geometry"/>:<torusKnotGeometry args={[.84,.29,256,48,2,3]}/>}
   {neutral?<meshStandardMaterial color={color} roughness={.88} metalness={0}/>:material==='glass'?<MeshTransmissionMaterial samples={6} transmissionSampler={!transparentBackground} background={transparentBackground?transmissionBackdrop:undefined} resolution={transparentBackground?256:undefined} thickness={options.thickness} roughness={options.roughness} ior={options.ior} chromaticAberration={.012} anisotropicBlur={.015} distortion={0} temporalDistortion={0} color={color} attenuationColor={color} attenuationDistance={5} envMapIntensity={.9}/>:material==='chrome'?<meshPhysicalMaterial color={color} metalness={1} roughness={options.roughness} clearcoat={1} clearcoatRoughness={.08} envMapIntensity={1.2}/>:<meshPhysicalMaterial color={color} metalness={0} roughness={options.roughness} bumpMap={glaze} bumpScale={.008} clearcoat={.85} clearcoatRoughness={.18} envMapIntensity={.75}/>}
  </mesh>
 </group>;
}
function RefractionBackdrop({options}:{options:SpatialSettings}){
 const plane=useRef<Mesh>(null),texture=useMemo(()=>refractionTexture(options.backdrop,options.environment),[options.backdrop,options.environment]);
 useInsertionEffect(()=>()=>disposeTexture(texture),[texture]);
 useFrame(({camera})=>{if(!plane.current)return;plane.current.position.copy(camera.position).normalize().multiplyScalar(-2.4);plane.current.quaternion.copy(camera.quaternion);},-.5);
 return <mesh ref={plane} onUpdate={mesh=>mesh.layers.set(1)}><planeGeometry args={[9,9]}/><meshBasicMaterial map={texture} side={DoubleSide} toneMapped={false}/></mesh>;
}
function StudioShadow({material}:{material:SpatialVariant}){
 return <ContactShadows position={[0,-1.55,0]} opacity={material==='glass'?.18:.32} scale={9} blur={2.5} far={4} resolution={256} color="#16181c"/>;
}
