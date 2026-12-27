"""Fetch the exact ordered source paths from the initial WordPress migration."""
import json,requests,os,concurrent.futures as cf,urllib.parse as u
from pathlib import Path
root=Path('.storage/import')
root.mkdir(parents=True,exist_ok=True)
urls=json.load(open('data/source.json'))
def get(it):
 i,(k,url)=it
 target=root/str(i)
 if target.exists() or i>58:return
 res=requests.get(url,timeout=60)
 res.raise_for_status()
 target.write_bytes(res.content)
with cf.ThreadPoolExecutor(4) as pool:list(pool.map(get,enumerate(urls.values())))
