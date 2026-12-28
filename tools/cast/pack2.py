# يحزم سعد: شكل ثابت بلا أشكال فم
import json,struct,numpy as np
from PIL import Image
D='/home/user/how-it-works/img/day/cast/';A=json.load(open('out/saad.json'));buf=b'';head=[]
def put(a):
    global buf
    while len(buf)%4:buf+=b'\0'
    o=len(buf);buf+=a.tobytes();return o
P=np.vstack([np.array(m['p']).reshape(-1,3) for m in A]);lo=P.min(0);sz=float((P.max(0)-lo).max())
for m in A:
    p=np.array(m['p']).reshape(-1,3);n=np.array(m['n']).reshape(-1,3);u=np.array(m['u']).reshape(-1,2);i=np.array(m['i']);ul=u.min(0);us=np.maximum(u.max(0)-ul,1e-6)
    h=dict(name=m['name'],n=len(p),i=len(i),ul=ul.tolist(),us=us.tolist(),m=[]);h['p']=put(np.round((p-lo)/sz*65535).astype('<u2'));h['nn']=put(np.c_[np.round(n*127),np.zeros(len(n))].astype('i1'));h['u']=put(np.round((u-ul)/us*65535).astype('<u2'));h['ix']=put(i.astype('<u2'));_w=np.array(m['w']).reshape(-1,4)*255;_r=np.floor(_w);_r[:,0]+=255-_r.sum(1);h['j']=put(np.array(m['j']).astype('u1'));h['w']=put(_r.astype('u1'));head.append(h)
j=json.dumps(dict(lo=lo.tolist(),sz=sz,parts=head,rig=json.load(open('out/saad.rig.json'))),separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(D+'saad.bin','wb').write(struct.pack('<I',len(j))+j+buf)
for t,o,s,q in(('skin','skin',1024,86),('eye','eye',512,88),('eyelashes01','eyelashes01',512,80),('shoes03','shoes',256,80),('suit','suit',1024,84),('male_casualsuit01_n','suit-n',512,84),('hair','hair',512,84)):
    im=Image.open(f'out/saad_{t}.png').resize((s,s),Image.LANCZOS);im=im if t in('eye','eyelashes01','brow','hair') else im.convert('RGB');im.save(f'{D}saad-{o}.webp',quality=q,method=6)
