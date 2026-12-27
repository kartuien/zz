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
await tap('adventure');await shot('hub')
await tap('garageMods');await shot('tuning')
await tap('bond');await shot('bond');await tap('curses');await shot('curses')
await tap('relic1');await check('relic===1');await tap('relic1')
await ev("Object.assign(P,tigerShop);cash=10000;fleet=new Set([0,1,2]);friendship=4")
await tap('garageMods');for(let i=0;i<3;i++)await tap('tune'+i)
await check("cash===1400&&tunes.size===3")
await tap('bond');await tap('seal');await check("secret===1")
await ev("Object.assign(P,drain);openMenu('adventure')")
await tap('drain')
await check('vault&&vault.wave===1')
await view('vault',"active=false;noticeTime=0;P.yaw=0;P.pitch=-.05")
await ev("active=true;for(let i=0;i<120;i++)update(.016);active=false;for(let j=0;j<3;j++){for(let p of pigs.slice())damage(p,99999,1);adventureTick(1.6)}")
await check("!vault&&secret===2&&clears===1&&P.x===drain.x&&nextBoss-kills===8")
await ev("Object.assign(P,tigerShop);openMenu('bond');click('seal')")
await check('secret===3&&cash>=3300&&modPrice(0)===960')
await ev("friendship=0;click('insult');active=false;P.z=-36;P.yaw=0;wantedTick(.02)")
await check('!!broom')
await view('broom','noticeTime=0')
await ev("broom=null;Object.assign(P,{x:0,z:9,pitch:.02});for(let p of pigs.slice(0,10)){p.dead=0;damage(p,50000,1)};wantedTick(.02);active=false")
await check("stars===5&&pigs.some(p=>p.cop==='heli')")
await view('wanted',"labels=[];effects=[];combo=0;chain=0;P.pitch=.13;pigs.filter(p=>p.cop).forEach((p,i)=>Object.assign(p,{x:[-3,3,0][i],z:1,a:0}));noticeTime=0")
await ev("wantedTick(26);openMenu('adventure')")
await check('stars===0&&!pigs.some(p=>p.cop)')
await tap('manager')
await view('office',"active=false;Object.assign(boss,{x:0,z:1,a:0});P.pitch=.015;noticeTime=0;labels=[];effects=[]")
await ev("boss.wait=0;officeAI(boss,.02)")
await check("missiles.length===7")
await ev("boss.wait=0;officeAI(boss,.02);dash();")
await check('lockDash>0&&!dashTime')
await ev('boss.wait=0;officeAI(boss,.02)')
await check('!!meeting')
await view('meeting','noticeTime=0')
await ev("boss.wait=0;officeAI(boss,.02);boss.hp=3;officeAI(boss,.02)")
await check('boss.officePower>0&&boss.chair')
await view('drift','noticeTime=0;effects=[];boss.a=.62;boss.x=-1')
await ev("damage(boss,100,1);Object.assign(pigs[0],{dead:0,x:0,z:4,kind:'',hp:100});attackTime=0;attack();wantedTick(4.1)")
await check('!boss&&employee&&weapon===6&&briefcase&&payroll===2')
await view('worker','noticeTime=0;labels=[];effects=[];Object.assign(employee,{x:0,z:3,a:0})')
await ev("const spill=pigs.find(p=>!p.dead);Object.assign(spill,{x:1,z:3});damage(spill,99999,1);wantedTick(.02)")
await check('payroll===5&&scraps[0].t===0')
await ev("ride=2;dashCD=0;dash()")
await check("dashCD===1&&dashTime===.52")
await ev("ride=1;P.inv=guard=0;P.hp=100;hurt(20)")
await check('P.hp===90')
await ev("ride=0;Object.assign(spill,{dead:0,x:P.x,z:P.z-1,hp:300});farmTick(.01)")
await check('spill.hp===214')
await ev("ride=-1;relic=1;belch=.01;food=2;mutation=1;adventureTick(.02)")
await check('P.vy===23&&food===2&&mutation===1&&belch===10')
await ev("relic=2;P.hp=100;P.inv=0;hurt(20)")
await check('P.hp===60')
await ev("P.y=0;P.vy=0;shoeMeters=0;ride=2;shoeStep(30);ride=-1;P.y=1;shoeStep(30);P.y=0;shoeStep(23)")
await check('shoeMeters===23&&!sprainLeft')
await ev("(()=>{const rand=Math.random;try{Math.random=()=>.25;shoeStep(1);if(P.hp!==60||shoeMeters!==0)throw Error('safe run');Math.random=()=>.249;shoeStep(24)}finally{Math.random=rand}})()")
await check('P.hp===52&&sprainLeft===3')
await ev("active=true;update(.016);active=false")
await check('sprainLeft<3&&sprainLeft>2.9')
await ev("relic=3;Object.assign(spill,{dead:0,hp:1});damage(spill,10,1)")
await check('P.hp===64')
await ev("clearPatrol();Object.assign(P,drain);startVault();P.inv=0;hurt(150)")
await check("!vault&&menu==='dead'&&P.x===drain.x&&pigs.includes(spill)")
await ev("click('revive');active=false")
await size(390,844,true);await view('phone','resize();openMenu("adventure")')
if(errors.length)throw Error(errors.join('\n'))
console.log("Adventure checks passed")
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}

