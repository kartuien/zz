// The HUD uses logical canvas pixels. Hit areas are registered through the
// same transform as the artwork, including on high-density touch screens.
function proHUD(u,m){
 const dark='#0a1727',glassA='#0b1b2be8',sky='#8bdbff',teal='#76f2cf',amber='#ffd168',muted='#c2d2e0',lavender='#dcafff';
 const safe=touch?max(9,min(W,H)*.025):m;
 let scale=min(touch?1.08:1.32,(W-2*safe)/501,(H-2*safe)/(touch?386:488));
 if(portrait)scale=min(scale,u);
 if((boss||parcel)&&!portrait&&W>=880*u)scale=min(scale,(W-2*safe-357*u-10)/505);
 const paths=proHUD.lines??=(Object.fromEntries(Object.entries({
  barn:'M-12 0 L-8 -8 0 -12 8 -8 12 0 M-10 -1 V10 H10 V-1 M-5 10 V0 H5 V10 M-5 0 L5 10 M5 0 L-5 10 M-1 -6 H1',
  shop:'M-10 2 V10 H10 V2 M-8 -10 H8 L12 -3 Q12 4 6 1 Q3 4 0 1 Q-3 4 -6 1 Q-12 4 -12 -3 Z M-4 10 V5 H4 V10',
  map:'M-11 -8 L-4 -11 4 -8 11 -11 V8 L4 11 -4 8 -11 11 Z M-4 -11 V8 M4 -8 V11',
  sound:'M-10 -4 H-6 L1 -10 V10 L-6 4 H-10 Z M5 -5 Q10 0 5 5 M9 -9 Q17 0 9 9',
  mute:'M-12 -4 H-7 L0 -10 V10 L-7 4 H-12 Z M5 -4 L12 4 M5 4 L12 -4',
  pause:'M-5 -8 V8 M5 -8 V8',
  quest:'M-7 11 V-11 M-7 -9 Q-3 -13 2 -10 Q7 -7 11 -10 L10 0 Q6 3 2 0 Q-3 -3 -7 0',
  adventure:'M0 -11 A11 11 0 1 0 0 11 A11 11 0 1 0 0 -11 M5 -5 L2 2 -5 5 -2 -2 Z',
  guard:'M-10 -7 L0 -11 10 -7 Q10 7 0 12 Q-10 7 -10 -7 Z M-4 -1 L-1 3 5 -4',
  dash:'M-10 -7 L-3 0 -10 7 M0 -9 L9 0 0 9',
  jump:'M-9 0 L0 -9 9 0 M0 -9 V6 M-9 10 H9',
  slam:'M-8 -4 L0 5 8 -4 M0 5 V-11 M-10 10 H10',
  climb:'M-8 -10 V10 M8 -10 V10 M-8 -6 H8 M-8 0 H8 M-8 6 H8',
  taunt:'M-5 7 V-7 L9 -10 V4 M-5 -3 L9 -6 M-5 7 A3.5 3 0 1 1 -12 7 A3.5 3 0 1 1 -5 7 M9 4 A3.5 3 0 1 1 2 4 A3.5 3 0 1 1 9 4',
  smash:'M1 -11 L9 -3 4 2 -4 -6 Z M0 -2 L-9 7 M9 5 L12 4 M6 8 L9 11 M3 10 V12',
  heart:'M0 10 C-19 -3 -7 -15 0 -7 C7 -15 19 -3 0 10 Z',
  coin:'M0 -10 A10 10 0 1 1 0 10 A10 10 0 1 1 0 -10 M0 -5 L3 0 0 5 -3 0 Z',
  meat:'M-6 -6 Q0 -13 8 -8 Q15 -2 7 4 Q0 10 -6 3 Z M-4 2 L-7 7 Q-9 12 -11 8 Q-15 4 -9 3 L-6 0 M6 -4 A2 2 0 1 1 2 -4 A2 2 0 1 1 6 -4',
  gas:'M-6 8 A6 6 0 0 1 -6 -4 A7 7 0 0 1 8 -3 A6 6 0 0 1 6 8 Z M-2 2 L3 -1 M-1 -3 L3 3',
  arrow:'M-3 -5 L2 0 -3 5',
  lock:'M-7 -1 H7 V10 H-7 Z M-5 -1 V-5 A5 5 0 0 1 5 -5 V-1'
 }).map(([id,d])=>[id,new Path2D(d)])));
 function glyph(id,x,y,k,c,stroke=2.28){
  at(x,y,k,()=>{
   C.lineWidth=stroke;C.lineJoin=C.lineCap='round';C.strokeStyle=c;
   if(id==='heart'){C.fillStyle=c;C.fill(paths[id])}
   C.stroke(paths[id])
  })
 }
 function panel(x,y,w,h,bg=glassA,edge='#d4eeff47',r=12){
  rect(x,y+2,w,h,'#0313243a',r);rect(x,y,w,h,bg,r,1.1,edge)
 }
 function type(s,x,y,sz,col=white,align='left',maxWidth=Infinity){
  C.font='700 '+sz+'px "Microsoft YaHei","PingFang SC",system-ui,sans-serif';
  C.textAlign=align;C.textBaseline='middle';C.fillStyle=col;
  if(maxWidth===Infinity)C.fillText(s,x,y);else C.fillText(s,x,y,maxWidth)
 }
 function key(t,x,y,w=21,h=20){
  rect(x,y-h/2,w,h,'#adcfe128',5,.9,'#c7e9ff70');
  type(t,x+w/2,y+.4,13,white,'center')
 }
 function track(x,y,w,h,p,c){
  rect(x,y,w,h,'#04111e',h/2);if(p>0)rect(x,y,w*min(1,p),h,c,h/2)
 }
 const down=P.y>0&&!airJumps,hot=weather!==5&&weapon===5&&crowdHeat===4;
 const guitarMode=weapon===5&&guitar&&weather!==5;
 const dashLocked=lockDash>0,boostName=modRide(2)?'氮气':'冲刺';
 const leftMeta=job?.race?'跑步猪 '+job.k+'/19  ·  距你 '+round(dist(job.runner))+' 米':weather?skies[weather]+'  '+Math.ceil(weatherLeft)+' 秒'+(weather===5?'   '+(squeal>0?'猪叫 '+squeal.toFixed(1):touch?'猪叫就绪':'左键猪叫'):''):'';
 const rightMeta=lockDash?'禁冲刺 '+lockDash.toFixed(1)+' 秒':meeting?'跳出会议桌！':broom?'扫帚追杀 '+Math.ceil(broom.left)+' 秒':sprainLeft>0?'崴脚减速 '+sprainLeft.toFixed(1)+' 秒':relic===2?'无规则跑鞋 · '+floor(shoeMeters)+'/24 米':relic?relics[relic][0]+(relic===1?' '+Math.ceil(belch)+' 秒':''):'';
 // Left rail: resources, objective and two linked destinations.
 at(safe,safe,scale,()=>{
  panel(0,0,250,65);
  const hp=clamp(P.hp/100,0,1),life=hp>.31?'#ff6972':'#ff484b';
  glyph('heart',22,17,.82,life);track(43,13,124,9,hp,life);
  type(Math.ceil(P.hp)+' / 100',237,17.5,15,white,'right',65);
  if(shield)track(43,24,124,3,1-shieldDelay/15,sky);
  glyph('coin',22,46,.89,amber);type(String(cash),40,46,17,amber,'left',77);
  rect(119,37,1,18,'#7697a95c');
  glyph('meat',139,46,.84,'#ff9d8e');type(String(meat),155,46,17,white,'left',shoes?54:78);
  if(shoes){disk(227,46,13,fastShoes?'#48dacf':'#44627a');icon('shoe',227,46,21)}
  const activeQuest=missions[level],hue=siege?teal:amber;
  panel(0,72,250,56,'#0d1e2cd9');
  glyph(siege?'barn':'quest',22,90,.72,hue);
  type(siege?'谷仓防线':activeQuest[0],39,90,16,hue,'left',113);
  if(!touch&&!siege)key('Q',156,90);
  type(siege?barnHP+' / '+barnMax:progress+' / '+activeQuest[2],237,90,15,white,'right',siege?86:54);
  type(siege?'击退 '+raidKills+' 只 · 每 5 只修复 18':activeQuest[1],14,111,14,muted,'left',222);
  track(12,122,226,3,siege?barnHP/barnMax:progress/activeQuest[2],siege&&barnHP<barnMax*.55?'#ff7365':hue);
  button(siege?'supply':'quest',0,71,250,58);
  const visitName=nearTiger()&&!job?'进车铺':'农场',gearName=mutation?gasNames[mutation]:ride>=0?garage[ride][0]:gasNames[0];
  for(const [j,id,title,line,color] of [[0,'visit',visitName,gearName+'  '+food+'/3',teal],[1,'adventure','冒险',vault?'撤回地面':'下井挑战',stars===5?'#ff8471':lavender]]){
   const x=j*128;
   panel(x,135,122,46,j?'#221b38e3':'#0b292fea',color+'7a',10);
   glyph(j?'adventure':'barn',x+19,157,.79,color);
   type(title,x+36,149,16,color);
   type(line,x+36,168,13,white,'left',82);
   if(touch)glyph('arrow',x+106,149,.82,muted);else key(j?'H':'V',x+95,150,18,16);
   button(id,x,133,122,50)
  }
  if(leftMeta&&!portrait){panel(0,189,250,29,'#171c36cd');type(leftMeta,125,203.5,14,white,'center',234)}
 });
 const warning=!siege&&remaining<=16,sec=max(0,Math.ceil(remaining)),hue=siege?sky:warning?'#ffa979':amber;
 const nearTower=!vault&&(onTower||dist({x:-4,z:-8})<4);
 const recallNow=!vault&&!nearTower&&(siege||warning)&&!recallUsed;
 // Right rail: exploration tools and a single contextual action.
 at(W-safe,safe,scale,()=>{
  panel(-232,0,120,46,amber,'#ffefbb');
  glyph('shop',-212,23,.83,dark);type('商店',-193,24,18,dark);
  if(touch)glyph('arrow',-129,23,1,dark);else{rect(-140,13,20,20,'#17293c1f',5);type('E',-130,23,14,dark,'center')}
  button('shop',-232,0,120,47);
  for(const [x,id,ico] of [[-103,'sound',sound?'sound':'mute'],[-47,'pause','pause']]){
   panel(x,0,47,46);glyph(ico,x+23.5,23,.9,white,id==='sound'?2.35:4.7);button(id,x-1,0,49,47)
  }
  panel(-232,54,232,68);
  if(vault){
   let q=null,count=0;
   for(const p of pigs)if(!p.dead){count++;if(!q||dist(p)<dist(q))q=p}
   type('地下 '+vault.wave+' / 3',-218,74,18,teal);
   type(Math.ceil(vault.left)+' 秒',-14,74,18,white,'right');
   type('变异猪 × '+count,-218,102,16,muted);
   if(q)at(-31,101,1,()=>poly(amber,0,-11,8,9,0,5,-8,9),wrap(atan2(q.x-P.x,P.z-q.z)-P.yaw))
  }else{
   disk(-211,74,7,hue);if(siege)disk(-207,70,6,navy);
   type('第 '+day+(siege?' 夜':' 天'),-196,74,15,hue,'left',62);
   type(floor(sec/60)+':'+String(sec%60).padStart(2,'0'),-128,74,17,white);
   rect(-73,62,64,25,'#384f67',7);
   if(touch)glyph('map',-59,74,.62,sky);else type('G',-59,74,13,sky,'center');
   type('地图',-46,74,14,white);
   const target=routeTarget()||((siege||warning)?depot:closestChest());
   const title=job?(job.race?'打卡 '+job.i+'/19':'无伤快递'):drainGPS?'下水道':gps?'吼吼虎':siege?'保卫谷仓':warning?'夜袭将至':P.z< -70?'北山':P.z>70?'沙丘球场':regions[zone(P.x,P.z)];
   type(title,-218,103,15,muted,'left',93);
   if(target){
    at(-114,103,.86,()=>poly(hue,0,-11,8,9,0,5,-8,9),wrap(atan2(target.x-P.x,P.z-target.z)-P.yaw));
    type((job?(job.race?'金环 ':'收件点 '):drainGPS?'井盖 ':gps?'车铺 ':siege||warning?'谷仓 ':'宝箱 ')+round(dist(target))+' m',-11,103,15,hue,'right',88)
   }else type(events[eventId][0],-11,103,15,hue,'right',105);
   button('atlas',-232,53,232,70)
  }
  if(nearTower||recallNow){
   panel(-163,130,163,44,nearTower?amber:teal,'#ffffff86',11);
   glyph(nearTower?'climb':'barn',-142,152,.76,dark);
   type((touch?'':nearTower?'T  ':'B  ')+(nearTower?onTower?'下塔':'登箭塔':'回到谷仓'),-75,152,17,dark,'center');
   button(nearTower?'climb':'recall',-163,129,163,47)
  }
  if(rightMeta&&!portrait){
   const t=nearTower||recallNow?181:130;
   panel(-232,t,232,29,'#301d28df');
   type(rightMeta,-116,t+14.5,14,'#ffdc9d','center',214)
  }
 });
 if(portrait&&(leftMeta||rightMeta)){
  const meta=[leftMeta,rightMeta].filter(Boolean).join('   ·   '),y=safe+scale*(boss||parcel?284:189);
  at(W/2,y,scale,()=>{panel(-215,0,430,32);type(meta,0,16,16,amber,'center',410)})
 }
 if(W-2*safe>873*scale&&!portrait)at(W/2,safe+6,min(scale,u),compass);

 // The centre strip resizes to keep every owned weapon reachable.
 const entries=[0,1,2,3,4,5];
 for(let i=6;i<arsenal.length;i++)if(owned(i))entries.push(i);
 if(!touch)entries.push(-1);
 const count=entries.length;
 function belt(x,y,width,cap){
  if(weather===5)return;
  const d=min(cap,width/count),k=d/61;
  at(x,y,k,()=>{
   const w=count*61;
   panel(-w*.5-3,-62,w+6,65,'#081727be','#bedaf952',14);
   entries.forEach((j,i)=>{
    const left=61*i-w/2+3,sel=j===-1?food===3:j===weapon,locked=j>=0&&!owned(j),id=j<0?'gas':arsenal[j].id;
    rect(left,-56,55,53,sel?'#456252':locked?'#16263a':'#293d54',10,sel?2.3:1,sel?teal:'#b0d9ff30');
    if(sel)rect(left+12,-5,31,3,teal,2);
    C.save();C.globalAlpha=locked?.43:1;
    if(j===-1)icon('fart',left+29,-35,33);else icon(id,left+28,-31,38);
    C.restore();
    if(locked){disk(left+45,-14,9,dark);glyph('lock',left+45,-14,.55,muted)}
    if(j===-1||j===7||j===2&&(gun||ammo)){
     const qty=j===7?arrows:ammo;
     rect(left+8,-21,36,16,dark,5);
     type(j===-1?food+'/3':qty>999?'999+':String(qty),left+26,-13,13,j===-1||qty?amber:'#ff9788','center')
    }
    if(!touch){rect(left-1,-58,18,18,sel?teal:dark,5);type(j===-1?'F':String((j+1)%10),left+8,-49,13,sel?dark:white,'center')}
    button(id,left-2,-59,59,59)
   })
  })
 }
 if(!touch){
  const k=min(1.26,W/1190,H/640),room=W-2*safe;
  const wide=k>.64&&room>980*k;
  if(wide){
   const hotkey=(x,y,keyName,title,keyWidth=27,c=white,id=null,w=123)=>{
    key(keyName,x,y,keyWidth,22);type(title,x+keyWidth+7,y,14,c,'left',w-keyWidth-11);
    if(id)button(id,x-1,y-15,w,30)
   };
   at(safe,H-safe-75*k,k,()=>{
    panel(0,0,227,75,'#0a1b2bcd');
    hotkey(10,21,'WASD','移动',50);hotkey(115,21,'空格','二段跳',42);
    hotkey(10,54,'左键',weapon===7?'拉弓':'攻击',45);
    hotkey(115,54,'Y','箱根',27,teal,'pure',102)
   });
   at(W-safe-275*k,H-safe-75*k,k,()=>{
    panel(0,0,275,75,'#0a1b2bcd');
    hotkey(10,21,'R',guardCD>0?'格挡 '+guardCD.toFixed(1):'格挡',26,teal,'guard');
    hotkey(145,21,'X',tauntCD>0?'电摇 '+tauntCD.toFixed(1):'电摇',26,lavender,'taunt');
    hotkey(10,54,'Shift',dashLocked?'禁止':dashCD>0?'冲刺 '+dashCD.toFixed(1):boostName,45,sky,'dash');
    const smash=guitarMode&&P.y===0,cd=smash?guitarSmashCD:slamCD;
    hotkey(145,54,'C',(smash?'重击':'下砸')+(cd>0?' '+cd.toFixed(1):''),26,amber,'slam')
   })
  }
  belt(wide?W/2-24*k:W/2,H-safe,room-(wide?544*k:10),min(78,max(50,64*u)));
  return
 }
 // Right-hand thumb cluster and a separate movement pad.
 const k=min(1.22,W/(portrait?415:660),H/403);
 const r=min(W*.114,H*.138,76),x=safe+r+10,y=H-safe-r-12;
 disk(x,y,r,'#07172f60',2,'#d2eeffd0');
 for(let i=0;i<4;i++)at(x,y,1,()=>poly('#e0f8ffad',-5,-r*.74,0,-r*.86,5,-r*.74),i*PI/2);
 const xx=x+stick.x*r*.62,yy=y+stick.y*r*.62;
 disk(xx,yy,r*.436,'#d9f4ff5c',1.8,'#e2faff');disk(xx,yy,r*.322,'#d9f4ff52');
 button('move',0,y-r-10,x+r+9,H-y+r+10);
 at(W-safe,H-safe,k,()=>{
  function skill(id,title,ico,x,y,r,color,cd=0){
   disk(x,y+3,r,'#08152c5c');disk(x,y,r,'#0b1a30de',2,cd>0?'#bfd0dd96':color);
   if(cd>0)type(cd.toFixed(1),x,y,18,white,'center');
   else{
    glyph(ico,x,y-8,.853,color,2.6);
    type(title,x,y+12.3,14,white,'center')
   }
   button(id,x-r,y-r,2*r,2*r)
  }
  const active=shooting||holding;
  disk(-55,-61,51,'#0b1926a8',2,hot?'#ff86da':amber);
  disk(-55,-61,46,hot?'#973584ed':active?'#b07c3cdc':'#152841e8',1,'#ffedc195');
  icon(weather===5?'pig':arsenal[weapon].id,-55,-71,47);
  type(weather===5?(squeal>0?squeal.toFixed(1):'猪叫'):hot?'蹦迪':weapon===7?drawPower>=0?'松手':'拉弓':'攻击',-55,-37,17,white,'center');
  button('attack',-107,-113,104,104);
  skill('jump',down?'下砸':P.y>0?'再跳':'跳跃',down?'slam':'jump',-145,-34,32,white,down?slamCD:0);
  skill('dash',dashLocked?'禁止':boostName,'dash',-142,-106,33,sky,dashLocked?0:dashCD);
  skill('guard','格挡','guard',-213,-67,29,teal,guardCD);
  skill('taunt','电摇','taunt',-119,-177,29,lavender,tauntCD);
  skill('gas','屁 '+food+'/3','gas',-40,-159,34,food===3?'#ccff69':white);
  if(guitarMode)skill('guitarSmash',hot?'砸场':'重击','smash',-213,-138,29,hot?amber:'#ffb08d',guitarSmashCD)
 });
 const first=x+r+22,last=W-safe-253*k;
 if(!portrait&&last-first>=count*32)belt((first+last)/2,H-safe-3,last-first,54*k);
 else if(portrait)belt(W/2,H-safe-218*k,W-2*safe-6,55*k);
 else belt((first+last)/2,H-safe-3,last-first,47*k)
}
