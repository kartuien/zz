// The stadium is one static batch. Keep the approach from the northern pass clear.
function pitchDecor(){
 const save=origin;origin=null;
 const y=1.5,whiteLine='fff8df',iron='39314a',blue='1194bc',red='d74136',golden='ffbf3c';
 // A separate deterministic sequence keeps the farm layout and match RNG intact.
 let seq=4979;
 const noise1=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)/4294967296);
 const mark=(x,z,w,d,c=whiteLine,lift=.046)=>{
  quad([x-w/2,y+lift,z-d/2],[x+w/2,y+lift,z-d/2],[x+w/2,y+lift,z+d/2],[x-w/2,y+lift,z+d/2],c)
 };
 const arc=(x,z,R,r,c=whiteLine,lift=.045,start=0,span=TAU,n=48)=>{
  const v=(i,a)=>[x+sin(i)*a,y+lift,z+cos(i)*a];
  for(let j=0;j<n;j++){
   let a=start+j*span/n,b=a+span/n;
   quad(v(a,R),v(b,R),v(b,r),v(a,r),c)
  }
 };
 // Wind ripples and scattered grains. The line paint sits above the loose sand.
 for(let j=0;j<342;j++){
  let x=noise1()*43-22,z=79+noise1()*66,w=.46+noise1()*1.9,h=.047+noise1()*.08;
  quad([x,y+.008,z],[x+w*.43,y+.008,z+h],[x+w,y+.008,z-.041],[x+w*.53,y+.008,z-.018],j%3?'edb768':'ffda91')
 }
 for(const [x,z,r] of [[-9,102,4],[10,121,4.5]]){
  arc(x,z,r,0,'be723c',.016);
  arc(x,z,r-.19,0,'dc8740',.019);
  arc(x,z,r-.41,0,'cd7636',.021);
  for(let j=0;j<12;j++){
   const a=TAU*j/12;
   arc(x,z,r-.01,r-.133,'ffe786',.026,a,.24,4);
   arc(x,z,r*.85,r*.81,'efa54e',.026,a+.1,.34,4)
  }
  for(let j=0;j<60;j++){
   const a=noise1()*TAU,d=Math.sqrt(noise1())*(r-.77);
   const u=x+d*cos(a),v=z+d*sin(a),w=noise1()*.41+.13;
   mark(u,v,w,.058,j%2?'b4612c':'efa353',.03)
  }
  // A trio of sinking chevrons marks loose sand from either direction.
  for(let j=-1;j<=1;j++)for(const side of [-1,1]){
   const v=z+j*.53,u=x+side*1.01;
   quad([x,y+.036,v+.26],[u,y+.036,v-.1],[u,y+.036,v-.26],[x,y+.036,v+.1],'ffd47a')
  }
 }
 for(const s of [-1,1]){
  const goal=112+s*26;
  mark(0,goal,34,.18);
  mark(s*16.94,112,.18,52);
  mark(0,goal-s*8,19,.16);
  mark(0,goal-s*3.6,12.6,.16);
  arc(0,goal-s*6,.23,0,whiteLine,.046,0,TAU,16);
  arc(0,goal-s*6,4.35,4.18,whiteLine,.046,s>0?PI-1.08:-1.08,2.16,25);
  for(const t of [-1,1]){
   mark(t*9.5,goal-s*4,.16,8);
   mark(t*6.3,goal-s*1.8,.16,3.6);
   const start=s>0?(t>0?PI:PI/2):(t>0?-PI/2:0);
   arc(t*16.94,goal,1.66,1.53,whiteLine,.046,start,PI/2,10)
  }
 }
 mark(0,112,34,.18);
 arc(0,112,5.18,5);
 arc(0,112,.37,0,whiteLine,.048,0,TAU,20);
 // Multi-tier sandstone outcrops, with sunlit lips and a darker foot.
 function mesa(x,z,r,h){
  const rings=[[0,1.08],[.17,1],[.26,.89],[.45,.94],[.51,.73],[.79,.81],[.875,.68],[.935,.73],[1,.62]];
  const palette=['9b402d','c65c31','e77739','ffad5b','d86332','f08745','c65630','ff9a50'];
  const v=(j,k)=>{
   let [a,b]=rings[k],t=TAU*j/9+.4*x,fac=r*b*(1+.087*sin(5*t));
   return [x+cos(t)*fac,y+h*a-.15,z+sin(t)*fac]
  };
  for(let j=0;j<9;j++){
   for(let k=0;k<8;k++)quad(v(j,k),v(j+1,k),v(j+1,k+1),v(j,k+1),palette[k],.88+.15*cos(TAU*j/9+.4*x-2.5));
   const top=[x,y+h-.15,z];quad(v(j,8),v(j+1,8),top,top,'ffbd69')
  }
 }
 function cactus(x,z,h){
  const a=h*.15;
  box(x,y+h*.47,z,a,h*.98,a,'248457');
  box(x,y+h*.974,z,a*.72,a*.5,a*.72,'5eae4e');
  for(const s of [-1,1]){
   const v=y+h*(s===1?.34:.56);
   box(x+s*a*.82,v,z,a*1.84,a*.73,a*.74,'378f54');
   box(x+s*a*1.6,v+h*.13,z,a*.76,h*.32,a*.77,'51a64c');
   box(x+s*a*1.6,v+h*.31,z,a*.44,a*.39,a*.46,'ff5376',s*.4)
  }
  box(x-a*.25,y+h*.47,z-a*.51,a*.12,h*.81,a*.04,'a7ca4c')
 }
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const z=112+end*26,base=side*20.8;
   mesa(base,z+end*3.8,2.61,7.8+side*end*2);
   mesa(base+side*1.2,z-end*1.4,1.56,5.3);
   mesa(base-side*2,z+end*6.1,1.31,3.19);
   cactus(side*18.3,z-end*1.3,2.63);
   cactus(side*21.4,z-end*8,3.68);
   cactus(side*19.72,z-end*10,1.88);
   // Stadium floodlights, narrow supports with corner flags.
   let u=side*17.94,v=z-end*3.7;
   box(u,y+4.42,v,.18,9,.18,iron);
   box(u,y+8.64,v,.34,1.79,3.37,iron);
   for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){
    box(u-side*.206,y+8.64+a*.521,v+b*.627,.09,.36,.446,'fff3bd');
    box(u+side*.206,y+8.64+a*.521,v+b*.627,.09,.36,.446,'e19c55')
   }
   box(u,y+1.12,v,.37,2.4,.37,'a64332');
   const corner=side*17.23;
   box(corner,y+1.71,z,.074,3.41,.074,whiteLine);
   const tip=[corner+side*1.36,y+2.91,z+.13*side];
   quad([corner,y+3.37,z],[corner,y+2.52,z],tip,tip,end<0?blue:red)
  }
  // Low spectator stands. The open front edge is behind the banked stone wall.
  for(let tier=0;tier<3;tier++){
   const u=side*(18.98+tier*1.315),h=1.28+.86*tier;
   box(u,y+h/2,112,1.35,h,25,'934a32');
   box(u,y+h,112,1.4,.18,25.12,'ffc67d');
   // Low-poly pig spectators, staggered across three rows.
   for(let i=-8;i<=8;i++){
    if(!i||noise1()<.11)continue;
    const v=112+i*1.39+.225*(tier%2),cy=y+h+.664+.087*cos(2.3*i+tier);
    const skin=(tier+i)%4?'ff978b':'d26b63';
    box(u,cy-.29,v,.74,.63,.77,i<0?'108eb4':'db463a');
    box(u-side*.05,cy+.113,v,.67,.655,.85,skin);
    box(u-side*.43,cy+.039,v,.21,.201,.371,'dc6568');
    for(const a of [-1,1]){
     box(u-side*.398,cy+.233,v+a*.227,.035,.096,.079,'392f44');
     box(u,cy+.441,v+a*.318,.173,.229,.2,skin,0,-a*.41)
    }
    if((i+tier)%3===0)box(u-side*.076,cy+.396,v,.767,.127,.903,golden)
   }
  }
  // Alternating fabric awnings with deep valances.
  for(let i=-2;i<=2;i++){
   const v=112+i*6.1;
   box(side*22.66,y+3.06,v,.18,6.5,.18,'5e3330');
   box(side*18.53,y+3.53,v,.135,7.12,.135,'60332d')
  }
  for(let i=0;i<20;i++){
   const z=112+(i-9.5)*1.29,tint=i%2?(i<10?blue:red):whiteLine;
   box(side*20.508,y+6.664,z,5.18,.127,1.294,tint,-.195*side);
   box(side*17.964,y+6.968,z,.128,.5,1.294,tint);
   box(side*17.962,y+6.722,z,.15,.075,1.297,golden)
  }
  // Cut-stone rebound wall, inner face at |x| = 17.0.
  for(let i=0;i<26;i++){
   const z=87+2*i,d=i%3;
   box(side*17.63,y+.291,z,1.258,.748,1.987,['ac4d31','ba5530','c86133'][d]);
   box(side*17.53,y+.758,z,1.056,.217,1.995,i<13?blue:red);
   box(side*17.56,y+.912,z,1.12,.099,1.99,'ffd684');
   const x=side*16.996;
   for(const s of [-1,1]){
    let a=z+s*.261,b=z+s*.53;
    quad([x,y+.331,a],[x,y+.331,b],[x,y+.596,z+s*.23],[x,y+.596,z],'ffca6a')
   }
  }
  // Bunting spans the gap from each awning to the two light towers.
  for(const s of [-1,1]){
   const pos=(t,dy)=>[side*(17.95+.11*sin(t*PI)),y+7.18+.46*t-.79*sin(t*PI)+dy,112+s*(12.2+t*10.1)];
   for(let i=0;i<14;i++){
    const a=i/14,b=(i+1)/14;
    quad(pos(a,0),pos(b,0),pos(b,.046),pos(a,.046),iron);
    const tip=pos((a+b)*.5,-.63);
    quad(pos(a,0),pos(b,0),tip,tip,[golden,red,whiteLine,blue][i%4])
   }
  }
 }
 origin=save
}

// Goal centres move independently. The mouth, trim, shadows and net share one pivot.
function pitchGoals(nearX=0,farX=0){
 const save=origin;origin=null;
 const groundY=1.5;
 for(const s of [-1,1]){
  const x=s<0?nearX:farX,z=s<0?86:138,accent=s<0?'049dce':'e93e34';
  const pointOnNet=(u,v,d)=>[x+u,groundY+v,z+s*d],net='d7edec',post='fff9e6';
  // A sloping net, recessed by 2.2 m at the base.
  const stripe=(a,b,c,d)=>quad(pointOnNet(...a),pointOnNet(...b),pointOnNet(...c),pointOnNet(...d),net);
  for(let i=-12;i<=12;i++){
   const u=i*4.66/12;
   stripe([u,0,2.2],[u+.032,0,2.2],[u+.032,3.31,1.12],[u,3.31,1.12]);
   stripe([u,3.31,1.12],[u+.032,3.31,1.12],[u+.032,3.31,0],[u,3.31,0])
  }
  for(let i=1;i<=9;i++){
   const v=i*3.31/9,d=2.2-1.08*i/9;
   stripe([-4.68,v,d],[4.68,v,d],[4.68,v+.035,d-.011],[-4.68,v+.035,d-.011]);
   for(const a of [-1,1]){
    const u=4.68*a;
    stripe([u,v,d],[u,v,0],[u,v+.035,0],[u,v+.035,d-.011])
   }
  }
  for(let i=1;i<3;i++){
   let d=i*1.12/3;
   stripe([-4.68,3.31,d],[4.68,3.31,d],[4.68,3.31,d+.034],[-4.68,3.31,d+.034])
  }
  for(const a of [-1,1]){
   const u=x+a*4.69,U=a*4.68;
   for(let i=1;i<5;i++){
    const b=2.2*i/5,t=1.12*i/5;
    stripe([U,0,b],[U,0,b+.037],[U,3.31,t+.037],[U,3.31,t])
   }
   box(u,groundY+1.66,z,.18,3.32,.18,post);
   for(let j=0;j<4;j++)box(u,groundY+.19+.84*j,z,.19,.335,.19,accent);
   box(u,groundY+.063,z+s*1.1,.13,.127,2.2,accent);
   box(u,groundY+3.31,z+s*.56,.106,.1,1.12,post);
   box(u,groundY+1.686,z+s*1.66,.106,3.431,.105,post,0,-s*.317);
   box(u,groundY+.077,z,.41,.154,.38,accent);
   ball(u,groundY+3.347,z,.142,.142,.142,accent,0,0,4,.52);
  }
  box(x,groundY+3.34,z,9.555,.18,.18,post);
  for(let i=-5;i<=5;i++)box(x+i*.849,groundY+3.34,z,.41,.19,.19,accent);
  box(x,groundY+.067,z+s*2.2,9.44,.127,.124,accent);
  box(x,groundY+3.32,z+s*1.12,9.44,.096,.096,post)
 }
 origin=save
}
