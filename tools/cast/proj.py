# يسقط صورة سعد المرجعية (أمام وجانب وخلف) على وجهه وشعره
import numpy as np
from PIL import Image,ImageFilter
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter
FR=[((358,632),(287,630)),((587,632),(607,630)),((402,635),(357,648)),((545,635),(537,648)),((314,632),(213,630)),((632,630),(682,628)),((358,615),(287,600)),((587,615),(607,600)),((358,648),(287,660)),((587,648),(607,660)),((470,750),(441,800)),((422,775),(360,835)),((522,775),(522,835)),((472,790),(441,865)),((472,632),(441,640)),((388,843),(328,948)),((556,843),(568,946)),((472,853),(448,955)),((472,832),(448,925)),((475,900),(448,1005)),((475,1020),(450,1175)),((262,775),(165,850)),((688,775),(785,850)),((320,945),(230,1045)),((640,930),(735,1015)),((242,640),(147,640)),((705,640),(800,660)),((258,520),(165,460)),((684,500),(765,450)),((440,445),(441,385)),((330,455),(250,365)),((610,478),(650,415)),((190,640),(92,640)),((753,640),(879,640)),((230,772),(130,835)),((715,772),(815,832)),((430,215),(441,48)),((180,440),(66,400)),((745,430),(879,400)),((270,300),(185,190)),((650,265),(735,160)),((305,1060),(240,1200)),((648,1060),(738,1200))]
SD=[((12,655),(24,725)),((45,685),(85,770)),((85,545),(205,570)),((105,545),(262,570)),((75,490),(205,490)),((83,722),(192,848)),((48,715),(92,840)),((78,810),(132,975)),((125,858),(205,1036)),((330,760),(500,880)),((355,508),(625,497)),((330,665),(570,738)),((403,570),(695,590)),((318,580),(525,570)),((265,575),(485,605)),((190,435),(370,375)),((55,415),(78,380)),((22,375),(32,300)),((330,192),(520,42)),((630,430),(898,360)),((562,738),(738,868)),((425,610),(670,680)),((432,682),(700,830)),((242,880),(330,1048)),((543,800),(745,950)),((110,270),(130,190)),((560,255),(790,140))]
K=2*6*np.tan(np.radians(2.1))
def tps(L,sm=2.):
    a=np.array(L,float);return RBFInterpolator(a[:,0],a[:,1],kernel='thin_plate_spline',smoothing=sm)
def fill(im,ok):
    i=distance_transform_edt(~ok,return_distances=False,return_indices=True);return im[i[0],i[1]]
def raster(m,S,ymin):
    P=np.array(m['p']).reshape(-1,3);N=np.array(m['n']).reshape(-1,3);U=np.array(m['u']).reshape(-1,2);T=np.array(m['i']).reshape(-1,3);O=np.full((S,S,6),np.nan)
    for t in T:
        if P[t][:,1].max()<ymin:continue
        q=np.c_[U[t][:,0]*S,(1-U[t][:,1])*S]-.5;x0,y0=np.floor(q.min(0)).astype(int)-1;x1,y1=np.ceil(q.max(0)).astype(int)+2;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S),min(y1,S)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));a,b,c=q;d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(d)<1e-9:continue
        u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d;v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d;w=1-u-v;k=(u>-.12)&(v>-.12)&(w>-.12);W=np.stack([u,v,w],-1)[k];sub=O[y0:y1,x0:x1];sub[k]=np.c_[W@P[t],W@N[t]]
    return O
def smp(im,q):return np.stack([map_coordinates(im[...,c],[q[:,1],q[:,0]],order=1,mode='nearest') for c in range(3)],-1)
def sub(m):
    P=np.array(m['p']).reshape(-1,3);U=np.array(m['u']).reshape(-1,2);T=np.array(m['i']).reshape(-1,3)
    for it in range(1):
        E={};P=list(P);U=list(U);L=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E:E[k]=len(P);P.append((P[a]+P[b])/2);U.append((U[a]+U[b])/2)
            return E[k]
        for a,b,c in T:x,y,z=mid(a,b),mid(b,c),mid(c,a);L+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        P=np.array(P);U=np.array(U);T=np.array(L);key={};I=np.array([key.setdefault(tuple(np.round(v,5)),len(key)) for v in P]);n=len(key);Q=np.zeros((n,3));Q[I]=P;ed=np.unique(np.sort(np.vstack([I[T[:,[0,1]]],I[T[:,[1,2]]],I[T[:,[2,0]]]]),1),axis=0,return_counts=False);al=np.sort(np.vstack([I[T[:,[0,1]]],I[T[:,[1,2]]],I[T[:,[2,0]]]]),1);e2,cn=np.unique(al,axis=0,return_counts=True);bd=np.zeros(n,bool);bd[e2[cn==1].ravel()]=True
        for lam in(.5,-.42,.5,-.42):
            A=np.zeros((n,3));d=np.zeros(n);np.add.at(A,ed[:,0],Q[ed[:,1]]);np.add.at(A,ed[:,1],Q[ed[:,0]]);np.add.at(d,ed[:,0],1);np.add.at(d,ed[:,1],1);D=A/np.maximum(d,1)[:,None]-Q;D[bd]=0;Q=Q+lam*D
        P=Q[I]
    g=P-[0,1.66,0];g/=np.linalg.norm(g,axis=1,keepdims=True);a=np.arctan2(g[:,0],g[:,2]);b=np.arcsin(g[:,1].clip(-1,1));w=np.clip((P[:,1]-1.62)/.05,0,1)*(.12+.75*np.clip((g[:,2]-.1)/.5,0,1));P=P+g*(w*(.0022*np.sin(a*26+np.sin(b*7)*2.4)+.0016*np.sin(a*43-b*9)+.002*np.sin(b*21+a*6)))[:,None]
    N=np.zeros((n,3));c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(N,I[T[:,k]],c)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);m.update(p=np.round(P,5).ravel().tolist(),u=np.round(U,5).ravel().tolist(),i=T.ravel().tolist(),n=np.round(N[I],4).ravel().tolist())
def run(out):
    sub([m for m in out if m['name']=='short02'][0])
    R=[np.asarray(Image.open(f'r{k}.png').convert('RGB')).astype(float) for k in(1,2,3)];M={m['name']:m for m in out};front,side=tps(FR),tps(SD);h=np.array(M['short02']['p']).reshape(-1,3);hx,(y0,y1)=abs(h[:,0]).max(),(h[:,1].min(),h[:,1].max())
    for name,S,file in(('skin',2048,'saad_skin'),('short02',1024,'saad_hair')):
        hair=name=='short02';im=[]
        for q in R:
            l=q.mean(-1);sat=q.max(-1)-q.min(-1);ok=(l<92)&(sat<45) if hair else ~((sat<16)&(l>120))&~((q[...,2]>q[...,0]*1.25))
            if hair:
                ok=gaussian_filter(ok.astype(float),2)>.75
            else:ok=gaussian_filter(ok.astype(float),3)>.9
            im.append(fill(q,ok))
        O=raster(M[name],S,1.40 if not hair else 0);k=~np.isnan(O[...,0]);p=O[k][:,:3];n=O[k][:,3:];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);
        if hair:
            c=np.array([0,1.68,.0]);g=p-c;g/=np.linalg.norm(g,axis=1,keepdims=True);n=g
        sc=lambda z:6/(6-z);fp=np.c_[472.5+p[:,0]*1215/K*sc(p[:,2]),607.5-(p[:,1]-1.65)*1215/K*sc(p[:,2])];s2=np.abs(p[:,0]);sp=np.c_[480-p[:,2]*1050/K*sc(s2),525-(p[:,1]-1.65)*1050/K*sc(s2)]
        F=smp(im[0],front(fp));D=smp(im[1],side(sp));wf=np.clip(n[:,2],0,1)**2.2;wd=np.abs(n[:,0])**(2.6 if hair else 3.4)*(1 if hair else .9);wb=np.clip(-n[:,2],0,1)**2.2*1.
        B=smp(im[2],np.c_[385+p[:,0]/-hx*340,860-(p[:,1]-y0)/(y1-y0)*805]) if hair else D
        if not hair:wb*=.6
        up=np.clip(n[:,1],0,1)**2*.4 if hair else 0;wf=wf+up;W=np.c_[wf,wd,wb]+1e-4;W/=W.sum(1,keepdims=True);C=F*W[:,:1]+D*W[:,1:2]+B*W[:,2:]
        f=Image.open(f'out/{file}.png').convert('RGBA');a=np.asarray(f.resize((S,S),Image.LANCZOS)).astype(float).copy()
        if hair:a[k,:3]=(np.clip(C,0,255)/255)**1.0*255*.74
        else:
            a[k,:3];t=np.clip((p[:,1]-1.455)/.05,0,1)[:,None];lm=C.mean(-1,keepdims=True);C=C*(1+.30*np.clip((110-lm)/70,0,1)*(p[:,1:2]<1.62));ref=np.array([214,152,112.]);C=(C/255)**.93*255
            v=out_tone(a,ref);a=v;a[k,:3]=a[k,:3]*(1-t)+C*t
        Image.fromarray(a.clip(0,255).astype('uint8')).save(f'out/{file}.png')
    out[:]=[m for m in out if m['name']not in('eyebrow010','tester')]
def out_tone(a,ref):
    m=np.median(a[a[...,3]>0][:,:3],0);a[...,:3]*=ref/m;return a
