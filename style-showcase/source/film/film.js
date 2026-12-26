'use strict';
// ---------- params ----------
const W=1920,H=1080,FPS=30,DUR=48.75,SUN='#FFD02E',INK='#14130F';
const C1=3.125,C2=14.375,C3=23.75,C4=33.125,C5=43.75;let QUIET=false;          // yellow title-card centres (s)
const cv=document.getElementById('c'),X=cv.getContext('2d');
// ---------- easing ----------
const bez=(a,b,c,d)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1,t=x;for(let i=0;i<24;i++){const q=3*a*t*(1-t)**2+3*c*t*t*(1-t)+t**3;q<x?l=t:h=t;t=(l+h)/2}return 3*b*t*(1-t)**2+3*d*t*t*(1-t)+t**3};
const ENTER=bez(.22,1,.36,1),EXIT=bez(.32,0,.67,0),MOVE=bez(.65,0,.35,1),SOFT=bez(.4,0,.2,1);
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,p)=>a+(b-a)*p,pr=(t,a,b)=>cl((t-a)/(b-a));
const tw=(t,a,d,e=ENTER)=>e(pr(t,a,a+d)),sin=Math.sin,cos=Math.cos,PI=Math.PI;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,p)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],p)))})`};
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(0,r),0,7)};
// ---------- text: whole words only, RTL, masked rise ----------
function text(g,str,x,y,size,font,col,t,a,b,o={}){
  if(QUIET&&!o.keep||t<a||t>b)return;g.save();g.font=`${size}px ${font}`;g.textRendering='geometricPrecision';g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';
  const ws=str.split(' '),sp=g.measureText(' ').width*(o.sp||1),w=ws.map(s=>g.measureText(s).width),tot=w.reduce((p,c)=>p+c,0)+sp*(ws.length-1);
  let cx=x+tot/2;const ex=EXIT(pr(t,b-8/30,b));
  if(o.shadow){g.shadowColor=o.shadow;g.shadowBlur=26}
  g.beginPath();g.rect(x-tot/2-60,y-size*1.35,tot+120,size*2.0);g.clip();
  ws.forEach((s,i)=>{const p=o.still?1:ENTER(pr(t,a+i*.1,a+i*.1+14/30));g.globalAlpha=cl(p*1.6)*(1-ex);g.fillStyle=Array.isArray(col)?col[i%col.length]:col;
    g.fillText(s,cx,y+(1-p)*size*.75-ex*size*.3);cx-=w[i]+sp});g.restore()}
// ---------- assets ----------
const A={};const load=n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{A[n.split('.')[0]]=i;r()};i.onerror=j;i.src='a/'+n});
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// ================= 1. DOCUMENTARY =================
const R=6378137,mx=lo=>R*lo*PI/180,my=la=>-R*Math.log(Math.tan(PI/4+la*PI/360)),SX=mx(29.8856),SY=my(31.214);
const px=z=>2*PI*R/(256*2**z);
const LAY=[['map6',px(6),-700,-260,1e9],['map8',px(8),0,0,2250e3],['map10',px(10),0,0,570e3],['sat_wide',44000/3840,0,0,43e3],['sat_close',11000/2560,0,0,10.9e3]];
const ROUTES=[[[12.0,41.6],[12.6,40.6],[14.2,39.2],[15.45,38.25],[15.9,37.5],[18,36.2],[22.5,34.1],[26.5,32.6],[29.8,31.35]],
 [[23.6,37.85],[24.1,37.3],[25.2,36.75],[26.7,35.9],[27.6,34.8],[28.7,33],[29.85,31.35]],
 [[10.45,36.85],[11.6,37.15],[13.2,36.3],[16,34.8],[21,33.6],[25.5,32.4],[29.8,31.35]],
 [[35.1,33.27],[33.8,32.7],[32,32.0],[30.7,31.75],[29.95,31.35]]];
const CITY=[['روما',12.45,41.9,-60,20],['أثينا',23.72,37.98,0,-24],['قرطاج',10.3,36.85,-10,52],['صور',35.25,33.27,62,8]];
const cat=(P,n=22)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const u=k/n;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u**3)))}}o.push(P[P.length-1]);return o};
const RP=ROUTES.map(r=>cat(r).map(([a,b])=>[mx(a),my(b)]));
function cam(t){ // one continuous log-space move
  const z=bez(.72,0,.22,1)(pr(t,7.3,10.1)),drift=(t-3.5);
  const w=Math.exp(lerp(Math.log(5900e3),Math.log(9200),z))*Math.exp(-.012*drift);
  const f=(w-9200)/(5900e3-9200),k=cl(f,0,1);
  return{w,x:SX+lerp(0,-1150e3,k)*1-w*.0,y:SY+lerp(0,-330e3,k)+w*.045*(1-k)}}
function doc(g,t){
  const c=cam(t),s=W/c.w;g.save();g.fillStyle='#0a1a24';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';
  const P=(x,y)=>[(x-c.x)*s+W/2,(y-c.y)*s+H/2];
  for(const[n,p,ox,oy,wm]of LAY){const im=A[n],al=wm>1e8?1:cl(Math.log(wm*(n[0]=='s'?.98:.98)/c.w)/(n=='sat_wide'?.85:.3));if(al<=0)continue;
    const w=im.width*p*s*(n[0]=='s'?1:1),h=im.height*p*s,[x,y]=P(SX+ox*p,SY+oy*p);
    if(n=='map6'&&c.w<900e3||n=='map8'&&c.w<250e3||n=='map10'&&c.w<14e3)continue;
    g.globalAlpha=MOVE(al);g.drawImage(im,x-w/2,y-h/2,w,h)}
  g.globalAlpha=1;
  // routes
  const fo=1-EXIT(pr(t,7.5,8.1));
  if(fo>0){g.lineCap='round';g.lineJoin='round';
    RP.forEach((r,i)=>{const p=tw(t,4.5+i*.14,1.7,MOVE);if(p<=0)return;const n=p*(r.length-1);g.beginPath();r.forEach((q,k)=>{if(k<=n){const a=P(...q);k?g.lineTo(...a):g.moveTo(...a)}});
      const k=Math.floor(n),q=r[k],q2=r[Math.min(k+1,r.length-1)],h=P(lerp(q[0],q2[0],n-k),lerp(q[1],q2[1],n-k));g.lineTo(...h);
      g.globalAlpha=fo;g.strokeStyle='rgba(5,16,24,.55)';g.lineWidth=8;g.stroke();g.strokeStyle='#F6ECD6';g.lineWidth=3;g.stroke();
      if(p<1){g.fillStyle='#F6ECD6';circ(g,...h,7);g.fill()}});
    CITY.forEach(([n,lo,la,dx,dy],i)=>{const a=tw(t,4.35+i*.1,14/30);if(a<=0)return;const[x,y]=P(mx(lo),my(la));g.globalAlpha=a*fo;g.fillStyle='#F6ECD6';circ(g,x,y,7*a);g.fill();
      g.font='40px Am,Am2';g.textAlign='center';g.direction='rtl';g.lineWidth=7;g.strokeStyle='rgba(30,22,10,.75)';g.lineJoin='round';g.strokeText(n,x+dx,y+dy);g.fillText(n,x+dx,y+dy)});g.globalAlpha=1}
  // vignette + lower gradient
  let v=g.createRadialGradient(W/2,H/2,420,W/2,H/2,1180);v.addColorStop(0,'rgba(4,8,12,0)');v.addColorStop(1,'rgba(4,8,12,.72)');g.fillStyle=v;g.fillRect(0,0,W,H);
  const lg=tw(t,4.6,.6)*(1-EXIT(pr(t,7.2,7.8)));if(lg>0){v=g.createLinearGradient(0,640,0,H);v.addColorStop(0,'rgba(4,8,12,0)');v.addColorStop(1,`rgba(4,8,12,${.85*lg})`);g.fillStyle=v;g.fillRect(0,600,W,480)}
  // the pin = our sun disc
  const[sx,sy]=P(SX,SY),arr=tw(t,9.7,.9,MOVE);
  for(let i=0;i<2;i++){const q=((t-3.8)/2.2+i/2)%1;if(t>4){g.globalAlpha=(1-q)*.75;g.strokeStyle=SUN;g.lineWidth=3;circ(g,sx,sy,14+q*lerp(46,84,arr));g.stroke()}}g.globalAlpha=1;
  g.fillStyle=SUN;circ(g,sx,sy,docDisc(t).r);g.fill();
  text(g,'الإسكندرية',sx,sy+66,46,'Am',SUN,t,4.2,7.7,{shadow:'rgba(0,0,0,.9)'});
  const sh={shadow:'rgba(0,0,0,.6)'};
  text(g,'حوالي ٢٨٠ قبل الميلاد',W/2,888,88,'Am','#FBF4E4',t,4.75,7.45,sh);
  text(g,'ميناء بيستقبل مراكب البحر المتوسط',W/2,966,52,'Am','#E4D6B8',t,5.05,7.45,sh);
  // call-out on site
  const L=tw(t,10.0,.6,MOVE)*(1-EXIT(pr(t,13.2,13.5)));
  if(L>0){g.strokeStyle='#FBF4E4';g.lineWidth=3;g.beginPath();g.moveTo(sx,sy-34);g.lineTo(sx,lerp(sy-34,352,L));g.stroke()}
  text(g,'هنا كانت المنارة',W/2,232,104,'Am','#FBF4E4',t,10.25,11.95,sh);
  text(g,'ارتفاعها المقدّر أكتر من ١٠٠ متر',W/2,316,54,'Am','#E4D6B8',t,10.45,11.95,sh);
  text(g,'وقّعتها الزلازل',W/2,232,104,'Am','#FBF4E4',t,12.05,13.55,sh);
  text(g,'وقلعة قايتباي اتبنت مكانها سنة ١٤٧٧',W/2,316,54,'Am','#E4D6B8',t,12.2,13.55,sh);
  g.globalAlpha=.42;g.drawImage(A['grain'+Math.floor(t*24)%6],0,0,W,H);g.globalAlpha=1;
  const bar=70*tw(t,3.6,.8,MOVE);g.fillStyle='#000';g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);g.restore()}
function docDisc(t){const c=cam(t),s=W/c.w;return{x:(SX-c.x)*s+W/2,y:(SY-c.y)*s+H/2,r:lerp(13,20,tw(t,9.4,.8,MOVE))}}
// ================= 2. FLAT 2D =================
const S2=C2+.4,LX=1430,LY=322;
const wave=(x,t,i)=>{const s=1-.55*tw(t,S2+4.2,3,SOFT);return s*(sin(x*.0062+t*(1.5+i*.18)+i*1.7)*21+sin(x*.0131-t*1.05+i*3.1)*10)};
const WY=[690,752,828,918,1006];
function boatX(t){return lerp(-190,1010,bez(.3,.25,.45,1)(pr(t,S2-.1,S2+7.3)))}
function boat(g,t,lit){const x=boatX(t),y=WY[1]+wave(x,t,1)+4,an=Math.atan((wave(x+60,t,1)-wave(x-60,t,1))/120)*.85;
  const dd=lit?1:tw(t,S2+4.2,2,SOFT),Lc={h:'#E4572E',h2:'#B83A1B',s:'#FFF6E0',s2:'#F3DDB0',m:'#6B3A22',st:'#FFD02E'},Dc={h:'#7D3F54',h2:'#5B2C48',s:'#A7B4D6',s2:'#8492BC',m:'#3B2744',st:'#A98F6A'},c={};for(const k in Lc)c[k]=mix(Dc[k],Lc[k],dd);
  g.save();g.translate(x,y);g.rotate(an);
  g.strokeStyle=c.m;g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(-18,-20);g.lineTo(-6,-232);g.stroke();
  const b=sin(t*2.1)*7; // lateen sail (felucca)
  g.fillStyle=c.s;g.beginPath();g.moveTo(-118,-86);g.quadraticCurveTo(-10,-190,92,-330);g.quadraticCurveTo(150+b,-180,118,-66);g.quadraticCurveTo(10,-40+b*.5,-118,-86);g.fill();
  g.fillStyle=c.s2;g.beginPath();g.moveTo(92,-330);g.quadraticCurveTo(150+b,-180,118,-66);g.quadraticCurveTo(96,-60,74,-58);g.quadraticCurveTo(112+b,-190,92,-330);g.fill();
  g.lineWidth=9;g.beginPath();g.moveTo(-132,-76);g.quadraticCurveTo(-14,-186,104,-346);g.stroke();
  g.fillStyle=c.st;const f=sin(t*6)*6;g.beginPath();g.moveTo(104,-346);g.quadraticCurveTo(74,-352+f,44,-338-f);g.lineTo(98,-326);g.fill();
  g.fillStyle=c.h;g.beginPath();g.moveTo(-168,-42);g.quadraticCurveTo(0,-14,176,-62);g.quadraticCurveTo(140,34,70,44);g.lineTo(-96,44);g.quadraticCurveTo(-152,24,-168,-42);g.fill();
  g.fillStyle=c.h2;g.beginPath();g.moveTo(-154,-4);g.quadraticCurveTo(0,20,154,-12);g.quadraticCurveTo(124,38,70,44);g.lineTo(-96,44);g.quadraticCurveTo(-140,28,-154,-4);g.fill();
  g.strokeStyle=c.st;g.lineWidth=7;g.beginPath();g.moveTo(-160,-24);g.quadraticCurveTo(0,4,166,-36);g.stroke();g.restore()}
function cloud(g,x,y,s,c){g.fillStyle=c;g.beginPath();g.arc(x-70*s,y,38*s,PI/2,PI*1.5);g.arc(x-20*s,y-34*s,56*s,PI,0);g.arc(x+62*s,y-10*s,44*s,PI*1.3,PI/2);g.closePath();g.fill();g.beginPath();g.roundRect(x-110*s,y-6*s,220*s,44*s,22*s);g.fill()}
function sea2(g,t,i,cols){g.fillStyle=cols[i];g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+12;x+=12)g.lineTo(x,WY[i]+wave(x,t,i));g.lineTo(W+12,H);g.fill();
  g.strokeStyle=cols[i+5];g.lineWidth=5;g.lineCap='round';for(let k=0;k<7;k++){const a=((k*311+i*140+t*(26+i*12))%(W+300))-150,l=70+(k*37%60);g.beginPath();for(let x=a;x<=a+l;x+=10){const y=WY[i]+wave(x,t,i)+24+(k%2)*15;x==a?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}}
function flatWorld(g,t,lit){const d=tw(t,S2+4.4,2.6,SOFT),m=(a,b)=>mix(a,b,d);
  const sky=[m('#141C49','#5B4B9A'),m('#1C2860','#A4599E'),m('#263679','#E87A7F'),m('#33479A','#FFB27A')];
  if(lit){for(let i=0;i<4;i++)sky[i]=mix(['#4A5398','#53609F','#5F70AE','#6E83BF'][i],['#8E6DB0','#C67DAF','#F29B92','#FFC695'][i],d)}
  g.fillStyle=sky[0];g.fillRect(0,0,W,H);
  [[1140],[860],[600]].forEach(([r],i)=>{g.fillStyle=sky[i+1];circ(g,LX,LY+330,r);g.fill()});
  const r=rng(8);for(let i=0;i<46;i++){const x=r()*W,y=r()*520,s=(2+r()*3.4)*(1-d)*(.75+.25*sin(t*1.6+i));g.fillStyle='#DCE4FF';g.beginPath();g.moveTo(x,y-s*2);g.lineTo(x+s*.6,y);g.lineTo(x,y+s*2);g.lineTo(x-s*.6,y);g.fill()}
  const cc=lit?mix('#8E9AD0','#FFE1CC',d):m('#3A4A94','#F6A58E'),c2=lit?mix('#7885C0','#FFD3C0',d):m('#2D3B80','#D9818F');
  cloud(g,120+t*5-90,470,1.0,cc);cloud(g,1060+t*4-60,130,.8,c2);cloud(g,1800+t*5-90,430,1.0,c2);
  const sc=lit?['#6F86C8','#5B74BC','#4A62AB','#3B5099','#2E4186','#93A6DC','#8094D0','#6C83C4','#5970B5','#465CA3']:['#2C418E','#23357B','#1B2A68','#142056','#0E1743','#4860B4','#3A50A2','#2D4090','#22337C','#1A2767'],
        dc=['#C8708F','#A3588D','#7D4687','#5B3878','#412A64','#F0A0A0','#D287A0','#A86A9B','#80508F','#5E3E7C'],mc=sc.map((c,i)=>mix(c,dc[i],d*(lit?.75:1)));
  sea2(g,t,0,mc);
  // rock + lighthouse
  const k=(a,b)=>lit?b:a;g.fillStyle=k(m('#131B45','#4A2F63'),'#3C3F7C');g.beginPath();g.moveTo(1150,860);g.quadraticCurveTo(1200,742,1290,730);g.lineTo(1330,690);g.lineTo(1540,690);g.quadraticCurveTo(1590,726,1660,738);g.quadraticCurveTo(1750,770,1800,880);g.fill();
  const tr=(y0,y1,a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(LX-a,y0);g.lineTo(LX+a,y0);g.lineTo(LX+b,y1);g.lineTo(LX-b,y1);g.fill()};
  const wa=k(m('#C9D2F0','#FFEBDA'),'#FFFFFF'),wb=k(m('#96A3D4','#EDB9A8'),'#D9DEF5'),re=k(m('#C2415A','#E4572E'),'#F2603A'),rb=k(m('#8E2C50','#B83A3A'),'#C94530');
  const hw=y=>lerp(56,88,(y-398)/300);tr(398,700,56,88,wa);[[446,508],[572,640]].forEach(([a,b])=>tr(a,b,hw(a),hw(b),re));
  g.save();g.beginPath();g.moveTo(LX+22,398);g.lineTo(LX+56,398);g.lineTo(LX+88,700);g.lineTo(LX+36,700);g.clip();tr(398,700,56,88,wb);[[446,508],[572,640]].forEach(([a,b])=>tr(a,b,hw(a),hw(b),rb));g.restore();
  g.fillStyle=k('#1A2354','#3C3F7C');g.beginPath();g.roundRect(LX-20,650,40,54,[20,20,0,0]);g.fill();[[LX-6,536]].forEach(([x,y])=>{g.beginPath();g.roundRect(x-11,y-20,22,36,11);g.fill()});
  g.fillStyle=rb;g.beginPath();g.roundRect(LX-78,382,156,20,6);g.fill();
  g.fillStyle=k('#24306E','#4D5599');g.fillRect(LX-46,268,92,114);
  g.fillStyle=re;g.beginPath();g.moveTo(LX-64,270);g.quadraticCurveTo(LX-40,206,LX,196);g.quadraticCurveTo(LX+40,206,LX+64,270);g.fill();g.fillStyle=rb;g.beginPath();g.arc(LX,192,10,0,7);g.fill();
  sea2(g,t,1,mc);boat(g,t,lit);for(let i=2;i<5;i++)sea2(g,t,i,mc)}
function flat(g,t){
  flatWorld(g,t,false);
  // beam: searches, then finds and follows the boat
  const bx=boatX(t),by=WY[1]-105,tgt=Math.atan2(by-LY,bx-LX),a0=-2.62,sw=tw(t,S2+1.2,1.5,MOVE);
  let T=tgt<0?tgt+2*PI:tgt,a=lerp(a0+2*PI,T,sw);const on=tw(t,S2+.5,.5),hw=.165*on*(1-.45*tw(t,S2+4.6,2,SOFT));
  if(on>0){g.save();g.beginPath();g.moveTo(LX,LY);g.lineTo(LX+cos(a-hw)*2400,LY+sin(a-hw)*2400);g.lineTo(LX+cos(a+hw)*2400,LY+sin(a+hw)*2400);g.closePath();g.clip();flatWorld(g,t,true);g.fillStyle='rgba(255,208,46,.20)';g.fillRect(0,0,W,H);g.restore()}
  g.fillStyle=SUN;circ(g,LX,LY,flatDisc(t).r);g.fill();
  text(g,'مركب تايه في الضلمة',700,316,108,'Ba,Ba2','#F4F6FF',t,S2+.75,S2+3.25);
  text(g,'لقى نور يمشي عليه',700,316,108,'Ba,Ba2','#FFFFFF',t,S2+3.45,S2+8.1)}
const flatDisc=t=>({x:LX,y:LY,r:34+1.5*sin(t*3)});
// ================= 3. COLLAGE =================
const S3=C3+.4,CP={};
function torn(w,h,seed,paint,amp=7){const p=44,c=mk(w+p*2,h+p*2),g=c.getContext('2d'),r=rng(seed);
  const edge=(o,am)=>{const q=[],n=(L)=>Math.max(4,Math.round(L/17));let v=0;const st=()=>v=v*.6+(r()-.5)*am;const a=n(w),b=n(h);
    for(let i=0;i<=a;i++)q.push([p+w*i/a,p-o+st()]);for(let i=1;i<=b;i++)q.push([p+w+o+st(),p+h*i/b]);for(let i=1;i<=a;i++)q.push([p+w-w*i/a,p+h+o+st()]);for(let i=1;i<b;i++)q.push([p-o+st(),p+h-h*i/b]);return q};
  const path=q=>{g.beginPath();q.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath()};
  path(edge(7,amp*1.6));g.fillStyle='#FBF8EF';g.fill();g.save();path(edge(-2,amp));g.clip();g.translate(p,p);paint(g,w,h);g.restore();
  g.globalCompositeOperation='multiply';g.save();path(edge(7,1));g.clip();g.drawImage(A.paper,r()*600,r()*200,w+p*2,h+p*2,0,0,w+p*2,h+p*2);g.restore();g.globalCompositeOperation='source-over';
  return c}
function tornDisc(rad,seed,col){const p=30,s=rad*2+p*2,c=mk(s,s),g=c.getContext('2d'),r=rng(seed);const go=(R,am,f)=>{let v=0;const q=[];for(let i=0;i<110;i++){v=v*.65+(r()-.5)*am;q.push(R+v)}g.beginPath();q.forEach((R,i)=>{const a=i/110*2*PI;g.lineTo(s/2+cos(a)*R,s/2+sin(a)*R)});g.closePath();g.fillStyle=f;g.fill()};
  go(rad+7,9,'#FBF8EF');go(rad-3,8,col);g.globalCompositeOperation='source-atop';g.globalAlpha=1;g.globalCompositeOperation='multiply';g.save();g.beginPath();g.arc(s/2,s/2,rad-6,0,7);g.clip();g.globalAlpha=.55;g.drawImage(A.paper,0,0,s,s,0,0,s,s);g.restore();return c}
function shadowOf(im,b=12){const c=mk(im.width+80,im.height+80),g=c.getContext('2d');g.filter=`blur(${b}px)`;g.drawImage(im,40,40);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle='#1b0a08';g.fillRect(0,0,c.width,c.height);return c}
function put(g,n,x,y,rot=0,s=1,lift=1){const im=CP[n];if(!im)return;const sh=CP[n+'_s'];g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.globalAlpha=.42;g.drawImage(sh,-im.width/2-40+7*lift,-im.height/2-40+13*lift);g.globalAlpha=1;g.drawImage(im,-im.width/2,-im.height/2);g.restore()}
function initCollage(){
  const add=(n,c,b)=>{CP[n]=c;CP[n+'_s']=shadowOf(c,b)};
  ['dome','shaft','base','ship','compass'].forEach(n=>add(n,A[n]));
  for(let i=0;i<3;i++)add('sea'+i,torn(2240,330,40+i,(g,w,h)=>{g.drawImage(A.sea,0,150+i*330,2240,330,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=['#7FA6E0','#5C86D8','#3E63C4'][i];g.globalAlpha=.75;g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'},16),16);
  add('map',torn(760,470,51,(g,w,h)=>{g.drawImage(A.map8,1350,560,1520,940,0,0,w,h)},9));
  add('sketch',torn(640,390,52,(g,w,h)=>g.drawImage(A.sketch,0,0,w,h),9));
  add('sun',tornDisc(268,53,SUN));
  for(let i=0;i<2;i++)add('tape'+i,(()=>{const c=mk(150,46),g=c.getContext('2d');g.fillStyle=['rgba(238,226,186,.88)','rgba(30,30,40,.92)'][i];g.beginPath();g.moveTo(0,0);for(let k=0;k<=6;k++)g.lineTo(k%2?6:0,k*46/6);g.lineTo(150,46);for(let k=6;k>=0;k--)g.lineTo(k%2?144:150,k*46/6);g.fill();return c})(),5);
  [['w1','النور','#FBF8EF','#14130F',150],['w2','الواحد','#14130F',SUN,150],['w3','يلمّ','#FBF8EF','#14130F',150],['w4','الكل','#1F48C9','#FBF8EF',150]].forEach(([n,s,bg,fg,z],i)=>{const m=X;m.save();m.font=`${z}px Ra`;m.direction='rtl';const w=m.measureText(s).width;m.restore();
    add(n,torn(Math.round(w+84),188,60+i,(g,W_,h)=>{g.fillStyle=bg;g.fillRect(0,0,W_,h);g.font=`${z}px Ra`;g.direction='rtl';g.textAlign='center';g.fillStyle=fg;g.fillText(s,W_/2,h*.70)},8),9)});
  const c=mk(2600,2600),g=c.getContext('2d'),r=rng(5);for(let i=0;i<18;i++){const a=i/18*2*PI;g.fillStyle='#B9301F';g.beginPath();g.moveTo(1300,1300);for(let k=1;k<=12;k++)g.lineTo(1300+cos(a+(r()-.5)*.006)*k*108,1300+sin(a+(r()-.5)*.006)*k*108);const b=a+PI/18;for(let k=12;k>0;k--)g.lineTo(1300+cos(b+(r()-.5)*.006)*k*108,1300+sin(b+(r()-.5)*.006)*k*108);g.fill()}CP.rays=c}
const CX=1420,CY=352;
function collage(g,t0){const t=Math.floor(t0*12+1e-4)/12,k=Math.round(t*12),j=(s,a)=>(rng(k*131+s*977)()-.5)*2*a; // on twos + boil
  const IN=(a,d=.5)=>tw(t,S3+a,d);
  g.fillStyle='#DB3D27';g.fillRect(0,0,W,H);g.save();g.translate(CX,CY);g.rotate(t*.05);g.drawImage(CP.rays,-1300,-1300);g.restore();
  g.globalCompositeOperation='multiply';g.drawImage(A.paper,0,0);g.globalCompositeOperation='source-over';
  let p=IN(.1);put(g,'map',330+j(1,1),240-(1-p)*640,-.09+j(2,.003),1);p=IN(.28);if(p>0)put(g,'tape0',330,28-(1-p)*640,-.12);
  p=IN(.35);put(g,'sketch',790+j(3,1),176-(1-p)*560,.05+j(4,.003),.86);if(p>0)put(g,'tape1',800,22-(1-p)*560,.03);
  put(g,'sun',CX+j(5,1.2),CY+j(6,1.2),t*.12);
  const sy=(i)=>sin(t*1.5+i*2)*11,sx=i=>sin(t*.9+i*1.9)*34;
  put(g,'sea0',960+sx(0),868+sy(0)+(1-IN(0,.6))*420,.006);
  // tower assembles
  p=IN(.75,.45);if(p>0)put(g,'base',CX+j(7,.9),705+(1-p)*620,j(8,.002),.92);
  p=IN(1.2,.4);if(p>0)put(g,'shaft',CX+j(9,.9),352-(1-p)*900,j(10,.002)+(1-p)*.18,.72);
  p=IN(1.55,.4);if(p>0)put(g,'dome',CX+j(11,.9),98-(1-p)*420,j(12,.003)-(1-p)*.3,.72);
  p=IN(1.9,.5);if(p>0)put(g,'compass',205+j(13,1),500+(1-p)*0-(1-p)*0+(1-p)*-900,t*.55,.40);
  put(g,'sea1',980+sx(1),944+sy(1)+(1-IN(.12,.6))*420,-.005);
  // ship sails in
  const q=tw(t,S3+2.0,3.4,bez(.3,.3,.35,1));if(q>0)put(g,'ship',lerp(-420,770,q),672+sin(t*2.2)*13,sin(t*1.7)*.05,.70);
  put(g,'sea2',930+sx(2),1022+sy(2)+(1-IN(.24,.6))*420,.004);
  // words, right-to-left
  const ww=['w1','w2','w3','w4'].map(n=>CP[n].width-88),gp=20,tot=ww.reduce((a,b)=>a+b)+gp*3;let xr=960+tot/2;[['w1',-.035],['w2',.025],['w3',-.03],['w4',.03]].forEach(([n,r],i)=>{const x=xr-ww[i]/2;xr-=ww[i]+gp;const p=tw(t,S3+3.6+i*.3,.25);if(p>0&&!QUIET){g.globalAlpha=1;put(g,n,x+j(20+i,1),948+j(30+i,1),r+j(40+i,.004),lerp(1.5,1,p),lerp(3,1,p))}})}
const colDisc=t=>({x:CX,y:CY,r:270});
// ================= 4. PREMIUM MOTION =================
const S4=C4+.4,N=66,PY=430,Q=[];{const r=rng(21);
  const rows=11,per=6;const cand=[];let tries=0;while(cand.length<N&&tries++<9000){const x=90+r()*(W-180),y=80+r()*(H-160);if(Math.hypot(x-960,y-PY)<210)continue;if(Math.abs(x-960)<620&&y>800&&y<990)continue;if(cand.every(c=>Math.hypot(c[0]-x,c[1]-y)>118))cand.push([x,y])}
  cand.forEach(([x,y])=>Q.push({x,y,a:r()*2*PI,s:r()}));
  // orbit slots: 14 / 22 / 30, matched by angle so paths never cross
  const R_=[[14,165],[22,250],[30,335]];const o=Q.map((q,i)=>({i,d:Math.hypot(q.x-960,q.y-PY)})).sort((a,b)=>a.d-b.d);let n=0;
  R_.forEach(([c,rad],ri)=>{const g=o.slice(n,n+c).map(e=>({i:e.i,th:Math.atan2(Q[e.i].y-PY,Q[e.i].x-960)})).sort((a,b)=>a.th-b.th);n+=c;let best=0,bc=1e9;for(let s=0;s<60;s++){const of=s/60*2*PI/c;let cost=0;g.forEach((e,k)=>{let d=(-PI+of+k/c*2*PI)-e.th;cost+=d*d});if(cost<bc){bc=cost;best=of}}
    g.forEach((e,k)=>{const q=Q[e.i];q.R=rad;q.ri=ri;q.th0=e.th;q.d0=Math.hypot(q.x-960,q.y-PY);q.th=-PI+best+k/c*2*PI})});
  // tower slots: 11 rows x 6
  const s=Q.map((q,i)=>({i,x:960+cos(q.th)*q.R,y:PY+sin(q.th)*q.R})).sort((a,b)=>a.y-b.y);
  for(let i=0;i<rows;i++)s.slice(i*per,i*per+per).sort((a,b)=>a.x-b.x).forEach((e,k)=>{const q=Q[e.i];q.row=i;q.col=k})}
const T1=S4+2.3,T2=S4+3.0,T3=S4+5.9; // signal, gather, build
const discY=t=>lerp(PY,196,tw(t,T3,1.1,MOVE)),wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
const PZ=t=>1+.006*Math.max(0,t-S4);const premDisc=t=>{const d=premRaw(t),z=PZ(t);return{x:960+(d.x-960)*z,y:540+(d.y-540)*z,r:d.r*z}};
const premRaw=t=>({x:960,y:discY(t),r:lerp(lerp(74,92,tw(t,T1-.1,.5,MOVE)),62,tw(t,T3,1.1,MOVE))});
const hc=mk(480,270),hg=hc.getContext('2d'),hd=mk(480,270),h2=hd.getContext('2d');
function prem(g,t){
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#F3F5FA');bg.addColorStop(1,'#DDE3EF');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const D=premRaw(t);g.save();g.translate(960,540);g.scale(PZ(t),PZ(t));g.translate(-960,-540);
  // calm guide orbits
  [165,250,335].forEach((r,i)=>{const p=tw(t,T2+i*.1,1,MOVE)*(1-tw(t,T3-.1,.4,EXIT));if(p>0){g.strokeStyle=`rgba(40,70,180,${.16*p})`;g.lineWidth=2;circ(g,960,PY,r);g.stroke()}});
  // signal wave
  [0,.42].forEach((o,i)=>{const p=pr(t,T1+o,T1+o+1.5),r=lerp(80,1250,SOFT(p));if(p>0&&p<1){g.strokeStyle=SUN;g.globalAlpha=(1-p)**.7*(i?.55:1);g.lineWidth=lerp(16,4,p);circ(g,960,PY,r);g.stroke();g.globalAlpha=1}});
  const items=Q.map(q=>{
    const dr=1-tw(t,T1,.8,SOFT),x0=q.x+sin(t*.8+q.s*9)*9,y0=q.y+cos(t*.7+q.s*7)*9,face=Math.atan2(PY-q.y,960-q.x);
    const hit=T1+.09+q.d0/1250*.95,aw=tw(t,hit,.5,ENTER);let a=q.a+sin(t*.6+q.s*20)*.35*dr;a=a+wrap(face-q.a)*aw*1; 
    const go=tw(t,T2+q.ri*.12+q.s*.12,1.25,MOVE),spin=[.16,-.12,.09][q.ri]*(t-T2-1),th=lerp(q.th0,q.th,go)+spin*go*tw(t,T2+.9,1,SOFT),rd=lerp(q.d0,q.R,go);
    let x=go>0?960+cos(th)*rd:q.x,y=go>0?PY+sin(th)*rd:q.y;x+=(x0-q.x)*(1-go);y+=(y0-q.y)*(1-go);if(go>0)a=lerp(a,a+wrap(th+PI-a),go);
    // tower
    const b=tw(t,T3+(10-q.row)*.055,1.0,MOVE);const rw=lerp(118,330,(q.row/10)**1.15)+(q.row==0?70:0)+(q.row==10?120:0),cw=rw/6,tx=960-rw/2+cw*(q.col+.5),ty=300+q.row*52;
    x=lerp(x,tx,b);y=lerp(y,ty,b);const ta=Math.round(a/PI)*PI;a=lerp(a,ta,b);
    const app=tw(t,S4-.1+q.s*.35,.5);
    return{x,y,a,aw,b,w:lerp(58,cw+1.5,b)*app,h:lerp(26,42,b)*app,row:q.row,col:q.col,app}});
  const sh=(it,g)=>{g.save();g.translate(it.x+lerp(5,0,it.b),it.y+lerp(13,16,it.b));g.rotate(it.a);g.beginPath();g.roundRect(-it.w/2,-it.h/2,it.w,it.h,it.h*.5*(1-it.b)+2*it.b);g.fill();g.restore()};
  hg.setTransform(1,0,0,1,0,0);hg.clearRect(0,0,480,270);hg.setTransform(.25,0,0,.25,0,0);hg.fillStyle='#32467F';{const o=g;items.forEach(it=>sh(it,hg));circ(hg,D.x+3,D.y+18,D.r);hg.fill()}h2.clearRect(0,0,480,270);h2.filter='blur(2.3px)';h2.drawImage(hc,0,0);g.globalAlpha=.28;g.imageSmoothingQuality='high';g.drawImage(hd,0,0,W,H);g.globalAlpha=1;
  items.forEach(it=>{if(it.app<=0)return;g.save();g.translate(it.x,it.y);g.rotate(it.a);const flip=Math.abs(wrap(it.a))>PI/2;
    const w=it.w,h=it.h,first=(it.col==0),last=(it.col==5),R0=h/2,r=it.b*(R0-4),rL=lerp(R0,first?10:0,it.b),rR=lerp(R0,last?10:0,it.b);
    const base=mix('#A9B4CC',it.row%2&&it.b>0?mix2('#2447D6','#1B37B4',it.b):'#2447D6',it.aw);g.fillStyle=base;g.beginPath();g.roundRect(-w/2,-h/2,w,h,flip?[rR,rL,rL,rR]:[rL,rR,rR,rL]);g.fill();
    // direction tip: every piece has a "head"
    const ta=1-it.b;if(ta>0){g.globalAlpha=ta;g.fillStyle=mix('#D3DAE8','#FFFFFF',it.aw);circ(g,w/2-h/2,0,h*.27);g.fill();g.globalAlpha=1}g.restore()});
  const dg=g.createLinearGradient(0,D.y-D.r,0,D.y+D.r);dg.addColorStop(0,'#FFDB57');dg.addColorStop(1,'#FFC815');g.fillStyle=dg;circ(g,D.x,D.y,D.r);g.fill();
  text(g,'كل واحد في اتجاه',W/2,925,96,'Al,Al2','#1A2450',t,S4+.45,S4+2.35);
  text(g,'إشارة واحدة واضحة',W/2,925,96,'Al,Al2','#1A2450',t,T2+1.15,T3+.05);
  text(g,'والكل بقى منارة',W/2,1000,84,'Al,Al2','#1A2450',t,T3+1.2,C5-1.0);g.restore()}
const mix2=(a,b,p)=>{const h=v=>Math.round(v).toString(16).padStart(2,'0');a=hex(a);b=hex(b);return'#'+a.map((v,i)=>h(lerp(v,b[i],p))).join('')};
// ================= INTRO / END / TRANSITIONS =================
const introDisc=t=>({x:960,y:lerp(540,540,0),r:lerp(0,64,tw(t,.2,.7))});
function intro(g,t){g.fillStyle='#0C0E14';g.fillRect(0,0,W,H);const d=introDisc(t);g.fillStyle=SUN;circ(g,d.x,d.y,d.r);g.fill();
  text(g,'فكرة واحدة',W/2,352,120,'Al,Al2','#FFFFFF',t,.55,2.25);text(g,'بأربع لغات بصرية',W/2,790,84,'Al,Al2','#FFFFFF',t,.95,2.25)}
const off=mk(W,H),og=off.getContext('2d');
function end(g,t){g.fillStyle=SUN;g.fillRect(0,0,W,H);
  const E=[[doc,1596,12.9,'وثائقي',[960,560],1.7],[flat,1172,20.4,'2D',[1215,520],1.45],[collage,748,28.6,'كولاج',[1400,478],1.55],[prem,324,41.1,'بريميوم موشن',[960,500],1.5]];
  E.forEach(([f,x,tt,n,c,z],i)=>{const p=tw(t,C5-.05+i*.1,.8),r=188*p;if(p<=0)return;const lt=tt+(t-C5)*(i==0?.08:.35);
    og.save();og.setTransform(1,0,0,1,0,0);QUIET=true;f(og,lt);QUIET=false;og.restore();g.save();circ(g,x,392,r);g.clip();const s=188*2/H*z*lerp(1.25,1,p)/1.35;g.imageSmoothingQuality='high';g.drawImage(off,x-c[0]*s,392-c[1]*s,W*s,H*s);g.restore();
    text(g,n,x,660,46,'As,Al2',INK,t,C5+.35+i*.1,99)});
  text(g,'نفس الفكرة',W/2,842,124,'Al,Al2',INK,t,C5+.9,99);text(g,'أربع لغات بصرية',W/2,956,72,'As,Al2',INK,t,C5+1.15,99)}
const SC=[[intro,introDisc],[doc,docDisc],[flat,flatDisc],[collage,colDisc],[prem,premDisc]],CS=[C1,C2,C3,C4];
const CARD=[['وثائقي','Am',230],['2D','Ba2',300],['كولاج','Ra',290],['بريميوم موشن','Al',170]];
function frame(g,t){
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  let i=0;while(i<4&&t>=CS[i])i++;
  if(t>=C5){end(g,t);return}
  const d0=1150,G=.62;
  const near=[...CS,C5].find(c=>t>c-1.05&&t<c+1.05);
  let cover=0;if(near){const k=t<near?tw(t,near-1.0,G,MOVE):1-tw(t,near+.38,G+.04,MOVE);cover=k}
  if(cover<1)SC[i][0](g,t);
  if(cover>0){const d=i==3&&t<near?{x:CX,y:52,r:0}:SC[i][1](t);const r=lerp(d.r,d0,cover),x=lerp(d.x,960,cover),y=lerp(d.y,540,cover);
    const col=i==3;if(col){const k=Math.floor(t*12);[[9,'#FBF8EF',7],[0,SUN,5]].forEach(([o,f,am],q)=>{const rr=rng(k*7+q);let v=0;g.beginPath();const n=Math.max(90,Math.round(r/3.2));for(let a=0;a<n;a++){v=v*.62+(rr()-.5)*am*2*cl(r/90);g.lineTo(x+cos(a/n*2*PI)*(r+o+v),y+sin(a/n*2*PI)*(r+o+v))}g.closePath();g.fillStyle=f;g.fill()})}
    else{g.fillStyle=SUN;circ(g,x,y,r);g.fill()}
    if(near<C5){const c=CARD[CS.indexOf(near)];text(g,c[0],W/2,540+c[2]*.33,c[2],c[1],INK,t,near-.46,near+.46)}}}
// ---------- boot ----------
window.ready=(async()=>{await Promise.all(['map6.jpg','map8.jpg','map10.jpg','sat_wide.jpg','sat_close.jpg','paper.jpg','sea.jpg','sketch.jpg','dome.png','shaft.png','base.png','ship.png','compass.png',...[0,1,2,3,4,5].map(i=>`grain${i}.png`)].map(load));
  await Promise.all([['Am','ا'],['Am2','a'],['Ba','ا'],['Ba2','a'],['Ra','ا'],['Al','ا'],['Al2','a'],['As','ا']].map(([f,c])=>document.fonts.load(`40px ${f}`,c)));initCollage()})();
const acc=mk(W,H),ag=acc.getContext('2d');
const BL=[[7.8,9.9,8],[T2-.05,T2+1.6,14],[T3-.05,T3+1.6,14]];
window.seek=t=>{const b=BL.find(([a,c])=>t>=a&&t<=c),n=b?b[2]:1;if(n==1){frame(X,t);return}
  for(let i=0;i<n;i++){frame(ag,t+(i/n-.5)*.5/FPS);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1/(i+1);X.drawImage(acc,0,0)}X.globalAlpha=1};
