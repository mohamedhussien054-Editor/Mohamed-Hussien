import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;D=48.75;N=int(D*SR);r=np.random.default_rng(4);B=.625
mus=np.zeros((N,2));fx=np.zeros((N,2))
C=[3.125,14.375,23.75,33.125,43.75];S2,S3,S4=14.775,24.15,33.525;T1,T2,T3=S4+2.3,S4+3,S4+5.9
def add(bus,x,t,g=1,p=0):
    i=int(t*SR);
    if i<0 or i>=N:return
    x=x[:N-i];l,q=np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4);bus[i:i+len(x),0]+=x*g*l*1.41;bus[i:i+len(x),1]+=x*g*q*1.41
def f(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),x)
    return x
T=lambda d:np.arange(int(d*SR))/SR
m=lambda n:440*2**((n-69)/12)
def pad(n,d,b=900):
    t=T(d);x=sum(np.sin(2*np.pi*m(n)*k*(1+dt)*t+k)/k**1.7 for k in(1,2,3,4) for dt in(-.0022,.0019));e=np.minimum(t/1.1,1)*np.minimum((d-t)/1.2,1);return f(x*np.clip(e,0,1),hi=b)*.16
def pluck(n,d=1.8,br=2.2,dec=3.2):
    t=T(d);return sum(np.sin(2*np.pi*m(n)*k*t)*np.exp(-t*dec*(1+.55*k))/k**br for k in(1,2,3,4,5))*np.minimum(t/.004,1)*.5
def mar(n):
    t=T(.7);return (np.sin(2*np.pi*m(n)*t)*np.exp(-t*8)+.35*np.sin(2*np.pi*m(n)*3.98*t)*np.exp(-t*26))*np.minimum(t/.002,1)*.5
def kick(a=1):
    t=T(.35);return a*np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*26))/2.6))*np.exp(-t*11)*np.minimum(t/.002,1)
def noise(d,lo,hi,env):
    t=T(d);return f(r.normal(size=len(t)),lo,hi)*env(t)
def whoosh(d,c=1400):
    t=T(d);x=r.normal(size=len(t));a=f(x,180,700)*np.sin(np.pi*t/d)**2;b=f(x,700,c*2.4)*np.sin(np.pi*np.clip(t/d,0,1)**1.6)**3;return (a+.7*b)*.5
def slap():
    t=T(.22);return (f(r.normal(size=len(t)),900,6500)*np.exp(-t*48)*.7+np.sin(2*np.pi*118*t)*np.exp(-t*30)*.7+f(r.normal(size=len(t)),2500,9000)*np.exp(-((t-.05)/.03)**2)*.10)
# ---- music: Dm world, one key throughout
prog=[(50,57,62,65),(46,53,62,65),(53,57,60,65),(48,55,60,64)]
for k in range(0,20):
    t=k*4*B
    if t>=D-1:break
    for n in prog[k%4]:add(mus,pad(n,min(4*B+1.4,D-t),700 if t<13 else 1300),t,.55 if t<13 else .4,(n%5-2)/4)
    add(mus,pad(prog[k%4][0]-12,min(4*B+1,D-t),300),t,.8)
for b in range(int(D/B)):
    t=b*B;ch=prog[(b//4)%4]
    if 3.7<t<13.4 and b%2==0:add(mus,pluck(ch[(b//2)%4]+12,2.6,1.8,1.7),t,.34,.3*(-1)**(b//2))
    if S2<t<22.7:
        for h,(q,o) in enumerate([(0,ch[0]+12),(.5,ch[2]+12)] if b%2==0 else [(0,ch[3]+12),(.5,ch[1]+24)]):add(mus,mar(o),t+q*B,.42,.35 if h else -.35)
        if b%2==0:add(mus,kick(),t,.20)
    if S3+.3<t<32.1:
        if b%2==0:add(mus,kick(),t,.50)
        else:add(mus,noise(.16,1200,7000,lambda t:np.exp(-t*34)),t,.16)
        for h in(0,.5):add(mus,noise(.05,6000,12000,lambda t:np.exp(-t*90)),t+h*B,.10,.4)
        add(mus,pluck(ch[0]-12,.6,1.3,5),t,.5);add(mus,pluck(ch[(b*3)%4]+12,.5,1.5,7),t+.5*B,.26,-.4)
    if S4+.2<t<43 or C[4]+.2<t<46.9:
        for h in range(4):add(mus,pluck(ch[(h+b)%4]+(24 if h%2 else 12),.9,2.4,5),t+h*B/4,.19+.05*(h==0),.5*np.sin(b+h))
        if t>T1-.1 and b%2==0:add(mus,kick(),t,.34)
for n in(50,57,62,65,69):add(mus,pluck(n+(0 if n<60 else 12),3,1.7,1.2),46.875,.4)
# ---- sfx, on picture
for c in C:
    add(fx,whoosh(.85),c-1.05,.34,-.2);add(fx,kick(),c-.42,.55)
    if c!=C[4]:add(fx,whoosh(.8,1000),c+.36,.24,.2)
t=T(.5);add(fx,np.sin(2*np.pi*m(74)*t)*np.exp(-t*7),.25,.2)
for i in range(4):add(fx,mar(74+[0,3,5,7][i]),4.35+i*.1,.16,-.5+.3*i)
add(fx,noise(1.9,300,1600,lambda t:np.sin(np.pi*t/1.9)**2),4.5,.03)
add(fx,whoosh(2.5,1900),7.5,.55);add(fx,kick(),9.75,.6)
for s in(10.25,12.05):add(fx,pluck(38,2.4,1.2,1.6),s,.5)
t=T(1.3);add(fx,f(r.normal(size=len(t)),30,130)*np.exp(-t*2.6)*np.minimum(t/.05,1),12.05,.9)
d=22.9-S2+.6;t=T(d);sw=f(r.normal(size=len(t)),250,1500)*(.55+.45*np.sin(2*np.pi*t/3.1-1.2))*np.clip(np.minimum(t/.8,(d-t)/.8),0,1);add(fx,sw,S2-.3,.075)
add(fx,whoosh(1.4,900),S2+1.2,.16,-.3)
for o in(0,.55):
    t=T(2);add(fx,sum(np.sin(2*np.pi*880*k*t)*np.exp(-t*(2+k))/k for k in(1,2.76,5.4)),S2+5.0+o,.05,.4)
for i,a in enumerate([.1,.35,.75,1.2,1.55,1.9]):add(fx,slap(),S3+a+.17,.36+.12*(2<=i<=4),[-.6,-.1,.4,.4,.4,-.6][i])
for i in range(4):add(fx,slap(),S3+3.6+i*.3+.08,.50,.5-.33*i)
for o,g in((0,.26),(.42,.13)):
    t=T(1.8);add(fx,(np.sin(2*np.pi*m(81)*t)+.3*np.sin(2*np.pi*m(88)*t))*np.exp(-t*3.2)*np.minimum(t/.006,1),T1+o,g)
add(fx,whoosh(1.5,1300),T2-.05,.22)
add(fx,whoosh(1.5,1000),T3-.05,.20)
sc=[50,53,57,60,62,65,69,72,74,77,81]
for i in range(11):add(fx,mar(sc[i]+0),T3+i*.055+.72,.22,.2*np.sin(i))
for i in range(4):add(fx,mar(74+[0,3,7,12][i]),C[4]+.0+i*.1,.26,.6-.4*i)
# reverb
t=T(2.2);ir=np.stack([f(r.normal(size=len(t)),250,5200)*np.exp(-t*2.9) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=lambda x,g:x+g*np.stack([fftconvolve(x[:,i],ir[:,i])[:N] for i in(0,1)],1)
mix=wet(mus,.30)*.55+wet(fx,.16)
t=np.arange(N)/SR;mix*=(np.minimum(t/.05,1)*np.clip((D-t)/1.2,0,1))[:,None]
mix=np.tanh(mix/np.abs(mix).max()*1.5);wavfile.write('mix.wav',SR,(mix*.8*32767).astype(np.int16))
