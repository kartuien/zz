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

await view("field","active=false;Object.assign(P,{x:0,z:79,yaw:Math.PI,pitch:-.05})")
await tap("fbEnter");await shot("intro")
await ev("window.playTick=footTick;footTick=()=>{}")
await tap('fb3');await shot('practice')
const touchAt=async(type,x,y)=>run('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:2}]})
const center=async id=>await ev("(()=>{const o=buttons.find(b=>b.id==="+JSON.stringify(id)+");return [o.x+o.w/2,o.y+o.h/2]})()")
const [x,y]=await center("fbShoot")
await touchAt('touchStart',x,y)
await touchAt('touchMove',x-55,y+5)
await view('aim',"for(let i=0;i<39;i++)playTick(.016)")
console.log('aim',await ev('[matchDay.charge,matchDay.aimX,matchDay.aimY]'))
await touchAt('touchEnd')
await ev("for(let i=0;i<45;i++)playTick(.016)")
console.log('shot',await ev('[matchDay.label,matchDay.score,matchDay.holder]'))
await check("matchDay.score[0]===1")
await tap("fbDrill")
const [xc,yc]=await center("fbChip")
await touchAt('touchStart',xc,yc)
await view("chip","for(let i=0;i<41;i++)playTick(.016)")
await touchAt('touchEnd')
await ev("for(let i=0;i<100;i++)playTick(.016)")
await check('matchDay.score[0]===2')
await tap("fbPause");await shot("controls");await tap("fbQuit")
await tap("fbEnter");await tap("fb0")
await view("start","playTick(.016)")
await tap('fbWall');await view("bank","for(let i=0;i<30;i++)playTick(.016)")
await check('matchDay.ball.dx>0 && matchDay.ball.bank!=null')
await view('run',"kickoff(0);keys.KeyW=true;for(let i=0;i<45;i++)playTick(.016);keys.KeyW=false")
await tap('fbFake')
await check("matchDay.feint>0")
await ev("kickoff(0);playTick(.016)")
await tap('fbView');await shot('first');await tap('fbView')
await view("defend","kickoff(1);for(let i=0;i<35;i++)playTick(.016)")
const [xf,yf]=await center("fbFake")
await touchAt('touchStart',xf,yf);await check("matchDay.mark!=null")
await touchAt('touchEnd');await check("matchDay.mark==null")
await size(390,844,true);await sleep(400)
await view('phone','kickoff(0);playTick(.016)')
await view('mobileaim',"footAction('fbShoot');for(let i=0;i<40;i++)playTick(.016)")
await tap('fbPause');await tap('fbQuit');await tap('fbEnter');await shot('phonedialog')
await size(1280,720);await ev('touch=false;footballMatch(0);playTick(.016)')
await sleep(300);await shot("desk")
const key=async(code,down)=>run('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code})
await ev("matchDay.team[0].z=120;matchDay.team[3].x=6;matchDay.team[4].x=-8;matchDay.wind=0;playTick(.016)")
await key('KeyJ',true);await key('ArrowRight',true)
await ev('for(let i=0;i<25;i++)playTick(.016)')
await key('ArrowRight',false)
await view("deskshot","for(let i=0;i<15;i++)playTick(.016)")
await check('matchDay.aimX < -3.5 && matchDay.charge>.6')
await key('KeyJ',false);await check("matchDay.stats.shots===1&&matchDay.holder===-1")
await ev("for(let i=0;i<70;i++)playTick(.016)")
console.log("Keyboard goal",await ev("matchDay.score"))
await check('matchDay.score[0]===1')
await ev("for(let i=0;i<110;i++)playTick(.016)")
await ev("footTick=window.playTick;matchDay.clock=.05")
await sleep(550);await check("menu==='fullTime'");await shot("results")
await check('gl.getError()===0')
if(errors.length)throw Error(errors.slice(0,3).join('\n'))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}





