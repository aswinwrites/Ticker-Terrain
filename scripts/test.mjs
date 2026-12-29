import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {companies,deals,themes} from '../data/catalog.mjs';
import {chooseAnnualFacts,recentFilings} from './refresh-sec.mjs';
assert.equal(new Set(companies.map(c=>c.ticker)).size,companies.length);
assert.equal(new Set(deals.map(d=>d.id)).size,deals.length);
const tickers=new Set(companies.map(c=>c.ticker));
for(const c of companies){assert(c.source.startsWith('https://'));assert(c.revenue>0);assert(['USD','EUR'].includes(c.currency));assert(c.end);if(c.segments)assert(Math.abs(c.segments.reduce((x,y)=>x+y[1],0)-c.revenue)<1);for(const r of c.related)assert(tickers.has(r));assert(themes.some(t=>t.id===c.theme))}
for(const d of deals){assert(tickers.has(d.ticker));assert(d.source.startsWith('https://'));assert(d.stage&&d.context);assert(d.amount===null||Number.isFinite(d.amount));if(d.base)assert(d.base<=d.amount)}
const facts={facts:{'us-gaap':{Revenues:{units:{USD:[{form:'10-K',val:100,start:'2024-01-01',end:'2024-12-31',filed:'2025-02-01',accn:'old'},{form:'10-K',val:105,start:'2024-01-01',end:'2024-12-31',filed:'2026-02-01',accn:'restatement'},{form:'10-Q',val:40,start:'2025-01-01',end:'2025-03-31',filed:'2025-05-01',accn:'quarter'}]}}}}};
assert.equal(chooseAnnualFacts(facts,'USD').length,1);assert.equal(chooseAnnualFacts(facts,'USD')[0].val,105);
assert.deepEqual(recentFilings({}),[]);
async function walk(dir){let files=[];for(const name of await readdir(dir)){const p=join(dir,name);if((await stat(p)).isDirectory())files.push(...await walk(p));else if(p.endsWith('.html'))files.push(p)}return files}
const files=await walk('dist');let linkCount=0;
for(const p of files){const html=await readFile(p,'utf8');assert(html.includes('<title>'));assert(html.includes('rel="canonical"'));for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){let link=m[1],dest=join('dist',link);if(link.endsWith('/'))dest=join(dest,'index.html');await stat(dest).catch(()=>{throw Error(p+' broken internal link '+link)});linkCount++}}
console.log('Passed data integrity, SEC selection fixtures, and '+linkCount+' internal link checks across '+files.length+' HTML files.');
