from chars5 import *
from bodies import BODY
who=sys.argv[1];C=BODY.get(who,{});P=BASE.copy();out=[]
import os
def tt(n,w):
    if os.path.exists(D+'targets/'+n+'.target'):target(P,n,w)
    else:print('لا يوجد',n)
TOON=[(f'eyes/{s}-eye-scale-incr',.35) for s in 'lr']+[(f'eyes/{s}-eye-bag-decr',.8) for s in 'lr']+[('nose/nose-hump-decr',.4),('nose/nose-scale-horiz-decr',.25)]
def tint(im,c):
    o=Image.new('RGBA',im.size,tuple(c)+(255,));o.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(1.2)).point(lambda v:min(255,int(v*1.15))));return o
def soft(im,n=9,sat=1.18):
    from PIL import ImageEnhance
    A=im.getchannel('A');r=im.convert('RGB').filter(ImageFilter.MedianFilter(n)).filter(ImageFilter.GaussianBlur(n/4));r=ImageEnhance.Color(r).enhance(sat);r=r.convert('RGBA');r.putalpha(A);return r
def drape(Q,up,sk):
    # القماش يتدلى من أعرض موضع فوقه ولا يلتصق بما تحته
    I=np.array(sorted({k[0] for q in sk for k in q}));A=Q[I];c=A[:,2].mean();n=72;t=(np.arange(n)+.5)/n*2*np.pi-np.pi;top=A[:,1].max();lo=A[:,1].min();m=40;ys=np.linspace(top,lo,m)
    U=up[(abs(up[:,0])<1.75)&(up[:,1]<top+1.3)&(up[:,1]>top-1.2)&(up[:,2]<3)]
    def pol(V):return np.arctan2(V[:,0],V[:,2]-c),np.hypot(V[:,0],V[:,2]-c)
    ta,ra=pol(A);tu,ru=pol(U);G=np.zeros((m,n));d=lambda x,y:abs((x-y+np.pi)%(2*np.pi)-np.pi)
    for j in range(n):
        k=d(ta,t[j])<.16;best=0
        for i in range(m):
            q=k&(abs(A[:,1]-ys[i])<.35);v=ra[q].max() if q.any() else 0
            w=(d(tu,t[j])<.16)&(U[:,1]>=ys[i]-.1);v=max(v,ru[w].max()*min(1,.955+.009*i) if w.any() else 0);best=max(best*C.get('fall',.995),v);G[i,j]=best
    for _ in range(4):G=(G*2+np.roll(G,1,1)+np.roll(G,-1,1))/4;G[1:-1]=(G[1:-1]*2+G[:-2]+G[2:])/4
    y=np.clip((top-A[:,1])/(top-lo),0,1)*(m-1);i=np.minimum(y.astype(int),m-2);f=y-i;x=((ta+np.pi)/(2*np.pi)*n-.5)%n;j=x.astype(int)%n;g=x-np.floor(x);J=(j+1)%n
    r=(G[i,j]*(1-g)+G[i,J]*g)*(1-f)+(G[i+1,j]*(1-g)+G[i+1,J]*g)*f;s=y/(m-1);r=r*(1+C.get('flare',.05)*s)*(1+s*.022*np.sin(ta*9+.6));Q=Q.copy()
    Q[I,0]=np.sin(ta)*r;Q[I,2]=c+np.cos(ta)*r;return Q
def robe(tp,up,Qs,sk):
    # نصف سفلي يخرج من داخل الثوب ملاصقًا له، فيبدو قطعة واحدة
    S=[];g=[(a,b) for a in np.linspace(0,1,7) for b in np.linspace(0,1,7)]
    for q in up:
        v=tp[[k[0] for k in q]]
        if len(v)==4:S+=[(v[0]*(1-a)+v[1]*a)*(1-b)+(v[3]*(1-a)+v[2]*a)*b for a,b in g]
    S=np.array(S);I=np.array(sorted({k[0] for q in sk for k in q}));A=Qs[I];top=A[:,1].max()+.75;lo=A[:,1].min();c=A[:,2].mean();n=96;m=64;ys=np.linspace(top,lo,m);t=np.arange(n)/n*2*np.pi-np.pi
    W_=[];
    for q in sk:
        v=Qs[[k[0] for k in q]];W_+=[(v[0]*(1-a)+v[1]*a)*(1-b)+(v[-1]*(1-a)+v[-2]*a)*b for a,b in g[::2]]
    W_=np.array(W_);G=np.full((m,n),np.nan)
    def pol(V):return np.arctan2(V[:,0],V[:,2]-c),np.hypot(V[:,0],V[:,2]-c)
    ts,rs=pol(S);tw,rw=pol(W_);d=lambda x,y:abs((x-y+np.pi)%(2*np.pi)-np.pi);wm=S[:,1].min()+.35
    for j in range(n):
        k=d(ts,t[j])<.05;kw=d(tw,t[j])<.07;best=0
        for i in range(m):
            q=k&(abs(S[:,1]-ys[i])<.07);v=rs[q].mean() if q.any() and ys[i]>wm else np.nan
            if v!=v:v=0;e=kw&(abs(W_[:,1]-ys[i])<.08);v=rw[e].mean()*.94 if e.any() else 0
            # فوق البطن يتبع الجسم، وتحته يتدلى
            dn=ys[i]<top-1.05;best=max(best*.996,v) if dn else v;G[i,j]=best
    for _ in range(6):G=(G*2+np.roll(G,1,1)+np.roll(G,-1,1))/4
    for _ in range(5):G[1:-1]=(G[1:-1]*2+G[:-2]+G[2:])/4
    k=np.linspace(0,1,m)[:,None];G+=np.clip((np.arange(m)-1)/7,0,1)[:,None]*.10-.055;fo=C.get('fold',.03);G*=1+C.get('flare',.05)*.8*k**1.5+k**1.2*fo*(np.sin(t*9+.6+k*1.1)*.6+np.sin(t*15-k*1.9+2)*.4+np.sin(t*23+k*2.5)*.18);G[-1]-=.05
    P_=np.stack([np.sin(t)*G,np.repeat(ys[:,None],n,1),c+np.cos(t)*G],-1).reshape(-1,3);return P_,[[(i*n+j,)*2,((i+1)*n+j,)*2,((i+1)*n+(j+1)%n,)*2,(i*n+(j+1)%n,)*2] for i in range(m-1) for j in range(n)]
SKIN={}
def add(*a):out.append(mesh(*a))
body=[f for g,f in F if g=='body']
def turn(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);l=np.linalg.norm(c);return rot(c,np.arctan2(l,a@b))
if who=='saad':
    for r,w in(('caucasian',.72),('african',.16),('asian',.12)):target(P,f'macrodetails/{r}-male-young',w)
    target(P,'macrodetails/universal-male-young-averagemuscle-averageweight',1.)
    target(P,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',.55)
    for n,w in TOON+[('mouth/mouth-angles-up',.12),('expression/units/caucasian/eye-left-closure',.13),('expression/units/caucasian/eye-right-closure',.13),('measure/measure-shoulder-dist-incr',.25)]:tt(n,w)
    CL[:]=[.12,.18];R=arms(P,.10,-.46,.115,1.7)
elif who=='nasser':
    for a,w in(('young',.42),('old',.58)):
        for q,k in(('caucasian',.55),('african',.35),('asian',.10)):target(P,f'macrodetails/{q}-male-{a}',k*w)
        target(P,f'macrodetails/universal-male-{a}-averagemuscle-averageweight',.55*w);target(P,f'macrodetails/universal-male-{a}-averagemuscle-maxweight',.45*w)
    for n,w in TOON+[('mouth/mouth-angles-up',.45),('nose/nose-width1-incr',.3),('nose/nose-volume-incr',.35)]:tt(n,w)
    tt('expression/units/caucasian/mouth-corner-puller',.18)
    for n in('eye-left-closure','eye-right-closure'):tt('expression/units/caucasian/'+n,.10)
    CL[:]=[.0,.14];R=arms(P,.10,.24,.10,1.7)
    for n,w in json.loads(os.environ.get('MORPH','[]')):target(P,'expression/units/caucasian/'+n,w)
else:
    for a,w in((('young',.68),('old',.32)) if who=='layla' else (('young',.97),('old',.03))):
        target(P,f'macrodetails/caucasian-female-{a}',(.85 if who=='layla' else .70)*w);target(P,f'macrodetails/asian-female-{a}',(.15 if who=='layla' else .12)*w);who=='layla' or target(P,f'macrodetails/african-female-{a}',.18*w)
        target(P,f'macrodetails/universal-female-{a}-averagemuscle-averageweight',(.6 if who=='layla' else .92)*w);target(P,f'macrodetails/universal-female-{a}-averagemuscle-maxweight',(.4 if who=='layla' else .08)*w)
    for n,w in TOON+[('mouth/mouth-angles-up',.6)]:tt(n,w)
    for n in ('mouth-corner-puller',):tt('expression/units/caucasian/'+n,.24)
    for n,w in(('mouth-compression',.15),('eye-left-closure',.08),('eye-right-closure',.08)):tt('expression/units/caucasian/'+n,w)
    if who=='yusuf':
        for n,w in(('chin/chin-width-decr',.35),('nose/nose-width1-decr',.3),('head/head-oval',.5),('eyebrows/eyebrows-angle-up',.25),('cheek/l-cheek-bones-incr',.4),('cheek/r-cheek-bones-incr',.4)):tt(n,w)
    CL[:]=[.0,.15];R=arms(P,.17,.18,.13)
    J0=joints(P)
    for s,sg in(('L',1),('R',-1)):
        B_=SK['bones'];h=lambda b,e='head':J0[B_[b+'.'+s][e]]
        R['upperarm01.'+s]=rot([1,0,0],-.10)@R['upperarm01.'+s]
        up=R['clavicle.'+s]@R['shoulder01.'+s]@R['upperarm01.'+s];d=h('wrist')-h('lowerarm01')
        f=np.array([-sg*float(os.environ.get('FX','.62')),float(os.environ.get('FY','-.22')),float(os.environ.get('FZ','.62'))]);R['lowerarm01.'+s]=turn(d,up.T@f)
        R['wrist.'+s]=np.eye(3)
    for n,w in json.loads(os.environ.get('MORPH','[]')):target(P,'expression/units/caucasian/'+n,w)
P0=P.copy();R0=arms(P0,C.get('down',.10),C.get('bend',.2),C.get('leg',.10),1.7)
for n,w in C.get('morph',{}).items():
    for q in ([n.replace('*','l'),n.replace('*','r')] if '*' in n else [n]):tt(q,w)
if 'arms' in C:
    J0=joints(P)
    for sg,(a,b,f) in zip((1,-1),C['arms']):
        s_='LR'[sg<0];B_=SK['bones'];h=lambda b_,e='head':J0[B_[b_+'.'+s_][e]];R['upperarm01.'+s_]=rot([0,0,1],sg*b)@rot([1,0,0],-a)@R0['upperarm01.'+s_];up_=R['clavicle.'+s_]@R['shoulder01.'+s_]@R['upperarm01.'+s_]
        if f:R['lowerarm01.'+s_]=turn(h('wrist')-h('lowerarm01'),up_.T@np.array([-sg*f[0],f[1],f[2]]))
        else:R['lowerarm01.'+s_]=R0['lowerarm01.'+s_]
        R['wrist.'+s_]=np.eye(3)
for s in 'LR':
    for b,k in(('wrist.',C.get('hand',1.06)),('foot.',C.get('foot',1.04))):R[b+s]=R.get(b+s,np.eye(3))@(np.eye(3)*k)
pose=poser(P,R);hide=set();ground=P[:13380,1].min()
items=dict(saad=['clothes/male_casualsuit01/male_casualsuit01','clothes/shoes03/shoes03','hair/short02/short02','eyebrows/eyebrow010/eyebrow010','eyes/high-poly/high-poly','eyelashes/eyelashes01/eyelashes01'],layla=['clothes/shoes01/shoes01','eyebrows/eyebrow001/eyebrow001','eyes/high-poly/high-poly','eyelashes/eyelashes01/eyelashes01'])['saad' if who=='saad' else 'layla']
T=dict()
if who=='saad':
    def skin(im):
        a=np.asarray(im).astype(float);a[...,:3]*=[.90,.80,.70];return beard(soft(Image.fromarray(a.clip(0,255).astype('uint8')),9),P,.62)
    T['skin']=tex(X+'skins/young_caucasian_male/young_lightskinned_male_diffuse.png','saad_skin',2048,skin)
    def navy(im):
        a=np.asarray(im).astype(float);l=np.maximum(a[...,:3].mean(-1,keepdims=True)/255,.2);a[...,:3]=l**.75*np.array([38,78,176])*1.5;return soft(Image.fromarray(a.clip(0,255).astype('uint8')),7,1.1)
    T['male_casualsuit01']=tex(X+'clothes/male_casualsuit01/male_casualsuit01_diffuse.png','saad_suit',2048,navy);T['short02']=tex(X+'hair/short02/short02_diffuse.png','saad_hair',1024,lambda im:soft(Image.fromarray((np.asarray(im)*[.55,.42,.36,1]).astype('uint8')),15))
else:
    T['skin']=tex(X+'skins/middleage_caucasian_female/middleage_lightskinned_female_diffuse.png',who+'_skin',2048,lambda im:Image.fromarray((np.asarray(im)*[.97,.90,.83,1]).astype('uint8')) if 0 else soft(Image.fromarray((np.asarray(im)*[.98,.91,.84,1]).astype('uint8')),13))
for it in items:
    n=it.split('/')[-1];Q,W,t,f,dl=proxy(P,X+it+'.mhclo');hide|=dl if 'eye' not in n else set()
    if n.startswith('shoes'):f=[q for q in f if np.mean([Q[k[0]][1] for k in q])<ground+(.95 if who=='saad' else 1.3)]
    mat=dict(kind=n)
    if n.startswith('eyebrow'):T[n]=tex(X+it+'.png',who+'_brow',512,lambda im:tint(im,(44,30,24) if who=='saad' else ((88,62,48) if who=='layla' else ((150,143,136) if who=='nasser' else (40,27,22)))))
    if n=='high-poly':T[n]=eyes(who+'_eye.png',[84,46,20] if who=='saad' else ([112,84,44] if who=='layla' else [78,46,24]))
    if n=='male_casualsuit01':
        from PIL import ImageDraw
        im=Image.open('out/saad_suit.png').convert('RGBA');mk=Image.new('L',im.size);dd=ImageDraw.Draw(mk);S=im.width
        for q in f:
            if np.mean([Q[k[0]][1] for k in q])<1.62:dd.polygon([(t[k[1]][0]*S,(1-t[k[1]][1])*S) for k in q],fill=255,outline=255)
        a=np.asarray(im).astype(float);k=np.asarray(mk).astype(float)[...,None]/255;l=np.clip(a[...,:3].mean(-1,keepdims=True)/118,.62,1.3);a[...,:3]=a[...,:3]*(1-k)+l*np.array([124,98,70])*k;Image.fromarray(a.clip(0,255).astype('uint8')).save('out/saad_suit.png')
    if n not in T:
        c=[q for q in glob.glob(X+os.path.dirname(it)+'/*.png') if 'normal' not in q and '_ao' not in q];T[n]=tex(X+'eyes/materials/brown_eye.png','eye',512) if n=='high-poly' else tex(c[0],who+'_'+n,512)
    mat['map']=T[n];nm=glob.glob(X+os.path.dirname(it)+'/*_normal.png')
    if nm:mat['nm']=tex(nm[0],who+'_'+n+'_n',1024)
    SKIN[n]=W;add(n,pose(Q,W),t,f,mat)
AR=[BN.index(b) for b in BN if any(k in b for k in('arm','wrist','finger','metac','shoulder'))]
def subdiv(Q,W,f,n=1):
    for _ in range(n):
        f=[[k[0] for k in q] for q in f];E={};Q=list(Q);W=list(W);G=[];nq=len(Q)
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E:E[k]=len(Q);Q.append((Q[a]+Q[b])/2);W.append((W[a]+W[b])/2)
            return E[k]
        for q in f:
            c_=len(Q);Q.append(np.mean([Q[x] for x in q],0));W.append(np.mean([W[x] for x in q],0));L=len(q);e=[mid(q[a],q[(a+1)%L]) for a in range(L)]
            G+=[[(q[a],)*2,(e[a],)*2,(c_,)*2,(e[a-1],)*2] for a in range(L)]
        Q=np.array(Q);W=np.array(W);f=G
    return Q,W,f
def loops(f):
    cn={}
    for q in f:
        v=[k[0] for k in q]
        for a in range(len(v)):x,y=v[a],v[(a+1)%len(v)];cn.setdefault((min(x,y),max(x,y)),[]).append((x,y))
    nx={x:y for e in cn.values() if len(e)==1 for x,y in e};o=[]
    while nx:
        a=next(iter(nx));l=[a];b=nx.pop(a)
        while b in nx and b!=a:l.append(b);b=nx.pop(b)
        o.append(l)
    return [l for l in o if len(l)>8]
def rim(Q,W,l,r,inn=.0,m=8):
    # حاشية مطوية على حافة القماش: لها سماكة وظل
    p=Q[l].copy()
    for _ in range(3):p=(p*2+np.roll(p,1,0)+np.roll(p,-1,0))/4
    c=p.mean(0);t=np.roll(p,-1,0)-np.roll(p,1,0);t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9);o=p-c;o-=(o*t).sum(1,keepdims=True)*t;o/=np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9);b=np.cross(t,o);n=len(l);V=[];WW=[]
    for i in range(n):
        for j in range(m):a=j/m*2*np.pi;V.append(p[i]+o[i]*(np.cos(a)*r[0]+inn)+b[i]*np.sin(a)*r[1]);WW.append(W[l[i]])
    return np.array(V),np.array(WW),[[(i*m+j,)*2,(((i+1)%n)*m+j,)*2,(((i+1)%n)*m+(j+1)%m,)*2,(i*m+(j+1)%m,)*2] for i in range(n) for j in range(m)]
if who!='saad':
    up=[f for g,f in F if g=='helper-tights'];sk=[f for g,f in F if g=='helper-skirt'];hr=[f for g,f in F if g=='helper-hair']
    Q=P.copy();N=normals(Q,up);I=np.array(sorted({k[0] for q in up for k in q}));waist=P[18002:18722,1].max();waist0=P0[18002:18722,1].max();aw=W0[:,AR].sum(1)
    J1=joints(P);ex=np.abs(P[:,0]);wr=abs(J1[SK['bones']['wrist.L']['head']][0]);el=abs(J1[SK['bones']['lowerarm01.L']['head']][0]);sh=abs(J1[SK['bones']['upperarm01.L']['head']][0]);k_=np.clip((ex-sh)/(wr-sh),0,1.1)*(aw>.5)
    loose=C.get('loose',.10);cuff=C.get('cuff',.16);infl=loose*(1-np.clip(aw,0,1))+np.clip(aw,0,1)*(.09+(cuff-.09)*k_**1.6);Q[I]+=N[I]*infl[I,None]
    leg={int(i) for i in I if P0[i][1]<waist0-.6};arm={int(i) for i in I if aw[i]>.45 and i not in leg}
    Q=smooth(Q,up,4,.5);tr=smooth(Q,up,C.get('melt',14),.5,leg|arm);kk=np.clip(1-aw*2.2,0,1)[:,None];Q=Q*(1-kk)+tr*kk;n2=normals(Q,up);Q+=n2*kk*.05
    up=[q for q in up if np.mean([P0[k[0]][1] for k in q])>waist0-.9]
    Q2,W2,up2=subdiv(Q,W0,up,1);Q2=smooth(Q2,up2,1,.5)
    # ثنيات عند المرفق والإبط وعلى الساعد
    a2=W2[:,AR].sum(1);N2=normals(Q2,up2);x2=np.abs(Q2[:,0]);u=(x2-sh)/(wr-sh);ph=Q2[:,2]*2.1+Q2[:,1]*1.3
    wrk=np.exp(-((u-(el-sh)/(wr-sh))/.17)**2)*.034*np.sin(u*25+ph*.7)+np.exp(-((u-.86)/.13)**2)*.024*np.sin(u*30+ph*.6)+np.exp(-((u-.06)/.10)**2)*.022*np.sin(u*24+ph);Q2+=N2*(wrk*np.clip(a2*1.5,0,1))[:,None]
    tp=pose(Q2,W2);UV=lambda Q:np.c_[np.arctan2(Q[:,0],Q[:,2])/np.pi*1.6,Q[:,1]*.35]
    T['shoes01']=tex(X+'clothes/shoes01/shoes01_diffuse.png',who+'_shoes01',512,lambda im:Image.fromarray((np.asarray(im)*[.30,.28,.30,1]).astype('uint8')))
    def cloth(name,Q,f,mat,W=None):
        SKIN[name]=W;add(name,Q,UV(Q),[[(k[0],k[0]) for k in q] for q in f],mat)
    Qk=P.copy();Nk=normals(Qk,sk);Ik=list({k[0] for q in sk for k in q});top=P[Ik,1].max();Qk[Ik]+=Nk[Ik]*np.clip((top-P[Ik,1])/1.6,0,1)[:,None]*.10;Qk=smooth(Qk,sk,4,.4);Qk=drape(pose(Qk,W0),tp[a2<.25],sk)
    RQ,rf=robe(tp,[q for q in up2 if max(a2[k[0]] for k in q)<.3],Qk,sk);cloth('skirt',RQ,rf,dict(kind='dress'))
    # ما تحت الخصر من القطعة العليا يدخل تحت السفلى
    rt=RQ[:,1].max();cz=RQ[:,2].mean();k_=np.clip((rt-.80-tp[:,1])/.35,0,1)*(a2<.3)*.16;tp[:,0]*=1-k_;tp[:,2]=cz+(tp[:,2]-cz)*(1-k_)
    cloth('dress',tp,up2,dict(kind='dress'),W2)
    # الحواشي: عنق وكمّان وذيل
    tv=[];tw=[];tf=[]
    for l in loops(up2):
        c_=tp[l].mean(0)
        if a2[l].mean()<.5 and c_[1]<4:continue
        neck_=a2[l].mean()<.5
        if neck_ and who!='nasser':continue
        v,w_,f_=rim(tp,W2,l,(.055,.17) if neck_ and who=='nasser' else ((.05,.07) if neck_ else (.045,.10)),.0);o=len(tv);tf+=[[(k[0]+o,)*2 for k in q] for q in f_];tv+=v.tolist();tw+=w_.tolist()
    cloth('trim',np.array(tv),tf,dict(kind='dress'),np.array(tw))
    hide|={i for i in range(13380) if P0[i][1]<6.0 and W0[i][[BN.index(b) for b in BN if 'wrist' in b or 'finger' in b or 'metac' in b]].sum()<.5 and P0[i][1]>-7.0 and np.hypot(P0[i][0],P0[i][2])>-1 and P0[i][1]<5.35}|({i for i in range(13380) if ((abs(P0[i][0])>.62 and P0[i][1]<6.1) or P0[i][1]<5.45 or (abs(P0[i][0])>1.0 and P0[i][1]<6.6) or (P0[i][2]<.45 and P0[i][1]<6.3)) and W0[i][[BN.index(b) for b in BN if 'wrist' in b or 'finger' in b or 'metac' in b]].sum()<.5 and P0[i][1]>-7} if who=='nasser' else set())|({i for i in range(13380) if P0[i][1]>P0[SKTOP,1]-1.0 and P0[i][2]<.2} if who!='nasser' else set())
body=[q for q in body if not all(k[0] in hide for k in q)]
T['skin']=paint(P,np.array([222,160,112]) if who=='saad' else np.array([240,188,150] if who=='layla' else ([196,138,98] if who=='nasser' else [226,170,128])),[188,104,84] if who=='saad' else ([204,112,100] if who=='layla' else ([164,92,78] if who=='nasser' else [184,84,84])),who)
PS=P.copy()
if who=='nasser':
    k_=(P0[:,1]>5.2)&(P0[:,1]<7.0)&(np.arange(len(P0))<13380);f_=(np.clip((6.75-P0[:,1])/.5,0,1)*np.clip((.7-P0[:,2])/.4,0,1)*k_)[:,None];PS=P-normals(P,[q for g_,q in F if g_=='body'])*f_*.09
add('skin',pose(PS,W0),VT,body,dict(kind='skin',map=T['skin']))
WF=warp(P,who)
for m in out:
    if m['name']!='scarf':m['p']=WF(np.array(m['p']).reshape(-1,3)).reshape(-1).tolist()
# النِّسب الكرتونية: رأس كبير وساقان قصيرتان، يكبر الرأس من الرقبة تدريجيًا
ny=P[SKTOP,1]-2.35;K=C.get('head',1.17);hip=.2
def shape(Q,scarf=0):
    a=Q.copy();t=np.clip((a[:,1]-ny+.30)/.85,0,1);t=t*t*(3-2*t)*(np.abs(a[:,0])<1.6);a+=(a-[0,ny,.30])*[K-1,K-1,K-1]*t[:,None]
    lo=np.minimum(a[:,1]-hip,0);k=.05;a[:,1]-=lo*k;g=np.clip(-lo/5,0,1)
    if who=='saad':a[:,0]*=1-.0*g
    y=a[:,1];w=np.exp(-((y-1.7)/1.7)**2);a[:,2]+=w*np.clip(a[:,2],0,None)*(.02 if who=='saad' else C.get('front',.08));a[:,0]*=1+w*(np.abs(a[:,0])<2)*(.0 if who=='saad' else C.get('side',.05))
    if who=='saad':q=np.clip((y-1.2)/2.4,0,1);q=q*q*(3-2*q);h=np.clip((6.2-y)/.9,0,1);a[:,0]*=1-.07*q*h*h*(3-2*h)
    if C.get('stoop'):
        # انحناء الظهر: يدور ما فوق الخصر قليلًا قليلًا، ويبقى الوجه ناظرًا أمامه
        st=C['stoop'];y=a[:,1];h=y-2.2;b=np.clip(h,0,None);t=np.clip(h/max(ny-2.2,1),0,1);a[:,2]+=st*b*t*1.0;a[:,1]-=st*st*b*t*.5
    return a
for m in out:m['p']=shape(np.array(m['p']).reshape(-1,3)).reshape(-1).tolist()
if who!='saad':
    B=shape(WF(pose(P,W0)[:13380]));dr=np.vstack([np.array(m['p']).reshape(-1,3) for m in out if m['name']=='dress']);hq,hf=turban(B,B[SKTOP,1]-B[near([0,6.2,1.45]),1]) if who=='nasser' else hijab(B,dr,B[SKTOP,1]-B[near([0,6.2,1.45]),1]);cloth('scarf',hq,hf,dict(kind='scarf'))
if who=='saad':
    A=np.array([m for m in out if m['name']=='male_casualsuit01'][0]['p']).reshape(-1,3);yb=float(os.environ.get('YB','1.62'));bv,bf,(bt,bR,zc)=band(A,yb,.16,.05,xm=1.38);cloth0=lambda n,Q,f,mt:add(n,np.array(Q),np.array(Q)[:,:2]*.3,f,mt);cloth0('belt',bv,bf,dict(kind='belt'))
    at=lambda a,o:np.array([(np.interp(a,bt,bR)+o)*np.cos(a),yb,zc+(np.interp(a,bt,bR)+o)*np.sin(a)]);v=[];f=[];[cube(v,f,at(np.pi/2,.075)+np.array(o),q) for o,q in(((-.17,0,0),(.04,.30,.05)),((.17,0,0),(.04,.30,.05)),((0,.13,0),(.38,.04,.05)),((0,-.13,0),(.38,.04,.05)),((.04,0,.01),(.22,.03,.04)))];cloth0('buckle',v,f,dict(kind='metal'))
    v=[];f=[]
    for yy in np.arange(yb+.5,5.2,.62):
        k=A[(abs(A[:,0])<.14)&(abs(A[:,1]-yy)<.16)]
        if len(k) and k[:,2].max()>.3:cube(v,f,np.array([0,yy,k[:,2].max()+.012]),(.09,.09,.03))
    sh=[m for m in out if m['name']=='shoes03'][0];q=np.array(sh['p']).reshape(-1,3);ys=q[:,1].min()
    from PIL import ImageDraw
    im=Image.open('out/saad_shoes03.png').convert('RGB');im=Image.fromarray((np.asarray(im)*.75).astype('uint8'));dd=ImageDraw.Draw(im);uu=np.array(sh['u']).reshape(-1,2);S=im.width
    for t3 in np.array(sh['i']).reshape(-1,3):
        if q[t3][:,1].mean()<ys+.24:dd.polygon([(uu[k][0]*S,(1-uu[k][1])*S) for k in t3],fill=(118,116,114),outline=(118,116,114))
    im.save('out/saad_shoes03.png')
    if v:cloth0('buttons',v,f,dict(kind='button'))
else:
    if who=='nasser':
        D_=np.array([m for m in out if m['name']=='dress'][0]['p']).reshape(-1,3);S_=np.array([m for m in out if m['name']=='skirt'][0]['p']).reshape(-1,3);fz=lambda x,y:(lambda k:(np.exp(-((D_[k,0]-x)/.12)**2-((D_[k,1]-y)/.12)**2)*D_[k,2]).sum()/np.exp(-((D_[k,0]-x)/.12)**2-((D_[k,1]-y)/.12)**2).sum())((abs(D_[:,0]-x)<.5)&(abs(D_[:,1]-y)<.5)&(D_[:,2]>.2))
        yt=D_[(abs(D_[:,0])<.12)&(D_[:,2]>.2)][:,1].max()-.10;v=[];f=[];ny_=26
        for i_ in range(ny_):
            yy=yt-1.75*i_/(ny_-1)
            for xx,o_ in((-.15,-.03),(-.135,.028),(.135,.028),(.15,-.03)):v.append([xx,yy,fz(xx,yy)+o_])
        f=[[(a_*4+b_,)*2,((a_+1)*4+b_,)*2,((a_+1)*4+b_+1,)*2,(a_*4+b_+1,)*2] for a_ in range(ny_-1) for b_ in range(3)];o_=len(v);v+=[[x_,y_,z_-(.07 if k_ else 0)] for k_ in(0,1) for x_,y_,z_ in v[-4:]];f.append([(o_+q_,)*2 for q_ in range(4)]);cloth('placket',np.array(v),f,dict(kind='dress'))
        v=[];f=[];[cube(v,f,np.array([0,yt-.22-.44*q_,fz(0,yt-.22-.44*q_)+.035]),(.075,.075,.03)) for q_ in range(4)];cloth('buttons',np.array(v),f,dict(kind='button',color=0xe8e2d4))
    A=np.array([m for m in out if m['name']=='dress'][0]['p']).reshape(-1,3);K_=np.array([m for m in out if m['name']=='skirt'][0]['p']).reshape(-1,3);i0=int(np.argmin(abs(K_[:64*96:96,1]-(K_[:,1].max()-.72))))
    if who!='nasser':
        cx=K_.mean(0)*[0,0,1];R_=[];
        for q_,(i_,o_) in enumerate(((i0,.0),(i0,.05),(i0+1,.055),(i0+2,.055),(i0+3,.05),(i0+3,.0))):
            w_=K_[i_*96:(i_+1)*96].copy();e_=w_-cx;e_[:,1]=0;e_/=np.linalg.norm(e_,axis=1,keepdims=True);R_+= (w_+e_*o_).tolist()
        cloth('sash',np.array(R_),[[(a_*96+b_,)*2,((a_+1)*96+b_,)*2,((a_+1)*96+(b_+1)%96,)*2,(a_*96+(b_+1)%96,)*2] for a_ in range(5) for b_ in range(96)],dict(kind='dress',color=0x37586a))

# الهيكل: سبع عشرة عظمة تُجمع إليها أوزان المكتبة
RIG=dict(hips=('root',None,'pelvis'),spine=('spine04','hips'),chest=('spine02','spine'),neck=('neck01','chest'),head=('head','neck'))
for s_ in 'LR':RIG.update({'clav'+s_:('clavicle.'+s_,'chest'),'up'+s_:('upperarm01.'+s_,'clav'+s_),'lo'+s_:('lowerarm01.'+s_,'up'+s_),'hand'+s_:('wrist.'+s_,'lo'+s_),'thigh'+s_:('upperleg01.'+s_,'hips'),'shin'+s_:('lowerleg01.'+s_,'thigh'+s_),'foot'+s_:('foot.'+s_,'shin'+s_)})
RN=list(RIG);own={RIG[k][0]:k for k in RN}
def boss(b):
    while b:
        if b in own:return RN.index(own[b])
        b=SK['bones'][b]['parent']
    return 0
for a_,b_ in(('spine05','hips'),('spine03','spine'),('spine01','chest')):pass
RM=np.zeros((len(BN),len(RN)));RM[np.arange(len(BN)),[boss(b) for b in BN]]=1
JP=joints(P);HD=np.array([JP[SK['bones'][RIG[k][0]]['head']] for k in RN]);HD=np.array([pose.M[BN.index(RIG[k][0])][:3]@np.r_[h,1] for k,h in zip(RN,HD)]);HD=shape(HD)
from scipy.spatial import cKDTree
SB=shape(WF(pose(P,W0)[:13380]));KT=cKDTree(SB);WB=W0[:13380]@RM
ix=RN.index
for m in out:
    Q_=np.array(m['p']).reshape(-1,3);n=m['name'];src=SKIN.get(n);src=W0 if n=='skin' else src
    if n=='skirt':
        hp=HD[ix('thighL'),1];kn=HD[ix('shinL'),1];an=HD[ix('footL'),1];y_=Q_[:,1];u=np.clip((hp+.5-y_)/(hp+.5-kn),0,1);u=u*u*(3-2*u)*.78;L_=np.clip(.5+Q_[:,0]/3.4,0,1);L_=L_*L_*(3-2*L_);dn=np.clip((kn+.6-y_)/(kn+.6-an),0,1)*.45*u;w=np.zeros((len(Q_),len(RN)));w[:,ix('hips')]=1-u;w[:,ix('thighL')]=L_*(u-dn);w[:,ix('thighR')]=(1-L_)*(u-dn);w[:,ix('shinL')]=L_*dn;w[:,ix('shinR')]=(1-L_)*dn
    elif n in('sash','belt','buckle'):w=np.zeros((len(Q_),len(RN)));w[:,0]=1
    elif src is not None:w=src[m['s']]@RM
    else:
        dd,ii=KT.query(Q_,k=24);w=(WB[ii]/(dd[...,None]+.08)).sum(1)
        if n=='scarf' and who=='nasser':w=np.zeros_like(w);w[:,ix('head')]=1
    if n in('dress','trim'):
        for k in('handL','handR'):w[:,ix('lo'+k[-1])]+=w[:,ix(k)];w[:,ix(k)]=0
        k=w[:,[ix(q) for q in('thighL','thighR','shinL','shinR','footL','footR')]].sum(1);w[:,ix('hips')]+=k;w[:,[ix(q) for q in('thighL','thighR','shinL','shinR','footL','footR')]]=0
        if n=='trim':
            low=Q_[:,1]<HD[ix('shinL'),1]
    m['W']=w
y0=min(min(m['p'][1::3]) for m in out);SC=C['tall']/(max(max(m['p'][1::3]) for m in out)-y0) if 'tall' in C else .1
for m in out:m['p']=[round((v-(y0 if i%3==1 else 0))*SC,6) for i,v in enumerate(m['p'])]
for m in out:
    a=np.array(m['p']).reshape(-1,3);t=np.array(m['i']).reshape(-1,3);key={};ids=np.array([key.setdefault(tuple(np.round(v,4)),len(key)) for v in a]);n=np.zeros((len(key),3));cr=np.cross(a[t[:,1]]-a[t[:,0]],a[t[:,2]]-a[t[:,0]])
    for k in range(3):np.add.at(n,ids[t[:,k]],cr)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);m['n']=np.round(n[ids],4).reshape(-1).tolist()
if who=='nasser':
    from scipy.spatial import cKDTree
    d_,k_=[next(m for m in out if m['name']==q) for q in('dress','skirt')];g=lambda m,q:np.array(m[q]).reshape(-1,3);D_,Dn,K_,Kn=g(d_,'p'),g(d_,'n'),g(k_,'p'),g(k_,'n');o=abs(D_[:,0])<.21;w_,ii=cKDTree(D_[o]).query(K_,k=5);w_=1/(w_+.004);un=(Dn[o][ii]*w_[...,None]).sum(1);un/=np.linalg.norm(un,axis=1,keepdims=True);t=np.clip((K_[:,1].max()-K_[:,1]-.045)/.085,0,1)[:,None];t=t*t*(3-2*t);n=un*(1-t)+Kn*t;n/=np.linalg.norm(n,axis=1,keepdims=True);k_['n']=np.round(n,4).reshape(-1).tolist()
if who=='saad':
    import proj;proj.run(out)
HD=(HD-[0,y0,0])*SC
for m in out:
    n_=len(m['p'])//3;w=m.pop('W');m.pop('s',None)
    if len(w)!=n_:w=np.zeros((n_,len(RN)));w[:,ix('head')]=1
    t=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,t,1);v/=v.sum(1,keepdims=True);m['j']=t.reshape(-1).tolist();m['w']=np.round(v,4).reshape(-1).tolist()
json.dump(dict(names=RN,up=[RIG[k][1] for k in RN],at=np.round(HD,5).tolist()),open(f"out/{who}{os.environ.get('SUF','')}.rig.json",'w'))
json.dump(out,open(f"out/{who}{os.environ.get('SUF','')}.json",'w'));print(who,[(m['name'],len(m['p'])//3) for m in out],'h',max(max(m['p'][1::3]) for m in out))
