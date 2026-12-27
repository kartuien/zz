import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Run with Node 22+ and Edge. Set BROWSER_PATH to use an alternate Chromium installation.
const profile=fs.mkdtempSync(join(tmpdir(),'pig-yard-qa-'))
const browser=spawn(process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'
],{windowsHide:true,stdio:'ignore'})
try{
const portFile=join(profile,'DevToolsActivePort')
for(let j=0;j<100&&!fs.existsSync(portFile);j++)await new Promise(r=>setTimeout(r,100))
const port=parseInt(fs.readFileSync(portFile,'utf8'),10)
const list=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
const ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
let callbacks={},i=0;
ws.onmessage=({data})=>{let v=JSON.parse(data);if(v.id)callbacks[v.id](v.result??v.error);else if(v.method==='Runtime.exceptionThrown')console.log(v.params.exceptionDetails.exception.description)}
await new Promise(r=>ws.onopen=r)
const run=(method,params={})=>new Promise(r=>{callbacks[++i]=r;ws.send(JSON.stringify({method,params,id:i}))})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function ev(expression){
 let a=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(a.exceptionDetails)throw Error(a.exceptionDetails.exception.description)
 return a.result?.value
}
const size=async(width,height,mobile=false)=>{await run('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await run('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:5})};
const output=fs.mkdtempSync(join(tmpdir(),'pig-yard-images-'))
console.log('Screenshots',output)
async function shot(name){let {data}=await run('Page.captureScreenshot',{format:'png'});fs.writeFileSync(join(output,name+'.png'),Buffer.from(data,'base64'))}
await run('Runtime.enable');
await size(1366,768);
await run('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'?test='+Date.now()});
await sleep(1500);
console.log(await ev('[time,count,pigs.length,gl.getError(),W,H,performance.now()]'));
const tap=async(type,points)=>{await run('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))})}
const press=async id=>{
 const b=await ev("buttons.find(b=>b.id==="+JSON.stringify(id)+")");
 if(!b)throw Error('Missing button '+id);
 await tap('touchStart',[[b.x+b.w/2,b.y+b.h/2,1]]);await tap('touchEnd',[]);
 await sleep(50);
};


await size(844,390,true);await ev("touch=true;resize();cash=30000;hud()")
await press('visit');await shot('garage');await press('guide')
await ev("active=false;Object.assign(P,{x:58,z:-32,yaw:0,pitch:.13});noticeTime=0;hud()")
await sleep(350);await shot('tiger')
await ev("Object.assign(P,tigerShop);hud()");await press('visit');await shot('keys')
await press('errands');await shot('jobs');await press('fingers');await press('hand0');await shot('hands');await press('keyPage')
for(let i=0;i<3;i++){
 await press('car'+i)
 if(!await ev("fleet.has("+i+")"))await press('car'+i)
}
await press('garage')
await press('farm');await shot('build');for(let i=0;i<4;i++)await press('hut'+i)
await press('close');await ev("Object.assign(P,{x:0,z:9,yaw:0,pitch:-.12});hud()");await press('quest');await press('duel')
const check=async (s)=>{if(!await ev(s))throw Error(s)}
await check("fleet.size===3&&ride===2&&buildings.length===4&&boss.sage&&!rival.sage")
await ev("active=false;noticeTime=0");await sleep(300);await shot('duel')
await size(1280,720,false);await ev("touch=false;resize();P.inv=200;active=true;for(let i=0;i<240;i++)update(.016);active=false")
await check("boss.hp<boss.total&&rival.hp<rival.total")
await ev("startNight(true);barnHP=60;Object.assign(pigs[0],{x:-9,z:-9,hp:450,total:450,dead:0});farmTick(.015);noticeTime=0;Object.assign(P,{x:-9,z:3,yaw:0});");await sleep(300);await shot('buildings')
await check("barnHP===68&&reserve&&storedBoss&&!rival&&!boss&&buildings.every(b=>b.cd>0)")
await ev("dawn();menu='';noticeTime=0;")
await check('boss&&rival')
await ev("damage(rival,99999,12);")
await check('boss&&!rival')
await ev("damage(boss,99999,12);Object.assign(P,{x:0,z:9,yaw:0,y:0});for(let k=1;k<4;k++){food=2;eatSnack({x:0,z:9,flavor:k});if(mutation!==k)throw Error('food');fart();if(k>1&&!gasField)throw Error('field');for(let i=0;i<190;i++)gasTick(.016)};P.y=P.vy=gas=0;ride=-1;effects=[];labels=[];noticeTime=0;")
for(let i=1;i<=5;i++){
 await ev("changeSky("+i+");for(let i=0;i<175;i++)skyTick(.016);noticeTime=0;")
 await check("weather==="+i+"&&gl.getError()===0")
 if(i===5)await ev("Object.assign(butchers[0],{x:-1,z:5,a:0});Object.assign(butchers[1],{x:2,z:4,a:0})")
 await sleep(290);await shot('weather'+i)
}
await check('butchers.length===4')
await ev('weatherLeft=.01;skyTick(.02)')
await check('!weather&&!butchers.length&&!boss&&!menu')
console.log("Farm OK")
await ev("cash=4000;meat=300;sword=true;openMenu('arms')");await press('forgeBlade');await shot('smith')
await press('temper');await press('ignite')
await check("reforged&&flame&&cash===1000&&meat===0")
await ev("shoes=true;Object.assign(P,tigerShop);openMenu('errands')")
await press('raceJob');await check("job.race&&ride===-1")
await ev("active=false;noticeTime=0;for(let j=0;j<38;j++)jobTick(.016);");await sleep(340);await shot('race')
await ev("openMenu('atlas')");await shot('route')
console.log('Race and forge controls OK')
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}





