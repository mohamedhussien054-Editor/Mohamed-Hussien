// node r.js stills t1,t2,.. | node r.js video out.mp4
const{chromium}=require('/opt/node22/lib/node_modules/playwright');const{spawn}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const T={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg'};
const s=http.createServer((q,r)=>{const f=path.join(__dirname,'film',decodeURI(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const u=`http://127.0.0.1:${s.address().port}/index.html`,b=await chromium.launch();const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(u);await p.evaluate(()=>window.ready);return p};
const shot=(p,t,q)=>p.evaluate(([t,q])=>{seek(t);return document.getElementById('c').toDataURL('image/jpeg',q).slice(23)},[t,q]).then(x=>Buffer.from(x,'base64'));
const[,,m,a]=process.argv;const P=await Promise.all([0,1,2,3].map(open));
if(m=='stills'){const ts=a.split(',');fs.rmSync('st',{recursive:true,force:true});fs.mkdirSync('st');await Promise.all(P.map(async(p,k)=>{for(let i=k;i<ts.length;i+=4)fs.writeFileSync(`st/${(+ts[i]).toFixed(2).padStart(5,'0')}.jpg`,await shot(p,+ts[i],.9))}))}
else{const n=Math.round(48.75*30),ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','19','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','2',a],{stdio:['pipe','inherit','inherit']});
const buf={};let nx=0,wr=0;const work=async p=>{while(nx<n){const i=nx++;while(i-wr>40)await new Promise(r=>setTimeout(r,20));buf[i]=await shot(p,i/30,.95);while(buf[wr]){ff.stdin.write(buf[wr]);delete buf[wr];wr++;if(wr%200==0)console.log(wr,process.uptime()|0)}}};await Promise.all(P.map(work));ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();s.close()})()
