(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n+' after '+JSON.stringify(log));log.push(n)};
 openMenu('mods');
 check('mod rows',buttons.some(b=>b.id==='gunAmp')&&buttons.some(b=>b.id==='gunOver')&&buttons.some(b=>b.id==='lightning'));
 closeMenu();
 cash=249;click('buyGun');check('gun price gate',!gun&&cash===249);
 cash=250;click('buyGun');check('gun price',gun&&cash===0&&weapon===2);
 cash=849;click('gunOver');check('overload prerequisite',!gunOver&&cash===849);
 cash=850;click('gunOver');check('overload needs amp',!gunOver&&cash===850);
 cash=249;click('gunAmp');check('amp price gate',!gunAmp&&cash===249);
 cash=250;click('gunAmp');check('amp buy',gunAmp&&!gunOver&&cash===0);
 cash=849;click('gunOver');check('overload price gate',!gunOver&&cash===849);
 cash=850;click('gunOver');check('overload buy',gunOver&&gunAmp&&cash===0);
 const b=gunTiers[0],a=gunTiers[1],o=gunTiers[2];
 check('tier stats',b.center===60&&b.splash===28&&b.blast===2.6&&b.puddle===1.4&&a.center===80&&a.splash===38&&a.blast===3.15&&a.puddle===1.7&&o.center===120&&o.splash===57&&o.cost===2&&Math.abs(o.blast-3.15*1.5)<1e-9&&Math.abs(o.core-1.46*1.5)<1e-9&&Math.abs(o.puddle-1.7*1.5)<1e-9&&o.delay<.37);
 const target=pigs.find(p=>!p.dead&&!p.boss);
 for(const p of pigs)if(p!==target)p.dead=20;
 Object.assign(target,{x:0,z:5,hp:500,total:500,dead:0,stun:0,chase:0,sage:false,shell:false,kind:'',chill:0,flash:0});
 P.x=0;P.z=9;P.y=0;P.yaw=0;P.pitch=-.12;camera();boost=0;wins=0;riposte=0;
 gunAmp=false;gunOver=false;
 splat({x:0,y:height(0,5)+.1,z:5,gun:b});check('base blast',target.hp===440&&puddles.at(-1).r===1.4);
 target.hp=500;gunAmp=true;
 splat({x:0,y:height(0,5)+.1,z:5,gun:a});check('amp blast',target.hp===420&&puddles.at(-1).r===1.7);
 target.hp=500;gunAmp=true;gunOver=true;
 splat({x:0,y:height(0,5)+.1,z:5,gun:o});check('overload blast',target.hp===380&&puddles.at(-1).r===2.55);
 weapon=2;menu='';ammo=3;attackTime=0;bullets=[];attack();
 check('overload shot',ammo===1&&bullets.length===1&&bullets[0].gun===gunTiers[2]&&attackTime===.25);
 ammo=1;attackTime=0;bullets=[];attack();
 check('overload needs two ammo',ammo===1&&bullets.length===0&&attackTime>0);
 return log
})()
