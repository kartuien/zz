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

await ev("cash=20000;meat=1000;openMenu('arms')")
await shot('arms')
await tap('archery');await tap('buyBow');await tap('quiver')
await check('arrows===5&&cash===19550&&weapon===7&&bowStats().range===52')
await tap('strongString');await check('!strongString&&cash===19550')
await tap('longBow');await tap('strongString');await tap('scope');await shot('archery')
await check('longBow&&strongString&&scope&&bowStats().range===96')
await tap('close')
await ev("active=false;noticeTime=0;P.pitch=-.09;hud()")
const attack=await ev("buttons.find(b=>b.id==='attack')")
await run('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:attack.x+30,y:attack.y+30,id:5}]})
await ev("active=false;skillTick(.8);render3d();hud()")
await sleep(260);await shot('aim');await check('drawPower===1&&arrows===5')
await run('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
await check('flights.length===1&&arrows===4&&drawPower<0')
await ev("flights=[];for(let p of pigs)p.dead=200;for(let i=0;i<6;i++)spawn(0,7-2*i);for(const t of pigs.slice(-6))Object.assign(t,{size:1,hp:600});P.pitch=-.035;drawPower=1;releaseBow();arrowTick(.25)")
console.log('pierce',await ev("pigs.slice(-6).map(t=>t.hp)"))
await check('pigs.slice(-6,-1).every(t=>t.hp<600)&&pigs.at(-1).hp===600')
await ev("openMenu('arms')");await tap('buyOdachi');await check('odachi&&weapon===8')
await view('odachi',"active=false;noticeTime=0;unsheathe=0;labels=[];effects=[]")
await ev("openMenu('arms')");await tap('forgeBlade');await tap('temper');await tap('ignite')
await check('newForge[8].temper&&newForge[8].ignite&&!reforged&&!flame')
await tap('arms');await tap('buyReverse')
await ev("active=false;openMenu('arms')");await tap('forgeBlade');await shot('forge')
await check('forgeFor===9&&!hasForging("temper")&&!hasForging("ignite")')
await tap('ignite');await tap('temper');await tap('close')
await ev("active=false;for(const p of pigs)p.dead=20;Object.assign(pigs[0],{dead:0,x:0,z:5,hp:80,size:1,burn:0});relic=1;boost=10;riposte=2;for(let j=0;j<5;j++){attackTime=0;attack()}")
await check('pigs[0].hp===1&&!pigs[0].dead&&pigs[0].stun===2&&!pigs[0].burn')
await view('reverse',"labels=[];effects=[];cutStep=1;cutTime=.11;noticeTime=0")
await ev("relic=0;openMenu('farm')");await shot("plans");await check("!buttons.some(b=>b.id==='hut4')");await tap("close")
await ev("active=false;for(const p of pigs)p.dead=20;siege=true;Object.assign(P,{x:-4,z:-5});render3d();hud()")
await tap('climb')
await check("onTower&&eyeY>10&&!flights.some(a=>a.tower)")
await ev("active=false;P.hp=100;P.inv=0;shield=false;guard=0;hurt(10)")
await check("P.hp===100")
await ev("hurt(12,true)")
await check("P.hp<100")
await ev("active=false;weapon=7;noticeTime=0;Object.assign(pigs[0],{x:-4,z:8,size:1,hp:150,total:150,dead:0});camera();P.pitch=Math.atan2(height(-4,8)+.99-eyeY,8-P.z);P.yaw=Math.PI;bladeShake=0;drawPower=1")
await view('platform','noticeTime=0')
await ev("releaseBow();arrowTick(.35)")
await check("pigs[0].dead>0")
await ev("P.inv=0;P.hp=100;let testMissile=(o)=>{missiles=[{x:P.x,z:P.z,a:0,t:1,power:16,...o}];wantedTickMissiles(.01)};testMissile({police:true,bolt:true})")
await check("P.hp===100")
await ev("testMissile({police:true,antiAir:true})");await check("P.hp===84")
await ev("P.inv=0;testMissile({})");await check("P.hp===68")
await ev("toggleTower();siege=false;let ar=pigs.find(t=>t.archer);Object.assign(ar,{dead:0,x:-4,z:4,cd:0});archerAI(ar,.1);archerAI(ar,1)")
await check("missiles.some(m=>m.bolt)")
await view('tower','Object.assign(P,{x:-4,z:3,yaw:0,pitch:.145});weapon=7;noticeTime=0;labels=[]')
await size(390,844,true);await view('phone','resize();openMenu("arms")')
if(errors.length)throw Error(errors.join('\n'))
console.log('Bow, mobile release, penetration, blade forges, nonlethal strikes and tower passed')
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}




