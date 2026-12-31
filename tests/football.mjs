import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const stub=new Proxy({getError:()=>0,getParameter:()=>2048,getShaderParameter:()=>true},{get: (t,k)=>t[k]??(()=>stub)})
const doc={getElementById:()=>({getContext:()=>stub}),body:{style:{}}}
Function('assert','document','window','matchMedia','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame',src.replace('frame(last);','')+`
class Path2D{};active=true;touch=true;sound=false;
{
// Use the actual single-file game's fixed physics step without rendering WebGL frames.
const initialMoney=cash,previous={...P}
let rand=971
Math.random=()=>((rand=Math.imul(rand,1664525)+1013904223>>>0)/4294967296)
function start(mode=0){
 if(matchDay)exitPitch()
 footballMatch(mode)
 matchDay.wind=0
 return matchDay
}
function sim(frames){for(let i=0;i<frames&&!menu;i++)footTick(.016)}
function shot(g,chip,power,x,y=1.05){
 footAction(chip?'fbChip':'fbShoot')
 g.charge=power;g.aimX=x;g.aimY=y
 footAction('fbRelease')
 for(let i=0;i<209&&!g.goalWait&&!menu;i++)footTick(.016)
}
function matrix(chip,power,drill=0){
 let out=[]
 for(let x of [-4,-3,-2,-1,0,1,2,3,4]){
  const g=start(3);g.drill=drill;kickoff(0)
  shot(g,chip,power,x)
  out.push(g.score[0])
 }
 return out.join('')
}
assert.equal(matrix(false,.66),'110000011')
assert.equal(matrix(false,.05),'000000000')
assert.equal(matrix(false,1),'000000000')
assert.equal(matrix(true,.66),'000000000')
assert.equal(matrix(true,1),'000000000')
assert.equal(matrix(true,.66,1),'111111111')
assert.equal(matrix(true,0,1)[4],'0')
let g=start(3)
shot(g,false,.66,3.8,3.2);assert.equal(g.score[0],0)
sim(90);assert.equal(g.holder,0);assert(!menu)
footAction('fbDrill');assert.equal(g.drill,1)
footAction('fbDrill');assert.equal(g.drill,2)
footAction('fbDrill');assert.equal(g.drill,0)
assert.equal(cash,initialMoney)
console.log('Corner placement, power, posts and keeper depth OK')
for(let x of [-4,4]){
 g=start(1);g.mem=[1,1]
 footAction('fbShoot');sim(39);assert(g.team[5].x>3)
 g.aimX=x;footAction('fbRelease');sim(50)
 assert.equal(g.score[0],x<0?1:0)
}
g=start(1)
for(let i=0;i<5;i++){
 g.wind=0;shot(g,false,.67,i%2?-3.6:3.6);sim(110)
}
assert.equal(menu,'fullTime');assert.equal(g.score[0],5);assert.equal(cash,initialMoney+180)
footAction('fbAgain');assert.equal(matchDay.attempts,0)
footAction('fbQuit');assert.deepEqual({...P},previous)
console.log('Memory, settlement and field exit OK')
for (let cut of [false,true]){
 g=start();keys.KeyW=true;keys.ShiftLeft=true
 let warning=false
 for(let i=0;i<86;i++){
  footTick(.016)
  if(!warning&&g.team[3].windup>0&&g.team[3].windup<.18){
   warning=true
   if(cut){
    keys.KeyW=false;keys.KeyD=true;footAction('fbFake');keys.KeyW=true;keys.KeyD=false
   }
  }
 }
 assert(warning)
 assert.equal(g.holder===0,cut)
}
g=start();footAction('fbShoot');sim(21);footAction('fbFake');assert(g.charge<0)
footAction('fbRelease');assert.equal(g.holder,0)
g=start();footAction('fbShoot')
footAction('fbPause');assert(g.charge<0);footAction('fbResume');footAction('fbRelease');assert.equal(g.holder,0)
g=start();g.holder=3;g.protect=0
Object.assign(g.team[3],{x:0,z:106,a:0});Object.assign(g.ball,{x:0,z:107.6})
for(let i=0;i<9;i++){footAction('fbShoot');footTick(.016)}
assert.equal(g.stats.tries,1);assert.equal(g.stats.tackles,0)
sim(5);assert(g.team[0].recover>0)
g=start();g.holder=3;g.protect=0
Object.assign(g.team[3],{x:0,z:112,a:PI,loose:true});Object.assign(g.ball,{x:0,z:110.8})
footAction('fbShoot');fbChallenge(g.team[0],.016)
assert.equal(g.holder,0);assert.equal(g.stats.tackles,1)
g=start();kickoff(1);footAction('fbFake')
for(let i=0;i<140;i++){
 if(g.holder>=3&&g.team[g.holder].loose&&dist(g.ball,g.team[0])<2.8)footAction('fbShoot')
 footTick(.016);if(g.holder===0)break
}
assert.equal(g.stats.tackles,1)
console.log('Cut vs straight run, feint cancel, tackle timing, recovery and jockey OK')
g=start()
keys.KeyW=true;footAction('fbPass');sim(36)
assert.equal(g.holder,1);footAction('fbPass')
for(let i=0;i<50&&g.holder!==0;i++)footTick(.016)
assert.equal(g.holder,0);assert(g.oneTouch>0);assert.equal(g.stats.passes,2)
g=start();keys.KeyW=true;footAction('fbPass');footAction('fbPass');sim(70)
assert.equal(g.holder,0);assert.equal(g.stats.passes,2);assert(g.oneTouch>0)
for(let side of [-1,1]){
 g=start();g.team[0].z=120;g.team[3].x=6;g.team[4].x=-8
 sim(1);footAction('fbShoot');g.aimX=side*3.6;sim(40);footAction('fbRelease');sim(70)
 assert.equal(g.score[0],1)
}
g=start();keys.KeyW=true;footAction('fbWall')
const before=g.ball.dx;sim(35);assert(before*g.ball.dx<0)
sim(15);assert.equal(g.holder,1);assert.equal(g.stats.passes,1)
g=start(2);footAction('fbDance');sim(30);assert(g.lure>0);assert(g.taunt>0)
for(let mode of [0,2]){
 g=start(mode)
 for(let i=0;i<7500&&!menu;i++){
  if(i%75===0)footAction('fbPass')
  if(i%40===0)footAction('fbShoot')
  if(i%40===33)footAction('fbRelease')
  if(i%450===0)footAction('fbDance')
  if(i%160===0)keys.KeyW=!keys.KeyW
  footTick(.016)
  for(let a of [...g.team,g.ball])assert(Number.isFinite(a.x+a.z))
 }
 assert.equal(menu,'fullTime')
 assert(g.clock<=0||Math.max(...g.score)>=3)
}
exitPitch();assert.deepEqual({...P},previous)
console.log('Return pass, wall bank, moving goals and both match clocks OK')
}

`)(assert,doc,stub,()=>({matches:true}),844,390,1,()=>{})




