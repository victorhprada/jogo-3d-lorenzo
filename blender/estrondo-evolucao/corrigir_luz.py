import json,struct,sys
for file in sys.argv[1:]:
 b=open(file,'rb').read();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);chunk=b[20+l:]
 for m in j['materials']:
  if m['name'].startswith('Luz'):
   m['emissiveFactor']=[0.14,0.022,0.72];m['extensions']['KHR_materials_emissive_strength']['emissiveStrength']=1.65
 s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
 open(file,'wb').write(struct.pack('<4sIII4s',b'glTF',2,20+len(s)+len(chunk),len(s),b'JSON')+s+chunk)
