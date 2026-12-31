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

const check=async expr=>{if(!await ev(expr))throw Error(expr)}
async function tap(id){
 const b=await ev("buttons.find(b=>b.id==="+JSON.stringify(id)+")")
 if(!b)throw Error('missing '+id)
 await run('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.w/2,y:b.y+b.h/2,id:1}]})
 await run('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await sleep(110)
}
await ev("Object.assign(P,{x:0,z:9,pitch:-.12});hud()")

await ev("openMenu('atlas')");await shot('atlas');await tap('fbMap')
await view("field","active=false;Object.assign(P,{x:0,z:79,yaw:Math.PI,pitch:-.05})")
await tap("fbEnter");await shot("intro")
await tap('fb1');await shot('pen')
await ev("matchDay.mem=[1,1];matchDay.wind=0;footAction('fbShoot');for(let i=0;i<18;i++)footTick(.016)")
await check("matchDay.team[5].dive>0")
await tap('fbFake');await check("matchDay.charge<0")
await tap('fbChip');await ev("for(let i=0;i<100;i++)footTick(.016)")
await check("matchDay.attempts===1")
console.log("chip",await ev("[matchDay.score,matchDay.ball,matchDay.notice]"))
await tap("fbPause");await tap("fbQuit")
await tap("fbEnter");await tap("fb2");await tap("fbDance");await shot('moving')
await ev("footAction('fbPass');for(let i=0;i<80;i++)footTick(.016)")
await check("matchDay.lure>0&&matchDay.mode===2")
await ev("matchDay.clock=2;for(let i=0;i<400&&!menu;i++)footTick(.016);hud()")
await check("menu==='fullTime'");await tap("fbQuit")
await tap("fbEnter");await tap('fb0');await shot("start")
await ev("for(let i=0;i<7000&&!menu;i++)footTick(.016);hud()")
console.log("3v3",await ev("[menu,matchDay.score]"))
await check("menu==='fullTime'")
await tap("fbQuit")
await view("pass","active=false;Object.assign(P,{x:122,z:-98,yaw:Math.PI/2,pitch:.25})")
await ev("for(let i=0;i<300;i++)step(P,.17,0,.33)")
console.log("top",await ev("[P.x,height(P.x,P.z)]"))
await check("P.x>=170&&height(P.x,P.z)>19")
await view("up","P.pitch=.025")
await view('town',"Object.assign(P,{x:174,z:-121,yaw:Math.PI,y:12,pitch:.68})")
await view("classicpig","Object.assign(P,{x:0,z:9,y:0,yaw:0,pitch:-.12})")

await ev("Object.assign(P,{x:-11,z:6,y:2.36,vy:-1});active=true;for(let j=0;j<7;j++)update(.016);active=false")
console.log("hay standing",await ev("P.y"));await check("P.y>2.14")
await view("daylight","Object.assign(P,{x:0,z:9,y:0,yaw:0,pitch:-.16});openMenu('display')")
await tap("lightMore");await check("exposure===130");await tap('shake');await check("!shakeHits")
await tap("lightLess");await tap("shake");await tap('settings');await tap("close")
await view("night","active=false;siege=true;noticeTime=0;P.yaw=0;P.pitch=-.12")
await size(1280,720,false);await view("wide","touch=false;siege=false;resize()")

if(errors.length)throw Error(errors.slice(0,3).join('\n'))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}





