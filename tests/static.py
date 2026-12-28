"""Check relative routes, local media, anchors, SVG references and metadata with Python 3."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from collections import Counter
import json,re,gzip
from xml.etree import ElementTree
class Parse(HTMLParser):
 def __init__(self,p):
  super().__init__()
  self.src=p.read_text()
  self.ids=[]
  self.links=[]
  self.content_links=[]
  self.h1=0
  self.meta={}
  self.aria=[]
  self.goals={}
  self.actions=0
  self.in_main=False
  self.feed(self.src)
  self.aria+=re.findall(r'url\(#([A-Za-z][\w:-]*)\)',self.src)
 def handle_starttag(self,t,a):
  d=dict(a)
  if 'id' in d:self.ids.append(d['id'])
  if t=='meta':self.meta[d.get('name',d.get('property'))]=d.get('content')
  if t=='main':self.in_main=True
  if self.in_main and t=='a' and d.get('href'):self.content_links.append(d['href'])
  if t=='h1':self.h1+=1
  if 'data-goal' in d:self.goals[d['data-goal']]=d['href']
  if self.in_main and (t=='button' or (t=='a' and d.get('href'))):self.actions+=1
  for k in ['aria-labelledby','aria-controls','aria-describedby']:
   if k in d:self.aria+=d[k].split()
  if t=='img':assert 'alt' in d and 'width' in d and 'height' in d
  for k in ['src','href']:
   if k in d:self.links.append(d[k])
  if 'srcset' in d:self.links.extend(u.strip().split(' ')[0] for u in d['srcset'].split(','))
 def handle_endtag(self,t):
  if t=='main':self.in_main=False
def check(folder):
 root=Path(folder).resolve()
 pages={p:Parse(p) for p in root.rglob('*.html') if p.name!='qa.html'}
 errors=[];count=0;weights={};titles=[];descriptions=[]
 urls=[x.text for x in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')]
 assert len(urls)==len(set(urls))
 public=set()
 excluded={'sign-in/index.html','client-dashboard/index.html','partners/dashboard/index.html','404.html'}
 expected_links={'hosting/migration/index.html':'domains/transfer/index.html','why-veehoster/index.html':'company/about/index.html','company/about/index.html':'company/careers/index.html'}
 for p,html in pages.items():
  local=str(p.relative_to(root));total=p.stat().st_size;assets=set()
  assert html.h1==1 and html.meta['description'] and html.meta['og:image'] and 'rel="canonical"' in html.src
  assert '.. ' not in html.meta['description'] and html.meta['description']==html.meta['og:description'],local
  if local in expected_links:
   targets=set()
   for link in html.content_links:
    u=urlsplit(link)
    if u.scheme or u.netloc:continue
    dest=(p.parent/u.path).resolve()
    targets.add(dest/'index.html' if dest.is_dir() else dest)
   assert root/expected_links[local] in targets,local+' needs a contextual link to '+expected_links[local]
  assert html.actions or 'page-dashboard ' in html.src or 'page-client ' in html.src,local
  assert not {'kitSend','wpEnquire','planDomain'}.intersection(html.ids),local
  assert 'data-plan-enquiry' not in html.src,local
  if local=='index.html':
   assert 'data-ask=' not in html.src and 'id="contact"' not in html.src
   assert set(html.goals)=={'websiteplanner','host','domains','migrate','maintenance','growth','help'}
   assert len(set(html.goals.values()))==7
  if local.startswith('applications/'):
   assert 'data-advance' in html.src and 'data-examples=' in html.src and 'class="accordion"' in html.src,local
  if local=='services/software-development/index.html':
   assert {'appSector','briefSummary','saveApp','forgetApp','restoreApp'}.issubset(html.ids)
  if local.startswith('industries/') and local.count('/')==2:
   assert 'id="landData"' in html.src and 'data-land-start' in html.src and 'id="landPlan"' in html.src,local
  titles.append(re.search('<title>(.*?)</title>',html.src)[1]);descriptions.append(html.meta['description'])
  graph=json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',html.src)[1])['@graph']
  canonical=re.findall('<link rel="canonical" href="([^"]+)">',html.src)
  assert len(canonical)==1 and canonical[0]==html.meta['og:url'] and canonical[0].startswith('https://'),local
  assert any(item.get('@type')=='WebPage' and item['url']==canonical[0] for item in graph)
  if local.startswith('applications/'):
   assert any(item.get('@type')=='Service' and item['url']==canonical[0] for item in graph),local
  if folder=='build/production' and 'noindex' not in html.meta['robots']:public.add(canonical[0])
  assert (canonical[0] in urls)==(local not in excluded),local
  if folder in ['dist','build/offline'] or local in excluded:assert 'noindex' in html.meta['robots'],local
  else:assert 'noindex' not in html.meta['robots'] and 'Policy drafts' not in html.src
  for id,n in Counter(html.ids).items():
   if n>1:errors.append((local,'duplicate',id))
  for ref in html.aria:
   if ref not in html.ids:errors.append((local,'aria/svg',ref))
  for u in html.links:
   r=urlsplit(u)
   if r.scheme:continue
   if r.path.startswith('/'):assert p.name=='404.html' and folder!='build/offline'
   target=(root/r.path.lstrip('/') if r.path.startswith('/') else (p.parent/r.path if r.path else p)).resolve()
   if target.is_dir():target=target/'index.html'
   count+=1
   if target in pages and 'class="page-dashboard ' in pages[target].src and r.fragment in ('join','recover','login','new','manage','crm'):
    # These entry points are rendered by the partner router.
    assert ('#'+r.fragment) in (root/'assets/partner.js').read_text()
    continue
   if not target.is_file() or (r.fragment and (target not in pages or r.fragment not in pages[target].ids)):errors.append((local,'broken',u))
   elif target not in pages and target not in assets:assets.add(target);total+=target.stat().st_size
  weights[local]=total
 main=(root/'assets/main.js').read_text()
 if folder in ['dist','build/production']:
  assert ('"appIllustrations":' in main)==(folder=='dist'), 'Check private demo price isolation'
 if folder=='build/production':
  client=(root/'assets/client.js').read_text()
  assert not any(token in client for token in ('Arun Kumar','paperlane','vee.dashboard.demo.'))
 if folder=='build/production':
  assert public==set(urls) and len(public)==len(pages)-len(excluded),'Sitemap does not match public canonical URLs'
  assert 'Sitemap: ' in (root/'robots.txt').read_text()
 assert len(set(titles))==len(set(descriptions))==len(pages)
 print(folder,len(pages),'documents',count,'references','raw upper bound',max(weights.values()),'bytes',len(errors),'issues')
 if errors:print(errors[:12])
 return len(errors)
if __name__=='__main__':
 import sys
 errors=sum(check(p) for p in (sys.argv[1:] or ['dist']))
 for f in ['main.js','site.css']:
  b=Path('dist/assets/'+f).read_bytes();print(f,len(b),'bytes, gzip',len(gzip.compress(b)))
 assert not errors
