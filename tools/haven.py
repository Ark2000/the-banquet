"""Cache CC0 surface and prop sources. Not used while playing or rebuilding a packed game."""
from pathlib import Path
import hashlib, json, concurrent.futures, requests, sys, time
cache=Path('work')
headers={'User-Agent':'BanquetPrototype/1.0 (local asset preparation)'}
def download(url, dest, digest=None):
    if dest.exists() and (not digest or hashlib.md5(dest.read_bytes()).hexdigest()==digest):return
    for count in range(3):
        try:
            req=requests.get(url,headers=headers,timeout=45)
            req.raise_for_status()
            if digest and hashlib.md5(req.content).hexdigest()!=digest:raise ValueError('Digest mismatch')
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(req.content)
            return
        except Exception as err:
            if count==2:raise
            time.sleep(1+count)
def fetch(name):
    try:
        meta=cache/(name+'.json')
        download('https://api.polyhaven.com/files/'+name,meta)
        j=json.loads(meta.read_bytes())
        if ismodel:
            g=j['gltf']['1k']['gltf']
            dest=cache/'props'/name
            for fn,s in g['include'].items():
                download(s['url'],dest/fn,s['md5'])
            download(g['url'],dest/(name+'.gltf'),g['md5'])
        else:
            for item,key in [('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')][:1 if preview else 3]:
                fmt=j[item]['1k']
                a=fmt.get('jpg',fmt.get('png'))
                download(a['url'],cache/'tex'/(name+'_'+key+'.'+a['url'].split('.')[-1]),a['md5'])
        print('OK',name,flush=True)
    except Exception as exc:
        print('FAILED',name,exc,flush=True)
ismodel=sys.argv[1]=='model'
preview=sys.argv[1]=='preview'
with concurrent.futures.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,sys.argv[2:]))

