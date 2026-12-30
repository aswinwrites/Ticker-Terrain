// Stages financial facts and filing references; deliberately does not silently replace
// reviewed editorial catalog entries, segment definitions or contract-snapshot values.
import {mkdir,writeFile} from 'node:fs/promises';
import {companies} from '../data/catalog.mjs';
import {pathToFileURL} from 'node:url';
export const revenueTags=['RevenueFromContractWithCustomerExcludingAssessedTax','Revenues','SalesRevenueNet'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export function chooseAnnualFacts(facts,reportCurrency){
  const out=[];
  for(const namespace of ['us-gaap','ifrs-full']){
    const ns=facts?.facts?.[namespace]||{};
    for(const tag of [...revenueTags,'Revenue']){
      const values=ns[tag]?.units?.[reportCurrency]||[];
      for(const v of values){
        if(!['10-K','10-K/A','20-F','20-F/A','40-F','40-F/A'].includes(v.form)||!v.start||!v.end||!v.accn||!v.filed||!Number.isFinite(v.val)||v.val<0)continue;
        const days=(Date.parse(v.end)-Date.parse(v.start))/86400000;
        if(days<350||days>380)continue;
        out.push({...v,tag,namespace,currency:reportCurrency});
      }
    }
  }
  if(!out.length)return [];
  // Same fiscal end can be repeated across subsequently filed annual reports.
  // Preserve the most recently filed value for each full-year period.
  out.sort((a,b)=>b.end.localeCompare(a.end)||b.filed.localeCompare(a.filed)||revenueTags.indexOf(a.tag)-revenueTags.indexOf(b.tag));
  return [...new Map(out.reverse().map(v=>[v.end,v])).values()].sort((a,b)=>b.end.localeCompare(a.end));
}
// Conservative automatic coverage: a matching two-year consolidated revenue pair
// from the same annual filing, currency, tag and namespace. Reject conflicting tags.
export function validatedAnnualRevenue(facts,currency,cik,now=new Date().toISOString().slice(0,10)){
 const annualForms=new Set(['10-K','10-K/A','20-F','20-F/A','40-F','40-F/A']);
 const entries=[];
 for(const namespace of ['us-gaap','ifrs-full']){
  const ns=facts?.facts?.[namespace]||{};
  for(const tag of [...revenueTags,'Revenue']){
   for(const v of ns[tag]?.units?.[currency]||[]){
    if(!annualForms.has(v.form)||!/^\d{10}-\d{2}-\d{6}$/.test(v.accn||'')||![v.start,v.end,v.filed].every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x||''))||v.end>v.filed||v.filed>now||!Number.isFinite(v.val)||v.val<=0)continue;
    const days=(Date.parse(v.end)-Date.parse(v.start))/86400000;
    if(days<350||days>380)continue;
    entries.push({...v,namespace,tag});
   }
  }
 }
 if(!entries.length||!/^\d{1,10}$/.test(String(cik)))return null;
 entries.sort((a,b)=>b.end.localeCompare(a.end)||b.filed.localeCompare(a.filed));
 const newest=entries[0],sameEnd=entries.filter(v=>v.end===newest.end&&v.filed===newest.filed);
 if(new Set(sameEnd.map(v=>v.val)).size!==1)return null;
 const pairs=[];
 for(const current of sameEnd){
  const priors=entries.filter(v=>v.accn===current.accn&&v.namespace===current.namespace&&v.tag===current.tag&&Math.abs((Date.parse(current.end)-Date.parse(v.end))/86400000-365)<=15);
  if(priors.length&&new Set(priors.map(v=>v.val)).size===1)pairs.push({current,prior:priors[0]});
 }
 if(!pairs.length||new Set(pairs.map(p=>p.prior.val)).size!==1)return null;
 const {current,prior}=pairs[0];
 return {period:'FY '+current.end.slice(0,4),end:current.end,currency,revenue:current.val/1e6,growth:Math.round((current.val/prior.val-1)*1000)/10,margin:null,source:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+current.accn.replace(/-/g,'')+'/'+current.accn+'-index.html',sourceLabel:'SEC XBRL annual revenue · '+current.filed,sourceTag:current.namespace+':'+current.tag};
}
export function recentFilings(sub){
  const r=sub?.filings?.recent;if(!r)return [];
  return (r.form||[]).map((form,i)=>({form,date:r.filingDate[i],accession:r.accessionNumber[i],document:r.primaryDocument[i]})).filter(x=>['10-K','10-Q','8-K','20-F','6-K','40-F','4'].includes(x.form)).slice(0,15);
}
async function refresh(){
 const contact=process.env.SEC_CONTACT_EMAIL;
 if(!contact||!contact.includes('@'))throw Error('Set SEC_CONTACT_EMAIL to a real contact email before accessing EDGAR.');
 let last=0;
 async function get(url){await sleep(Math.max(0,1100-(Date.now()-last)));last=Date.now();for(let i=0;i<3;i++){const res=await fetch(url,{headers:{'User-Agent':'Ticker Terrain Research '+contact,Accept:'application/json'},signal:AbortSignal.timeout(25000)});if(res.ok)return res.json();if(![429,502,503,504].includes(res.status))throw Error(url+' returned '+res.status);await sleep(2000*Math.pow(2,i))}throw Error('Repeated transient errors: '+url)}
 const tickers=await get('https://www.sec.gov/files/company_tickers.json');
 const index=new Map(Object.values(tickers).map(c=>[c.ticker.toUpperCase(),c]));
 const candidates=[],errors=[];
 for(const c of companies){
  try{const row=index.get(c.ticker);if(!row)throw Error('Ticker mapping unavailable');
    const cik=String(row.cik_str).padStart(10,'0');
    const f=await get('https://data.sec.gov/api/xbrl/companyfacts/CIK'+cik+'.json');
    const sub=await get('https://data.sec.gov/submissions/CIK'+cik+'.json');
    const revenue=chooseAnnualFacts(f,c.currency).slice(0,5);
    candidates.push({ticker:c.ticker,cik,name:row.title,validatedRevenue:validatedAnnualRevenue(f,c.currency,cik),financialCandidates:revenue.map(v=>({value:v.val,periodStart:v.start,periodEnd:v.end,filed:v.filed,accession:v.accn,tag:v.tag,namespace:v.namespace,currency:v.currency,form:v.form,sourceUrl:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+v.accn.replace(/-/g,'')+'/'})),recentFilings:recentFilings(sub).map(v=>({...v,sourceUrl:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+v.accession.replace(/-/g,'')+'/'+v.document})),reviewRequired:true});
  }catch(err){errors.push({ticker:c.ticker,error:String(err.message||err)})}
 }
 await mkdir('data/staging',{recursive:true});
 await writeFile('data/staging/sec-candidates.json',JSON.stringify({retrievedAt:new Date().toISOString(),candidates,errors},null,2)+'\n');
 console.log('SEC staged',candidates.length,'companies;',errors.length,'errors.');
 if(errors.length)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) await refresh();
