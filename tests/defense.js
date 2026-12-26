(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n+' after '+JSON.stringify(log));log.push(n)};
 const sim=seconds=>{for(let i=0;i<seconds*60&&!menu;i++)update(1/60)};
 menu='';active=true;weapon=2;ammo=0;attackTime=0;attack();
 check('empty weapon',!bullets.length&&!ammo);
 eventId=2;Object.assign(snacks[0],{x:P.x,z:P.z,dead:0});update(.016);
 check('food ammo',ammo===8&&food===1);
 attackTime=0;attack();check('spend one',ammo===7&&bullets.length===1);bullets=[];
 cash=0;buySupply('pack');check('no credit',cash===0&&ammo===7);
 cash=20000;for(let j=0;j<8;j++)buySupply('forge');
 check('forge cap',tauntLevel===6&&cash===14600);
 for(let j=0;j<4;j++)buySupply('ward');
 P.inv=0;hurt(101);check('ward',cash===14000&&P.hp===65&&wards===2);
 P.inv=0;dashCD=1;tauntCD=2;blockHit();hurt(40);check('parry',P.hp===75&&dashCD===0&&tauntCD===0&&riposte>0);
 tauntLevel=0;riposte=0;nextBoss=99;
 for(let p of pigs)p.dead=15;
 let t=pigs[0];
 Object.assign(t,{x:0,z:3.5,dead:0,hp:500,kind:'',shell:false,flash:0});
 peas=[];for(let c of chicks)c.fire=0;
 for(let i=0;i<32;i++)updateChicks(1/60);
 check('two ice peas',t.chill>0&&t.hp===476);
 let old=chicks[0].x;for(let i=0;i<9;i++)updateChicks(1/60);
 check('roaming',old!==chicks[0].x);
 t.shell=true;damage(t,50,1);check('pan',t.hp===456);
 taunt();skillTick(.016);
 check('taunt without damage',t.shell&&t.hp===456&&t.surprise>0&&t.chase>0);damage(t,92,5);check('slam breaks pan',!t.shell&&t.hp===364);
 const keg=pigs[1];
 Object.assign(keg,{x:t.x,z:t.z+.2,dead:0,kind:'keg',fuse:.01});
 tickingPig(keg,.03);check('keg',keg.dead>0&&t.hp===268);
 let g=cash;for(const c of caches.slice()){Object.assign(P,c);loot()}
 check('treasure',cash===g+700&&!caches.length);
 shimmy=0;Object.assign(P,{x:-32,z:-7,y:0,vy:0});update(.016);
 check('mushroom',P.vy>17&&dashCD===0);
 Object.assign(P,{x:0,z:-46,y:0,vy:0,yaw:0});keys.KeyW=true;sim(.22);keys.KeyW=false;
 let z=P.z;sim(.15);check('ice drift',P.z<z-.1);
 check('bridge',height(49,1)>2&&!water(49,1));
 summon(true);remaining=15;cycle(.01);recall();check('recall',recallUsed&&dist(depot)<2);
 remaining=.01;update(.02);
 check('boss paused',!boss&&storedBoss?.sage&&pigs.length===70&&siege);
 P.inv=60;P.x=31;P.z=1;chicks=[];peas=[];sim(45.5);
 log.push(['undefended',barnHP,day,menu,lastDefense?.won]);
 check('raid marches',menu==='result'&&!lastDefense.won&&boss?.sage);
 menu='';startNight(true);
 const biter=pigs.find(p=>!p.hunter&&!p.dead);Object.assign(biter,{x:depot.x,z:depot.z+1.5,hitCD:0});
 barnHP=100;raidAI(biter,1/60);check('barn bite',barnHP===100-(biter.black?22:14));
 barnHP=60;cash=110;buySupply('repair');check('repair',cash===0&&barnHP===100);
 cash=2300;buySupply('chick');buySupply('chick');
 P.hp=100;P.inv=1;weapon=5;guitar=true;holding=true;tauntLevel=2;shield=true;
 let deaths=0;
 for(let i=0;i<2750&&siege;i++){
  if(menu==='dead'){click('revive');deaths++;holding=true}
  if(tauntCD===0&&pigs.some(p=>!p.dead&&dist(p)<8))taunt();
  update(1/60)
 }
 log.push(['defended',barnHP,raidKills,deaths]);
 check('dawn',menu==='result'&&lastDefense.won&&nightWins===1&&day===3&&new Set(choices).size===3&&caches.length===4);
 check('reset health',pigs.filter(p=>!p.boss).every(p=>p.total===(p.black?150:80)));
 return log
})()
