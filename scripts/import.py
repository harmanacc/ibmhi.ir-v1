"""Import public WordPress HTML snapshots and optimize the linked media."""
from bs4 import BeautifulSoup as B
import json,os,urllib.parse as u,requests,concurrent.futures as cf,hashlib,re,io
from PIL import Image,ImageOps
urls=json.load(open('data/source.json'))
assets={}
def media(url):
 url=u.unquote(url)
 path='/media/'+hashlib.sha1(url.encode()).hexdigest()[:14]+('.pdf' if url.endswith('.pdf') else '.webp')
 assets[path]=url
 return path
def clean(x):return ' '.join(x.split()).replace('¬','‌')
def slug(a):return u.unquote(u.urlparse(a['href']).path.strip('/'))
def get(i):return B(open('.storage/import/'+str(i)),'lxml')
pages=[]
for i,s in enumerate(urls):
 k=urls[s][0]
 p=dict(slug=s,title=s.split('/')[-1].replace('-',' '),body=[],images=[],links=[],videos=[],tags=[],date='',kind=k)
 pages.append(p)
 if i>=59:continue
 d=get(i);m=d.main
 p['title']=clean(d.title.text.split(' - انستیتو')[0])
 if i in [0,1,2,3,4,5,6,7,8,9,12,31]:continue
 c=m.select_one('.entry-content') or m
 if i==58:c=m.select_one('.woocommerce-product-details__short-description') or m
 if 32<=i<=57:
  p['tags']=[slug(a) for a in m.select('a[rel=tag]')]
  p['date']=m.select_one('time')['datetime'] if m.select_one('time') else ''
  p['title']=clean(m.h1.text)
 for a in c.select('a[href]'):
  url=a['href']
  if url.endswith('.pdf') or (url.startswith('http') and not re.search(r'\.(jpg|jpeg|png|webp)$',url,re.I) and i!=30):
   p['links'].append([clean(a.text) or url.split('/')[-1],media(url) if url.endswith('.pdf') else url])
 for x in c.select('video[src],source[src],iframe[src],script[src*="aparat.com/embed"]'):
  url=x['src']
  if 'aparat.com' in url:url='https://www.aparat.com/video/video/embed/videohash/'+url.split('embed/')[1].split('?')[0]+'/vt/frame'
  p['videos'].append(url)
 for x in (m if i==58 or 32<=i<=57 else c).select('img[src]'):
  url=x.get('data-large_image',x['src'])
  a=x.find_parent('a')
  if a and re.search(r'\.(jpg|jpeg|png|webp)$',a.get('href',''),re.I):url=a['href']
  if '/uploads/' in url and 'avatar' not in url and media(url) not in p['images']:p['images'].append(media(url))
 for x in c.select('br'):x.replace_with('\n')
 for x in c.select('p,li,h1,h2,h3,h4,h5,h6,.elementor-tab-title,.e-n-accordion-item-title-text,.elementor-icon-list-text,summary,.elementor-text-editor,div.elementor-widget-text-editor .elementor-widget-container'):
  if x.find(['li','p','h2','h3','h4']) or x.find_parent(['li','summary']):continue
  for line in x.get_text().splitlines():
   t=clean(line)
   if t and t!=p['title'] and t not in p['body']:p['body'].append(t)
 if i in [24,25]:
  strings=list(c.stripped_strings)
  head='محور‌های دوره:'
  pos=p['body'].index(head)+1
  p['body'][pos:pos]=strings[strings.index(head)+1:next(j for j,t in enumerate(strings) if t.startswith('مخاطبین'))]
 if i==30:
  team=[list(x.parent.stripped_strings)[:3] for x in c.select('.ha-member-figure')]
  json.dump(team,open('data/team.json','w'),ensure_ascii=False,indent=1)
for i,name in {0:'انستیتو مغز ایماژ',2:'گالری تصاویر',5:'تسویه حساب',6:'آشنایی با ایماژ',7:'علاقه‌مندی‌ها',8:'تماس با ما',9:'خدمات ایماژ',10:'دوره‌های ایماژ',30:'تیم ایماژ',31:'دانشنامه',62:'کتاب',63:'نوشته‌های مدیر سایت'}.items():pages[i]['title']=name
for i,s in enumerate(['نوروکیدمپ','نوروایماژ','organization','therapy']):
 p=pages[13+i] if i<2 else dict(pages[9],slug=s,title=['نوروایماژ سازمانی','خدمات درمانی'][i-2])
 if i>1:pages.append(p)
 p['body']=[clean(get(0).main.select('p.elementor-icon-box-description')[4+i].text)]
 if not i:p['body'] += [clean(x.text) for x in get(0).main.select('li.elementor-icon-list-item')][:6]
json.dump(pages,open('data/pages.json','w'),ensure_ascii=False,indent=1)
json.dump(assets,open('data/assets.json','w'),ensure_ascii=False,indent=1)
print(len(assets))
def fetch(pair):
 path,url=pair
 if os.path.exists('public'+path):return
 for _ in range(3):
  try:
   r=requests.get(url,timeout=40);r.raise_for_status()
   if path.endswith('pdf'):
    assert r.content.startswith(b'%PDF')
    open('public'+path,'wb').write(r.content)
   else:
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(r.content)));im.thumbnail((1800,2400));im.save('public'+path,quality=84)
   return
  except Exception as e:err=e
 print('FAIL',url,err)
with cf.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,assets.items()))
