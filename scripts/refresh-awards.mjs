// Government awards are staging candidates, not automatically attributed to a public parent.
// Do not interpret Award Amount as contract maximum, backlog, or recognized revenue.
import {mkdir,writeFile} from 'node:fs/promises';
const endpoint='https://api.usaspending.gov/api/v2/search/spending_by_award/';
const aliases=[{ticker:'RKLB',recipient:'ROCKET LAB NATIONAL SECURITY'},{ticker:'PLTR',recipient:'PALANTIR USG'},{ticker:'GEV',recipient:'GE VERNOVA'}];
const end=new Date(),start=new Date(end);start.setDate(start.getDate()-90);
const fmt=d=>d.toISOString().slice(0,10);
const candidates=[],errors=[];
for(const alias of aliases){try{
 const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),body:JSON.stringify({filters:{award_type_codes:['A','B','C','D'],time_period:[{start_date:fmt(start),end_date:fmt(end)}],recipient_search_text:[alias.recipient]},fields:['Award ID','Recipient Name','Award Amount','Awarding Agency','Start Date','End Date','Description'],limit:50,page:1,sort:'Award Amount',order:'desc',subawards:false})});
 if(!result.ok)throw Error('HTTP '+result.status);
 const body=await result.json();if(!Array.isArray(body.results))throw Error('Unexpected response schema');
 for(const row of body.results)candidates.push({candidateTicker:alias.ticker,queryRecipient:alias.recipient,reviewRequired:true,raw:row,sourceEndpoint:endpoint});
 }catch(err){errors.push({...alias,error:String(err.message||err)})}}
await mkdir('data/staging',{recursive:true});await writeFile('data/staging/award-candidates.json',JSON.stringify({retrievedAt:new Date().toISOString(),window:{start:fmt(start),end:fmt(end)},candidates,errors},null,2)+'\n');console.log('USAspending staged',candidates.length,'candidates;',errors.length,'errors.');if(errors.length)process.exitCode=1;
