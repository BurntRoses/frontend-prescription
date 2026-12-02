export type SpatialVariant='glass'|'chrome'|'ceramic';
export type SpatialParameters={
 shape?:'knot'|'ring'|'pebble';roughness?:number;thickness?:number;ior?:number;speed?:number;running?:boolean;color?:string;
 environment?:'studio'|'warm'|'contrast';backdrop?:'field'|'grid'|'type';reset?:number;
};
export type SpatialSettings=Required<SpatialParameters>;
export const spatialLimits={roughness:[0,1,.01],thickness:[.1,3,.05],ior:[1,2.4,.01],speed:[0,2,.05]} as const;
export const spatialPresets=[
 {id:'glass',label:'折射玻璃',shape:'ring',roughness:.025,thickness:1.3,ior:1.45,color:'#edf6ff',environment:'studio',backdrop:'field',speed:.45},
 {id:'chrome',label:'镜面金属',shape:'knot',roughness:.17,thickness:1,ior:1.5,color:'#e8eaed',environment:'contrast',backdrop:'field',speed:.35},
 {id:'ceramic',label:'釉面陶瓷',shape:'pebble',roughness:.28,thickness:1,ior:1.5,color:'#ded5c9',environment:'warm',backdrop:'field',speed:.3},
] as const;
export const spatialShapes=[{id:'ring',label:'圆环'},{id:'knot',label:'环结'},{id:'pebble',label:'卵石'}] as const;
export const spatialEnvironments=[{id:'studio',label:'柔光'},{id:'contrast',label:'明暗'},{id:'warm',label:'暖光'}] as const;
export const spatialBackdrops=[{id:'field',label:'色面'},{id:'grid',label:'细线'},{id:'type',label:'字形'}] as const;
export const spatialColorways:Record<SpatialVariant,{id:string;label:string}[]>={
 glass:[{id:'#edf6ff',label:'清透'},{id:'#a9cfdb',label:'海蓝'},{id:'#d9b786',label:'茶色'}],
 chrome:[{id:'#e8eaed',label:'银色'},{id:'#cab084',label:'香槟'},{id:'#626b78',label:'深铬'}],
 ceramic:[{id:'#ded5c9',label:'米白'},{id:'#a4b6a3',label:'青釉'},{id:'#bb806a',label:'陶土'}],
};
export const spatialCamera={position:[0,.25,7.5] as [number,number,number],fov:34,near:.1,far:40};
/** Enclose every rotating shape, vertical bob and the contact point. */
export const spatialFrameRadius=1.75;
export function spatialFitDistance(aspect:number,fov=spatialCamera.fov,occupancy=.8){
 const halfVertical=fov*Math.PI/360;
 const halfHorizontal=Math.atan(Math.tan(halfVertical)*aspect);
 return spatialFrameRadius/(Math.sin(Math.min(halfVertical,halfHorizontal))*Math.max(.2,Math.min(.9,occupancy)));
}
export function resolveSpatialParameters(variant:string,parameters:SpatialParameters={}):SpatialSettings{
 const preset=spatialPresets.find(p=>p.id===variant)??spatialPresets[0];
 const numeric=(key:keyof typeof spatialLimits)=>{const value=parameters[key]??preset[key],limit=spatialLimits[key];return Number.isFinite(value)?Math.max(limit[0],Math.min(limit[1],value)):preset[key];};
 return {shape:spatialShapes.some(s=>s.id===parameters.shape)?parameters.shape!:preset.shape,environment:spatialEnvironments.some(s=>s.id===parameters.environment)?parameters.environment!:preset.environment,backdrop:spatialBackdrops.some(s=>s.id===parameters.backdrop)?parameters.backdrop!:preset.backdrop,
 roughness:numeric('roughness'),thickness:numeric('thickness'),ior:numeric('ior'),speed:numeric('speed'),running:parameters.running!==false,
 color:typeof parameters.color==='string'&&/^#[\da-f]{6}$/i.test(parameters.color)?parameters.color:preset.color,reset:Number.isFinite(parameters.reset)?parameters.reset!:0};
}
