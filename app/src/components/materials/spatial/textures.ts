import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
import type {SpatialSettings} from '../../../data/spatial-presets';
export function softboxTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d')!;
 const gradient=ctx.createRadialGradient(128,128,18,128,128,140);
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.48,'#f4f4f4');gradient.addColorStop(.8,'#666');gradient.addColorStop(1,'#000');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
export function studioTexture(profile:SpatialSettings['environment']){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const ctx=canvas.getContext('2d')!;
 const gradient=ctx.createLinearGradient(0,0,0,256),warm=profile==='warm';
 for(const [stop,color] of (warm?[[0,'#f3e5cf'],[.25,'#c2ae96'],[.48,'#6c655e'],[.68,'#b9ada0'],[1,'#e5d9c7']]:[[0,'#e6edf3'],[.25,'#b6c1cc'],[.48,'#596775'],[.68,'#b5bfc7'],[1,'#e4e9ed']]) as [number,string][]){gradient.addColorStop(stop,color);}
 ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
export function ceramicTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!,pixels=ctx.createImageData(128,128);
 let seed=316;for(let i=0;i<pixels.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const value=112+(seed>>>27);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);
 const texture=new CanvasTexture(canvas);texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(3,3);return texture;
}
export function refractionTexture(mode:SpatialSettings['backdrop'],profile:SpatialSettings['environment']){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const ctx=canvas.getContext('2d')!;
 const warm=profile==='warm',dark=profile==='contrast';
 ctx.fillStyle=dark?'#d7d6d2':warm?'#ede5d8':'#e9ecec';ctx.fillRect(0,0,1024,1024);
 if(mode==='field'){
  const gradient=ctx.createLinearGradient(200,0,800,1024);gradient.addColorStop(0,warm?'#d3a17d':'#a8c3cf');gradient.addColorStop(.5,warm?'#e2bc94':'#d6e3e5');gradient.addColorStop(1,warm?'#ead8bd':'#edf0eb');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,1024);
  ctx.fillStyle=warm?'#8c482e':'#173b4b';ctx.beginPath();ctx.arc(690,485,225,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=warm?'#e1ceac':'#e6b48c';ctx.beginPath();ctx.ellipse(250,545,155,260,-.35,0,Math.PI*2);ctx.fill();
 }else{
  ctx.strokeStyle=dark?'#626668':'#888f91';ctx.lineWidth=mode==='grid'?2:1;
  const step=mode==='grid'?42:128;for(let x=0;x<=1024;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1024);ctx.stroke();}for(let y=0;y<=1024;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1024,y);ctx.stroke();}
  if(mode==='type'){ctx.fillStyle='#20272c';ctx.font='600 160px -apple-system,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('折射',512,470);ctx.font='500 60px Arial';ctx.fillText('0123456789',512,620);}
 }
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;return texture;
}
export function disposeTexture(texture:CanvasTexture){texture.dispose();const canvas=texture.image as HTMLCanvasElement;canvas.width=canvas.height=0;}
