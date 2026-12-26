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

await ev("openMenu('pause');click('sensitivity');click('axis:mouseX:1');click('axis:mouseY:-1')");await shot('desktop')
await size(844,390,true);await ev("touch=true;resize();openMenu('settings')");await press('sensitivity')
const b=await ev("buttons.find(b=>b.id==='slide:touchX')")
await tap('touchStart',[[b.x+5,b.y+10,1]])
await tap('touchMove',[[b.x+b.w+10,b.y+10,1]])
await tap('touchEnd',[])
await press('axis:touchY:-1');await shot('mobile')
await run('Page.reload',{ignoreCache:true});await sleep(1750)
console.log(await ev("(()=>{P.pitch=P.yaw=0;turn(100,100,.001);turn(100,100,.001,true);if(Math.abs(P.yaw-.405)>1e-6||Math.abs(P.pitch+.19)>1e-6)throw Error(JSON.stringify(settings));const old=settings.difficulty;openMenu('sensitivity');click('resetLook');return lookAxes.every(k=>settings[k]===100)&&old===settings.difficulty})()"))
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}




