import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Run with Node 22+ and Edge. Set BROWSER_PATH to use an alternate Chromium installation.
const profile=fs.mkdtempSync(join(tmpdir(),'pig-yard-story-'))
const browser=spawn(process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'
],{windowsHide:true,stdio:'ignore'})
try{
const portFile=join(profile,'DevToolsActivePort')
for(let j=0;j<100&&!fs.existsSync(portFile);j++)await new Promise(r=>setTimeout(r,100))
const port=parseInt(fs.readFileSync(portFile,'utf8'),10)
const list=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
const ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl)
let callbacks={},i=0,errors=[]
ws.onmessage=({data})=>{let v=JSON.parse(data);if(v.id)callbacks[v.id](v.result??v.error);else if(v.method==='Runtime.exceptionThrown')errors.push(v.params.exceptionDetails.exception?.description||v.params.exceptionDetails.text)}
await new Promise(r=>ws.onopen=r)
const run=(method,params={})=>new Promise(r=>{callbacks[++i]=r;ws.send(JSON.stringify({method,params,id:i}))})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function ev(expression){
 let a=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description||a.exceptionDetails.text)
 return a.result?.value
}
const size=async(width,height,mobile=false)=>{await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await run('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:5})}
const output=fs.mkdtempSync(join(tmpdir(),'pig-yard-story-images-'))
console.log('Screenshots',output)
async function shot(name){let {data}=await run('Page.captureScreenshot',{format:'png'});fs.writeFileSync(join(output,name+'.png'),Buffer.from(data,'base64'))}
await run('Runtime.enable')
await size(960,480,true)
for(const version of (process.argv.includes('--compare')?['./perf-baseline.html','../index.html','../index.html','./perf-baseline.html']:['../index.html'])){
console.log(version)
await run('Page.navigate',{url:new URL(version,import.meta.url).href+'?test='+Date.now()})
await sleep(1800)
console.log(errors,await ev("JSON.stringify([gl.getError(),mirror.ok,reflectCount])"))

await ev(`openMenu('pause');touch=true;
 window.stats={};const arrays=gl.drawArrays.bind(gl),elements=inst.drawElementsInstancedANGLE.bind(inst);
 gl.drawArrays=(mode,first,n)=>{stats.tris+=n/3;stats.calls++;arrays(mode,first,n)};
 inst.drawElementsInstancedANGLE=(mode,n,type,start,total)=>{stats.tris+=n/3*total;stats.calls++;elements(mode,n,type,start,total)}`)
for(const name of ['farm','bridge','crowd']){
 console.log(name,await ev(`(async()=>{
  menu='';active=false;P.x='${name}'==='bridge'?48:0;P.z=P.x?16:9;P.pitch=-.15;P.yaw=0
  if('${name}'==='crowd')for(let i=0;i<24;i++)spawn((i%6-2.5)*2,4-Math.floor(i/6)*3,i%2===0)
  const pixel=new Uint8Array(4),times=[];
  const drawFrame=()=>{stats.tris=stats.calls=0;render3d();hud();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)}
  for(let j=0;j<5;j++)drawFrame()
  for(let i=0;i<21;i++){
    P.yaw+=.015;time+=.033;let t=performance.now();drawFrame();times.push(Math.round(performance.now()-t))
  }
  menu='pause';
  return {median:times.sort((a,b)=>a-b)[10],gl:gl.getError(),...stats}
 })()`))
 await ev("menu='';render3d();hud()");await sleep(210);await shot(name);await ev("openMenu('pause')")
}
if(errors.length)throw Error(errors.join('\n'))
}
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}

