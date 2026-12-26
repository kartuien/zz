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
await shot('desktop');
await size(390,844,true);await ev('touch=true;resize();');await sleep(550);await shot('mobile');
await size(844,390,true);await ev('resize()');await sleep(550);await shot('wide');
await ev("openMenu('shop')");await shot('shop');
await ev("click('mods')");await shot('mods');
console.log(await ev(fs.readFileSync(fileURLToPath(new URL('scenarios.js',import.meta.url)),'utf8')))
await run('Page.reload',{ignoreCache:true});await sleep(800);
const tap=async(type,points)=>{await run('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id}))})}
let base=[[88,296,1],[768,302,2]];
await tap('touchStart',base);
await tap('touchMove',[[88,230,1],[712,302,2]]);
await sleep(1350);
console.log('finger test',await ev('[active,P.z,P.yaw,kills,shooting,stick,menu,gl.getError()]'));
await tap('touchEnd',[]);
await sleep(180);
console.log('released',await ev('[P.z,shooting,stick]'));
await tap('touchStart',[[690,29,3]]);await tap('touchEnd',[]);await sleep(100);
console.log('shop',await ev('menu'));
await ev("menu='';food=3;fart();");
await sleep(980);await shot('flight');
await ev("P.y=0;P.vy=0;gun=true;weapon=2;gas=0;active=false;P.pitch=-.12;P.yaw=0;");
await sleep(350);await shot('gun');
await size(1280,720,false);
await ev("resize();touch=false;menu='';noticeTime=0;active=false;P.x=0;P.z=9;P.yaw=0;P.pitch=-.1;kills=8;extras(.01);Object.assign(boss,{x:0,z:2,a:0,mode:'warn',wait:.6});noticeTime=0;for(let p of pigs)if(!p.boss)p.dead=9")
await sleep(320);await shot('boss')
console.log('boss test',await ev(`(()=>{
 let out=[];active=true;P.inv=0;P.hp=100;
 for(let i=0;i<70;i++)update(1/60);
 out.push(P.hp,boss.mode,waves.length);
 for(let i=0;i<60;i++)update(1/60);
 out.push(P.hp);
 let k=kills;damage(boss,1200,2);out.push(wins,boss===null,nextBoss-kills,gl.getError());
 let v=drops.at(-1);Object.assign(P,{x:v.x,z:v.z});update(.015);out.push(boost);
 return out
})()`))
console.log('additional tests',await ev(`(()=>{
 let results=[],check=(name,ok)=>{if(!ok)throw Error(name);results.push(name)};
 menu='';P.hp=100;P.inv=0;P.y=0;P.x=1;P.z=0;cash=0;
 shock({x:1,z:-2});extras(.22);check('shock damage',P.hp===78);
 P.inv=0;P.y=1;shock({x:1,z:-2});extras(.22);check('evade',P.hp===78&&cash===5);
 P.y=0;waves=[];P.x=3;P.z=-11.28;
 let b=pigs[2];Object.assign(b,{x:3,z:-12.73,dead:0,a:0,mode:'charge',wait:.4});
 updatePig(b,1/60);check('fence',P.hp===78&&b.mode==='rest');
 openMenu('mods');cash=500;gun=true;for(let id of ['shield','lightning','magnet'])click(id);
 check('mods',cash===15&&shield&&lightning&&magnet);
 menu='';hurt(35);check('shield',P.hp===78&&shieldDelay>14);
 Object.assign(P,{x:0,z:9,y:0,yaw:0,pitch:-.12});camera();
 for(let i=0;i<3;i++)Object.assign(pigs[i],{x:i*2,z:2,dead:0,hp:150});
 weapon=2;attackTime=0;boost=0;attack();for(let i=0;i<14;i++)updateShots(.016);
 check('chain',pigs.slice(0,3).every(p=>p.hp<150)&&beams.length>=2);
 food=0;Object.assign(snacks[0],{x:3,z:9,dead:0});for(let i=0;i<14;i++)update(1/60);
 check('magnet',food>0);
 P.hp=1;P.inv=0;shield=false;P.y=0;shock({x:P.x,z:P.z-1});
 Object.assign(snacks[1],{x:P.x,z:P.z,dead:0});update(1/60);
 check('death stops pickups',menu==='dead'&&P.hp===0);
 return results;
})()`))
await run('Page.reload',{ignoreCache:true});await sleep(1050);
await ev("openMenu('quest')");await shot('quest');
await ev("touch=true;click('sage');for(let p of pigs)if(!p.sage)p.dead=20;Object.assign(boss,{x:0,z:2,wait:.01});P.pitch=-.045;update(.02);noticeTime=0")
await sleep(300);await shot('barrier')
console.log('spatial cycle',await ev(`(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n);log.push(n)};
 check('barrier',hasVeil());
 let hp=boss.hp;damage(boss,100,0);check('damage reduction',boss.hp===hp-18);
 let end=impact(boss);
 bullets=[{x:0,y:1,z:4,t:0,duration:.3,start:[0,1,4],end}];updateShots(.016);
 check('shot slowed',bullets[0].t<.006);bullets=[];
 damage(boss,58,5);check('stomp breaks barrier',!hasVeil());
 boss.wait=.01;update(.02);check('recast',hasVeil());
 boss.wait=.001;update(.01);check('pull phase',boss.mode==='pull');
 const d=dist(boss.anchor);update(.016);check('pull moves player',dist(boss.anchor)<d);
 active=false;noticeTime=0;labels=[];effects=[];boss.flash=0;return log
})()`))
await sleep(120);await shot('pull')
console.log('repulsion',await ev(`(()=>{
 active=true;boss.wait=.001;update(.01);
 if(boss.mode!=='push')throw Error('No repulsion');
 P.hp=100;P.inv=0;boss.wait=.001;update(.01);
 if(!waves[0]?.force)throw Error('No shockwave');
 let z=P.z;for(let i=0;i<70;i++)update(.016);
 if(!(P.z>z&&P.hp===78))throw Error('No knockback');
 boss.wait=.001;update(.01);
 if(!domain||dist(boss)>7)throw Error('No warp');
 P.yaw=Math.atan2(boss.x-P.x,P.z-boss.z);P.pitch=-.08;P.inv=0;
 noticeTime=0;active=false;return [boss.mode,dist(boss),P.hp]
})()`))
await sleep(160);await shot('domain')
await size(844,390,true);await sleep(250);await shot('rift-mobile');
await size(390,844,true);await sleep(250);await shot('rift-portrait');
console.log('new actions',await ev(`(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n);log.push(n)};
 check('field',boss.sage&&!!domain);
 active=true;domain.delay=.001;P.inv=0;P.hp=100;update(.01);check('rift damage',P.hp===74);
 P.inv=0;dash();domain.delay=.001;update(.01);check('dodge',P.hp===74&&dashCD>0);
 check('cross',riftAngles(domain).length===2);
 P.x+=3*Math.cos(domain.angle)-3*Math.sin(domain.angle);P.z-=3*Math.sin(domain.angle)+3*Math.cos(domain.angle);
 check('clear of both lanes',!inRift(domain));
 const gold=cash;domain.delay=.001;update(.01);check('cycle ended',!domain&&boss.mode==='rest'&&cash===gold+5);
 castSpace(boss,'rift');
 Object.assign(boss,{x:0,z:2});dashTime=0;P.shove=0;
 openMenu('shop');cash=77;click('buyClub');check('reject',!club&&cash===77);cash=78;click('buyClub');check('price',cash===0&&club&&weapon===3);
 menu='';Object.assign(P,{x:0,z:6,y:0,yaw:0});camera();boost=8;const hp=boss.hp;attack();check('interrupt',boss.hp===hp&&!domain&&boss.stun>0);
 openMenu('shop');cash=45;click('buyKnife');check('knife',blade&&cash===0&&weapon===1);menu='';attack();check('cut',boss.hp<hp);
 jump();for(let i=0;i<20;i++)update(.016);let h=P.y;jump();update(.016);check('double jump',P.vy>8&&P.y>h);jump();check('stomp',slam);for(let i=0;i<12;i++)update(.016);check('landing',!slam&&P.y===0&&slamCD>0);
 check('webgl',!gl.getError());return log;
})()`))
await size(844,390,true);
await run('Page.reload',{ignoreCache:true});await sleep(950);
const press=async id=>{
 const b=await ev("buttons.find(b=>b.id==="+JSON.stringify(id)+")");
 if(!b)throw Error('Missing button '+id);
 await tap('touchStart',[[b.x+b.w/2,b.y+b.h/2,1]]);await tap('touchEnd',[]);
 await sleep(50);
};
await press('shop');await ev('cash=123');await press('buyKnife');await press('buyClub');
await press('close');await press('club');await shot('club');
await press('dash');await press('jump');await press('jump');await press('jump');
if(!await ev('blade&&club&&weapon===3&&cash===0&&dashCD>0&&(slam||slamCD>0)'))throw Error('Mobile action test');
await press('quest');await press('sage');
if(!await ev('boss?.sage&&!menu'))throw Error('Direct challenge');
console.log('Touch shop, club, dash, double jump, stomp and challenge passed');
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}




