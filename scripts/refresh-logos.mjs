// Cache genuine company marks for this editorial website, not a logo service.
// Existing reviewed assets are retained. No generated tiles, no keys, no scraping.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {companies} from '../data/catalog.mjs';
export function validSvg(body){
 return body.length<250000&&/^\s*(?:<\?xml[^?]*\?>\s*)?(?:<!--[^]*?-->\s*)*<svg\b/i.test(body)&&/<\/svg>\s*$/i.test(body)&&!/<(?:script|foreignObject|iframe|object|embed|style)\b|<!DOCTYPE|<!ENTITY|\bon[a-z]+\s*=|javascript\s*:|@import|url\(\s*['"]?\s*(?!#)/i.test(body)&&![...body.matchAll(/(?:href|xlink:href)\s*=\s*["']([^"']*)["']/gi)].some(m=>!m[1].startsWith('#')&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(m[1]));
}
async function refresh(){
 const domains=JSON.parse(await readFile('data/logo-domains.json','utf8'));
 const manifest=JSON.parse(await readFile('data/logos.json','utf8'));
 await mkdir('src/logos',{recursive:true});
 let added=0,missing=0;
 for(const c of companies){
  if(manifest[c.ticker])continue;
  const symbol=encodeURIComponent(c.ticker),domain=domains[c.ticker];
  const paths=['ticker/'+symbol,...(domain&&/^[a-z0-9.-]+$/.test(domain)?[domain]:[])];
  let success=false;
  for(const key of paths){
   const url='https://logoapi.sh/icon/'+key+'.svg?fallback=404';
   try{
    const res=await fetch(url,{headers:{Accept:'image/svg+xml'},signal:AbortSignal.timeout(12000),redirect:'error'});
    if(res.status===429){console.warn('Provider rate limited; remaining companies will be retried on the next run.');await writeFile('data/logos.json',JSON.stringify(manifest,null,2)+'\n');return}
    if(!res.ok||!res.headers.get('content-type')?.includes('image/svg+xml')||res.headers.get('x-logo-fallback'))continue;
    const body=await res.text();
    if(!validSvg(body)){console.warn('Skipped unsupported SVG:',c.ticker);continue}
    const file=c.ticker.toLowerCase()+'.svg';await writeFile('src/logos/'+file,body);
    manifest[c.ticker]={file,source:url,license:'Editorial identification per LogoAPI terms; trademark rights retained',sha256:createHash('sha256').update(body).digest('hex')};
    added++;success=true;break;
   }catch(err){console.warn(c.ticker,String(err.message||err))}
   await new Promise(r=>setTimeout(r,350));
  }
  if(!success)missing++;
  await new Promise(r=>setTimeout(r,350));
 }
 await writeFile('data/logos.json',JSON.stringify(manifest,null,2)+'\n');
 console.log('Cached',added,'new logos;',Object.keys(manifest).length,'local marks;',missing,'unavailable.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await refresh();
