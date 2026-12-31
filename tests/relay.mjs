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

await ev("openMenu('raceShop');kit.laps=2;launchRun();heatRun.clock=0;heatRun.level=8;Object.assign(heatRun.entries[0],{energy:0});raceStep(.05)")
await check('heatRun.entries[0].hp<100&&heatRun.entries[0].burn')
await ev("let r=heatRun,m=r.entries[0];m.d=161.98;m.hp=44;m.energy=4;r.level=3;raceStep(.05);")
await check("m.aid===1&&m.hp>=65&&m.energy>=34")
await ev("r.level=4;for(let [i,q] of r.entries.entries()){q.d=172+i*2.3;q.v=7;q.aid=1};friendBoost(r,r.entries[2]);raceScene();hud()")
await shot("friend")
await ev("r.paused=true;let downhill=northTrail.find(p=>p.d>200&&p.d<330&&routePoint(p.d+3).y-routePoint(p.d-3).y< -1.8); m.d=downhill.d;m.hp=100;m.energy=100;m.v=14;r.level=8;r.paused=false;raceStep(.05);r.paused=true")
await check('m.over>0&&m.hp<100&&m.energy>90&&m.v>12')
await ev("r.paused=true;let xs=r.entries.map(q=>q.name);for(let q of r.entries){q.d=lapMeters-.02;q.v=7};r.paused=false;raceStep(.05);r.paused=true")
await check("r.entries.every((q,i)=>q.name!==xs[i]&&q.leg===2&&q.hp===100)")
await ev("r.paused=false;friendBoost(r,r.entries[1],true);raceScene();hud()")
await shot("bond")
await ev("r.level=4;let h=r.entries[3];h.hp=.01;h.energy=0;h.rush=3;raceStep(.04);for(let i=0;i<6000&&menu==='pureRun';i++)raceStep(.04);hud()")
await check("h.out&&!m.out&&menu==='raceResults'&&r.reward>0");await shot('end')
await ev("launchRun();heatRun.clock=0;heatRun.level=8;for(let j=0;j<6000&&menu==='pureRun';j++)raceStep(.04);hud()")
await check("heatRun.failed&&!heatRun.reward");await shot('burn')
await ev("kit.laps=1;launchRun();heatRun.clock=0;heatRun.level=4;for(let q of heatRun.entries){q.d=142;q.v=5};raceScene();hud()")
await shot('supplies')
console.log("relay, aid, midrace dropout, surge and HP checks passed")
if(errors.length)throw Error(errors.slice(0,3).join('\n'))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}





