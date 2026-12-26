(()=>{
 const check=[],test=(n,v)=>{check.push([n,!!v]);if(!v)throw Error(n+' failed '+JSON.stringify(check))};
 const sim=sec=>{for(let t=0;t<sec;t+=1/60)update(1/60)};
 touch=true;eventId=0;menu='';active=true;P.yaw=-.24;keys.KeyW=true;holding=true;sim(1.4);clearInputs();
 test('fist chase',weapon===0&&!blade&&!gun&&!club&&kills>=1&&meat>=1);
 const old=P.hp;let b=pigs.find(p=>p.black);
 Object.assign(b,{x:P.x+3,z:P.z,mode:'',cd:0});sim(.25);test('warn',b.mode==='warn');sim(.99);test('hurt',P.hp<old);
 for(let i=0;i<3;i++){Object.assign(snacks[i],{x:P.x,z:P.z,dead:0});sim(.04)}
 test('burgers',food===3);let enemy=pigs[1];Object.assign(enemy,{x:P.x+1.9,z:P.z});fart();test('aoe',enemy.dead&&food===0);sim(1.06);test('fly',P.y>12);sim(1.45);test('land',P.y===0);
 for(let p of pigs.slice(6,13))damage(p,200,1);
 openMenu('shop');click('sell');test('payout',cash>=195&&meat===0);cash+=500;click('buyGun');click('buyShoes');test('equipment',weapon===2&&shoes&&gun&&cash>=75);
 menu='';Object.assign(P,{x:0,z:9,yaw:0,pitch:-.14,y:0});camera();let pig=pigs[3];Object.assign(pig,{x:0,z:1,hp:80,dead:0});attackTime=0;attack();test('projectile',bullets.length===1);for(let j=0;j<30;j++)updateShots(.016);test('splash',pig.hp<80&&puddles.length>0);
 openMenu('dead');click('revive');test('revive',P.hp===100&&gun&&shoes);
 return check
})()
