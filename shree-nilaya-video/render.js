const {chromium}=require('playwright');const {spawn}=require('child_process');
const [from,to,outf]=[+process.argv[2],+process.argv[3],process.argv[4]];const FPS=30;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/video.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p',outf],{stdio:['pipe','inherit','inherit']});
for(let f=from;f<to;f++){await p.evaluate(t=>seek(t),f/FPS);const buf=await p.screenshot({type:'jpeg',quality:94});
 if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%150==0)console.log(outf,f);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();})();
