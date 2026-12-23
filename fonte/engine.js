/* ===== MOTOR: regras, física, armadilhas e inimigos. Não desenha nada. ===== */
const CW=32,CH=64,GRAV=450,CYC=4.8;     // célula 32x64; todas as armadilhas repetem dentro de 4,8 s
const FY=r=>r*CH+56;                    // altura do piso da linha r
const FOES={
 r:{name:'Ronin',hp:2,block:.25,cd:[1.1,1.9],wind:.5,spd:45,reach:44,gap:37},
 n:{name:'Ninja',hp:2,block:.4,cd:[.75,1.4],wind:.42,spd:76,reach:44,gap:36},
 a:{name:'Arqueiro',hp:1,block:.1,cd:[1.5,2.3],wind:.5,spd:40,reach:40,gap:34,bow:1},
 l:{name:'Lanceiro',hp:2,block:.3,cd:[1.1,1.8],wind:.55,spd:46,reach:64,gap:56},
 g:{name:'Guarda samurai',hp:3,block:.58,cd:[.85,1.6],wind:.45,spd:48,reach:44,gap:37,heavy:.15},
 T:{name:'Goro, o Incendiário',hp:6,block:.55,cd:[.9,1.6],wind:.5,spd:50,reach:48,gap:40,heavy:.35,boss:1},
 V:{name:'O Tengu do templo',hp:7,block:.62,cd:[.7,1.3],wind:.42,spd:78,reach:48,gap:40,heavy:.3,boss:1},
 O:{name:'O ferreiro oni',hp:9,block:.35,cd:[1,1.7],wind:.55,spd:44,reach:56,gap:46,heavy:.55,boss:1},
 X:{name:'O xogum',hp:10,block:.55,cd:[.65,1.25],wind:.42,spd:58,reach:48,gap:39,heavy:.3,boss:1}};

function startLevel(lv,carry){
 const L=LEVELS[lv],S={lv,w:L.map[0].length,h:L.map.length,map:L.map.map(s=>[...s]),time:0,seed:7+lv,
  easy:!!carry.easy,en:[],gates:{},loose:{},ice:{},falling:[],proj:[],plates:{},levers:{},met:{},movers:L.movers||[],cp:null,exitOpen:true,
  won:false,done:false,hint:'',hintKey:'',talk:'',near:'',coins:0,saved:0,kills:0,ev:[],p:null};
 S.map.forEach((row,r)=>row.forEach((c,k)=>{
  if(FOES[c]){S.en.push({type:c,hx:k*CW+16,r});row[k]='_';if(FOES[c].boss&&c!=='X')S.exitOpen=false;}
  if('ABCDFGZx'.includes(c))S.gates[k+','+r]={id:c,open:0,hold:0,x:k*CW+16,r};
  if(c==='5')S.exitOpen=false;
  if(c==='S'){S.cp={x:k*CW+16,r};row[k]='_';}
 }));
 S.en.forEach(e=>resetFoe(S,e));
 S.p=newPlayer(S,{max:carry.max||4,sword:!!(L.sword||carry.sword),kunai:carry.kunai||0,edgeUp:carry.edgeUp||0});
 return S;
}
function newPlayer(S,o){return{x:S.cp.x,y:FY(S.cp.r),vx:0,vy:0,f:1,st:'ground',t:0,ph:0,hp:o.max,max:o.max,sword:o.sword,kunai:o.kunai,edgeUp:o.edgeUp,
 act:null,at:0,cut:0,hitDone:false,bufA:0,bufU:0,bufD:0,grabCd:0,inv:0,riposte:0,fallY:0,edge:0,ld:1,lr:0,ax:0,ay:0,crouch:false,deadT:0,why:''};}
function resetFoe(S,e){Object.assign(e,{x:e.hx,y:FY(e.r),vx:0,f:-1,hp:FOES[e.type].hp,st:'idle',t:0,cd:.8,aware:false,ph:0,flash:0,guard:0,heavy:false,combo:0});}
function respawn(S){
 const L=LEVELS[S.lv];
 L.map.forEach((s,r)=>[...s].forEach((c,k)=>{if(c==='~'||c==='i')S.map[r][k]=c;}));
 S.loose={};S.ice={};S.falling=[];S.proj=[];S.plates={};
 for(const g of Object.values(S.gates))if(g.id==='C'||g.id==='D'){g.open=0;g.hold=0;}
 S.en.forEach(e=>{if(e.st!=='dead')resetFoe(S,e);});
 S.p=newPlayer(S,S.p);
}
const rnd=S=>(S.seed=(S.seed*16807)%2147483647)/2147483647;
const cell=(S,c,r)=>c<0||c>=S.w?'#':r<0||r>=S.h?'.':S.map[r][c];
const isWall=k=>k==='#'||k==='<'||k==='>';
const solid=(S,c,r)=>isWall(cell(S,c,r));
const isAir=k=>k==='.'||k===','||k==='*'||k==='R';
const hasFloor=(S,c,r)=>{const k=cell(S,c,r);return !isWall(k)&&(!isAir(k)||solid(S,c,r+1));};
const col=x=>Math.floor(x/CW);
const rowOf=y=>Math.floor((y-1)/CH);
const moverX=(m,t)=>{const u=(t/CYC+(m.ph||0))%1;return(m.a+(m.b-m.a)*(.5-.5*Math.cos(u*6.28318)))*CW+16;};
const moverAt=(S,x,r)=>S.movers.find(m=>m.r===r&&Math.abs(x-moverX(m,S.time))<23);
const supported=(S,x,r)=>hasFloor(S,col(x-4),r)||hasFloor(S,col(x+4),r)||!!moverAt(S,x,r);
/* armadilhas com relógio */
const bladePos=(S,c)=>{const t=(S.time+c*.4)%1.6;return t<.15?1:t<.65?1-(t-.15)/.5:t<1.52?0:(t-1.52)/.08;};
const PEND=46;
const pendA=(S,c)=>Math.sin((S.time/2.4+c*.25)*6.28318)*1.05;
const fireT=(S,c)=>(S.time+c*.3)%2.4;      // aceso de 0 a 1; avisa de 2 a 2,4
const dartT=(S,c,r)=>(S.time+r*.6+c*.2)%2.4;
const gateAt=(S,c,r)=>S.gates[c+','+r];
function clearLine(S,a,b,r){
 for(let c=col(Math.min(a,b));c<=col(Math.max(a,b));c++){
  if(solid(S,c,r))return false;
  const g=gateAt(S,c,r);if(g&&g.open<.7&&g.x>Math.min(a,b)&&g.x<Math.max(a,b))return false;}
 return true;
}
/* move na horizontal, respeitando paredes, portões e, no ar, a borda dos pisos */
function moveX(S,o,dx,air){
 if(!dx)return true;
 const d=Math.sign(dx),nx=o.x+dx,c=col(nx+d*7);
 for(const r of new Set([rowOf(o.y),rowOf(o.y-34)])){
  if(solid(S,c,r)){o.x=d>0?c*CW-7.01:(c+1)*CW+7.01;return false;}
  for(const k of[c-1,c,c+1]){const g=gateAt(S,k,r);if(g&&g.open<.7&&Math.abs(nx-g.x)<10&&(g.x-o.x)*d>0)return false;}}
 if(air)for(let r=rowOf(o.y)-1;r<=rowOf(o.y);r++)
  if(hasFloor(S,c,r)&&o.y>FY(r)+2&&o.y-36<FY(r)+8&&!hasFloor(S,col(o.x),r))return false;
 o.x=nx;return true;
}
function ledgeAbove(S,x,r,f){
 let best=null;
 for(let k=Math.round(x/CW)-1;k<=Math.round(x/CW)+1;k++)for(const d of[1,-1]){
  const oc=d>0?k-1:k,fc=d>0?k:k-1,dist=Math.abs(x-k*CW)+(d===f?0:9);
  if(Math.abs(x-k*CW)<=27&&!hasFloor(S,oc,r-1)&&!solid(S,oc,r-1)&&hasFloor(S,fc,r-1)&&!solid(S,oc,r)&&(!best||dist<best.dist))best={edge:k*CW,d,dist};}
 return best;
}
function ledgeBelow(S,x,r){
 for(const d of[1,-1]){                    // d = lado em que fica o piso
  const k=d>0?col(x+4):col(x-4)+1,oc=d>0?k-1:k;
  if(Math.abs(x-k*CW)<=15&&hasFloor(S,d>0?k:k-1,r)&&!hasFloor(S,oc,r)&&!solid(S,oc,r)&&!solid(S,oc,r+1))return{edge:k*CW,d};}
 return null;
}
const ropeCell=(S,c,r)=>'RJ'.includes(cell(S,c,r));
function setSt(p,st){p.st=st;p.t=0;}
function die(S,why){const p=S.p;if(p.st==='dead')return;p.hp=0;setSt(p,'dead');p.act=null;p.vx=0;p.why=why;S.ev.push(['die',p.x,p.y,why]);}
function hurt(S,n,dir,why){
 const p=S.p;if(p.st==='dead'||p.st==='win'||p.inv>0)return;
 p.hp-=n;p.inv=.8;S.ev.push(['hurt',p.x,p.y-24]);
 if(p.hp<=0)return die(S,why);
 if(p.st==='fight'){p.act='stag';p.at=0;}else if(p.st==='ground'||p.st==='roll')setSt(p,'hurt');
 if(p.st==='fight'||p.st==='hurt'){const r=rowOf(p.y);if(dir&&supported(S,p.x+dir*14,r))moveX(S,p,dir*8);}
}
function target(S,max){
 const p=S.p,r=rowOf(p.y);let b=null;
 for(const e of S.en)if(e.st!=='dead'&&e.r===r){const d=Math.abs(e.x-p.x);if(d<max&&(!b||d<Math.abs(b.x-p.x))&&clearLine(S,p.x,e.x,r))b=e;}
 return b;
}
/* ninguém atravessa um inimigo de pé: só rolando */
const foeAhead=(S,v)=>S.en.some(e=>e.st!=='dead'&&Math.abs(e.y-S.p.y)<40&&(e.x-S.p.x)*v>0&&Math.abs(e.x-S.p.x)<17);
const bodyH=p=>p.st==='roll'?17:p.st==='ground'&&p.crouch?21:p.st==='dead'?0:38;
function step(S,I,dt){S.time+=dt;S.ev.length=0;stepPlayer(S,I,dt);stepFoes(S,dt);stepProj(S,dt);stepWorld(S,dt);}
function strike(S,p,dir){if(dir)p.f=dir;p.act='strike';p.at=0;p.cut=p.cut?0:1;p.hitDone=false;S.ev.push(['swing',p.x,p.y]);}
function throwKunai(S,p){if(p.kunai<=0){S.ev.push(['empty']);return false;}p.kunai--;p.act='throw';p.at=0;S.proj.push({x:p.x+p.f*10,y:p.y-27,vx:p.f*290,own:1,k:'kunai'});S.ev.push(['throw',p.x,p.y]);return true;}
function roll(S,p,dir){if(dir)p.f=dir;p.act=null;p.crouch=false;setSt(p,'roll');S.ev.push(['roll',p.x,p.y]);}

function stepPlayer(S,I,dt){
 const p=S.p,dir=(I.r?1:0)-(I.l?1:0);let r=rowOf(p.y);
 p.t+=dt;p.inv=Math.max(0,p.inv-dt);p.grabCd=Math.max(0,p.grabCd-dt);p.riposte=Math.max(0,p.riposte-dt);
 p.bufA=I.ap?.16:Math.max(0,p.bufA-dt);p.bufU=I.up?.12:Math.max(0,p.bufU-dt);p.bufD=I.dp?.12:Math.max(0,p.bufD-dt);
 if(p.st==='ground'||p.st==='fight'||p.st==='roll'||p.st==='hurt'){ // carona na plataforma
  const m=!hasFloor(S,col(p.x-4),r)&&!hasFloor(S,col(p.x+4),r)&&S.movers.find(m=>m.r===r&&Math.abs(p.x-moverX(m,S.time-dt))<23);
  if(m)moveX(S,p,moverX(m,S.time)-moverX(m,S.time-dt));}
 S.near='';
 switch(p.st){
 case'dead':
  p.deadT+=dt;
  if(p.y<FY(r)&&!supported(S,p.x,r)||p.vy>0){p.vy+=GRAV*dt;const ny=p.y+p.vy*dt;if(supported(S,p.x,r)&&p.y<=FY(r)&&ny>=FY(r)){p.y=FY(r);p.vy=0;}else p.y=ny;}
  return;
 case'win':return;
 case'hurt':if(p.t>.35)setSt(p,'ground');break;
 case'ground':{
  if(!supported(S,p.x,r)){setSt(p,'air');p.vy=0;p.fallY=p.y;break;}
  p.y=FY(r);
  const here=cell(S,col(p.x),r),foe=p.sword&&target(S,96);
  if(p.act){p.at+=dt;if(p.at>.26)p.act=null;}
  if(p.sword&&p.bufA>0){p.bufA=0;setSt(p,'fight');p.vx=0;strike(S,p,dir);break;}
  if(I.kp&&!p.act&&throwKunai(S,p))p.vx*=.3;
  if(foe&&foe.aware&&Math.abs(foe.x-p.x)<90){setSt(p,'fight');p.act=null;p.vx=0;S.ev.push(['draw',p.x,p.y]);break;}
  S.near=here==='E'&&S.exitOpen?'E':here==='N'?'N':'67'.includes(here)&&!S.levers[here]?'L':ropeCell(S,col(p.x),r)&&Math.abs(p.x-col(p.x)*CW-16)<14?'R':'';
  if(p.bufU>0&&S.near){
   p.bufU=0;p.vx=0;
   if(S.near==='E'){S.done=true;setSt(p,'win');S.ev.push(['door',p.x,p.y]);break;}
   if(S.near==='N'){S.talk=col(p.x)+','+r;S.ev.push(['talk',p.x,p.y]);break;}
   if(S.near==='L'){S.levers[here]=1;const id=here==='6'?'F':'G';for(const g of Object.values(S.gates))if(g.id===id){g.hold=1e9;S.ev.push(['gate',g.x,FY(g.r)]);}S.ev.push(['lever',p.x,p.y]);break;}
   p.x=col(p.x)*CW+16;p.y-=4;setSt(p,'rope');S.ev.push(['grab',p.x,p.y-40]);break;}
  if(I.dp){
   if(Math.abs(p.vx)>62&&p.sword!==null){roll(S,p,dir);break;}
   const l=ledgeBelow(S,p.x,r);if(l){p.edge=l.edge;p.ld=l.d;p.lr=r;p.f=l.d;p.ax=p.x;p.ay=p.y;p.vx=0;setSt(p,'down');break;}}
  p.crouch=I.d&&Math.abs(p.vx)<30;
  if(p.bufU>0&&!p.crouch){
   p.bufU=0;
   if(dir||Math.abs(p.vx)>50){
    if(dir)p.f=dir;
    p.vx=p.f*(Math.abs(p.vx)>62?146:112);p.vy=-130;p.fallY=p.y;p.y-=.1;setSt(p,'air');S.ev.push(['jump',p.x,p.y]);break;}
   const l=ledgeAbove(S,p.x,r,p.f);p.vx=0;p.ax=p.x;p.ay=p.y;p.lr=r-1;
   if(l){p.edge=l.edge;p.ld=l.d;p.f=l.d;}else p.edge=-1;
   if(cell(S,col(p.x),r-1)==='~')shake(S,col(p.x),r-1);
   setSt(p,'hop');S.ev.push(['jump',p.x,p.y]);break;}
  const ice=here==='=',top=p.crouch?0:I.w?36:ice?112:100;
  if(dir&&!p.crouch)p.f=dir;
  const want=p.crouch?0:dir*top,ac=(want===0||want*p.vx<0?ice?170:800:ice?260:620)*dt;
  p.vx+=Math.max(-ac,Math.min(ac,want-p.vx));
  let dx=p.vx*dt;
  if(I.w&&dir&&!supported(S,p.x+dir*2,r)){dx=0;p.vx=0;}
  if(foeAhead(S,dx)||!moveX(S,p,dx))p.vx=0;
  const o=p.ph;p.ph+=Math.abs(p.vx)*dt/(I.w?30:62);
  if(Math.floor(o*2)!==Math.floor(p.ph*2)&&!I.w)S.ev.push(['step',p.x,p.y]);
  if(cell(S,col(p.x),r)==='^'&&Math.abs(p.vx)>62)die(S,'Os espinhos não perdoam quem corre');
  break;}
 case'roll':{
  if(!supported(S,p.x,r)){setSt(p,'air');p.vy=0;p.fallY=p.y;break;}
  p.vx=p.f*160;const nx=p.x+p.vx*dt;
  if(supported(S,nx+p.f*5,r))moveX(S,p,p.vx*dt);else p.vx=0;
  if(cell(S,col(p.x),r)==='^')die(S,'Rolar sobre espinhos foi má ideia');
  for(let c=col(p.x)-1;c<=col(p.x)+1;c++)if(cell(S,c,r)==='o'&&Math.abs(c*CW+16-p.x)<12)smash(S,c,r);
  if(p.t>.44){p.vx*=.4;setSt(p,'ground');
   for(const e of S.en)if(e.st!=='dead'&&e.r===r&&Math.abs(e.x-p.x)<16){const d=p.f;if(supported(S,e.x+d*20,r))p.x=e.x+d*18;}}
  break;}
 case'air':{
  p.vy=Math.min(p.vy+GRAV*dt,420);
  if(p.t>.25&&dir&&Math.abs(p.vx)<40)p.vx+=dir*60*dt;
  if(foeAhead(S,p.vx)||!moveX(S,p,p.vx*dt,true))p.vx=0;
  r=rowOf(p.y);
  if(!p.grabCd&&!I.d){const c=col(p.x),q=rowOf(p.y-30);
   if(ropeCell(S,c,q)&&Math.abs(p.x-c*CW-16)<9){p.x=c*CW+16;p.vx=p.vy=0;setSt(p,'rope');S.ev.push(['grab',p.x,p.y-40]);return;}}
  if(p.vy>-20&&!p.grabCd&&!I.d)for(let k=Math.round(p.x/CW)-1;k<=Math.round(p.x/CW)+1;k++)for(let q=r-1;q<=r;q++){
   const d=p.f,oc=d>0?k-1:k,fc=d>0?k:k-1,h=p.y-FY(q);
   if(h>5&&h<54&&Math.abs(p.x-(k*CW-d*6))<9&&hasFloor(S,fc,q)&&!hasFloor(S,oc,q)&&!solid(S,oc,q)){
    p.edge=k*CW;p.ld=d;p.lr=q;p.vx=p.vy=0;setSt(p,'hang');S.ev.push(['grab',p.x,p.y-40]);return;}}
  const ny=p.y+p.vy*dt;
  for(let q=r;q<=r+1;q++)if(p.vy>0&&p.y<=FY(q)+.01&&ny>=FY(q)&&supported(S,p.x,q)){
   const fall=FY(q)-p.fallY;p.y=FY(q);p.vy=0;p.vx*=.55;setSt(p,'ground');S.ev.push(['land',p.x,p.y,fall]);
   if(cell(S,col(p.x),q)==='^')return die(S,'Você caiu sobre os espinhos');
   if(fall>175)return die(S,'A queda foi alta demais');
   if(fall>110)hurt(S,1,0,'A queda foi alta demais');
   return;}
  p.y=ny;
  if(p.y>S.h*CH+60)die(S,'Você caiu no abismo');
  break;}
 case'rope':{
  const c=col(p.x);let top=rowOf(p.y-30);while(ropeCell(S,c,top-1))top--;
  p.vx=0;p.vy=0;
  const v=I.u?-62:I.d?92:0;p.y+=v*dt;p.ph+=v*dt/40;
  p.y=Math.max(top*CH+44,p.y);
  if(dir)p.f=dir;
  const q=rowOf(p.y);
  if(hasFloor(S,c,q)&&p.y>=FY(q)){p.y=FY(q);setSt(p,'ground');p.fallY=p.y;break;}
  if(!ropeCell(S,c,rowOf(p.y-26))){setSt(p,'air');p.fallY=p.y;p.grabCd=.4;break;}
  if((I.up&&dir)||(dir&&p.bufA>0)){p.bufU=p.bufA=0;p.vx=dir*126;p.vy=-125;p.fallY=p.y;p.grabCd=.35;setSt(p,'air');S.ev.push(['jump',p.x,p.y]);}
  break;}
 case'hop':{
  const gx=p.edge>=0?p.edge-p.ld*6:p.ax,gy=p.edge>=0?FY(p.lr)+47:p.ay-9;
  if(p.edge>=0){const k=Math.min(1,Math.max(0,(p.t-.1)/.22));p.x=p.ax+(gx-p.ax)*k;p.y=p.ay+(gy-p.ay)*k;if(k>=1){setSt(p,'hang');S.ev.push(['grab',p.x,p.y-40]);}}
  else{const k=Math.max(0,(p.t-.1)/.36);p.y=p.ay-36*k*(1-k);if(k>=1){p.y=p.ay;setSt(p,'ground');}}
  break;}
 case'hang':{
  const ty=FY(p.lr)+47,tx=p.edge-p.ld*6;p.x+=(tx-p.x)*Math.min(1,dt*18);p.y+=(ty-p.y)*Math.min(1,dt*18);
  if(!hasFloor(S,p.ld>0?col(p.edge+2):col(p.edge-2),p.lr)||I.dp||(I.d&&p.t>.5)){p.x=tx;setSt(p,'air');p.vy=0;p.vx=0;p.fallY=p.y;p.grabCd=.3;break;}
  if((p.bufU>0||I.u&&p.t>.22)&&p.t>.1){p.bufU=0;p.ax=tx;p.ay=ty;setSt(p,'climb');S.ev.push(['climb',p.x,p.y]);}
  break;}
 case'climb':{
  const k=Math.min(1,p.t/.55),a=Math.min(1,k*1.5),b=Math.max(0,k*2-1);
  p.y=p.ay-47*a;p.x=p.ax+p.ld*16*b;
  if(k>=1){p.y=FY(p.lr);p.vx=0;setSt(p,'ground');}
  break;}
 case'down':{
  const k=Math.min(1,p.t/.45),b=Math.min(1,k*2),a=Math.max(0,k*1.6-.6);
  p.x=p.ax+(p.edge-p.ld*6-p.ax)*b;p.y=p.ay+47*a;
  if(k>=1)setSt(p,'hang');
  break;}
 case'fight':{
  if(!supported(S,p.x,r)){setSt(p,'air');p.act=null;p.vy=0;p.vx=0;p.fallY=p.y;break;}
  const e=target(S,120);p.at+=dt;p.vx=0;p.crouch=false;
  if(e&&!p.act)p.f=e.x>p.x?1:-1;
  if(p.act==='strike'){
   if(p.at>.08&&p.at<.24)for(const a of S.proj)if(!a.own&&!a.dead&&(a.x-p.x)*p.f>-6&&Math.abs(a.x-p.x)<34&&Math.abs(a.y-p.y+25)<20){a.dead=1;S.ev.push(['clang',a.x,a.y]);}
   if(!p.hitDone&&p.at>=.13){p.hitDone=true;
    if(e&&Math.abs(e.x-p.x)<42&&(e.x-p.x)*p.f>0)strikeFoe(S,e);
    for(const g of Object.values(S.gates))if(g.id==='x'&&g.open<1&&g.r===r&&(g.x-p.x)*p.f>0&&Math.abs(g.x-p.x)<40)breakBar(S,g);
    for(let c=col(p.x)-1;c<=col(p.x)+1;c++)if(cell(S,c,r)==='o'&&(c*CW+16-p.x)*p.f>-10&&Math.abs(c*CW+16-p.x)<34)smash(S,c,r);}
   if(p.at>.36)p.act=null;
  }else if(p.act==='parry'){if(p.at>.42)p.act=null;}
  else if(p.act==='recoil'){if(p.at>.26)p.act=null;}
  else if(p.act==='throw'){if(p.at>.28)p.act=null;}
  else if(p.act==='stag'){if(p.at>.34)p.act=null;}
  if(!p.act||p.act==='recoil'&&p.bufD>0){
   if(p.bufD>0){p.bufD=0;roll(S,p,dir);break;}
   if(p.bufA>0){p.bufA=0;strike(S,p,0);}
   else if(I.kp&&e&&e.aware)throwKunai(S,p);
   else if(!e||!e.aware)setSt(p,'ground');
   else if(p.bufU>0){p.bufU=0;p.act='parry';p.at=0;}
   else if(dir){
    const nx=p.x+dir*60*dt;p.ph+=dt*1.6;p.vx=dir*60;
    if(supported(S,nx+dir*4,r)&&!'b^'.includes(cell(S,col(nx+dir*6),r))&&!((e.x-p.x)*dir>0&&Math.abs(e.x-nx)<22))moveX(S,p,dir*60*dt);
    else if((e.x-p.x)*dir<0||Math.abs(e.x-p.x)>70)setSt(p,'ground');}}
  break;}
 }
 if(p.st==='dead'||p.st==='win')return;
 r=rowOf(p.y);
 // armadilhas
 for(let c=col(p.x)-1;c<=col(p.x)+1;c++){const cx=c*CW+16;
  for(const q of new Set([r,rowOf(p.y-30)])){const k=cell(S,c,q);
   if(k==='b'&&Math.abs(p.x-cx)<8&&bladePos(S,c)>.6)return die(S,'As lâminas se fecharam');
   if(k==='f'&&Math.abs(p.x-cx)<11&&p.y>FY(q)-34&&p.y<FY(q)+2&&fireT(S,c)<1&&p.st!=='roll')hurt(S,1,Math.sign(p.x-cx)||-p.f,'O fogo venceu você');
   if(k==='i'&&Math.abs(p.x-cx)<20&&!S.ice[c+','+q]){S.ice[c+','+q]={t:0,y:q*CH+8,vy:0};S.ev.push(['shake',cx,q*CH+10]);}}}
 for(let c=col(p.x)-2;c<=col(p.x)+2;c++)if(cell(S,c,r)==='w'&&p.st!=='roll'){
  const a=pendA(S,c),tx=c*CW+16+Math.sin(a)*PEND,ty=r*CH+2+Math.cos(a)*PEND;
  if(Math.abs(p.x-tx)<10&&ty>p.y-bodyH(p))hurt(S,1,Math.sign(p.x-tx)||1,'A lâmina do pêndulo acertou você');}
 // itens e avisos
 for(const q of new Set([r,rowOf(p.y-28)])){const c=col(p.x),k=cell(S,c,q);if((k==='$'||k==='*')&&Math.abs(p.x-c*CW-16)<13){S.map[q][c]=k==='$'?'_':'.';S.coins++;S.ev.push(['coin',c*CW+16,q*CH+(k==='$'?40:30)]);}}
 if(p.st==='ground'||p.st==='fight'||p.st==='roll'){
  const c=col(p.x),k=cell(S,c,r);
  if(k==='~')shake(S,c,r);
  if(k==='h'&&p.hp<p.max){p.hp=Math.min(p.max,p.hp+2);S.map[r][c]='_';S.ev.push(['heal',p.x,p.y-20]);}
  if(k==='H'){p.max++;p.hp=p.max;S.map[r][c]='_';S.ev.push(['scroll',p.x,p.y-20]);}
  if(k==='K'){p.sword=true;S.map[r][c]='_';S.ev.push(['katana',p.x,p.y-20]);}
  if(k==='q'){p.kunai+=3;S.map[r][c]='_';S.ev.push(['kunais',p.x,p.y-20]);}
  if(k==='k'&&(S.cp.x!==c*CW+16||S.cp.r!==r)){S.cp={x:c*CW+16,r};p.hp=Math.min(p.max,p.hp+2);S.ev.push(['shrine',p.x,p.y-20]);}
  if(p.st==='ground'&&(k==='Y'||cell(S,c-1,r)==='Y'&&p.x<c*CW+14)){S.won=true;S.done=true;p.f=-1;p.vx=0;setSt(p,'win');}
  const h=LEVELS[S.lv].hints[c+','+r];
  if(h&&S.hintKey!==c+','+r){S.hint=h;S.hintKey=c+','+r;S.ev.push(['hint']);}
 }
}
/* presente do personagem, entregue uma única vez ao fim da conversa */
function finishTalk(S,key){
 const n=LEVELS[S.lv].npcs[key],p=S.p;S.talk='';if(!n||S.met[key])return'';S.met[key]=1;if(n.tied)S.saved++;
 S.ev.push(['gift',p.x,p.y-20]);
 if(n.gift==='moedas'){S.coins+=n.n;return'Você ganhou '+n.n+' moedas';}
 if(n.gift==='kunai'){p.kunai+=n.n;return'Você ganhou '+n.n+' kunais (tecla C)';}
 if(n.gift==='pocao'){p.hp=Math.min(p.max,p.hp+n.n);return'Sua vida foi recuperada';}
 if(n.gift==='vida'){p.max++;p.hp=p.max;return'Sua vida máxima aumentou';}
 if(n.gift==='lamina'){p.edgeUp++;return'Sua lâmina está mais afiada';}
 return'';
}
function smash(S,c,r){S.map[r][c]='_';const x=c*CW+16;S.ev.push(['smash',x,FY(r)]);
 if(rnd(S)<.25&&S.p.hp<S.p.max){S.p.hp++;S.ev.push(['heal',x,FY(r)-14]);}else{const n=2+Math.floor(rnd(S)*3);S.coins+=n;for(let i=0;i<n;i++)S.ev.push(['coin',x+i*5-5,FY(r)-16]);}}
function breakBar(S,g){g.open=1;S.map[g.r][col(g.x)]='_';S.ev.push(['break',g.x,FY(g.r)]);}
function killFoe(S,e){e.st='dead';e.t=0;S.kills++;const F=FOES[e.type];S.coins+=F.boss?15:2;S.ev.push(['kill',e.x,e.y,e.type]);
 if(F.boss){S.exitOpen=S.exitOpen||e.type!=='X';for(const g of Object.values(S.gates))if(g.id==='Z'){g.hold=1e9;S.ev.push(['gate',g.x,FY(g.r)]);}if(e.type!=='X')S.ev.push(['open',e.x,e.y]);}}
function wound(S,e,n){
 const first=e.hp;e.hp-=n;e.aware=true;e.flash=.15;S.ev.push(['hit',e.x,e.y-24]);
 if(e.hp<=0)return killFoe(S,e);
 if(e.type==='X'&&first>5&&e.hp<=5){S.ev.push(['rage',e.x,e.y]);e.cd=.3;}
 if(e.st!=='wind'){e.st='stag';e.t=.22;e.guard=1.1;const d=Math.sign(e.x-S.p.x)||1;if(footOk(S,e,d,12))moveX(S,e,d*9);}
}
function strikeFoe(S,e){
 const F=FOES[e.type],p=S.p,back=(p.x-e.x)*e.f<0,open=e.st==='parried'||!e.aware||back;
 // quem acabou de levar um golpe fecha a guarda: atacar sem parar não funciona
 if(!open&&e.st!=='wind'&&rnd(S)<(e.guard>0?.92:F.block)*(S.easy?.75:1)){
  e.st='block';e.t=0;e.cd=0;p.act='recoil';p.at=0;S.ev.push(['clang',(p.x+e.x)/2,p.y-26]);return;}
 wound(S,e,1+(open?1:0)+(p.edgeUp||0));p.riposte=0;
}
const footOk=(S,e,d,n)=>{const c=col(e.x+d*n);return hasFloor(S,c,e.r)&&!'bwf^~'.includes(cell(S,c,e.r));};
function stepFoes(S,dt){
 const p=S.p,pr=rowOf(p.y);
 for(const e of S.en){
  const F=FOES[e.type],rage=e.type==='X'&&e.hp<=5?.72:1,ez=(S.easy?1.3:1)*rage;e.t+=dt;e.flash=Math.max(0,e.flash-dt);e.guard=Math.max(0,e.guard-dt);e.vx=0;
  if(e.st==='dead')continue;
  const r=e.r,d=Math.sign(p.x-e.x)||1,dist=Math.abs(p.x-e.x);
  const sees=p.st!=='dead'&&p.st!=='win'&&pr===r&&dist<(F.bow?250:e.aware?210:140)&&clearLine(S,p.x,e.x,r);
  if(!sees){if(e.aware&&e.st!=='idle'){e.st='idle';e.t=0;}e.aware=false;continue;}
  if(!e.aware){e.aware=true;e.st='fight';e.cd=.7*ez;S.ev.push([F.boss?'boss':'alert',e.x,e.y-44,e.type]);}
  const go=(s,v)=>{if(footOk(S,e,s,10)){e.vx=s*v;e.ph+=dt*v/34;moveX(S,e,s*v*dt);}};
  if(e.st!=='wind'&&e.st!=='rec'&&e.st!=='parried')e.f=d;
  const wind=(e.heavy?F.wind+.25:F.wind)*ez;
  switch(e.st){
  case'idle':e.st='fight';break;
  case'fight':
   e.cd-=dt;
   if(F.bow&&dist>62){if(e.cd<=0){e.st='aim';e.t=0;S.ev.push(['aim',e.x,e.y]);}break;}
   if(dist>F.gap)go(d,F.spd);else if(dist<F.gap-10)go(-d,F.spd*.7);
   if(e.cd<=0&&dist<F.gap+5&&!['hang','climb','rope'].includes(p.st)){
    e.heavy=!!F.heavy&&rnd(S)<F.heavy;e.st='wind';e.t=0;S.ev.push([e.heavy?'heavy':'wind',e.x,e.y]);}
   break;
  case'aim':if(e.t>.55*ez){e.st='rec';e.t=0;e.cd=(F.cd[0]+rnd(S)*(F.cd[1]-F.cd[0]))*ez;S.proj.push({x:e.x+e.f*12,y:e.y-27,vx:e.f*215,own:0,k:'flecha'});S.ev.push(['shoot',e.x,e.y]);}break;
  case'wind':if(e.t>=wind){
   e.st='rec';e.t=0;e.cd=(F.cd[0]+rnd(S)*(F.cd[1]-F.cd[0]))*ez;S.ev.push([e.heavy?'slam':'swing',e.x,e.y]);
   if(e.type==='X'&&rage<1&&!e.combo&&rnd(S)<.5){e.combo=1;e.cd=.05;}else e.combo=0;
   if(dist<F.reach+(e.heavy?6:0)&&!['air','hop','hang','climb','down','roll'].includes(p.st)&&(p.x-e.x)*e.f>0){
    if(p.act==='parry'&&!e.heavy&&(e.x-p.x)*p.f>0){e.st='parried';e.t=0;e.guard=0;p.act=null;p.riposte=.8;S.ev.push(['parry',(p.x+e.x)/2,p.y-26]);}
    else hurt(S,e.heavy?2:1,e.f,'Você foi vencido por: '+F.name);
   }}break;
  case'rec':if(e.t>(e.heavy?.55:.3))e.st='fight';break;
  case'block':if(e.t>.16)e.st='fight';break;
  case'parried':if(e.t>.8)e.st='fight';break;
  case'stag':if(e.t>.5)e.st='fight';break;
  }
 }
}
function stepProj(S,dt){
 const p=S.p;
 for(const a of S.proj){
  if(a.dead)continue;a.x+=a.vx*dt;const r=rowOf(a.y),c=col(a.x),g=gateAt(S,c,r);
  if(solid(S,c,r)||a.x<0||a.x>S.w*CW||g&&g.open<.7&&Math.abs(a.x-g.x)<5){a.dead=1;if(g&&g.id==='x'&&a.own)breakBar(S,g);S.ev.push(['tick',a.x,a.y]);continue;}
  if(a.own){for(const e of S.en)if(e.st!=='dead'&&Math.abs(e.x-a.x)<9&&a.y>e.y-42&&a.y<e.y){
    a.dead=1;const F=FOES[e.type],front=(a.x-e.x)*e.f>=-4;
    if(e.aware&&front&&e.st!=='parried'&&e.st!=='wind'&&rnd(S)<(F.boss?.75:F.block)){S.ev.push(['clang',a.x,a.y]);}else wound(S,e,e.aware?1:2);break;}}
  else if(p.st!=='dead'&&p.st!=='win'&&Math.abs(a.x-p.x)<8&&a.y<p.y&&a.y>p.y-bodyH(p)){
   if(p.st==='fight'&&p.act==='parry'&&(a.vx*p.f)<0){a.own=1;a.vx*=-1.2;S.ev.push(['parry',a.x,a.y]);}
   else if(p.st!=='roll'){a.dead=1;hurt(S,1,Math.sign(a.vx),'Uma flecha acertou você');}}
 }
 S.proj=S.proj.filter(a=>!a.dead);
}
function shake(S,c,r){const k=c+','+r;if(!S.loose[k]){S.loose[k]={t:0};S.ev.push(['shake',c*CW+16,FY(r)]);}}
function stepWorld(S,dt){
 const p=S.p,r=rowOf(p.y),c=col(p.x);
 for(const k in S.loose){const l=S.loose[k];l.t+=dt;
  if(l.t>.5){const[c,r]=k.split(',').map(Number);S.map[r][c]='.';delete S.loose[k];S.falling.push({c,y:FY(r),vy:0});}}
 for(const k in S.ice){const l=S.ice[k],[c,r]=k.split(',').map(Number);l.t+=dt;
  if(l.t>.38){l.vy+=700*dt;l.y+=l.vy*dt;
   if(Math.abs(p.x-(c*CW+16))<10&&l.y+16>p.y-bodyH(p)&&l.y<p.y&&p.st!=='roll')hurt(S,1,0,'O teto desabou sobre você');
   if(l.y+16>FY(r)){S.map[r][c]='_';delete S.ice[k];S.ev.push(['shatter',c*CW+16,FY(r)]);}}}
 S.falling=S.falling.filter(f=>{
  f.vy+=GRAV*dt;const o=f.y;f.y+=f.vy*dt;const r=rowOf(o+.5);
  if(Math.abs(p.x-(f.c*CW+16))<18&&p.y-36>o&&p.y-36<=f.y&&p.st!=='dead')hurt(S,1,0,'Um piso caiu sobre você');
  for(let q=r;q<=r+1;q++)if(o<FY(q)-2&&f.y>=FY(q)-2&&hasFloor(S,f.c,q)){S.ev.push(['crash',f.c*CW+16,FY(q)]);return false;}
  return f.y<S.h*CH+80;});
 for(let k=0;k<S.w;k++){const q=cell(S,k,r);if((q==='<'||q==='>')&&Math.abs(k*CW+16-p.x)<400){const t=dartT(S,k,r);if(t<dt&&S.time>dt*2){const d=q==='>'?1:-1;S.proj.push({x:k*CW+16+d*20,y:FY(r)-27,vx:d*195,own:0,k:'flecha'});S.ev.push(['shoot',k*CW+16,FY(r)]);}}}
 const k=cell(S,c,r),on=(p.st==='ground'||p.st==='fight'||p.st==='roll')&&'12345'.includes(k)?c+','+r:'';
 if(on){
  if(!S.plates[on])S.ev.push(['plate',p.x,p.y]);
  if(k==='5'){if(!S.exitOpen){S.exitOpen=true;S.ev.push(['open',p.x,p.y]);}}
  else{const id='ABCD'['1234'.indexOf(k)];
   for(const g of Object.values(S.gates))if(g.id===id){if(g.hold<=0)S.ev.push(['gate',g.x,FY(g.r)]);g.hold=id<'C'?1e9:S.easy?10:7.5;}}
 }
 S.plates=on?{[on]:1}:{};
 for(const g of Object.values(S.gates)){
  if(g.id==='x')continue;g.hold-=dt;
  if(g.hold>0)g.open=Math.min(1,g.open+dt*1.6);else if(!(Math.abs(p.x-g.x)<14&&r===g.r))g.open=Math.max(0,g.open-dt*.9);
 }
}
