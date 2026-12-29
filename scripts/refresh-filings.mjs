// Publishes only machine-validated EDGAR filing metadata. Financial values and
// social summaries remain editorially reviewed. No browser scraping.
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {companies} from '../data/catalog.mjs';
const supported=new Set(['10-K','10-K/A','10-Q','10-Q/A','8-K','8-K/A','20-F','20-F/A','6-K','6-K/A','40-F','40-F/A']);
export function extractFilings(sub,cik){
 const r=sub?.filings?.recent;if(!r||!Array.isArray(r.form))return [];
 return r.form.map((form,i)=>({form,date:r.filingDate?.[i],reportDate:r.reportDate?.[i]||null,accession:r.accessionNumber?.[i],document:r.primaryDocument?.[i]}))
 .filter(f=>supported.has(f.form)&&/^\d{4}-\d{2}-\d{2}$/.test(f.date)&&/^\d{10}-\d{2}-\d{6}$/.test(f.accession)&&/^[A-Za-z0-9_.-]+\.html?$/.test(f.document||''))
 .map(({document,...f})=>({...f,sourceUrl:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+f.accession.replace(/-/g,'')+'/'+document}))
 .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,25);
}
export function mergeFilings(previous,latest){
 const old=new Map(previous.map(f=>[f.accession,f]));
 for(const f of latest){const original=old.get(f.accession)||{};old.set(f.accession,{...original,...f})}
 return [...old.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.accession.localeCompare(b.accession)).slice(0,40);
}
async function refresh(){
 const contact=process.env.SEC_CONTACT_EMAIL;if(!contact||!contact.includes('@'))throw Error('Set SEC_CONTACT_EMAIL as a GitHub Actions secret.');
 let last=0;
 async function get(url){await new Promise(r=>setTimeout(r,Math.max(0,1100-(Date.now()-last))));last=Date.now();const res=await fetch(url,{headers:{'User-Agent':'Ticker Terrain research '+contact,Accept:'application/json'},signal:AbortSignal.timeout(25000)});if(!res.ok)throw Error('EDGAR request returned '+res.status);return res.json()}
 const existing=JSON.parse(await readFile('data/filings.json','utf8'));
 const issuerIndex=new Map(Object.values(await get('https://www.sec.gov/files/company_tickers.json')).map(v=>[v.ticker,v]));
 const next=structuredClone(existing.filings);let success=0;const failed=[];
 for(const c of companies){try{const issuer=issuerIndex.get(c.ticker);if(!issuer)throw Error('No verified ticker match');const cik=String(issuer.cik_str).padStart(10,'0');const sub=await get('https://data.sec.gov/submissions/CIK'+cik+'.json');if(String(Number(sub.cik))!==String(Number(cik)))throw Error('CIK mismatch');const rows=extractFilings(sub,cik);if(!rows.length)throw Error('No supported forms');next[c.ticker]=mergeFilings(next[c.ticker]||[],rows);success++}catch(e){failed.push(c.ticker);console.warn('Skipped '+c.ticker+': '+e.message)}}
 if(success<Math.ceil(companies.length*.8))throw Error('Too many issuer failures; keeping existing data.');
 const old=JSON.stringify(existing.filings),fresh=JSON.stringify(next);
 if(old!==fresh)await writeFile('data/filings.json',JSON.stringify({retrievedAt:new Date().toISOString().slice(0,10),filings:next},null,2)+'\n');
 console.log('Covered '+success+' companies; preserved prior entries for '+failed.length+' failed tickers.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await refresh();
