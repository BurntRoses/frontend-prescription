import {useLayoutEffect,useState,type DependencyList,type RefObject} from 'react';

type Backdrop={href:string;width:number;height:number;toneAt:(x:number,y:number,width:number,height:number)=>'light'|'dark'};
/** One shared raster sample of this preset's real photographs and typography.
 * Scroll changes its offset only; image decoding and layout changes rebuild it. */
export function useGlassBackdrop(source:RefObject<HTMLDivElement|null>,dependencies:DependencyList){
 const [backdrop,setBackdrop]=useState<Backdrop>();
 useLayoutEffect(()=>{
  const root=source.current;if(!root?.clientWidth)return;
  let frame=0,disposed=false;
  const capture=()=>{
   frame=0;if(disposed)return;
   const bounds=root.getBoundingClientRect(),scale=bounds.width/root.offsetWidth;if(!scale)return;
   const width=root.clientWidth,height=root.scrollHeight,canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');if(!context)return;
   const box=(node:Element)=>{const rect=node.getBoundingClientRect();return {x:(rect.left-bounds.left)/scale,y:(rect.top-bounds.top)/scale+root.scrollTop,width:rect.width/scale,height:rect.height/scale};};
   const dark=root.parentElement?.dataset.appearance==='dark';context.fillStyle=getComputedStyle(root.parentElement!).backgroundColor||(dark?'#19191b':'#f8f8fa');context.fillRect(0,0,width,height);
   root.querySelectorAll<HTMLImageElement>('.lgs-photo').forEach(image=>{
    if(!image.complete||!image.naturalWidth)return;
    const rect=box(image),fit=getComputedStyle(image).objectFit,ratio=(fit==='contain'?Math.min:Math.max)(rect.width/image.naturalWidth,rect.height/image.naturalHeight);
    const dw=image.naturalWidth*ratio,dh=image.naturalHeight*ratio;
    const position=getComputedStyle(image).objectPosition.split(' ').map(value=>parseFloat(value)/100);
    const rx=(position[0]??.5),ry=(position[1]??.5),radius=parseFloat(getComputedStyle(image.parentElement!).borderRadius)||0;
    context.save();context.beginPath();context.roundRect(rect.x,rect.y,rect.width,rect.height,radius);context.clip();
    context.drawImage(image,rect.x+(rect.width-dw)*rx,rect.y+(rect.height-dh)*ry,dw,dh);
    if(image.closest('.lgs-art')){const gradient=context.createLinearGradient(0,rect.y+rect.height*.35,0,rect.y+rect.height);gradient.addColorStop(0,'#0000');gradient.addColorStop(1,'#0007');context.fillStyle=gradient;context.fillRect(rect.x,rect.y,rect.width,rect.height);}
    context.restore();
   });
   root.querySelectorAll<HTMLElement>('[data-glass-scrim]').forEach(node=>{const rect=box(node);context.fillStyle=`rgb(0 0 0 / ${Number(node.dataset.glassScrim)||0})`;context.fillRect(rect.x,rect.y,rect.width,rect.height);});
   const hero=root.querySelector('.lgs-hero-title');if(hero){const rect=box(hero),gradient=context.createLinearGradient(0,rect.y,0,rect.y+rect.height);gradient.addColorStop(0,'#0000');gradient.addColorStop(1,'#0006');context.fillStyle=gradient;context.fillRect(rect.x,rect.y,rect.width,rect.height);}
   // All sampled text uses the actual DOM font and bounds, including search results.
   root.querySelectorAll<HTMLElement>('h1,h2,.lgs-card-title,.lgs-location').forEach(node=>{
    const rect=box(node),style=getComputedStyle(node);context.fillStyle=style.color;context.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;context.textBaseline='middle';context.textAlign=style.textAlign==='center'?'center':'left';
    context.fillText(node.textContent??'',rect.x+(context.textAlign==='center'?rect.width/2:0),rect.y+rect.height/2,rect.width);
   });
   const toneAt=(x:number,y:number,w:number,h:number):'light'|'dark'=>{
    let sum=0;
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
     const px=Math.max(0,Math.min(width-1,Math.round(x+w*(col+.5)/3))),py=Math.max(0,Math.min(height-1,Math.round(y+h*(row+.5)/3)));
     const data=context.getImageData(px,py,1,1).data;sum+=(data[0]*.2126+data[1]*.7152+data[2]*.0722)/255;
    }
    return sum/9<.48?'dark':'light';
   };
   const href=canvas.toDataURL('image/webp',.86);setBackdrop(previous=>previous?.href===href?previous:{href,width,height,toneAt});
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(capture);};
  const images=[...root.querySelectorAll('img')];images.forEach(image=>image.addEventListener('load',schedule));schedule();
  return()=>{disposed=true;cancelAnimationFrame(frame);images.forEach(image=>image.removeEventListener('load',schedule));};
 },dependencies);
 return backdrop;
}
