// Sculpted clay head: mesh + key-light shadow map + carved hair, brows and irises. Uses GL settings from film.js.
const HV=`#version 300 es
precision highp float;layout(location=0)in vec3 p0;layout(location=1)in vec3 n;layout(location=2)in vec2 a;
uniform mat3 R;uniform vec2 org,res;uniform float u,SCL;uniform vec4 lb;uniform mat3 LB;uniform int pass;uniform vec3 spin;out vec3 r,w,nn,rn;out vec2 k;
vec2 spun(vec2 q,float a){float c=cos(a),d=sin(a);q-=spin.xy;return spin.xy+vec2(c*q.x-d*q.y,d*q.x+c*q.y);}
void main(){vec3 p=p0*SCL;r=p0;rn=n;k=a;vec3 pv=vec3(0,-1.15,.05);float b=smoothstep(-1.5,-.85,p0.y+max(0.,p0.z-.3)*.55);
 w=mix(p,pv+R*(p-pv),b);nn=normalize(mix(n,R*n,b));
 if(a.y>5.){w=p;nn=n;}
 if(pass==0){vec3 l=LB*(w-lb.xyz);gl_Position=vec4(l.xy/lb.w,-l.z/3.,1);}
 else{vec2 s=spun(org+vec2(w.x,-w.y)*u,spin.z);gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,-w.z/4.,1);}}`;
const HF=`#version 300 es
precision highp float;precision highp int;in vec3 r,w,nn,rn;in vec2 k;uniform int pass;uniform sampler2D sm;uniform mat3 LB,R;uniform float u;uniform vec4 lb;uniform vec3 cw,ca;uniform vec2 org,res;out vec4 o;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int j=0;j<8;j++){vec3 q=vec3(j&1,(j>>1)&1,(j>>2)&1);vec3 m=mix(1.-f,f,q);a+=m.x*m.y*m.z*h3(i+q);}return a;}
float hairline(vec3 p){float y=mix(-.42,.02,smoothstep(-.05,.30,p.z));y=mix(y,.655-.05*cos(p.x*7.),smoothstep(.36,.78,p.z));return y;}
float hmask(vec3 p){float e=smoothstep(.56,.64,abs(p.x))*smoothstep(.20,.04,p.y);                    // keep ears clean
 return smoothstep(-.06,.11,p.y-hairline(p)+.09*(vn(p*vec3(26,9,26))-.5))*(1.-e);}
float strands(vec3 p){float a=atan(p.x,p.z-.12);float d=length(vec2(p.y-1.05,length(p.xz-vec2(0,.12))));
 float c=a*2.2+.30*vn(p*4.)+.05*sin(d*9.+a*5.);
 float s1=vn(vec3(sin(c)*13.,cos(c)*13.,d*4.2)),s2=vn(vec3(sin(c)*31.,cos(c)*31.,d*7.));
 return pow(1.-abs(2.*s1-1.),1.5)*.65+.35*(1.-abs(2.*s2-1.));}
float brow(vec3 p){return 0.;}
float height(vec3 p){float m=hmask(p)*smoothstep(.05,.55,normalize(rn).z);float h=m*(.008+.0085*strands(p));
 float b=brow(p);float x=abs(p.x);h+=b*(.012+.011*(1.-abs(2.*vn(vec3((x*1.-p.y*mix(1.3,.45,clamp((x-.1)/.3,0.,1.)))*62.,(p.y+x*.5)*9.,1.))-1.)));
 return h+.0005*vn(p*60.);}
void main(){if(pass==0){o=vec4(1);return;}
 bool hand=k.y>5.;float th=k.y-10.;                                                    // hands: the thumb sits behind the sheet
 if(hand&&th>.5&&(pass==4||pass==5&&abs(r.x)<1.462&&r.y<-1.70))discard;
 if(hand&&dot(vec3(abs(r.x),r.yz)-cw,ca)>.13)discard;                             // the arm disappears into the cuff
 if(pass==2){if(r.y<-.60-.34*(r.z-.1)-.06||abs(r.x)>mix(.572,.690,clamp((r.y+.60)/.66,0.,1.)))discard;o=vec4(1);return;}
 if(!hand&&r.y<-1.12&&abs(r.x)>.60)discard;
 vec3 n=normalize(rn);float cav=1.;
 if(hand){float e=.004;vec3 q=r*vec3(60);float h0=vn(q);vec3 g=vec3(vn(q+vec3(.24,0,0)),vn(q+vec3(0,.24,0)),vn(q+vec3(0,0,.24)))-h0;g*=.0005/e;n=normalize(n-(g-n*dot(g,n)));}
 else if(k.y<.5){float e=.0045;float h0=height(r);vec3 g=vec3(height(r+vec3(e,0,0)),height(r+vec3(0,e,0)),height(r+vec3(0,0,e)))-h0;g/=e;g-=n*dot(g,n);n=normalize(n-g*1.0);
  float m=hmask(r);cav=mix(1.,.56+.24*mix(.5,strands(r),smoothstep(.1,.6,normalize(rn).z)),m*.95)*mix(1.,.74,brow(r));}
 else{vec2 q=vec2(abs(r.x)-EYEX,r.y-(EYEY));float d=length(q);float ir=smoothstep(.066,.058,d);                  // carved iris + pupil
  cav=1.-.30*ir*smoothstep(.030,.056,d)-.62*smoothstep(.030,.022,d)-.35*smoothstep(.008,.0,abs(d-.063));
  cav=max(cav,1.25*smoothstep(.013,.009,length(q-vec2(-.014*sign(1.),.016))));}
 vec3 N=hand?n:normalize(R*n);vec3 G=normalize(nn);
 vec3 L=LB[0]*0.;L=vec3(LB[0].z,LB[1].z,LB[2].z);
 vec3 l=LB*(w-lb.xyz);vec2 uv=l.xy/lb.w*.5+.5;float z=(-l.z/3.)*.5+.5;float sh=0.;float bi=.0035+.006*(1.-max(dot(G,L),0.));
 float an=h3(vec3(gl_FragCoord.xy,1.))*6.283;for(int i=0;i<24;i++){float f=(float(i)+.5)/24.;float t=an+float(i)*2.39996;vec2 q=sqrt(f)*vec2(cos(t),sin(t))*.0125;sh+=step(z-bi,texture(sm,uv+q).r);}sh/=24.;
 float df=max(dot(N,L),0.)*sh;float wrap=max(dot(N,L)*.5+.5,0.);
 float ao=pow(k.x,1.25);vec3 V=vec3(0,0,1);
 float fill=.5+.5*dot(N,normalize(vec3(.35,.55,.75)));float rim=pow(max(dot(N,normalize(vec3(.95,.18,-.05))),0.),2.2);
 float sp=pow(max(dot(N,normalize(L+V)),0.),22.)*sh*.08+pow(max(dot(N,normalize(L+V)),0.),90.)*sh*.05;
 float v=(.53*df+.05*wrap+.27*fill*mix(.35,1.,ao)+.26*rim*ao)*cav*mix(.72,1.,ao)+sp*cav+.055;
 v=pow(clamp(v*1.13,0.,1.),.86);v+=(h3(vec3(floor(gl_FragCoord.xy),7.))-.5)*.035;
 o=vec4(vec3(v)*vec3(1.,.985,.96),1.);}`;
async function initHead(w,h,file='head.bin',lb=[0,-.2,.3,1.75],cut=[[0,0,0],[0,0,0]]){const d=await(await fetch(file)).arrayBuffer(),[nv,nt]=new Uint32Array(d,0,2),c=document.createElement('canvas');c.width=w;c.height=h;
 const G=c.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true}),P=G.createProgram();
 const fs=HF.replace('BROWY',BROW_Y.toFixed(3)).replace('EYEX',EYE_X.toFixed(4)).replace('EYEY',EYE_Y.toFixed(4));
 for(const[t,s]of[[G.VERTEX_SHADER,HV],[G.FRAGMENT_SHADER,fs]]){const S=G.createShader(t);G.shaderSource(S,s);G.compileShader(S);if(!G.getShaderParameter(S,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(S));G.attachShader(P,S)}
 G.linkProgram(P);if(!G.getProgramParameter(P,G.LINK_STATUS))throw Error(G.getProgramInfoLog(P));G.useProgram(P);G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array(d,8,nv*8),G.STATIC_DRAW);
 for(const[i,n,o]of[[0,3,0],[1,3,12],[2,2,24]]){G.enableVertexAttribArray(i);G.vertexAttribPointer(i,n,G.FLOAT,false,32,o)}
 G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint32Array(d,8+nv*32,nt*3),G.STATIC_DRAW);
 const S=2048,tx=G.createTexture(),fb=G.createFramebuffer();G.bindTexture(G.TEXTURE_2D,tx);G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT32F,S,S,0,G.DEPTH_COMPONENT,G.FLOAT,null);
 for(const p of[G.TEXTURE_MIN_FILTER,G.TEXTURE_MAG_FILTER])G.texParameteri(G.TEXTURE_2D,p,G.NEAREST);for(const p of[G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T])G.texParameteri(G.TEXTURE_2D,p,G.CLAMP_TO_EDGE);
 G.bindFramebuffer(G.FRAMEBUFFER,fb);G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,tx,0);G.drawBuffers([G.NONE]);
 const u=n=>G.getUniformLocation(P,n);G.enable(G.DEPTH_TEST);
 const nz=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],L=nz(LIGHT),X=nz(cr([0,1,0],L)),Y=cr(L,X);
 G.uniform4f(u('lb'),...lb);G.uniform3f(u('cw'),...cut[0]);G.uniform3f(u('ca'),...cut[1]);
 G.uniformMatrix3fv(u('LB'),false,[X[0],Y[0],L[0],X[1],Y[1],L[1],X[2],Y[2],L[2]]);
 return(mask,ox,oy,scale,rot,spin=[0,0,0])=>{G.uniform3f(u('spin'),...spin);const[a,b,g]=rot,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(-g),sg=Math.sin(-g);
  const m=(A,B)=>A.map((_,i)=>A.slice(i-i%3,i-i%3+3).reduce((s,v,k)=>s+v*B[k*3+i%3],0));
  const M=m([cg,-sg,0,sg,cg,0,0,0,1],m([1,0,0,0,ca,-sa,0,sa,ca],[cb,0,sb,0,1,0,-sb,0,cb]));
  G.uniformMatrix3fv(u('R'),false,[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]]);G.uniform2f(u('org'),ox,oy);G.uniform2f(u('res'),w,h);G.uniform1f(u('u'),scale);G.uniform1f(u('SCL'),HEAD_S);
  G.bindTexture(G.TEXTURE_2D,null);G.uniform1i(u('pass'),0);G.bindFramebuffer(G.FRAMEBUFFER,fb);G.viewport(0,0,S,S);G.clear(G.DEPTH_BUFFER_BIT);if(mask!==true)G.drawElements(G.TRIANGLES,nt*3,G.UNSIGNED_INT,0);
  G.bindFramebuffer(G.FRAMEBUFFER,null);G.bindTexture(G.TEXTURE_2D,tx);G.viewport(0,0,w,h);G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);G.uniform1i(u('pass'),mask===true?2:mask||1);G.drawElements(G.TRIANGLES,nt*3,G.UNSIGNED_INT,0);
  const[o,x]=cv(w,h);x.drawImage(c,0,0);return o}}
