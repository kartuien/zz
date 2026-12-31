// Static farm details. Append to the same terrain and instance buffers as the field.
function proTower(){
 const y=height(-4,-8),iron='343d47',honey='d48a4e',brass='f3bb65';
 local(-4,y,-8);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const u=s*1.65,v=t*1.65;
   box(u,5.2,v,.33,11,.33,'894628');
   box(u-s*.12,5.25,v+t*.168,.031,10.4,.008,'b0653d');
   box(u,.13,v,.62,.96,.62,'5e6170');
   box(u,.58,v,.58,.15,.58,'a5a099');
   box(u,.79,v,.4,.32,.4,iron);
   for(const h of [.84,3.5,7,10.5]){
    if(h>1){
     box(u,h,v,.49,.44,.49,iron);
     box(u,h-.18,v,.51,.055,.51,'bd7b3f');
    }
    box(u,h,v+t*(h>1?.25:.21),.095,.095,.038,brass,.7854);
    box(u+s*(h>1?.25:.21),h,v,.038,.095,.095,brass,0,.7854);
   }
   box(u,11.29,v,.19,.7,.19,'76321f');
   box(u,11.63,v,.24,.11,.24,brass);
  }
  // Three braced bays. Keep the two side entrances and ladder side open below.
  for(let j=0;j<3;j++){
   const h=3.5*(j+1),stripe=j===2?'c74629':'a7532b';
   box(s*1.65,h,0,.38,.28,3.63,stripe);box(0,h,s*1.65,3.63,.28,.38,stripe);
   if(j){
    for(const t of [-1,1]){
     box(0,h-1.75,s*1.65+.07*t,.19,4.54,.14,t===1?'b66a37':'96502a',t*.807);
     box(s*1.65+.07*t,h-1.75,0,.14,4.54,.19,t===1?'b66a37':'96502a',0,t*.807);
    }
    box(0,h-1.75,s*1.65,.26,.26,.35,iron,.7854);
    box(s*1.65,h-1.75,0,.35,.26,.26,iron,0,.7854);
   }
  }
  box(0,1.98,-1.65,.19,4.46,.17,'a55c30',s*.833);
  // Ladder and forged clamps.
  box(s*.48,5.44,1.95,.135,11.15,.145,honey);
  for(const h of [.34,3.5,7,10.52]){
   box(s*.48,h,1.86,.172,.135,.394,iron);
   box(s*.48,h,2.07,.067,.067,.035,brass,.7854);
  }
  box(0,10.74,s*2.02,4.23,.28,.14,'582823');
  box(s*2.02,10.74,0,.14,.28,4.23,'582823');
  box(0,11.19,s*2,4.2,.38,.14,'aa4328');
  box(s*2,11.19,0,.14,.38,4.2,'aa4328');
  box(0,11.39,s*2,4.21,.07,.18,brass);
  box(s*2,11.39,0,.18,.07,4.21,brass);
  for(let i=-1;i<2;i++){
   box(i*1.82,11.12,s*2,.16,.56,.18,iron);
   box(s*2,11.12,i*1.82,.18,.56,.16,iron);
  }
 }
 for(let j=0;j<30;j++){
  const h=.28+j*.36;
  box(0,h,1.95,1.11,.104,.137,j%2?'dc995d':'d28a51');
  box(0,h+.049,1.96,.84,.013,.125,'f2bd74');
 }
 for(let j=-5;j<=5;j++){
  const u=j*.38;
  box(u,10.86,0,.374,.28,4.2,['c77d43','dc9454','cc834a','e3a361'][(j+5)%4]);
  for(const t of [-1,1])box(u,11.006,1.62*t,.045,.015,.045,iron,.16);
  box(u+.09,11.003,.63*sin(j*11),.016,.009,1.22+.45*cos(j*4),'ab6339');
 }
 // Bronze lanterns and west-facing signal pennant.
 for(const s of [-1,1]){
  box(s*1.65,3.34,1.99,.07,.41,.08,iron);
  box(s*1.65,3.06,1.99,.3,.13,.3,iron);
  box(s*1.65,2.83,1.99,.237,.38,.237,lit('ffd379'));
  box(s*1.65,2.61,1.99,.28,.075,.28,iron);
  for(const t of [-1,1])box(s*1.65+.114*t,2.85,2.105,.023,.41,.023,iron);
 }
 box(-1.84,12.38,-1.84,.095,3.33,.095,iron);
 ball(-1.84,14.06,-1.84,.114,.114,.114,brass,0,0,4,.4);
 for(let j=0;j<8;j++){
  const p=(u,v)=>point(-1.84-u*.221,13.86-v+.057*sin(.82*u),-1.84+.13*sin(u*.96));
  const cut=j>5?(j-5)*.133:0;
  quad(p(j,0),p(j+1,0),p(j+1,.074),p(j,.074),brass);
  quad(p(j,.074),p(j+1,.074),p(j+1,.89+cut),p(j,.89+cut),'e7432b',.93+.11*cos(.86*j));
 }
 origin=null;
}

function proHay(x,z,n=1){
 const y=ground(x,z);
 blocks.push([x,z,.94,.63,1.14*n]);
 for(let i=0;i<n;i++){
  local(x,y+i*1.14,z);
  // A pressed bale with beveled ends. Ten strips use the same 40 draws as classic hay.
  const p=(j,h,r=1)=>{
   const [u,v]=[[.81,.63],[-.81,.63],[-.94,.49],[-.94,-.49],[-.81,-.63],[.81,-.63],[.94,-.49],[.94,.49]][j%8];
   return point(u*r,h,v*r);
  };
  const tone=['e7a02e','ffc653','c48125','db9428','d28a23','dea031','bd7828','e1a138'];
  for(let j=0;j<8;j++){
   const k=j+1;
   quad(p(j,.01,.89),p(k,.01,.89),p(k,.11),p(j,.11),tone[j],.71);
   quad(p(j,.11),p(k,.11),p(k,1.02),p(j,1.02),tone[j]);
   quad(p(j,1.02),p(k,1.02),p(k,1.13,.89),p(j,1.13,.89),tone[j],1.09);
   quad(p(j,1.13,.89),p(k,1.13,.89),point(0,1.13,0),point(0,1.13,0),'f7c04b');
  }
  const sides=[1,-1],strand=(u,h,v,w,d,c)=>{
   quad(point(u,h,v),point(u+w,h+d,v),point(u+w,h+d+.017,v),point(u,h+.017,v),c);
  };
  for(let j=0;j<10;j++){
   const a=rnd(),b=rnd(),c=rnd(),d=rnd();
   const h=.135+j*.084+.024*b;
   for(const s of sides){
    const u=-.78+.35*c,w=.33+.58*a;
    strand(u,h,s*.633,w,.042*(b-.5),s>0?'ffce53':'eeac37');
    strand(.97+u,h+.041,s*.634,.18+.06*d,-.021,c>.5?'b56924':'ffe584');
    quad(point(s*.943,h,-.47),point(s*.943,h+.04,d*.4),point(s*.943,h+.059,d*.4),point(s*.943,h+.019,-.47),j%3?'efb23e':'ac641d');
   }
   let u=-.64+1.04*a,v=-.5+j*.093;
   quad(point(u,1.134,v),point(u+.24,1.134,v+.04),point(u+.24,1.134,v+.059),point(u,1.134,v+.019),c>.5?'ffe688':'ce8c27');
  }
  for(const s of sides){
   const u=.54*s;
   for(const t of sides){
    const edge=(h,v)=>[point(u-.043,h,v*t),point(u+.043,h,v*t)];
    const strip=(a,b,c,d,ink)=>{const [A,B]=edge(a,b),[D,C]=edge(c,d);quad(A,B,C,D,ink)};
    strip(.005,.57,.11,.64,'744324');strip(.11,.64,1.023,.64,'93552a');
    strip(1.023,.64,1.14,.563,'ba7832');
    for(let m=0;m<5;m++)strand(u-.042,.2+m*.167,t*.645,.08,.052,'d59e50');
   }
   quad(point(u-.043,1.14,-.563),point(u+.043,1.14,-.563),point(u+.043,1.14,.563),point(u-.043,1.14,.563),'995928');
   box(u,.736,.648,.14,.08,.064,'65412d',s*.21);
  }
  origin=null;
 }
}

function proBarn(x,z){
 local(x,0,z);
 blocks.push([x,z,5.25,3.95]);
 const ivory='fff1cb',slate='293c53',red='b42e2a';
 box(0,1.85,0,10,4.5,7.5,'8f2821');
 for(const side of [-1,1]){
  const q=(u,h)=>point(u,h,3.704*side);
  quad(q(-5,4),q(5,4),q(3.75,6.44),q(-3.75,6.44),'963129');
  quad(q(-3.75,6.44),q(3.75,6.44),q(0,7.64),q(0,7.64),'963129')
 }
 for(let i=-10;i<=10;i++){
  const u=i*.474,h=abs(u)>3.75?6.415-1.82*(abs(u)-3.75):7.67-.335*abs(u);
  for(const s of [-1,1])box(u,(h-.24)*.5,3.748*s,.453,h+.24,.08,['c83429','dc4931','de412d','d13625','ed4c31'][(10+i)%5]);
 }
 for(const s of [-1,1]){
  for(let j=-8;j<=8;j++)box(4.992*s,1.96,j*.44,.083,4.25,.413,j%3?'c93428':'d43d2c');
  box(4.99*s,3.96,0,.23,.21,7.8,ivory);
  box(4.99*s,.23,0,.21,.3,7.8,'753227');
  for(const t of [-1,1])box(s*4.91,1.99,3.76*t,.32,4.45,.32,ivory);
  box(0,3.99,3.81*s,10.14,.21,.19,ivory);
  box(0,.19,3.81*s,10.14,.41,.19,'79382c');
  // Slate gambrel roof, deep eaves and standing seams.
  for(const [u,h,w,a] of [[1.899,7.095,4.083,.324],[4.558,5.06,3.32,1.076]]){
   box(s*u,h,0,w,.258,8.83,slate,-s*a);
   for(let i=-6;i<=6;i++)box(s*(u+.14*sin(a)),h+.14*cos(a),i*.695,w,.054,.064,'476074',-s*a);
   for(const t of [-1,1]){
    box(s*u,h,4.44*t,w,.28,.144,ivory,-s*a);
    box(s*(u-.155*sin(a)),h-.155*cos(a),4.41*t,w,.07,.11,'93402d',-s*a);
   }
  }
  box(s*3.78,6.55,0,.285,.23,8.95,'47617b');
  box(s*5.36,3.65,0,.21,.19,8.96,slate);
  for(let j=-3;j<=3;j++)box(s*5.12,3.58,j*1.147,.48,.14,.145,'9f3328');
  // Glazed windows with inset frames and a drip sill.
  const win=(u,v)=>{
   box(u,2.23,v,1.59,1.76,.16,ivory);
   box(u,2.23,v+.103,1.36,1.5,.07,'213a51');
   for(const l of [-1,1]){
    box(u+.32*l,2.52,v+.146,.564,.682,.026,'7cb1c4');
    box(u+.32*l,1.883,v+.146,.564,.486,.026,'446981');
   }
   box(u,2.23,v+.163,.09,1.48,.08,ivory);
   box(u,2.17,v+.163,1.38,.086,.08,ivory);
   box(u,1.354,v+.118,1.76,.136,.37,'ffeecc');
   box(u,3.12,v+.118,1.74,.113,.31,slate);
  };
  win(s*3.577,3.85);
  // Double carriage doors with cross-bracing, pintle hinges and pull rings.
  box(1.067*s,1.67,3.894,2.12,3.45,.174,'862022');
  for(let i=0;i<5;i++)box(s*(.239+i*.405),1.67,3.988,.393,3.38,.04,i%2?'ad2d25':'b93125');
  box(2.19*s,1.7,4,.203,3.59,.176,ivory);
  box(1.075*s,1.66,4.038,3.65,.159,.072,ivory,s*1.023);
  for(const h of [.49,2.93]){
   box(1.883*s,h,4.102,.661,.094,.048,slate);
   box(2.067*s,h,4.114,.115,.232,.059,slate);
   box(1.65*s,h,4.131,.05,.05,.02,'d49a46');
  }
  box(s*.256,1.52,4.049,.16,.245,.065,slate);
  ball(s*.256,1.55,4.124,.087,.087,.053,'e1a950',0,0,4,.65);
  // Loft vent.
  box(s*.973,5.39,3.88,.12,1.72,.18,ivory);
  box(0,5.39+s*.82,3.88,2.08,.126,.17,ivory);
 }
 box(0,1.64,4.081,.16,3.41,.085,ivory);
 box(0,3.52,4.02,4.72,.238,.236,ivory);
 box(0,3.719,4.086,5,.115,.118,slate);
 box(0,5.39,3.834,1.84,1.56,.079,'482d32');
 for(let i=-3;i<=3;i++)box(0,5.39+i*.189,3.943,1.83,.063,.16,'b67d55',0,.43);
 box(0,7.77,0,.25,.226,8.93,slate);
 // Small ridge cupola with a wind vane.
 box(0,8.12,.9,1.42,1.08,1.33,ivory);
 for(const s of [-1,1]){
  box(0,8.196,.9+s*.679,1.05,.566,.04,'3e4144');
  for(let j=-1;j<=1;j++)box(0,8.196+j*.153,.9+s*.708,1.14,.047,.073,'ae8372');
 }
 box(0,8.655,.9,1.74,.161,1.691,slate);
 for(let i=0;i<4;i++){
  const v=j=>point((j===0||j===3)?-.86:.86,8.731,.9+(j<2?-.83:.83));
  const top=point(0,9.45,.9);
  quad(v(i),v((i+1)%4),top,top,'4f6876',.75+.1*i);
 }
 box(0,9.75,.9,.071,.89,.071,slate);
 box(0,9.893,.9,1.54,.082,.075,'dda451');
 for(const s of [-1,1])box(.631,9.893+s*.103,.9,.427,.079,.082,'dda451',-.553*s);
 box(-.622,9.893,.9,.32,.382,.075,'eb6640');
 origin=null;
}

function proMill(){
 const x=13,z=-17,blue='24425c';
 local(x,ground(x,z),z);
 blocks.push([x,z,1.65,1.65]);
 // Gently tapered limewash masonry and overlapping metal roof courses.
 const ring=(h0,h1,r0,r1,c)=>{
  for(let j=0;j<16;j++){
   const pt=(k,h,r)=>point(r*sin(k*PI/8),h,r*cos(k*PI/8));
   quad(pt(j,h0,r0),pt(j+1,h0,r0),pt(j+1,h1,r1),pt(j,h1,r1),c,.925+.096*cos((j+2.5)*PI/8))
  }
 };
 ring(-.83,.56,1.94,1.883,'9a8070');
 ring(.56,.68,1.95,1.945,'c6b19a');
 ring(.68,6.73,1.851,1.056,'ffefd4');
 for(let i=1;i<=5;i++){
  let u=1.94-i*.132;
  ring(i,i+.046,u+.014,u+.012,'e8d4b9')
 }
 ring(6.64,6.86,1.266,1.455,blue);
 for(let i=0;i<4;i++)ring(6.86+i*.404,7.278+i*.404,1.488-.359*i,1.106-.359*i,i%2?'cb3b28':'df4732');
 ring(8.47,8.83,.21,0,'ffc457');
 ring(3.24,3.463,1.95,1.975,blue);
 ring(3.463,3.55,1.975,1.975,'d2924e');
 ring(4.14,4.218,1.955,1.955,'704529');
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  box(1.906*sin(a),3.866,1.906*cos(a),.091,.735,.091,'894b30')
 }
 // Window openings around the drum.
 for(let i=0;i<4;i++){
  local(x,ground(x,z),z,i*PI*.5);
  box(0,4.897,1.316,.764,1.167,.17,'98472c',0,-.131);
  box(0,4.898,1.406,.612,.999,.08,'4d7388',0,-.131);
  box(0,4.899,1.451,.063,1.038,.06,'fff1cc',0,-.131);
  box(0,4.898,1.451,.62,.072,.066,'fff1cc');
 }
 local(x,ground(x,z),z);
 box(0,1,1.846,1.2,2.31,.171,blue);
 for(let i=-2;i<=2;i++)box(i*.203,.964,1.946,.195,2.093,.04,i%2?'844525':'a05c34');
 box(0,1.966,1.979,1.13,.11,.11,blue);
 box(0,.34,1.979,1.13,.11,.11,blue);
 ball(.29,.989,2.013,.07,.07,.079,'ffcd77',0,0,4,.53);
 // Rotor hub bearing. The four animated blades are rendered by render3d().
 box(0,6,1.631,.47,.473,1.131,'43342c');
 origin=null;
}

function proFence(){
 // Iron shoes, bands and reflectors at intervals along the pasture perimeter.
 for(let i=-70;i<=70;i+=8)for(const s of [-1,1])for(let h=0;h<2;h++){
  if(!h&&s<0&&(abs(i)<10||abs(i-24)<10))continue;
  let x=h?s*70:i,z=h?i:s*70,y=ground(x,z);
  box(x,y+.11,z,.352,.312,.352,'513e37');
  box(x,y+1.312,z,.328,.128,.328,'49454a');
  box(x-h*s*.169,y+1.312,z-(1-h)*s*.169,h?.028:.092,.093,h?.092:.028,'ffd493')
 }
}
