# Builds film/head.bin (generic sculpted head, not a real person) from the CC0 MakeHuman data in the npm package ara3d-data@1.4.0
# and the targets.npz of the PyPI package makehuman 1.3.2 (assets CC0): python3 -I build_head.py <ara3d-data>/assets targets.npz film/head.bin
import sys,gzip,json,struct,numpy as np
A,TG,OUT=sys.argv[1:4]
def pack(f):
    d=gzip.decompress(open(f'{A}/{f}','rb').read());n=struct.unpack('<I',d[4:8])[0];m=json.loads(d[8:8+n]);b=8+n;b+=-b%4
    T={'Float32Array':'f4','Uint32Array':'u4','Uint16Array':'u2','Int16Array':'i2','Uint8Array':'u1','Int8Array':'i1','Int32Array':'i4'}
    return m['meta'],{a['name']:np.frombuffer(d,'<'+T[a['type']],a['length'],b+a['offset']) for a in m['arrays']}
bm,b=pack('base.pack')

P=b['positions'].reshape(-1,3).astype(float).copy();F=b['faceVerts'].reshape(-1,4).astype(int)
Z=np.load(TG);K={k[8:-6]:k[:-6] for k in Z.files if k.endswith('.index')}
def add(name,w=1.):
    k=K[name];v=Z[k+'.vector'].astype(float).reshape(-1,3);np.add.at(P,Z[k+'.index'].astype(int),w*v*(1e-3 if Z[k+'.vector'].dtype.kind=='i' else 1.))
def both(n,w):add(n.replace('/','/l-'),w);add(n.replace('/','/r-'),w)
for e,w in(('caucasian',.6),('african',.2),('asian',.2)):add(f'macrodetails/{e}-male-young',w*.68);add(f'macrodetails/{e}-male-old',w*.32)
for a,w in(('young',.68),('old',.32)):add(f'macrodetails/universal-male-{a}-averagemuscle-averageweight',w*.5);add(f'macrodetails/universal-male-{a}-maxmuscle-averageweight',w*.5)
# sculpted, classical proportions
add('head/head-oval',.35);add('chin/chin-bones-incr',.3);add('chin/chin-prominent-incr',.25);add('chin/chin-width-incr',.15)
both('cheek/cheek-bones-incr',.35);both('cheek/cheek-volume-decr',.15);add('nose/nose-greek-incr',.3);add('nose/nose-point-width-decr',.2)
add('eyebrows/eyebrows-trans-forward',.15);both('eyes/eye-height2-incr',.45);both('eyes/eye-height1-incr',.25);add('mouth/mouth-upperlip-volume-incr',.25);add('mouth/mouth-lowerlip-volume-incr',.2);add('neck/neck-scale-horiz-decr',.3)
J=lambda n:P[bm['joints'][n]].mean(0)
em,e=pack('proxies/eyes_high-poly.pack')
ref=e['refs'].reshape(-1,3).astype(int);wt=e['weights'].reshape(-1,3);off=e['offsets'].reshape(-1,3).copy()
for a,(i,j,d) in enumerate(em['scale']):off[:,a]*=abs(P[i,a]-P[j,a])/d
EP=(P[ref]*wt[...,None]).sum(1)+off;EF=e['faceVerts'].reshape(-1,4).astype(int)
def sub(P,F):                                                    # Catmull-Clark
    n=len(P);fp=P[F].mean(1);E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2);Es=np.sort(E,1);u,inv,c=np.unique(Es,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel()
    fi=np.repeat(np.arange(len(F)),4);es=np.zeros((len(u),3));np.add.at(es,inv,fp[fi]);mid=P[u].mean(1);ep=np.where((c==2)[:,None],(mid*2+es)/4,mid)
    val=np.zeros(n);np.add.at(val,F.ravel(),1);Q=np.zeros((n,3));np.add.at(Q,F.ravel(),np.repeat(fp,4,0));R=np.zeros((n,3));en=np.zeros(n)
    for k in(0,1):np.add.at(R,u[:,k],mid);np.add.at(en,u[:,k],1)
    v=np.maximum(val,1)[:,None];en=np.maximum(en,1)[:,None];NP=(Q/v+2*R/en+(v-3)*P)/v
    bd=np.zeros(n,bool);bd[u[c==1].ravel()]=1;B=np.zeros((n,3))
    for k in(0,1):np.add.at(B,u[c==1][:,k],P[u[c==1][:,1-k]])
    NP=np.where(bd[:,None],P*.75+B/8,NP)
    e4=(n+len(F)+inv).reshape(-1,4);f=n+np.arange(len(F));return np.concatenate([NP,fp,ep]),np.concatenate([np.stack([F[:,k],e4[:,k],f,e4[:,k-1]],1) for k in range(4)])
def compact(P,F):
    u,i=np.unique(F,return_inverse=True);return P[u],i.reshape(F.shape)
eye=(J('eye.L____head')+J('eye.R____head'))/2;H=P[F.min()*0:13380]
top=P[np.unique(F),1].max();ch=J('head____head')
keep=(P[F][...,1]>ch[1]-1.9).all(1)&(np.abs(P[F][...,0])<2.6).all(1);P,F=compact(P,F[keep])
for _ in range(2):P,F=sub(P,F)
EP,EF=sub(*compact(EP,EF));print('verts',len(P),len(EP),'top',top,'eye',eye,'headjoint',ch)
fr=P[(np.abs(P[:,0])<.05)&(P[:,2]>eye[2])];print('bbox',P.min(0),P.max(0))
part=np.r_[np.zeros(len(P)),np.ones(len(EP))];F=np.r_[F,EF+len(P)];P=np.r_[P,EP]
U=1.0/((top-(eye[1]))/1.03*1.0);cz=(P[:,2][part==0].min()+eye[2])/2
O=np.array([0,eye[1]-.0,ch[2]]);P=(P-O)*U;P[:,1]-=.02
def normals(P,F):
    n=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]]);N=np.zeros_like(P)
    for k in range(4):np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
N=normals(P,F)
# baked ambient occlusion: depth maps from many directions
rng=np.arange(160)+.5;ph=np.arccos(1-2*rng/160);th=np.pi*(1+5**.5)*rng;D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
S=np.r_[P,P[F].mean(1)];ao=np.zeros(len(P));wsum=np.zeros(len(P))
for d in D:
    a=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);c=np.cross(d,a);R=190
    g=lambda X:((X@a+2.6)/5.2*R).astype(int)*R+((X@c+2.6)/5.2*R).astype(int)
    z=np.full(R*R,-9.);np.maximum.at(z,g(S),S@d);w=np.maximum(N@d,0)*(1+.35*d[1]);ao+=w*(P@d>z[g(P)]-.05);wsum+=w
ao=ao/wsum
T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]).astype('<u4')
print('final bbox',P.min(0),P.max(0),len(P),len(T));
print('eye centre',P[part==1].mean(0),np.ptp(P[part==1],0), P[(part==1)&(P[:,0]>0)].mean(0))
open(OUT,'wb').write(struct.pack('<II',len(P),len(T))+np.c_[P,N,ao,part].astype('<f4').tobytes()+T.tobytes())
