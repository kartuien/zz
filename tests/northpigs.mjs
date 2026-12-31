import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Run with Node 22+ and Edge. Set BROWSER_PATH to use an alternate Chromium installation.
const profile=fs.mkdtempSync(join(tmpdir(),'pig-yard-northpigs-'))
const browser=spawn(process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
 '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','about:blank'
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
const ev=async expression=>{let a=await run('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception?.description||a.exceptionDetails.text);return a.result?.value}
await run('Runtime.enable')
await run('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
await run('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'?test='+Date.now()})
await new Promise(r=>setTimeout(r,1600))
const initial=await ev(`(()=>{active=false;const ns=pigs.filter(p=>p.north);return {total:pigs.length,north:ns.length,minZ:Math.min(...ns.map(p=>p.z)),ordinary:ns.every(p=>!p.boss&&!p.elite&&!p.cop&&!p.mutant&&!p.manager),areas:[...new Set(ns.map(p=>p.area))]}})()`)
if(!(initial.north>=6&&initial.minZ< -69&&initial.ordinary))throw Error('initial north pigs wrong '+JSON.stringify(initial))
const respawn=await ev(`(()=>{const p=pigs.find(q=>q.north);p.dead=.001;const old=Math.random;Math.random=()=>0;try{updatePig(p,.02)}finally{Math.random=old}return {north:p.north,z:p.z,hp:p.hp,dead:p.dead}})()`)
if(!(respawn.north&&respawn.z< -69&&respawn.hp>0&&respawn.dead===0))throw Error('north pig respawn wrong '+JSON.stringify(respawn))
const night=await ev(`(()=>{startNight();const p=pigs.find(q=>q.north);const x=p.x,z=p.z;for(let j=0;j<8;j++)updatePig(p,.016);return {north:p.north,z:p.z,x:p.x,moved:Math.hypot(p.x-x,p.z-z),hunter:!!p.hunter,siege}})()`)
if(!(night.north&&night.siege&&night.z< -69&&!night.hunter))throw Error('north pig night handling wrong '+JSON.stringify(night))
if(errors.length)throw Error('Runtime exceptions: '+errors.slice(0,2).join('\n'))
console.log('North pigs OK',initial,respawn,night)
await run('Browser.close');ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}
