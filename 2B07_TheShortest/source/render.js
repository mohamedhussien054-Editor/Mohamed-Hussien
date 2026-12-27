// node render.js stills 1,2.5,4 outdir | node render.js video out.mp4 | node render.js bg out.png   (env S=1 or 2)
const{chromium}=require('playwright');const{spawn}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const T={'.js':'text/javascript','.html':'text/html','.png':'image/png'},FPS=30,N=240,SC=process.env.S||2;
const s=http.createServer((q,r)=>{const f=path.join(__dirname,'film',path.basename(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch();const open=async()=>{const p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${s.address().port}/index.html?s=${SC}`);await p.evaluate(()=>window.ready);return p};
const shot=(p,t,nog)=>p.evaluate(([t,nog])=>{seek(t,nog);return document.getElementById('c').toDataURL('image/jpeg',.97).slice(23)},[t,nog]).then(x=>Buffer.from(x,'base64'));
const[,,m,a,o]=process.argv;
if(m=='bg'){const p=await open();fs.writeFileSync(a,Buffer.from(await p.evaluate(()=>BG.toDataURL('image/png').slice(22)),'base64'))}
else{const P=await Promise.all([0,1,2,3].map(open));
if(m=='stills'){const ts=a.split(',');fs.mkdirSync(o,{recursive:true});await Promise.all(P.map(async(p,k)=>{for(let i=k;i<ts.length;i+=4)fs.writeFileSync(`${o}/${(+ts[i]).toFixed(3)}.jpg`,await shot(p,+ts[i]))}))}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','14','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',a],{stdio:['pipe','inherit','inherit']});
const buf={};let nx=0,wr=0;await Promise.all(P.map(async p=>{while(nx<N){const i=nx++;buf[i]=await shot(p,i/FPS,!!process.env.NOGRAIN);while(buf[wr]){ff.stdin.write(buf[wr]);delete buf[wr];if(++wr%40==0)console.log(wr,process.uptime()|0)}}}));ff.stdin.end();await new Promise(r=>ff.on('close',r))}}
await b.close();s.close()})()
