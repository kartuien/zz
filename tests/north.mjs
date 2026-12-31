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

await view("gate","Object.assign(P,{x:0,z:-57,pitch:.02,yaw:0})")
await ev("for(let i=0;i<300;i++)step(P,0,-.2,.33)")
await check("P.z< -100");await view("free","P.pitch=.28")
await ev("Object.assign(P,{x:0,z:9,pitch:-.12});openMenu('adventure')");await tap('pure');await shot('lab')
await tap('rkBrand5');await tap('rkPick1');await shot('parts');await tap('rkBrand4');await shot('heels');await tap('rkBrand5')
await tap('rkGo');await check("menu==='pureRun'&&kit.money===180&&heatRun.total===lapMeters&&heatRun.entries.every(q=>q.d===0)");await shot("start");await tap("rkUp");await check("heatRun.level===5")
await ev("heatRun.clock=0;for(let i=0;i<100;i++)raceStep(.04);raceScene();hud()");await sleep(400);await shot("race")
await ev("for(let i=0;i<425;i++)raceStep(.04)");await sleep(450);await shot("peak")
console.log(await ev("[lapMeters,heatRun.entries[0],gl.getError()]"))
await ev("for(let i=0;i<10000&&menu==='pureRun';i++){let q=heatRun.entries[0];heatRun.level=heatRun.total-q.d<65?8:q.slope>.12?4:q.slope<-.12?6:q.energy>50?5:4;raceStep(.04)};hud()");await sleep(300);await shot("results")
await check("menu==='raceResults'&&kit.budget>450&&P.z===9&&kit.trace.samples.length>100")
await tap('pure');await size(390,844,true);await sleep(450);await shot("portrait")
await tap('rkLaps');await tap('rkGo');await check("heatRun.total===2*lapMeters&&!heatRun.playback")
await tap('rkPause');await tap('rkQuit');await check("menu==='raceShop'&&P.z===9")
await tap('rkLaps');await tap('rkGhost');await tap('rkGo');await check("!heatRun.playback")
await tap('rkPause');await tap('rkQuit');await tap('rkGhost');await tap('rkGo')
await ev("heatRun.clock=0;heatRun.level=2;for(let i=0;i<200;i++)raceStep(.04);raceScene();hud()")
await check("heatRun.ghostD>heatRun.entries[0].d&&heatRun.playback.length>100")
await shot('shadow');await tap('rkGaps');await check("heatRun.compact");await tap('rkGaps')
const finishSlow="heatRun.level=1;for(let i=0;i<10000&&menu==='pureRun';i++)raceStep(.04);hud()"
await ev(finishSlow)
await tap('rkGo');await ev(finishSlow)
await check("kit.foe>=0&&kit.losses[kit.foe]>=2")
await tap('rkGo');await shot('callout');await tap('rkPause');await tap('rkQuit');await check('kit.foe>=0')
await size(960,480,true);await sleep(300);await tap('rkGo');await shot('rival')
await ev("heatRun.clock=0;heatRun.s={speed:14,grip:11,climb:12,eco:24};heatRun.level=5;for(let i=0;i<10000&&menu==='pureRun';i++)raceStep(.04);hud()")
await check("heatRun.unlocked===heatRun.foe&&kit.colors.includes(heatRun.foe)&&kit.dye===heatRun.foe")
await shot('unlocked');await tap('pure');await tap('rkBook');await shot('suits')
await tap('rkDye-1');await check("kit.dye===-1");await tap('rkDye'+await ev('heatRun.foe'));await tap('rkBook')
await check("kit.dye===heatRun.foe&&JSON.parse(localStorage.getItem('northRace1')).dye===heatRun.foe")
await shot('equipped')
await check("gl.getError()===0")
if(errors.length)throw Error(errors.slice(0,2).join('\n'))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}






