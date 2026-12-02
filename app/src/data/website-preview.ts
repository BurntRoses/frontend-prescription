import {websitePresetFor,type WebsiteSettings} from './website-presets';

/** Update content in the original page without recreating its document or state. */
export function syncWebsitePreview(frame:HTMLIFrameElement|null,settings:WebsiteSettings|undefined){
 if(!frame||!settings)return;
 let doc:Document|null;
 try{doc=frame.contentDocument;}catch{return;}
 if(!doc)return;
 const selectedRoute=websitePresetFor(settings.presetId)?.variants.find(variant=>variant.id===settings.variantId)?.route??'/';
 const selectedDocument=selectedRoute==='/'?'index.html':selectedRoute.replace(/^\//,'').replace(/\/$/,'')+'/index.html';
 const homepage=settings.presetId==='astro-paper'?!!doc.querySelector('#hero'):settings.presetId==='starlight'?!!doc.querySelector('.hero'):doc.documentElement.dataset.embeddedRoute===selectedDocument;
 const title=doc.querySelector('h1');
 if(title&&homepage)title.textContent=settings.name;
 const summary=doc.querySelector(settings.presetId==='astro-paper'?'#hero p':settings.presetId==='starlight'?'.hero .tagline':'h1 + div p.text-xl, h1 + p, .hero p.text-xl');
 if(summary)summary.textContent=settings.description;
 if(homepage)doc.title=settings.name;
 doc.querySelector('meta[name="description"]')?.setAttribute('content',settings.description);
 if(settings.presetId==='astro-paper'){
  const brand=doc.querySelector('header a[href$="/astro-paper/"],header a.text-2xl');if(brand)brand.textContent=settings.name;
 }else if(settings.presetId==='starlight'){
  const brand=doc.querySelector('.site-title span');if(brand)brand.textContent=settings.name;
 }else{
  const brand=doc.querySelector('header span.self-center');if(brand)brand.textContent=settings.name;
 }
}
