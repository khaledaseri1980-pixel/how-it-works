# يحزم الشخصية في ملف واحد: رأس JSON ثم المواضع والنواظم والخامة والوجوه وأشكال الفم والرمش
import json,struct,numpy as np,sys
from PIL import Image
who=sys.argv[1];D='/home/user/how-it-works/img/day/cast/';L=lambda s:json.load(open(f'out/{who}{s}.json'))
A=L('_n');M=[L('_o'),L('_u'),L('_b')];buf=b'';head=[]
def put(a):
    global buf
    while len(buf)%4:buf+=b'\0'
    o=len(buf);buf+=a.tobytes();return o
P=np.vstack([np.array(m['p']).reshape(-1,3) for m in A]);lo=P.min(0);sz=float((P.max(0)-lo).max())
for k,m in enumerate(A):
    p=np.array(m['p']).reshape(-1,3);n=np.array(m['n']).reshape(-1,3);u=np.array(m['u']).reshape(-1,2);i=np.array(m['i'])
    ul=u.min(0);us=np.maximum(u.max(0)-ul,1e-6);h=dict(name=m['name'],n=len(p),i=len(i),ul=ul.tolist(),us=us.tolist())
    h['p']=put(np.round((p-lo)/sz*65535).astype('<u2'));h['nn']=put(np.c_[np.round(n*127),np.zeros(len(n))].astype('i1'));h['u']=put(np.round((u-ul)/us*65535).astype('<u2'));h['ix']=put(i.astype('<u2'));_w=np.array(m['w']).reshape(-1,4)*255;_r=np.floor(_w);_r[:,0]+=255-_r.sum(1);h['j']=put(np.array(m['j']).astype('u1'));h['w']=put(_r.astype('u1'));h['m']=[]
    if m['name'] in('skin','eyelashes01','eyebrow001'):
        for v in M:
            d=np.array(v[k]['p']).reshape(-1,3)-p;w=np.flatnonzero(np.abs(d).max(1)>2e-4);s=float(np.abs(d).max()) or 1.;dn=np.array(v[k]['n']).reshape(-1,3)-n
            h['m'].append(dict(c=len(w),s=s,ix=put(w.astype('<u2')),d=put(np.round(d[w]/s*32767).astype('<i2')),n=put(np.round(np.clip(dn[w],-2,2)*63).astype('i1'))))
    head.append(h)
j=json.dumps(dict(lo=lo.tolist(),sz=sz,parts=head,rig=json.load(open(f'out/{who}_n.rig.json'))),separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(D+who+'.bin','wb').write(struct.pack('<I',len(j))+j+buf)
for t,s,q in(('skin',1024,86),('eye',512,88),('eyelashes01',512,80),('brow',256,80),('shoes01',256,80)):
    im=Image.open(f'out/{who}_{t}.png').resize((s,s),Image.LANCZOS);im=im if t in('eye','eyelashes01','brow') else im.convert('RGB');im.save(f'{D}{who}-{t}.webp',quality=q,method=6)
print(sum(1 for _ in head),len(buf),[ [x['c'] for x in h['m']] for h in head if h['m']]);m=[x for x in A if x['name']=='skin'][0];p=np.array(m['p']).reshape(-1,3);f=p[(abs(p[:,0])<.01)&(p[:,1]>1.25)&(p[:,1]<1.45)];print(f[np.argsort(-f[:,2])][:6],lo,sz)
o=np.array([x for x in M[0] if x["name"]=="skin"][0]['p']).reshape(-1,3);d=np.abs(o-p).max(1);print('mouth',p[d>d.max()*.8].mean(0),p[d>d.max()*.8].min(0),p[d>d.max()*.8].max(0))
