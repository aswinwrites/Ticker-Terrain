"""Stage recent 13F holdings for editorial review. Standard-library only.
No automatic publication: amendments, confidential treatment and issuer mapping
must be reviewed before a manager's selection is updated."""
import json, os, time, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

MANAGERS = {'berkshire-hathaway':'1067983','pershing-square':'2026053','appaloosa':'1656456','bridgewater':'1350694','tiger-global':'1167483','ark-investment':'1697748','gates-foundation':'1166559','coatue':'1135730'}
last = 0.0
def request(url):
    global last
    contact=os.environ.get('SEC_CONTACT_EMAIL','')
    if '@' not in contact:
        raise ValueError('Set SEC_CONTACT_EMAIL')
    time.sleep(max(0,1.1-(time.monotonic()-last)))
    last=time.monotonic()
    req=urllib.request.Request(url,headers={'User-Agent':'TickerBets research '+contact,'Accept':'application/json, application/xml, text/xml'})
    with urllib.request.urlopen(req,timeout=25) as res:
        return res.read(30_000_001)
def parse_table(raw):
    if len(raw)>30_000_000: raise ValueError('XML too large')
    # SEC structured information table; reject entities/DTD.
    if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():raise ValueError('Unsafe XML')
    root=ET.fromstring(raw)
    if root.tag.rsplit('}',1)[-1]!='informationTable': raise ValueError('Not an information table')
    rows={}
    for node in root.findall('.//{*}infoTable'):
        def get(key): return node.findtext(key,'').strip()
        cusip=get('{*}cusip')
        kind=get('{*}shrsOrPrnAmt/{*}sshPrnamtType')
        option=get('{*}putCall')
        if not cusip or kind!='SH' or option:continue
        issuer=get('{*}nameOfIssuer')
        cls=get('{*}titleOfClass')
        shares=int(get('{*}shrsOrPrnAmt/{*}sshPrnamt'))
        value=int(get('{*}value'))
        if shares<0 or value<0:raise ValueError('Invalid shares/value')
        key=(cusip,cls)
        row=rows.setdefault(key,{'cusip':cusip,'issuer':issuer,'class':cls,'shares':0,'valueUsd':0})
        row['shares']+=shares;row['valueUsd']+=value
    if not rows:raise ValueError('No cash equity rows found')
    return sorted(rows.values(), key=lambda r:-r['valueUsd'])
def process(cik):
    sub=json.loads(request(f'https://data.sec.gov/submissions/CIK{int(cik):010d}.json'))
    recent=sub['filings']['recent']
    forms=recent['form']
    all_forms=[{'form':form,'accession':recent['accessionNumber'][i],'filed':recent['filingDate'][i],'period':recent['reportDate'][i]} for i,form in enumerate(forms) if form in ['13F-HR','13F-HR/A']]
    quarters=[]
    for filing in all_forms:
        if filing['form']!='13F-HR' or not filing['period'] or filing['period'] in [q['period'] for q in quarters]:continue
        amendments=[f for f in all_forms if f['form']=='13F-HR/A' and f['period']==filing['period']]
        filing['amendments']=amendments
        directory=f'https://www.sec.gov/Archives/edgar/data/{int(cik)}/{filing["accession"].replace("-","")}/'
        index=json.loads(request(directory+'index.json'))
        selected=None
        for file in index['directory']['item']:
            name=file['name']
            if not name.lower().endswith('.xml') or name.lower()=='primary_doc.xml' or '/' in name or '..' in name:continue
            try: rows=parse_table(request(directory+name));selected=(name,rows);break
            except (ValueError,ET.ParseError):continue
        if not selected:raise ValueError('No information table XML')
        filing.update({'sourceUrl':directory+selected[0], 'filingUrl':directory+filing['accession']+'-index.html','positions':selected[1]})
        quarters.append(filing)
        if len(quarters)==2:break
    return quarters
def main():
    results={};errors={}
    for name,cik in MANAGERS.items():
        try: results[name]=process(cik)
        except Exception as err: errors[name]=str(err); print(name+' unavailable')
    Path('data/staging').mkdir(exist_ok=True,parents=True)
    Path('data/staging/13f-review.json').write_text(json.dumps({'managerQuarterTables':results,'errors':errors,'reviewRequired':True,'units':'USD for modern forms; no options or other principal amounts'},indent=2)+'\n')
    if errors:raise SystemExit(1)
if __name__=='__main__': main()
