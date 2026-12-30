import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {managers,discussions} from '../data/intelligence.mjs';
import {researchArticles} from '../data/research.mjs';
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
const expectedOrigin=(process.env.SITE_ORIGIN||'https://tickerbets.fyi').replace(/\/$/,'');
const branch=process.env.WORKERS_CI_BRANCH||process.env.CF_PAGES_BRANCH;
const preview=(process.env.WORKERS_CI==='1'||process.env.CF_PAGES==='1')&&!!branch&&branch!=='main';
const files=await walk('dist');let linkCount=0;
for(const p of files){const html=await readFile(p,'utf8');assert(html.includes('<title>'));assert(html.includes('rel="canonical" href="'+expectedOrigin+'/'),p+' wrong canonical origin');if(preview)assert(html.includes('name="robots" content="noindex,follow"'),p+' preview must be noindex');for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){let link=m[1],dest=join('dist',link);if(link.endsWith('/'))dest=join(dest,'index.html');await stat(dest).catch(()=>{throw Error(p+' broken internal link '+link)});linkCount++}}
const data=JSON.parse(await readFile('dist/datasets/events.json','utf8'));assert(data.events.length>10);assert.equal(new Set(data.events.map(x=>x.id)).size,data.events.length);
const investorHtml=await readFile('dist/investors/index.html','utf8');
assert(investorHtml.includes('Berkshire Hathaway')&&investorHtml.includes('Gates Foundation Trust')&&investorHtml.includes('Coatue Management'));
assert(managers.length>=8&&managers.flatMap(m=>m.positions).length>=100);
assert.equal(managers.find(m=>m.id==='gates-foundation').positions.filter(p=>p.priorShares!=null).length,23);
assert.equal(managers.find(m=>m.id==='coatue').positions.find(p=>p.ticker==='TSM').shares,9437369);
assert(investorHtml.includes('id="investor-movement"')&&investorHtml.includes('class="overlap-list"'));
assert((await readFile('dist/investors/gates-foundation/index.html','utf8')).includes('Prior information table'));
assert(researchArticles.length>=5);
assert.equal(new Set(researchArticles.map(a=>a.id)).size,researchArticles.length);
for(const a of researchArticles){
 const html=await readFile('dist/research/'+a.id+'/index.html','utf8');
 assert(a.sources.length>=3&&a.sources.every(s=>s.url.startsWith('https://')));
 assert.equal((html.match(/id="source-\d+"/g)||[]).length,a.sources.length);
 for(const section of a.sections){
  for(const p of section.paragraphs)for(const n of p.refs)assert(n>=1&&n<=a.sources.length,'Bad research citation '+a.id);
  if(section.table)for(const row of section.table.rows)assert.equal(row.length,section.table.columns.length);
 }
 for(const t of a.tickers)assert(tickers.has(t));
 for(const m of html.matchAll(/href="#(source-\d+|section-\d+|article-sources)"/g))assert(html.includes('id="'+m[1]+'"'),'Broken article anchor '+a.id);
 assert(a.sections.flatMap(sec=>sec.paragraphs.map(p=>p.text)).join(' ').split(/\s+/).length>=350);
 assert(html.includes('rel="canonical" href="'+expectedOrigin+'/research/'+a.id+'/'));
}
const modProfile=await readFile('dist/stocks/mod/index.html','utf8');
assert(modProfile.includes('Modexus Solutions')&&modProfile.includes('Samsung'));
assert((await readFile('dist/themes/robotics/index.html','utf8')).includes('/research/publicly-traded-physical-ai-robotics-companies/'));
assert((await readFile('dist/stocks/nvda/index.html','utf8')).includes('/research/ai-networking-arista-broadcom-nvidia/'));
const integrationHtml=await readFile('dist/integrations/index.html','utf8');
for(const f of ['companies','contracts','holdings','filings'])assert(integrationHtml.includes(expectedOrigin+'/datasets/'+f+'.csv'));
const sitemap=await readFile('dist/sitemap.xml','utf8');
for(const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g))assert(match[1].startsWith(expectedOrigin+'/'));
const robots=await readFile('dist/robots.txt','utf8');
assert(preview?robots.includes('Disallow: /\n'):robots.includes('Sitemap: '+expectedOrigin+'/sitemap.xml'));
assert((await readFile('dist/datasets/email-digest.gs','utf8')).includes(expectedOrigin));
const home=await readFile('dist/index.html','utf8');
const directory=await readFile('dist/stocks/index.html','utf8');
assert(home.includes('data-search-entry="home"')&&!home.includes('home-company-table'));
assert.equal((home.match(/class="home-company"/g)||[]).length,12);
assert(home.includes('data-carousel-next')&&home.includes('data-carousel-prev'));
for(const t of themes){const expected=new Set(t.layers.flatMap(l=>l.slice(1)));const actual=[...directory.matchAll(/<tr class="company-row"[^>]*data-themes="([^"]*)"[^>]*data-ticker="([^"]*)"/g)].filter(m=>m[1].split(' ').includes(t.id)).map(m=>m[2]);assert.deepEqual(new Set(actual),expected,'Theme filter must match ecosystem '+t.id)}
console.log('Passed data integrity, SEC selection fixtures, and '+linkCount+' internal link checks across '+files.length+' HTML files.');
const logoManifest=JSON.parse(await readFile('data/logos.json','utf8'));
assert(Object.keys(logoManifest).length>=19);
for(const [ticker,logo] of Object.entries(logoManifest)){
 assert(/^[A-Z0-9.-]{1,12}$/.test(ticker));assert(logo.source.startsWith('https://'));
 const bytes=await readFile('dist/assets/logos/'+logo.file);assert(logo.file.endsWith('.svg')?bytes.toString().includes('<svg'):bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
 if(tickers.has(ticker))assert((await readFile('dist/stocks/'+ticker.toLowerCase()+'/index.html','utf8')).includes('/assets/logos/'+logo.file));
}
const themePage=await readFile('dist/themes/ai-infrastructure/index.html','utf8');
assert(themePage.includes('id="value-chain"')&&themePage.includes('id="theme-company-table"'));
assert(companies.filter(c=>c.revenue!==null).length>=23);
assert(managers.some(m=>m.id==='tiger-global')&&managers.some(m=>m.id==='ark-investment'));
const {validSvg}=await import('./refresh-logos.mjs');
assert(validSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0"/></svg>'));
assert(!validSvg('<svg><script>alert(1)</script></svg>'));
assert(!validSvg('<svg><image href="https://example.com/track"/></svg>'));
const {validatedAnnualRevenue}=await import('./refresh-sec.mjs');
const annualFixture={facts:{'us-gaap':{Revenues:{units:{USD:[
 {form:'10-K',val:200000000,start:'2025-01-01',end:'2025-12-31',filed:'2026-02-15',accn:'0000000001-26-000001'},
 {form:'10-K',val:100000000,start:'2024-01-01',end:'2024-12-31',filed:'2026-02-15',accn:'0000000001-26-000001'}
]}}}}};
assert.equal(validatedAnnualRevenue(annualFixture,'USD','1','2026-12-30').revenue,200);
assert.equal(validatedAnnualRevenue(annualFixture,'USD','1','2026-12-30').growth,100);
const conflict=structuredClone(annualFixture);
conflict.facts['us-gaap'].SalesRevenueNet=structuredClone(conflict.facts['us-gaap'].Revenues);
conflict.facts['us-gaap'].SalesRevenueNet.units.USD[0].val=300000000;
assert.equal(validatedAnnualRevenue(conflict,'USD','1','2026-12-30'),null);
const analyticsJs=await readFile('dist/assets/analytics.js','utf8');
assert(analyticsJs.includes('https://www.googletagmanager.com/gtm.js?id='));
assert(analyticsJs.includes("window.gtag('consent', 'default'"));
for(const p of files){
 const html=await readFile(p,'utf8');
 assert.equal((html.match(/data-container="GTM-NBB8ZZL9"/g)||[]).length,preview?0:1,p+' analytics container');
 assert.equal((html.match(/data-analytics-consent/g)||[]).length,preview?0:1,p+' consent controls');
}
// Test consent gating without contacting Google or executing any remote tags.
const {runInNewContext}=await import('node:vm');
for(const choice of [null,'declined','accepted']){
 const appended=[];
 const window={};
 runInNewContext(analyticsJs,{window,localStorage:{getItem:()=>choice},document:{currentScript:{dataset:{container:'GTM-NBB8ZZL9'}},createElement:()=>({}),head:{append:s=>appended.push(s)},addEventListener:()=>{}},Date,encodeURIComponent});
 assert.equal(appended.length,choice==='accepted'?1:0,'GTM only loads for consent');
 if(choice==='accepted')assert.equal(appended[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-NBB8ZZL9');
}

const universe=JSON.parse(await readFile('dist/datasets/universe.json','utf8'));
assert(universe.rows.filter(r=>r.sp500).length>=500);
assert.equal(new Set(universe.rows.map(r=>r.ticker)).size,universe.rows.length);
for(const r of universe.rows){if(r.logo)assert((await stat('dist'+r.logo)).isFile());}
const market=await readFile('dist/markets/index.html','utf8');assert(market.includes('data-quote-symbol')&&market.includes('id="universe-results"'));
const community=await readFile('dist/community/index.html','utf8');assert(community.includes('data-platform="hn"')&&community.includes('What to verify in disclosures'));
const {mergePrices}=await import('./refresh-prices.mjs');
const updated=mergePrices({rows:{}},{asOf:'2026-12-29',source:'Licensed fixture',prices:[{ticker:'NVDA',date:'2026-12-29',currency:'USD',close:100}]},new Set(['NVDA']),'2026-12-30');
assert.equal(updated.rows.NVDA.close,100);
assert.throws(()=>mergePrices({rows:{}},{asOf:'2026-12-29',source:'Fixture',prices:[{ticker:'NVDA',date:'2026-12-29',currency:'USD',close:-1}]},new Set(['NVDA']),'2026-12-30'));

// SEO invariants across generated routes, not just homepage.
const titles=new Set(),descriptions=new Set(),canonicalPages=new Set();
for(const path of files){
 const html=await readFile(path,'utf8');
 const canonical=html.match(/<link rel="canonical" href="([^"]+)">/g);
 const url=expectedOrigin+'/'+path.replace(/^dist\//,'').replace(/index\.html$/,'');
 assert.deepEqual(canonical,['<link rel="canonical" href="'+url+'">'],path+' canonical');
 const t=html.match(/<title>(.*?)<\/title>/)?.[1],d=html.match(/<meta name="description" content="([^"]+)">/)?.[1];
 assert(t&&t.includes('TickerBets')&&!titles.has(t),path+' duplicate/missing title: '+t);titles.add(t);
 assert(d&&!descriptions.has(d),path+' duplicate/missing description');descriptions.add(d);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path+' H1 count');
 assert(!/Ticker Terrain/.test(html),path+' stale brand');
 assert(html.includes('og:site_name" content="TickerBets"')&&html.includes('og:url" content="'+url+'"'),path+' OG metadata');
 for(const img of html.matchAll(/<img[^>]*>/g)){assert(/\balt="[^"]*"/.test(img[0]),path+' missing alt');assert(/\bwidth="[0-9]+"/.test(img[0])&&/\bheight="[0-9]+"/.test(img[0]),path+' missing image dimensions')}
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert(html.includes('og:image" content="'+expectedOrigin+'/assets/social-card.png'));
 assert(schema.some(x=>x['@type']==='WebSite'&&x.name==='TickerBets'&&x.url===expectedOrigin+'/'));
 if(!path.endsWith('404.html')&&!path.includes('/watchlist/'))canonicalPages.add(url);
}
assert.deepEqual(new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1])),canonicalPages);
assert(!robots.includes('Disallow: /watchlist/'));assert((await readFile('dist/watchlist/index.html','utf8')).includes('noindex,follow'));
console.log('SEO invariants passed: '+canonicalPages.size+' canonical sitemap URLs, unique titles/descriptions, image attributes and JSON-LD.');
