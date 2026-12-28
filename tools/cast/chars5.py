import numpy as np,json,os,sys,glob
from PIL import Image,ImageFilter
D='app/makehuman/data/';X='pack/x/'
V=[];VT=[];F=[];g=''
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v':V.append([float(q) for q in p[1:4]])
    elif p[0]=='vt':VT.append([float(q) for q in p[1:3]])
    elif p[0]=='g':g=p[1]
    elif p[0]=='f':F.append((g,[tuple(int(k)-1 for k in q.split('/')[:2]) for q in p[1:]]))
BASE=np.array(V);VT=np.array(VT)
def target(P,name,w):
    if not w: return
    for l in open(D+'targets/'+name+'.target'):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split();P[int(i)]+=np.array([float(x),float(y),float(z)])*w
SK=json.load(open(D+'rigs/default.mhskel'));WG=json.load(open(D+'rigs/default_weights.mhw'))['weights']
BN=list(SK['bones']);W0=np.zeros((len(BASE),len(BN)),np.float32)
for b,l in WG.items():
    for i,w in l: W0[int(i),BN.index(b)]=w
s=W0.sum(1,keepdims=True);W0/=np.where(s>0,s,1)
def joints(P): return {k:P[v].mean(0) for k,v in SK['joints'].items()}
def rot(ax,a):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def poser(P,R):
    J=joints(P);M={}
    def m(b):
        if b in M:return M[b]
        B=SK['bones'][b];h=J[B['head']];L=np.eye(4)
        if b in R: L[:3,:3]=R[b];L[:3,3]=h-R[b]@h
        M[b]=(m(B['parent']) if B['parent'] else np.eye(4))@L;return M[b]
    A=np.stack([m(b) for b in BN])
    from scipy.spatial.transform import Rotation as Ro
    SCL=np.cbrt(np.linalg.det(A[:,:3,:3]));q=Ro.from_matrix(A[:,:3,:3]/SCL[:,None,None]).as_quat()
    def go(Q,W):
        lin=np.einsum('ij,jkl,il->ik',W,A[:,:3],np.c_[Q,np.ones(len(Q))]);piv=np.argmax(W,1);s_=np.sign(np.einsum('ik,jk->ij',q[piv],q));s_[s_==0]=1;qq=np.einsum('ij,ij,jk->ik',W,s_,q);nz=np.linalg.norm(qq,axis=1)>1e-6;qq[~nz]=[0,0,0,1];qq/=np.linalg.norm(qq,axis=1,keepdims=True)
        # ازدواج الرباعيات: دوران r ونقل d
        t=A[:,:3,3];def_=np.zeros((len(BN),4));x,y,z,w=q.T;tx,ty,tz=t.T
        def_[:,0]=.5*(tx*w+ty*z-tz*y);def_[:,1]=.5*(-tx*z+ty*w+tz*x);def_[:,2]=.5*(tx*y-ty*x+tz*w);def_[:,3]=-.5*(tx*x+ty*y+tz*z)
        r=np.einsum('ij,ij,jk->ik',W,s_,q);l=np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-9);dd=np.einsum('ij,ij,jk->ik',W,s_,def_)/l;r=r/l
        v,w0=r[:,:3],r[:,3:];dv,dw=dd[:,:3],dd[:,3:];tr=2*(w0*dv-dw*v+np.cross(v,dv));sc=(W@SCL)[:,None];rp=Q*sc;out=rp+2*np.cross(v,np.cross(v,rp)+w0*rp)+tr
        hand=(np.abs(SCL-1)>1e-3);k=np.clip(W[:,hand].sum(1)*1.0,0,1)[:,None] if hand.any() else 0;out=np.where(nz[:,None],out,Q);return out*(1-k)+lin*k
    go.M=A
    return go
def proxy(P,path):
    v=[];sc=[None]*3;dl=set();st=0;obj=None
    for l in open(path):
        p=l.split()
        if not p or p[0][0]=='#':continue
        if p[0]=='verts':st=1;continue
        if p[0]=='obj_file':obj=p[1]
        if p[0]=='delete_verts':st=2;continue
        if p[0] in('x_scale','y_scale','z_scale'):sc['xyz'.index(p[0][0])]=(int(p[1]),int(p[2]),float(p[3]));continue
        if st==1:
            if len(p)==1:v.append((int(p[0]),)*3+(1,0,0,0,0,0))
            elif len(p)>=9 and p[0].lstrip('-').isdigit():v.append(tuple(map(int,p[:3]))+tuple(map(float,p[3:9])))
            else:st=0
        elif st==2:
            i=0
            while i<len(p):
                if i+2<len(p) and p[i+1]=='-':dl.update(range(int(p[i]),int(p[i+2])+1));i+=3
                else:
                    if p[i].isdigit():dl.add(int(p[i]))
                    i+=1
    a=np.array([q[:3] for q in v]);w=np.array([q[3:6] for q in v]);d=np.array([q[6:9] for q in v]);S=np.array([abs(P[c[0]][k]-P[c[1]][k])/c[2] if c else 1 for k,c in enumerate(sc)])
    Q=np.einsum('ij,ijk->ik',w,P[a])+d*S;W=np.einsum('ij,ijk->ik',np.clip(w,0,None),W0[a]);W/=np.maximum(W.sum(1,keepdims=True),1e-6)
    t=[];f=[]
    for l in open(os.path.join(os.path.dirname(path),obj)):
        p=l.split()
        if not p:continue
        if p[0]=='vt':t.append([float(q) for q in p[1:3]])
        elif p[0]=='f':f.append([tuple(int(k)-1 for k in (q.split('/')+['1'])[:2]) if '/' in q else (int(q)-1,0) for q in p[1:]])
    return Q,W,np.array(t or [[0,0]]),f,dl
def normals(Q,f):
    N=np.zeros_like(Q)
    for q in f:
        q=[k[0] for k in q];n=np.cross(Q[q[1]]-Q[q[0]],Q[q[2]]-Q[q[0]])
        if len(q)>3:n=n+np.cross(Q[q[2]]-Q[q[0]],Q[q[3]]-Q[q[0]])
        for i in q:N[i]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def neigh(f):
    nb={}
    for q in f:
        q=[k[0] for k in q]
        for i in range(len(q)):
            a,b=q[i],q[(i+1)%len(q)];nb.setdefault(a,set()).add(b);nb.setdefault(b,set()).add(a)
    return nb
def smooth(Q,f,n,k=.5,keep=()):
    nb=neigh(f);Q=Q.copy();I=[i for i in nb if i not in keep]
    for _ in range(n):
        A=np.array([Q[list(nb[i])].mean(0) for i in I]);Q[I]+=k*(A-Q[I])
    return Q
def mesh(name,Q,t,f,mat):
    N=normals(Q,f);m={};p=[];n=[];u=[];ix=[]
    for q in f:
        r=[]
        for k in q:
            if k not in m:m[k]=len(m);p+=list(Q[k[0]]);n+=list(N[k[0]]);u+=list(t[k[1]])
            r.append(m[k])
        for i in range(1,len(r)-1):ix+=[r[0],r[i],r[i+1]]
    return dict(name=name,s=[k[0] for k in m],p=np.round(p,4).tolist(),n=np.round(n,4).tolist(),u=np.round(u,5).tolist(),i=ix,mat=mat)
def tex(src,dst,size,fn=None,q=90):
    os.makedirs('out',exist_ok=True);im=Image.open(src).convert('RGBA');im=im.resize((size,size*im.height//im.width),Image.LANCZOS)
    if fn:im=fn(im)
    im.save('out/'+dst+'.png');return dst+'.png'
CL=[-.04,.14]
def arms(P,down,bend=.18,leg=.1,curl=1):
    J=joints(P);R={}
    for s,sg in(('L',1),('R',-1)):
        B=SK['bones'];h=J[B['upperarm01.'+s]['head']];w=J[B['wrist.'+s]['head']];d=w-h;ang=np.arctan2(abs(d[0]),-d[1]);q=ang-down;R['clavicle.'+s]=rot([0,0,-sg],q*CL[0]);R['shoulder01.'+s]=rot([0,0,-sg],q*CL[1]);R['upperarm01.'+s]=rot([1,0,0],-.02)@rot([0,0,-sg],q*(1-CL[0]-CL[1]));R['lowerarm01.'+s]=rot([1,0,0],-bend)
        R['upperleg01.'+s]=rot([0,0,-sg],leg);R['foot.'+s]=rot([0,0,sg],leg)
        jn=lambda b,e='head':J[B[b+'.'+s][e]]
        ds={q:jn(f'finger{q}-3','tail')-jn(f'finger{q}-1') for q in range(2,6)};md=ds[3]/np.linalg.norm(ds[3])
        for fi in range(2,6):
            a=ds[fi]/np.linalg.norm(ds[fi]);b=a*.22+md*.78+np.array([0,0,(3.4-fi)*.035]);b/=np.linalg.norm(b);c=np.cross(a,b);l=np.linalg.norm(c);sp=rot(c,np.arctan2(l,a@b)) if l>1e-6 else np.eye(3)
            for k in(1,2,3):
                cu=rot([.35,0,-sg],((.10,.20,.16)[k-1]+.035*(fi-2))*curl);R[f'finger{fi}-{k}.{s}']=cu@sp if k==1 else cu
        R['finger1-1.'+s]=rot([0,1,0],sg*.22);R['finger1-2.'+s]=rot([0,1,0],sg*.12)
    return R

def beard(im,P,strength):
    """لحية قصيرة: قناع من مواضع الوجه يُرسم على خريطة البشرة، ثم شعيرات دقيقة."""
    from PIL import ImageDraw
    S=im.width;B=BASE;m=Image.new('L',(S,S));d=ImageDraw.Draw(m);J=lambda e0,e1,x:np.clip((x-e0)/(e1-e0),0,1)
    x,y,z=abs(B[:,0]),B[:,1],B[:,2]
    low=J(6.98,6.72,y)*J(5.95,6.12,y);cheek=J(.0,.16,(x-.30)*1.0+(6.66-y)*.9+.02);side=J(6.98,6.85,y)*J(.52,.6,x)*J(.05,.3,z);mo=((x<.30)&(y>6.62)&(y<6.80)&(z>1.2))*J(6.62,6.66,y)
    lip=np.exp(-((x/.27)**4+((y-6.555)/.085)**4));w=np.clip(np.maximum(np.maximum(low*np.clip(cheek+J(6.52,6.46,y),0,1),side*.8),mo*.85),0,1)*(1-np.clip(lip*1.6,0,1))*J(-.1,.3,z)
    for g,f in F:
        if g!='body':continue
        q=[k[0] for k in f]
        if not all(BASE[i][1]>5.7 for i in q):continue
        c=int(255*np.mean(w[q]));d.polygon([(VT[k[1]][0]*S,(1-VT[k[1]][1])*S) for k in f],fill=c)
    m=m.filter(ImageFilter.GaussianBlur(S/170));M=np.asarray(m).astype(float)/255;r=np.random.default_rng(3);h=r.random((S,S));h=np.asarray(Image.fromarray((h*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))).astype(float)/255;h=np.clip((h-h.mean())/h.std()*.5+.62,0,1)
    a=np.asarray(im).astype(float);k=(M*strength*h)[...,None];a[...,:3]=a[...,:3]*(1-k)+np.array([34,26,22])*k;return Image.fromarray(a.clip(0,255).astype('uint8'))
SKTOP=int(np.argmax(BASE[:13380,1]))

def paint(P,tone,lip,who):
    """بشرة مرسومة: لون واحد ناعم، وخدود ووجنتان وشفتان، مع ربع أثر الظل من الخريطة الأصلية."""
    from PIL import ImageDraw
    S=2048;B=BASE;x,y,z=abs(B[:,0]),B[:,1],B[:,2];J=lambda e0,e1,v:np.clip((v-e0)/(e1-e0),0,1)
    gs=lambda cx,cy,sx,sy:np.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2))*J(.4,.9,z)
    L=dict(blush=gs(.52,6.93,.26,.2),nose=gs(0,6.95,.14,.12)*J(1.35,1.6,z),ear=J(.80,.88,x)*J(6.6,6.8,y)*J(7.6,7.4,y),lip=np.exp(-((x/.285)**4+((y-6.555)/.078)**4))*J(1.05,1.2,z),hand=J(4.2,4.9,x),beard=np.zeros(len(B)),hair=np.zeros(len(B)),tee=np.zeros(len(B)))
    if who=='saad':
        low=J(6.98,6.86,y)*J(6.0,6.12,y);side=J(7.35,7.15,y)*J(.60,.70,x)*J(.0,.35,z)*J(6.0,6.2,y);jaw=J(.34,.50,x+(6.62-y)*.55);mo=J(.36,.30,x)*J(6.60,6.65,y)*J(6.84,6.79,y)*J(1.1,1.2,z);chin=J(6.48,6.42,y)
        L['beard']=np.maximum.reduce([low*np.maximum(jaw,chin),side,mo])*(1-np.clip(np.exp(-((x/.30)**4+((y-6.555)/.10)**4))*1.5,0,1))
        L['hair']=np.maximum(J(7.50,7.80,y+.14*np.abs(x)),J(.84,.90,x)*J(7.0,7.4,y)*J(1.1,.8,z))*(y>7);pass
    if who=='nasser':
        mo=J(.46,.36,x)*J(6.56,6.60,y+.10*np.clip(x-.18,0,1))*J(6.86,6.80,y)*J(.9,1.05,z);low=J(6.98,6.80,y)*J(6.0,6.15,y)*np.maximum(J(.34,.55,x+(6.62-y)*.55),J(6.48,6.40,y))
        L['beard']=np.maximum(mo,low*.42)*(1-np.clip(np.exp(-((x/.30)**4+((y-6.545)/.075)**4))*1.5,0,1));L['hair']=np.maximum(J(7.50,7.80,y+.14*np.abs(x)),np.maximum(J(.74,.82,x)*J(6.95,7.15,y)*J(1.0,.75,z),J(.35,.05,z)*J(6.55,6.75,y)))*(y>6.5)
    out={}
    fs=[f for g,f in F if g=='body']
    for k,w in L.items():
        m=Image.new('L',(S,S));d=ImageDraw.Draw(m)
        for f in fs:
            v=np.mean(w[[q[0] for q in f]])
            if v>.02:d.polygon([(VT[q[1]][0]*S,(1-VT[q[1]][1])*S) for q in f],fill=int(255*v))
        out[k]=np.asarray(m.filter(ImageFilter.GaussianBlur(dict(lip=6,beard=7,hair=14,tee=1.2).get(k,20)))).astype(float)[...,None]/255
    a=np.ones((S,S,3))*tone
    rn=np.random.default_rng(4);sp=np.asarray(Image.fromarray((rn.random((S,S))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.0))).astype(float);sp=np.clip((sp-sp.mean())/sp.std()*.13+.88,.5,1.15)[...,None]
    out['beard']=out['beard']*sp;out['hair']=out['hair']*sp
    for k,c,w in(('blush',[226,120,98],.30),('nose',[222,120,98],.22),('ear',[222,120,98],.35),('hand',[214,130,100],.18),('beard',[188,182,174] if who=='nasser' else [58,42,35],.97 if who=='nasser' else .60),('hair',[172,166,160] if who=='nasser' else [46,33,28],.80),('tee',[236,236,232],1.),('lip',lip,.55 if who=='saad' else .62)):
        a=a*(1-out[k]*w)+np.array(c)*out[k]*w
    if who=='layla' :
        from PIL import ImageDraw
        m=Image.new('L',(S,S));d=ImageDraw.Draw(m);tr=[(f,[BASE[q[0]] for q in f]) for f in fs if min(BASE[q[0]][1] for q in f)>6 and max(BASE[q[0]][2] for q in f)>.6]
        cx=np.array([np.mean(v,0) for _,v in tr])
        def uv(p):
            f,v=tr[int(np.argmin(np.linalg.norm(cx-p,axis=1)))];v=np.array(v);w=1/(np.linalg.norm(v-p,axis=1)+1e-3);w/=w.sum();return tuple((w@np.array([[VT[q[1]][0]*S,(1-VT[q[1]][1])*S] for q in f])))
        def zf(px,py):
            k=np.argsort((BASE[:13380,0]-px)**2+(BASE[:13380,1]-py)**2+(BASE[:13380,2]<.6)*9)[:4];return BASE[k,2].mean()
        for sg in(1,-1):
            for pts,wd,al in(([(.30,6.84),(.36,6.74),(.41,6.64),(.43,6.54)],4,120),([(.70,7.33),(.77,7.36),(.83,7.40)],3,95),([(.70,7.28),(.78,7.27),(.85,7.26)],3,95),([(.24,7.13),(.36,7.07),(.50,7.07)],3,80)):
                q=[];
                for a0,b0 in zip(pts,pts[1:]):
                    for t in np.linspace(0,1,8):px,py=a0[0]+(b0[0]-a0[0])*t,a0[1]+(b0[1]-a0[1])*t;q.append(uv(np.array([sg*px,py,zf(sg*px,py)])))
                d.line(q,fill=al,width=wd)
        ln=np.asarray(m.filter(ImageFilter.GaussianBlur(4))).astype(float)[...,None]/255;a=a*(1-ln)+np.array([176,112,88])*ln
    src=Image.open(X+('skins/young_caucasian_male/young_lightskinned_male_diffuse.png' if who!='layla' and who!='yusuf' else 'skins/young_caucasian_female/young_lightskinned_female_diffuse.png')).convert('L').resize((S,S)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(2.5));g=np.asarray(src).astype(float);r=np.asarray(src.filter(ImageFilter.GaussianBlur(60))).astype(float);a*=(1+.55*np.clip(g/np.maximum(r,20)-1,-.45,.25))[...,None]
    os.makedirs('out',exist_ok=True);Image.fromarray(a.clip(0,255).astype('uint8')).save(f'out/{who}_skin.png');return f'{who}_skin.png'
def eyetex(iris):
    from PIL import ImageDraw
    im=Image.open(X+'eyes/materials/brown_eye.png').convert('RGBA').resize((1024,1024));a=np.asarray(im).astype(float);h=1024;yy,xx=np.mgrid[:h,:h];r=np.hypot(xx-h/2,yy-h/2)/h
    return im,a,r

def near(p):return int(np.argmin(np.linalg.norm(BASE[:13380]-p,axis=1)))
def bump(Q,c,r,mv,sc=(0,0,0)):
    """يزيح ما حول نقطة ويكبّره بتدرج ناعم حتى حدود القطع الناقص."""
    d=(Q-c)/np.array(r,float);w=np.clip(1-(d**2).sum(1),0,1)**2;return Q+w[:,None]*(np.array(mv)+(Q-c)*np.array(sc))
def warp(P,who):
    ec=P[14598:14670].mean(0);no=P[near([0,7.0,1.75])];m=P[near([.29,6.555,1.2])];ch=P[near([0,6.2,1.45])];ck=P[near([.62,6.85,1.0])];br=P[near([.35,7.55,1.35])];S=who=='saad'
    def f(Q):
        for s in(1,-1):
            k=[s,1,1];Q=bump(Q,ec*k,(.85,.8,1.2),(0,0,.01),(.17,.20,.10));Q=bump(Q,m*k,(.30,.22,.4),(s*.05,.075,-.02))
        return bump(Q,no,(.5,.55,.7),(0,0,-.03),(-.10,-.05,-.08))
    return f
def solid(im,color,cut=60,grow=9):
    """حاجب سميك بلون واحد بدل الشعيرات."""
    a=im.getchannel('A').filter(ImageFilter.GaussianBlur(3)).filter(ImageFilter.MaxFilter(grow)).point(lambda v:255 if v>cut else 0).filter(ImageFilter.GaussianBlur(2));o=Image.new('RGBA',im.size,tuple(color)+(255,));o.putalpha(a);return o
def eyes(path,iris):
    S=1024;yy,xx=np.mgrid[:S,:S]/S;a=np.ones((S,S,3))*[246,243,236]
    for cx,cy in((.2925,.71),(.7075,.2975)):
        r=np.hypot(xx-cx,yy-cy);J=lambda e0,e1:np.clip((r-e0)/(e1-e0),0,1)[...,None]
        a=a*(1-.16*J(.17,.28));k=1-J(.132,.139);c=np.array(iris)*(.62+.75*np.clip((yy-cy)/.15*.5+.5,0,1))[...,None];c=c*(1-.6*J(.108,.132));a=a*(1-k)+c*k;p=1-J(.052,.058);a=a*(1-p)+np.array([18,12,10])*p
        h=np.hypot(xx-cx+.045,yy-cy+.055);w=np.clip((.034-h)/.006,0,1)[...,None];a=a*(1-w)+255*w
    al=np.asarray(Image.open(X+'eyes/materials/brown_eye.png').convert('RGBA').resize((S,S)))[...,3:];Image.fromarray(np.concatenate([a.clip(0,255).astype('uint8'),al],-1)).save('out/'+path);return path
def hijab(B,dress,hh):
    """غطاء للرأس حول محور الوجه، وانسدال على الرقبة والكتفين، يُحسبان من الشكل النهائي. hh ارتفاع الرأس من الذقن."""
    top=B[SKTOP,1];chin=B[near([0,6.2,1.45])];u=hh/2.3;C=np.array([0,chin[1]+hh*.50,B[near([.95,7.1,.4])][2]-.02]);U,Vn=84,36;hd=B[(B[:,1]>chin[1]-.05)];d=hd-C;r=np.linalg.norm(d,axis=1);d/=r[:,None];dirs=np.zeros((Vn,U,3));G=np.zeros((Vn,U));t=np.arange(U)/U*2*np.pi
    for j in range(Vn):
        sy=np.sin(t);op=np.radians(49+np.where(sy>0,-7*sy**2,13*sy**2));a=op+(np.pi-op)*(j/(Vn-1));dirs[j]=np.c_[np.sin(a)*np.cos(t),np.sin(a)*sy,np.cos(a)]
    dt=np.einsum('jik,nk->jin',dirs,d)
    for j in range(Vn):
        for i in range(U):
            k=dt[j,i]>np.cos(.15);G[j,i]=r[k].max() if k.any() else np.nan
    G=np.where(np.isnan(G),np.nanmedian(G),G);G=np.minimum(G,1.36*u)
    for _ in range(10):G=(G+np.roll(G,1,1)+np.roll(G,-1,1)+np.vstack([G[:1],G[:-1]])+np.vstack([G[1:],G[-1:]]))/5
    e=np.minimum(np.arange(Vn)/3,1)[:,None];v=np.arange(Vn)[:,None];G=G+(-.09+.19*e+e*(.020*np.sin(t*5+v*.30)+.012*np.sin(t*9-v*.42)))*u;Q=(C+dirs*G[...,None]).reshape(-1,3).tolist()
    f=[[((j*U+i),)*2,((j+1)*U+i,)*2,((j+1)*U+(i+1)%U,)*2,(j*U+(i+1)%U,)*2] for j in range(Vn-1) for i in range(U)];o=len(Q);Nr=44;M=90
    A=np.vstack([B[(B[:,1]<chin[1]+.9*u)&(B[:,1]>chin[1]-3.4)&(abs(B[:,0])<1.9)],dress[(dress[:,1]>chin[1]-3.4)&(abs(dress[:,0])<1.9)]]);nz=B[near([0,5.6,.2])][2]*.0+.25;th=np.arctan2(A[:,2]-nz,A[:,0]);rr=np.hypot(A[:,0],A[:,2]-nz);prof=[];Ys=[]
    for i in range(U):
        ft=max(0,np.sin(t[i]));y0=chin[1]+(.60-.50*ft**.5)*u;ys=np.linspace(y0,y0-3.2,M);dd=abs((th-t[i]+np.pi)%(2*np.pi)-np.pi);R=[]
        for y in ys:
            k=(dd<.2)&(abs(A[:,1]-y)<.14);R.append(rr[k].max() if k.any() else np.nan)
        R=np.array(R);R[:9]=np.nanmin(R[:24])
        for q in range(1,M):R[q]=max(R[q-1],R[q]) if R[q]==R[q] else R[q-1]
        prof.append(R);Ys.append(ys)
    prof=np.array(prof);Ys=np.array(Ys)
    for _ in range(6):prof=(prof+np.roll(prof,1,0)+np.roll(prof,-1,0)+np.c_[prof[:,:1],prof[:,:-1]]+np.c_[prof[:,1:],prof[:,-1:]])/5;Ys=(Ys*2+np.roll(Ys,1,0)+np.roll(Ys,-1,0))/4
    pts=np.zeros((Nr,U,3))
    for i in range(U):
        x=prof[i]+.115;ar=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(Ys[i])))];L=1.34+.62*max(0,np.sin(t[i]))**4+.10*max(0,-np.sin(t[i]))**3+.03*np.sin(t[i]*3+.6);s=np.linspace(0,L,Nr);R=np.interp(s,ar,x);Y=np.interp(s,ar,Ys[i]);w=np.clip(s/1.1,0,1);R=R+w*(.030*np.sin(t[i]*7+s*3.3)+.018*np.sin(t[i]*13-s*4.2))+.05*np.sin(np.pi*np.clip(s/.55,0,1))+.035*np.sin(s*13+2.2*np.sin(t[i]))*np.clip(s/.15,0,1)*np.clip((.9-s)/.3,0,1)-.05*np.clip((s-L+.12)/.12,0,1)+.03*np.exp(-((s-.3)/.18)**2);pts[:,i]=np.c_[R*np.cos(t[i]),Y+w*.03,nz+R*np.sin(t[i])]
    Q+=pts.reshape(-1,3).tolist();f+=[[(o+j*U+i,)*2,(o+j*U+(i+1)%U,)*2,(o+(j+1)*U+(i+1)%U,)*2,(o+(j+1)*U+i,)*2] for j in range(Nr-1) for i in range(U)];return np.array(Q),f

def turban(B,hh):
    top=B[SKTOP,1];u=hh/2.3;hd=B[(B[:,1]>top-1.35*u)&(abs(B[:,0])<1.6)];br=top-.80*u;c=np.array([0,br,hd[:,2].min()*.5+hd[:,2].max()*.5-.06*u]);k=hd[(hd[:,1]>br-.10)&(hd[:,1]<br+.22)];rx=abs(k[:,0]).max();rz=(k[:,2].max()-k[:,2].min())/2;cz=(k[:,2].max()+k[:,2].min())/2
    n=112;t=np.arange(n)/n*2*np.pi;Q=[];f=[]
    for ring in range(4):
        o=len(Q);tilt=[.16,-.17,.12,-.08][ring];y=[.03,.13,.32,.50][ring]*u;big=[.27,.27,.25,.21][ring]*u;sh=[.96,.98,.92,.76][ring];m=22
        for i in range(n):
            for j in range(m):
                a=j/m*2*np.pi;w=big*(1+.10*np.sin(t[i]*3+ring*2)+.045*np.sin(t[i]*11+ring+2*np.cos(a)));w*=1+.055*np.sin(a*5+t[i]*2+ring)+.03*np.sin(a*8-t[i]*3);r=np.cos(a)*w*.70
                Q.append([(rx*sh+r)*np.cos(t[i]),br+y+np.sin(a)*w*.80+tilt*np.sin(t[i]+ring*1.3)*u-.05*np.sin(t[i])*u+.10*u,cz+(rz*sh+r)*np.sin(t[i])])
        f+=[[(o+i*m+j,)*2,(o+i*m+(j+1)%m,)*2,(o+(i+1)%n*m+(j+1)%m,)*2,(o+(i+1)%n*m+j,)*2] for i in range(n) for j in range(m)]
    o=len(Q);m=10
    for j in range(m):
        a=j/(m-1)*np.pi/2
        for i in range(n):Q.append([rx*.84*np.cos(a)*np.cos(t[i]),br+.55*u+.42*u*np.sin(a),cz+rz*.84*np.cos(a)*np.sin(t[i])])
    f+=[[(o+j*n+i,)*2,(o+(j+1)*n+i,)*2,(o+(j+1)*n+(i+1)%n,)*2,(o+j*n+(i+1)%n,)*2] for j in range(m-1) for i in range(n)]
    return np.array(Q),f
def band(Q,y,h,out,n=96,cx=0,xm=2.2,wave=0,arm=None):
    """شريط حول الجسم عند ارتفاع y: حزام أو وشاح خصر، يتبع محيط Q."""
    k=(abs(Q[:,1]-y)<max(h,.25))&(abs(Q[:,0])<xm);A=Q[k];zc=(A[:,2].max()+A[:,2].min())/2;th=np.arctan2(A[:,2]-zc,A[:,0]);r=np.hypot(A[:,0],A[:,2]-zc);t=np.arange(n)/n*2*np.pi-np.pi;R=np.array([np.r_[r[abs((th-a+np.pi)%(2*np.pi)-np.pi)<.14],0].max() for a in t]);bad=R==0;R[bad]=np.interp(t[bad],t[~bad],R[~bad])
    for _ in range(3):R=np.maximum(R,(np.roll(R,1)+np.roll(R,-1))/2)
    p=[(-h,out*.3),(-h*.92,out),(h*.92,out),(h,out*.3)];v=[];rows=len(p)
    for dy,o in p:
        for i,a in enumerate(t):v.append([(R[i]+o)*np.cos(a),y+dy,zc+(R[i]+o)*np.sin(a)])
    f=[[(j*n+i,)*2,((j+1)*n+i,)*2,((j+1)*n+(i+1)%n,)*2,(j*n+(i+1)%n,)*2] for j in range(rows-1) for i in range(n)];return np.array(v,float),f,(t,R,zc)
def cube(v,f,c,s,ry=0,rx=0):
    o=len(v);M=rot([0,1,0],ry)@rot([1,0,0],rx)
    for x in(-1,1):
        for y in(-1,1):
            for z in(-1,1):v.append((M@(np.array([x,y,z])*np.array(s)/2)+c).tolist())
    for q in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)):
        b=len(v);v+= [v[o+k] for k in q];f.append([(b+k,)*2 for k in range(4)])
