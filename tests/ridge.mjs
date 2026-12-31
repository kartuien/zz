import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const stub=new Proxy({getError:()=>0,getParameter:()=>2048,getShaderParameter:()=>true},{get: (t,k)=>t[k]??(()=>stub)})
const doc={getElementById:()=>({getContext:()=>stub}),body:{style:{}}}
Function('assert','document','window','matchMedia','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame',src.replace('frame(last);','')+`
class Path2D{};active=true;touch=true;sound=false;
{
 let state=13532;Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 buildNorth()
 assert(lapMeters>1060&&lapMeters<1080)
 assert(free(0,-410,.33)&&!free(0,-433,.33))
 for(const q of northTrail.filter(q=>q.z< -288)){
  for(let i of [-4.15,0,4.15]){let p=routePoint(q.d,i);assert(free(p.x,p.z,.5))}
 }
 Object.assign(P,{x:0,z:-270})
 for(let i=0;i<690;i++)step(P,0,-.2,.33)
 assert(P.z< -407)
 update(.015);assert(kit.shrine)
 kit.money=50000
 function begin(){
  if(menu==='pureRun')leaveRun()
  kit.laps=1;kit.brand=0;kit.tier=0;launchRun();heatRun.clock=.001;return heatRun
 }
 function sample(lane,level,draft=false){
  const r=begin(),m=r.entries[0]
  Object.assign(m,{d:420,v:level===8?11:5,lane,want:lane,energy:75})
  r.level=level
  for(let [i,q] of r.entries.entries())if(i)q.d=200+i*3
  if(draft)Object.assign(r.entries[1],{d:424,lane,want:lane,v:m.v})
  for(let i=0;i<8;i++)raceStep(.05)
  return [m.d,m.v,m.energy,m.draftSeconds]
 }
 let a=sample(0,6),b=sample(0,6,true)
 assert(b[2]>a[2]&&b[3]>.35)
 const left=Math.sign(roadTurn(420))*3
 assert(sample(left,3)[0]>sample(-left,3)[0])
 assert(sample(left,8)[1]<sample(-left,8)[1])
 let r=begin(),m=r.entries[0],q=r.entries[1]
 raceAction('rkLeft');raceStep(.05);assert(m.lane>0)
 raceAction('rkRight');raceStep(.05);assert.equal(m.lane,0)
 const nextRandom=Math.random;Math.random=()=>.02
 sellBluff(r,m);assert(r.baited===6&&q.chase>0)
 let energy=m.energy;raceAction('rkBluff');assert.equal(m.energy,energy)
 for(let j=0;j<45;j++)raceStep(.05)
 assert(!m.rush&&m.ease>0&&q.chase>0)
 q.energy=75;paceRadio(r,q);assert(r.radio.miss&&Math.abs(r.radio.estimate-q.energy)>20)
 Math.random=()=>.6;paceRadio(r,q);assert(!r.radio.miss&&Math.abs(r.radio.estimate-q.energy)<5)
 Math.random=nextRandom
 console.log("Terrain, climbing gates, lines, draft, stamina, bluff and radio OK")
 for(let brand=0;brand<4;brand++)for(let tier=3;tier<=4;tier++){
  kit.brand=brand;kit.tier=tier
  let s=shoeSpec(),budget=kit.money;assert(s.perk&&s.price>700)
  launchRun();assert(kit.money===budget-s.price);leaveRun();launchRun()
  assert(kit.money===budget-s.price);leaveRun()
 }
 kit.brand=6;kit.tier=0;assert(shoeSpec().locked)
 kit.tier=1;assert(!shoeSpec().locked)
 let simWins=0
 for(let j=0;j<8;j++){
  kit.brand=j%4;kit.tier=j%2?4:3;kit.laps=j<4?1:2
  let coins=kit.money;launchRun()
  r=heatRun;m=r.entries[0];let dt=j%2?.036:.05
  for(let i=0;i<16000&&menu==='pureRun';i++){
   const part=m.d%lapMeters
   r.level=part>360&&part<495?8:m.energy<20?3:m.slope<-.15?5:m.energy>70?6:5
   raceStep(dt)
  }
  assert.equal(menu,'raceResults')
  assert(r.entries.every(a=>a.out||Number.isFinite(a.finish)&&a.climbs.length===kit.laps))
  assert(!m.out&&r.champ&&!r.champ.out&&r.champ.peak>0)
  assert.equal(kit.money,coins+r.reward)
  assert.equal(r.champ.peak,Math.min(...r.entries.filter(a=>!a.out).map(a=>Math.min(...a.climbs))))
  if(r.champ===m)simWins++
  console.log(j+1,kit.laps,'laps, final',r.rank,'peak',r.summit.indexOf(m)+1,'time',m.peak.toFixed(2),'dropouts',r.entries.filter(a=>a.out).length)
 }
 assert(simWins&&kit.crowns===simWins)
 kit.brand=6;kit.tier=0;assert(!shoeSpec().locked&&shoeSpec().price===0)
 console.log("Eight races verified, including two-leg splits, shoes and payouts")
}
`)(assert,doc,stub,()=>({matches:true}),844,390,1,()=>{})




