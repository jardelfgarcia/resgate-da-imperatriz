/* ===== PERSONAGENS: esqueleto animado com roupas, armaduras e armas desenhadas por código ===== */
const PI=Math.PI,RAD=PI/180;
const dirv=a=>[Math.sin(a*RAD),Math.cos(a*RAD)];          // 0 = para baixo, 90 = para a frente, 180 = para cima
/* tronco, coxaF, canelaF, coxaT, canelaT, braçoF, antebraçoF, braçoT, antebraçoT, arma */
const P={
 stand:[2,8,0,-8,-12,10,34,-8,16,100],crouch:[40,92,-30,64,-52,34,74,20,60,100],
 r0:[14,38,22,-24,-48,-36,26,44,98,100],r1:[16,10,-10,-8,-86,-10,48,20,74,100],r2:[15,-18,-42,36,-46,26,84,-14,40,100],
 r3:[14,-24,-48,38,22,44,98,-36,26,100],r4:[16,-8,-86,10,-10,20,74,-10,48,100],r5:[15,36,-46,-18,-42,-14,40,26,84,100],
 leap:[20,78,46,-54,-74,72,98,-62,-20,100],fall:[4,36,-18,-8,-54,124,152,-112,-142,100],
 reach:[0,6,-6,-8,-20,172,180,165,178,100],hang:[2,10,-14,-6,-26,176,180,170,180,100],hang2:[4,18,-4,-2,-18,176,180,170,180,100],
 pull:[24,64,-34,14,-40,92,20,84,14,100],kneel:[30,92,-12,28,-74,44,12,30,8,100],
 rope1:[4,52,-30,20,-50,168,178,128,160,100],rope2:[4,26,-46,58,-24,132,160,168,178,100],
 ball:[78,128,-46,112,-60,96,40,80,30,100],
 guard:[8,44,-4,-28,-46,46,94,32,86,128],guard2:[10,36,-8,-22,-42,48,96,34,88,126],
 wind:[-8,32,-10,-36,-48,146,188,134,180,238],cut:[24,64,0,-44,-56,84,92,74,88,80],end:[28,62,-2,-42,-54,58,62,50,58,46],
 wind2:[14,48,-6,-34,-50,-20,40,-30,30,-30],cut2:[6,56,0,-40,-50,96,104,88,100,112],end2:[-2,50,-2,-36,-48,122,150,112,144,170],
 block:[-2,36,-12,-32,-44,74,130,62,122,198],stag:[-18,26,0,-22,-32,34,110,-20,40,160],
 throw1:[-6,30,-10,-32,-46,150,200,-30,10,100],throw2:[22,58,-2,-40,-52,86,90,-50,-20,100],
 aim:[-2,30,-4,-28,-34,90,90,84,20,90],loose:[0,30,-4,-28,-34,90,90,60,-40,90],
 thrustW:[-6,30,-10,-36,-48,30,84,-60,40,92],thrust:[26,66,0,-46,-58,84,90,60,84,90],
 heavyW:[-14,34,-10,-38,-50,160,205,150,198,262],heavyC:[38,72,-6,-46,-60,62,50,54,46,30],
 hurt:[-18,22,4,-24,-28,60,110,-40,-10,150],dead:[86,84,86,78,82,96,92,70,86,92]};
const mix=(a,b,k)=>{k=Math.max(0,Math.min(1,k));return a.map((v,i)=>v+(b[i]-v)*k);};
const runPose=ph=>{const u=((ph%1)+1)%1*6,i=Math.floor(u);return mix(P['r'+i],P['r'+(i+1)%6],u-i);};
/* c roupa, p calça, s pele, h cabelo, b faixa, t detalhe */
const LOOK={
 hero:{c:['#fbf7ee','#a9a7b8'],p:['#5a6fa3','#232c4e'],s:['#efb98a','#a96a45'],h:'#1c1213',b:['#e2392d','#8a1216'],t:'#d9382c',hat:'kasa',scarf:1,foot:'#efe9dc'},
 r:{c:['#9a6f45','#4b301e'],p:['#5f6a4c','#2b3222'],s:['#d9a06f','#8f5a38'],h:'#17100f',b:['#d6c08a','#7d6535'],t:'#d6c08a',hat:'coque',foot:'#7a5a3a'},
 n:{c:['#4a4f7d','#1d2040'],p:['#3b3f68','#171933'],s:['#dda878','#955f3e'],h:'#2b2e52',b:['#a5283c','#5c0f1e'],t:'#a5283c',hat:'capuz',slim:1,foot:'#1b1d38'},
 a:{c:['#5d7f6a','#26402f'],p:['#8a7a58','#463a24'],s:['#d9a06f','#8f5a38'],h:'#17100f',b:['#2e2620','#15100c'],t:'#d6c08a',hat:'jingasa',slim:1,wpn:'arco',foot:'#7a5a3a'},
 l:{c:['#7b5ba0','#35244e'],p:['#5b4a3a','#2a2019'],s:['#d9a06f','#8f5a38'],h:'#17100f',b:['#e0b64c','#7d5a14'],t:'#e0b64c',hat:'jingasa',arm:1,wpn:'lanca',foot:'#3a2c20'},
 g:{c:['#c7402c','#5f140f'],p:['#4c4163','#201a30'],s:['#d9a06f','#8f5a38'],h:'#17100f',b:['#edc456','#8a6416'],t:'#edc456',hat:'kabuto',arm:1,foot:'#2a2230'},
 T:{c:['#d9782c','#6a2c0c'],p:['#4a2f28','#1e110e'],s:['#d99a68','#8a4f30'],h:'#1a0f0c',b:['#f0c04a','#8a5c12'],t:'#ffcf5e',hat:'careca',arm:1,sz:1.16,wpn:'montante',foot:'#2a1a14'},
 V:{c:['#f0ead8','#8d8573'],p:['#c06a24','#5c2b0a'],s:['#e23b2c','#8a130f'],h:'#f4f0e6',b:['#2e2a38','#12101a'],t:'#e8b13c',hat:'tengu',sz:1.1,foot:'#3a2c20'},
 O:{c:['#d2503a','#6b160e'],p:['#5b4a2c','#241b0c'],s:['#d2503a','#6b160e'],h:'#efe6d2',b:['#d9a43c','#6e4a0c'],t:'#ffb03a',hat:'oni',bare:1,sz:1.34,wpn:'clava',foot:'#4a1a10'},
 X:{c:['#4d4468','#17132a'],p:['#8e1f28','#3a080f'],s:['#c9a27c','#7d5638'],h:'#100c16',b:['#f6cb4e','#96690f'],t:'#f6cb4e',hat:'xogum',arm:1,cape:['#a3182a','#3c0611'],sz:1.16,wpn:'montante',foot:'#15101c'}};
const tap=(k,x0,y0,x1,y1,r0,r1)=>{const a=Math.atan2(y1-y0,x1-x0);k.beginPath();k.arc(x0,y0,r0,a+PI/2,a+PI*1.5);k.arc(x1,y1,r1,a-PI/2,a+PI/2);k.closePath();};
const lit=(k,x,y,r,c)=>{const g=k.createLinearGradient(x-r*.7,y-r,x+r*.75,y+r*.9);g.addColorStop(.15,c[0]);g.addColorStop(1,c[1]);return g;};
function limb(k,x0,y0,x1,y1,r0,r1,c){tap(k,x0,y0,x1,y1,r0,r1);k.fillStyle=lit(k,(x0+x1)/2,(y0+y1)/2,Math.max(r0,r1),c);k.fill();k.strokeStyle='rgba(12,6,14,.45)';k.lineWidth=.45;k.stroke();}
const poly=(k,pts)=>{k.beginPath();pts.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.closePath();};
const line=(k,pts,c,w)=>{k.beginPath();pts.forEach((p,i)=>i?k.lineTo(p[0],p[1]):k.moveTo(p[0],p[1]));k.strokeStyle=c;k.lineWidth=w;k.stroke();};

function weapon(k,kind,x,y,ang,L,o){
 const s=dirv(ang),a=Math.atan2(s[1],s[0]);k.save();k.translate(x,y);k.rotate(a);
 if(kind==='lanca'){
  k.fillStyle='#4a2c1a';k.fillRect(-20,-.7,50,1.4);k.fillStyle='#7d5232';k.fillRect(-20,-.7,50,.5);
  k.fillStyle='#c9a23c';k.fillRect(28,-1.3,3,2.6);k.beginPath();k.moveTo(31,-1.2);k.quadraticCurveTo(40,-3.4,46,-3.2);k.quadraticCurveTo(42,1.4,31,1.3);k.closePath();
  k.fillStyle=o.glint?'#fff':lgr(k,0,-3,0,2,['#f8fbff','#8c9ab4']);k.fill();k.fillStyle='#c4302a';k.fillRect(26,-.9,2,4);
 }else if(kind==='clava'){
  poly(k,[[-7,-1.2],[5,-1.6],[30,-4.4],[33,-3],[33,3],[30,4.4],[5,1.6],[-7,1.2]]);k.fillStyle=lgr(k,0,-4,0,4,['#77707c','#2c2733']);k.fill();
  k.fillStyle='#c9ccd8';for(let i=0;i<5;i++)for(let j=-1;j<2;j++){k.beginPath();k.arc(12+i*4.4,j*(1.3+i*.45),.75,0,7);k.fill();}
  k.fillStyle='#c9862c';k.fillRect(-7,-1.5,2,3);k.fillRect(5,-1.9,1.6,3.8);if(o.glint){k.globalCompositeOperation='lighter';k.fillStyle='rgba(255,90,20,.45)';k.fillRect(8,-4,25,8);k.globalCompositeOperation='source-over';}
 }else{
  const n=kind==='montante'?28:22,b=kind==='montante'?1.5:1.05;
  k.fillStyle='#2b1216';k.fillRect(-5.5,-.95,7.5,1.9);k.fillStyle=L.b[0];for(let i=0;i<4;i++)k.fillRect(-5+i*1.8,-.95,.7,1.9);
  k.fillStyle='#e6b942';k.beginPath();k.ellipse(2.2,0,.75,2.1,0,0,7);k.fill();
  k.beginPath();k.moveTo(3,-b);k.quadraticCurveTo(n*.6,-b-1.2,n+2,-3.1);k.lineTo(n+.6,-1.2);k.quadraticCurveTo(n*.6,b*.75,3,b*.8);k.closePath();
  k.fillStyle=o.glint?'#fff':lgr(k,0,-3,0,1.6,['#ffffff','#c3cfe4','#6d7c9c']);k.fill();
  if(o.glint){k.globalCompositeOperation='lighter';k.fillStyle=o.glint===2?'rgba(255,60,30,.55)':'rgba(255,240,170,.5)';k.fillRect(3,-3.6,n,5);k.globalCompositeOperation='source-over';}
 }
 k.restore();
}
const lgr=(k,x0,y0,x1,y1,st)=>{const g=k.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>Array.isArray(c)?g.addColorStop(c[0],c[1]):g.addColorStop(i/(st.length-1),c));return g;};
function leg(k,hx,hy,a,b,L,back,o){
 const p=dirv(a),q=dirv(b),TL=10.5,kx=hx+p[0]*TL,ky=hy+p[1]*TL,ax=kx+q[0]*TL,ay=ky+q[1]*TL,c=back?[L.p[1],shade(L.p[1],.55)]:L.p;
 // pé
 k.save();k.translate(ax,ay-1.1);k.rotate(o.air||o.hang?.7:Math.max(-.2,Math.min(.5,(b+10)*-.004)));
 k.beginPath();k.moveTo(-1.8,-2.4);k.quadraticCurveTo(1,-2.6,2.2,-1);k.quadraticCurveTo(4.8,-.5,4.6,.9);k.lineTo(-2,.9);k.closePath();k.fillStyle=back?shade(L.foot,.6):L.foot;k.fill();k.fillStyle='#2a170f';k.fillRect(-2.2,.7,7,.75);k.restore();
 if(L.arm||L.bare||L.slim){
  const w=L.slim?3.1:3.5;limb(k,kx,ky,ax-q[0]*2,ay-q[1]*2,w*.85,w*.55,L.bare?(back?[L.s[1],shade(L.s[1],.6)]:L.s):L.slim?c:back?['#3a3444','#17131c']:['#6e6780','#2a2534']);
  if(L.arm&&!back)for(let i=1;i<4;i++)line(k,[[kx+q[0]*TL*i/4.4-2.2*q[1],ky+q[1]*TL*i/4.4+2.2*q[0]],[kx+q[0]*TL*i/4.4+2.2*q[1],ky+q[1]*TL*i/4.4-2.2*q[0]]],L.t,.5);
  limb(k,hx,hy,kx,ky,w+1,w+(L.slim?0:.9),c);
  if(L.slim)for(let i=1;i<4;i++)line(k,[[kx+q[0]*(3+i*1.6)-1.9*q[1],ky+q[1]*(3+i*1.6)+1.9*q[0]],[kx+q[0]*(3+i*1.6)+1.9*q[1],ky+q[1]*(3+i*1.6)-1.9*q[0]]],'rgba(255,255,255,.22)',.5);
  return;}
 // hakama: calça larga e pregueada
 const hem=.86,ex=kx+q[0]*TL*hem,ey=ky+q[1]*TL*hem,n1=[p[1],-p[0]],n2=[q[1],-q[0]],nm=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2],w0=4.2,w1=4.7,w2=5.5;
 const side=(s,f)=>[[hx+n1[0]*w0*s*f,hy+n1[1]*w0*s*f],[kx+nm[0]*w1*s*f,ky+nm[1]*w1*s*f],[ex+n2[0]*w2*s*f,ey+n2[1]*w2*s*f]];
 const A=side(1,1),B=side(-1,1);
 k.beginPath();k.arc(hx,hy,w0,0,7);k.fillStyle=lit(k,hx,hy,w0,c);k.fill();
 k.beginPath();k.moveTo(...A[0]);k.quadraticCurveTo(...A[1],...A[2]);k.quadraticCurveTo(ex+q[0]*1.6,ey+q[1]*1.6,...B[2]);k.quadraticCurveTo(...B[1],...B[0]);k.closePath();
 k.fillStyle=lgr(k,kx-5,ky-3,kx+5,ky+3,c);k.fill();k.strokeStyle='rgba(10,8,22,.5)';k.lineWidth=.45;k.stroke();
 for(const f of[.45,-.05,-.5]){const s=side(f>0?1:-1,Math.abs(f));k.beginPath();k.moveTo(...s[0]);k.quadraticCurveTo(...s[1],...s[2]);k.strokeStyle=f>0?'rgba(255,255,255,.2)':'rgba(8,8,24,.42)';k.lineWidth=.6;k.stroke();}
}
const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const shade=(h,f)=>{const c=hexc(h);return'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(f<=1?v*f:v+(255-v)*(f-1)))).toString(16).padStart(2,'0')).join('');};

function head(k,L,o){ // origem no centro da cabeça, olhando para a direita
 const hat=L.hat,skin=(cx=0)=>{k.beginPath();k.moveTo(-2.9,-2);k.quadraticCurveTo(-3.2,-4.4,.2,-4.4);k.quadraticCurveTo(3.4,-4.2,3.4,-1.2);k.lineTo(4.1,.5);k.lineTo(3.4,.9);k.lineTo(3.3,2.2);k.quadraticCurveTo(2.6,3.9,.8,3.6);k.quadraticCurveTo(-2.4,3,-2.9,-2);k.closePath();k.fillStyle=lit(k,0,0,4,L.s);k.fill();};
 const eye=(c='#170c0c')=>{k.fillStyle=c;k.fillRect(1.9,-.75,1.3,.75);k.strokeStyle='#170c0c';k.lineWidth=.55;k.beginPath();k.moveTo(1.3,-1.9);k.lineTo(3.4,-1.35);k.stroke();};
 const hair=()=>{k.beginPath();k.moveTo(1.9,-3.9);k.quadraticCurveTo(-1,-6,-3.4,-3.6);k.quadraticCurveTo(-4.2,-1,-3,2.2);k.lineTo(-1.6,1.9);k.quadraticCurveTo(-1.4,-1.6,.2,-2.4);k.closePath();k.fillStyle=L.h;k.fill();};
 if(hat==='kasa'){
  // rabo de cavalo, rosto sob a sombra e chapéu cônico de palha
  k.beginPath();k.moveTo(-2.6,-1);k.quadraticCurveTo(-6.4,2.2,-5.2+Math.sin(o.wind)*1.2,7.4);k.quadraticCurveTo(-3.4,4.4,-1.6,1.6);k.closePath();k.fillStyle=L.h;k.fill();
  k.beginPath();k.ellipse(.4,-1.5,10.4,2.1,.05,0,7);k.fillStyle='#4a2f16';k.fill();
  skin();hair();eye();k.fillStyle='rgba(60,20,10,.4)';k.beginPath();k.ellipse(.6,-2.2,4,2.3,0,0,7);k.fill();
  k.fillStyle='rgba(60,30,24,.35)';k.fillRect(.6,2.1,2.6,1.2);
  line(k,[[-1.6,-1.6],[1.1,3.6],[2.7,-1.4]],L.t,.55);
  k.beginPath();k.moveTo(-10.2,-1.3);k.quadraticCurveTo(-4.4,-5,-.5,-9.8);k.quadraticCurveTo(.2,-10.6,.9,-9.8);k.quadraticCurveTo(5.2,-4.8,11,-.9);k.quadraticCurveTo(.6,1.5,-10.2,-1.3);k.closePath();
  k.fillStyle=lgr(k,-7,-8,8,1,['#ffe9ac','#dcae5c','#7d5122']);k.fill();k.save();k.clip();
  for(let i=-6;i<=6;i++){k.beginPath();k.moveTo(.2,-10.2);k.quadraticCurveTo(i*.75,-5,i*1.75+.4,1.4);k.strokeStyle=i%2?'rgba(92,52,14,.5)':'rgba(255,246,206,.42)';k.lineWidth=.35;k.stroke();}
  for(let j=1;j<5;j++){k.beginPath();k.ellipse(.3,-10+j*2.15,j*2.35,j*.62,.04,0,PI);k.strokeStyle='rgba(92,52,14,.42)';k.lineWidth=.35;k.stroke();}
  k.beginPath();k.ellipse(.3,-6.9,3.4,1,.04,0,PI);k.strokeStyle=L.t;k.lineWidth=1.15;k.stroke();k.restore();
  k.strokeStyle='#5a3813';k.lineWidth=.5;k.beginPath();k.moveTo(-10.2,-1.3);k.quadraticCurveTo(.6,1.5,11,-.9);k.stroke();
 }else if(hat==='coque'){
  k.fillStyle=L.h;k.beginPath();k.ellipse(-2.6,-5.6,1.5,2.2,-.5,0,7);k.fill();skin();hair();eye();k.fillStyle='rgba(30,14,10,.55)';k.beginPath();k.moveTo(1,1.7);k.lineTo(3.4,1.6);k.lineTo(2.6,3.9);k.lineTo(-.6,3.3);k.closePath();k.fill();
  line(k,[[2.3,-2.6],[1.3,1.6]],'#a34a38',.4);
 }else if(hat==='capuz'){
  k.beginPath();k.moveTo(3.5,-1.9);k.quadraticCurveTo(2.8,-5.4,-.8,-5.2);k.quadraticCurveTo(-4.6,-4.2,-4,.8);k.quadraticCurveTo(-3.4,4.4,1.2,4.3);k.quadraticCurveTo(3.8,3.8,3.8,.5);k.closePath();k.fillStyle=lit(k,0,0,5,L.c);k.fill();
  k.fillStyle=L.s[0];k.fillRect(.2,-1.8,3.5,1.7);k.fillStyle='#120a12';k.fillRect(2,-1.3,1.2,.8);
  k.beginPath();k.moveTo(-3.6,-2.2);k.quadraticCurveTo(-7,-1.6+Math.sin(o.wind),-9.6,-3+Math.sin(o.wind+1)*1.4);k.lineTo(-9,-1.4+Math.sin(o.wind+1)*1.4);k.quadraticCurveTo(-6.4,0,-3.6,-.6);k.closePath();k.fillStyle=L.b[0];k.fill();k.fillRect(-4,-2.6,7.6,.9);
 }else if(hat==='jingasa'){
  skin();hair();eye();k.beginPath();k.moveTo(-7.4,-1.6);k.quadraticCurveTo(-3,-4,0,-6.8);k.quadraticCurveTo(3.4,-4,8,-1.4);k.quadraticCurveTo(.4,.4,-7.4,-1.6);k.closePath();k.fillStyle=lgr(k,-5,-6,6,0,['#8a8296','#383244','#17131f']);k.fill();
  k.fillStyle=L.t;k.beginPath();k.arc(.6,-3.4,1.05,0,7);k.fill();
 }else if(hat==='careca'){
  skin();eye('#ffd23c');k.fillStyle='#1a0f0c';k.beginPath();k.moveTo(-.6,1);k.quadraticCurveTo(1.6,.4,3.8,1.1);k.quadraticCurveTo(4.4,5.6,1.8,7.6);k.quadraticCurveTo(-.6,5.4,-1.6,2);k.closePath();k.fill();
  k.fillStyle=L.b[0];k.fillRect(-3.2,-3.4,6.8,1.25);k.beginPath();k.arc(-2.4,-5.4,1.5,0,7);k.fillStyle=L.h;k.fill();line(k,[[1.4,-2.2],[2.6,1.2]],'#7a2416',.5);
 }else if(hat==='tengu'){
  k.fillStyle=L.h;k.beginPath();k.moveTo(1.2,-4.6);k.quadraticCurveTo(-7,-5.4,-7.6+Math.sin(o.wind),6.4);k.quadraticCurveTo(-4.8,5,-3.2,7.6);k.quadraticCurveTo(-1.8,3,-.6,2);k.closePath();k.fill();
  skin();k.beginPath();k.moveTo(3,-.5);k.quadraticCurveTo(7,-1.3,10.4,-1.5);k.quadraticCurveTo(10.8,.2,9.6,.5);k.quadraticCurveTo(6,1.2,3.2,1.2);k.closePath();k.fillStyle=lgr(k,0,-1.6,0,1.4,['#ff6a4f','#8a130f']);k.fill();
  k.fillStyle='#ffe04a';k.fillRect(1.5,-1.3,1.7,1);k.fillStyle='#120a0a';k.fillRect(2.3,-1.2,.7,.9);k.strokeStyle='#fff';k.lineWidth=1;k.beginPath();k.moveTo(.8,-2.9);k.lineTo(3.4,-1.9);k.stroke();
  k.fillStyle='#fff';k.beginPath();k.moveTo(.4,2);k.quadraticCurveTo(3.4,1.6,3.6,2.4);k.lineTo(1.6,6.6);k.closePath();k.fill();k.fillStyle='#17131f';k.fillRect(.4,-7.2,3.4,2.9);
 }else if(hat==='oni'){
  k.fillStyle=L.h;k.beginPath();k.moveTo(2.6,-4.2);for(let i=0;i<8;i++){const a=-1.2-i*.42;k.lineTo(Math.cos(a)*(i%2?4.4:7.8),Math.sin(a)*(i%2?4.4:7.8));}k.lineTo(-1.4,3.4);k.closePath();k.fill();
  skin();for(const s of[.4,2.9]){k.beginPath();k.moveTo(s-1,-3.8);k.quadraticCurveTo(s-.4,-8.4,s+2.2,-9.6);k.quadraticCurveTo(s+1.6,-6.4,s+1,-3.6);k.closePath();k.fillStyle=lgr(k,0,-9,0,-3,['#fff3cf','#a5793c']);k.fill();}
  k.fillStyle='#fff04a';k.fillRect(1.5,-1.3,1.9,1.1);k.strokeStyle='#2a0705';k.lineWidth=.9;k.beginPath();k.moveTo(.8,-2.4);k.lineTo(3.8,-1.5);k.stroke();
  k.fillStyle='#2a0705';k.fillRect(1,1.5,2.8,1.4);k.fillStyle='#fff';k.fillRect(1.3,.7,.7,1.5);k.fillRect(3,.7,.7,1.5);
 }else{ // kabuto e a versão do xogum
  const big=hat==='xogum',m=big?['#5a5078','#15101f']:['#7a3a30','#2a0f0d'];
  for(let i=0;i<3;i++){k.beginPath();k.moveTo(-1,-1.4+i*1.5);k.lineTo(-5.4-i*.9,.4+i*1.7);k.lineTo(-5.2-i*.9,2+i*1.7);k.lineTo(-.6,.6+i*1.5);k.closePath();k.fillStyle=i%2?m[1]:m[0];k.fill();k.strokeStyle=L.t;k.lineWidth=.3;k.stroke();}
  skin();eye(big?'#ff4a2c':'#170c0c');
  if(big){k.beginPath();k.moveTo(.2,.4);k.lineTo(4.3,.5);k.lineTo(3.9,3.4);k.lineTo(1.2,4.6);k.lineTo(-.8,2.4);k.closePath();k.fillStyle=lgr(k,0,0,0,4,['#7d1a22','#2a060a']);k.fill();k.fillStyle='#f3ead2';k.fillRect(1.6,2,.6,1);k.fillRect(3,2,.6,1);}
  k.beginPath();k.moveTo(-4.4,-1.2);k.quadraticCurveTo(-4.4,-6.6,.4,-6.6);k.quadraticCurveTo(4.4,-6.2,4.6,-2);k.lineTo(6,-1.3);k.lineTo(-4.4,-.6);k.closePath();k.fillStyle=lit(k,0,-3,5,m);k.fill();
  for(let i=-1;i<2;i++){k.beginPath();k.moveTo(.3,-6.6);k.quadraticCurveTo(i*2,-4.6,i*2.8,-1.2);k.strokeStyle='rgba(255,255,255,.2)';k.lineWidth=.4;k.stroke();}
  k.strokeStyle=L.t;k.lineWidth=.7;k.beginPath();k.moveTo(-4.4,-.8);k.lineTo(6,-1.4);k.stroke();
  k.fillStyle=lgr(k,0,-14,0,-3,['#fff2a8',L.t,'#8a6010']);
  if(big){k.beginPath();k.moveTo(2.6,-3.6);k.quadraticCurveTo(-4.4,-8,-3.4,-15);k.quadraticCurveTo(-1.4,-9.6,3,-7.4);k.quadraticCurveTo(7.4,-9.6,9.4,-14.6);k.quadraticCurveTo(10,-7.4,3.6,-3.6);k.closePath();k.fill();k.beginPath();k.arc(3.1,-4.6,1.4,0,7);k.fill();}
  else{k.beginPath();k.moveTo(2.8,-3.2);k.quadraticCurveTo(-.6,-6,-.4,-10.2);k.quadraticCurveTo(1,-7.4,3.2,-6);k.quadraticCurveTo(5.4,-7.4,6.6,-10);k.quadraticCurveTo(6.8,-5.6,3.6,-3.2);k.closePath();k.fill();}
 }
}
/* desenha o lutador olhando para a direita, com os pés em (0,0) */
function fighter(k,ps,L,o){
 const[tq,a1,a2,b1,b2,u1,u2,v1,v2,sw]=ps,TL=10.5,AL=7.2,w=o.wind;
 const h1=dirv(a1),h2=dirv(a2),k1=dirv(b1),k2=dirv(b2);
 const hh=o.hang?25.5:o.air?20:o.roll?9:Math.max((h1[1]+h2[1])*TL,(k1[1]+k2[1])*TL,h1[1]*TL,k1[1]*TL,3)+.4;
 const hx=0,hy=-hh,td=dirv(tq),sx=hx+td[0]*13,sy=hy-td[1]*13,n=[td[1],td[0]];     // n aponta para a frente do corpo
 const at=(a,b)=>[hx+td[0]*13*a+n[0]*b,hy-td[1]*13*a+n[1]*b];
 if(L.cape){k.beginPath();k.moveTo(...at(1,2));for(let i=1;i<=6;i++)k.lineTo(sx-3-i*(2.1+o.move*1.6)+Math.sin(w+i*.8)*i*.35,sy+i*(4.7-o.move*1.4));for(let i=6;i>=1;i--)k.lineTo(sx+1.5-i*(.5+o.move*1.2)+Math.sin(w+i*.8+.6)*i*.3,sy+3+i*(4.9-o.move*1.4));k.closePath();k.fillStyle=lgr(k,sx-14,sy,sx+4,sy+20,L.cape);k.fill();}
 if(L.scarf){k.beginPath();const pt=[];for(let i=0;i<=8;i++){const f=i/8,fl=o.move;pt.push([sx-1-f*(9+fl*13),sy-1.5+f*(11-fl*10)+Math.sin(w*1.3-i*.75)*f*(2.2+fl*1.4),2-f*1.1]);}
  pt.forEach((p,i)=>i?k.lineTo(p[0],p[1]-p[2]):k.moveTo(p[0],p[1]-p[2]));pt.reverse().forEach(p=>k.lineTo(p[0],p[1]+p[2]));k.closePath();k.fillStyle=lgr(k,sx,sy,sx-20,sy+6,['#f04a38','#8f1418']);k.fill();}
 const arm=(p,q,back)=>{const a=dirv(p),b=dirv(q),X=sx+(back?-.4:.2),Y=sy+1.7,ex=X+a[0]*AL,ey=Y+a[1]*AL,wx=ex+b[0]*AL,wy=ey+b[1]*AL,c=back?[L.c[1],shade(L.c[1],.6)]:L.c,s=back?[L.s[1],shade(L.s[1],.7)]:L.s;
  if(L.bare){limb(k,X,Y,ex,ey,3.5,2.9,s);limb(k,ex,ey,wx,wy,2.9,2,s);limb(k,ex+b[0]*3.4,ey+b[1]*3.4,wx-b[0],wy-b[1],2.6,2.3,['#8a7a52','#3a2f16']);}
  else{limb(k,ex,ey,wx,wy,2.1,1.5,L.arm||L.slim?(back?[shade(L.c[1],.8),shade(L.c[1],.45)]:[shade(L.c[1],1.25),L.c[1]]):s);
   if(L.slim||L.arm){limb(k,X,Y,ex,ey,2.9,2.3,c);}
   else{limb(k,X,Y,ex,ey,3.1,3.3,c);k.beginPath();k.moveTo(ex-b[1]*3.2,ey+b[0]*3.2);k.lineTo(ex+b[0]*3.4-b[1]*3.7,ey+b[1]*3.4+b[0]*3.7);k.lineTo(ex+b[0]*3.4+b[1]*2.4,ey+b[1]*3.4-b[0]*2.4);k.lineTo(ex+b[1]*2.6,ey-b[0]*2.6);k.closePath();k.fillStyle=lit(k,ex,ey,3.6,c);k.fill();}
   if(L.arm){const g=lit(k,(X+ex)/2,(Y+ey)/2,4,back?[L.c[1],shade(L.c[1],.5)]:L.c);k.save();k.translate(X,Y-1);k.rotate(-p*RAD*.75);k.fillStyle=g;k.beginPath();k.moveTo(-3.6,-1.2);k.quadraticCurveTo(0,-3,3.6,-1.2);k.lineTo(4,6.4);k.lineTo(-4,6.4);k.closePath();k.fill();for(let i=0;i<4;i++){k.fillStyle=i%2?'rgba(0,0,0,.25)':L.t;k.fillRect(-3.8,.2+i*1.7,7.6,.45);}k.restore();}}
  k.beginPath();k.arc(wx+b[0]*.7,wy+b[1]*.7,L.bare?2:1.55,0,7);k.fillStyle=s[0];k.fill();return[wx+b[0]*.7,wy+b[1]*.7];};
 const kind=L.wpn||'katana';
 const bh=arm(v1,v2,true);
 if(o.sheathed&&kind!=='arco'&&kind!=='clava'&&kind!=='lanca'){const s=dirv(-64);limb(k,hx+4,hy-3.4,hx+s[0]*17,hy-3+s[1]*17,1.2,.9,['#7d2320','#2c0a0c']);k.fillStyle='#e6b942';k.fillRect(hx+4.4,hy-5.4,1,3.6);line(k,[[hx+5,hy-4],[hx+9.4,hy-6.4]],'#241014',1.7);}
 leg(k,hx-.5,hy,b1,b2,L,true,o);leg(k,hx+.4,hy,a1,a2,L,false,o);
 // tronco
 const W=L.bare?1.25:1,A=at(-.08,-3.8*W),B=at(.55,-5*W),C=at(1.08,-3.4*W),Dd=at(1.1,3*W),E=at(.6,5.2*W),F=at(-.08,4*W);
 k.beginPath();k.moveTo(...A);k.quadraticCurveTo(...B,...C);k.quadraticCurveTo(...at(1.2,0),...Dd);k.quadraticCurveTo(...E,...F);k.closePath();k.fillStyle=lgr(k,...at(.6,-5),...at(.4,5),L.bare?L.s:L.c);k.fill();k.strokeStyle='rgba(12,6,14,.4)';k.lineWidth=.45;k.stroke();
 if(L.bare){line(k,[at(.75,-1),at(.68,3.6)],'rgba(60,8,4,.5)',.7);line(k,[at(.5,.8),at(.1,1)],'rgba(60,8,4,.4)',.6);line(k,[at(1.05,-3),at(.2,4.4)],'#5b4a2c',1.6);}
 else if(L.arm){k.save();k.clip();for(let i=0;i<6;i++){const y0=at(.02+i*.17,-6),y1=at(.06+i*.17,6);line(k,[y0,y1],i%2?'rgba(0,0,0,.35)':L.t,i%2?.8:.5);}k.restore();}
 else{const col=L===LOOK.hero?'#c9c4d6':shade(L.c[1],.8);line(k,[at(1.1,2.2),at(.62,1.4),at(.14,-1.6)],col,.9);line(k,[at(1.1,-.6),at(.7,2),at(.36,3.4)],col,.7);line(k,[at(.8,-3),at(.3,-2.6)],'rgba(20,14,40,.18)',.6);}
 // faixa da cintura
 poly(k,[at(-.05,-4.3*W),at(.17,-4.3*W),at(.17,4.5*W),at(-.05,4.4*W)]);k.fillStyle=lgr(k,...at(0,-4),...at(0,4),L.b);k.fill();
 {const t0=at(.05,-4),fl=o.move;for(const z of[0,1]){k.beginPath();k.moveTo(t0[0],t0[1]);k.quadraticCurveTo(t0[0]-3-fl*3,t0[1]+3+z,t0[0]-3-fl*7-z,t0[1]+7.5-fl*5+z*1.5+Math.sin(w+z)*1.2);k.strokeStyle=z?L.b[1]:L.b[0];k.lineWidth=1.5;k.stroke();}}
 // cabeça
 const nx=sx+td[0]*5.8,ny=sy-td[1]*5.8;limb(k,sx,sy,nx,ny,2,1.7,[L.s[1],shade(L.s[1],.7)]);
 if(L.scarf){k.beginPath();k.ellipse(sx+td[0]*1.6,sy-td[1]*1.6,3.5,1.9,tq*RAD*.6,0,7);k.fillStyle=lit(k,sx,sy,3,['#f04a38','#8f1418']);k.fill();}
 k.save();k.translate(nx+.5,ny-1);k.rotate((o.hang?-.1:0)+tq*RAD*(o.fall?1:.42));head(k,L,o);k.restore();
 // arma e braço da frente
 const a=dirv(u1),b=dirv(u2),hxw=sx+.2+(a[0]+b[0])*AL+b[0]*.7,hyw=sy+1.7+(a[1]+b[1])*AL+b[1]*.7;
 if(kind==='arco'&&o.sword){k.save();k.translate(hxw,hyw);k.rotate(PI/2-u2*RAD);k.beginPath();k.moveTo(-3,-15);k.quadraticCurveTo(4.6,-8,1.2,0);k.quadraticCurveTo(4.6,7,-3,12);k.strokeStyle='#5a2c18';k.lineWidth=1.5;k.stroke();k.strokeStyle='#c98a4a';k.lineWidth=.5;k.stroke();
  const pull=o.pull||0;line(k,[[-3,-15],[-3-pull*9,0],[-3,12]],'rgba(240,235,220,.8)',.35);if(o.pull!=null){k.fillStyle='#e8dcc0';k.fillRect(-3-pull*9,-.4,20,.8);k.fillStyle='#dfe6f2';k.beginPath();k.moveTo(17-pull*9,-1.4);k.lineTo(21-pull*9,0);k.lineTo(17-pull*9,1.4);k.fill();}k.restore();}
 else if(o.sword)weapon(k,kind,hxw,hyw,sw,L,o);
 else if(kind==='lanca')weapon(k,'lanca',hxw,hyw,172,L,o);else if(kind==='clava')weapon(k,'clava',hxw,hyw,152,L,o);
 else if(kind==='arco'){k.beginPath();k.arc(hxw+5,hyw,14,PI*.72,PI*1.28);k.strokeStyle='#5a2c18';k.lineWidth=1.4;k.stroke();}
 arm(u1,u2,false);
 if(kind==='arco'){k.save();k.translate(sx-4,sy+4);k.rotate(-.5);k.fillStyle='#5a3a20';k.fillRect(-1.8,-5,3.6,12);k.fillStyle='#e8dcc0';for(let i=0;i<4;i++)k.fillRect(-1.5+i*.9,-9,.5,5);k.restore();}
 if(o.knife){k.save();k.translate(hxw,hyw);k.rotate(-.2);k.fillStyle='#e8eef8';k.beginPath();k.moveTo(0,-1);k.lineTo(7,0);k.lineTo(0,1);k.fill();k.restore();}
}
/* rastro luminoso do golpe */
function slashArc(k,v,up,big,red){const r=big?36:29,s=up?[2.2,-1.9]:[-2.5,.95],e=Math.min(1,v*1.25),a0=s[0]+(s[1]-s[0])*Math.max(0,v*1.4-.55),a1=s[0]+(s[1]-s[0])*e;
 k.save();k.globalCompositeOperation='lighter';k.globalAlpha=Math.max(0,1-Math.max(0,v-.5)*1.8);k.translate(5,-25);k.scale(1.12,.94);
 k.lineCap='butt';const N=18;for(let i=0;i<N;i++){const f=(i+1)/N,b0=a0+(a1-a0)*i/N,b1=a0+(a1-a0)*(i+1.15)/N;for(const[w,c,al]of[[9*f,red?'255,70,30':'110,170,255',.3],[4.4*f,red?'255,150,90':'190,222,255',.6],[1.5*f,'255,255,255',.95]]){k.strokeStyle=`rgba(${c},${al*f*f})`;k.lineWidth=w;k.beginPath();k.arc(0,0,r-w/2+2,b0,b1,a1<a0);k.stroke();}}
 k.restore();}
/* ---------- quem conversa ---------- */
function townsman(k,who,t,tied){
 const b=Math.sin(t*2)*.4,z=who==='crianca'?.72:1;k.save();k.scale(z,z);
 const C={velho:[['#8a8470','#4a4538'],'#d8d2c4'],aldeao:[['#6d86a0','#2f4256'],'#cfc3a0'],crianca:[['#e2707a','#8e2c3c'],'#f2d27a'],monge:[['#e08a34','#7d3f0e'],'#5a2c12'],criada:[['#7fae9a','#33564a'],'#e8a0a8']}[who];
 const sk=['#edba8c','#a96d48'];
 if(who==='monge'||who==='velho')line(k,[[9,0],[9,-37]],who==='monge'?'#c9a23c':'#6b4526',1.3);
 if(who==='monge'){k.strokeStyle='#e6c054';k.lineWidth=.9;k.beginPath();k.arc(9,-39,2.4,0,7);k.stroke();}
 k.beginPath();k.moveTo(-3.6,-28+b);k.quadraticCurveTo(-7,-14,-7.6,-.6);k.quadraticCurveTo(0,1.6,7.4,-.6);k.quadraticCurveTo(6.4,-14,3.6,-28+b);k.closePath();k.fillStyle=lgr(k,-7,-20,7,-6,C[0]);k.fill();
 k.fillStyle=C[1];k.fillRect(-5.6,-18+b*.5,11.2,3.2);line(k,[[-2,-28+b],[1,-22+b],[3,-28+b]],'#f3ead8',.9);line(k,[[1,-14],[.4,-1]],'rgba(0,0,0,.25)',.7);
 limb(k,-3.6,-26+b,-3.2,-18+b,2.6,2.8,C[0]);limb(k,3.6,-26+b,who==='monge'||who==='velho'?8:3.4,-18+b,2.6,2.8,C[0]);k.fillStyle=sk[0];k.beginPath();k.arc(who==='monge'||who==='velho'?9:2.4,-16.6+b,1.5,0,7);k.fill();
 k.translate(.4,-32.6+b);k.beginPath();k.ellipse(0,0,3.5,4.1,0,0,7);k.fillStyle=lit(k,0,0,4,sk);k.fill();
 k.fillStyle='#1c1012';k.fillRect(.4,-.7,1,.9);k.fillRect(2.2,-.7,.8,.9);
 if(who==='velho'){k.fillStyle='#f2eee4';k.beginPath();k.moveTo(-.6,1.2);k.quadraticCurveTo(1.6,.8,3.2,1.4);k.quadraticCurveTo(2.6,6,1,8.4);k.quadraticCurveTo(-.8,5,-.6,1.2);k.fill();k.fillRect(-3.8,-1.4,1.6,3);k.fillRect(.1,-2,1.5,.6);}
 if(who==='aldeao'){k.fillStyle='#e6e0cf';k.beginPath();k.ellipse(-.2,-2.7,4,2.1,-.08,0,7);k.fill();k.fillStyle='#5d7a9a';k.fillRect(-3.9,-2.5,7.6,.7);}
 if(who==='crianca'){k.fillStyle='#1a0f12';k.beginPath();k.arc(0,-1.6,3.9,PI*.95,PI*2.02);k.fill();k.beginPath();k.arc(-3.6,-3,1.6,0,7);k.arc(3,-4,1.6,0,7);k.fill();k.fillStyle='#e2392d';k.fillRect(-4.6,-3.9,1.6,.8);}
 if(who==='monge'){k.fillStyle='rgba(60,30,20,.25)';k.beginPath();k.arc(0,-1.5,3.4,PI,PI*2);k.fill();k.strokeStyle='#5a2c12';k.lineWidth=1.1;k.beginPath();k.arc(-.4,6,5,.3,PI-.3);k.stroke();}
 if(who==='criada'){k.fillStyle='#1a0f12';k.beginPath();k.arc(-.4,-1.4,4.2,PI*.8,PI*2.05);k.fill();k.beginPath();k.ellipse(-1,-5.6,2.6,2,0,0,7);k.fill();line(k,[[-4,-6.6],[2.4,-5]],'#f0c04a',.6);}
 k.restore();
 if(tied){k.strokeStyle='#c9a86a';k.lineWidth=1.2;for(const y of[-22,-18,-13]){k.beginPath();k.moveTo(-6*z,y*z);k.quadraticCurveTo(0,(y+2.4)*z,6*z,y*z);k.stroke();}}
}
function empress(k,t){const b=Math.sin(t*1.8)*.4;
 k.beginPath();k.moveTo(-3,-30);k.quadraticCurveTo(-10,-18,-9,-1);k.lineTo(-3,-1);k.lineTo(-1,-30);k.fillStyle='#120a12';k.fill();
 const C=[['#f6d77a','#a8741e'],['#7fc4a8','#2f6c58'],['#f7f0e6','#b9a8a8'],['#f07a94','#a32c50'],['#d9305c','#6e0f30']];
 C.forEach((c,i)=>{const w=11-i*1.25,h=30-i*.4;k.beginPath();k.moveTo(-3.6,-h+b);k.quadraticCurveTo(-w*.8,-16,-w,-i*.8);k.quadraticCurveTo(0,1.8-i,w,-i*.8);k.quadraticCurveTo(w*.7,-16,3.6,-h+b);k.closePath();k.fillStyle=lgr(k,-w,-20,w,0,c);k.fill();});
 k.fillStyle='rgba(255,220,150,.75)';for(let i=0;i<9;i++){k.beginPath();k.arc(-4+(i*37%9),-4-(i*53%16),.8,0,7);k.fill();}
 k.fillStyle=lgr(k,-5,-20,5,-15,['#ffe9a0','#b9822a']);k.fillRect(-5,-20+b*.5,10,4.4);
 for(const s of[-1,1]){k.beginPath();k.moveTo(s*3,-28+b);k.quadraticCurveTo(s*9,-22,s*8.6,-9+b);k.lineTo(s*3.4,-11+b);k.closePath();k.fillStyle=lgr(k,0,-28,0,-9,s<0?['#ef6d8a','#8e1f42']:['#d9305c','#6e0f30']);k.fill();}
 k.fillStyle='#f8d6ba';k.beginPath();k.arc(-1.2,-13+b,1.5,0,7);k.arc(1.2,-13+b,1.5,0,7);k.fill();
 k.save();k.translate(.3,-34.5+b);k.fillStyle='#120a12';k.beginPath();k.ellipse(-.3,-1,5,5,0,0,7);k.fill();k.beginPath();k.ellipse(.7,.6,3.2,3.9,0,0,7);k.fillStyle=lit(k,0,0,4,['#ffe6d0','#e0a98a']);k.fill();
 k.fillStyle='#120a12';k.beginPath();k.moveTo(-3,-3.4);k.quadraticCurveTo(1,-5.4,3.8,-2.6);k.quadraticCurveTo(1.4,-2.6,-2,-.6);k.closePath();k.fill();k.fillRect(1,.2,1.1,.8);k.fillRect(3,.2,.7,.8);k.fillStyle='#d8263c';k.fillRect(1.8,2.6,1.2,.8);
 k.fillStyle=lgr(k,0,-12,0,-4,['#fff2b0','#e0a52c']);k.beginPath();k.moveTo(-3.6,-5);k.lineTo(-3,-9);k.lineTo(-1,-6.8);k.lineTo(.4,-11.4);k.lineTo(1.8,-6.8);k.lineTo(3.8,-9);k.lineTo(4,-5);k.closePath();k.fill();k.fillStyle='#d8263c';k.beginPath();k.arc(.4,-7,.9,0,7);k.fill();
 for(const s of[-4.6,5])for(let i=0;i<4;i++){k.fillStyle='#f0c04a';k.beginPath();k.arc(s,-3+i*1.5+Math.sin(t*2+i)*.2,.5,0,7);k.fill();}
 k.restore();}
