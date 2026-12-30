import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {managers,discussions} from '../data/intelligence.mjs';
import {companies,deals,themes} from '../data/catalog.mjs';
import {extractFilings,mergeFilings} from './refresh-filings.mjs';
import {chooseAnnualFacts,recentFilings} from './refresh-sec.mjs';
assert.equal(new Set(companies.map(c=>c.ticker)).size,companies.length);
assert.equal(new Set(deals.map(d=>d.id)).size,deals.length);
const tickers=new Set(companies.map(c=>c.ticker));
for(const c of companies){assert(c.source.startsWith('https://'));assert(c.revenue===null||c.revenue>0);assert(['USD','EUR','DKK','TWD'].includes(c.currency));if(c.revenue!==null)assert(c.end);assert(c.summary&&c.how&&c.buyers&&c.watch);if(c.segments)assert(Math.abs(c.segments.reduce((x,y)=>x+y[1],0)-c.revenue)<1);for(const r of c.related)assert(tickers.has(r));assert(themes.some(t=>t.id===c.theme))}
for(const d of deals){assert(tickers.has(d.ticker));assert(d.source.startsWith('https://'));assert(d.stage&&d.context);assert(d.amount===null||Number.isFinite(d.amount));if(d.base)assert(d.base<=d.amount)}
const facts={facts:{'us-gaap':{Revenues:{units:{USD:[{form:'10-K',val:100,start:'2024-01-01',end:'2024-12-31',filed:'2025-02-01',accn:'old'},{form:'10-K',val:105,start:'2024-01-01',end:'2024-12-31',filed:'2026-02-01',accn:'restatement'},{form:'10-Q',val:40,start:'2025-01-01',end:'2025-03-31',filed:'2025-05-01',accn:'quarter'}]}}}}};
assert.equal(chooseAnnualFacts(facts,'USD').length,1);assert.equal(chooseAnnualFacts(facts,'USD')[0].val,105);
assert.deepEqual(recentFilings({}),[]);
const fixture={filings:{recent:{form:['10-Q','8-K','INVALID'],filingDate:['2026-10-28','2026-10-29','2026-11-01'],reportDate:['2026-09-30','2026-10-25','2026-10-25'],accessionNumber:['0000000001-26-123456','0000000001-26-123457','bad'],primaryDocument:['annual.htm','../untrusted.htm','bad.htm']}}};
const extracted=extractFilings(fixture,'0000000001');assert.equal(extracted.length,1);assert(extracted[0].sourceUrl.startsWith('https://www.sec.gov/Archives/edgar/data/1/'));assert.equal(mergeFilings([{...extracted[0],quarterRevenue:5}],extracted)[0].quarterRevenue,5);

assert(companies.length>=70);assert(themes.length>=10);
for(const t of themes) for(const [label,...symbols] of t.layers)for(const sym of symbols)assert(tickers.has(sym),'Unknown theme ticker '+sym);
for(const m of managers){assert(m.table.startsWith('https://www.sec.gov/Archives/'));assert(m.filing.startsWith('https://www.sec.gov/Archives/'));assert(m.filed>=m.period);assert.equal(new Set(m.positions.map(p=>p.cusip)).size,m.positions.length);for(const p of m.positions){assert(p.shares>0&&p.value>0);assert(p.priorShares===null||p.priorShares>=0);if(p.priorShares!==null)assert(m.previous?.table)}}
for(const d of discussions){assert(tickers.has(d.ticker));assert(d.url.startsWith('https://'));assert(d.check&&d.take)}

async function walk(dir){let files=[];for(const name of await readdir(dir)){const p=join(dir,name);if((await stat(p)).isDirectory())files.push(...await walk(p));else if(p.endsWith('.html'))files.push(p)}return files}
const expectedOrigin=(process.env.SITE_ORIGIN||'https://ticker-terrain.aswinsampathkumar.workers.dev').replace(/\/$/,'');
const branch=process.env.WORKERS_CI_BRANCH||process.env.CF_PAGES_BRANCH;
const preview=(process.env.WORKERS_CI==='1'||process.env.CF_PAGES==='1')&&!!branch&&branch!=='main';
const files=await walk('dist');let linkCount=0;
for(const p of files){const html=await readFile(p,'utf8');assert(html.includes('<title>'));assert(html.includes('rel="canonical" href="'+expectedOrigin+'/'),p+' wrong canonical origin');if(preview)assert(html.includes('name="robots" content="noindex,follow"'),p+' preview must be noindex');for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){let link=m[1],dest=join('dist',link);if(link.endsWith('/'))dest=join(dest,'index.html');await stat(dest).catch(()=>{throw Error(p+' broken internal link '+link)});linkCount++}}
const data=JSON.parse(await readFile('dist/datasets/events.json','utf8'));assert(data.events.length>10);assert.equal(new Set(data.events.map(x=>x.id)).size,data.events.length);
assert((await readFile('dist/investors/index.html','utf8')).includes('Berkshire Hathaway'));
const integrationHtml=await readFile('dist/integrations/index.html','utf8');
for(const f of ['companies','contracts','holdings','filings'])assert(integrationHtml.includes(expectedOrigin+'/datasets/'+f+'.csv'));
const sitemap=await readFile('dist/sitemap.xml','utf8');
for(const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g))assert(match[1].startsWith(expectedOrigin+'/'));
const robots=await readFile('dist/robots.txt','utf8');
assert(preview?robots.includes('Disallow: /\n'):robots.includes('Sitemap: '+expectedOrigin+'/sitemap.xml'));
assert((await readFile('dist/datasets/email-digest.gs','utf8')).includes(expectedOrigin));
const home=await readFile('dist/index.html','utf8');
for(const t of themes){const expected=new Set(t.layers.flatMap(l=>l.slice(1)));const actual=[...home.matchAll(/<tr class="company-row"[^>]*data-themes="([^"]*)"[^>]*data-ticker="([^"]*)"/g)].filter(m=>m[1].split(' ').includes(t.id)).map(m=>m[2]);assert.deepEqual(new Set(actual),expected,'Theme filter must match ecosystem '+t.id)}
console.log('Passed data integrity, SEC selection fixtures, and '+linkCount+' internal link checks across '+files.length+' HTML files.');
