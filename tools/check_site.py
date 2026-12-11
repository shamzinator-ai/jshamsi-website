#!/usr/bin/env python3
"""Verify the published HTML has local assets and complete internal routes."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
import json, re, sys

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs=[]; self.ids=set(); self.duplicates=[]
        self.details=0; self.scripts=[]; self.title=''; self.in_title=False
    def handle_starttag(self,tag,pairs):
        attrs=dict(pairs)
        if tag=='title':self.in_title=True
        if tag=='details':self.details+=1
        if attrs.get('id'):
            if attrs['id'] in self.ids:self.duplicates.append(attrs['id'])
            self.ids.add(attrs['id'])
        if tag=='script':self.scripts.append(attrs.get('src'))
        for attr in ('href','src','poster'):
            if attrs.get(attr):self.refs.append((tag,attr,attrs[attr]))
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data

pages={}
errors=[]
external=set()
for file in sorted(DOCS.rglob('*.html')):
    parser=Page();source=file.read_text(encoding='utf-8');parser.feed(source);pages[file]=parser
    if '__NEXT_DATA__' in source:errors.append(f'{file.relative_to(ROOT)} contains builder hydration data')
    if '/_next/static/' in source:errors.append(f'{file.relative_to(ROOT)} contains framework runtime dependencies')
    if not parser.title:errors.append(f'{file.relative_to(ROOT)} has no title')
    for tag,attr,ref in parser.refs:
        u=urlparse(ref)
        if u.scheme in ('http','https') or u.netloc:
            if tag in ('img','script','link','video','source') and attr in ('src','poster'):
                external.add(ref)
            continue
        if u.scheme or ref.startswith(('data:','mailto:','tel:')):continue
        target=(DOCS/u.path.lstrip('/')) if u.path.startswith('/') else (file.parent/unquote(u.path))
        if not u.path:target=file
        if target.is_dir():target=target/'index.html'
        if not target.exists():errors.append(f'{file.relative_to(ROOT)} -> missing {ref}')

for file,parser in pages.items():
    for tag,attr,ref in parser.refs:
        u=urlparse(ref)
        if tag!='a' or u.scheme or u.netloc or not u.fragment:continue
        target=(DOCS/u.path.lstrip('/')) if u.path.startswith('/') else file.parent/unquote(u.path)
        if not u.path:target=file
        if target.is_dir():target=target/'index.html'
        target=target.resolve()
        if target in pages and unquote(u.fragment) not in pages[target].ids:
            errors.append(f'{file.relative_to(ROOT)} -> missing anchor {ref}')

css_errors=[]
for file in DOCS.rglob('*.css'):
    for url in re.findall(r'url\([\"\']?([^\)\"\']+)',file.read_text(encoding='utf-8')):
        if url.startswith(('data:','#','http:','https:','//')):continue
        if not (file.parent/unquote(url.split('?',1)[0].split('#',1)[0])).exists():
            css_errors.append(f'{file.relative_to(ROOT)} -> missing {url}')
errors.extend(css_errors)
report={
    'html_files':len(pages),
    'content_routes':len(json.loads((ROOT/'page-manifest.json').read_text())),
    'native_accordion_items':sum(p.details for p in pages.values()),
    'asset_files':sum(p.is_file() for p in (DOCS/'assets').iterdir()),
    'errors':errors,
    'external_render_assets':sorted(external),
    'existing_duplicate_ids':{str(f.relative_to(ROOT)):p.duplicates for f,p in pages.items() if p.duplicates},
    'browser_status':'Original desktop site inspected in Chrome. Recreated site still requires live browser review after deployment; cloud Chrome cannot access the local server.',
    'result':'pass' if not errors else 'fail'
}
(ROOT/'validation-report.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
sys.exit(1 if errors else 0)
