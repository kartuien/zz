// Advanced animal meshes use the caller's existing body and head transforms.
function proPigBody(p,walk,skin,pink,hoof){
 const near=!lod,coat=p.black?'66576d':p.mutant?'67ec96':p.boss||p.elite?pink:'ffc0b9';
 ball(0,.87,-.15,.792,.684,1.034,skin,0,-.045,0,.072);
 ball(0,.615,.006,.692,.477,.83,coat,0,-.055,0,.05);
 for(let i of [-1,1])for(let j of [-1,1]){
  const a=walk*i*j,foot=.556*j+.316*a,h=max(0,a)*.12,bend=.36*a;
  const [X,,Z]=point(i*.42,0,foot);
  shadow(X,Z,.252*p.size,.298*p.size);
  if(near)ball(.477*i,.718,.464*j+.078*a,.267,.377,.326,skin,0,-bend,1,.048);
  ball(.432*i,.406+.41*h,.534*j+.173*a,.202,.323,.194,skin,0,-.61*a,1,.06);
  if(p.runner){
   const color=p.jersey||'1fb7d2';
   ball(i*.431,.156+h,foot,.195,.128,.27,color,0,-bend,3,.1);
   ball(i*.431,.059+h,foot+.025,.207,.055,.284,'fff6cd',0,-bend,7,.11);
   if(near)ball(i*.612,.156+h,foot,.022,.046,.161,'fff7c6',0,-.24-bend,4);
  }else if(near){
   for(let toe of [-1,1])ball(i*.425+toe*.084,.109+h,foot+.025,.085,.107,.19,hoof,.03*toe,-bend,7,.19,toe*.13);
   ball(.425*i,.204+h,foot-.052,.176,.094,.132,hoof,0,-bend,1,.1)
  }else ball(i*.425,.124+h,foot,.181,.124,.197,hoof,0,-bend,7,.2)
 }
 if(p.black&&!p.boss){
  for(let i=-3;i<=2;i++)ball(0,1.47-i*i*.026,i*.225-.174,.145,.313,.195,'302839',0,-.57,2,.086)
 }else if(near&&!p.mutant&&!p.boss&&!p.elite){
  // Flattened freckles following the flank curvature.
  for(let side of [-1,1]){
   ball(.728*side,1.11,-.258,.034,.116,.151,'e87487',-.43*side,0,1,.04,.08*side);
   ball(.668*side,1.085,-.607,.023,.076,.093,'f3848c',-.37*side,0,1,.04,.39*side);
   ball(.617*side,1.269,-.354,.018,.051,.076,'ffc6bd',-.73*side,0,4,.04,.21*side)
  }
 }
 const segments=near?15:8;
 for(let j=0;j<segments;j++){
  let k=j/segments,a=k*7.35,r=.148-k*.092;
  ball(-.055+r*cos(a)+walk*.05*k,1.027+r*sin(a),-1.139-.308*k,.054,.067,.053,p.black?'735e79':'ff8491',a,0,4,.11)
 }
 if(p.archer){
  // Leather quiver, bronze rim and feathered spare bolts.
  ball(-.61,1.16,-.59,.199,.537,.211,'5d3221',.27,-.19,7);
  ball(-.741,1.591,-.679,.223,.054,.227,'eda449',.27,-.19,7,.32);
  for(let i=-1;i<=1;i++){
   let x=-.78+i*.104,y=1.78-.055*i;
   ball(x,y,-.712,.025,.266,.026,'ffa952',.238-i*.111,-.19,4);
   ball(x-.047,y+.185,-.743,.062,.13,.049,i?'ffe3bd':'18dbca',.238-i*.111,-.19,4)
  }
 }
}
function proPigFace(p,walk,skin,pink,idle){
 const near=!lod,dark=p.black,tough=dark||siege||p.chase>0||p.aim>0;
 const blink=p.surprise>0?1.14:sin(time*1.84+p.phase)>.996?.1:1;
 const earColor=dark?'a25575':p.mutant?'26ad98':'e95776';
 ball(0,1.063,0,.768,.697,.72,pink,0,0,0,.089);
 if(p.runner)ball(0,1.465,0,.761,.1,.653,p.jersey||'1fb7d2',0,0,3,.19);
 for(let i of [-1,1]){
  const flip=-i*((p.sage?1.04:.73)+.045*idle+walk*.121);
  ball(i*.571,1.564,-.091,.242,.434,.182,skin,flip,-.105,2,.086);
  ball(i*.608,1.611,.028,.162,.308,.095,earColor,flip,-.118,2,.04);
  if(near)ball(i*.609,1.549,.09,.103,.146,.047,dark?'ce7091':'ff8590',flip,-.18,6,.055);
  ball(i*.435,.936,.439,.288,.25,.205,pink,0,0,1,.062,i*.62);
  if(!dark){
   ball(i*.494,1.002,.61,.131,.059,.033,'fd7181',.09*i,0,1,.06,i*.5);
   if(near)for(let n=-1;n<=1;n++)ball(i*(.494+.043*n),1.015-.009*n*n,.638-.025*n,.012,.011,.012,'c95063',0,0,4);
  }
  let iris=p.sage?'35fbf3':tough?'ec4928':'784236';
  if(!(p.elite||p.cop==='swat')){
   ball(i*.334,1.207,.626,.139,.17*blink,.071,'fff5de',0,0,1,.28,i*.437);
   ball(i*.319,1.209,.678,.112,.145*blink,.053,iris,0,0,1,.34,i*.428);
   ball(i*.316,1.218,.703,.089,.112*blink,.042,p.sage?'135a8a':'2e1926',0,0,1,.23,i*.413);
   if(blink>.2){
    ball(i*.309-.028,1.269,.738,.032,.039,.022,'fffbee',0,0,1,.7);
    if(near)ball(i*.305+.032,1.178,.738,.016,.017,.013,'ffe0bd',0,0,4)
   }
  }
  if(!p.manager){
   const worried=p.surprise>0,tilt=i*(worried?-.44:tough?.39:.18);
   ball(i*.341,worried?1.48:tough?1.351:1.424,tough?.637:.532,tough?.185:.11,tough?.054:.03,.043,dark?'261e2f':'aa5152',tilt,.12,1,.074,i*.48)
  }
  if(dark&&!p.boss){
   ball(i*.403,.875,.694,.092,.213,.092,'f7d29e',-i*.32,.47,2,.19);
   ball(i*.437,.985,.768,.063,.153,.063,'fff0d8',i*.065,.16,2,.29)
  }
 }
 if(near&&!p.sage&&!p.manager&&!p.archer&&!p.hat&&!p.shell&&!p.cop&&!p.worker&&!p.runner&&!p.elite&&!p.mutant){
  for(let i=0;i<3;i++)ball(-.151+.122*i,1.735+.034*cos(i*1.7),.101,.091,.175-i*.024,.113,skin,.81-i*.18,-.3,6,.09)
 }
 hats(p);
 let open=abs(walk)*.075;
 ball(0,.742,.632,.183,.101+open,.078,'602139',0,0,1,.03);
 ball(0,.683-open,.69,.105,.047,.027,'ff6678',0,0,1,.225);
 ball(0,.971,.718,.334,.229,.216,dark?'965d77':'f47584',0,-.064,0,.14);
 ball(0,.976,.869,.327,.202,.121,dark?'cd899c':'ff9aa2',0,0,0,.22);
 for(let i of [-1,1]){
  ball(i*.13,.979,.97,.072,.095,.028,dark?'6b3349':'c74e65',-i*.127,0,1,.061,i*.192);
  ball(i*.13,.993,.982,.052,.069,.021,dark?'311a30':'75253b',-i*.135,0,1,.048,i*.192);
  if(near)ball(i*.13,.878,.959,.039,.011,.011,'ffb7bd',0,0,4)
 }
 if(near)ball(-.045,1.127,.949,.062,.016,.018,'ffd1c7',.087,0,1,.45)
}
function proArcher(p){
 const flash=p.aim>0,draw=flash?clamp(1-p.aim/.86,0,1):0;
 const lamp=flash?'ff3318':'ffca47';
 ball(0,1.57,.012,.799,.137,.682,'0c6369',0,0,3,.05);
 ball(0,1.625,.016,.803,.049,.685,'159b96',0,0,3,.11);
 box(0,1.55,.698,.31,.31,.073,'e8aa46',PI/4);
 box(0,1.55,.745,.209,.209,.05,'1a3340',PI/4);
 ball(0,1.55,.792,.092,.092,.055,lamp,0,0,1,1.45);
 box(0,.595,1.24,.236,.167,1.1,'542f26');
 box(0,.639,1.307,.157,.091,.93,'b35a31');
 box(0,.579,1.74,.255,.175,.091,'ffc069');
 for(let j of [-1,1]){
  ball(.53*j,.603,1.39,.603,.066,.077,'814122',0,0,7,.13,.267*j);
  ball(.53*j,.655,1.39,.597,.034,.068,'ffc558',0,0,7,.29,.267*j);
  ball(1.065*j,.618,1.243,.066,.094,.106,'194250',0,0,7,.25);
  const dz=.304*draw;
  ball(.532*j,.68,1.243-.5*dz,hypot(.535,dz*.5),.015,.019,'fff1db',0,0,7,.19,-j*atan2(dz,1.065))
 }
 if(flash||p.cd<1){
  box(0,.72,1.669-.304*draw,.056,.057,.874,'f5c593');
  ball(0,.721,2.102-.304*draw,.084,.081,.18,lamp,0,PI/2,2,1.28)
 }
}

// The same seed draws as tree() keep terrain, spawn and block coordinates stable.
function proTree(x,z,s,pine=false,inside=false){
 const y=ground(x,z),angle=rand(-.21,.21),toneScale=pine?1:rand(.85,1.06);
 local(x,y,z,angle,s);
 if(!inside){
  ball(0,1.42,0,.334,1.86,.33,'75412c',0,0,7,.037);
  if(pine){
   for(let i=0;i<4;i++){
    let r=1.57-.275*i;
    ball(0,2.19+i*.86,0,r,1.56-i*.14,r,['1b5144','1e7650','319452','64ae49'][i],0,0,6,.016)
   }
  }else{
   for(let i=0;i<5;i++){
    let a=i*2.4;
    ball(.976*cos(a),3.13+.35*sin(i),.972*sin(a),1.593,1.345,1.426,shade(i%2?'81be33':'458e32',toneScale),.16*cos(a),0,1,.03)
   }
   ball(.12,4.18,-.227,1.855,1.43,1.928,'91c942',0,0,1,.03)
  }
  origin=null;return
 }
 blocks.push([x,z,.4*s,.4*s]);
 // Shoulder roots emerge from the ground and merge into a tapered bark mesh.
 const bark=['703b28','884329','663624','a25c31','8e4926','753d29'];
 function trunk(j,v){
  const a=j*PI/6,h=[-.32,.19,1.42,2.6,3.3][v],r=[.54,.424,.326,.289,.162][v]*(1+.082*cos(17*j));
  return point(r*cos(a)+.045*sin(1.92*h),h,r*sin(a)+.08*cos(h))
 }
 for(let j=0;j<12;j++){
  for(let i=0;i<4;i++)quad(trunk(j,i),trunk(j+1,i),trunk(j+1,i+1),trunk(j,i+1),bark[j%6],.84+i*.062);
  if(j%2===0){
   let a=j*PI/6;
   ball(.392*cos(a),.055,.392*sin(a),.186,.156,.533,'77452d',0,.31,6,.02,PI*.5-a)
  }
 }
 const hue=sin(1.73*x+2.531*z);
 for(let i=0;i<6;i++){
  let a=2.4*i+hue,h=2.17+.164*i,r=.84+.146*cos(i);
  ball(.72*cos(a),h,.72*sin(a),.158,1.132,.162,'88462a',0,.859,7,.015,PI/2-a);
  ball(1.18*cos(a),h+.651,1.18*sin(a),.104,.644,.099,'a76337',0,.43,6,.019,PI/2-a);
  if(!pine){
   let c=shade(['4f942e','61a834','418f39','8ac438','72b635','94cc39'][i],toneScale);
   ball(r*1.61*cos(a),h+1,r*1.61*sin(a),1.292,1.155,1.358,c,.21*cos(a),0,1,.024);
   for(let j=0;j<3;j++){
    const t=a+.425*(j-1);
    ball(1.99*cos(t),h+.89+.421*sin(i*4+j),1.99*sin(t),.684,.742,.805,shade(c,.97+.072*j),0,0,1,.025)
   }
   // Pendant fruit sits below the leaf silhouette.
   if(hue>.03&&i%2===0){
    let u=2.277*cos(a),v=2.277*sin(a);
    ball(u,h+.278,v,.072,.216,.047,'694325',.15,0,4,.02);
    ball(u,h+.119,v,.161,.157,.157,'ee5a28',0,0,1,.4);
    ball(u+.093,h+.312,v,.065,.129,.044,'a7d742',-.99,0,6,.05)
   }
  }
 }
 if(pine){
  for(let i=0;i<4;i++)ball(0,2.39+i*.84,0,1.54-i*.233,1.6,1.54-i*.233,['255534','166c51','398d44','619e41'][i],0,0,2,.02)
 }else{
  ball(0,3.251,0,1.734,1.394,1.895,shade('418532',toneScale),0,0,1,.022);
  for(let i=0;i<6;i++){
   let a=i*2.39;
   ball(.876*cos(a),4.166+.376*sin(2.19*i),.918*sin(a),1.093,1.062,1.223,shade(i%2?'8fcb36':'6eac31',toneScale),.19*sin(i),0,1,.019)
  }
  ball(.184,4.935,.238,1.127,.729,1.078,shade('abdd4e',toneScale),0,0,1,.028)
 }
 for(let i=0;i<12;i++){
  let a=i*2.394;
  ball(.754*cos(a),.123,.754*sin(a),.134,.341,.107,i%2?'57922a':'8ac72f',0,.955,6,.015,PI/2-a)
 }
 origin=null
}

function proDesert(){
 // Match the silhouette of the eight existing mesas. All upper shelves stay
 // inside their footprints, leaving the canyon mouth and the raceway open.
 for(const [x,z,h] of [[-9,42,8],[9,42,8],[-14,53,10],[15,61,7],[-35,56,13],[34,42,11],[42,62,8],[-30,33,6]]){
  const y=ground(x,z);
  local(x,y,z,x*.113);
  for(let j=0;j<8;j++){
   let a=j*2.395,rad=1.22+.75*sin(a*3),w=.38+.3*abs(cos(a));
   ball(rad*cos(a),h*.942,rad*sin(a),w,.308+abs(sin(a))*.47,w*.9,j%2?'e77944':'e28951',.184*sin(a),0,7,.022)
  }
  origin=null;
  for(let j=0;j<8;j++){
   let a=2.393*j+x*.049,u=x+3.21*cos(a),v=z+2.57*sin(a),k=.55+abs(.31*cos(j));
   local(u,ground(u,v),v,a,k);
   ball(0,.109,0,.703,.401,.643,j%3?'da7342':'af4e32',.21,0,7,.03);
   ball(.391,.368,-.065,.439,.162,.349,'f19d56',.15,0,7,.03);
   origin=null
  }
 }
 // Broken, sun-bleached branches on the outer edges of the rock fields.
 for(const [x,z,a,s] of [[-15,43,.46,1.1],[20,60,2.19,1.03],[-33,50,1.48,.89],[39,43,-.25,1.04],[44,58,2.4,1.18]]){
  local(x,ground(x,z),z,a,s);
  ball(-.24,.36,0,.17,1.148,.16,'8c542f',.981,.08,7,.066);
  ball(-1.19,1.002,.036,.148,.14,.139,'e4ab73',.511,0,4,.03);
  ball(-.751,1.027,0,.094,.712,.094,'8e552e',-.164,0,7,.03);
  ball(-1.475,1.249,0,.075,.451,.084,'a56839',.9,0,7,.03);
  ball(-.567,1.564,.058,.056,.365,.077,'b37246',-.79,0,6,.03);
  ball(-.69,.811,.433,.112,.745,.094,'b37246',.29,.88,6,.04);
  ball(.314,.199,.088,.57,.175,.176,'e69553',-.146,0,7,.05);
  origin=null
 }
 // Two-tone folded agave leaves, blooming rosettes and scattered gravel.
 for(let i=0;i<88;i++){
  let x=34.4*sin(i*53.21),z=52+14.6*cos(i*71.65);
  if(abs(x)<5||zone(x,z)!==3||springs.some(([u,v])=>hypot(u-x,v-z)<4))continue;
  let k=.62+.27*sin(13*i);local(x,ground(x,z),z,i,k);
  if(i%3===0){
   for(let j=0;j<9;j++){
    let a=2.396*j,k=1-j*.063,r=k*.66,v=.515+.24*cos(j*4);
    const A=point(0,-.12,0),B=point(r*.53*cos(a-.415),v*.34,r*.53*sin(a-.415)),C=point(r*cos(a),v,r*sin(a)),D=point(r*.53*cos(a+.415),v*.34,r*.53*sin(a+.415)),ridge=point(r*.42*cos(a),v*.52,r*.42*sin(a));
    quad(A,B,C,ridge,i%2?'779954':'4d9473');quad(A,ridge,C,D,i%2?'c5c75d':'94ba72')
   }
   if(i%4===0){
    ball(0,.392,0,.043,.543,.046,'8c9235',0,0,4);
    for(let j=0;j<5;j++)ball(.074*cos(j*1.257),.945,.074*sin(j*1.257),.073,.156,.072,'f45954',0,.809,6,.12,PI*.5-j*1.257);
    ball(0,.978,0,.08,.08,.08,'ffc243',0,0,4)
   }
  }else{
   for(let j=0;j<3;j++)ball(j*.29,.057,.19*sin(j),.23-j*.04,.145-j*.035,.161,i%2?'cf7142':'f4ae68',.15,0,4,.026)
  }
  origin=null
 }
}
