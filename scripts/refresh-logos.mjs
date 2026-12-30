// Cache genuine company marks for this editorial website, not a logo service.
// Existing reviewed assets are retained. No generated tiles, no keys, no scraping.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {companies} from '../data/catalog.mjs';
export function validSvg(body){
 return body.length<250000&&/^\s*(?:<\?xml[^?]*\?>\s*)?(?:<!--[^]*?-->\s*)*<svg\b/i.test(body)&&/<\/svg>\s*$/i.test(body)&&!/<(?:script|foreignObject|iframe|object|embed|style)\b|<!DOCTYPE|<!ENTITY|\bon[a-z]+\s*=|javascript\s*:|@import|url\(\s*['"]?\s*(?!#)/i.test(body)&&![...body.matchAll(/(?:href|xlink:href)\s*=\s*["']([^"']*)["']/gi)].some(m=>!m[1].startsWith('#')&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(m[1]));
}
export function validPng(buf){
 return Buffer.isBuffer(buf)&&buf.length>=33&&buf.length<400000&&buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&buf.toString('ascii',12,16)==='IHDR'&&buf.readUInt32BE(16)>=16&&buf.readUInt32BE(20)>=16&&buf.readUInt32BE(16)<=1024&&buf.readUInt32BE(20)<=1024;
}
async function refresh(){
 const domains=JSON.parse(await readFile('data/logo-domains.json','utf8'));
 const manifest=JSON.parse(await readFile('data/logos.json','utf8'));
 await mkdir('src/logos',{recursive:true});
 let added=0,missing=0;
 for(const c of companies){
  if(manifest[c.ticker])continue;
  const symbol=encodeURIComponent(c.ticker),domain=domains[c.ticker];
  const keys=['ticker/'+symbol,...(domain&&/^[a-z0-9.-]+$/.test(domain)?[domain]:[])];
  // Prefer catalog vectors, then provider raster versions, then the actual site
  // favicon (domain only). Explicitly reject generated name/wordmark tiles.
  const requests=[...keys.map(k=>({url:'https://logoapi.sh/icon/'+k+'.svg?fallback=404',ext:'svg'})),...keys.map(k=>({url:'https://logoapi.sh/icon/'+k+'.png?size=128&fallback=404',ext:'png'})),...(keys.length>1?[{url:'https://logoapi.sh/'+domain+'.png?size=128',ext:'png',allowFavicon:true},{url:'https://logoapi.sh/icon/'+domain+'.svg',ext:'svg',allowFavicon:true}]:[])];
  let success=false;
  for(const {url,ext,allowFavicon} of requests){
   try{
    const res=await fetch(url,{headers:{Accept:ext==='svg'?'image/svg+xml':'image/png'},signal:AbortSignal.timeout(12000),redirect:'error'});
    if(res.status===429){console.warn('Provider rate limited; remaining companies will be retried on the next run.');await writeFile('data/logos.json',JSON.stringify(manifest,null,2)+'\n');return}
    const fallback=res.headers.get('x-logo-fallback');
    if(!res.ok||(fallback&&!(allowFavicon&&fallback==='favicon')))continue;
    const type=res.headers.get('content-type')||'';
    if(!type.includes(ext==='svg'?'image/svg+xml':'image/png'))continue;
    const body=ext==='svg'?await res.text():Buffer.from(await res.arrayBuffer());
    if(ext==='svg'?!validSvg(body):!validPng(body)){console.warn('Skipped unsupported '+ext+':',c.ticker);continue}
    const file=c.ticker.toLowerCase()+'.'+ext;await writeFile('src/logos/'+file,body);
    manifest[c.ticker]={file,source:url,license:'Editorial identification per LogoAPI terms; trademark rights retained',kind:fallback==='favicon'?'Company website favicon':'Company mark',sha256:createHash('sha256').update(body).digest('hex')};
    added++;success=true;break;
   }catch(err){console.warn(c.ticker,String(err.message||err))}
   await new Promise(r=>setTimeout(r,250));
  }
  if(!success)missing++;
  await new Promise(r=>setTimeout(r,350));
 }
 await writeFile('data/logos.json',JSON.stringify(manifest,null,2)+'\n');
 console.log('Cached',added,'new logos;',Object.keys(manifest).length,'local marks;',missing,'unavailable.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await refresh();
