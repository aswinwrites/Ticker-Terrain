// Reviewed annual figures (millions of the stated reporting currency).
// Growth is calculated from the comparable prior annual period, rounded to 1 decimal.
const annual=(period,end,currency,revenue,prior,margin,source,extra={})=>({period,end,currency,revenue,growth:Math.round((revenue/prior-1)*1000)/10,margin,source,sourceLabel:'Official annual results or annual report',...extra});
export const fundamentals={
 AVGO:annual('FY2026','2026-11-01','USD',106531,63887,null,'https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announces-fourth-quarter-and-fiscal-year-2026',{segments:[['Semiconductor solutions',74897],['Infrastructure software',31634]]}),
 MU:annual('FY2026','2026-09-03','USD',133188,37378,80.7,'https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/'),
 TSM:annual('FY2025','2025-12-31','TWD',3809054.272,2894307.699,59.9,'https://investor.tsmc.com/static/annualReports/2025/english/index.html'),
 TSLA:annual('FY2025','2025-12-31','USD',94827,97690,18.0,'https://ir.tesla.com/_flysystem/s3/sec/000162828026003952/tsla-20251231-gen.pdf#page=53',{segments:[['Automotive',69526],['Energy generation and storage',12771],['Services and other',12530]]}),
 AMZN:annual('FY2025','2025-12-31','USD',716924,637959,null,'https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-Fourth-Quarter-Results/default.aspx',{sourceLabel:'Official FY2025 results',segments:[['North America',426305],['International',161894],['AWS',128725]]}),
 GOOGL:annual('FY2025','2025-12-31','USD',402836,350018,59.7,'https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/goog-20251231.htm',{sourceLabel:'Alphabet 10-K'}),
 META:annual('FY2025','2025-12-31','USD',200966,164501,82.0,'https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Fourth-Quarter-and-Full-Year-2025-Results/default.aspx'),
 LLY:annual('FY2025','2025-12-31','USD',65179,45043,83.0,'https://investor.lilly.com/static-files/0d64699c-0cc7-490e-9152-b2ba1de08634#page=57'),
 NVO:annual('FY2025','2025-12-31','DKK',309064,290403,81.0,'https://www.novonordisk.com/content/dam/nncorp/global/en/investors/pdfs/financial-results/2026/Q4-2025-investor-presentation-4Feb.pdf#page=16'),
 TER:annual('FY2025','2025-12-31','USD',3190.024,2819.880,58.2,'https://investors.teradyne.com/sec-filings/all-sec-filings/content/0001193125-26-127510/0001193125-26-127510.pdf#page=51')
};
