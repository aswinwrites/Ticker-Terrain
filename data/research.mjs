// Source-reviewed editorial research. Citation numbers are 1-based and refer to each article's sources.
// Metrics are dated as reported; this is business research, not a ranking or an investment recommendation.
const published='2026-12-30';
const s=(label,url)=>({label,url});
const p=(text,...refs)=>({text,refs});
const section=(heading,...paragraphs)=>({heading,paragraphs});
export const researchArticles=[
{
 id:'publicly-traded-physical-ai-robotics-companies',
 title:'Physical AI and robotics stocks: 5 companies across the value chain',
 desc:'Understand physical AI through NVIDIA, Teradyne, Cognex, Symbotic and Rockwell: robotics software, machine vision, industrial automation and warehouse systems.',
 tag:'Physical AI',published,theme:'robotics',tickers:['NVDA','TER','CGNX','SYM','ROK'],
 takeaway:'A robot is not a single product category. Public companies monetize the intelligence layer, perception, motion and deployment in different ways. Robotics-specific revenue is not interchangeable with total company revenue.',
 sources:[
  s('NVIDIA — physical AI and robotics ecosystem announcement, March 16, 2026','https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-and-Global-Robotics-Leaders-Take-Physical-AI-to-the-Real-World/'),
  s('NVIDIA — fourth quarter and fiscal 2026 financial results','https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Fourth-Quarter-and-Fiscal-2026/'),
  s('Teradyne — fiscal 2025 Form 10-K (segments and robotics products)','https://www.sec.gov/Archives/edgar/data/97210/000119312526059002/ter-20251231.htm'),
  s('Cognex — third quarter 2026 results, November 4, 2026','https://investor.cognex.com/2026-11-04-Cognex-Reports-Third-Quarter-2026-Results'),
  s('Symbotic — fiscal 2026 results, November 23, 2026','https://ir.symbotic.com/news-releases/news-release-details/symbotic-reports-fourth-quarter-and-fiscal-year-2026-results'),
  s('Rockwell Automation — FY2026 segment reporting','https://www.sec.gov/Archives/edgar/data/1024478/000102447826000048/R30.htm')
 ],
 sections:[
 section('What is physical AI?',
  p('Physical AI describes systems that use sensors to understand a real environment, make decisions and act through machines. A warehouse robot has to locate goods, plan movement and handle uncertainty. Unlike a chatbot, a mistake can damage inventory or stop production. This is why simulation, safety, uptime and integration matter alongside model performance.'),
  p('The publicly traded ecosystem is wider than humanoid robots. It includes training infrastructure, perception hardware, control systems, robot manufacturers and the companies combining those components into operating systems. The five US-listed companies below represent distinct business models, not a ranked portfolio.')),
 {heading:'Five companies and what they sell',paragraphs:[p('The useful way to compare these companies is by what customers pay for, rather than by whether the company uses the word AI in a presentation.')],table:{columns:['Company','Role in physical AI','Financial or operating evidence'],rows:[
 ['NVDA','Compute and simulation; Isaac and Cosmos tools','FY2026 automotive revenue $2.3B; not a robotics-only metric. [2]'],
 ['TER','Collaborative arms and autonomous mobile robots','FY2025 robotics revenue $308.3M; 10% of total revenue. [3]'],
 ['CGNX','Machine vision for identification and inspection','Q3 2026 total revenue $313M, up 13% year on year. [4]'],
 ['SYM','Warehouse automation systems and software','FY2026 total revenue $2.8B, up 25% year on year. [5]'],
 ['ROK','Factory control, software and integration','Industrial automation exposure; no separate physical-AI revenue used here. [6]']
 ]}},
 section('NVIDIA: the intelligence layer',
  p('NVIDIA is building more than chips for robots. At GTC in March 2026 it described simulation tools, physical-world models and partnerships with industrial robotics companies. Training and validating a robot in a simulator can reduce how much testing must occur in the physical environment, although it cannot eliminate the need for real-world validation.',1),
  p('The commercial distinction is important: NVIDIA reported $193.7B in FY2026 data-center revenue and $2.3B in automotive revenue. Neither figure tells us what the company earned specifically from humanoids. Ecosystem adoption is evidence of a technical opportunity, not a disclosed purchase commitment.',2)),
 section('Teradyne, Cognex and Rockwell: the factory layer',
  p('Teradyne owns Universal Robots, which sells collaborative arms, and Mobile Industrial Robots, which supplies autonomous mobile robots. Its FY2025 robotics segment declined 15.5% year on year even while semiconductor test revenue rose. Roughly 79% of total group revenue came from semiconductor test. Treating the whole company as a pure robotics business would badly distort the analysis.',3),
  p('Cognex provides machine vision: identifying, inspecting and positioning objects is valuable even when the machine is not humanoid. Rockwell provides the broader control and automation environment in which equipment must operate. For these businesses, the link between deployments and financial results depends on factory spending, device content, software and service mix.',4,6)),
 section('Symbotic: the deployment layer',
  p('Symbotic sells a complete warehouse automation system rather than only a sensor or chip. Its FY2026 results reported $2.8B in revenue and $133M in GAAP net income. The financial model is tied to installation schedules, system acceptance and customer rollout decisions; a successful pilot alone does not represent immediate revenue across an entire distribution network.',5)),
 section('How to tell a real commercial rollout from a prototype',
  p('Separate demonstrations from signed commitments and deployed systems. Useful evidence includes installed units, repeat orders, customer concentration, project milestones and revenue recognition. Compare the relevant segment rather than group-wide sales. If the company does not disclose a robotics revenue line, write that down instead of estimating one from publicity.'),
  p('The next layer of research is whether robots solve a costly repetitive activity at a customer-designated service level. A technical breakthrough matters commercially only when customers can deploy and operate it economically.'))
 ],related:['ai-data-center-cooling-companies','ai-networking-arista-broadcom-nvidia']
},
{
 id:'ai-data-center-cooling-companies',
 title:'AI data center cooling companies: Vertiv, Modexus and Eaton explained',
 desc:'How liquid cooling, chillers, thermal management and electrical equipment fit together, with a dated comparison of Vertiv, Modexus (formerly Modine) and Eaton.',
 tag:'AI infrastructure',published,theme:'ai-infrastructure',tickers:['VRT','MOD','ETN'],
 takeaway:'Compute density creates a heat-removal problem as well as an electricity-delivery problem. Vertiv, Modexus and Eaton operate in overlapping but different parts of the infrastructure stack.',
 sources:[
  s('Vertiv — FY2025 earnings release and backlog','https://investors.vertiv.com/news/news-details/2026/Vertiv-Reports-Strong-Fourth-Quarter-with-Organic-Orders-Growth-of-252-and-Diluted-EPS-Growth-of-200-Adjusted-Diluted-EPS-37/'),
  s('Vertiv — 2025 Form 10-K, business and annual revenue','https://www.sec.gov/Archives/edgar/data/1674101/000167410126000008/vrt-20251231.htm'),
  s('Modine — fiscal 2027 second-quarter results (quarter ended September 30, 2026)','https://investors.modine.com/news/news-details/2026/Modine-Reports-Second-Quarter-Fiscal-2027-Results/default.aspx'),
  s('Modexus — corporate name change, November 16, 2026','https://investors.modine.com/news/news-details/2026/Shareholders-Approve-Corporate-Name-Change-to-Modexus-Solutions-Marking-the-Next-Chapter-as-a-Premier-Diversified-Thermal-Management-Company-2026-VpTu6WuGPt/default.aspx'),
  s('Modexus and Samsung — definitive acquisition agreement, December 8, 2026','https://investors.modine.com/news/news-details/2026/Modexus-Solutions-and-Samsung-Announce-Definitive-Agreement-for-Samsung-to-Acquire-Modexus-for-267-35-Per-Share-in-Cash/'),
  s('Eaton — third-quarter 2026 financial results','https://www.eaton.com/in/en-us/company/news-insights/news-releases/2026/eaton-reports-record-third-quarter-2026-results.html')
 ],
 sections:[
 section('Why AI data centers need a different cooling system',
  p('The electricity consumed by a server ultimately becomes heat that must be removed. When more accelerators are installed in a rack, the heat load can become difficult to handle with air alone. A direct-to-chip liquid loop can carry heat away from processors; heat exchangers and facility cooling systems then move that heat outside the building. Air cooling may remain useful for other components. Liquid cooling does not make the heat disappear.'),
  p('This produces multiple commercial layers: components inside the server, coolant distribution equipment, building-scale thermal systems, power conditioning and service. Equipment sales can happen during construction while service revenue can recur over the equipment’s operating life.')),
 {heading:'Three businesses compared',paragraphs:[p('These selected reported metrics use different dates and scopes. They do not represent comparable cooling-only revenue.')],table:{columns:['Company','Business exposure','Evidence from disclosures'],rows:[
 ['VRT','Integrated power, thermal systems and services','FY2025 sales $10.23B; December 2025 backlog $15B. [1–2]'],
 ['MOD','Thermal systems; data centers and commercial HVAC','Fiscal Q2 2027 sales $994.4M, up 35% year on year, before the October spin-off took effect. [3–4]'],
 ['ETN','Electrical distribution, protection and power management','Q3 2026 company sales grew 28%; Electrical segment backlog up 46% year on year. [6]']
 ]}},
 section('Vertiv: infrastructure for an operating facility',
  p('Vertiv combines power, thermal management and services for critical infrastructure. Its FY2025 annual results put backlog at $15B and annual net sales at about $10.23B. The ratio is roughly 1.47 times annual sales, which gives a sense of scale but does not tell us when orders will turn into recognized sales. Contract timing, capacity and cancellations still matter. The backlog also covers more than cooling equipment.',1,2),
  p('Integrated equipment and maintenance can span the life of a facility. Procurement decisions may depend on energy efficiency, uptime, compatibility and access to spare parts, rather than solely the upfront equipment price.')),
 section('Modexus (formerly Modine): an important corporate change',
  p('Modine Manufacturing changed its corporate name to Modexus Solutions in November 2026 after the October separation of its Performance Technologies operation. Its MOD trading symbol remained unchanged. The transformation shifted the business mix toward thermal systems, including data centers and commercial HVAC. Historical consolidated revenue before the separation should not be treated as the new company’s continuing-business revenue.',3,4),
  p('On December 8, 2026, Modexus and Samsung announced a definitive cash acquisition agreement valuing the target’s equity at approximately $14.5B. It was a proposed transaction, subject to shareholder and regulatory approvals. The source anticipated a mid-2027 closing; that is an expectation, not a completed acquisition or a guaranteed outcome.',5)),
 section('Eaton: the electrical side of the same buildout',
  p('Cooling equipment needs electrical capacity, dependable distribution and appropriate protection. Eaton sells equipment that helps manage and distribute power. Its Q3 2026 release showed total electrical backlog up 46% from the prior year; broader industrial and utility demand also affects these figures. It would be misleading to label all electrical orders as AI data-center cooling sales.',6)),
 section('What the financial disclosures cannot tell you',
  p('The most informative future disclosures separate cooling from power, bookings from deliveries, and organic growth from acquisitions. A growing order book can require additional inventory, manufacturing capacity and working capital. When a facility changes cooling architecture, the individual component mix and vendor opportunity can change too. Company-wide sales alone do not establish a supplier’s market share.'))
 ],related:['ai-data-center-power-companies','ai-networking-arista-broadcom-nvidia']
},
{
 id:'ai-networking-arista-broadcom-nvidia',
 title:'Arista vs Broadcom vs NVIDIA: who sells what in AI networking?',
 desc:'A comparison of Arista switches, Broadcom networking silicon and NVIDIA accelerator fabrics, with financial evidence from 2026 disclosures.',
 tag:'Semiconductors',published,theme:'ai-infrastructure',tickers:['ANET','AVGO','NVDA'],
 takeaway:'AI networking is a stack, not a single product market. Arista sells network systems, Broadcom sells semiconductor products and custom silicon, and NVIDIA combines accelerators with networking platforms.',
 sources:[
  s('Arista — FY2025 financial results','https://investors.arista.com/Communications/Press-Releases-and-Events/Press-Release-Detail/2026/Arista-Networks-Inc--Reports-Fourth-Quarter-and-Year-End-2025-Financial-Results/default.aspx'),
  s('Arista — Q3 2026 financial results and scale-up / scale-out architecture announcement','https://investors.arista.com/Communications/Press-Releases-and-Events/Press-Release-Detail/2026/Arista-Networks-Inc--Reports-Third-Quarter-2026-Financial-Results/'),
  s('Broadcom — fiscal 2026 Form 10-K, December 16, 2026','https://investors.broadcom.com/static-files/eb060c5e-fb54-4e4f-b7eb-635123acbd29'),
  s('Broadcom — fiscal 2026 fourth-quarter financial results','https://investors.broadcom.com/node/64871/pdf'),
  s('NVIDIA — fiscal 2026 results and networking platforms','https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Fourth-Quarter-and-Fiscal-2026/')
 ],
 sections:[
 section('Why networks matter to an AI cluster',
  p('A large language model can be trained across many accelerators. Those processors must exchange intermediate results, rather than work independently. If data movement is too slow or unreliable, expensive compute can sit idle. Networks therefore influence how much useful work a collection of accelerators can complete.'),
  p('Scale-up usually describes tight communication within a compute system or group of accelerators. Scale-out connects many such systems across a larger cluster. The boundaries are evolving as rack-scale designs become more integrated. AI networking includes cables, optical and electrical links, switching silicon, complete switches and the software that operates them.')),
 {heading:'Arista, Broadcom and NVIDIA compared',paragraphs:[p('The companies participate at different layers. The disclosed figures below are deliberately labeled by business scope rather than compared as networking market share.')],table:{columns:['Company','What customers pay for','Reported example'],rows:[
 ['ANET','Switching and routing platforms, network software and support','FY2025 total revenue $9.006B; Q3 2026 $3.66B. [1–2]'],
 ['AVGO','Networking semiconductor products, custom accelerators and enterprise software','Fiscal Q4 2026 AI semiconductor revenue $22.3B (not pure networking). [3–4]'],
 ['NVDA','Accelerator platforms and associated networking systems','FY2026 data-center revenue $193.7B (includes compute). [5]']
 ]}},
 section('Arista: networks as a complete system',
  p('A network operator needs a switch plus the operating software, management features and support needed to run it. Arista sells complete platforms for large data-center and enterprise networks. Its Q3 2026 total sales grew 58.5% year on year to $3.66B, after FY2025 revenue of $9.006B. Other markets contribute too; this is not a standalone measure of AI sales.',1,2),
  p('Arista disclosed an open architecture collaboration with companies including AMD, Broadcom, Meta and Microsoft in its Q3 2026 release. A collaboration on architecture is evidence of participation in the ecosystem, not necessarily a disclosed exclusive supply contract or a known revenue amount.',2)),
 section('Broadcom: semiconductor content across systems',
  p('Broadcom supplies chips and related platforms used in networking equipment, as well as customer-specific AI accelerators and infrastructure software. Its December 2026 Form 10-K attributed semiconductor growth to strong demand for custom AI accelerators and AI networking. In fiscal Q4 2026 the company reported $22.3B in AI semiconductor revenue. The disclosed figure combines categories that should not be assigned wholly to switch silicon.',3,4),
  p('A silicon supplier can benefit from more chips or higher-value silicon in each network. Its relationship with a systems vendor can be complementary even when both companies show up in the same thematic comparison.')),
 section('NVIDIA: the integrated accelerator ecosystem',
  p('NVIDIA sells GPU-centered computing platforms together with networking technology. In its FY2026 results the company reported $193.7B of data-center revenue. That figure reflects a broader set of compute and networking products; presenting it as a networking-only figure would vastly overstate the directly comparable revenue.',5),
  p('The integrated approach can simplify procurement and optimization for some customers. Other customers may prioritize open Ethernet standards, interoperable equipment or separate purchasing decisions. The two designs can coexist across deployments.')),
 section('What to compare next',
  p('The relevant evidence is adoption of faster links, port shipments, silicon content, customer concentration and how much of sales is actually attributed to AI network products. Only compare identical financial categories and periods. Avoid adding the revenue of systems vendors and component vendors as if they represent independent portions of end-customer spend: components may sit inside the systems being sold.'))
 ],related:['ai-data-center-cooling-companies','publicly-traded-physical-ai-robotics-companies']
},
{
 id:'ai-data-center-power-companies',
 title:'AI data center power companies: who generates and delivers the electricity?',
 desc:'Follow the electricity value chain from Constellation Energy power contracts to GE Vernova turbines and grid equipment, Eaton distribution and Vertiv infrastructure.',
 tag:'Energy infrastructure',published,theme:'energy',tickers:['CEG','GEV','ETN','VRT'],
 takeaway:'Electricity demand can create business for generators, equipment makers and facility suppliers, but the timing, capital intensity and economics are different at every layer.',
 sources:[
  s('Constellation Energy — fiscal 2025 Form 10-K, nuclear output and power agreement','https://investors.constellationenergy.com/static-files/8d46f4dc-04f9-4916-aa5d-e12bd5c45aa7'),
  s('Constellation Energy — full-year 2025 results and Calpine acquisition context','https://investors.constellationenergy.com/static-files/3d52a2dd-4d08-4e61-a03e-20c1a7b22a77'),
  s('GE Vernova — third-quarter 2026 financial results, October 28, 2026','https://www.gevernova.com/news/ge-vernova-reports-strong-third-quarter-2026-financial-performance'),
  s('Eaton — Q3 2026 financial results','https://www.eaton.com/in/en-us/company/news-insights/news-releases/2026/eaton-reports-record-third-quarter-2026-results.html'),
  s('Vertiv — FY2025 Form 10-K','https://www.sec.gov/Archives/edgar/data/1674101/000167410126000008/vrt-20251231.htm')
 ],
 sections:[
 section('Why power is more than a utility bill',
  p('A data center is not simply a room with computers. It needs a dependable connection to an electricity supply, sufficient grid capacity, internal power distribution, backup equipment and cooling. Even with an available generation source, a constrained transformer or delayed grid connection can make a facility unusable.'),
  p('One way to understand the commercial opportunity is to follow electricity from the generating asset to the rack. Different organizations pay for different equipment, and each layer may be exposed to demand beyond AI.')),
 {heading:'The electricity value chain',paragraphs:[p('The companies below represent four different revenue models. This map is illustrative; it does not claim that each company sells to the others.')],table:{columns:['Company','Role','How the business earns revenue'],rows:[
 ['CEG','Generate and supply power','Electricity contracts, market sales and commercial energy business. [1–2]'],
 ['GEV','Power generation and grid equipment','Turbines, grid technologies and equipment services. [3]'],
 ['ETN','Electrical distribution and protection','Electrical equipment for utilities and facilities. [4]'],
 ['VRT','Facility-level critical infrastructure','Power systems, cooling, installation and maintenance. [5]']
 ]}},
 section('Constellation: generation assets and power agreements',
  p('A power purchase agreement (PPA) can link a buyer to an electricity supplier over an extended period. Constellation’s 2025 Form 10-K identifies a 20-year Microsoft agreement that supports the planned restart of the former Three Mile Island Unit 1, renamed the Crane Clean Energy Center. The report describes approximately 22 GW of nuclear generating capacity and 183 TWh of nuclear generation during 2025.',1),
  p('Power capacity is measured in watts; energy delivered is measured in watt-hours. A hypothetical 100 MW facility running at a constant full 100 MW load for 8,760 hours would use 876 GWh a year, before accounting for downtime or changes in load. Nameplate capacity is not the same as actual annual generation. The economics of a PPA depend on contract terms, availability and operating costs.'),
  p('Constellation also reported adding Calpine to its portfolio around the start of 2026. That matters when interpreting future results: changes in generation mix and business perimeter may affect comparisons with older disclosures.',2)),
 section('GE Vernova: equipment and service rather than electricity sales',
  p('GE Vernova’s third-quarter 2026 disclosure reported $29B in orders, $12.6B in revenue and a $197B total equipment-and-services backlog. It also reported 122 GW combining gas power equipment backlog and slot reservation agreements. That last number is not the company’s own electricity generation, nor does it mean every reservation is already a delivered turbine. These figures cover a broader power and electrification business, not AI-specific orders.',3)),
 section('Eaton and Vertiv: electricity still needs to reach the rack',
  p('Electrical distribution and facility equipment are distinct from generation. Eaton’s Q3 2026 release showed its electrical backlog growing 46% year on year across its electrical business. Vertiv’s annual filing, meanwhile, describes critical power and thermal equipment sold into digital infrastructure. Fault protection, backup systems and facility service can be necessary even when grid supply is ample.',4,5)),
 section('The bottleneck matters more than the headline megawatts',
  p('A signed contract, interconnection agreement, commissioned generating unit and operating data center are different milestones. Delays can shift when a generator sells electricity, when an equipment vendor delivers hardware and when a facility supplier recognizes project revenue. Watch each layer’s own measures: plant availability and contracted volumes, equipment orders and delivery schedules, or capacity and service utilization. Avoid assuming the full value of corporate power agreements translates into immediate recognized sales.'))
 ],related:['ai-data-center-cooling-companies','ai-networking-arista-broadcom-nvidia','contract-value-vs-revenue']
},
{
 id:'how-to-read-13f-filings',
 title:'How to read a 13F filing: institutional holdings, share changes and limitations',
 desc:'Learn what SEC Form 13F reveals, its filing deadlines, how to calculate quarter-over-quarter share changes, and why reported holdings are not live trades.',
 tag:'Investor research',published,theme:null,tickers:[],
 takeaway:'A 13F is a dated regulatory disclosure. It describes certain positions at quarter-end, not what a manager is buying today or the complete economics of that manager’s portfolio.',
 sources:[
  s('SEC — frequently asked questions about Form 13F, reporting threshold, dates and limitations','https://www.sec.gov/rules-regulations/staff-guidance/frequently-asked-questions-about-form-13f'),
  s('SEC — Form 13F and information-table instructions','https://www.sec.gov/about/forms/form13f.pdf'),
  s('SEC — Form 13F public data sets','https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets'),
  s('Gates Foundation Trust — Q2 2026 original information table','https://www.sec.gov/Archives/edgar/data/1166559/000110465926097175/xslForm13F_X02/infotable.xml'),
  s('Gates Foundation Trust — Q3 2026 original information table','https://www.sec.gov/Archives/edgar/data/1166559/000110465926128337/xslForm13F_X02/infotable.xml')
 ],
 sections:[
 section('Who files Form 13F and when?',
  p('Institutional investment managers that meet the applicable threshold of $100 million in Section 13(f) securities under SEC rules generally have a quarterly reporting obligation. The threshold is based on qualifying securities over which the manager exercises investment discretion, not a simple measure of its total assets. Reports are generally due within 45 days after the quarter ends, with deadline adjustments for weekends and holidays.',1),
  p('The important distinction is the report period versus the filing date. A September 30 report filed in November describes positions as of September 30. An investor reading the filing later cannot assume those positions have remained unchanged since then.')),
 {heading:'Understanding the information table',paragraphs:[p('The SEC provides both original filings and standardized data sets. Each information-table entry identifies a security and the reported amount. Match the security and share class before comparing across quarters.',2,3)],table:{columns:['Field','Interpretation'],rows:[['Issuer / class / CUSIP','Identify the particular security; multiple share classes may exist.'],['Market value','Fair market value as of the final trading day of the reporting period, rounded to dollars under current instructions.'],['Number of shares / principal amount','Distinguish share positions from other reported instruments.'],['Put / call and discretion','Options and reporting arrangements affect interpretation.'],['Reporting period','Date to which the holdings apply, rather than the disclosure date.']]}},
 section('A worked example: shares versus market value',
  p('Gates Foundation Trust reported 14,689,844 Berkshire Hathaway Class B shares in its Q2 2026 information table and 12,449,307 in Q3 2026. Comparing the same CUSIP, 084670702, produces a decline of 2,240,537 reported shares. The quarter-over-quarter share change is (12,449,307 ÷ 14,689,844 − 1) × 100, or approximately −15.3%.',4,5),
  p('The Q3 filing reported market value of approximately $6.20B for that line item. A change in reported dollar value can be caused by changes in market prices, share quantities or both. These two snapshots cannot establish the exact price, date, reason or nature of any underlying transaction.',5)),
 section('What cannot be concluded from a 13F?',
  p('The filings do not provide the full portfolio. Short positions, many assets outside the official reportable securities list, confidential treatment and possible omissions mean some exposures may not appear. Options entries or reporting across multiple managers can also complicate interpretation. Amendments can change the reported data after the original filing.',1,2),
  p('Do not label an unmatched position a new purchase or a full exit without reviewing both complete filings, their amendments, corporate actions and the relevant reporting scope. A missing row in a selected sample is not proof of zero ownership. A share split can change the number of shares without changing the underlying economic interest.')),
 section('A repeatable research workflow',
  p('Start with a manager and quarter; open the original SEC filing; match the CUSIP and share class; compare current and previous shares; and check for amendments or corporate actions. Keep separate columns for the report date, filing date, prior shares, current shares and reported value. The TickerBets investor tracker provides selected rows for this workflow and links to the source disclosures.'))
 ],links:[['Investor tracker','/investors/'],['Gates Foundation Trust holdings','/investors/gates-foundation/'],['Download selected holdings CSV','/datasets/holdings.csv']],related:[]
}
];
