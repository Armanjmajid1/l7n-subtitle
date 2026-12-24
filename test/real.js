// The installed program on a real computer: opens, works on a made-up video, makes the picture with a subtitle, runs the voice engine, closes.
const {_electron}=require('playwright-core'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync:X,execFile}=require('child_process');
const [exe,res]=process.argv.slice(2),win=process.platform==='win32',w=ms=>new Promise(r=>setTimeout(r,ms));setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},6*60e3);
const bad=[];const ok=(n,v,x='')=>{console.log(v?'ok  ':'BAD ',n,x);if(!v)bad.push(n)};
(async()=>{const D=fs.mkdtempSync(path.join(os.tmpdir(),'l7n ')),ff=path.join(res,'studio','bin',win?'ffmpeg.exe':'ffmpeg');fs.mkdirSync('shots',{recursive:true});
 X(ff,['-v','error','-f','lavfi','-i','testsrc2=s=1280x720:d=8:r=25','-f','lavfi','-i','sine=300:d=8','-pix_fmt','yuv420p','-c:v','libx264','-c:a','aac',path.join(D,'Dizi 1.mp4')]);
 fs.writeFileSync(path.join(D,'Dizi 1.srt'),'1\n00:00:01,000 --> 00:00:03,000\nسلاڤ هەڤال\n\n2\n00:00:04,000 --> 00:00:06,000\nئەز دێ چمە مال\n');
 const t0=Date.now(),A=await _electron.launch({executablePath:exe,args:['--user-data-dir='+path.join(D,'ud')],timeout:90000}),p=await A.firstWindow();p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.waitForURL(/localhost/,{timeout:90000});ok('opens',true,Math.round((Date.now()-t0)/1000)+' s');await w(4000);await p.screenshot({path:'shots/1.png'});
 await p.evaluate(()=>{if(typeof firstEnd==='function')firstEnd('web')});
 await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.evaluate(x=>openVideo(x),path.join(D,'Dizi 1.mp4'));await w(2500);await p.evaluate(x=>openSrt(x),path.join(D,'Dizi 1.srt'));await w(1500);
 ok('video and subtitle',await p.evaluate(()=>!!st.video&&subs.length===2));for(let i=0;i<300&&!await p.evaluate(()=>st.ready);i++)await w(300);
 ok('subtitle drawing',await p.evaluate(()=>st.hasSub));console.log('     graphics card',await p.evaluate(()=>st.gpu));await p.screenshot({path:'shots/2.png'});
 await p.evaluate(()=>{to('make');$('test').click()});await w(1500);for(let i=0;i<400;i++){await w(300);if(await p.evaluate(()=>!!st.job&&st.job.state!=='run'))break}
 const j=await p.evaluate(()=>st.job);ok('video made',j&&j.state==='done',j?(j.msg||j.name||''):'no job');await p.screenshot({path:'shots/3.png'});
 console.log('     memory MB',Math.round(os.freemem()/1048576),'of',Math.round(os.totalmem()/1048576));
 const pid=A.process().pid,end=new Promise(r=>A.process().on('exit',()=>r(true)));A.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close()).catch(()=>{});await w(1500);await p.evaluate(()=>{const b=document.querySelector('dialog[open] button[value="1"]');if(b)b.click()}).catch(()=>{});
 ok('closes',await Promise.race([end,w(20000).then(()=>false)]));
 const E=path.join(D,'eng');fs.mkdirSync(E);if(win)X(path.join(process.env.SystemRoot,'System32','tar.exe'),['-xf',path.join(res,'studio','engine.zip'),'-C',E]);else X('unzip',['-q',path.join(res,'studio','engine.zip'),'-d',E]);
 const py=path.join(E,'rt',...(win?['python.exe']:['bin','python3.12']));let o='';try{o=X(py,['-I','-B','-X','utf8','-c','import numpy,ctranslate2,onnxruntime,tokenizers,anthropic,ssl;from faster_whisper import WhisperModel;print(ctranslate2.__version__,ctranslate2.get_supported_compute_types("cpu"))'],{encoding:'utf8',timeout:120000})}catch(e){o=String(e.stderr||e.message).slice(-600)}ok('voice engine',/int8/.test(o),o.trim());
 console.log(bad.length?'FAILED: '+bad.join(', '):'ALL OK');process.exit(bad.length?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,900));process.exit(1)});
