// Only enable when the provider explicitly licenses public website display.
import {readFile,writeFile} from 'node:fs/promises';
import {companies} from '../data/catalog.mjs';
import {pathToFileURL} from 'node:url';

export function mergePrices(previous, payload, allowed, today) {
 const day=/^\d{4}-\d{2}-\d{2}$/;
 if(typeof payload.source!=='string'||!payload.source.trim()||payload.source.length>160||!Array.isArray(payload.prices)||!day.test(payload.asOf)||payload.asOf>today)throw Error('Invalid licensed price feed');
 const rows={...previous.rows};
 let accepted=0;
 for(const p of payload.prices){
  if(!allowed.has(p.ticker)||p.currency!=='USD'||!day.test(p.date)||p.date>payload.asOf||!Number.isFinite(p.close)||p.close<=0)continue;
  if(rows[p.ticker]?.date>p.date)continue;
  rows[p.ticker]={close:p.close,date:p.date,currency:'USD',source:payload.source,...(Number.isFinite(p.changePercent)?{changePercent:p.changePercent}:{})};
  accepted++;
 }
 if(!accepted)throw Error('Feed contains no valid current or replacement quotes; preserving last snapshot');
 return {version:1,rows};
}
async function refresh(){
 if(process.env.ENABLE_PRICE_REFRESH!=='true'||process.env.PRICE_FEED_DISPLAY_APPROVED!=='true')return console.log('Licensed snapshot refresh is disabled; live embedded quotes remain available.');
 const url=new URL(process.env.PRICE_FEED_URL||'');
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Use an approved HTTPS feed endpoint without credentials in URL');
 const headers={Accept:'application/json'};
 if(process.env.PRICE_FEED_TOKEN)headers.Authorization='Bearer '+process.env.PRICE_FEED_TOKEN;
 const res=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(45000)});
 if(!res.ok)throw Error('Price provider request failed: '+res.status);
 const feed=await res.json(),prev=JSON.parse(await readFile('data/price-snapshots.json','utf8'));
 const universe=JSON.parse(await readFile('data/universe.json','utf8'));
 const allowed=new Set([...companies,...universe.rows].map(c=>c.ticker));
 const out=mergePrices(prev,feed,allowed,new Date().toISOString().slice(0,10));
 await writeFile('data/price-snapshots.json',JSON.stringify(out)+'\n');
 console.log('Snapshot prices:',Object.keys(out.rows).length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await refresh();
