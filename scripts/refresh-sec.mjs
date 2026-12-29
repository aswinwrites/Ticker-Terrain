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
    candidates.push({ticker:c.ticker,cik,name:row.title,financialCandidates:revenue.map(v=>({value:v.val,periodStart:v.start,periodEnd:v.end,filed:v.filed,accession:v.accn,tag:v.tag,namespace:v.namespace,currency:v.currency,form:v.form,sourceUrl:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+v.accn.replace(/-/g,'')+'/'})),recentFilings:recentFilings(sub).map(v=>({...v,sourceUrl:'https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+v.accession.replace(/-/g,'')+'/'+v.document})),reviewRequired:true});
  }catch(err){errors.push({ticker:c.ticker,error:String(err.message||err)})}
 }
 await mkdir('data/staging',{recursive:true});
 await writeFile('data/staging/sec-candidates.json',JSON.stringify({retrievedAt:new Date().toISOString(),candidates,errors},null,2)+'\n');
 console.log('SEC staged',candidates.length,'companies;',errors.length,'errors.');
 if(errors.length)process.exitCode=1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) await refresh();
