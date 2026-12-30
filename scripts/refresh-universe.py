"""Refresh the research universe from attributed constituent and listing files."""
import argparse
import csv
import datetime
import io
import json
import re
import urllib.request
from pathlib import Path

OUT = Path('data/universe.json')
SP_URL = 'https://raw.githubusercontent.com/datasets/s-and-p-500-companies/main/data/constituents.csv'
NASDAQ_URL = 'https://www.nasdaqtrader.com/dynamic/SymDir/nasdaqlisted.txt'
SYMBOL = re.compile(r'^[A-Z0-9]{1,8}(?:[.-][A-Z0-9]{1,3})?$')

def download(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Ticker Terrain research directory/1.0'})
    with urllib.request.urlopen(req, timeout=45) as response:
        data = response.read(8_000_001)
    if len(data) > 8_000_000:
        raise ValueError('Oversized listing file')
    return data.decode('utf-8-sig')

def sp500(raw):
    result = {}
    for row in csv.DictReader(io.StringIO(raw)):
        ticker = row['Symbol'].strip().upper().replace('-', '.')
        exchange = row['Exchange'].strip().upper()
        if SYMBOL.fullmatch(ticker) and exchange in ('NASDAQ', 'NYSE', 'CBOE'):
            result[ticker] = {'ticker': ticker, 'name': row['Security'].strip(), 'exchange': exchange}
    if not 450 <= len(result) <= 550:
        raise ValueError(f'Unexpected S&P constituent count: {len(result)}')
    return result

def eligible(row):
    if any(row.get(key, '').upper() == 'Y' for key in ('Test Issue', 'ETF', 'NextShares')):
        return False
    name = row.get('Security Name', '').split(' - ')[-1].strip()
    if re.search(r'\b(preferred|preference|warrants?|rights?|units?|notes?|debentures?|bonds?|fund|etf)\b', name, re.I):
        return False
    return bool(re.search(r'\b(common (stock|shares?|equity)|ordinary shares?|american depositary (shares?|receipts?)|class [a-z0-9]+ (?:common )?shares?|capital stock|subordinate voting shares?|common shares of beneficial interest)\b', name, re.I))

def nasdaq(raw):
    result = {}
    for row in csv.DictReader(io.StringIO(raw), delimiter='|'):
        ticker = row.get('Symbol', '').strip().upper()
        if SYMBOL.fullmatch(ticker) and eligible(row):
            result[ticker] = {'ticker': ticker, 'name': row['Security Name'].split(' - ')[0].strip(), 'exchange': 'NASDAQ'}
    if not 1000 <= len(result) <= 10000:
        raise ValueError(f'Unexpected Nasdaq eligible count: {len(result)}')
    return result

def merge(sp, nq):
    return [{**(sp.get(t) or nq[t]), 'exchange': 'NASDAQ' if t in nq else sp[t]['exchange'], 'sp500': t in sp, 'nasdaq': t in nq} for t in sorted(sp.keys() | nq.keys())]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--seed-sp500')
    args = parser.parse_args()
    today = datetime.date.today().isoformat()
    existing = json.loads(OUT.read_text()) if OUT.exists() else {'rows': [], 'sources': {}}
    sp = {r['ticker']: r for r in existing['rows'] if r['sp500']}
    nq = {r['ticker']: r for r in existing['rows'] if r['nasdaq']}
    sources = existing['sources']
    try:
        sp = sp500(Path(args.seed_sp500).read_text() if args.seed_sp500 else download(SP_URL))
        sources['sp500'] = {'url': SP_URL, 'attribution': 'DataHub / Wikipedia: List of S&P 500 companies', 'license': 'CC BY-SA 4.0', 'retrievedAt': today}
    except Exception as error:
        print('S&P refresh failed; preserving last valid snapshot:', error)
    if not args.seed_sp500:
        try:
            nq = nasdaq(download(NASDAQ_URL))
            sources['nasdaq'] = {'url': NASDAQ_URL, 'retrievedAt': today, 'scope': 'Common/ordinary shares and depositary shares; excludes ETFs, test issues, preferred, warrants, rights, units and debt.'}
        except Exception as error:
            print('Nasdaq refresh failed; preserving last valid snapshot:', error)
    sources.setdefault('nasdaq', {'url': NASDAQ_URL, 'retrievedAt': None, 'scope': 'Eligible common/ordinary equities and depositary shares. Pending first successful refresh.'})
    if not sp:
        raise SystemExit('No valid S&P snapshot')
    result = {'version': 1, 'sources': sources, 'rows': merge(sp, nq)}
    OUT.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':'))+'\n')
    print(f'S&P: {len(sp)} | Nasdaq: {len(nq)} | deduplicated: {len(result["rows"])}')

if __name__ == '__main__':
    main()
