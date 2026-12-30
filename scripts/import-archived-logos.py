"""Import only issuer-matched PNGs from pinned, attributed archived collections.

Logo marks remain their owners' trademarks. Repository license does not
represent a grant of trademark rights. The current provider is preferred.
"""
import csv
import hashlib
import io
import json
import re
import struct
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

SOURCES = [
    ('NASDAQ', 'ahmeterenodaci/Nasdaq-Stock-Exchange-including-Symbols-and-Logos', '9d6e5c100d4e2c1f9282e5d5e766361702027e12'),
    ('NYSE', 'ahmeterenodaci/New-York-Stock-Exchange--NYSE--including-Symbols-and-Logos', '26a4ced07f7f402a97dee874d32cb2bdb1b806e3'),
]

def normalized(name):
    value = re.sub(r'\s*\(class [a-z0-9]+\)\s*$', '', name.strip().lower())
    value = re.sub(r'[^a-z0-9]+', ' ', value).strip()
    value = re.sub(r'\b(incorporated|corporation|corp|inc|limited|ltd|plc|company|co|llc|sa|nv|ag|se)\b$', '', value).strip()
    return value

def png_ok(b):
    if not (128 <= len(b) < 400_000 and b[:8] == b'\x89PNG\r\n\x1a\n' and b[12:16] == b'IHDR'):
        return False
    w, h = struct.unpack('>II', b[16:24])
    return 32 <= w <= 1024 and 32 <= h <= 1024

def fetch_archive(repo, sha):
    url = f'https://codeload.github.com/{repo}/zip/{sha}'
    request = urllib.request.Request(url, headers={'User-Agent': 'Ticker Terrain editorial asset importer'})
    with urllib.request.urlopen(request, timeout=90) as response:
        archive = response.read(25_000_001)
    if len(archive) > 25_000_000:
        raise ValueError('Unexpected archive size')
    return zipfile.ZipFile(io.BytesIO(archive))

def main():
    universe = json.loads(Path('data/universe.json').read_text())['rows']
    manifest_path = Path('data/logos.json')
    manifest = json.loads(manifest_path.read_text())
    output = Path('src/logos')
    output.mkdir(parents=True, exist_ok=True)
    candidates = {}
    identities = defaultdict(set)
    for exchange, repo, sha in SOURCES:
        try:
            with fetch_archive(repo, sha) as archive:
                csv_path = next(n for n in archive.namelist() if n.endswith('/without_logo.csv'))
                root = csv_path.rsplit('/', 1)[0]
                old = {r['symbol'].upper(): r['name'] for r in csv.DictReader(io.StringIO(archive.read(csv_path).decode('utf-8-sig')))}
                names = set(archive.namelist())
                # Count identical asset bytes across distinct historical issuer labels.
                # This helps reject shared placeholder artwork without rejecting share classes.
                for field, name in old.items():
                    entry = f'{root}/logos/_{field}.png'
                    if entry not in names:
                        continue
                    meta = archive.getinfo(entry)
                    if meta.file_size >= 400_000:
                        continue
                    body = archive.read(entry)
                    if png_ok(body):
                        identities[hashlib.sha256(body).hexdigest()].add(normalized(name))
                for row in universe:
                    symbol = row['ticker']
                    if row['exchange'] != exchange or symbol in manifest or symbol not in old:
                        continue
                    # Strict match: ticker reuse or substantial name changes require review.
                    if normalized(row['name']) != normalized(old[symbol]) or len(normalized(row['name'])) < 2:
                        continue
                    entry = f'{root}/logos/_{symbol}.png'
                    if entry not in names or archive.getinfo(entry).file_size >= 400_000:
                        continue
                    body = archive.read(entry)
                    if png_ok(body):
                        digest = hashlib.sha256(body).hexdigest()
                        candidates[symbol] = (body, repo, sha, digest)
        except Exception as error:
            print(f'Archive unavailable ({repo}): {error}')
    added = 0
    occupied = {entry['file'] for entry in manifest.values()}
    for symbol, (body, repo, sha, digest) in sorted(candidates.items()):
        if len(identities[digest]) > 1:
            continue
        file = symbol.lower().replace('.', '-') + '.png'
        if file in occupied:
            continue
        (output / file).write_bytes(body)
        manifest[symbol] = {
            'file': file, 'source': f'https://github.com/{repo}/blob/{sha}/logos/_{symbol}.png',
            'license': 'Archived collection MIT; brand trademark rights retained. Editorial identification only.',
            'kind': 'Archived company mark (issuer-name match)',
            'sourceDate': '2023-10-06',
            'sha256': digest,
        }
        occupied.add(file)
        added += 1
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False)+'\n')
    print(f'Imported {added} issuer-matched archived marks; {len(manifest)} total local marks.')

if __name__ == '__main__':
    main()
