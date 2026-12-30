// "A statement: so it is written down, not carried in your head."  Collage motion scene.
// ---------- editable ----------
const FPS=24, DUR=6.5, SS=+(new URLSearchParams(location.search).get('s')||1);  // SS=2 -> 4K
const T={manIn:0, type0:.33, type1:.86, under:1.9, underEnd:2.55, push:2.4, pushEnd:3.15,
  open:2.68, openEnd:3.12, fill:2.66, fillEnd:4.15, sink:3.95, sinkEnd:5.1, flip:5.0, flipEnd:6.0};                // seconds, from the VO
const C={bg:'#E9E2D2',circle:'#3D5643',green:'#2F4638',teal:'#2C4949',teal2:'#3C5F5E',teal3:'#7A9A94',brass:'#B6894B',red:'#9C3A31',ink:'#282B23',beige:'#DFD1BF',grey:'#BDB7AF',white:'#F6F1E6'};
const HEAD={x:960,y:318}, U=205, ZOOM=2.02;       // head centre (px), px per 3D unit, final push
// ------------------------------
const LIGHT=[-.62,.62,.62],HEAD_S=1,EYE_X=.2721,EYE_Y=-.0266,BROW_Y=.125;           // sculpted head
const W=1920,H=1080,PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const bez=(a,b,c,d)=>x=>{x=cl(x);let l=0,h=1,t=x;for(let i=0;i<30;i++){const u=1-t,X=3*u*u*t*a+3*u*t*t*c+t*t*t;X<x?l=t:h=t;t=(l+h)/2}const u=1-t;return 3*u*u*t*b+3*u*t*t*d+t*t*t};
const ENTER=bez(.22,1,.36,1),MOVE=bez(.65,0,.35,1),seg=(t,a,b,e)=>e((t-a)/(b-a));
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},R=(a,b)=>a+(b-a)*rnd();
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return[c,c.getContext('2d')]};
let paper;

// ---------- 3D figure, printed as halftone ----------
const FS=`#version 300 es
precision highp float;uniform vec3 spin;uniform vec2 res;uniform vec2 org;uniform float u;uniform int layer;out vec4 o;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r1,r2,h);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
// materials: 1 skin 2 hair 3 suit 4 shirt 5 nail
vec2 body(vec3 p){p.y-=.24;vec3 s=vec3(abs(p.x),p.yz);
 float op=(p.y+1.80)*.52;                                         // open collar: the neck shows through
 float d=cap(s,vec3(.35,-1.72,-.2),vec3(1.32,-1.98,-.22),.30,.40);
 d=smin(d,ell(p-vec3(0,-3.2,-.15),vec3(1.45,1.9,.75)),.3);
 d=smin(d,cap(s,vec3(1.36,-2.0,-.2),vec3(2.02,-3.75,.0),.40,.35),.12);d=smin(d,cap(s,vec3(2.02,-3.75,.0),vec3(2.35,-4.6,.2),.35,.36),.1);
 d=max(d,min(.50-s.x,p.y+1.56));                                  // no jacket inside the collar
 float m=3.;float v=.40-(-1.42-p.y)*.27;if(p.z>0.&&s.x<v)m=4.;
 d+=.012*sin(p.y*7.+s.x*5.)*smoothstep(.6,1.6,s.x);
 vec2 r=vec2(d,m);
 float lap=max(ell(p-vec3(0,-3.17,-.12),vec3(1.475,1.925,.775)),max(v+.02-s.x,s.x-v-.40+.5*max(0.,-2.3-p.y)));r=mn(r,vec2(lap,3.));
 float col=abs(length((p.xz-vec2(0,-.18))*vec2(1.,.95))-.50-.10*(-1.35-p.y))-.035;col=-smin(-col,-(p.y+1.30+.06*max(0.,p.z)),.06);col=max(col,-p.y-2.3);col=max(col,-p.z-.12);r=mn(r,vec2(col,4.));r.x=max(r.x,min(op-s.x,p.y+1.80));
 return r;}
// shirt cuff and sleeve; the hands themselves are a mesh (hand.bin)
vec2 hands(vec3 p){vec3 s=vec3(abs(p.x),p.yz);vec3 w=WRIST,a=ARM;
 float t=dot(s-w,a);vec2 r=vec2(max(cap(s,w+a*.02,w+a*.5,.235,.265),.10-t),4.);
 r=mn(r,vec2(max(cap(s,w+a*.1,w+a*2.4,.30,.44)+.012*sin(t*15.+s.x*5.),.24-t),3.));return r;}
vec2 map(vec3 p){return layer==0?body(p):hands(p);}
vec2 spun(vec2 q,float a){float c=cos(a),d=sin(a);q-=spin.xy;return spin.xy+vec2(c*q.x-d*q.y,d*q.x+c*q.y);}
void main(){vec2 f=spun(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),-spin.z);vec2 xy=(f-org)/u*vec2(1,-1);
 vec3 p=vec3(xy,3.);float t=0.;vec2 h;bool hit=false;
 for(int i=0;i<90;i++){h=map(p);if(h.x<.0015){hit=true;break;}p.z-=h.x*.8;if(p.z<-1.6)break;}
 if(!hit)discard;
 vec2 e=vec2(.004,0);vec3 n=normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));
 vec3 L=normalize(vec3(-.62,.62,.62));float df=max(dot(n,L),0.);
 float sh=1.;vec3 q=p+n*.03;float k=.03;for(int i=0;i<22;i++){float s=map(q+L*k).x;sh=min(sh,9.*s/k);if(sh<.02)break;k+=clamp(s,.03,.2);if(k>2.4)break;}sh=clamp(sh,0.,1.);
 float ao=0.;for(int i=1;i<5;i++){float s=.055*float(i);ao+=(s-map(p+n*s).x)/s;}ao=clamp(1.-ao*.22,0.,1.);
 float rim=pow(max(dot(n,normalize(vec3(.9,.1,-.1))),0.),2.);
 float l=(.20+.80*df*sh)*ao+.20*rim;float sp=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),24.)*sh;
 float al=h.y<1.5?.98:h.y<2.5?.26:h.y<3.5?.30:h.y<4.5?1.18:1.12;
 float v=l*al+sp*(h.y<1.5?.10:h.y<2.5?.22:h.y<3.5?.03:.0)+(h.y>1.5&&h.y<3.5?.05:.0);
 v=clamp(pow(clamp(v,0.,1.),.80)*1.08,0.,1.);
 float gr=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5;       // smooth clay print, same grain as the head
 vec3 co=vec3(clamp(v*.90+gr*.035,0.,1.))*vec3(1.,.985,.96);
 o=vec4(co,1.);}`;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
function GL(w,h,fs,opts){const c=cv(w,h)[0],g=document.createElement('canvas');g.width=w;g.height=h;const G=g.getContext('webgl2',{preserveDrawingBuffer:true,premultipliedAlpha:true,...opts});
 const P=G.createProgram();for(const[t,s]of[[G.VERTEX_SHADER,VS],[G.FRAGMENT_SHADER,fs]]){const S=G.createShader(t);G.shaderSource(S,s);G.compileShader(S);if(!G.getShaderParameter(S,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(S));G.attachShader(P,S)}
 G.linkProgram(P);G.useProgram(P);G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);const a=G.getAttribLocation(P,'p');G.enableVertexAttribArray(a);G.vertexAttribPointer(a,2,G.FLOAT,false,0,0);G.viewport(0,0,w,h);
 return{c:g,G,u:n=>G.getUniformLocation(P,n)}}
let fig,curl,headGL,handGL;const WRIST_=[2.505, -3.283, 0.375],ARM_=[0.22, -0.928, -0.3];
function figure(layer,cam,rot,spin=[0,0,0]){if(layer%2)return(layer>4?handGL:headGL)(layer>4?[0,4,5][(layer-5)/2]:layer==3,((HEAD.x-cam.x)*cam.z+W/2)*SS,((HEAD.y+cam.dy-cam.y)*cam.z+H/2)*SS,U*cam.z*SS,rot,spin);const{G,u,c}=fig;const s=cam.z*SS;
 G.uniform2f(u('res'),W*SS,H*SS);G.uniform2f(u('org'),((HEAD.x-cam.x)*cam.z+W/2)*SS,((HEAD.y+cam.dy-cam.y)*cam.z+H/2)*SS);
 G.uniform1f(u('u'),U*s);G.uniform1i(u('layer'),layer);G.uniform3f(u('spin'),...spin);
 G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);G.drawArrays(G.TRIANGLES,0,3);const[o,x]=cv(W*SS,H*SS);x.drawImage(c,0,0);return o}
const tint=(src,col)=>{const[o,x]=cv(src.width,src.height);x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,o.width,o.height);return o};
// scissor-cut white border + drop shadow
function cutout(ctx,src,z,edge=7,shadow=1){const m=tint(src,C.white),[o,x]=cv(src.width,src.height);const r=edge*z*SS;
 for(let k=0;k<20;k++){const a=k/20*2*PI,q=r*(1+.22*Math.sin(k*2.4));x.drawImage(m,Math.cos(a)*q,Math.sin(a)*q)}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.shadowColor=`rgba(20,10,0,${.42*shadow})`;ctx.shadowBlur=16*z*SS;ctx.shadowOffsetX=7*z*SS;ctx.shadowOffsetY=10*z*SS;ctx.drawImage(o,0,0);ctx.shadowColor='transparent';ctx.drawImage(src,0,0);ctx.restore()}

// ---------- paper pieces ----------
function tornPath(pts,amp,step=9){const out=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;let w=0;
  for(let k=0;k<n;k++){w=w*.72+R(-1,1)*amp*.7;out.push([lerp(a[0],b[0],k/n)+nx*w,lerp(a[1],b[1],k/n)+ny*w])}}return out}
const trace=(x,p)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()};
const Q=2.05*Math.max(1,SS);   // sprite oversampling so the push-in stays sharp
function sheet(w,h,col,{amp=3,rim=7,pts,draw,pad=26,q=Q,tex=.75}={}){const[c,x]=cv((w+pad*2)*q,(h+pad*2)*q);x.scale(q,q);x.translate(pad,pad);
 pts=pts||[[0,0],[w,0],[w,h],[0,h]];const outer=tornPath(pts,amp);const cx=w/2,cy=h/2;
 if(rim){trace(x,outer);x.fillStyle=C.white;x.fill()}
 const inner=rim?outer.map(([a,b])=>{const d=Math.hypot(a-cx,b-cy)||1,r=rim*R(.5,1.15);return[a-(a-cx)/d*r,b-(b-cy)/d*r]}):outer;
 x.save();trace(x,inner);x.clip();x.fillStyle=col;x.fillRect(-pad,-pad,w+2*pad,h+2*pad);draw&&draw(x,w,h);x.restore();
 x.globalCompositeOperation='source-atop';x.save();x.globalCompositeOperation='multiply';x.globalAlpha=tex;trace(x,outer);x.clip();const o=R(0,500);x.drawImage(paper,o,R(0,200),1200,700,-pad,-pad,Math.max(w+2*pad,1000),Math.max(h+2*pad,583));x.restore();
 return{c,w,h,pad,q}}
function put(ctx,s,x,y,rot=0,sc=1,sh=1){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);const z=Math.hypot(ctx.getTransform().a,ctx.getTransform().b);
 if(sh){ctx.shadowColor=`rgba(20,10,0,${.38*sh})`;ctx.shadowBlur=13*z*sh;ctx.shadowOffsetX=5*z*sh;ctx.shadowOffsetY=8*z*sh}
 ctx.drawImage(s.c,-s.w/2-s.pad,-s.h/2-s.pad,s.w+s.pad*2,s.h+s.pad*2);ctx.restore()}
// half width of the opening (px) at height Y, from the head mesh
const PROF=[[.98,.26],[.86,.45],[.74,.54],[.62,.60],[.5,.637],[.38,.655],[.26,.675],[.06,.685],[-.6,.565],[-.7,.545],[-.82,.49],[-.94,.36],[-1.02,.05]];
const prof=Y=>{const y=-Y/(U*.885);if(y>=.98)return 30;for(let i=1;i<PROF.length;i++)if(y>=PROF[i][0]){const[a,b]=PROF[i-1],[c,d]=PROF[i];return U*.885*(d+(b-d)*(y-c)/(a-c))}return 9};
const HY=2;let hero,bg,sun,pieces,note,words=[],inner,next,tape;
const PW=600,PH=400,PC={x:960,y:868};
function build(){
 const q=ZOOM*SS;
 bg=sheet(2200,1300,C.bg,{amp:0,rim:0,q:Math.min(q,2.6),tex:.45});
 const cp=[];for(let i=0;i<240;i++){const a=i/240*2*PI;cp.push([330+330*Math.cos(a),330+330*Math.sin(a)])}
 sun=sheet(660,660,C.circle,{pts:cp,amp:.15,rim:0,tex:.9});
 const lines=(x,w,h,gap,col)=>{x.strokeStyle=col;x.lineWidth=1.6;for(let y=gap;y<h;y+=gap){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}};
 const news=(x,w,h)=>{x.fillStyle='rgba(40,43,35,.42)';for(let cx=26;cx<w-20;cx+=150)for(let y=24;y<h;y+=11){x.fillRect(cx,y,R(.82,1)*132*(rnd()<.08?.5:1),4.6)}};
 const grid=(x,w,h)=>{x.strokeStyle='rgba(60,95,94,.28)';x.lineWidth=1.2;for(let i=0;i<w;i+=22){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=0;i<h;i+=22){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}};
 const dots=(x,w,h)=>{x.fillStyle=C.white;for(let i=0;i<w;i+=30)for(let j=0,k=0;j<h;j+=26,k++){x.beginPath();x.arc(i+(k%2)*15,j,6,0,7);x.fill()}};
 pieces=[ // sheet, x, y, rot, enter-from dx,dy, delay(frames), parallax
  [sheet(520,1180,C.beige),120,560,-.05,-500,0,0,.86],
  [sheet(470,560,'#E4DCCB',{draw:news}),330,270,.06,-600,-60,2,.93],
  [sheet(480,1200,C.beige),1840,560,.04,500,0,0,.86],
  [sheet(480,520,'#EFE9DB',{draw:grid}),1590,310,-.07,600,-60,2,.93],
  [sheet(430,300,'#E4DCCB',{draw:news}),1640,900,.08,600,60,4,1.03],
  [sheet(400,250,C.green),300,900,-.09,-600,60,4,1.03]];
 tape=sheet(150,46,'#CDB48A',{amp:1.5,rim:0,tex:.5});
 note=sheet(PW,PH,'#F3ECDD',{amp:1.4,rim:0,draw:(x,w,h)=>{lines(x,w,h,50,'rgba(60,95,94,.22)');}});
 // word scraps
 const F=[['Anton',1],['Alfa Slab One',1],['Abril Fatface',0],['Special Elite',0],['Courier Prime',0],['Permanent Marker',0],['Playfair Display',0]];
 const K=[[C.white,C.ink],[C.beige,C.ink],[C.green,C.white],['#EDE6D6',C.green],[C.ink,C.white],[C.brass,C.ink],[C.white,C.red],[C.grey,C.ink]];
 const spr=[];for(let i=0;i<28;i++){const[f,up]=F[i%7],[b,k]=K[(i*3+(i/8|0))%8],s=40,tx=up||i%3==0?'STATEMENT':i%2?'statement':'Statement';const m=cv(9,9)[1];m.font=`${s}px "${f}"`;const w=m.measureText(tx).width+34,h=58;
  spr.push(sheet(w,h,b,{amp:1.5,rim:2.5,q:2.3*SS*ZOOM/1.4,draw:x=>{x.font=m.font;x.fillStyle=k;x.textAlign='center';x.textBaseline='alphabetic';const M=x.measureText(tx);x.fillText(tx,w/2,h/2+(M.actualBoundingBoxAscent-M.actualBoundingBoxDescent)/2)}}))}
 // three depth layers, positions relaxed so the front scraps never sit on each other
 const mk=(n,sc,d)=>{const P=[];for(let i=0;i<n;i++)P.push({s:spr[(i*5+d*9)%28],x:R(-120,120),y:R(-170,150),sc:sc*R(.88,1.12),d,r:R(-.16,.16),p:R(0,6.28),q:R(0,6.28)});
  for(let k=0;k<500;k++)for(let i=0;i<n;i++){const a=P[i];for(let j=0;j<n;j++)if(i!=j){const b=P[j],ox=(a.s.w*a.sc+b.s.w*b.sc)/2+[2,5,9][d]-Math.abs(a.x-b.x),oy=(58*a.sc+58*b.sc)/2+[2,5,9][d]-Math.abs(a.y-b.y);if(ox>0&&oy>0){if(oy<ox)a.y+=Math.sign(a.y-b.y||1)*oy*.25;else a.x+=Math.sign(a.x-b.x||1)*ox*.25}}
   if(d&&Math.abs(a.y-HY)<[0,38,58][d])a.y=HY+Math.sign(a.y-HY||1)*[0,38,58][d];const yy=cl(a.y,-[158,148,128][d],[158,148,132][d]),hw=Math.min(prof(yy-32*a.sc),prof(yy+32*a.sc));a.y=yy;const m=Math.max(2,hw-a.s.w*a.sc/2-9);a.x=cl(a.x,-m,m)}return P};
 words=[...mk(42,.27,0),...mk(24,.37,1),...mk(10,.47,2)];
 {const s=40,m=cv(9,9)[1];m.font=`${s}px "Anton"`;const w=m.measureText('STATEMENT').width+30,h=62;
  hero=sheet(w,h,C.white,{amp:1.5,rim:2.5,q:3*SS,draw:x=>{x.font=m.font;x.fillStyle=C.ink;x.textAlign='center';const M=x.measureText('STATEMENT');x.fillText('STATEMENT',w/2,h/2+M.actualBoundingBoxAscent/2)}});hero.k=208/w}
 inner=sheet(460,560,C.beige,{amp:0,rim:0,draw:(x,w,h)=>{x.globalAlpha=.35;dots(x,w,h)}});
 next=cv(W*SS,H*SS);next[1].fillStyle=C.bg;next[1].fillRect(0,0,W*SS,H*SS);next[1].globalCompositeOperation='multiply';next[1].drawImage(paper,0,0,W*SS,H*SS);next=next[0];
}
const pose=t=>[.035*Math.sin(t*1.7+.6)+.01,.20*Math.sin(t*1.25-.75),.045*Math.sin(t*1.25-.1)];
function camera(t){const k=seg(t,T.push,T.pushEnd,MOVE),z=lerp(1,ZOOM,k)*(1+.012*t);return{z,x:960,y:lerp(540,HEAD.y-8,k),k,dy:0}}
function drawNote(x,t,tilt){x.save();x.translate(PC.x,PC.y);x.rotate(tilt);put(x,note,0,0);
 // STATEMENT typed letter by letter on the spoken word
 const s='STATEMENT';x.font='100px "Special Elite"';x.fillStyle=C.ink;x.textBaseline='alphabetic';x.textAlign='center';
 const n=s.length,step=57,x0=-step*(n-1)/2+4;for(let i=0;i<n;i++){const a=T.type0+(T.type1-T.type0)*i/n;const k=seg(t,a,a+.1,ENTER);if(k<=0)continue;x.save();x.translate(x0+i*step,-22+[0,2,-1,1,0,-2,1,0,1][i]);x.rotate([.01,-.02,.015,0,-.015,.02,-.01,.01,-.01][i]);const z=lerp(1.35,1,k);x.scale(z*.92,z);x.globalAlpha=k*.94;x.fillText(s[i],0,0);x.restore()}
 // "written down": marker underline
 const k=seg(t,T.under,T.underEnd,MOVE);if(k>0){x.strokeStyle=C.red;x.lineCap='round';x.lineJoin='round';x.lineWidth=11;x.globalAlpha=.93;x.beginPath();const N=120;for(let i=0;i<=N*k;i++){const u=i/N;let px,py;if(u<.5){const v=u*2;px=lerp(-218,216,v);py=14-10*v+5*Math.sin(v*5)}else{const v=u*2-1;px=lerp(216,-170,v);py=4+30*Math.sin(v*PI/2)+4*Math.sin(v*6)}i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
 x.restore()}
function scene(t){const[o,x]=cv(W*SS,H*SS);const cam=camera(t),man=1-seg(t,T.manIn,14/24,ENTER);
 const world=(p=1,dy=0)=>{const z=1+(cam.z-1)*p;x.setTransform(z*SS,0,0,z*SS,(W/2-(960+(cam.x-960)*p)*z)*SS,(H/2-(540+(cam.y-540)*p-dy)*z)*SS)};
 world(.7);put(x,bg,960,540,0,1,0);
 for(const[s,px,py,r,dx,dy,del,pa]of pieces){const k=1-seg(t,del/24-.12,(del+14)/24-.12,ENTER);world(pa);put(x,s,px+dx*k+4*Math.sin(t*.9+px),py+dy*k+4*Math.cos(t*.8+py),r+.006*Math.sin(t+px))}
 {const k=seg(t,-.06,12/30,ENTER);world(.95);put(x,sun,HEAD.x+6,HEAD.y+34,0,lerp(.55,1,k),.5);
  const a=seg(t,.15,1.1,MOVE);x.strokeStyle=C.brass;x.lineWidth=1.6;x.globalAlpha=.8;x.beginPath();x.arc(HEAD.x+6,HEAD.y+34,352,-PI*.92,-PI*.92+PI*1.25*a);if(a>0)x.stroke();x.globalAlpha=1}
 world(.93);put(x,tape,350,8,-.08);put(x,tape,1580,62,.1);
 // figure
 const dy=man*760,c2={...cam,dy:dy},rot=pose(t);
 const hd=figure(1,c2,rot),bd=figure(0,c2,rot);cutout(x,bd,cam.z,4,.8);cutout(x,hd,cam.z,4);
 x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(bd,0,0);x.restore();                 // collar sits on the neck, no white line between them
 if(t>T.open)mind(x,figure(3,c2,rot),cam,t,rot);
 const nk=man,tilt=-.012+.012*Math.sin(t*1.5);
 const hy=nk*760+3*Math.sin(t*1.6);const px=((PC.x-cam.x)*cam.z+W/2)*SS,py=((PC.y+hy-cam.y)*cam.z+H/2)*SS,hc={...cam,dy:hy},spin=[px,py,tilt],cuff=figure(2,hc,rot,spin);
 const grip=n=>{const[o,c]=cv(W*SS,H*SS);c.drawImage(cuff,0,0);c.drawImage(figure(n,hc,rot,spin),0,0);return o};
 // thumb behind the sheet, fingers in front of it
 world(1,hy);cutout(x,grip(5),cam.z,3.5,.9);x.save();drawNote(x,t,tilt);x.restore();cutout(x,grip(7),cam.z,3.5,.9);x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(grip(9),0,0);x.restore();
 // print finish: paper tooth + grain (12 fps)
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.globalAlpha=.22;x.drawImage(paper,0,0,W*SS,H*SS);
 return o}
// ---------- inside the head ----------
function mind(x,hd,cam,t,rot){const w=W*SS,h=H*SS,k=seg(t,T.open,T.openEnd,ENTER);const sx=((HEAD.x-cam.x)*cam.z+W/2)*SS,sy=((HEAD.y-cam.y)*cam.z+H/2)*SS,z=cam.z*SS;
 // window = the head's own silhouette (no neck), inset, following the head's motion
 {const n=960,k_=n/w,hh=h*k_|0,[a,b]=cv(n,hh);b.drawImage(hd,0,0,n,hh);const D=b.getImageData(0,0,n,hh).data,L=[],R_=[];   // close pinholes (lip seam, behind the ear)
  for(let j=0;j<hh;j++){let l=-1,r=-1;for(let i=0;i<n;i++)if(D[(j*n+i)*4+3]>250){if(l<0)l=i;r=i}if(l>=0){L.push([(l+1)/k_,(j+.5)/k_]);R_.push([r/k_,(j+.5)/k_])}}
  const q=hd.getContext('2d');q.setTransform(1,0,0,1,0,0);q.fillStyle='#fff';q.beginPath();[...L,...R_.reverse()].forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill()}
 const sil=(f)=>{const[m,c]=cv(w,h);const cx=sx+Math.sin(rot[2])*U*z*1.05,cy=sy-.02*U*z;c.translate(cx,cy);c.scale(f,f);c.translate(-cx,-cy);
  c.drawImage(hd,0,0);return m};
 const f=.885*k;if(f<.01)return;const rim=tint(sil(f+.028*k),C.white),m=sil(f);
 x.setTransform(1,0,0,1,0,0);x.drawImage(rim,0,0);
 const[o,c]=cv(w,h);c.translate(sx,sy);c.scale(z,z);c.save();c.rotate(rot[2]);put(c,inner,0,-10,0,1.05,0);c.restore();
 // paper water: rises from the chin to the forehead, stays level while the head tilts
 const L=lerp(215,-128,seg(t,T.fill,T.fillEnd,bez(.45,0,.35,1))),tilt=-.9*rot[2]+.05*Math.sin(t*2.3);
 const wave=(X,l)=>L+[-9,0,11][l]+tilt*X+[4,5,6][l]*(Math.sin(X*.034+t*[2.2,-2.7,3.1][l]+l*2)+.45*Math.sin(X*.071-t*[2.9,2.1,-2.5][l]+l));
 const tooth=(X,l)=>1.5*Math.sin(X*.9+l*3)*Math.sin(X*.37+l)+.9*Math.sin(X*2.3+l);
 const sheetWave=(l,col,al)=>{const p=(o,n)=>{c.beginPath();c.moveTo(-190,260);for(let X=-190;X<=190;X+=1.5)c.lineTo(X,wave(X,l)+o+n*tooth(X,l));c.lineTo(190,260);c.closePath()};
  c.save();p(0,1);c.fillStyle=col;c.globalAlpha=al;c.fill();c.restore();
  c.save();c.beginPath();for(let X=-190;X<=190;X+=1.5)c[X>-190?'lineTo':'moveTo'](X,wave(X,l)-4+.6*tooth(X+40,l));for(let X=190;X>=-190;X-=1.5)c.lineTo(X,wave(X,l)+tooth(X,l));c.closePath();c.shadowColor='rgba(15,30,30,.35)';c.shadowBlur=4*z;c.shadowOffsetY=-1*z;c.fillStyle=C.white;c.fill();c.restore()};
 const smax=(a,b,k)=>{const d=a-b;return .5*(a+b+Math.sqrt(d*d+k*k))};
 // keep every scrap inside the silhouette as it is right now (measured, so it follows the turn of the head)
 const pw=480,ph=270,[pm,pc]=cv(pw,ph);pc.drawImage(sil(.885),0,0,pw,ph);const D=pc.getImageData(0,0,pw,ph).data,q=pw/w,mid=Math.round(sx*q),ED=[];
 for(let j=0;j<ph;j++){let l=0,r=0;for(let i=0;i<pw;i++){const v=D[(j*pw+i)*4+3]/255;i<mid?l+=v:r+=v}ED.push([(mid-l-sx*q)/(z*q),(mid+r-sx*q)/(z*q)])}
 const edge=Y=>{const v=cl((sy+Y*z)*q-.5,0,ph-1.001),i=v|0,f=v-i;return[0,1].map(k=>ED[i][k]*(1-f)+ED[i+1][k]*f)};
 const fit=(X,Y,s,sc,r)=>{const hh=s.h*sc/2,hwd=s.w*sc/2*Math.cos(r)+hh*Math.abs(Math.sin(r))+5,vv=hh+s.w*sc/2*Math.abs(Math.sin(r));let l=-1e3,R_=1e3;for(const o of[-vv,0,vv]){const e=edge(Y+o);if(e[1]-e[0]<20)continue;l=Math.max(l,e[0]);R_=Math.min(R_,e[1])}
  l+=hwd;R_-=hwd;return l>R_?(l+R_)/2:cl(X,l,R_)};
 const words_=d=>{for(const a of words)if(a.d==d){const q=t,amp=[3,4,5][d],float=9+(a.p*2.2);        // rides the surface up, then hangs at its own depth
   const y=smax(a.y,wave(a.x*.8,d)+float,14)+amp*Math.sin(q*1.7+a.q),x_=a.x+amp*1.3*Math.sin(q*1.2+a.p)-[.10,.18,.27][d]*U*rot[1]*.6;
   const r=a.r*.8+.07*Math.sin(q*1.5+a.q)+tilt*.5;put(c,a.s,fit(x_,y,a.s,a.sc,r),y,r,a.sc,[.4,.7,1][d])}};
 sheetWave(0,C.teal3,1);words_(0);
 sheetWave(1,C.teal2,.55);words_(1);words_(2);
 {// the big STATEMENT: carried up by the water, then goes under
  const s=seg(t,T.sink,T.sinkEnd,MOVE),up=smax(-104,wave(0,2)-2,16);const y=lerp(up,HY,s)+4*Math.sin(t*1.9);
  const r=lerp(-.03,.07,s)+.04*Math.sin(t*1.6)+tilt*.5;put(c,hero,fit(5*Math.sin(t*1.3)-.27*U*rot[1]*.5,y,hero,hero.k,r),y,r,hero.k,1)}
 sheetWave(2,C.teal,.34);
 // inner shadow from the cut edge
 const[s,sc]=cv(w,h);sc.fillStyle='#000';sc.fillRect(0,0,w,h);sc.globalCompositeOperation='destination-out';sc.drawImage(m,0,0);
 c.setTransform(1,0,0,1,0,0);c.shadowColor='rgba(20,28,24,.6)';c.shadowBlur=20*z;c.shadowOffsetX=7*z;c.shadowOffsetY=9*z;c.drawImage(s,0,0);c.shadowColor='transparent';
 c.globalCompositeOperation='destination-in';c.drawImage(m,0,0);x.drawImage(o,0,0)}

// ---------- page turn ----------
const CURL=`#version 300 es
precision highp float;uniform sampler2D pg,nx;uniform vec2 res;uniform float c,rad,alpha;uniform vec2 dir;out vec4 o;
bool inn(vec2 p){return p.x>=0.&&p.y>=0.&&p.x<=1920.&&p.y<=1080.;}
vec3 tx(sampler2D s,vec2 p){return texture(s,p/vec2(1920.,1080.)).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res*vec2(1920.,1080.);float d=dot(p,dir)-c;vec2 b=p-dir*d;const float PI=3.14159265;
 vec4 r;float sh=0.;                                             // under-page + cast shadow
 {float e=d-rad;float q=smoothstep(rad*1.5+40.,0.,e);sh=.50*q*q;}
 r=alpha>.5?vec4(0,0,0,sh):vec4(tx(nx,p)*(1.-sh),1.);
 if(d<=0.){float back=PI*rad-d;vec2 bp=b+dir*back;                // flat page, shaded near the lifted sheet
  vec2 cl=clamp(bp,vec2(0),vec2(1920.,1080.));float dist=length(bp-cl);float ov=.42*smoothstep(120.,0.,dist);
  r=vec4(tx(pg,p)*(1.-ov),1.);}
 if(d<rad){float th=d>0.?asin(clamp(d/rad,0.,1.)):0.;
  if(d>0.){vec2 fp=b+dir*(rad*th);if(inn(fp)){float s=cos(th);vec2 bq=b+dir*rad*(PI-th);float ov=.42*smoothstep(120.,0.,length(bq-clamp(bq,vec2(0),vec2(1920.,1080.))));r=vec4(tx(pg,fp)*(.45+.55*s)*(1.-ov),1.);}}
  float al=d>0.?rad*(PI-th):PI*rad-d;vec2 bp=b+dir*al;
  if(inn(bp)){float s=d>0.?cos(th):1.;vec3 pa=tx(nx,vec2(1920.-bp.x,bp.y))*vec3(.985,.975,.955);
   float lum=dot(tx(pg,bp),vec3(.3,.59,.11));pa*=mix(1.,lum,.10);        // faint show-through
   float g=.60+.40*s;g*=1.-.10*smoothstep(-rad*2.2,0.,d);g+=.07*exp(-pow((d/rad-.35)*4.,2.));
   vec2 e=min(bp,vec2(1920.,1080.)-bp);float ed=min(e.x,e.y);pa=mix(vec3(1.),pa,.75+.25*smoothstep(0.,3.,ed));
   r=vec4(pa*g,1.);}}
 o=r;}`;
function flip(pg,t,alpha){const{G,u,c}=curl,k=seg(t,T.flip,T.flipEnd,bez(.55,0,.35,1));const a=lerp(.42,.10,k),dir=[Math.cos(a),Math.sin(a)],rad=lerp(70,190,Math.sin(k*PI*.75));
 const far=1920*dir[0]+1080*dir[1];const cc=lerp(far+2,-rad*2.5-60,k);
 const tex=(i,s)=>{G.activeTexture(G.TEXTURE0+i);if(!curl['t'+i]){curl['t'+i]=G.createTexture()}G.bindTexture(G.TEXTURE_2D,curl['t'+i]);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,s);for(const[p,v]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,p,v)};
 tex(0,pg);tex(1,next);G.uniform1i(u('pg'),0);G.uniform1i(u('nx'),1);G.uniform2f(u('res'),W*SS,H*SS);G.uniform1f(u('c'),cc);G.uniform1f(u('rad'),rad);G.uniform2f(u('dir'),...dir);G.uniform1f(u('alpha'),alpha?1:0);
 G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);G.drawArrays(G.TRIANGLES,0,3);const[o,x]=cv(W*SS,H*SS);x.drawImage(c,0,0);return o}
window.frame=(t,alpha)=>{if(t>=T.flipEnd)return alpha?cv(W*SS,H*SS)[0]:next;const s=scene(t);return t<=T.flip?s:flip(s,t,alpha)};
window.grab=(t,type,q,alpha)=>frame(t,alpha).toDataURL(type,q).split(',')[1];
window.ready=(async()=>{const N={'Special Elite':'special-elite',Anton:'anton','Abril Fatface':'abril-fatface','Alfa Slab One':'alfa-slab-one','Permanent Marker':'permanent-marker','Courier Prime':'courier-prime','Playfair Display':'playfair-display'};
 for(const[n,f]of Object.entries(N)){const F=new FontFace(n,`url(fonts/${f}.woff2)`);await F.load();document.fonts.add(F)}
 paper=new Image();paper.src='paper.jpg';await paper.decode();build();headGL=await initHead(W*SS,H*SS);handGL=await initHead(W*SS,H*SS,'hand.bin',[0,-2.8,.6,2.9],[WRIST_,ARM_]);fig=GL(W*SS,H*SS,FS.replace('WRIST',`vec3(${WRIST_.map(v=>v.toFixed(3))})`).replace('ARM',`vec3(${ARM_.map(v=>v.toFixed(3))})`));curl=GL(W*SS,H*SS,CURL)})();
