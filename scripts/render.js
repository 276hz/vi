import {chromium} from "playwright";
import {spawn} from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const input=process.argv[2]||"examples/portfolio.json";
const output=path.resolve(process.argv[3]||path.join(root,"output","tran-khanh-huy-portfolio.mp4"));
const script=JSON.parse(await fs.readFile(path.resolve(input),"utf8"));
const {width,height,fps,duration}=script.meta;
const total=Math.round(fps*duration),frames=path.join(root,"tmp","frames");
let browser;
function encode(){
 return new Promise((resolve,reject)=>{
  const args=["-y","-hide_banner","-loglevel","error","-framerate",String(fps),"-i",path.join(frames,"frame-%05d.png"),"-frames:v",String(total),"-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",output];
  const p=spawn("ffmpeg",args,{stdio:"inherit"});
  p.on("error",e=>reject(new Error(`Could not start FFmpeg. Install FFmpeg and ensure it is on PATH. ${e.message}`)));
  p.on("close",c=>c===0?resolve():reject(new Error(`FFmpeg exited with code ${c}`)));
 });
}
try{
 console.log(`Rendering ${width}×${height} · ${fps}fps · ${duration}s (${total} frames)`);
 await fs.rm(frames,{recursive:true,force:true});await fs.mkdir(frames,{recursive:true});await fs.mkdir(path.dirname(output),{recursive:true});
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 page.on("pageerror",e=>console.error("Browser error:",e.message));
 await page.goto("file://"+path.join(root,"src","index.html"),{waitUntil:"load"});
 await page.waitForFunction(()=>window.__ready===true,{timeout:15000});
 await page.evaluate(s=>window.rebuild(s,false),script);
 const started=Date.now();
 for(let i=0;i<total;i++){
  await page.evaluate(t=>window.seekTo(t),i/fps);
  const png=await page.screenshot({type:"png"});
  await fs.writeFile(path.join(frames,`frame-${String(i).padStart(5,"0")}.png`),png);
  if(i%90===0||i===total-1)process.stdout.write(`\rCaptured ${i+1}/${total} frames`);
 }
 console.log(`\nCapture complete in ${((Date.now()-started)/1000).toFixed(1)}s`);
 await browser.close();browser=null;await encode();
 const stat=await fs.stat(output);console.log(`✓ MP4 ready: ${output} (${(stat.size/1024/1024).toFixed(2)} MB)`);
}catch(e){console.error("\nRender failed:",e.message);process.exitCode=1;}
finally{if(browser)await browser.close();await fs.rm(frames,{recursive:true,force:true});}