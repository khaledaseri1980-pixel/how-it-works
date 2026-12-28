from chars import *
who=sys.argv[1];P=BASE.copy();out=[]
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
def add(*a):out.append(mesh(*a))
body=[f for g,f in F if g=='body']
if who=='saad':
    for r,w in(('caucasian',.72),('african',.16),('asian',.12)):target(P,f'macrodetails/{r}-male-young',w)
    target(P,'macrodetails/universal-male-young-averagemuscle-averageweight',.75);target(P,'macrodetails/universal-male-young-maxmuscle-averageweight',.25)
    target(P,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions',.55)
    for n,w in TOON+[('mouth/mouth-angles-up',.5)]:tt(n,w)
    R=arms(P,.15)
else:
    for a,w in(('young',.68),('old',.32)):
        target(P,f'macrodetails/caucasian-female-{a}',.85*w);target(P,f'macrodetails/asian-female-{a}',.15*w)
        target(P,f'macrodetails/universal-female-{a}-averagemuscle-averageweight',.6*w);target(P,f'macrodetails/universal-female-{a}-averagemuscle-maxweight',.4*w)
    for n,w in TOON+[('mouth/mouth-angles-up',.6)]:tt(n,w)
    R=arms(P,.17)
for s in 'LR':
    for b,k in(('wrist.',1.06),('foot.',1.04)):R[b+s]=R.get(b+s,np.eye(3))@(np.eye(3)*k)
pose=poser(P,R);hide=set();ground=P[:13380,1].min()
items=dict(saad=['clothes/male_casualsuit01/male_casualsuit01','clothes/shoes03/shoes03','hair/short02/short02','eyebrows/eyebrow010/eyebrow010','eyes/high-poly/high-poly','eyelashes/eyelashes01/eyelashes01'],layla=['clothes/shoes01/shoes01','eyebrows/eyebrow001/eyebrow001','eyes/high-poly/high-poly','eyelashes/eyelashes01/eyelashes01'])[who]
T=dict()
if who=='saad':
    def skin(im):
        a=np.asarray(im).astype(float);a[...,:3]*=[.90,.80,.70];return beard(soft(Image.fromarray(a.clip(0,255).astype('uint8')),9),P,.62)
    T['skin']=tex(X+'skins/young_caucasian_male/young_lightskinned_male_diffuse.png','saad_skin',2048,skin)
    def navy(im):
        a=np.asarray(im).astype(float);l=np.maximum(a[...,:3].mean(-1,keepdims=True)/255,.2);a[...,:3]=l**.75*np.array([58,104,176])*1.5;return soft(Image.fromarray(a.clip(0,255).astype('uint8')),7,1.1)
    T['male_casualsuit01']=tex(X+'clothes/male_casualsuit01/male_casualsuit01_diffuse.png','saad_suit',2048,navy);T['short02']=tex(X+'hair/short02/short02_diffuse.png','saad_hair',1024,lambda im:soft(Image.fromarray((np.asarray(im)*[.55,.42,.36,1]).astype('uint8')),15))
else:
    T['skin']=tex(X+'skins/middleage_caucasian_female/middleage_lightskinned_female_diffuse.png','layla_skin',2048,lambda im:Image.fromarray((np.asarray(im)*[.97,.90,.83,1]).astype('uint8')) if 0 else soft(Image.fromarray((np.asarray(im)*[.98,.91,.84,1]).astype('uint8')),13))
for it in items:
    n=it.split('/')[-1];Q,W,t,f,dl=proxy(P,X+it+'.mhclo');hide|=dl if 'eye' not in n else set()
    if n.startswith('shoes'):f=[q for q in f if np.mean([Q[k[0]][1] for k in q])<ground+(.95 if who=='saad' else 1.3)]
    mat=dict(kind=n)
    if n.startswith('eyebrow'):T[n]=tex(X+it+'.png',who+'_brow',512,lambda im:tint(im,(44,30,24) if who=='saad' else (88,62,48)))
    if n=='high-poly':T[n]=eyes(who+'_eye.png',[128,74,38] if who=='saad' else [112,84,44])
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
    add(n,pose(Q,W),t,f,mat)
if who=='layla':
    up=[f for g,f in F if g=='helper-tights'];sk=[f for g,f in F if g=='helper-skirt'];hr=[f for g,f in F if g=='helper-hair']
    Q=P.copy();N=normals(Q,up);I=list({k[0] for q in up for k in q});Q[I]+=N[I]*.07;waist=P[18002:18722,1].max()
    Q=smooth(Q,up,6,.5);ar={i for i in I if abs(P[i][0])>1.25 or P[i][1]<waist-.6};Q2=smooth(Q,up,30,.5,ar);n2=normals(Q2,up);Q2[[i for i in I if i not in ar]]+=n2[[i for i in I if i not in ar]]*.10;Q=smooth(Q2,up,2,.5);tp=pose(Q,W0)
    up=[q for q in up if np.mean([P[k[0]][1] for k in q])>waist-.9]
    UV=lambda Q:np.c_[np.arctan2(Q[:,0],Q[:,2])/np.pi*1.6,Q[:,1]*.35]
    T['shoes01']=tex(X+'clothes/shoes01/shoes01_diffuse.png','layla_shoes01',512,lambda im:Image.fromarray((np.asarray(im)*[.30,.28,.30,1]).astype('uint8')))
    def cloth(name,Q,f,mat):add(name,Q,UV(Q),[[(k[0],k[0]) for k in q] for q in f],mat)
    cloth('dress',tp,up,dict(kind='dress'))
    Q=P.copy();N=normals(Q,sk);I=list({k[0] for q in sk for k in q});top=P[I,1].max();Q[I]+=N[I]*np.clip((top-P[I,1])/1.6,0,1)[:,None]*.12-N[I]*.03;Q=smooth(Q,sk,4,.4);cloth('skirt',pose(Q,W0),sk,dict(kind='dress'))
    hide|={i for i in range(13380) if P[i][1]<6.0 and W0[i][[BN.index(b) for b in BN if 'wrist' in b or 'finger' in b or 'metac' in b]].sum()<.5 and P[i][1]>-7.0 and np.hypot(P[i][0],P[i][2])>-1 and P[i][1]<5.35}|{i for i in range(13380) if P[i][1]>P[SKTOP,1]-1.0 and P[i][2]<.2}
body=[q for q in body if not all(k[0] in hide for k in q)]
T['skin']=paint(P,np.array([222,160,112]) if who=='saad' else np.array([240,188,150]),[190,92,78] if who=='saad' else [206,96,92],who)
add('skin',pose(P,W0),VT,body,dict(kind='skin',map=T['skin']))
WF=warp(P,who)
for m in out:
    if m['name']!='scarf':m['p']=WF(np.array(m['p']).reshape(-1,3)).reshape(-1).tolist()
# النِّسب الكرتونية: رأس كبير وساقان قصيرتان، يكبر الرأس من الرقبة تدريجيًا
ny=P[SKTOP,1]-2.35;K=1.17;hip=.2
def shape(Q,scarf=0):
    a=Q.copy();t=np.clip((a[:,1]-ny+.30)/.85,0,1);t=t*t*(3-2*t)*(np.abs(a[:,0])<1.6);a+=(a-[0,ny,.30])*[K-1,K-1,K-1]*t[:,None]
    lo=np.minimum(a[:,1]-hip,0);k=.05;a[:,1]-=lo*k;g=np.clip(-lo/5,0,1)
    if who=='saad':a[:,0]*=1-.0*g
    y=a[:,1];w=np.exp(-((y-1.7)/1.7)**2);a[:,2]+=w*np.clip(a[:,2],0,None)*(.02 if who=='saad' else .08);a[:,0]*=1+w*(np.abs(a[:,0])<2)*(.0 if who=='saad' else .05);return a
for m in out:m['p']=shape(np.array(m['p']).reshape(-1,3)).reshape(-1).tolist()
if who=='layla':
    B=shape(WF(pose(P,W0)[:13380]));dr=np.vstack([np.array(m['p']).reshape(-1,3) for m in out if m['name']=='dress']);hq,hf=hijab(B,dr,B[SKTOP,1]-B[near([0,6.2,1.45]),1]);cloth('scarf',hq,hf,dict(kind='scarf'))
y0=min(min(m['p'][1::3]) for m in out)
for m in out:m['p']=[round((v-(y0 if i%3==1 else 0))*.1,5) for i,v in enumerate(m['p'])]
for m in out:
    a=np.array(m['p']).reshape(-1,3);t=np.array(m['i']).reshape(-1,3);key={};ids=np.array([key.setdefault(tuple(np.round(v,4)),len(key)) for v in a]);n=np.zeros((len(key),3));cr=np.cross(a[t[:,1]]-a[t[:,0]],a[t[:,2]]-a[t[:,0]])
    for k in range(3):np.add.at(n,ids[t[:,k]],cr)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);m['n']=np.round(n[ids],4).reshape(-1).tolist()
json.dump(out,open(f'out/{who}.json','w'));print(who,[(m['name'],len(m['p'])//3) for m in out],'h',max(max(m['p'][1::3]) for m in out))
