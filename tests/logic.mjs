import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const stub=new Proxy({getError:()=>0,getParameter:()=>2048,getShaderParameter:()=>true},{get: (t,k)=>t[k]??(()=>stub)})
const doc={getElementById:()=>({getContext:()=>stub}),body:{style:{}}}
Function('assert','document','window','matchMedia','innerWidth','innerHeight','devicePixelRatio','requestAnimationFrame',src.replace('frame(last);','')+`
class Path2D{};active=true;touch=true;eventId=0;P.hp=100;P.inv=0;summon(true);
for(let p of pigs)if(!p.boss)p.dead=20;
Object.assign(boss,{x:0,z:2,mode:'push',wait:.001});update(.01);
let z=P.z;for(let i=0;i<70;i++)update(.016);
console.log('shock',z,P.z,P.hp,snacks.filter(s=>s.dead).map(s=>[s.x,s.z]))
assert(P.z>z&&P.hp===74)
changeSky(5);Object.assign(butchers[0],{x:P.x,z:P.z-3});attack();assert(squeal===5&&butchers[0].dazed>1);
let c=cash;weatherLeft=.01;skyTick(.02);assert(!weather&&cash===c+250&&!butchers.length);

Object.assign(P,tigerShop);cash=24000;menu='keyPage';assert.deepEqual(garage.map(v=>v[1]),[2000,6000,16000]);
function purchase(i){
 const prev=cash;invest('car'+i);if(!fleet.has(i)){assert(cash===prev);invest('car'+i)}
 assert(fleet.has(i)&&cash===prev-garage[i][1])
}
purchase(0);dash();assert(dashCD===.72);purchase(2);P.y=0;jump();assert(P.vy===14);
purchase(1);P.y=0;moving=1;let target=pigs[0];Object.assign(target,{x:P.x,z:P.z,dead:0,hp:300});farmTick(.01);assert(target.hp===205);farmTick(.01);assert(target.hp===205);
invest('car1');assert(ride===-1);P.x=0;P.z=9;
for(let k=1;k<=3;k++){
 Object.assign(target,{x:P.x,z:P.z-6,hp:1000,dead:0});
 food=2;eatSnack({x:0,z:0,flavor:k});fart();
 for(let j=0;j<190;j++)gasTick(.016);
 if(k===1)assert(target.stun>3);
 if(k===2)assert(dist(target)<1&&target.hp===730);
 if(k===3)assert(target.hp===715)
}

menu='';fleet.clear();Object.assign(P,{...tigerShop,y:0,inv:0,hp:100});assert(free(P.x,P.z,.33))
merchantAction('parcelJob');assert(job&&!job.race);hurt(10);assert(!job);
const originalRandom=Math.random;
for(const give of [false,true]){
 const old=lastDrop;
 merchantAction('parcelJob');assert(dist(job.target,old)>=24&&dist(job.target,tigerShop)>=54);
 Object.assign(P,depot);jobTick(.02);assert(job);
 Object.assign(P,job.target);Math.random=()=>give?.51:.49;jobTick(.02);Math.random=originalRandom;
 assert(!job);Object.assign(P,tigerShop);merchantAction('claim');assert.equal(fleet.has(0),give);
}
merchantAction('raceJob');assert(!job);shoes=true;merchantAction('raceJob');assert(job.race)
invest('car0');assert(ride===-1)
for(let i=0;i<6000&&job;i++)jobTick(1/60);
console.log('race',job?.runner,job?.k,notice);assert(!job&&!fastShoes);
assert(free(54,-40,.4)&&free(54,-42,.6));Object.assign(P,tigerShop);merchantAction('raceJob');for(let g of circuit){Object.assign(P,g);jobTick(.02)}assert(fastShoes&&!job)
for(let i=0;i<40&&!canMock;i++)merchantAction('hand1');assert(canMock);merchantAction('mock');assert(!canMock)
tigerBoard=newBoard();markBoard(0,1);boardTick(.1);assert.equal(tigerBoard.grid.filter(Boolean).length,1);
boardTick(.5);assert(tigerBoard.grid.includes(2));
tigerBoard={...newBoard(),grid:[1,1,0,0,2,0,0,0,0],wait:.1};
boardTick(.5);assert.equal(tigerBoard.grid[2],2);
tigerBoard={...newBoard(),grid:[1,1,0,2,2,0,0,0,1],wait:.1};
boardTick(.5);assert.equal(tigerBoard.result,2);assert.deepEqual(tigerBoard.line,[3,4,5]);
tigerBoard={...newBoard(),grid:[1,1,0,0,2,0,0,2,0]};markBoard(2,1);assert.equal(tigerBoard.result,1);
tigerBoard={...newBoard(),grid:[1,2,1,1,2,2,2,1,0]};markBoard(8,1);assert.equal(tigerBoard.result,3);
for(let j=0;j<200;j++){const last=lastDrop,q=newDelivery();assert(dist(last,q)>=24&&dist(q,tigerShop)>=54&&!water(q.x,q.z)&&free(q.x,q.z,1)&&barnPath[navCell(q.x,q.z)]<30000)}
sword=true;weapon=4;cash=3000;meat=299;click('temper');click('ignite');assert(reforged&&!flame&&cash===1800&&meat===299)
meat=300;click('ignite');assert(flame&&meat===0&&cash===0)
Object.assign(P,{x:0,z:9,y:0,yaw:0});camera();Object.assign(target,{x:0,z:6,hp:2000,dead:0,kind:'',shell:false})
for(let i=0;i<4;i++){attackTime=0;Object.assign(target,{x:0,z:6});attack()}
assert(cutStep===3&&target.hp===1402)
for(let i=0;i<185;i++)updatePig(target,1/60)
console.log('burn',target.hp);assert(target.hp===1294)
console.log('Pig voice, weather, vehicles and gas OK')
`)(assert,doc,stub,()=>({matches:true}),844,390,1,()=>{})



