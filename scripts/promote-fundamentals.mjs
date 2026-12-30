// Publish only validated missing annual revenue pairs; reviewed financials never overwritten.
import {readFile,writeFile} from 'node:fs/promises';
import {companies} from '../data/catalog.mjs';
const staged=JSON.parse(await readFile('data/staging/sec-candidates.json','utf8'));
if(staged.errors.length)throw Error('Incomplete SEC stage; no auto-promotion');
const output=JSON.parse(await readFile('data/sec-fundamentals.json','utf8'));
let added=0;
for(const c of companies){
 const entry=staged.candidates.find(r=>r.ticker===c.ticker)?.validatedRevenue;
 if(!entry||!entry.source.startsWith('https://www.sec.gov/Archives/edgar/data/')||entry.currency!==c.currency||entry.revenue<=0||!Number.isFinite(entry.growth))continue;
 if(c.revenue!==null&&!output[c.ticker])continue; // preserve manual figures
 if(output[c.ticker]&&output[c.ticker].end>=entry.end)continue;
 output[c.ticker]=entry;added++;
}
await writeFile('data/sec-fundamentals.json',JSON.stringify(output,null,2)+'\n');
console.log('Promoted',added,'validated annual revenue entries.');
