(()=>{
 const log=[],check=(n,ok)=>{if(!ok)throw Error(n+' after '+JSON.stringify(log));log.push(n)};
 openMenu('mods');
 check('guitar mod row',buttons.some(b=>b.id==='guitarRigid'));
 closeMenu();
 cash=849;click('guitarRigid');check('needs guitar',!guitarRigid&&cash===849);
 cash=780;click('buyGuitar');check('buy guitar',guitar&&cash===0&&weapon===5);
 const target=pigs.find(p=>!p.dead&&!p.boss);
 for(const p of pigs)if(p!==target)p.dead=20;
 Object.assign(target,{x:0,z:5,hp:500,total:500,dead:0,stun:0,chase:0,sage:false,shell:false,kind:'',chill:0,flash:0});
 P.x=0;P.z=9;P.y=0;P.yaw=0;P.pitch=-.12;camera();boost=0;wins=0;riposte=0;
 weapon=5;attackTime=0;attack();
 check('base guitar',target.hp===444);
 cash=850;click('guitarRigid');check('guitar rigid price',guitarRigid&&cash===0);
 target.hp=500;target.chase=0;attackTime=0;attack();
 check('rigid guitar',target.hp===416);
 target.hp=500;target.chase=1;attackTime=0;attack();
 check('rigid taunted double',target.hp===332);
 target.hp=500;target.chase=0;target.x=0;target.z=5;target.dead=0;target.stun=0;target.shell=false;
 P.x=0;P.z=9;P.y=0;P.yaw=0;P.pitch=-.12;camera();boost=0;wins=0;riposte=0;
 guitarRigid=false;guitarSmashCD=0;attackTime=0;
 check('guitar smash base',guitarSmash()&&target.hp===320&&guitarSmashCD>0);
 target.hp=500;guitarSmash();check('smash cooldown',target.hp===500);
 guitarSmashCD=0;guitarRigid=true;target.hp=500;
 check('smash rigid',guitarSmash()&&target.hp===230);
 target.hp=500;target.chase=1;guitarSmashCD=0;
 check('smash ignores taunt double',guitarSmash()&&target.hp===230);
 target.hp=500;target.chase=0;target.z=4.5;guitarSmashCD=0;
 check('smash range',!guitarSmash()&&target.hp===500);
 target.z=5;target.hp=500;guitarSmashCD=0;attackTime=0;click('slam');
 check('smash C binding',target.hp===230);
 guitarSmashCD=2.4;skillTick(.5);check('smash cooldown ticks',Math.abs(guitarSmashCD-1.9)<1e-9);
 touch=true;resize();weapon=5;guitar=true;guitarSmashCD=0;hud();
 check('smash mobile button',buttons.some(b=>b.id==='guitarSmash'));
 return log
})()
