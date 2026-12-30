const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const catalog=JSON.parse(document.getElementById('catalog-data')?.textContent||'[]');
const money=(v,c='USD')=>v==null?'—':(c==='EUR'?'€':c==='USD'?'$':c+' ')+(v>=1000?(v/1000).toLocaleString('en-US',{maximumFractionDigits:2})+'B':v.toLocaleString('en-US',{maximumFractionDigits:1})+'M');
const watchKey='ticker-terrain-watchlist-v1';
let saved=[]; try{saved=JSON.parse(localStorage.getItem(watchKey)||'[]'); if(!Array.isArray(saved)) saved=[];}catch{}
function setWatch(t){const wasSaved=saved.includes(t);saved=wasSaved?saved.filter(x=>x!==t):[...saved,t];try{localStorage.setItem(watchKey,JSON.stringify(saved))}catch{} updateWatch();trackResearch(wasSaved?'watchlist_remove':'watchlist_add',{ticker:t});}
function updateWatch(){ $$('[data-watch]').forEach(b=>{const on=saved.includes(b.dataset.watch);b.textContent=b.hasAttribute('data-watch-icon')?(on?'★':'☆'):(on?'✓ Saved':'+ Save to watchlist'); if(b.hasAttribute('data-watch-icon'))b.setAttribute('aria-label',(on?'Remove ':'Add ')+b.dataset.watch+(on?' from':' to')+' watchlist');b.classList.toggle('saved',on);b.setAttribute('aria-pressed',on)});$$('[data-watch-count]').forEach(e=>e.textContent=saved.length); const w=$('#watch-body');if(w){w.querySelectorAll('[data-ticker]').forEach(e=>e.classList.toggle('hidden',!saved.includes(e.dataset.ticker)));$('#watch-empty')?.classList.toggle('hidden',saved.length>0)}}
$$('[data-watch]').forEach(b=>b.addEventListener('click',()=>setWatch(b.dataset.watch)));updateWatch();
// Track only opted-in research actions; never send raw search text.
function trackResearch(event,params={}){
 try{if(localStorage.getItem('ticker-terrain-analytics-consent-v1')==='accepted'&&Array.isArray(window.dataLayer))window.dataLayer.push({event,...params})}catch{}
}
let universePromise;
function getUniverse(){return universePromise||=(fetch('/datasets/universe.json').then(r=>{if(!r.ok)throw Error('Directory unavailable');return r.json()}).then(data=>data.rows).catch(e=>{universePromise=null;throw e}))}
const rank=(c,q)=>c.ticker.toLowerCase()===q?0:c.ticker.toLowerCase().startsWith(q)?1:c.name.toLowerCase().startsWith(q)?2:3;
$$('[data-global-search]').forEach(el=>{
 const box=el.closest('.searchbox'),results=$('.searchresults',box);let generation=0,timer;
 function close(){generation++;clearTimeout(timer);results.classList.remove('open')}
 function render(rows,q){
  results.replaceChildren();for(const c of rows){const a=document.createElement('a'),research=c.research!==false;
   a.href=research?'/stocks/'+c.ticker.toLowerCase()+'/':'/markets/?ticker='+encodeURIComponent(c.ticker)+'#market-quote';
   a.dataset.researchEntry=box.dataset.searchEntry||'header';a.dataset.resultTicker=c.ticker;
   const b=document.createElement('strong');b.textContent=c.ticker+' · '+c.name;
   const span=document.createElement('span');span.textContent=research?'Company research · '+(c.role||'Business profile'):'Listed security · '+c.exchange+' · Quote & history';a.append(b,span);results.append(a)}
  const all=document.createElement('a');all.href='/markets/?q='+encodeURIComponent(q)+'#ticker-directory';all.textContent='Search the full listing directory →';results.append(all);results.classList.add('open')
 }
 function search(){const q=el.value.trim().toLowerCase();const id=++generation;clearTimeout(timer);if(!q){close();return}
  const top=catalog.filter(c=>[c.ticker,c.name,c.role,c.tag].join(' ').toLowerCase().includes(q)).sort((a,b)=>rank(a,q)-rank(b,q)).slice(0,6).map(c=>({...c,research:true}));
  render(top,q);if(q.length<2||top.length>=6)return;
  timer=setTimeout(async()=>{try{const rows=await getUniverse();if(id!==generation||!box.contains(document.activeElement))return;const matches=rows.filter(c=>!c.research&&[c.ticker,c.name].join(' ').toLowerCase().includes(q)).sort((a,b)=>rank(a,q)-rank(b,q));render([...top,...matches].sort((a,b)=>rank(a,q)-rank(b,q)).slice(0,6),q)}catch{}},150)
 }
 el.addEventListener('input',search);el.addEventListener('focus',search);
 box.addEventListener('submit',e=>{const q=el.value.trim();if(!q){e.preventDefault();el.focus();return}trackResearch('research_search_submit',{entry_point:box.dataset.searchEntry||'header'});const best=$('a[data-result-ticker]',results);if(best&&best.dataset.resultTicker.toLowerCase()===q.toLowerCase()){e.preventDefault();location.href=best.href}});
 box.addEventListener('keydown',e=>{const links=$$('a',results);if(e.key==='Escape'){close();el.focus()}if(!links.length||!results.classList.contains('open'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const i=links.indexOf(document.activeElement);links[(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus()}});
 document.addEventListener('click',e=>{if(!box.contains(e.target))close()});
 box.addEventListener('focusout',()=>setTimeout(()=>{if(!box.contains(document.activeElement))close()},0));
});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-research-entry]');if(a)trackResearch('research_result_open',{entry_point:a.dataset.researchEntry,ticker:a.dataset.resultTicker||a.href.match(/\/stocks\/([^/]+)\//)?.[1]?.toUpperCase()||undefined});const more=$('.nav-more');if(more?.open&&!more.contains(e.target))more.open=false});
document.addEventListener('keydown',e=>{const more=$('.nav-more');if(e.key==='Escape'&&more?.open){more.open=false;$('summary',more).focus()}});
if(location.pathname.match(/^\/stocks\/[^/]+\/$/))trackResearch('research_profile_view',{ticker:location.pathname.split('/')[2].toUpperCase()});
const grid=$('#company-grid'), dirTable=$('#company-table'), f=$('#company-filter'), query=$('#company-query'),sort=$('#company-sort');if(grid&&dirTable){let view='table';const rows=$$('.company-row',dirTable),cards=$$('.companycard',grid);const update=()=>{let q=(query?.value||'').trim().toLowerCase(),filter=f?.value||'all';let n=0;for(const el of rows){let ok=(filter==='all'||el.dataset.themes.split(' ').includes(filter))&&el.dataset.search.toLowerCase().includes(q);el.classList.toggle('hidden',!ok);if(ok)n++}for(const el of cards){let ok=(filter==='all'||el.dataset.themes.split(' ').includes(filter))&&el.dataset.search.toLowerCase().includes(q);el.classList.toggle('hidden',!ok)}let mode=sort?.value||'default';const sorter=(a,b)=>mode==='name'?a.dataset.ticker.localeCompare(b.dataset.ticker):mode==='default'?Number(a.dataset.order)-Number(b.dataset.order):Number(b.dataset[mode])-Number(a.dataset[mode]);rows.sort(sorter).forEach(r=>dirTable.tBodies[0].appendChild(r));cards.sort(sorter).forEach(c=>grid.appendChild(c));$('#company-count').textContent=n+' companies';$('#company-empty').classList.toggle('hidden',n>0);$('#company-table-view').classList.toggle('hidden',view!=='table'||!n);grid.classList.toggle('hidden',view!=='cards'||!n)};[f,query,sort].forEach(x=>x?.addEventListener('input',update));$$('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;$$('[data-view]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});update()}));update()}
const homeTable=$('#home-company-table');if(homeTable){const buttons=$$('[data-home-theme]');buttons.forEach(btn=>btn.addEventListener('click',()=>{let n=0;buttons.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',b===btn)});$$('.company-row',homeTable).forEach(r=>{const ok=btn.dataset.homeTheme==='all'||r.dataset.themes.split(' ').includes(btn.dataset.homeTheme);r.classList.toggle('hidden',!ok);if(ok)n++});$('#home-empty').classList.toggle('hidden',n!==0)}))}
const dg=$('#deal-grid');if(dg){const update=()=>{let q=($('#deal-query').value||'').toLowerCase(),filter=$('#deal-filter').value;let n=0;$$('[data-deal]',dg).forEach(el=>{let ok=el.dataset.deal.toLowerCase().includes(q)&&(filter==='all'||el.dataset.type===filter);el.classList.toggle('hidden',!ok);if(ok)n++});$('#deal-count').textContent=n+' selected disclosures';$('#deal-empty').classList.toggle('hidden',n>0)};['#deal-query','#deal-filter'].forEach(x=>$(x).addEventListener('input',update));update()}
function calc(){const val=id=>Number($(id)?.value), fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:1}):'—';if($('#materiality-result')){let r=val('#annual-revenue'),c=val('#contract-value'),y=val('#contract-years');$('#materiality-result').textContent=r>0&&c>=0?fmt(c/r*100)+'%':'—';$('#annualized').textContent=r>0&&y>0&&c>=0?fmt(c/y/r*100)+'% of annual revenue':'—'}if($('#runway-result')){let cash=val('#cash'),burn=val('#burn');$('#runway-result').textContent=cash>=0&&burn>0?fmt(cash/burn)+' quarters':'—'}if($('#cagr-result')){let a=val('#start'),b=val('#end'),y=val('#years');$('#cagr-result').textContent=a>0&&b>=0&&y>0?fmt((Math.pow(b/a,1/y)-1)*100)+'%':'—'}}
$$('.toolcard input').forEach(e=>e.addEventListener('input',calc));calc();
const compare=$('#compare-table');if(compare){const params=new URLSearchParams(location.search);for(const [key,id] of [['a','#compare-a'],['b','#compare-b']]){const t=params.get(key)?.toUpperCase();if(t&&catalog.some(c=>c.ticker===t))$(id).value=t}function update(){const a=catalog.find(c=>c.ticker===$('#compare-a').value),b=catalog.find(c=>c.ticker===$('#compare-b').value);if(!a||!b)return;const rows=[['Company',a.name,b.name],['Business role',a.role,b.role],['Fiscal period',a.period?a.period+' · '+a.end:'Not captured',b.period?b.period+' · '+b.end:'Not captured'],['Annual revenue',money(a.revenue,a.currency),money(b.revenue,b.currency)],['YoY growth',a.growth==null?'—':a.growth+'%',b.growth==null?'—':b.growth+'%'],['GAAP gross margin',a.margin==null?'—':a.margin+'%',b.margin==null?'—':b.margin+'%'],['Disclosed backlog',money(a.backlog,a.currency),money(b.backlog,b.currency)],['Source','Source','Source']];const body=$('tbody',compare);body.replaceChildren();for(const [label,x,y] of rows){let tr=document.createElement('tr');for(const [i,v] of [label,x,y].entries()){let c=document.createElement('td');if(label==='Source'&&i){let link=document.createElement('a');link.href=i===1?a.source:b.source;link.target='_blank';link.rel='noopener';link.textContent='Primary disclosure';c.append(link)}else c.textContent=v;tr.append(c)}body.append(tr)}$('#compare-note').textContent=a.currency===b.currency?'Periods and accounting definitions may still differ. Compare disclosed amounts, not market valuations.':'The companies report in different currencies. Values are displayed in the original reporting currency, not directly comparable.';$('#compare-th-a').textContent=a.ticker;$('#compare-th-b').textContent=b.ticker}$('#compare-a').addEventListener('change',update);$('#compare-b').addEventListener('change',update);update()}
// External chart provider is loaded only on explicit user action. Attribution remains visible.
function loadPriceChart(box) {
  const symbol=box.dataset.symbol,host=$('.chart-host',box),placeholder=$('.chart-placeholder',box);
  if(!/^(NASDAQ|NYSE|CBOE):[A-Z0-9.-]+$/.test(symbol)||!host)return;
  host.replaceChildren();host.classList.add('loaded');placeholder?.classList.add('hidden');
  const container=document.createElement('div');container.className='tradingview-widget-container';container.style.cssText='height:100%;width:100%';
  const widget=document.createElement('div');widget.className='tradingview-widget-container__widget';widget.style.cssText='height:calc(100% - 32px);width:100%';
  const credits=document.createElement('div');credits.className='tradingview-widget-copyright';
  const link=document.createElement('a');link.href='https://www.tradingview.com/symbols/'+symbol.replace(':','-')+'/';link.target='_blank';link.rel='noopener noreferrer';link.textContent=symbol.split(':')[1]+' chart by TradingView';credits.append(link);
  const script=document.createElement('script');script.src='https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';script.async=true;script.type='text/javascript';
  script.textContent=JSON.stringify({autosize:true,symbol,interval:'D',timezone:'Etc/UTC',theme:'light',style:'1',locale:'en',allow_symbol_change:false,withdateranges:true,hide_side_toolbar:false,calendar:false,support_host:'https://www.tradingview.com'});
  script.addEventListener('error',()=>{host.classList.remove('loaded');placeholder?.classList.remove('hidden');const p=$('p',placeholder);if(p)p.textContent='Chart provider unavailable in this browser. You can still open the chart directly.'});
  container.append(widget,credits,script);host.append(container);
}
$$('[data-load-chart]').forEach(b=>b.addEventListener('click',()=>loadPriceChart(b.closest('.market-chart'))));
function loadQuote(box){
 const symbol=box.dataset.quoteSymbol,host=$('.quote-host',box);
 if(!/^(NASDAQ|NYSE|CBOE):[A-Z0-9.-]+$/.test(symbol)||!host)return;
 host.replaceChildren();
 const container=document.createElement('div');container.className='tradingview-widget-container';
 const widget=document.createElement('div');widget.className='tradingview-widget-container__widget';
 const script=document.createElement('script');script.src='https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js';script.async=true;
 script.textContent=JSON.stringify({symbol,width:'100%',locale:'en',colorTheme:'light',isTransparent:false});
 const credit=$('.quote-credit',box);credit.href='https://www.tradingview.com/symbols/'+symbol.replace(':','-')+'/';credit.textContent='Open '+symbol.split(':')[1]+' on TradingView ↗';
 script.addEventListener('error',()=>{if(!container.isConnected)return;host.textContent='Quote provider unavailable in this browser. Open TradingView directly.'});
 container.append(widget,script);host.append(container);
}
$$('[data-quote-symbol]').forEach(box=>{if(!box.hasAttribute('data-quote-lazy'))loadQuote(box);$('[data-quote-refresh]',box).addEventListener('click',e=>{loadQuote(box);e.currentTarget.textContent='Refresh quote'})});
const ms=$('#market-symbol');let directoryRows=[];
function updateLicensedPrice(ticker){
 const host=$('#market-licensed-price');if(!host)return;
 const p=directoryRows.find(c=>c.ticker===ticker)?.price;host.replaceChildren();
 if(!p)return;
 const el=document.createElement('div');el.className='licensed-price';const b=document.createElement('b');b.textContent='$'+p.close.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 const label=document.createElement('span');label.textContent='Closing price · '+p.date+' · '+p.source;el.append(b,label);host.append(el);
}
if(ms){const box=$('.market-chart');ms.addEventListener('change',()=>{box.dataset.symbol=ms.value;const t=ms.value.split(':')[1],profile=$('#market-profile');profile.classList.toggle('hidden',!catalog.some(c=>c.ticker===t));profile.href=catalog.some(c=>c.ticker===t)?'/stocks/'+t.toLowerCase()+'/':'/stocks/';const p=$('.chart-placeholder',box);$('b',p).textContent=t+' historical price chart';$('a',p).href='https://www.tradingview.com/symbols/'+ms.value.replace(':','-')+'/';if($('.chart-host',box).classList.contains('loaded'))loadPriceChart(box);const quote=$('[data-quote-symbol]');quote.dataset.quoteSymbol=ms.value;loadQuote(quote);updateLicensedPrice(t)})}
const universeResults=$('#universe-results');
if(universeResults){
 let current=0;const perPage=20,query=$('#universe-query'),filter=$('#universe-filter'),previous=$('#universe-prev'),next=$('#universe-next'),count=$('#universe-count');
 const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 function selectSecurity(c){const value=c.exchange+':'+c.ticker;if(![...ms.options].some(o=>o.value===value))ms.add(new Option(c.ticker+' · '+c.name,value));ms.value=value;ms.dispatchEvent(new Event('change'));$('#market-quote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
 function render(){
  const q=query.value.trim().toLowerCase(),f=filter.value;
  const found=directoryRows.filter(c=>(f==='all'||c[f])&&[c.ticker,c.name,c.exchange].join(' ').toLowerCase().includes(q)).sort((a,b)=>q?(b.ticker.toLowerCase()===q)-(a.ticker.toLowerCase()===q)||(b.ticker.toLowerCase().startsWith(q))-(a.ticker.toLowerCase().startsWith(q)):0);
  const max=Math.max(0,Math.ceil(found.length/perPage)-1);current=Math.min(current,max);
  universeResults.replaceChildren();previous.disabled=current===0;next.disabled=current===max;
  count.textContent=found.length?((current*perPage+1)+'–'+Math.min(found.length,(current+1)*perPage)+' of '+found.length.toLocaleString()):'0 matches';
  if(!found.length){universeResults.append(node('p','empty','No matching securities.'));return;}
  for(const c of found.slice(current*perPage,(current+1)*perPage)){
   const row=node('div','universe-row');row.setAttribute('role','listitem');
   const brand=node('div','universe-brand'), logo=node('span','tickericon');logo.append(node('span','',c.ticker));
   if(c.logo&&/^\/assets\/logos\/[a-z0-9-]+\.(svg|png)$/.test(c.logo)){const img=node('img','brand-logo');img.alt='';img.width=48;img.height=48;img.loading='lazy';img.decoding='async';img.src=c.logo;img.addEventListener('error',()=>img.classList.add('hidden'));logo.append(img)}
   const labels=node('div','universe-label');labels.append(node('b','',c.ticker),node('small','',c.name));brand.append(logo,labels);
   const membership=node('div','universe-membership');membership.append(node('small','',c.exchange));if(c.sp500)membership.append(node('span','universe-tag','S&P 500'));if(c.nasdaq)membership.append(node('span','universe-tag','Nasdaq'));if(c.research)membership.append(node('span','universe-tag researched','Research'));
   const actions=node('div','universe-actions');if(c.research){const link=node('a','link','Research');link.href='/stocks/'+c.ticker.toLowerCase()+'/';actions.append(link)}
   if(c.price){const price=node('div','universe-close','$'+c.price.close.toFixed(2));price.append(node('small','',c.price.date));actions.append(price)}
   const button=node('button','btn secondary','Quote');button.type='button';button.setAttribute('aria-label','View '+c.ticker+' quote');button.addEventListener('click',()=>selectSecurity(c));actions.append(button);row.append(brand,membership,actions);universeResults.append(row);
  }
 }
 previous.addEventListener('click',()=>{current--;render()});next.addEventListener('click',()=>{current++;render()});[query,filter].forEach(el=>el.addEventListener('input',()=>{current=0;render()}));
 const params=new URLSearchParams(location.search);query.value=params.get('q')||'';
 getUniverse().then(rows=>{directoryRows=rows;render();const requested=params.get('ticker')?.toUpperCase();const c=rows.find(row=>row.ticker===requested);if(c)selectSecurity(c)}).catch(()=>{universeResults.textContent='Directory unavailable. Refresh this page to try again.';count.textContent='';previous.disabled=next.disabled=true;});
}
$$('.brand-logo').forEach(img=>{function fallback(){img.classList.add('hidden')}img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback()});
function filterRows({query,select,sort,rowSelector,filterKey,empty,table}) {
 const input=$(query),filter=$(select),sorting=sort?$(sort):null;
 if(!input||!filter)return;
 const rows=$$(rowSelector);const update=()=>{const q=input.value.trim().toLowerCase(),v=filter.value;let count=0;rows.forEach(row=>{const ok=row.dataset.search?.toLowerCase().includes(q)||row.dataset.discussion?.toLowerCase().includes(q);const visible=ok&&(v==='all'||row.dataset[filterKey]===v);row.classList.toggle('hidden',!visible);if(visible)count++});$(empty)?.classList.toggle('hidden',count!==0);
 if(sorting&&table){rows.sort((a,b)=>Number(b.dataset[sorting.value])-Number(a.dataset[sorting.value])).forEach(r=>$(table).append(r));}
 };[input,filter,sorting].forEach(x=>x?.addEventListener('input',update));update();
}
// Investor search works on both the overview and each manager profile.
{
 const query=$('#investor-query'),manager=$('#investor-filter'),move=$('#investor-movement'),sort=$('#investor-sort'),body=$('#holdings-table tbody');
 if(query&&body){
  const rows=$$('[data-investor-row]',body),initial=new URLSearchParams(location.search).get('q');
  if(initial)query.value=initial.slice(0,100);
  function update(){
   const q=query.value.trim().toLowerCase();let count=0;
   const ordered=[...rows].sort((a,b)=>{
    const key=sort.value;
    if(key.startsWith('delta')){
     const av=a.dataset.delta,bv=b.dataset.delta;
     if(av===''||bv==='')return av===''?(bv===''?0:1):-1;
     return key==='delta-asc'?Number(av)-Number(bv):Number(bv)-Number(av);
    }
    return Number(b.dataset[key])-Number(a.dataset[key]);
   });
   for(const row of ordered){
    const match=(!q||row.dataset.search.toLowerCase().includes(q))&&(!manager||manager.value==='all'||manager.value===row.dataset.manager)&&(move.value==='all'||move.value===row.dataset.movement);
    row.classList.toggle('hidden',!match);if(match)count++;body.append(row);
   }
   $('#investor-count').textContent=count+' of '+rows.length+' selected positions';
   $('#investor-empty').classList.toggle('hidden',count!==0);
  }
  query.addEventListener('input',update);[manager,move,sort].filter(Boolean).forEach(el=>el.addEventListener('change',update));
  $$('[data-investor-reset]').forEach(btn=>btn.addEventListener('click',()=>{query.value='';if(manager)manager.value='all';move.value='all';sort.value='value';update();query.focus()}));update();
 }
}
// Native horizontal scrolling preserves swipe, keyboard access and static links.
for(const carousel of $$('[data-company-carousel]')){
 const track=$('[data-carousel-track]',carousel),prev=$('[data-carousel-prev]',carousel),next=$('[data-carousel-next]',carousel),status=$('[data-carousel-status]',carousel),cards=[...track.children];
 function update(){
  const bounds=track.getBoundingClientRect();
  const visible=cards.map((c,i)=>({i,r:c.getBoundingClientRect()})).filter(({r})=>r.right>bounds.left+8&&r.left<bounds.right-8);
  status.textContent=visible.length?(visible[0].i+1)+'–'+(visible.at(-1).i+1)+' of '+cards.length:'';
  prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;
 }
 function move(dir){
  const gap=parseFloat(getComputedStyle(track).columnGap)||0,step=cards[0].getBoundingClientRect().width+gap;
  const page=Math.max(1,Math.floor((track.clientWidth+gap+1)/step));
  track.scrollBy({left:dir*step*page,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);update();
}
filterRows({query:'#filing-query',select:'#filing-form',rowSelector:'[data-filing-row]',filterKey:'form',empty:'#filing-empty'});
filterRows({query:'#community-query',select:'#community-platform',rowSelector:'[data-discussion]',filterKey:'platform',empty:'#community-empty'});
const platform=$('#community-platform');if(platform){const buttons=$$('[data-platform-filter]'),updateCount=()=>{$('#community-count').textContent=$$('[data-discussion]:not(.hidden)').length+' research notes'};buttons.forEach(b=>b.addEventListener('click',()=>{platform.value=b.dataset.platformFilter;buttons.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});platform.dispatchEvent(new Event('input'));updateCount()}));$('#community-query').addEventListener('input',updateCount);updateCount();}

async function copyText(btn,text){try{await navigator.clipboard.writeText(text);const old=btn.textContent;btn.textContent='Copied';setTimeout(()=>btn.textContent=old,1300)}catch{window.prompt('Copy this text:',text)}}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copyText(b,b.dataset.copy)));
$('#copy-watch-tickers')?.addEventListener('click',e=>copyText(e.currentTarget,saved.join(',')));
