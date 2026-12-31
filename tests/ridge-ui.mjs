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

await view("ridge","active=false;Object.assign(P,{x:2,z:-363,y:0,yaw:0,pitch:.53})")
await view("tower","Object.assign(P,{x:0,z:-386,yaw:0,pitch:.22})")
await view("spire","Object.assign(P,{x:4,z:-389,yaw:-.12,pitch:.27});touch=false")
await ev("touch=true")
await view("valley","Object.assign(P,{x:-17,z:-419,yaw:2.8,pitch:-.43})")
await view("map","Object.assign(P,{x:0,z:-355,yaw:0});openMenu('atlas')")
await tap('close')
await ev("active=true;kit.money=3500;kit.laps=1;openMenu('raceShop')")
await tap('rkBrand6');await shot('locked');await tap('rkGo')
await check("menu==='raceShop'&&kit.money===3500")
await tap('close');await ev("Object.assign(P,{x:0,z:-409});update(.016)")
await check("kit.shrine")
await ev("openMenu('raceShop')");await tap('rkTier1');await shot('shoes')
await tap('rkBrand2');await tap('rkTier4');await shot('new')
await tap('rkGo');await check("menu==='pureRun'&&kit.money===2440")
await ev("window.tickReal=raceStep;raceStep=()=>{};let rr=heatRun,mm=rr.entries[0];rr.clock=40;rr.nextBluff=90;for(let [i,q] of rr.entries.entries()){q.d=391+i*3.7;q.v=7.5;q.aid=2;q.t0=37;q.energy=58;q.cheer=Infinity};rr.entries[1].lane=rr.entries[1].want=0;rr.level=6;tickReal(.03);paceRadio(rr,rr.entries[1]);raceScene();hud()")
await shot('draft')
await ev("rr.radio=null;rr.shout=null;rr.alert=null;for(let [i,q] of rr.entries.entries())q.d=466+i*3.7;mm.t0=27;tickReal(.01);raceScene();hud()")
await sleep(300);await shot("track")
await ev("for(let [i,q] of rr.entries.entries())q.d=391+i*3.7;mm.t0=37;paceRadio(rr,rr.entries[1]);raceScene();hud()")
await check('mm.shelter>0')
await tap('rkLeft');await ev("for(let i=0;i<10;i++)tickReal(.04)")
await check("mm.lane>1.25")
await tap('rkRight');await tap('rkBluff')
await check("rr.bluffCD>0&&mm.bluff>0")
await shot('fake')
await tap('rkPause');await shot('help');await tap('rkPause')
await size(390,844,true);await sleep(400);await shot('mobile')
await tap('rkLeft');await check("mm.want>1")
await ev("mm.d=488;mm.t0=rr.clock-9;mm.v=9;rr.alert=null;rr.shout=null;rr.radio=null;raceScene();hud()")
await sleep(300);await shot("up")
await ev("raceStep=tickReal;for(let i=0;i<6;i++)tickReal(.05);rr.level=4;for(let i=0;i<4000&&menu==='pureRun';i++)tickReal(.05);hud()")
await check("menu==='raceResults'&&rr.champ===mm&&kit.crowns&&rr.entries.every(q=>q.out||Number.isFinite(q.finish))")
await shot('result');await tap('rkSegment');await shot('summit');await tap('pure')
await tap("rkBrand6");await tap('rkTier0');await shot('winner')
await size(960,480,true);await sleep(500);await shot('gold')
await check("shoeSpec().climb===13&&!shoeSpec().locked&&gl.getError()===0")
await tap("rkGo");await tap('rkPause');await tap('rkQuit')
await check("menu==='raceShop'&&kit.money===2440+rr.reward")
console.log("Ridge UI, lane controls, drafting, bluff, shrine unlock, mountain award OK")
if(errors.length)throw Error(errors.slice(0,3).join('\n'))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}





