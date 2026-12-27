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
await run('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'?test='+Date.now()})
await sleep(1800)
console.log(errors,await ev("JSON.stringify([gl.getError(),mirror.ok,reflectCount])"))
await ev("touch=true;active=false;P.y=0;P.yaw=0;P.pitch=-.19;P.x=48;P.z=16;noticeTime=0;hud()")
const view=async(name,src)=>{
 await ev(src+";render3d();hud()");
 await sleep(450);await shot(name)
 if(await ev('gl.getError()!==0'))throw Error('WebGL error '+name)
}
await view('lake','remaining=110')
await view('bridge','P.x=38;P.z=13;P.yaw=.65;P.pitch=-.14')
await view('sunset','remaining=6')
await view('evening','siege=true')
await view('pond','siege=false;remaining=104;P.x=15;P.z=10;P.yaw=0;P.pitch=-.37')
await view('tiger','Object.assign(P,{x:58,z:-32,yaw:0,pitch:.13})')
await ev("Object.assign(P,tigerShop);openMenu('board');click('square0');boardTick(.5);hud()")
await shot('board')
if(!await ev("tigerBoard.grid.includes(2)"))throw Error('AI did not answer')
await ev("click('boardReset');click('errands');hud()")
await shot('jobs')
await ev("click('parcelJob');active=false;openMenu('atlas');hud()")
await shot('delivery')
await run('Page.reload',{ignoreCache:true});await sleep(1800)
console.log(await ev(fs.readFileSync(fileURLToPath(new URL('guitar.js',import.meta.url)),'utf8')))
await view('concert','active=false;noticeTime=0;encore.t=.55;P.pitch=-.11')
await view('heat','crowdHeat=4;encore=null;guitarSmashTime=0;guitarSmashCD=0;labels=[];effects=[];bladeShake=0')
if(errors.length)throw Error(errors.join('\\n'))
console.log('Water, merchant and board OK')
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}

