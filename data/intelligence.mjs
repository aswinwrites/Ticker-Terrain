import {addedManagers} from './13f-expansion.mjs';
// Selected public Form 13F line items. Not full portfolios or current holdings.
// The dated primary information tables are the authority. Values are USD (nearest dollar).
const base='https://www.sec.gov/Archives/edgar/data/';
const sources=(cik,accession,table)=>({filing:base+cik+'/'+accession.replace(/-/g,'')+'/'+accession+'-index.html',table:base+cik+'/'+accession.replace(/-/g,'')+'/xslForm13F_X02/'+table});
const position=(ticker,issuer,cusip,shares,value,priorShares=null)=>({ticker,issuer,cusip,shares,value,priorShares});
export const managers=[
 {id:'tiger-global',name:'Tiger Global Management',cik:'1167483',period:'2026-09-30',filed:'2026-11-16',...sources('1167483','0000919574-26-008062','infotable.xml'),positions:[
 position('AMD','Advanced Micro Devices','007903107',674727,412770990),
 position('GOOGL','Alphabet Class A','02079K305',3349218,1152398929),
 position('AMZN','Amazon','023135106',9279060,2311877799),
 position('AMAT','Applied Materials','038222105',1201364,614353522),
 position('AVGO','Broadcom','11135F101',1754062,616009034),
 position('GEV','GE Vernova','36828A101',579294,550613154),
 position('LRCX','Lam Research','512807306',2193339,720533795),
 position('META','Meta Platforms','30303M102',2248337,1630449026),
 position('MSFT','Microsoft','594918104',2266913,1162699678),
 position('NVDA','NVIDIA','67066G104',12000000,2740560000),
 position('TSM','Taiwan Semiconductor Manufacturing ADR','874039100',3133924,1429664790),
 position('UBER','Uber Technologies','90353T100',151178,10357205)
 ]},
 {id:'ark-investment',name:'ARK Investment Management',cik:'1697748',period:'2026-09-30',filed:'2026-11-13',...sources('1697748','0001104659-26-126785','infotable.xml'),positions:[
 position('AVAV','AeroVironment','008073108',624362,88796764),
 position('GOOG','Alphabet Class C','02079K107',1022923,348550865),
 position('AMZN','Amazon','023135106',1697749,422994246),
 position('ISRG','Intuitive Surgical','46120E602',74399,30252865),
 position('IRDM','Iridium Communications','46269C102',79876,3826060),
 position('TER','Teradyne','880770102',646911,259353089),
 position('TSLA','Tesla','88160R101',3371681,1196306136)
 ]},

 {id:'berkshire-hathaway',name:'Berkshire Hathaway',cik:'1067983',period:'2026-09-30',filed:'2026-11-16',...sources('1067983','0001193125-26-463399','60471.xml'),positions:[
 position('AAPL','Apple','037833100',227917808,75901188420),
 position('AXP','American Express','025816109',151610700,46104813870),
 position('GOOGL','Alphabet Class A','02079K305',78791167,27110464741),
 position('GOOG','Alphabet Class C','02079K107',27188433,9264186660)
 ]},
 {id:'pershing-square',name:'Pershing Square Inc.',cik:'2026053',period:'2026-09-30',filed:'2026-11-16',...sources('2026053','0001172661-26-005427','infotable.xml'),previous:sources('2026053','0001172661-26-003790','infotable.xml'),previousPeriod:'2026-06-30',positions:[
 position('UBER','Uber Technologies','90353T100',34268279,2347719794,34326200),
 position('AMZN','Amazon','023135106',8505779,2119214838,8563857),
 position('MSFT','Microsoft','594918104',4064779,2084825149,6206730),
 position('META','Meta Platforms Class A','30303M102',2833299,2054651769,3196062),
 position('NFLX','Netflix','64110L106',15412744,1072418728,13081465),
 position('MA','Mastercard Class A','57636Q104',1888419,1041406426,2124646),
 position('V','Visa Class A','92826C839',2870720,1031535818,3270470)
 ]},
 {id:'appaloosa',name:'Appaloosa LP',cik:'1656456',period:'2026-09-30',filed:'2026-11-16',...sources('1656456','0001656456-26-000004','Form13FInfoTable.xml'),previous:sources('1656456','0001656456-26-000003','Form13FInfoTable.xml'),previousPeriod:'2026-06-30',positions:[
 position('MU','Micron Technology','595112103',1250000,1331387500),
 position('AMZN','Amazon','023135106',4475000,1114946250,5000000),
 position('META','Meta Platforms Class A','30303M102',525000,380719500),
 position('GOOG','Alphabet Class C','02079K107',1000000,340740000,1850000),
 position('LRCX','Lam Research','512807306',625000,205318750),
 position('ASML','ASML New York registry shares','N07059210',65000,117758550,50000),
 position('AMAT','Applied Materials','038222105',225000,115060500),
 position('CRWV','CoreWeave Class A','21873S108',1215000,105850800,1078248),
 position('MOD','Modine Manufacturing','607828100',282959,52969925),
 position('NRG','NRG Energy','629377508',1425000,136301250)
 ]},
 {id:'bridgewater',name:'Bridgewater Associates LP',cik:'1350694',period:'2026-09-30',filed:'2026-11-16',...sources('1350694','0001350694-26-000004','infotable.xml'),previous:sources('1350694','0001350694-26-000003','infotable.xml'),previousPeriod:'2026-06-30',positions:[
 position('AMD','Advanced Micro Devices','007903107',491337,300580323),
 position('TXG','10x Genomics Class A','88025U109',116482,10525314,13375),
 position('MOD','Modine Manufacturing','607828100',null,null)
 ].filter(x=>x.shares!==null)},
 ...addedManagers
];
export const discussions=[
 {id:'nvda-replacement-cycle',platform:'Reddit',community:'r/NvidiaStock',date:'2026-12-29',ticker:'NVDA',title:'What happens when an accelerator buildout becomes a replacement cycle?',take:'A community forecast focuses on production ramp, replacement demand and customer financing. This is a model from an individual, not company guidance.',check:'Check accelerator shipments, product mix, financing exposure and free cash flow in disclosed results. Do not treat a community revenue forecast as a forecast from NVIDIA.',url:'https://www.reddit.com/r/NvidiaStock/comments/1yw5cvy/nvidia_20272030_forecasts_what_the_rubin_ramp/'},
 {id:'rklb-backlog-cash',platform:'Reddit',community:'r/ValueInvesting',date:'2026-12-28',ticker:'RKLB',title:'Can space-systems backlog turn into durable cash generation?',take:'A discussion asks how Rocket Lab converts its development spending and contract pipeline into profitability while competing against larger launch providers.',check:'Separate launch economics from space-systems revenue; look for backlog conversion, capex, cash use and program milestones.',url:'https://www.reddit.com/r/ValueInvesting/comments/1yvba5b/rocketlab_rklb_investors_what_is_your_thesis/'},
 {id:'ai-capex-payback',platform:'Reddit',community:'r/stocks',date:null,ticker:'NVDA',title:'AI demand versus AI returns on capital',take:'The thread distinguishes strong infrastructure orders from the question of whether buyers earn acceptable economic returns on that spending.',check:'Compare hyperscaler capital expenditure, operating cash flow and cloud segment results. Power availability and financing structures are separate constraints.',url:'https://www.reddit.com/r/stocks/comments/1ym04rb/with_ai_stocks_selling_off_what_are_you_actually/'},
 {id:'ai-capex-growth',platform:'Reddit',community:'r/stocks',date:'2026-12-03',ticker:'NVDA',title:'Slower capex growth is not necessarily a capex cut',take:'The discussion raises the distinction between a slowdown in growth and a decline in actual dollars spent. The implications for suppliers are very different.',check:'Compare year-over-year cash capital expenditures and management guidance across major cloud buyers; distinguish actuals from forecasts.',url:'https://www.reddit.com/r/stocks/comments/1ybu40v/apollo_peak_growth_in_ai_capex_may_be_behind_us/'},
 {id:'oral-glp1',platform:'Reddit',community:'r/ValueInvesting',date:'2026-12-20',ticker:'NVO',title:'Does the oral GLP-1 market change the distribution game?',take:'The thread considers competition and adoption across oral and injectable products. Distribution and payer coverage may matter as much as the product format.',check:'Review reported product sales, regulatory labels, disclosed trial results and payer arrangements. Do not infer clinical outcomes from investor discussion.',url:'https://www.reddit.com/r/ValueInvesting/comments/1ypfjiz/what_if_glp1s_become_the_next_cocacola_vs_pepsi/'},
 {id:'tesla-autonomy-operations',platform:'Reddit',community:'r/RealTesla',date:'2026-12-28',ticker:'TSLA',title:'The operational questions behind autonomous ride-hailing',take:'A recurring Tesla discussion offers a starting point for evaluating autonomy and the competitive landscape rather than assuming a financial outcome.',check:'Look for verifiable commercial operations, authorization, utilization, costs and disclosed revenue. Separate operating facts from expectations.',url:'https://www.reddit.com/r/RealTesla/comments/1yvhxr9/tsla_terathread_for_the_week_of_dec_28/'},
 {id:'neocloud-funding',platform:'Hacker News',community:'Hacker News · related sector discussion',date:null,ticker:'CRWV',title:'Can neoclouds finance contracted capacity?',take:'A broader technology discussion highlights the financing and revenue questions around AI infrastructure. This is a sector research prompt, not a claim about a particular issuer.',check:'Track financing terms, capital expenditure, customer concentration and conditions attached to capacity commitments.',url:'https://news.ycombinator.com/item?id=50760716'},
 {id:'power-grid-capacity',platform:'Hacker News',community:'Hacker News · related sector discussion',date:null,ticker:'CEG',title:'How much AI capacity can the power grid actually deliver?',take:'A related grid discussion raises infrastructure bottlenecks and the difference between proposed projects and usable power capacity.',check:'Compare utility and regulator disclosures with company capacity schedules and interconnection milestones.',url:'https://news.ycombinator.com/item?id=51079332'},
 {id:'oracle-financing',platform:'X topic',community:'X topic summary',date:null,ticker:'ORCL',title:'Debt funding and AI infrastructure economics',take:'This X topic summary discusses the financing side of Oracle’s cloud buildout. It is a platform-generated summary of debate, not a verified individual post.',check:'Use Oracle SEC filings to check liabilities, cash flows, committed spending and customer concentration. No numerical claims from the social feed are repeated here.',url:'https://x.com/i/trending/2038067717136118123'}
];
export const sourceLinks=[
 ['SEC EDGAR submissions and XBRL','Company filings, annual/quarterly financials, issuer IDs','https://www.sec.gov/search-filings/edgar-application-programming-interfaces','Free public data','Daily filings; curated metrics'],
 ['SEC Form 13F datasets','Institutional holdings as reported','https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets','Free public data','Quarterly, individual filings earlier'],
 ['USAspending','Federal award and obligation records','https://api.usaspending.gov/','Free public data','Daily candidate review'],
 ['ClinicalTrials.gov','Study status, enrollment and trial milestones','https://clinicaltrials.gov/data-api/api','Free public API','Daily candidate review; sponsor matching'],
 ['openFDA Drugs@FDA','Approved drug products and regulatory records','https://open.fda.gov/apis/drug/drugsfda/','Free government API','Daily weekday updates'],
 ['TradingView widgets','Hosted stock charts and historical prices','https://www.tradingview.com/widget-docs/getting-started/','Free hosted widgets with attribution','On-demand; data delay varies'],
 ['Massive','US stocks, EOD and history','https://massive.com/pricing','Free individual trial: 5 requests/min, 2 years history','Evaluate privately; not public redistribution'],
 ['Alpha Vantage','Stock prices/history, fundamentals','https://www.alphavantage.co/premium/','Free: 25 requests/day; premium feeds separate','Private evaluation, public display needs rights'],
 ['Twelve Data','Historical and market quotes','https://twelvedata.com/pricing-business','Free evaluation: 8/min, 800/day; not commercial use','Do not publish unlicensed data'],
 ['Finnhub','Market and company data','https://finnhub.io/pricing','Free personal use, 60 calls/min','Private research; commercial licensing required'],
 ['Logo.dev','Ticker symbol logos','https://www.logo.dev/products/stock-ticker-logos','Free with attribution and publishable key','Optional configuration'],
 ['Reddit and X','Community discussions','https://redditinc.com/policies/data-api-terms','Manual curated links; X API is paid','Editorial review, never scrape'],
 ['Google Sheets','User-owned watchlists and dataset imports','https://support.google.com/docs/answer/3093281','Free spreadsheet; price formulas for eligible personal use','User-managed; no market-data redistribution']
];
