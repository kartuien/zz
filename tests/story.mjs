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
await size(1366,768)
await run('Page.navigate',{url:new URL('../index.html',import.meta.url).href+'?test='+Date.now()})
await sleep(1500)
await ev("Object.assign(P,tigerShop);hud();openMenu('challenge')")
await sleep(200)
if(!await ev("menu==='challenge'&&buttons.some(b=>b.id==='beginStory')&&buttons.some(b=>b.id==='voiceMode')&&typeof voiceAvailable==='function'&&typeof narrate==='boolean'"))throw Error('Challenge panel did not open cleanly')
console.log('challenge',await ev('[voiceAvailable(),narrate,sound]'))
await shot('challenge')
await ev("click('voiceMode');hud()")
const v1=await ev('[narrate,voiceAvailable()]')
await ev("click('voiceMode');hud()")
if(!await ev("typeof narrate==='boolean'"))throw Error('voice toggle')
console.log('voice',v1)
await ev("click('beginStory')")
await sleep(250)
if(!await ev("menu==='story'&&storyStage==='lines'&&storyStep===0&&!storyPaused&&storyLines.length>=10"))throw Error('story did not start')
console.log('story start',await ev("JSON.stringify({menu,stage:storyStage,step:storyStep,buttons:buttons.map(b=>b.id).filter(x=>x.startsWith('story'))})"))
await shot('story')
await ev("storyTick(10)");await sleep(100)
if(await ev("storyStep!==1"))throw Error('auto advance failed')
await ev("click('storyPrev')");await sleep(60)
if(await ev("storyStep!==0"))throw Error('previous sentence failed')
await ev("click('storyPause')");await sleep(80)
if(!await ev("storyPaused"))throw Error('pause failed')
await ev("storyTick(20)")
if(await ev("storyStep!==0"))throw Error('paused story still advanced')
await shot('story-paused')
await ev("click('storyPause')")
if(await ev("storyPaused"))throw Error('resume failed')
await ev("click('storySkip')");await sleep(150)
if(!await ev("storyStage==='choice'&&buttons.some(b=>b.id==='storyA')&&buttons.some(b=>b.id==='storyB')"))throw Error('choice screen failed')
await shot('story-choice')
await ev("(()=>{const r=Math.random;Math.random=()=>.1;click('storyA');Math.random=r;hud()})()")
await sleep(100)
if(!await ev("storyStage==='win'&&storyPick==='A'&&buttons.some(b=>b.id==='storyAgain')"))throw Error('win path failed')
await shot('story-win')
await ev("click('storyAgain')");await sleep(120)
if(await ev("storyStage!=='lines'||storyStep!==0"))throw Error('replay failed')
await ev("click('storySkip')");await sleep(100)
const before=await ev("(()=>{settings.deathDrop=true;settings.deathKeep=50;settings.deathDropGear=true;cash=101;shoes=true;return JSON.stringify({count:deathCount})})()")
await ev("(()=>{const r=Math.random;Math.random=()=>.9;click('storyB');Math.random=r})()")
await sleep(150)
const lose=await ev("JSON.stringify({menu,stage:storyStage,hp:P.hp,cash,shoes,deathCount,lastDeathGear,lastDeathLost,lastDeathStory,top:deathLog[0]})")
console.log('lose',lose)
if(!await ev("menu==='dead'&&storyStage==='lose'&&P.hp===0&&cash===51&&!shoes&&lastDeathGear==='阿迪跑鞋'&&lastDeathLost===50&&deathLog[0].gear==='阿迪跑鞋'"))
 throw Error('story death did not use normal death settlement')
await shot('story-dead')
await ev("click('revive')");await sleep(120)
if(await ev("menu!==''||P.hp!==100"))throw Error('revive after story death failed')
if(errors.length)throw Error('Runtime exceptions: '+errors.join('\n'))
console.log('Story, choices, pause and settlement OK')
await run('Browser.close')
ws.close()
}finally{
 if(browser.exitCode===null)browser.kill()
}
