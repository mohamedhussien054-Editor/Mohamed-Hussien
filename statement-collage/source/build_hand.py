# Builds film/hand.bin: both hands holding the sheet, posed from the CC0 MakeHuman body (same sources as build_head.py)
# python3 -I build_hand.py <ara3d-data>/assets targets.npz film/hand.bin
import sys,struct,numpy as np
OUT=sys.argv[3];src=open(__file__.replace('build_hand','build_head')).read()
exec(src[:src.index("# sculpted, classical")]);exec(src[src.index("J=lambda n"):src.index("em,e=pack(")]);exec(src[src.index("def sub(P,F)"):src.index("eye=(J(")])
i=src.index("def normals(");exec(src[i:src.index("N=normals(P,F)\n")])
S=.91;nrm=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def rot(ax,d):a=np.radians(d);x,y,z=nrm(ax);K_=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+np.sin(a)*K_+(1-np.cos(a))*K_@K_
def align(a,b):a=nrm(a);b=nrm(b);v=np.cross(a,b);return rot(v if np.linalg.norm(v)>1e-6 else [1,0,0],np.degrees(np.arccos(np.clip(a@b,-1,1))))
H_=lambda b:J(b+'.L____head');T_=lambda b:J(b+'.L____tail');wr=H_('wrist')
f=nrm(H_('finger3-1')-wr);u=H_('finger2-1')-H_('finger5-1');u=nrm(u-f*(u@f));d=-np.cross(f,u)   # finger, thumb-side and back-of-hand directions
print('back of hand',d.round(2))
# ---- pose (degrees) ----
FLEX={2:(10,22,12),3:(14,24,14),4:(17,26,15),5:(18,26,16)};SPREAD={2:-11,3:-4,4:4,5:11}
THUMB=[(-6,20),(0,6),(0,8)]                                       # (towards the palm, across) per joint
FD,DD=nrm([-.60,.45,.62]),[.72,.10,.69];MCP=np.array([1.90,-2.83,1.0]);ARM=nrm([.22,-.93,-.30])
D=nrm(np.array(DD)-FD*(np.array(DD)@FD));UU=np.cross(FD,D)*1.;UU=UU if UU[1]>0 else -UU
names=[q['name'] for q in bm['bones']];M={}
def joint(b,par,R):p=H_(b);A,t=M[par];M[b]=(A@R,A@(p-R@p)+t)
I=(np.eye(3),np.zeros(3));M['wrist']=I
for k in range(1,5):M[f'metacarpal{k}']=I
for k,(a,b_,c) in FLEX.items():
    for s,ang in enumerate((a,b_,c),1):
        n=f'finger{k}-{s}';dr=nrm(T_(n)-H_(n));ax=nrm(np.cross(dr,-d));R=rot(ax,ang)
        if s==1:R=R@rot(-d,-SPREAD[k])
        joint(n,f'metacarpal{k-1}' if s==1 else f'finger{k}-{s-1}',R)
for s,(p,a) in enumerate(THUMB,1):
    n=f'finger1-{s}';dr=nrm(T_(n)-H_(n));joint(n,'wrist' if s==1 else f'finger1-{s-1}',rot(np.cross(dr,-d),a)@rot(np.cross(dr,-u),p))
B0=np.stack([f,u,d],1);B1=np.stack([FD,UU,D],1);G=B1@B0.T;assert np.linalg.det(G)>0
arm=nrm(H_('lowerarm01')-wr);RA=align(arm,G.T@ARM);half=align(arm,nrm(arm+G.T@ARM))
for n,R in(('lowerarm02',RA),('lowerarm01',RA)):M[n]=(R,wr-R@wr)
# ---- skin ----
off,bo,va=b['wOff'],b['wBone'],b['wVal'];keepb={n+'.L' for n in M};tw=np.zeros(len(P));Q=np.zeros_like(P);ws=np.zeros(len(P))
owner=np.repeat(np.arange(len(off)-1),np.diff(off).astype(int))
for bi,n in enumerate(names):
    if n not in keepb:continue
    m=bo==bi;v=owner[m];A,t=M[n[:-2]];ww=va[m];np.add.at(Q,v,ww[:,None]*(P[v]@A.T+t));np.add.at(ws,v,ww)
    if n.startswith('finger1'):np.add.at(tw,v,ww)
ok=ws>.95;Q=Q/np.maximum(ws,1e-6)[:,None];Fh=F[ok[F].all(1)]
used,inv=np.unique(Fh,return_inverse=True);Q=Q[used];tw=tw[used];Fh=inv.reshape(Fh.shape)
Q=np.c_[Q,tw]
for _ in range(2):
    a4=Q;V,Fn=sub(a4[:,:3],Fh);X,_=sub(np.repeat(a4[:,3:],3,1),Fh);Q=np.c_[V,X[:,0]];Fh=Fn
mc=H_('finger3-1');X=((Q[:,:3]-mc)@G.T)*S+MCP;tw=Q[:,3];W3=(wr-mc)@G.T*S+MCP
print('wrist',W3.round(3),'arm',ARM.round(3))
for k in range(1,6):A,t=M[f'finger{k}-3'];print('tip',k,((A@T_(f'finger{k}-3')+t-mc)@G.T*S+MCP).round(2))
X2=X*[-1,1,1];n0=len(X);X=np.r_[X,X2];Fh=np.r_[Fh,Fh[:,::-1]+n0];tw=np.r_[tw,tw]
N=normals(X,Fh);rng=np.arange(120)+.5;ph=np.arccos(1-2*rng/120);th=np.pi*(1+5**.5)*rng;Ds=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
C=X-[0,-3,.6];ao=np.zeros(len(X));wsum=ao.copy();SS_=np.r_[C,C[Fh].mean(1)]
for dd in Ds:
    a=nrm(np.cross(dd,[0,1,0] if abs(dd[1])<.9 else [1,0,0]));c=np.cross(dd,a);R=300;g=lambda Y:np.clip((Y@a+3.6)/7.2*R,0,R-1).astype(int)*R+np.clip((Y@c+3.6)/7.2*R,0,R-1).astype(int)
    z=np.full(R*R,-9.);np.maximum.at(z,g(SS_),SS_@dd);w=np.maximum(N@dd,0);ao+=w*(C@dd>z[g(C)]-.05);wsum+=w
ao/=wsum;T=np.concatenate([Fh[:,[0,1,2]],Fh[:,[0,2,3]]]).astype('<u4')
open(OUT,'wb').write(struct.pack('<II',len(X),len(T))+np.c_[X,N,ao,10+tw].astype('<f4').tobytes()+T.tobytes());print(len(X),len(T))
open(OUT.replace('hand.bin','hand.txt'),'w').write(f'{W3.round(3).tolist()},{ARM.round(3).tolist()}')
