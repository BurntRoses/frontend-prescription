import {buildDisplacementLUT,renderDisplacementMap,rimReflectanceProfile,sampleLUT,sdfRoundedRect,sdfGradient} from './optics';

const profile=buildDisplacementLUT(512),rim=rimReflectanceProfile(256);
export type GlassMaps={displacement:string;reflection:string;rimMask:string;scale:number};
export type GlassThicknessMode='absolute'|'relative';
const cache=new Map<string,GlassMaps>();
const mapPixelBudget=384_000;

export function opticalGeometry(width:number,height:number,radius:number,thickness:number,mode:GlassThicknessMode='absolute'){
 const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height)),short=Math.min(w,h);
 const limit=short*.18;
 // A system setting scales with the available bevel; standalone studies still use CSS pixels.
 const bezel=Math.max(0,mode==='relative'?Math.min(thickness,limit*Math.min(thickness/40,1)):Math.min(thickness,limit));
 const quality=Math.min(1.25,Math.sqrt(mapPixelBudget/(w*h)),4096/Math.max(w,h));
 const mw=Math.max(1,Math.round(w*quality)),mh=Math.max(1,Math.round(h*quality));
 return {w,h,r:Math.max(0,Math.min(radius,short/2)),bezel,mw,mh,scale:2*profile.peak*bezel};
}

function createRaster(width:number,height:number){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const context=canvas.getContext('2d')!,image=context.createImageData(width,height);
 return {pixels:image.data,encode(){context.putImageData(image,0,0);const url=canvas.toDataURL();canvas.width=canvas.height=0;return url;}};
}

/** Geometry changes rebuild the cached maps; strength and light update the filter only. */
export function opticalMaps(width:number,height:number,radius:number,thickness:number,mode?:GlassThicknessMode):GlassMaps{
 const {w,h,r,bezel,mw,mh,scale}=opticalGeometry(width,height,radius,thickness,mode);
 const key=[w,h,r,bezel].join(':');const previous=cache.get(key);if(previous){cache.delete(key);cache.set(key,previous);return previous;}
 const displacement=createRaster(mw,mh);
 renderDisplacementMap(displacement.pixels,{width:mw,height:mh,radius:r*mw/w,bezel:bezel*mw/w,lut:profile.lut});
 const reflected=createRaster(mw,mh),mask=createRaster(mw,mh),sx=w/mw,sy=h/mh;
 const maxRim=Math.min(bezel,9),fadeStart=bezel*.65,fadeEnd=fadeStart*2;
 if(bezel>0)for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){
  const px=(x+.5)*sx,py=(y+.5)*sy;
  // The inset rectangle misses rounded corners; include the radius in this quick interior test.
  const inner=r+fadeEnd;
  if(px>=inner&&px<=w-inner&&py>=inner&&py<=h-inner)continue;
  const d=-sdfRoundedRect(px,py,w,h,r);if(d<0||d>=fadeEnd)continue;
  const index=(y*mw+x)*4,t=Math.max(0,(d-fadeStart)/fadeStart);
  mask.pixels[index]=mask.pixels[index+1]=mask.pixels[index+2]=255;
  mask.pixels[index+3]=Math.round((1-t*t*(3-2*t))*255);
  if(d===0||d>maxRim)continue;
  const normal=sdfGradient(px,py,w,h,r),facing=Math.max(0,-normal.x*.6-normal.y*.8);
  const reflectance=Math.max(0,sampleLUT(rim,d/bezel)-.042),shoulder=Math.exp(-d/1.65);
  const alpha=(reflectance*.85+shoulder*.58)*(.12+.88*Math.sqrt(facing));
  reflected.pixels[index]=reflected.pixels[index+1]=reflected.pixels[index+2]=255;
  reflected.pixels[index+3]=Math.round(Math.min(1,alpha)*255);
 }
 const result={displacement:displacement.encode(),reflection:reflected.encode(),rimMask:mask.encode(),scale};
 cache.set(key,result);if(cache.size>16)cache.delete(cache.keys().next().value!);
 return result;
}
