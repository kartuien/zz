// Continuous outer terrain. Keep the farm perimeter as the authority at the seam.
function outEase(n){n=clamp(n,0,1);return n*n*(3-2*n)}
function outValley(z){return -117+8*sin(z*.044)+4*sin(.091*z)}
function outHeath(x,z){
 const roll=sin(x*.099+z*.031)*1.54+cos(z*.132)*.94+.39*sin(x*.19-z*.24);
 let h;
 if(x<0){
  const d=x-outValley(z);
  h=3.9+roll+outEase((abs(d)-6)/23)*(10.2+4.5*cos(.073*z+.4));
  h+=10*hill(x,z,-148,-95,35)+9*hill(x,z,-103,-222,32)+7*hill(x,z,-135,7,20);
  h-=1.85*Math.exp(-d*d/42)
 }else{
  h=3.2+.72*roll+outEase((x-82+3.7*sin(z*.053))/12)*7;
  h+=outEase((x-105+3*cos(z*.082))/9)*5.5+4*hill(x,z,104,-95,22);
  h+=2.5*cos(z*.074)+3*hill(x,z,99,22,23)
 }
 const dunes=outEase((z-39+max(0,120-abs(x))*.105)/49);
 if(dunes>0){
  let sand=4.2+roll*.43+2.78*sin(x*.129+z*.082+.77*sin(z*.104))+1.67*sin(z*.166-x*.035);
  sand+=12*hill(x,z,-71,120,34)+11*hill(x,z,81,139,32)+7*hill(x,z,4,176,30)+8*hill(x,z,-136,169,35);
  h=mix(h,sand,dunes)
 }
 return h
}
function outHeight(x,z){
 if(abs(x)<=24&&z>=78&&z<=146)return 1.5;
 if(z< -70){
  // This branch is only used beside the original 3 m mountain grid.
  const t=outEase((abs(x)-84)/29);
  const ridge=3+39*Math.exp(-((z+178)**2)/2070)+27*Math.exp(-(x*x/620+(z+178)**2/780))+1.6*cos(x*.12)*sin(z*.1);
  const h=mix(ridge,outHeath(x,z),t);
  return z< -84?h:mix(outHeight(x,-70),h,(-70-z)/14)
 }
 const u=clamp(x,-70,70),v=min(70,z);
 const r=max(abs(x-u),z-v),blend=outEase(r/17);
 let h=blend===1?outHeath(x,z):mix(ground(u,v),outHeath(x,z),blend);
 if(z>=70&&abs(x)<42&&z<163){
  const side=outEase((42-abs(x))/18)*outEase((163-z)/17);
  const ramp=z>=78?1.5:mix(ground(x,70),1.5,outEase((z-70)/8));
  h=mix(h,ramp,side)
 }
 return h
}
function outModels(){
 let hash=6734411;
 const roll=()=>((hash=Math.imul(hash,1664525)+1013904223>>>0)/4294967296);
 const tri=(a,b,c,color,k=1)=>{
  let [r,g,v]=rgb(color);r*=k;g*=k;v*=k;
  data.push(a[0],a[1],a[2],r,g,v,b[0],b[1],b[2],r,g,v,c[0],c[1],c[2],r,g,v)
 };
 const vtx=(x,z)=>[x,ground(x,z),z];
 const lerpRGB=(a,b,k)=>{let [r,g,v]=rgb(a),[u,t,w]=rgb(b);return [mix(r,u,k),mix(g,t,k),mix(v,w,k)]};
 function soil(A,B,C){
  const x=A[0],h=A[1],z=A[2],dx=B[1]-h,dz=C[1]-h;
  let tint=x<0?'52945c':'93be63';
  if(x<0)tint=lerpRGB(tint,'8fbe65',1-outEase((abs(x-outValley(z))-2)/9));
  if(x>0)tint=lerpRGB(tint,'f6caa1',1-outEase((abs(x-97-2*sin(.073*z))-1.15)/3.3));
  tint=lerpRGB(tint,'a0b2a5',outEase((h-17)/13));
  if(h>28)tint=lerpRGB(tint,'e3f5f5',outEase((h-28)/13));
  if(z>30)tint=lerpRGB(tint,'f7b468',outEase((z-32+max(0,115-abs(x))*.077)/42));
  if(z>70)tint=lerpRGB(tint,'ffdc90',.29+.22*cos(.37*x+.29*z+sin(z*.24)));
  return shade(tint,.951+.043*sin(.091*x+.118*z)+clamp((dx*.063-dz*.047),-.18,.13))
 }
 // Align the north edge with its existing 3 m grid, the pasture with its 1 m grid.
 function bed(x1,x2,z1,z2,stride){
  const next=(n,limit)=>min(limit,n+stride);
  for(let x=x1;x<x2;x=next(x,x2)){
   const u=next(x,x2);let A=vtx(x,z1),B=vtx(u,z1);
   for(let z=z1;z<z2;z=next(z,z2)){
    const v=next(z,z2),C=vtx(x,v),D=vtx(u,v);
    const c=soil(A,B,C);
    tri(A,B,C,c);tri(C,B,D,c,.99+.025*roll());
    A=C;B=D
   }
  }
 }
 origin=null;
 bed(-168,-84,-298,-70,3);bed(84,124,-298,-70,3);
 bed(-168,-72,-70,70,2);bed(-72,-70,-70,70,1);
 bed(70,72,-70,70,1);bed(72,124,-70,70,2);
 bed(-168,124,70,72,1);bed(-168,124,72,192,2);
 // Thin clay lip below the boundaries closes joins between grids of different pitch.
 function seam(x,z,dx,dz,n,step,c){
  for(let j=0;j<n;j+=step){
   let a=vtx(x+dx*j,z+dz*j),b=vtx(x+dx*(j+step),z+dz*(j+step));
   quad(a,b,[b[0],b[1]-.72,b[2]],[a[0],a[1]-.72,a[2]],c)
  }
 }
 for(let x of [-72,72]){seam(x,-70,0,1,140,1,'65984c');seam(x,-70,0,1,140,2,'65984c')}
 for(let j of [1,2])seam(-168,72,1,0,292,j,'d39f57');
 for(let j of [2,3]){
  seam(-168,-70,1,0,84,j,'559463');seam(84,-70,1,0,39,j,'8cb264')
 }
 seam(-84,-70,1,0,15,3,'619364');seam(69,-70,1,0,15,3,'859963');
 // Each profile is y, x radius, z radius, side colour, x drift and z drift.
 function profile(x,y,z,s,rings,n=6,twist=0){
  let low,upper,color;
  for(let r=0;r<rings.length;r++){
   const [dy,w,d,c,u=0,v=0]=rings[r];color=c;
   upper=[];
   for(let k=0;k<n;k++){
    const a=twist+k*TAU/n;
    upper.push([x+(u+w*cos(a))*s,y+dy*s,z+(v+d*sin(a))*s])
   }
   if(r){
    for(let k=0;k<n;k++){
     const l=(k+1)%n,mul=.86+.185*cos(twist+(k+.5)*TAU/n-2.49);
     if(w===0)tri(low[k],low[l],upper[k],c,mul);
     else if(rings[r-1][1]===0)tri(low[k],upper[l],upper[k],c,mul);
     else quad(low[k],low[l],upper[l],upper[k],c,mul)
    }
   }
   low=upper
  }
  if(rings.at(-1)[1])for(let k=1;k<n-1;k++)tri(upper[0],upper[k],upper[k+1],color,1.11)
 }
 function conifer(x,z,s){
  let y=ground(x,z);
  blocks.push([x,z,.22*s,.22*s,3.3*s]);
  box(x,y+.97*s,z,.42*s,3.45*s,.403*s,'75452f');
  let tint=roll()>.42?['165f50','277452','4d955a']:['174a45','23624b','3a8652'];
  for(let i=0;i<3;i++){
   const radius=1.65-i*.34,b=.93+i*1.42;
   profile(x,y,z,s,[[b-.22,0,0],[b,radius,radius,tint[0]],[b+3.07,0,0,tint[i],-.24,.084]],7,1.11*i+x)
  }
 }
 function blossom(x,z,s){
  const y=ground(x,z);
  blocks.push([x,z,.29*s,.29*s,3.27*s]);
  profile(x,y,z,s,[[-.52,.395,.351],[1.55,.259,.232,'542b3f',.164],[3.76,.107,.103,'703a4b',-.255]],5);
  for(let j of [-1,1])box(x+j*.884*s,y+2.43*s,z,.27*s,2.76*s,.284*s,'5f3946',-j*.91,-.25*j);
  for(let j=0;j<5;j++){
   let a=j*2.4+x,dx=j===4?0:1.33*cos(a),dz=j===4?0:1.36*sin(a),h=j===4?4.81:3.59+sin(j*2.13)*.29;
   let m=1.2+roll()*.46;
   profile(x+dx*s,y,z+dz*s,s,[[h-1.04,0,0],[h-.511,m*.92,m*.84,'da6489'],[h+.38,m,m*.94,'ff95af'],[h+1,.55,.58,'ffbed0']],6,a)
  }
  for(let j=0;j<7;j++){
   let a=j*2.24,b=roll()*2.93,u=x+b*cos(a),v=z+b*sin(a),h=ground(u,v)+.055;
   tri([u,h,v],[u+.19,h+.02,v+.08],[u-.02,h,v+.225],'ffb4cc')
  }
 }
 function rock(x,z,s,sand){
  let y=ground(x,z),p=sand?['8b412f','bd5b34','e77e40','edac68']:['525d5a','68766d','789082','84986f'];
  profile(x,y,z,s,[[-.59,.85,.79],[.154,1,.79,p[0]],[.625,.78,.693,p[1],.069],[.739,.84,.73,p[2],.084],[1.208,.676,.594,p[1],.063],[1.357,.726,.61,p[3],.045]],7,x);
  if(s>1)blocks.push([x,z,.8*s,.669*s,s*1.36])
 }
 function cactus(x,z,s){
  let y=ground(x,z);
  profile(x,y,z,s,[[-.44,.27,.24],[2.19,.246,.23,'368656'],[2.462,.162,.164,'61b86a'],[2.55,0,0,'b2d76a']],8);
  blocks.push([x,z,.277*s,.26*s,2.48*s]);
  for(let j of [-1,1]){
   box(x+j*.445*s,y+(1.1+.16*j)*s,z,.724*s,.274*s,.261*s,'34835b',.35*j);
   profile(x+j*.73*s,y,z,s,[[.98+.16*j,.15,.14],[1.96+.16*j,.152,.147,'51aa65'],[2.12+.16*j,0,0,'87c95f']],6);
  }
  profile(x,y,z,s,[[2.43,0,0],[2.62,.184,.171,'f45759'],[2.765,0,0,'ffd04a']],6)
 }
 function sprig(x,z,s,dry){
  let y=ground(x,z);
  for(let i=0;i<6;i++){
   const a=i*2.431+x,b=.48*s,h=s*(.53+.185*sin(i*1.21));
   tri([x,y-.142,z],[x+b*.44*cos(a-.66),y+.117,z+b*.44*sin(a-.66)],[x+b*cos(a),y+h,z+b*sin(a)],dry?i%2?'7a9d5a':'d9c457':i%2?'a8cc65':'4f9855')
  }
 }
 // Preserve cross-country travel corridors between landmarks.
 const occupied=[];
 function reserve(x,z,r){
  if(abs(x)<32+r&&z>=68-r&&z<153+r)return false;
  if(occupied.some(([u,v,w])=>(x-u)**2+(z-v)**2<(r+w)**2))return false;
  occupied.push([x,z,r]);return true
 }
 for(let i=0;i<295;i++){
  let x=-157+roll()*65,z=-281+roll()*330;
  if(abs(x-outValley(z))<5||abs(z+5)<3||abs(z+174)<4||!reserve(x,z,2.65))continue;
  if(i%10===0)rock(x,z,.99+roll()*1.7,false);
  else conifer(x,z,.655+roll()*.86)
 }
 for(let i=0;i<125;i++){
  let x=86+roll()*32,z=-280+roll()*330;
  if(abs(x-97-2*sin(z*.073))<5.6||abs(z+49)<4||abs(z+174)<5||!reserve(x,z,3.32))continue;
  if(i%6===0)rock(x,z,.74+roll()*1.52,false);
  else blossom(x,z,.73+roll()*.438)
 }
 for(let i=0;i<170;i++){
  let x=-157+roll()*273,z=80+roll()*100;
  if(abs(z-111)<3.6||abs(z-159)<4||abs(x+78)<3.1||abs(x-74)<3.1||!reserve(x,z,2.9))continue;
  if(i%4===0)rock(x,z,1.11+roll()*2.49,true);
  else cactus(x,z,.62+roll()*.775)
 }
 for(let i=0;i<730;i++){
  const x=-160+roll()*279,z=-282+roll()*463;
  if(z< -70?abs(x)<86:z<73?abs(x)<75:abs(x)<31&&z<153)continue;
  sprig(x,z,.48+roll()*.75,z>53)
 }
 // Lacquered gates and stone lanterns run along the high eastern trail.
 for(let z of [-256,-199,-142,-85,-28,29]){
  const x=97+2*sin(.073*z),y=ground(x,z);
  for(let j of [-1,1]){
   const u=x+j*3.85,g=ground(u,z);
   blocks.push([u,z,.35,.35,7]);
   box(u,(g+y+5.51)*.5,z,.53,y+6.86-g,.53,'cc3c2b');
   box(u,g+.366,z,.724,1.28,.724,'2d3d48');
   box(u,y+4.998,z,.79,.28,.79,'ebb55a');
   for(let k=-1;k<=1;k+=2){
    const b=z+5.61*k,h=ground(u,b);
    blocks.push([u,b,.264,.264,1.64]);
    box(u,h+.315,b,.342,1.095,.342,'566370');
    box(u,h+.988,b,.73,.232,.73,'354762');
    box(u,h+1.358,b,.511,.582,.511,'ffdc6a');
    profile(u,h,b,1,[[1.576,.62,.62],[1.89,.14,.14,'39465a'],[2.064,0,0,'ffc579']],4,PI/4)
   }
  }
  box(x,y+4.59,z,9.55,.307,.367,'b03122');
  box(x,y+5.73,z,10.36,.449,.63,'da4831');
  box(x,y+6.12,z,11.7,.367,1.19,'23334a');
  box(x,y+5.21,z,.655,1.245,.685,'e3ac45')
 }
 // Amber-banded guide posts mark the walkable perimeter.
 function limitPost(x,z,side){
  let y=ground(x,z);
  box(x,y+.57,z,.234,2.25,.234,'624334');box(x,y+1.45,z,.297,.283,.297,'fdbf4b');
  box(x,y+1.82,z,.39,.132,.39,'344558');
  box(x,y+1.7,z,side?.19:1.86,.185,side?1.86:.19,'f4bd49')
 }
 for(let x=-160;x<122;x+=8){limitPost(x,-288,false);limitPost(x,186,false)}
 for(let z=-287;z<186;z+=8){limitPost(-162,z,true);limitPost(122,z,true)}
}
