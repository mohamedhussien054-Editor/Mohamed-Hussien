// ===== EDIT HERE =====
const FPS=30, DUR=8, S=+(new URLSearchParams(location.search).get('s')||2);   // S=2 -> 3840x2160
const FONT_ROMAN='R', FONT_ITALIC='I';                 // stand-in for IvyPresto Headline
const INK='#404940', CREAM='#EDE4D0', RED='#A2452F', OCHRE='#C09A5B';
const T={                                              // seconds; move these to the VO
  sheetIn:0.0, clause:0.2, lift:1.3, shortest:1.5, dive:[2.35,3.95],
  you:4.45, flip:[5.25,6.2], line2:5.9, rows:6.35, pin:6.75 };
// =====================
const W=1920,H=1080,CY=478,cv=document.getElementById('c');cv.width=W*S;cv.height=H*S;const main=cv.getContext('2d');
const mk=(w=W*S,h=H*S)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const bez=(a,b,c,d)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1,t=x;for(let i=0;i<40;i++){t=(l+h)/2;const v=3*(1-t)**2*t*a+3*(1-t)*t*t*c+t**3;v<x?l=t:h=t}return 3*(1-t)**2*t*b+3*(1-t)*t*t*d+t**3};
const ENTER=bez(.22,1,.36,1),EXIT=bez(.32,0,.67,0),MOVE=bez(.65,0,.35,1),F=n=>n/FPS;
const pr=(t,a,d,e)=>e((t-a)/d),mix=(a,b,k)=>a+(b-a)*k;
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let PAPER,GRAIN,BG,CARD_A,CARD_B,layer;
// ---- paper helpers ----
function rough(pts,amp,seed,step=9){const r=rnd(seed),p=new Path2D();let first=1,n=0;
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/step));
    for(let j=0;j<k;j++){n=n*.55+(r()-.5)*amp;const u=j/k,x=mix(a[0],b[0],u)-(b[1]-a[1])/L*n,y=mix(a[1],b[1],u)+(b[0]-a[0])/L*n;first?p.moveTo(x,y):p.lineTo(x,y);first=0}}
  p.closePath();return p}
const curve=(P,n=14)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3);o.push([q(0),q(1)])}}o.push(P[P.length-1]);return o};
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const ell=(x,y,a,b=a,n=40)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*6.2832),y+b*Math.sin(i/n*6.2832)]);
function tex(g,path,al=.55,k=1){g.save();g.clip(path);g.globalCompositeOperation='hard-light';g.globalAlpha*=al;const p=g.createPattern(PAPER,'repeat');p.setTransform(new DOMMatrix([k*.6,0,0,k*.6,0,0]));g.fillStyle=p;g.fillRect(-2500,-2500,7000,7000);g.restore()}
// one cut-paper piece: shadow, white torn core, coloured face, texture
function piece(g,pts,col,o={}){const {seed=1,amp=2.4,core=3,sh=14,al=.42,dots}=o,a=rough(pts,amp,seed),b=rough(pts,amp*1.3,seed+99);
  g.save();g.shadowColor=`rgba(28,24,18,${al})`;g.shadowBlur=sh*S;g.shadowOffsetX=sh*.35*S;g.shadowOffsetY=sh*.55*S;g.fillStyle=o.coreCol||'#F4EEE0';g.fill(a);
  g.shadowColor='transparent';if(core){g.lineWidth=core;g.strokeStyle=o.coreCol||'#F4EEE0';g.lineJoin='round';g.stroke(b)}
  g.fillStyle=col;g.fill(a);
  if(dots){g.save();g.clip(a);g.fillStyle=dots.c;const st=dots.st||9;for(let y=dots.y0,r=0;y<dots.y1;y+=st*.5,r++)for(let x=(r%2)*st/2+dots.x0;x<dots.x1;x+=st){const u=dots.f?dots.f(x,y):(y-dots.y0)/(dots.y1-dots.y0);const R=st*.5*Math.sqrt(Math.max(0,Math.min(1,u)))*.9;if(R>.4){g.beginPath();g.arc(x,y,R,0,7);g.fill()}}g.restore()}
  tex(g,a,o.tx||.5);g.restore();return a}
const line=(g,P,c,w)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.restore()};
// ---- fixed background: Marcus's tent open on the Danube, one seat, one letter ----
function buildBG(){const c=mk(),g=c.getContext('2d');g.scale(S,S);
  piece(g,rect(-30,-30,1980,1140),'#C3CBC8',{seed:3,core:0,sh:0,dots:{c:'rgba(120,138,140,.35)',x0:0,x1:1920,y0:0,y1:560,st:10,f:(x,y)=>.55-y/800}});
  piece(g,ell(1130,250,92),'#F1E6C9',{seed:5,sh:10});
  const cl=(x,y,w,h,s)=>piece(g,curve([[x,y],[x+w*.18,y-h*.6],[x+w*.42,y-h],[x+w*.7,y-h*.5],[x+w,y],[x+w*.6,y+h*.22],[x+w*.2,y+h*.18],[x,y]],8),'#E6E6DE',{seed:s,amp:4,sh:9,core:4});
  cl(440,215,420,62,8);cl(1080,330,400,50,9);
  piece(g,[...curve([[-20,470],[430,395],[640,440],[860,350],[1090,425],[1320,360],[1560,430],[1940,390]]),[1940,760],[-20,760]],'#A3B1B2',{seed:11,sh:12});
  piece(g,[...curve([[-20,520],[420,500],[620,455],[820,520],[1040,490],[1260,450],[1480,520],[1940,480]]),[1940,800],[-20,800]],'#7D8F8D',{seed:13,sh:12,dots:{c:'rgba(64,82,80,.45)',x0:0,x1:1920,y0:450,y1:700,st:9}});
  // river
  piece(g,[[-20,575],[1940,560],[1940,900],[-20,900]],'#D9DED6',{seed:15,sh:8,dots:{c:'rgba(125,146,146,.5)',x0:0,x1:1920,y0:560,y1:860,st:9,f:(x,y)=>.1+.35*Math.abs(Math.sin(y*.045+Math.sin(x*.006)*1.5))}});
  piece(g,[...curve([[-20,590],[480,600],[760,585],[1000,604],[900,628],[620,640],[-20,650]])],'#6C7A68',{seed:17,sh:7});
  piece(g,[...curve([[1940,600],[1500,612],[1290,640],[1180,672],[1400,700],[1940,716]])],'#5F6E5C',{seed:19,sh:8});
  // frontier watchtower on the far bank
  const w1=x=>{piece(g,rect(x,508,44,88),'#8A6B4B',{seed:21,sh:6,core:2});piece(g,[[x-12,512],[x+22,474],[x+56,512]],'#5E4433',{seed:22,sh:6,core:2});piece(g,rect(x+15,530,13,20),'#3B3029',{seed:23,sh:0,core:0})};w1(590);
  for(let i=0;i<13;i++)piece(g,[[648+i*17,596],[648+i*17,566],[655+i*17,556],[662+i*17,566],[662+i*17,596]],i%2?'#7A5D42':'#8A6B4B',{seed:30+i,sh:3,core:1.5});
  piece(g,[...curve([[-20,770],[430,742],[740,776],[1040,744],[1400,782],[1940,748]]),[1940,960],[-20,960]],'#59684F',{seed:45,sh:14,dots:{c:'rgba(38,50,36,.45)',x0:0,x1:1920,y0:750,y1:900,st:9}});
  // tent floor
  piece(g,[...curve([[-30,872],[400,858],[960,868],[1500,856],[1950,874]]),[1950,1120],[-30,1120]],'#8F6D48',{seed:47,sh:16,dots:{c:'rgba(74,48,26,.42)',x0:0,x1:1920,y0:870,y1:1080,st:10}});
  piece(g,[[560,925],[1360,925],[1500,1052],[420,1052]],'#8E3B2A',{seed:49,sh:8});piece(g,[[592,940],[1328,940],[1430,1036],[490,1036]],'#B5573D',{seed:50,sh:0,core:0});
  for(let i=0;i<13;i++){const x=620+i*52.5,x2=x+(x-960)*.0;piece(g,[[x+0,966],[x+25,988],[x,1010],[x-25,988]],'#E3CFA2',{seed:52+i,sh:3,core:0})}
  // tent flaps: undyed canvas, red hem on the opening edge
  const flap=m=>{const X=x=>m?1920-x:x,fold=(P,c,sd,sh=18)=>piece(g,P.map(p=>[X(p[0]),p[1]]),c,{seed:sd,sh,amp:2.6,dots:{c:'rgba(84,62,34,.34)',x0:0,x1:1920,y0:0,y1:1080,st:9,f:(x,y)=>{const q=m?1920-x:x;return .62-q/620}}}),
    edge=(k,o=0)=>[...curve([[mix(60,905,k)+o,-40],[mix(50,610,k)+o,130],[mix(38,372,k)+o,330],[mix(30,196,k)+o,520],[mix(26,120,k)+o,640]]),...curve([[mix(26,120,k)+o,640],[mix(26,176,k)+o,770],[mix(26,214,k)+o,920],[mix(26,232,k)+o,1120]])];
    const F_=(k,c,sd)=>fold([[-60,-40],...edge(k),[-60,1120]],c,sd);
    F_(1,'#8E3B2A',70+m);fold([[-60,-40],...edge(1,-24),[-60,1120]],'#A98F66',72+m,4);F_(.74,'#C2A97E',74+m);F_(.49,'#AD9268',78+m);F_(.24,'#C7AF86',82+m);
    piece(g,[[-30,606],[128,622],[136,664],[-30,662]].map(p=>[X(p[0]),p[1]]),'#8E3B2A',{seed:86+m,sh:10})};flap(0);flap(1);
  // ridge beam with rope lashings
  piece(g,rect(-40,-30,2000,62),'#6E4B31',{seed:90,sh:20});
  for(const x of [150,470,790,1130,1450,1770])for(let k=0;k<3;k++)piece(g,[[x+k*17,-20],[x+13+k*17,-20],[x+19+k*17,42],[x+6+k*17,42]],'#D9C9A0',{seed:92+k+x,sh:4,core:1});
  // left: camp table, wax tablet, stylus, lamp
  const wd='#6E4B31',wl='#8A6240';
  piece(g,[[96,846],[120,846],[92,1062],[66,1062]],wd,{seed:101,sh:10});piece(g,[[372,846],[396,846],[430,1062],[404,1062]],wd,{seed:102,sh:10});
  piece(g,rect(44,816,408,36),wl,{seed:104,sh:16});
  piece(g,[[92,814],[112,700],[232,700],[222,814]],'#5A3B28',{seed:106,sh:8});piece(g,[[106,802],[122,712],[219,712],[211,802]],'#2F3A32',{seed:107,sh:0,core:0});
  piece(g,[[226,814],[236,700],[352,716],[346,814]],'#5A3B28',{seed:108,sh:8});piece(g,[[238,802],[246,713],[339,727],[334,802]],'#2F3A32',{seed:109,sh:0,core:0});
  for(let i=0;i<4;i++){line(g,[[132-i*3,730+i*17],[204-i*2-(i==3?30:0),730+i*17]],'#D9CDAE',2.4)}
  piece(g,[[290,806],[372,664],[380,668],[300,812]],'#D8B56C',{seed:112,sh:7,core:1.5});
  piece(g,curve([[366,814],[362,788],[388,774],[424,778],[448,768],[442,792],[420,814],[366,814]],7),'#B5683F',{seed:114,sh:8});
  piece(g,curve([[446,768],[438,748],[449,724],[458,748],[450,768],[446,768]],6),'#F0CF86',{seed:116,sh:4,core:1.5});
  // right: the only seat (curule stool) with one sealed letter
  const leg=(a,s,c)=>piece(g,curve(a,10),c,{seed:s,sh:9});
  const arc=(x0,x1,m)=>{const o=curve([[x0,868],[mix(x0,x1,.2),930],[mix(x0,x1,.62),975],[x1,1056]]),i=o.map(p=>[p[0]+(m?26:-26),p[1]-2]).reverse();return[...o,...i]};
  piece(g,arc(1530,1822,1),wd,{seed:120,sh:9});piece(g,arc(1822,1530,0),wl,{seed:121,sh:9});piece(g,ell(1677,957,15),OCHRE,{seed:123,sh:5});
  piece(g,[[1492,838],[1862,838],[1850,878],[1504,878]],RED,{seed:124,sh:14});piece(g,rect(1492,832,370,14),OCHRE,{seed:125,sh:4,core:2});
  g.save();g.translate(1678,779);g.rotate(-.02);piece(g,rect(-118,-6,236,58),'#EFE5CD',{seed:127,sh:10,dots:{c:'rgba(150,124,82,.4)',x0:-120,x1:120,y0:-6,y1:56,st:7}});for(const q of[-118,118]){piece(g,ell(q,23,13,31),'#DCCBA4',{seed:130+q,sh:4,core:2,amp:1.2});piece(g,ell(q,23,5,14),'#A98F66',{seed:131+q,sh:0,core:0,amp:1})}
  piece(g,rect(-14,-8,28,62),RED,{seed:133,sh:3,core:0});piece(g,ell(0,24,24,23,16),'#7C2F22',{seed:128,sh:6,core:0,amp:4});g.restore();
  return c}
// ---- text ----
const setF=(g,f,s)=>{g.font=`${s}px ${f}`;g.textBaseline='alphabetic'};
// segments [[text,italic]], every word rises from behind its own mask
function rise(g,seg,x,y,size,t,t0,col=INK,under){let w=0;const ws=[];for(const[s,i]of seg){setF(g,i?FONT_ITALIC:FONT_ROMAN,size);for(const q of s.split(/(?<= )/)){const m=g.measureText(q).width;ws.push([q,i,w,m]);w+=m}}
  ws.forEach(([q,i,dx,m],k)=>{const e=pr(t,t0+F(3)*k,F(14),ENTER);if(!e)return;g.save();g.beginPath();g.rect(x-w/2+dx-size*.12,y-size*.95,m+size*.24,size*1.28);g.clip();setF(g,i?FONT_ITALIC:FONT_ROMAN,size);g.fillStyle=col;g.fillText(q,x-w/2+dx,y+(1-e)*size*1.3);g.restore()});
  if(under){const a=ws[under[0]],b=ws[under[1]],e=pr(t,under[2],F(14),MOVE);if(e>0){const x0=x-w/2+a[2],x1=x-w/2+b[2]+b[3]-(b[0].endsWith(' ')?size*.22:0);g.fillStyle=col;g.fillRect(x0,y+size*.17,(x1-x0)*e,2)}}return w}
// ---- sheet 1: real paper with the counter of the O cut out ----
const SZ=352,sheetPts=rect(-690,-300,1380,600);let sheetP,sheetC,o1;const BASE=138;
function sheet(g,t,s,ox,oy,cx,cy){ // (cx,cy) screen pos of sheet point (ox,oy), scale s
  const L=layer.getContext('2d');L.setTransform(1,0,0,1,0,0);L.clearRect(0,0,layer.width,layer.height);L.setTransform(S*s,0,0,S*s,S*(cx-ox*s),S*(cy-oy*s));
  L.fillStyle='#FBF7EC';L.fill(sheetC);L.fillStyle=CREAM;L.fill(sheetP);tex(L,sheetP,.55,1);
  const up=pr(t,T.lift,F(20),MOVE);rise(L,[['And one more clause,',0]],0,mix(38,-148,up),mix(132,92,up),t,T.clause);
  setF(L,FONT_ROMAN,SZ);const the=L.measureText('the ').width,k=.36,tw=L.measureText('shortest.').width,x0=-tw/2;
  // mask wipe, left to right
  const e=pr(t,T.shortest,F(24),MOVE),x1=x0-20+(tw+60)*e;
  if(e>0){L.save();L.beginPath();L.rect(x0-40,-600,x1-x0+40,1200);L.clip();
    setF(L,FONT_ROMAN,SZ);L.fillStyle=INK;L.fillText('shortest.',x0,BASE);
    L.save();L.translate(o1.x,BASE);L.scale(SZ/O_HOLE.upm,-SZ/O_HOLE.upm);L.globalCompositeOperation='destination-out';L.fill(new Path2D(O_HOLE.d));L.restore();L.restore();
  }
  setF(L,FONT_ITALIC,92);rise(L,[['the',1]],x0+70,-60,92,t,T.shortest-.1);
  const u=pr(t,T.shortest+.35,F(18),MOVE);L.fillStyle=INK;if(u)L.fillRect(x0,BASE+52,tw*u,2.4);
  g.save();g.setTransform(1,0,0,1,0,0);const q=Math.min(s,5);g.shadowColor='rgba(28,24,18,.45)';g.shadowBlur=26*S*q;g.shadowOffsetX=7*S*q;g.shadowOffsetY=13*S*q;g.drawImage(layer,0,0);g.restore()}
// ---- card 2 faces, drawn flat to their own canvas then placed ----
const CW=1120,CH=600,PAD=60,TS=1.25;
function face(c,fn){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(S*TS,0,0,S*TS,c.width/2,c.height/2);fn(g)}
let cardP,cardC,cardP2;
const scrap=[[-215,-122],[205,-134],[222,118],[-204,130]];
function front(t){face(CARD_A,g=>{g.fillStyle='#FBF7EC';g.fill(cardC);g.fillStyle=CREAM;g.fill(cardP);tex(g,cardP,.55);
  rise(g,[['Who is it for?',0]],0,-104,150,9,0);
  const e=pr(t,T.you,F(16),MOVE);if(e>0){g.save();g.beginPath();g.rect(-260,-60,520*e,400);g.clip();g.translate(0,106);piece(g,scrap,RED,{seed:201,sh:12,amp:4,core:5});g.restore();
    rise(g,[['You.',1]],0,158,190,t,T.you+F(7),'#F6EFDF')}})}
function back(t){face(CARD_B,g=>{g.fillStyle='#FBF7EC';g.fill(cardC);g.fillStyle='#E9DFC8';g.fill(cardP2);tex(g,cardP2,.55);
  rise(g,[['That is the',0]],0,-184,84,9,0);rise(g,[['entire',1],[' distribution list.',0]],0,-84,102,t,T.line2,INK,[0,0,T.line2+.4]);
  for(let i=0;i<4;i++){const e=pr(t,T.rows+F(3)*i,F(16),MOVE);if(e){g.fillStyle='rgba(64,73,64,.6)';g.fillRect(-400,86+i*58,800*e,1.8)}}
  const e=pr(t,T.pin,F(14),MOVE);if(e>0){g.save();g.beginPath();g.rect(-420,-30,260*e,160);g.clip();g.translate(-318,41);g.scale(.34,.34);piece(g,scrap,RED,{seed:201,sh:5,amp:5,core:9});g.restore();rise(g,[['You.',1]],-318,59,64,t,T.pin+F(5),'#F6EFDF')}})}
function place(g,img,x,y,s,sh=1){const w=img.width/TS*s,h=img.height/TS*s;g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingQuality='high';g.shadowColor='rgba(28,24,18,.45)';g.shadowBlur=26*S*s*sh;g.shadowOffsetX=7*S*s;g.shadowOffsetY=13*S*s;g.drawImage(img,x*S-w/2,y*S-h/2,w,h);g.restore()}
function flip(g,th,s){const b=Math.cos(th)<0,img=b?CARD_B:CARD_A,a=b?th-Math.PI:th,c=Math.cos(a),sn=Math.sin(a),D=2300,L=layer.getContext('2d');
  L.setTransform(1,0,0,1,0,0);L.clearRect(0,0,layer.width,layer.height);L.imageSmoothingQuality='high';
  const hw=img.width/2/TS/S,pX=u=>{const z=u*sn;return u*c*s*D/(D+z)},l=pX(-hw),r=pX(hw),cx=W/2*S,cy=CY*S;
  for(let X=Math.ceil(l*S);X<r*S;X++){const x=(X+.5)/S,u=x*D/(c*s*D-x*sn);if(Math.abs(u)>hw)continue;const k=s*D/(D+u*sn),sx=(u+hw)*S*TS,h=img.height/TS*k;L.drawImage(img,Math.min(img.width-1.01,Math.max(0,sx-.5)),0,1,img.height,cx+X,cy-h/2,1.02,h)}
  L.globalCompositeOperation='source-atop';L.fillStyle=sn*(b?-1:1)>0?`rgba(30,24,16,${.38*Math.abs(sn)})`:`rgba(30,24,16,${.22*Math.abs(sn)})`;L.fillRect(0,0,layer.width,layer.height);L.globalCompositeOperation='source-over';
  g.save();g.setTransform(1,0,0,1,0,0);const lift=Math.abs(sn);g.shadowColor=`rgba(28,24,18,${.45-.15*lift})`;g.shadowBlur=(26+34*lift)*S;g.shadowOffsetX=(7+14*lift)*S;g.shadowOffsetY=(13+30*lift)*S;g.drawImage(layer,0,0);g.restore()}
// ---- one instant ----
const S0=.052;
function draw(g,t){g.setTransform(1,0,0,1,0,0);g.drawImage(BG,0,0);
  const d=pr(t,T.dive[0],T.dive[1]-T.dive[0],MOVE),br=1+.006*Math.sin(t*1.1);
  if(t<T.flip[0]){front(t);
    const s2=Math.exp(mix(Math.log(S0),0,d)),K=.06/(1-S0),z=1+K-K/s2,z0=1+K-K/S0,s1=(1-z0)/Math.max(1e-4,1-z);
    const pan=MOVE(Math.min(1,d*2.2)),hx=W/2+o1.cx*(1-pan),hy=CY+mix(o1.cy,0,pan);
    if(t>T.shortest)place(g,CARD_A,hx,hy,s2*(d>=1?1:1));
    if(d<1&&s1<60){const e=pr(t,T.sheetIn,F(16),ENTER);sheet(g,t,s1,o1.cx,o1.cy,hx,hy+(1-e)*900)}
  }else{const e=pr(t,T.flip[0],T.flip[1]-T.flip[0],MOVE);if(e<.5)front(t);else back(t);
    if(e<1)flip(g,e*Math.PI,1-.10*Math.sin(e*Math.PI));else place(g,CARD_B,W/2,CY,1)}}
const fast=t=>(t<.55)||(t>T.dive[0]+.1&&t<T.dive[1])||(t>T.flip[0]&&t<T.flip[1]+.02);
let acc,tmp;
function seek(t,nog){const n=fast(t)&&!nog?(t>T.dive[0]&&t<T.dive[1]?20:12):1;main.setTransform(1,0,0,1,0,0);
  if(n==1){main.globalAlpha=1;draw(main,t)}else{const g=tmp.getContext('2d');for(let i=0;i<n;i++){draw(g,t+(i/n)*.5/FPS);main.setTransform(1,0,0,1,0,0);main.globalAlpha=1/(i+1);main.drawImage(tmp,0,0)}main.globalAlpha=1}
  main.setTransform(1,0,0,1,0,0);if(!nog){const r=rnd(Math.round(t*FPS)*77+1);main.save();main.globalCompositeOperation='overlay';main.globalAlpha=.16;const p=main.createPattern(GRAIN,'repeat');p.setTransform(new DOMMatrix([S/2*1.4,0,0,S/2*1.4,r()*1024|0,r()*1024|0]));main.fillStyle=p;main.fillRect(0,0,cv.width,cv.height);main.restore()}}
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
window.ready=(async()=>{[PAPER,GRAIN]=await Promise.all([img('paper.png'),img('grain.png')]);await Promise.all([document.fonts.load('50px R'),document.fonts.load('50px I')]);
  layer=mk();tmp=mk();CARD_A=mk((CW+2*PAD)*S*TS,(CH+2*PAD)*S*TS);CARD_B=mk(CARD_A.width,CARD_A.height);
  sheetP=rough(sheetPts,7,301,7);sheetC=rough(rect(-696,-306,1392,612),9,302,7);const q=rect(-CW/2,-CH/2,CW,CH);cardP=rough(q,6,303,7);cardP2=rough(q,6,305,7);cardC=rough(rect(-CW/2-5,-CH/2-5,CW+10,CH+10),8,304,7);
  const g=main;setF(g,FONT_ROMAN,SZ);const tw=g.measureText('shortest.').width,x=-tw/2+g.measureText('sho').width-g.measureText('o').width,k=SZ/O_HOLE.upm,b=O_HOLE.b;o1={x,cx:x+(b[0]+b[2])/2*k,cy:BASE-(b[1]+b[3])/2*k};
  BG=buildBG();seek(0)})();
if(!navigator.webdriver)ready.then(()=>{const s=performance.now();(function f(){seek(((performance.now()-s)/1000)%DUR,1);requestAnimationFrame(f)})()});
