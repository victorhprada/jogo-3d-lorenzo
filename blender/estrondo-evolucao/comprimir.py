import io,struct,json,sys
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1]);dst=Path(sys.argv[2]);b=src.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);data=b[28+n:];replaced={}
for i,im in enumerate(j['images']):
 v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);raw=data[o:o+v['byteLength']];image=Image.open(io.BytesIO(raw)).convert('RGB');out=io.BytesIO()
 # Keep normal/roughness maps high quality and emission exact.
 lossless='brilho' in im['name'];image.save(out,'WEBP',quality=94 if 'relevo' in im['name'] or 'orm' in im['name'] else 92,lossless=lossless,method=6,exact=True)
 p=out.getvalue();z=Image.open(io.BytesIO(p));assert z.size==image.size;replaced[im['bufferView']]=p;im['mimeType']='image/webp';print(im['name'],len(raw),len(p))
new=bytearray()
for i,v in enumerate(j['bufferViews']):
 off=v.get('byteOffset',0);raw=data[off:off+v['byteLength']];x=replaced.get(i,raw);new.extend(b'\0'*(-len(new)%4));v['byteOffset']=len(new);v['byteLength']=len(x);new.extend(x)
 if i not in replaced:assert x==raw
for t in j['textures']:
 t.setdefault('extensions',{})['EXT_texture_webp']={'source':t.pop('source')}
j.setdefault('extensionsUsed',[]).append('EXT_texture_webp');j.setdefault('extensionsRequired',[]).append('EXT_texture_webp')
new.extend(b'\0'*(-len(new)%4));j['buffers'][0]['byteLength']=len(new);s=json.dumps(j,separators=(',',':'),ensure_ascii=True).encode();s+=b' '*(-len(s)%4)
dst.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(s)+len(new),len(s),b'JSON')+s+struct.pack('<I4s',len(new),b'BIN\0')+new)
print('GLB',src.stat().st_size,dst.stat().st_size)
