(()=>{
 const log=[],check=(n,v)=>{if(!v)throw Error(n);log.push(n)};
 P.x=0;P.z=9;P.y=P.yaw=0;P.pitch=-.12;camera();
 for(let p of pigs)p.dead=20;
 let t=pigs[0];Object.assign(t,{x:0,z:5.4,hp:600,dead:0,shell:true,kind:'pan'});
 for(let i=0;i<3;i++){attackTime=0;attack()}
 check('combo',!t.shell&&cutStep===2&&t.hp===383&&impactPause>0);
 cutTime=cutWindow=bladeShake=impactPause=0;tauntCD=0;taunt();
 check('emoji',t.surprise>0&&['这还骂我！呜呜呜','你扎啤吧'].includes(t.comeback));
 let d=dist(t);updatePig(t,.7);updatePig(t,.08);check('chase',dist(t)<d&&t.hp===383);
 let b=pigs[2];Object.assign(b,{x:-4,z:7,hp:150,dead:0});
 selectWeapon(5);attack();
 check('guitar combo',t.hp===271&&b.hp===94&&lyric>1&&strum>0);
 nextElite=.01;skillTick(.02);
 let e=elites[0];
 check('random elite',e&&e.hp===378&&dist(e)>9);
 P.hp=100;P.inv=guard=0;
 Object.assign(e,{x:.4,z:8,hitCD:0});eliteAI(e,1/60);
 check('collision',P.hp===52);
 P.inv=0;P.y=2;e.hitCD=0;eliteAI(e,.01);check('jump',P.hp===52);
 P.hp=100;P.y=0;e.turnIn=0;updatePig(e,.02);
 check('sing and run',e.beat>0&&e.pace>12);
 Object.assign(e,{x:0,z:2,a:.2,flash:0,walk:1});
 Object.assign(t,{x:3,z:2,a:-.65,flash:0,chase:0,surprise:0,total:600});
 Object.assign(b,{x:-3,z:3,a:.35,flash:0});
 P.hurt=0;lyric=strum=shimmy=rantTime=0;selectWeapon(4);
 labels=[];effects=[];noticeTime=0;attackTime=0;
 nextElite=.01;const before=elites.length;skillTick(.02);
 check('multiple elites',elites.length===before+1&&elites[before].elite&&pigs.includes(elites[before]));
 return log
})()

