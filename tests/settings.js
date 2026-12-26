(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n+' after '+JSON.stringify(log));log.push(n)};
 check('default settings',settings.maxElites===3&&settings.bossDmgGrowth===5&&settings.bossHpGrowth===20&&settings.bossSpeedGrowth===10&&settings.deathKeep===50&&settings.deathDrop===false&&settings.deathDropGear===false&&settings.difficulty===1);
 const d0=deathCount,pig0=pigs.find(p=>!p.dead&&!p.boss),before=pig0.total;
 menu='';P.inv=0;P.hp=1;cash=101;
 settings.deathDrop=true;settings.deathKeep=50;
 hurt(999);
 check('death log',deathCount===d0+1&&deathLog[0].kills===kills&&deathLog[0].at>0&&deathLog[0].lost===50&&deathLog[0].elapsed>=0&&menu==='dead');
 check('coin drop',cash===51);
 click('revive');
 openMenu('settings');
 click('diff2');
 check('difficulty',settings.difficulty===2&&difficultyOf().damage===1.25&&difficultyOf().hp===1.3&&pig0.total===round(before*1.3));
 click('opt:maxElites:-1');click('opt:maxElites:-1');click('opt:maxElites:-1');click('opt:maxElites:-1');
 check('elite zero',settings.maxElites===0);
 nextElite=.01;skillTick(.02);
 check('no elites at zero',elites.length===0);
 click('opt:maxElites:1');click('opt:maxElites:1');
 check('elite two',settings.maxElites===2);
 nextElite=.01;skillTick(.02);nextElite=.01;skillTick(.02);nextElite=.01;skillTick(.02);
 check('elite cap',elites.length===2&&elites.every(e=>e.elite));
 click('opt:bossDmgGrowth:1');click('opt:bossHpGrowth:1');click('opt:bossHpGrowth:1');click('opt:bossSpeedGrowth:-1');
 check('growth buttons',settings.bossDmgGrowth===10&&settings.bossHpGrowth===30&&settings.bossSpeedGrowth===5);
 click('diff1');
 const st=bossStats(2,false);
 check('boss growth settings',st.hp===round(1150*1.3)&&Math.abs(st.damage-1.1)<1e-9&&Math.abs(st.speed-1.05)<1e-9);
 click('deathDrop');check('drop off',settings.deathDrop===false);
 click('deathDrop');check('drop on',settings.deathDrop===true);
 click('opt:deathKeep:-1');check('keep step',settings.deathKeep===45);
 click('deathDropGear');check('gear drop toggle',settings.deathDropGear===true);
 closeMenu();
 shoes=true;
 const gd=deathCount;P.inv=0;P.hp=1;hurt(999);
 check('gear drop',!shoes&&lastDeathGear==='阿迪跑鞋'&&deathLog[0].gear==='阿迪跑鞋'&&deathCount===gd+1&&menu==='dead');
 click('revive');
 const d1=deathCount;
 for(let i=0;i<6;i++){P.inv=0;P.hp=1;hurt(999);click('revive')}
 check('death count',deathCount===d1+6&&deathLog.length>=6);
 const saved=JSON.parse(localStorage.getItem('pigSettings'));
 check('saved settings',saved.difficulty===1&&saved.maxElites===2&&saved.bossHpGrowth===30&&saved.bossDmgGrowth===10&&saved.bossSpeedGrowth===5&&saved.deathDrop===true&&saved.deathDropGear===true&&saved.deathKeep===45);
 check('saved deaths',JSON.parse(localStorage.getItem('pigDeaths')).count===deathCount);
 openMenu('settings');
 check('settings buttons',buttons.some(b=>b.id==='deaths')&&buttons.some(b=>b.id==='opt:maxElites:1')&&buttons.some(b=>b.id==='diff3')&&buttons.some(b=>b.id==='deathDropGear'));
 openMenu('deaths');
 check('death page buttons',buttons.some(b=>b.id==='backSettings')&&buttons.some(b=>b.id==='deathNext'));
 click('backSettings');check('back to settings',menu==='settings');
 openMenu('deaths');
 return log
})()
