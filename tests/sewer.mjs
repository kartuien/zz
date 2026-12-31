import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
// Run with Node 22+ and Edge. Set BROWSER_PATH to use an alternate Chromium installation.
const profile=fs.mkdtempSync(join(tmpdir(),'pig-yard-sewer-'))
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
await run('Runtime.enable')
await run('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
await run('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'?test='+Date.now()})
await sleep(1600)
const result=await ev(`(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n+' after '+JSON.stringify(log));log.push(n)};
 active=false;Object.assign(P,{x:0,z:9,y:0,yaw:0,pitch:-.12});
 remaining=9;siege=false;
 summon(false);const savedBoss=boss;
 const alt=pigs.find(p=>p!==savedBoss&&!p.dead);rival=alt;const savedRival=rival;
 const savedDomain={x:1,z:1,t:0,wave:0,delay:1.2,span:1.2,angle:0,markX:1,markZ:1};domain=savedDomain;
 const savedWaves=[{x:1,z:1,r:1.2,hit:false}];waves=savedWaves;
 job={race:false,target:{x:0,z:8}};const savedJob=job;
 stars=3;broom={x:0,z:0,left:14,cd:.85};const savedBroom=broom;
 changeSky(1);weatherLeft=19;const savedWeather=weather;
 const sx=P.x,sz=P.z;
 check('all old restrictions present',!vault&&remaining<17&&job&&boss&&rival&&stars&&broom&&weather&&Math.hypot(P.x-drain.x,P.z-drain.z)>3.5);
 openMenu('adventure');
 check('direct action button',buttons.some(b=>b.id==='drain'));
 click('drain');
 check('entered directly',!!vault&&menu===''&&!drainGPS&&P.x===150&&P.z===8&&vault.left===85);
 check('paused surface state',boss===null&&rival===null&&domain===null&&waves.length===0&&weather===0&&remaining===9&&job===savedJob&&stars===3&&broom===savedBroom);
 check('stored surface state',vault.boss===savedBoss&&vault.rival===savedRival&&vault.domain===savedDomain&&vault.waves===savedWaves);
 active=true;for(let i=0;i<12;i++)update(.016);active=false;
 check('vault runs while state suspended',!!vault&&remaining===9&&P.z<9&&P.hp>0);
 leaveVault(false);
 check('returned and restored',!vault&&boss===savedBoss&&rival===savedRival&&domain===savedDomain&&waves===savedWaves&&weather===savedWeather&&remaining===9&&job===savedJob&&stars===3&&broom===savedBroom&&pigs.includes(savedBoss)&&P.x===sx&&P.z===sz);
 boss=rival=null;domain=null;waves=[];job=null;stars=0;broom=null;changeSky(0);siege=true;remaining=18;const nx=P.x;
 startVault();
 check('enter during night',!!vault&&siege&&remaining===18&&!drainGPS);
 active=true;update(.016);active=false;
 leaveVault(false);
 check('night restored',!vault&&siege&&remaining===18&&P.x===nx);
 return log
})()`)
console.log('Sewer access',result)
if(errors.length)throw Error('Runtime exceptions: '+errors.join('\n'))
console.log('Sewer restrictions removed OK')
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}
