# يد سعد اليمنى قابضة، في إطار القبضة: الأصل وسط القبضة، x نحو الإبهام (اتجاه رأس الأداة)، y نحو الأصابع بعيدًا عن الساعد، z خارج من الكف
import sys;sys.argv=['x','saad'];from chars4 import *
import struct
P=BASE.copy()
for r,w in(('caucasian',.72),('african',.16),('asian',.12)):target(P,f'macrodetails/{r}-male-young',w)
target(P,'macrodetails/universal-male-young-averagemuscle-averageweight',1.)
J=joints(P);B=SK['bones'];h=lambda b,e='head':J[B[b+'.R'][e]]
nz=lambda v:v/np.linalg.norm(v)
kn=nz(h('finger2-1')-h('finger5-1'));fw=nz((h('finger3-1')-h('wrist')));pn=nz(np.cross(kn,fw))   # من الخنصر إلى السبابة، ونحو الأصابع، وعمودي على الكف
tip=nz(h('finger3-3','tail')-h('finger3-1'));print('thumb side',(h('finger1-3','tail')-h('wrist'))@kn,'palm sign',tip@pn,(h('finger1-3','tail')-h('finger2-1'))@pn)
sg=1 if (h('finger1-3','tail')-h('finger2-1'))@pn>0 else -1;pn=pn*sg
def curl(R,a,th):
    ax=nz(np.cross(fw,pn))
    for i,f in enumerate(range(2,6)):
        d=nz(h(f'finger{f}-3','tail')-h(f'finger{f}-1'));dp=nz(d-(d@pn)*pn);an=np.arctan2(np.cross(dp,fw)@pn,dp@fw)*.85
        for k in(1,2,3):R[f'finger{f}-{k}.R']=rot(ax,a[k-1]*(1+.03*i))@(rot(pn,an) if k==1 else np.eye(3))
    d=nz(h('finger1-2')-h('finger1-1'));R['finger1-1.R']=rot(kn,th[0])@rot(fw,th[4])@rot(pn,th[3]);
    td=nz(h('finger1-3','tail')-h('finger1-2'));ta=nz(np.cross(td,nz(pn*th[5]-kn)));R['finger1-2.R']=rot(ta,th[1]);R['finger1-3.R']=rot(ta,th[2])
    return R
A=json.loads(os.environ.get('A','[1.15,1.35,0.75]'));TH=json.loads(os.environ.get('TH','[0.0,0.5,0.6,0.0,0.0,0.3]'))
R=curl({},A,TH);pose=poser(P,R)
ix=[BN.index(b) for b in BN if b.endswith('.R') and('wrist' in b or 'finger' in b or 'metac' in b)];lo=[BN.index(b) for b in BN if b.endswith('.R') and 'lowerarm' in b]
w=W0[:,ix].sum(1);el=nz(h('lowerarm01')-h('wrist'));far=(P-h('wrist'))@el
keep=(w+W0[:,lo].sum(1)>.6)&(far<1.05)
fs=[f for g,f in F if g=='body' and all(keep[k[0]] for k in f)];Q=pose(P,W0)
# تنعيم كاتمول-كلارك مرة
def cc(Q,f,T):
    vi={};nv=[];nt=[];nf=[];src=sorted({k[0] for q in f for k in q});m={v:i for i,v in enumerate(src)};V0=Q[src];f=[[(m[k[0]],k[1]) for k in q] for q in f]
    fp=np.array([V0[[k[0] for k in q]].mean(0) for q in f]);E={}
    for i,q in enumerate(f):
        for a in range(len(q)):E.setdefault(tuple(sorted((q[a][0],q[(a+1)%len(q)][0]))),[]).append(i)
    ek={e:i for i,e in enumerate(E)};ep=np.array([(V0[a]+V0[b]+fp[l[0]]+fp[l[1]])/4 if len(l)==2 else (V0[a]+V0[b])/2 for (a,b),l in E.items()])
    vf=[[] for _ in src];ve=[[] for _ in src];vb=[[] for _ in src]
    for i,q in enumerate(f):
        for k in q:vf[k[0]].append(i)
    for (a,b),l in E.items():
        for s,o in((a,b),(b,a)):ve[s].append((V0[a]+V0[b])/2);len(l)==1 and vb[s].append((V0[a]+V0[b])/2)
    vp=np.array([ (np.mean(vb[i],0)+V0[i])/2 if vb[i] else (fp[vf[i]].mean(0)+2*np.mean(ve[i],0)+(len(vf[i])-3)*V0[i])/len(vf[i]) for i in range(len(src))])
    N=np.vstack([vp,ep,fp]);nv0=len(vp);nv1=nv0+len(ep);TT=[]
    def t(uv):TT.append(uv);return len(TT)-1
    for i,q in enumerate(f):
        n=len(q);c=t(np.mean([T[k[1]] for k in q],0));vt=[t(T[k[1]]) for k in q];et=[t((T[q[a][1]]+T[q[(a+1)%n][1]])/2) for a in range(n)]
        for a in range(n):
            e1=nv0+ek[tuple(sorted((q[a][0],q[(a+1)%n][0])))];e0=nv0+ek[tuple(sorted((q[a][0],q[a-1][0])))];nf.append([(q[a][0],vt[a]),(e1,et[a]),(nv1+i,c),(e0,et[a-1])])
    return N,nf,np.array(TT)
Q,f,t=cc(Q,fs,np.array(VT));N=normals(Q,f)
# إطار القبضة: وسط ما بين الكف وعقل الأصابع
JP=lambda b,e='head':pose(J[B[b+'.R'][e]][None],np.eye(len(BN))[[BN.index(b+'.R')]])[0]
c=np.mean([JP(f'finger{i}-1')*.5+JP(f'finger{i}-2')*.0+JP(f'finger{i}-3')*.5 for i in(2,3,4,5)],0)
X=kn;Z=pn-(pn@X)*X;Z=nz(Z);Y=nz(np.cross(Z,X));Y*=np.sign(Y@fw);M=np.stack([X,Y,Z]);print('det',np.linalg.det(M))
OFF=np.array(json.loads(os.environ.get('OFF','[0,-0.05,0.07]')));q=(Q-c)@M.T*.1-OFF*.1;nn=N@M.T;print('bounds',q.min(0),q.max(0),'wrist',(JP('wrist')-c)@M.T*.1)
key={};p=[];n=[];u=[];ii=[]
for g in f:
    l=[]
    for a,b in g:
        k=(a,tuple(np.round(t[b],5)))
        if k not in key:key[k]=len(p);p.append(q[a]);n.append(nn[a]);u.append([t[b][0],t[b][1]])
        l.append(key[k])
    ii+=[l[0],l[1],l[2],l[0],l[2],l[3]]
p,n,u,ii=map(np.array,(p,n,u,ii))
if np.linalg.det(M)<0:ii=ii.reshape(-1,3)[:,::-1].reshape(-1)
np.savez('out/hand.npz',p=p,n=n,u=u,i=ii);print(len(p),len(ii)//3)
l=p.min(0);s=float((p.max(0)-l).max());j=json.dumps(dict(n=len(p),i=len(ii),lo=l.tolist(),sz=s,wrist=((JP('wrist')-c)@M.T*.1-OFF*.1).tolist())).encode();j+=b' '*(-len(j)%4)
b=np.round((p-l)/s*65535).astype('<u2').tobytes();b+=b'\0'*(-len(b)%4);b+=np.c_[np.round(n*127),np.zeros(len(n))].astype('i1').tobytes();b+=np.round(u*65535).clip(0,65535).astype('<u2').tobytes()+ii.astype('<u2').tobytes()
open('/home/user/how-it-works/img/day/cast/hand.bin','wb').write(struct.pack('<I',len(j))+j+b)
