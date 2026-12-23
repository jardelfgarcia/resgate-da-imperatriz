/* ===== TELA: monta o cenário em camadas, anima objetos, luz, clima e câmera ===== */
const VW=384,VH=216;
const cv=document.getElementById('tela'),g=cv.getContext('2d');
let Q=3;                                                   // pixels por unidade do jogo
const layer=(w,h,z=Q)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*z);c.height=Math.ceil(h*z);const k=c.getContext('2d');k.scale(z,z);k.lw=w;k.lh=h;return{c,k,w,h};};
let slow=0;                                                // sobe quando o aparelho não acompanha, e a cena fica mais leve
function setQuality(){const w=cv.clientWidth*(devicePixelRatio||1);const q=Math.max(2,(w>1700?4:w>1250?3.5:3)-slow);if(q!==Q||cv.width!==VW*q){Q=q;cv.width=VW*Q;cv.height=VH*Q;scene=null;charC=null;coverC=null;shelf={};}}
/* desenhos repetidos ficam prontos em uma prateleira e são só copiados */
let shelf={};
function stock(k,id,x,y,w,h,fn,ox=0,oy=0){let s=shelf[id];if(!s){s=shelf[id]=layer(w,h);s.k.translate(-x,-y);fn(s.k);}k.drawImage(s.c,ox+x,oy+y,s.w,s.h);}
const UP=8,DOWN=26,CHW=384;                                // sobras acima e abaixo da fase; largura de cada pedaço
let scene=null;
/* ---------- blocos e pisos ---------- */
function solidCell(k,x,y,P0,q,n,c,r){
 const C=P0.cor,st=P0.pedra;k.save();k.beginPath();k.rect(x-.3,y-.3,32.6,64.6);k.clip();
 if(st!=='rocha'&&st!=='terra')rect(k,C[3],x-1,y-1,34,66);
 if(st==='bloco'||st==='basalto'){for(let j=0;j<4;j++){const yy=y+j*16,o=(j+r*4)%2;for(const[a,w]of o?[[0,32]]:[[-16,32],[16,32]]){const X=x+a,v=q()*.22;k.fillStyle=lgr(k,X,yy,X+6,yy+16,[shade(C[1],1+v),shade(C[2],1+v*.6)]);k.fillRect(X+.6,yy+.6,w-1.2,14.8);
    k.fillStyle='rgba(255,255,255,.2)';k.fillRect(X+.6,yy+.6,w-1.2,.8);k.fillRect(X+.6,yy+.6,.8,14.8);k.fillStyle='rgba(0,0,0,.34)';k.fillRect(X+.6,yy+13.6,w-1.2,1.8);k.fillRect(X+w-2,yy+.6,1.4,14.8);
    for(let i=0;i<13;i++){k.fillStyle=q()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.22)';k.fillRect(X+2+q()*(w-4),yy+2+q()*11,.7+q()*1.8,.7);}
    if(q()>.72)line(k,[[X+4+q()*10,yy+1],[X+8+q()*10,yy+6],[X+5+q()*14,yy+13]],st==='basalto'?'#ff7a24':'rgba(0,0,0,.5)',.7);}}}
 else if(st==='rocha'){k.fillStyle=lgr(k,0,y,0,y+64,[n.t?C[2]:C[1],C[2]]);k.fillRect(x-.4,y-.4,33,65);for(let i=0;i<11;i++){const a=x+q()*34-2,b=y+q()*64,s=6+q()*12;poly(k,[[a,b-s*.7],[a+s*.8,b-s*.3],[a+s*.5,b+s*.6],[a-s*.6,b+s*.4]]);k.fillStyle=q()>.5?`rgba(255,255,255,${.04+q()*.1})`:`rgba(0,0,0,${.1+q()*.2})`;k.fill();}
  for(let i=0;i<4;i++){const a=x+q()*32,b=y+q()*64;line(k,[[a,b],[a+q()*12-6,b+6+q()*7],[a+q()*16-8,b+15+q()*8]],'rgba(0,0,0,.4)',.7);}}
 else if(st==='terra'){k.fillStyle=lgr(k,0,y,0,y+64,[n.t?C[2]:C[1],C[2]]);k.fillRect(x-.4,y-.4,33,65);for(let i=0;i<34;i++){k.fillStyle=q()>.5?'rgba(255,230,180,.1)':'rgba(0,0,0,.18)';k.fillRect(x+q()*32,y+q()*64,1+q()*2.4,.8);}
  for(let i=0;i<4;i++){const s=3+q()*5,a=x+s+q()*(32-s*2),b=y+8+q()*52;k.beginPath();k.ellipse(a,b,s,s*.7,q(),0,7);k.fillStyle=lgr(k,a-s,b-s,a+s,b+s,[C[0],C[2]]);k.fill();}
  if(!solid2(n,'t'))for(let i=0;i<3;i++){const a=x+q()*32;k.strokeStyle='rgba(30,16,10,.6)';k.lineWidth=1;k.beginPath();k.moveTo(a,y);k.quadraticCurveTo(a+q()*8-4,y+9,a+q()*14-7,y+14+q()*12);k.stroke();}}
 else if(st==='cantaria'){const rows=[0,19,41,64];for(let j=0;j<3;j++){const y0=y+rows[j],h=rows[j+1]-rows[j],m=10+((c*7+r*5+j*11)%5)*3;for(const[a,w]of[[0,m],[m,32-m]]){const v=q()*.3;k.beginPath();k.roundRect(x+a+.5,y0+.5,w-1,h-1,3);k.fillStyle=lgr(k,x+a,y0,x+a+w,y0+h,[shade(C[0],.72+v),shade(C[1],.8+v),C[2]]);k.fill();k.strokeStyle='rgba(255,255,255,.14)';k.lineWidth=.6;k.stroke();for(let i=0;i<8;i++){k.fillStyle=q()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.2)';k.fillRect(x+a+2+q()*(w-5),y0+2+q()*(h-5),.8+q()*2,.7);}}}}
 else{ // laca
  k.fillStyle=lgr(k,x,y,x,y+64,[C[1],C[2]]);k.fillRect(x,y,33,65);rect(k,C[3],x,y,32,1.4);rect(k,C[3],x,y,1,64);k.strokeStyle='rgba(224,170,80,.6)';k.lineWidth=.8;k.strokeRect(x+4,y+5,24,54);k.strokeStyle='rgba(224,170,80,.28)';k.strokeRect(x+6.5,y+7.5,19,49);
  k.strokeStyle='rgba(224,170,80,.42)';k.beginPath();k.arc(x+16,y+32,6.4,0,7);k.stroke();for(let i=0;i<5;i++){const a=i*1.257-PI/2;k.beginPath();k.arc(x+16+Math.cos(a)*3.4,y+32+Math.sin(a)*3.4,2,0,7);k.stroke();}rect(k,'rgba(255,255,255,.07)',x+1,y+1.4,3,62);}
 if(n.l&&n.r&&n.t&&n.b){k.fillStyle='rgba(4,3,8,.42)';k.fillRect(x-1,y-1,34,66);}
 if(!n.r){k.fillStyle=lgr(k,x+22,0,x+32,0,['rgba(0,0,0,0)','rgba(0,0,0,.45)']);k.fillRect(x+22,y,10,64);}
 if(!n.l){k.fillStyle=lgr(k,x,0,x+5,0,[`rgba(${P0.rim},.38)`,`rgba(${P0.rim},0)`]);k.fillRect(x,y,5,64);}
 if(!n.b){k.fillStyle=lgr(k,0,y+50,0,y+64,['rgba(0,0,0,0)','rgba(0,0,0,.55)']);k.fillRect(x,y+50,33,14);}
 k.restore();
 if(!n.b){ // o que pende do teto
  if(st==='rocha')for(let i=0;i<3;i++)stalac(k,x+3+q()*26,y+63,5+q()*6,5+q()*13,P0.piso==='neve'?['#eaf4ff','#8fb0d8']:[C[1],C[2]]);
  else if(st==='terra')for(let i=0;i<3;i++){const a=x+q()*32;k.strokeStyle='#2a1a12';k.lineWidth=.8;k.beginPath();k.moveTo(a,y+63);k.quadraticCurveTo(a+3,y+69,a-2+q()*4,y+70+q()*9);k.stroke();}}
}
const solid2=(n,k)=>n[k];
function slab(k,x,y,P0,l,r,q){ // y é a linha dos pés; l e r dizem se o piso continua
 const T=P0.top,C=P0.cor,p=P0.piso,a=l?0:3;
 k.fillStyle=lgr(k,0,y-4,0,y+3,[T[0],T[1]]);poly(k,[[x+a,y-4],[x+32.3-(r?0:1),y-4],[x+32.3,y+2.4],[x,y+2.4]]);k.fill();
 k.fillStyle=lgr(k,0,y+2,0,y+9,[shade(T[1],.8),shade(T[1],.36)]);k.fillRect(x,y+2.2,32.3,6.4);k.fillStyle='rgba(255,255,255,.4)';k.fillRect(x+a,y-4,32.3-a,.6);k.fillStyle='rgba(255,255,255,.22)';k.fillRect(x,y+2.2,32.3,.6);k.fillStyle='rgba(0,0,0,.4)';k.fillRect(x,y+7.8,32.3,.9);
 if(p==='pedra'||p==='rocha')for(let i=0;i<9;i++){k.fillStyle=q()>.5?'rgba(255,240,210,.22)':'rgba(0,0,0,.25)';k.fillRect(x+q()*30,y-3+q()*11,1+q()*3,.7);}
 if(p==='pedra'){k.fillStyle='rgba(0,0,0,.35)';k.fillRect(x+31.4,y-4,.9,12);}
 if(p==='tabuas'||p==='ferro'){for(let i=0;i<3;i++){k.fillStyle='rgba(0,0,0,.24)';k.fillRect(x,y-2.4+i*1.6,32,.4);}k.fillStyle='rgba(0,0,0,.4)';k.fillRect(x+15.6,y-4,.7,6.4);k.fillStyle=p==='ferro'?'#e8a86a':'#e6b950';for(const b of[4,28]){k.beginPath();k.arc(x+b,y+5,1,0,7);k.fill();}}
 if(p==='grama'||p==='folhas')for(let i=0;i<(p==='grama'?20:5);i++){const b=x+q()*32,h=2+q()*5;k.beginPath();k.moveTo(b,y+1);k.quadraticCurveTo(b,y-h*.6,b+q()*4-2,y-3-h);k.strokeStyle=q()>.5?T[0]:'#6f9434';k.lineWidth=.7;k.stroke();}
 if(p==='grama')for(let i=0;i<9;i++){const b=x+q()*32,h=2+q()*5;k.beginPath();k.moveTo(b,y+2);k.quadraticCurveTo(b+1,y+4,b-1+q()*2,y+4+h);k.strokeStyle=T[1];k.lineWidth=1;k.stroke();}
 if(p==='folhas'||p==='terra')for(let i=0;i<13;i++){k.fillStyle=p==='folhas'?['#e8602a','#c22c24','#f7a838'][i%3]:['#2a1712','#8a5a34'][i%2];k.save();k.translate(x+q()*32,y-3+q()*5);k.rotate(q()*6);k.fillRect(-1.1,-.5,2.4,1.1);k.restore();}
 if(p==='neve'){k.beginPath();k.moveTo(x,y-4.6);k.lineTo(x+32.4,y-4.6);k.lineTo(x+32.4,y+3);for(let i=8;i>=0;i--)k.quadraticCurveTo(x+i*4+2,y+3+q()*5.5,x+i*4,y+3);k.closePath();k.fillStyle=lgr(k,0,y-5,0,y+7,['#ffffff','#e4eefb','#a9c0e0']);k.fill();}
}
function supports(k,x,y,P0,c,r,S,hb){
 const p=P0.piso;if(p==='rocha'||p==='neve'){for(let i=0;i<4;i++)stalac(k,x+4+i*8,y+8,9,8+((c*5+i*7)%9),[P0.cor[1],P0.cor[2]]);return;}
 const dk=P0.piso==='ferro'?['#5a3c34','#1c1012']:['#8a5630','#3a200f'];
 if(!hasFloor(S,c-1,r)||!hasFloor(S,c+1,r)||c%2){const d=!hasFloor(S,c-1,r)?1:!hasFloor(S,c+1,r)?-1:0;if(d){k.fillStyle=lgr(k,x,0,x+32,0,dk);poly(k,[[x+16-d*13,y+8.4],[x+16+d*12,y+8.4],[x+16+d*12,y+12],[x+16-d*2,y+11.4]]);k.fill();}
  if(c%2){k.fillStyle=lgr(k,x+12,0,x+19,0,dk);k.fillRect(x+13,y+8,5.4,hb-8);k.fillStyle=dk[1];k.fillRect(x+10,y+8,11,3);}}}
function pillar(k,x,y,P0,h=56){const c=P0.piso==='tabuas'||P0.piso==='folhas'?['#ff6a48','#b32a1c','#4e0f0c']:[P0.cor[0],P0.cor[1],P0.cor[2]];k.fillStyle=lgr(k,x-6,0,x+6,0,c);k.fillRect(x-5.4,y-h,10.8,h);for(let j=0;j<h;j+=12){k.fillStyle='rgba(0,0,0,.28)';k.fillRect(x-5.4,y-h+j,10.8,.8);}for(const j of[y-h,y-4]){k.fillStyle=lgr(k,x-8,0,x+8,0,c);k.fillRect(x-7.6,j,15.2,4.4);k.fillStyle='rgba(0,0,0,.35)';k.fillRect(x-7.6,j+3.6,15.2,.8);}}
function doorFrame(k,x,y){vg(k,x-16,y-43,32,43,['#1c0a0c','#0c0406']);torii(k,x,y,.92);}
/* ---------- montagem da fase ---------- */
function buildScene(S){
 const L=LEVELS[S.lv],P0=PLACES[L.theme],W=S.w*32,H=S.h*64,sc={lv:S.lv,P0,W,H,chunks:[],lights:[],layers:[],Q};
 const mw=W-VW,mh=Math.max(0,H+18-VH+6);
 for(const[n,f,z]of[['far',.08,1],['mid',.3,1],['near',.55,1]])if(P0[n]){const w=VW+mw*f,h=VH+mh*f+2,l=layer(w,h,Q*z);if(n!=='far'&&P0.sobe)l.k.translate(0,-P0.sobe);P0[n](l.k,w,h,rng(S.lv*31+f*100+1));sc.layers.push({...l,f});}
 for(let i=0;i*CHW<W;i++)sc.chunks.push(null);
 // enfeites e luzes fixas
 sc.props=[];
 for(let r=0;r<S.h;r++)for(let c=0;c<S.w;c++){const t=cell(S,c,r),q=rng(c*131+r*977+S.lv*53+5);
  if(t==='_'&&!S.en.some(e=>e.r===r&&Math.abs(e.hx-c*32-16)<20&&FOES[e.type].boss)&&hasFloor(S,c-1,r)&&hasFloor(S,c+1,r)&&q()<.4&&!sc.props.some(p=>p.r===r&&c-p.c<2)&&!(S.cp.r===r&&Math.abs(S.cp.x-c*32-16)<40)){const seed=c*17+r*71+S.lv*7,i=rng(seed+3)();sc.props.push({c,r,i,seed});const tmp=layer(1,1,1);P0.props(tmp.k,c*32+16,FY(r)-2.4,rng(seed),i,sc.lights);}
  if(t===','||t==='t')sc.lights.push({x:c*32+16,y:r*64+(t==='t'?16:26),r:P0.lamp==='cristal'?92:P0.lamp==='tocha'?96:84,rgb:P0.lamp2,a:1,lamp:P0.lamp==='papel'&&P0.clima!=='poeira'&&P0.clima!=='chuva'?t==='t'?'poste':'ceu':P0.lamp,s:c*3+r});}
 return sc;
}
function chunk(S,sc,i){
 if(sc.chunks[i])return sc.chunks[i];
 const{P0,H}=sc,x0=i*CHW,l=layer(CHW,H+UP+DOWN),k=l.k;k.translate(-x0,UP);
 const c0=x0/32-1,c1=x0/32+13,wallAt=(c,r)=>r<0?solid(S,c,0):r>=S.h?solid(S,c,S.h-1)||hasFloor(S,c,S.h-1):solid(S,c,r);
 for(let r=-1;r<=S.h;r++)for(let c=c0;c<c1;c++){if(!wallAt(c,r))continue;const n={l:wallAt(c-1,r),r:wallAt(c+1,r),t:wallAt(c,r-1),b:wallAt(c,r+1)};solidCell(k,c*32,r*64,P0,rng(c*131+r*17+9),n,c,r);const t=cell(S,c,r);if(t==='<'||t==='>')dartWall(k,c*32,r*64,t==='>'?1:-1);}
 for(let r=0;r<S.h;r++)for(let c=c0;c<c1;c++){if(!hasFloor(S,c,r))continue;const x=c*32,y=FY(r),t=cell(S,c,r);
  if(!wallAt(c,r+1)&&t!=='~'){let hb=1;while(r+hb<S.h&&!hasFloor(S,c,r+hb))hb++;supports(k,x,y,P0,c,r,S,r+hb>=S.h?H-y+DOWN:hb*64-3);}
  if(t==='p')pillar(k,x+16,y-2,P0);if(t==='E')doorFrame(k,x+16,y-2);}
 for(const p of sc.props)if(p.c>=c0-1&&p.c<=c1){const q=rng(p.seed);P0.props(k,p.c*32+16,FY(p.r)-2.4,q,p.i,[]);}
 for(let r=0;r<S.h;r++)for(let c=c0;c<c1;c++)if(hasFloor(S,c,r)&&LEVELS[S.lv].map[r][c]!=='~')slab(k,c*32,FY(r),P0,hasFloor(S,c-1,r)||wallAt(c-1,r),hasFloor(S,c+1,r)||wallAt(c+1,r),rng(c*57+r*13+2));
 return sc.chunks[i]=l;
}
/* pinta um pedaço por vez, enquanto o texto de abertura está na tela */
function warm(S){if(!scene||scene.lv!==S.lv||scene.Q!==Q)return false;const i=scene.chunks.indexOf(null);if(i<0)return true;g.drawImage(chunk(S,scene,i).c,0,0,2,2);return false;}
function dartWall(k,x,y,d){const X=d>0?x+32:x,Y=y+29;k.fillStyle='#17121c';k.beginPath();k.ellipse(X-d*4,Y,5.4,5.4,0,0,7);k.fill();k.strokeStyle='#c9a24a';k.lineWidth=1.3;k.stroke();k.fillStyle='#c9a24a';poly(k,[[X-d*10,Y-8],[X-d*1,Y-9],[X-d*4,Y-4]]);k.fill();poly(k,[[X-d*10,Y+8],[X-d*1,Y+9],[X-d*4,Y+4]]);k.fill();}
/* ---------- objetos animados ---------- */
function lamp(k,x,y,kind,t,s){
 if(kind==='tocha'){k.fillStyle=lgr(k,x-4,0,x+4,0,['#c9ccd8','#5a5e72','#25273a']);poly(k,[[x-5,y],[x+5,y],[x+2,y+12],[x,y+16],[x-2,y+12]]);k.fill();rect(k,'#e6b942',x-5.6,y-1.4,11.2,2.2);flameShape(k,x,y-1,.92,t+s);}
 else if(kind==='cristal'){stalac(k,x,y-26,22,34,['#24465c','#081a26']);k.save();k.translate(x,y-4);k.rotate(PI);crystal(k,0,0,.85,['#e2fbff','#5fc8f0','#1f62a4'],rng(s+2));k.restore();}
 else if(kind==='ceu'){const b=Math.sin(t*.7+s)*3,X=x+Math.sin(t*.4+s*2)*4;k.beginPath();k.moveTo(X-6,y+b-6);k.quadraticCurveTo(X,y+b-11,X+6,y+b-6);k.lineTo(X+4.6,y+b+8);k.lineTo(X-4.6,y+b+8);k.closePath();k.fillStyle=lgr(k,0,y+b-9,0,y+b+9,['#d85a2a','#ffae4a','#fff2bc']);k.fill();k.strokeStyle='rgba(120,40,14,.5)';k.lineWidth=.5;k.stroke();k.beginPath();k.ellipse(X,y+b+8,4.6,1.1,0,0,7);k.fillStyle='#fffbe0';k.fill();}
 else if(kind==='poste'){rect(k,'#1f1210',x+11,y-13,2.4,51);rect(k,'#3a221a',x+11,y-13,.8,51);rect(k,'#1f1210',x-3,y-12,16,2);lamp(k,x,y+1,'curta',t,s);}
 else{const w=Math.sin(t*1.3+s)*1.1;k.strokeStyle='#1a0d0c';k.lineWidth=.8;k.beginPath();k.moveTo(x,y-(kind==='curta'?12:42));k.lineTo(x+w*.4,y-9);k.stroke();k.save();k.translate(x+w*.4,y-9);k.rotate(-w*.03);stock(k,'lanterna',-11,-1,22,31,k=>{rect(k,'#2a120e',-4.4,0,8.8,2);rect(k,'#2a120e',-4.4,18.4,8.8,2);k.beginPath();k.moveTo(-4.4,2);k.bezierCurveTo(-9.4,5,-9.4,15.6,-4.4,18.4);k.lineTo(4.4,18.4);k.bezierCurveTo(9.4,15.6,9.4,5,4.4,2);k.closePath();const g2=k.createRadialGradient(0,10,1,0,10,10);g2.addColorStop(0,'#fff3c0');g2.addColorStop(.45,'#ffb04a');g2.addColorStop(1,'#cf3420');k.fillStyle=g2;k.fill();k.strokeStyle='rgba(110,20,14,.5)';k.lineWidth=.45;for(let i=1;i<6;i++){k.beginPath();k.ellipse(0,2+i*2.75,7.6-Math.abs(i-3)*.9,1,0,0,PI);k.stroke();}rect(k,'#e6b942',-.4,20.4,.8,3);rect(k,'#d8362a',-1,23,2,4.6);});k.restore();}}
const coin=(k,x,y,t)=>{const w=Math.abs(Math.cos(t*3))*4+.7;k.beginPath();k.ellipse(x,y,w,4.4,0,0,7);k.fillStyle=lgr(k,x-w,y-4,x+w,y+4,['#fff3a8','#e8b030','#8a5a10']);k.fill();k.strokeStyle='#6d440c';k.lineWidth=.5;k.stroke();if(w>2.4){rect(k,'#5a3608',x-w*.26,y-1.2,w*.52,2.4);}};
function kunaiShape(k,x,y,a,z=1){k.save();k.translate(x,y);k.rotate(a);k.scale(z,z);k.fillStyle='#2a2430';k.fillRect(-7,-.7,6,1.4);k.strokeStyle='#8b90a4';k.lineWidth=.8;k.beginPath();k.arc(-8,0,1.3,0,7);k.stroke();k.fillStyle=lgr(k,0,-2,0,2,['#ffffff','#8c9ab4']);poly(k,[[-1,0],[1.4,-2],[8,0],[1.4,2]]);k.fill();k.restore();}
function drawCell(k,S,t,x,y,c,r,T){ // x,y: canto da célula
 const P0=scene.P0,X=x+16,F=y+54;
 switch(t){
 case'~':{const l=S.loose[c+','+r],j=l?Math.sin(T*62)*1.3:0;slab(k,x,y+56+j,P0,true,true,rng(c*57+r));k.strokeStyle='rgba(0,0,0,.55)';k.lineWidth=.8;k.beginPath();k.moveTo(x+7,y+52+j);k.lineTo(x+11,y+57+j);k.lineTo(x+9,y+64+j);k.moveTo(x+21,y+52+j);k.lineTo(x+18,y+58+j);k.lineTo(x+23,y+64+j);k.stroke();break;}
 case'1':case'2':case'3':case'4':case'5':{const dn=S.plates[c+','+r]?2:0,j=t==='5';rect(k,'#1a1420',x+4,F-1,24,3);k.fillStyle=lgr(k,0,F-5+dn,0,F,j?['#b6ffe4','#2f9a7a']:t>'2'?['#ffd9a0','#b0602a']:['#eef2ff','#7c86a4']);k.beginPath();k.roundRect(x+5,F-4.6+dn,22,4.4-dn*.6,1.2);k.fill();break;}
 case'6':case'7':{const on=S.levers[t];rect(k,'#2a2430',X-7,F-5,14,6);k.save();k.translate(X,F-4);k.rotate(on?.7:-.7);rect(k,'#8b90a4',-1.1,-20,2.2,20);k.beginPath();k.arc(0,-21,3,0,7);k.fillStyle=lgr(k,-3,-24,3,-18,on?['#b6ffe4','#2f9a7a']:['#ff9a80','#a8201a']);k.fill();k.restore();k.fillStyle='#6b7084';k.beginPath();k.arc(X,F-4,3.4,PI,0);k.fill();break;}
 case'E':{const o=S.exitOpen,q=scene.door=Math.max(0,Math.min(1,(scene.door||0)+(o?.03:-.03)));k.save();k.beginPath();k.rect(X-15,F-41,30,41);k.clip();if(q>0){k.fillStyle=lgr(k,0,F-41,0,F,['#fff8dc','#ffd06a','#e8843a']);k.fillRect(X-15,F-41,30,41);k.fillStyle='rgba(255,255,255,.5)';poly(k,[[X-5,F-41],[X+5,F-41],[X+13,F],[X-13,F]]);k.fill();}
   for(const s of[-1,1]){const dx=s*q*13;vg(k,X+(s<0?-15:0)+dx,F-41,15,41,['#8a3a22','#451409']);k.strokeStyle='rgba(20,6,4,.6)';k.lineWidth=.7;k.strokeRect(X+(s<0?-13.4:1.6)+dx,F-38,11.8,16);k.strokeRect(X+(s<0?-13.4:1.6)+dx,F-20,11.8,17);k.fillStyle='#e6b942';k.beginPath();k.arc(X+s*3+dx,F-20.6,1.5,0,7);k.fill();}k.restore();break;}
 case'k':{const on=S.cp.r===r&&S.cp.x===c*32+16;toro(k,X,F,1.06,on);if(on)flameShape(k,X,F-20.4,.24,T);break;}
 case'h':{const b=Math.sin(T*3)*1.2;k.beginPath();k.arc(X,F-9+b,6,0,7);k.moveTo(X-2,F-14+b);k.fillStyle=lgr(k,X-6,F-14,X+6,F-3,['#ff9a86','#d8302a','#6d0f18']);k.fill();rect(k,'#e8dcc4',X-1.8,F-18+b,3.6,4);rect(k,'#8a5a2c',X-2.2,F-20+b,4.4,2.4);k.fillStyle='rgba(255,255,255,.6)';k.beginPath();k.ellipse(X-2.4,F-11+b,1.2,2.2,.4,0,7);k.fill();break;}
 case'H':{const b=Math.sin(T*2.4)*1.6;k.save();k.translate(X,F-14+b);k.rotate(-.12);vg(k,-9,-5,18,10,['#fff6dc','#dcc18e']);for(const s of[-9.6,9.6]){k.fillStyle=lgr(k,s-2,0,s+2,0,['#ff7a5c','#8a1816']);k.fillRect(s-1.8,-6.6,3.6,13.2);rect(k,'#e6b942',s-1.2,-8.4,2.4,16.8*.12);rect(k,'#e6b942',s-1.2,6.4,2.4,2);}for(let i=0;i<4;i++)rect(k,'#4a3626',-6+i*3.4,-3+(i%2),1.1,5.4);k.restore();break;}
 case'K':{const b=Math.sin(T*2.4)*1.4;k.save();k.translate(X-8,F-8+b);weapon(k,'katana',0,0,112,LOOK.hero,{glint:T%2<.18});k.restore();break;}
 case'q':for(let i=0;i<3;i++)kunaiShape(k,X-4+i*4,F-9+Math.sin(T*3)*1,-1.2+i*.28,.95);break;
 case'$':coin(k,X,y+41+Math.sin(T*3+c)*1.2,T+c*.4);break;
 case'*':coin(k,X,y+30+Math.sin(T*3+c)*1.4,T+c*.4);break;
 case'o':{k.beginPath();k.moveTo(X-4,F-16);k.bezierCurveTo(X-11,F-12,X-9,F-2,X-4.6,F+.6);k.lineTo(X+4.6,F+.6);k.bezierCurveTo(X+9,F-2,X+11,F-12,X+4,F-16);k.closePath();k.fillStyle=lgr(k,X-9,0,X+9,0,['#d98a52','#9a4f28','#43200f']);k.fill();k.beginPath();k.ellipse(X,F-16.4,4.6,1.5,0,0,7);k.fillStyle='#2a130a';k.fill();k.strokeStyle='#e0b070';k.lineWidth=.9;k.stroke();k.strokeStyle='#f0dcb0';k.lineWidth=.9;k.beginPath();for(let i=0;i<=8;i++)k.lineTo(X-8+i*2,F-9+(i%2?1.4:-1.4));k.stroke();break;}
 case'J':case'R':break;
 case'N':{const n=LEVELS[S.lv].npcs[c+','+r];if(n){k.save();k.translate(X,F+1);if(S.p.x<c*32+16)k.scale(-1,1);townsman(k,n.who,T,n.tied&&!S.met[c+','+r]);k.restore();}break;}
 case'Y':k.save();k.translate(X,F+1);empress(k,T);k.restore();break;
 case'b':{const v=bladePos(S,c);for(const s of[-1,1])rect(k,'#241c2c',X+s*11-2,y+2,4,52);vg(k,X-13,y-1,26,7,['#6b6f86','#2a2a3c']);vg(k,X-13,F-2,26,5,['#6b6f86','#2a2a3c']);const a=v*22;k.fillStyle=lgr(k,X-9,0,X+9,0,['#ffffff','#aab8d4','#5a6684']);poly(k,[[X-9,y+5],[X+9,y+5],[X+9,y+13+a],[X-9,y+6+a*1.0]]);k.fill();poly(k,[[X-9,F],[X+9,F],[X+9,F-6-a*.72],[X-9,F-11-a*.72]]);k.fill();line(k,[[X-9,y+6+a],[X+9,y+13+a]],'#fff',.8);line(k,[[X-9,F-11-a*.72],[X+9,F-6-a*.72]],'#fff',.8);break;}
 case'w':{const a=pendA(S,c),px=X,py=y+2;rect(k,'#3a2a24',X-8,y-3,16,6);k.save();k.translate(px,py);k.rotate(-a);rect(k,'#4a3226',-1.4,0,2.8,PEND-8);rect(k,'#8b90a4',-3,PEND-12,6,4);k.beginPath();k.moveTo(-3,PEND-10);k.quadraticCurveTo(-13,PEND-7,-15,PEND-1);k.quadraticCurveTo(0,PEND+10,15,PEND-1);k.quadraticCurveTo(13,PEND-7,3,PEND-10);k.closePath();k.fillStyle=lgr(k,0,PEND-10,0,PEND+5,['#59627e','#dfe8f8','#ffffff']);k.fill();k.strokeStyle='#2a2c40';k.lineWidth=.6;k.stroke();k.restore();break;}
 case'f':{const u=fireT(S,c);rect(k,'#1a1216',X-9,F-1.4,18,4);for(let i=0;i<4;i++)rect(k,'#6b5a5a',X-8+i*4.4,F-1.4,2,3);if(u<1.12){const z=Math.min(1,u*7)*Math.min(1,(1.12-u)*8);for(const d of[-4,4,0])flameShape(k,X+d,F,(d?1.35:2)*z,T+d);}else if(u>1.9)for(let i=0;i<4;i++){k.fillStyle='rgba(255,180,60,.9)';k.fillRect(X-7+((i*5+T*31)%14),F-3-((T*26+i*6)%12),1.2,1.2);}break;}
 case'i':if(!S.ice[c+','+r])stalac(k,X,y+1,10,20,P0.piso==='neve'?['#ffffff','#8fb8e8']:['#a8bccc','#33475c']);else{const l=S.ice[c+','+r];stalac(k,X+(l.vy?0:Math.sin(T*70)*1.1),r*64+(l.y-r*64)-7,10,20,P0.piso==='neve'?['#ffffff','#8fb8e8']:['#a8bccc','#33475c']);}break;
 case'=':k.fillStyle=lgr(k,x,F-3,x+32,F+4,['rgba(190,228,255,.95)','rgba(120,180,236,.95)','rgba(220,242,255,.95)']);k.fillRect(x,F-3,32.3,6.6);k.fillStyle='rgba(255,255,255,.9)';k.fillRect(x+5,F-1.6,9,.7);k.fillRect(x+18,F+.6,7,.7);break;
 }}
function drawRopes(k,S,ox,oy,T){for(let c=Math.max(0,Math.floor(ox/32)-1);c<=ox/32+13;c++)for(let r=0;r<S.h;r++)if('RJ'.includes(cell(S,c,r))&&!'RJ'.includes(cell(S,c,r-1))){let b=r;while('RJ'.includes(cell(S,c,b+1)))b++;const x=c*32+16-ox,y0=r*64-oy-(r?8:0),y1=(cell(S,c,b)==='J'?FY(b)-6:b*64+60)-oy,sw=S.p.st==='rope'&&col(S.p.x)===c?Math.sin(T*3)*1.6:Math.sin(T+c)*.8;
  rect(k,'#4a2c1a',x-12,y0-1,24,4.4);k.strokeStyle='#3a2210';k.lineWidth=2.8;k.beginPath();k.moveTo(x,y0);k.quadraticCurveTo(x+sw,(y0+y1)/2,x+sw*.5,y1);k.stroke();k.strokeStyle='#d8aa66';k.lineWidth=1.7;k.stroke();k.strokeStyle='#7d5226';k.lineWidth=.6;for(let y=y0+4;y<y1;y+=4){k.beginPath();k.moveTo(x-1,y);k.lineTo(x+1.2,y+2);k.stroke();}rect(k,'#c9944e',x-2,y1-2,4,5);}}
function drawGate(k,S,G,x,y){
 if(G.id==='x'){if(G.open)return;const th=scene.P0.piso;if(th==='tabuas')stock(k,'porta',-10,0,20,58,k=>shoji(k,-8,3,16,52,true,()=>0),x,y);else if(th==='grama'){for(let i=0;i<5;i++){k.fillStyle=lgr(k,x-9+i*4,0,x-5+i*4,0,['#d8dc84','#8aa048','#46602a']);k.fillRect(x-9.6+i*4,y+10+(i%2)*3,3.7,45);}rect(k,'#6b4a26',x-11,y+20,22,2.4);rect(k,'#6b4a26',x-11,y+42,22,2.4);}
  else{for(const[a,b]of[[2,29],[18,17],[36,20]]){vg(k,x-9,y+a,18,b-1,['#a8743c','#5a3418']);k.strokeStyle='#2a150a';k.lineWidth=.9;k.strokeRect(x-9,y+a,18,b-1);line(k,[[x-9,y+a],[x+9,y+a+b-1]],'#3a2010',1.4);}}return;}
 const h=56*(1-G.open);k.save();k.beginPath();k.rect(x-12,y-2,24,60);k.clip();const c=G.id==='Z'?['#ffe08a','#b07a1c','#4a2e08']:G.id>='C'&&G.id<='D'?['#f0b088','#a0522c','#3a180c']:['#dfe4f0','#7c849c','#2f3448'];
 stock(k,'grade'+c[1],-12,-62,24,64,k=>{for(let i=-7;i<=7;i+=3.5){k.fillStyle=lgr(k,i-1.1,0,i+1.1,0,c);k.fillRect(i-1,-58,2,56);poly(k,[[i-1.2,-3],[i+1.2,-3],[i,1]]);k.fill();}
 for(let j=-12;j>-62;j-=14){k.fillStyle=lgr(k,0,j,0,j+3,c);k.fillRect(-9,j,18,2.6);}},x,y+h);k.restore();rect(k,'#241c2c',x-11,y-2,22,5);}
function spikes(k,S,x,y,c,r){const p=S.p,d=Math.abs(p.x-(c*32+16)),near=Math.abs(rowOf(p.y)-r)<2&&rowOf(p.y)<=r,h=near?Math.max(0,Math.min(1,(62-d)/22))*17:0;for(let i=0;i<6;i++){const X=x+3.6+i*5;rect(k,'#0c0910',X-1.4,y+53,2.8,1.6);if(h>0){k.fillStyle=lgr(k,X-1.4,0,X+1.4,0,['#ffffff','#7c88a4']);poly(k,[[X-1.4,y+55],[X,y+55-h],[X+1.4,y+55]]);k.fill();}}}
/* ---------- personagens com contorno de luz ---------- */
let charC=null,rimC=null;const CWD=150,CHT=112;
const pics=new WeakMap();                                  // quem está parado é repintado só a cada poucos quadros
function stamp(k,x,y,f,rim,flash,fn,who){
 let A,B,s=who&&pics.get(who);if(who&&(!s||s.Q!==Q))pics.set(who,s={Q,n:0,A:layer(CWD,CHT),B:layer(CWD,CHT)});
 if(s){A=s.A;B=s.B;}else{if(!charC){charC=layer(CWD,CHT);rimC=layer(CWD,CHT);}A=charC;B=rimC;}
 if(!s||s.f!==f||--s.n<0){if(s){s.f=f;s.n=5;}
 const a=A.k,b=B.k;a.clearRect(0,0,CWD,CHT);a.save();a.translate(CWD/2,CHT-24);a.scale(f,1);fn(a);a.restore();
 b.globalCompositeOperation='copy';b.setTransform(1,0,0,1,0,0);b.drawImage(A.c,0,0);b.globalCompositeOperation='destination-out';b.drawImage(A.c,Q*.75,Q*.7);b.globalCompositeOperation='source-in';b.fillStyle=`rgba(${rim},.75)`;b.fillRect(0,0,B.c.width,B.c.height);b.setTransform(Q,0,0,Q,0,0);}
 k.drawImage(A.c,x-CWD/2,y-CHT+24,CWD,CHT);k.globalCompositeOperation='lighter';k.globalAlpha=.55;k.drawImage(B.c,x-CWD/2,y-CHT+24,CWD,CHT);if(flash){k.globalAlpha=.85;k.drawImage(A.c,x-CWD/2,y-CHT+24,CWD,CHT);}k.globalAlpha=1;k.globalCompositeOperation='source-over';}
const shadowAt=(k,x,y,w=11)=>{k.fillStyle='rgba(0,0,0,.36)';k.beginPath();k.ellipse(x,y,w,2,0,0,7);k.fill();};
function heroPose(p,t){
 const o={wind:t*7,sheathed:p.sword,move:Math.min(1,Math.abs(p.vx)/100)};let q;
 switch(p.st){
 case'ground':if(p.act==='throw'){q=p.at<.08?P.throw1:mix(P.throw2,P.stand,(p.at-.1)*7);}else if(p.crouch)q=mix(P.stand,P.crouch,1);else if(Math.abs(p.vx)>12){q=Math.abs(p.vx)>45?runPose(p.ph):mix(P.stand,runPose(p.ph),.52);}else{q=[...P.stand];q[0]+=Math.sin(t*2);q[5]+=Math.sin(t*2)*2;}break;
 case'air':o.air=1;o.move=.9;q=Math.abs(p.vx)>70&&p.vy<150?mix(P.r0,P.leap,p.t*7):mix(P.stand,P.fall,p.t*6);break;
 case'roll':o.roll=1;q=P.ball;o.spin=p.t/.44*PI*2;break;
 case'rope':o.air=1;q=mix(P.rope1,P.rope2,.5+.5*Math.sin(p.ph*8));break;
 case'hop':q=p.t<.1?mix(P.stand,P.crouch,p.t*7):mix(P.crouch,P.reach,(p.t-.1)*8);o.hang=p.t>.3&&p.edge>=0;break;
 case'hang':q=mix(P.hang,P.hang2,.5+.5*Math.sin(p.t*4));o.hang=1;break;
 case'climb':q=p.t<.3?mix(P.hang,P.pull,p.t/.28):p.t<.42?mix(P.pull,P.kneel,(p.t-.3)/.12):mix(P.kneel,P.stand,(p.t-.42)/.13);o.air=p.t<.3;break;
 case'down':q=p.t<.2?mix(P.stand,P.kneel,p.t*5):mix(P.kneel,P.hang,(p.t-.2)*4);o.hang=p.t>.36;break;
 case'hurt':q=mix(P.stand,P.hurt,p.t<.1?p.t*10:1-(p.t-.1)*3.5);break;
 case'win':q=LEVELS[game.S.lv].theme==='torre'?mix(P.stand,P.kneel,p.t*2):mix(P.stand,runPose(p.t*1.4),.5);break;
 case'dead':q=mix(P.hurt,P.dead,p.t*2.6);o.fall=1;break;
 case'fight':{o.sword=1;o.sheathed=0;const a=p.at,up=p.cut;q=mix(P.guard,P.guard2,.5+.5*Math.sin(p.vx?p.ph*9:t*4));
  if(p.act==='strike'){const W=up?P.wind:P.wind2,C=up?P.cut:P.cut2,E=up?P.end:P.end2;q=a<.1?mix(P.guard,W,a*12):a<.17?mix(W,C,(a-.1)*14):a<.26?mix(C,E,(a-.17)*11):mix(E,P.guard,(a-.26)*10);if(a>.1&&a<.27)o.slash=(a-.1)*7;o.slashUp=!up;}
  if(p.act==='throw')q=a<.08?P.throw1:mix(P.throw2,P.guard,(a-.1)*7);
  if(p.act==='parry')q=a<.06?mix(P.guard,P.block,a*17):a<.34?P.block:mix(P.block,P.guard,(a-.34)*12);
  if(p.act==='recoil')q=mix(P.cut,P.guard,a*3.8);if(p.act==='stag')q=mix(P.stag,P.guard,(a-.12)*5);}}
 return[q,o];}
function foePose(e,t){
 const F=FOES[e.type],L=LOOK[e.type],rage=e.type==='X'&&e.hp<=5?.72:1,w=(e.heavy?F.wind+.25:F.wind)*(game.S.easy?1.3:1)*rage,o={wind:t*6+e.hx,move:e.vx?.5:0};let q=P.stand;
 if(e.st==='dead')return[mix(P.stag,P.dead,e.t*2.6),{...o,fall:1}];
 if(!e.aware){o.sheathed=1;q=[...P.stand];q[0]+=Math.sin(t*1.6+e.hx);return[q,o];}
 o.sword=1;const thr=L.wpn==='lanca',W=e.heavy?P.heavyW:thr?P.thrustW:P.wind,C=e.heavy?P.heavyC:thr?P.thrust:P.cut,E=e.heavy?P.heavyC:thr?P.thrust:P.end;
 if(L.wpn==='arco'){q=P.aim;if(e.st==='aim')o.pull=Math.min(1,e.t*2.4);else if(e.st==='rec')q=mix(P.loose,P.aim,e.t*3);else o.pull=0;if(e.st!=='wind')return[e.st==='stag'?P.stag:q,o];}
 q=mix(P.guard,P.guard2,.5+.5*Math.sin(e.vx?e.ph*7:t*4+e.hx));if(thr)q=mix(P.thrustW,P.guard,.3);
 if(e.st==='wind'){q=mix(P.guard,W,e.t/w*1.8);o.glint=e.t>w*.3?(e.heavy?2:1):0;}
 if(e.st==='rec'){q=e.t<.07?mix(W,C,e.t*15):e.t<.16?mix(C,E,(e.t-.07)*11):mix(E,P.guard,(e.t-(e.heavy?.36:.16))*7);if(e.t<.17&&!thr)o.slash=e.t*7;o.red=e.heavy;}
 if(e.st==='block')q=P.block;if(e.st==='stag')q=mix(P.stag,P.guard,(e.t-.25)*4);if(e.st==='parried')q=mix(P.stag,P.guard,(e.t-.6)*5);
 return[q,o];}
/* ---------- partículas e clima ---------- */
let parts=[],wx=[],quake=0,flashA=0,bolt=0,ghosts=[];
const spark=(x,y,n,c,v=80,z=1.2)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,s=v*(.25+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,l:.25+Math.random()*.4,m:.6,c:c[i%c.length],z:z*(.6+Math.random()*.8),g:190,st:1});}};
const dust=(x,y,n,c='220,205,180')=>{for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*14,y:y-1,vx:(Math.random()-.5)*36,vy:-4-Math.random()*13,l:.35+Math.random()*.35,m:.7,c,z:2+Math.random()*3.4,g:-4,puff:1});};
const chunks=(x,y,n,cs)=>{for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*12,y:y-Math.random()*26,vx:(Math.random()-.5)*120,vy:-40-Math.random()*90,l:.7+Math.random()*.5,m:1,c:cs[i%cs.length],z:1.5+Math.random()*3,g:340,rot:Math.random()*6});};
function drawParts(k,dt,ox,oy){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const x=p.x-ox,y=p.y-oy,a=Math.min(1,p.l/p.m*1.6);if(p.puff){k.fillStyle=`rgba(${p.c},${a*.32})`;k.beginPath();k.arc(x,y,p.z*(1.6-p.l),0,7);k.fill();}else if(p.rot!=null){k.save();k.translate(x,y);k.rotate(p.rot+p.l*9);k.fillStyle=p.c;k.fillRect(-p.z,-p.z*.35,p.z*2,p.z*.8);k.restore();}else{k.globalAlpha=a;k.strokeStyle=p.c;k.lineWidth=p.z;k.beginPath();k.moveTo(x,y);k.lineTo(x-p.vx*.022,y-p.vy*.022);k.stroke();k.globalAlpha=1;}}}
function weather(k,dt,P0,cx,cy,T){
 const n={poeira:26,gotas:16,folhas:24,brasas:46,neve:110,petalas:34,chuva:150}[P0.clima]||0;while(wx.length<n)wx.push({x:Math.random()*VW,y:Math.random()*VH,s:Math.random(),r:Math.random()*6});wx.length=n;if(calm)return;
 const rain=[[],[],[]],dx=cx-(scene.lcx??cx),dy=cy-(scene.lcy??cy);scene.lcx=cx;scene.lcy=cy;
 for(const p of wx){const z=.5+p.s;p.x-=dx*z*.8;p.y-=dy*z*.8;let col;
  switch(P0.clima){
  case'poeira':p.x+=Math.sin(T*.4+p.r)*5*dt;p.y-=3*z*dt;k.fillStyle=`rgba(255,230,190,${.12+.2*Math.abs(Math.sin(T+p.r))})`;k.beginPath();k.arc(p.x,p.y,.5+p.s*.5,0,7);k.fill();break;
  case'gotas':p.y+=210*dt*z;k.fillStyle='rgba(170,230,255,.6)';k.fillRect(p.x,p.y,.7,4*z);break;
  case'folhas':case'petalas':p.x-=(16+p.s*26)*dt;p.y+=(11+p.s*17)*dt;p.r+=dt*(1+p.s*2);col=P0.cf[p.s>.6?1:p.s>.3?0:P0.cf.length-1];k.save();k.translate(p.x+Math.sin(p.r)*5,p.y);k.rotate(p.r);k.scale(1,.35+.6*Math.abs(Math.sin(p.r*1.4)));k.fillStyle=col;k.beginPath();if(P0.clima==='petalas')k.ellipse(0,0,1.7*z,1.2*z,0,0,7);else{k.moveTo(-3.6*z,0);k.quadraticCurveTo(0,-1.8*z,3.6*z,0);k.quadraticCurveTo(0,1.8*z,-3.6*z,0);}k.fill();k.restore();break;
  case'brasas':p.y-=(18+p.s*32)*dt;p.x+=Math.sin(T*2+p.r)*14*dt;k.fillStyle=p.s>.5?'#ffc45a':'#ff6a2a';k.globalAlpha=.4+.6*Math.abs(Math.sin(T*5+p.r));k.beginPath();k.arc(p.x,p.y,.45+p.s*.75,0,7);k.fill();k.globalAlpha=1;break;
  case'neve':p.y+=(20+p.s*44)*dt;p.x-=(14+p.s*30+Math.sin(T*.7+p.r)*12)*dt;k.fillStyle=`rgba(255,255,255,${.4+p.s*.55})`;k.beginPath();k.arc(p.x,p.y,.5+p.s*1.15,0,7);k.fill();break;
  case'chuva':p.y+=(330+p.s*170)*dt;p.x-=95*dt;rain[p.s*3|0].push(p.x,p.y,p.x+2.6*z,p.y-10*z);break;}
  if(p.y>VH+6){p.y-=VH+12;p.x=Math.random()*VW;}else if(p.y<-8){p.y+=VH+12;p.x=Math.random()*VW;}if(p.x<-12)p.x+=VW+22;else if(p.x>VW+12)p.x-=VW+22;}
 if(P0.clima==='chuva'){k.lineWidth=.6;rain.forEach((q,i)=>{k.strokeStyle=`rgba(190,200,240,${.18+i*.09})`;k.beginPath();for(let j=0;j<q.length;j+=4){k.moveTo(q[j],q[j+1]);k.lineTo(q[j+2],q[j+3]);}k.stroke();});bolt-=dt;if(bolt<-6-Math.random()*7){bolt=.4;game.thunder?.();}}
}
function abyss(k,P0,y,cx,T){ // fundo dos vãos
 if(y>VH+4)return;const f=P0.fundo;
 if(f==='agua'||f==='lava'){const L=f==='lava',c=L?['#ffe27a','#ff7a1a','#a81e08']:['#7fd0ea','#1f5f8c','#071c34'];k.beginPath();k.moveTo(0,VH+2);for(let x=0;x<=VW;x+=6)k.lineTo(x,y+Math.sin((x+cx)*.06+T*(L?1.2:2))*1.4+Math.sin((x+cx)*.023-T)*1.2);k.lineTo(VW,VH+2);k.closePath();k.fillStyle=lgr(k,0,y-2,0,y+24,c);k.fill();
  for(let i=0;i<12;i++){const x=((i*71-cx*1+T*(L?4:9)*(i%2?1:-1))%VW+VW)%VW;k.fillStyle=L?'rgba(255,250,190,.7)':'rgba(220,245,255,.5)';k.fillRect(x,y+4+(i*7%13),8+i%4*4,.7);}}
 else if(f==='nevoa'||f==='fogo'){const c=f==='fogo'?'255,110,30':P0.nev;k.fillStyle=lgr(k,0,y-44,0,y+20,[`rgba(${c},0)`,`rgba(${c},.95)`]);k.fillRect(0,y-44,VW,90);if(f==='fogo')for(let i=0;i<16;i++){const x=((i*31-cx)%VW+VW)%VW;flameShape(k,x,y+16,1.3+(i%3)*.4,T+i);}}
 else{k.fillStyle=lgr(k,0,y-30,0,y+16,['rgba(2,2,8,0)','rgba(2,2,8,.95)']);k.fillRect(0,y-30,VW,80);}}
/* ---------- luz ---------- */
let LM=null,spr={};
const sprite=rgb=>spr[rgb]||(spr[rgb]=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),q=k.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${rgb},1)`);q.addColorStop(.4,`rgba(${rgb},.45)`);q.addColorStop(1,`rgba(${rgb},0)`);k.fillStyle=q;k.fillRect(0,0,64,64);return c;})());
function lighting(k,P0,ls,ox,oy,T){
 if(!LM){LM=document.createElement('canvas');LM.width=VW/2;LM.height=VH/2;}const m=LM.getContext('2d');m.setTransform(.5,0,0,.5,0,0);m.globalCompositeOperation='source-over';m.globalAlpha=1;m.fillStyle=P0.amb;m.fillRect(0,0,VW,VH);m.globalCompositeOperation='lighter';
 for(const l of ls){const x=l.x-ox,y=l.y-oy,r=l.r*1.25;if(x<-r||x>VW+r||y<-r||y>VH+r)continue;m.globalAlpha=Math.min(1,l.a*(l.lamp?.86+.1*Math.sin(T*9+l.s)+.05*Math.sin(T*23+l.s):1));m.drawImage(sprite(l.rgb),x-r,y-r,r*2,r*2);}
 if(bolt>0&&P0.clima==='chuva'){m.globalAlpha=bolt*1.6;m.fillStyle='#c8b8ff';m.fillRect(0,0,VW,VH);}
 k.globalCompositeOperation='multiply';k.imageSmoothingEnabled=true;k.drawImage(LM,0,0,VW,VH);
 k.globalCompositeOperation='lighter';for(const l of ls){if(!l.lamp&&!l.b)continue;const x=l.x-ox,y=l.y-oy,r=l.r*.5;if(x<-r||x>VW+r||y<-r||y>VH+r)continue;k.globalAlpha=.3*l.a;k.drawImage(sprite(l.rgb),x-r,y-r,r*2,r*2);}k.globalAlpha=1;k.globalCompositeOperation='source-over';
}
/* ---------- câmera e quadro ---------- */
const cam={x:0,y:0,on:false};
function follow(S,dt){const p=S.p,mx=S.w*32-VW,my=Math.max(-6,S.h*64+18-VH),tx=Math.max(0,Math.min(mx,p.x-VW/2+p.f*26+p.vx*.12)),ty=Math.max(-6,Math.min(my,p.y-(p.st==='hang'||p.st==='rope'||p.st==='down'?118:158)));
 if(!cam.on){cam.x=tx;cam.y=ty;cam.on=true;}const a=1-Math.exp(-dt*4.2),b=1-Math.exp(-dt*(p.vy>200?9:3.6));cam.x+=(tx-cam.x)*a;cam.y+=(ty-cam.y)*b;}
function drawGame(S,dt){
 if(!scene||scene.lv!==S.lv||scene.Q!==Q){scene=buildScene(S);cam.on=false;parts=[];wx=[];}
 follow(S,dt);const sc=scene,P0=sc.P0,p=S.p,T=S.time;quake=Math.max(0,quake-dt);
 const jx=quake>0&&!calm?(Math.random()-.5)*5*Math.min(1,quake*4):0,ox=Math.round((cam.x+jx)*Q)/Q,oy=Math.round((cam.y+jx*.6)*Q)/Q,ls=sc.lights.slice();
 g.setTransform(Q,0,0,Q,0,0);
 for(const l of sc.layers)g.drawImage(l.c,-Math.max(0,ox)*l.f,-Math.max(0,oy+6)*l.f,l.w,l.h);
 abyss(g,P0,S.h*64-oy+2,ox,T);
 for(let i=Math.floor(ox/CHW);i<=Math.floor((ox+VW)/CHW);i++)if(i>=0&&i<sc.chunks.length){const c=chunk(S,sc,i);g.drawImage(c.c,i*CHW-ox,-UP-oy,c.w,c.h);}
 const c0=Math.max(0,Math.floor(ox/32)-2),c1=Math.min(S.w-1,Math.ceil((ox+VW)/32)+1),r0=Math.max(0,Math.floor(oy/64)),r1=Math.min(S.h-1,Math.floor((oy+VH)/64));
 for(const l of ls)if(l.lamp&&l.x>ox-20&&l.x<ox+VW+20)lamp(g,l.x-ox,l.y-oy,l.lamp,T,l.s);
 drawRopes(g,S,ox,oy,T);
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const t=cell(S,c,r);if('._,#^t'.includes(t))continue;drawCell(g,S,t,c*32-ox,r*64-oy,c,r,T);
  const X=c*32+16,Y=FY(r);if(t==='f'&&fireT(S,c)<1.05)ls.push({x:X,y:Y-18,r:80,rgb:'255,140,50',a:1,b:1});if(t==='k'&&S.cp.r===r&&S.cp.x===X)ls.push({x:X,y:Y-22,r:60,rgb:'255,220,130',a:.8,b:1});if(t==='E'&&S.exitOpen)ls.push({x:X,y:Y-22,r:80,rgb:'255,215,130',a:.9,b:1});if('KHhq'.includes(t))ls.push({x:X,y:Y-12,r:34,rgb:'255,230,160',a:.7,b:1});if('$*'.includes(t))ls.push({x:X,y:r*64+38,r:20,rgb:'255,210,90',a:.5});if(t==='='||t==='5')ls.push({x:X,y:Y-4,r:24,rgb:'170,230,255',a:.35});}
 for(const m of S.movers){const x=moverX(m,T)-ox,y=FY(m.r)-oy;slab(g,x-20,y,P0,false,true,rng(4));g.save();g.translate(8,0);slab(g,x-20,y,P0,true,false,rng(5));g.restore();for(const d of[-15,15]){line(g,[[x+d,y-3],[x+d*.55,y-150]],'rgba(20,14,20,.55)',.8);}}
 for(const G of Object.values(S.gates)){const x=G.x-ox,y=G.r*64-oy;if(x>-20&&x<VW+20)drawGate(g,S,G,x,y);}
 for(const f of S.falling)slab(g,f.c*32-ox,f.y-oy,P0,true,true,rng(f.c*57));
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(cell(S,c,r)==='^')spikes(g,S,c*32-ox,r*64-oy,c,r);
 // inimigos
 for(const e of S.en){const x=e.x-ox,y=e.y-oy;if(x<-60||x>VW+60||y<-20||y>VH+80)continue;const L=LOOK[e.type],z=L.sz||1,[q,o]=foePose(e,T);shadowAt(g,x,y-1,11*z);
  stamp(g,x,y,e.f,e.type==='X'&&e.hp<=5&&e.st!=='dead'?'255,60,40':P0.rim,e.flash>0,k=>{k.scale(z,z);fighter(k,q,L,o);},e.st==='idle'&&!e.aware?e:null);
  if(o.slash!=null){g.save();g.translate(x,y);g.scale(e.f*z,z);slashArc(g,o.slash,false,o.red,o.red);g.restore();}
 }
 // herói
 if(p.st==='roll'&&!calm){ghosts.push({x:p.x,y:p.y,f:p.f,s:p.t/.44*PI*2,l:.16});}
 ghosts=ghosts.filter(h=>(h.l-=dt)>0);for(const h of ghosts){g.globalAlpha=h.l*2;g.save();g.translate(h.x-ox,h.y-oy-10);g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(0,0,9,0,7);g.fill();g.restore();g.globalAlpha=1;}
 {const[q,o]=heroPose(p,T),x=p.x-ox,y=p.y-oy;if(p.st==='ground'||p.st==='fight'||p.st==='roll')shadowAt(g,x,y-1);
  if(!(p.inv>0&&p.st!=='dead'&&Math.floor(T*16)%2))stamp(g,x,y,p.f,P0.rim,false,k=>{if(o.spin!=null){k.translate(0,-11);k.rotate(o.spin);k.translate(0,10);}fighter(k,q,LOOK.hero,o);});
  if(o.slash!=null){g.save();g.translate(x,y);g.scale(p.f,1);slashArc(g,o.slash,o.slashUp,false,false);g.restore();}
  ls.push({x:p.x,y:p.y-24,r:74,rgb:'255,236,214',a:.5});}
 for(const a of S.proj){const x=a.x-ox,y=a.y-oy,d=Math.sign(a.vx);if(a.k==='kunai')kunaiShape(g,x,y,d>0?0:PI);else{g.fillStyle='#e8dcc0';g.fillRect(x-d*8-(d<0?0:4),y-.5,12,1);g.fillStyle='#fff';poly(g,[[x+d*4,y-1.8],[x+d*9,y],[x+d*4,y+1.8]]);g.fill();g.fillStyle='#d8362a';g.fillRect(x-d*10-1.5,y-1.6,3,3.2);}g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=.8;g.beginPath();g.moveTo(x-d*8,y);g.lineTo(x-d*30,y);g.stroke();}
 if(P0.fundo==='lava'||P0.fundo==='fogo')for(let i=0;i<5;i++)ls.push({x:ox+i*90+20,y:S.h*64+8,r:120,rgb:'255,110,30',a:.75});
 lighting(g,P0,ls,ox,oy,T);
 // avisos de golpe por cima da luz, para nunca sumirem no escuro
 for(const e of S.en){const x=e.x-ox,y=e.y-oy,z=LOOK[e.type].sz||1;if(x<-20||x>VW+20)continue;
  if(e.st==='wind'||e.st==='aim'){const w=e.heavy?'#ff3a22':'#ffd84a',yy=y-(e.type==='X'||e.type==='g'?73:66)*Math.max(1,z*.96);g.save();g.translate(x,yy);const u=1+Math.sin(e.t*24)*.12;g.scale(u,u);g.fillStyle='rgba(10,4,8,.75)';g.beginPath();g.arc(0,0,6.4,0,7);g.fill();g.strokeStyle=w;g.lineWidth=1.1;g.stroke();g.fillStyle=w;g.fillRect(-.9,-4,1.8,4.9);g.fillRect(-.9,2,1.8,1.8);g.restore();}
  if(e.st==='parried')for(let i=0;i<3;i++){const a=T*6+i*2.1;g.fillStyle='#ffe98a';g.beginPath();g.arc(x+Math.cos(a)*9,y-50*z+Math.sin(a)*2.4,1.3,0,7);g.fill();}
  if(e.aware&&e.st!=='dead'&&!FOES[e.type].boss)for(let i=0;i<FOES[e.type].hp;i++){g.fillStyle='rgba(10,4,8,.7)';g.fillRect(x-FOES[e.type].hp*3.5+i*7,y+6,6,2.6);g.fillStyle=i<e.hp?'#ff6a50':'#3a2028';g.fillRect(x-FOES[e.type].hp*3.5+i*7+.5,y+6.5,5,1.6);}}
 drawParts(g,dt,ox,oy);weather(g,dt,P0,ox,oy,T);
 // vinheta
 if(!sc.vig){sc.vig=layer(VW,VH,1);const k=sc.vig.k,q=k.createRadialGradient(VW/2,VH*.52,VH*.5,VW/2,VH/2,VW*.62);q.addColorStop(0,'rgba(5,2,10,0)');q.addColorStop(1,'rgba(5,2,10,.55)');k.fillStyle=q;k.fillRect(0,0,VW,VH);}g.drawImage(sc.vig.c,0,0,VW,VH);
 if(p.hp===1&&p.st!=='dead'){g.fillStyle=`rgba(200,10,20,${.08+.06*Math.sin(T*5)})`;g.fillRect(0,0,VW,VH);}
 if(S.near){const n=S.near==='N'?LEVELS[S.lv].npcs[col(p.x)+','+rowOf(p.y)]:null,tx={E:'Entrar',L:'Puxar',R:'Subir',N:n&&n.tied&&!S.met[col(p.x)+','+rowOf(p.y)]?'Soltar':'Conversar'}[S.near],x=p.x-ox,y=p.y-oy-66;g.font='600 8.6px '+FONT;g.textAlign='center';const w=g.measureText('↑ '+tx).width+10;g.fillStyle='rgba(20,8,14,.82)';g.beginPath();g.roundRect(x-w/2,y-8,w,12.4,4);g.fill();g.fillStyle='#ffe2a0';g.fillText('↑ '+tx,x,y+1);}
 drawHud(S);
}
const FONT='"Zen Antique","Shippori Mincho",Georgia,serif';
function drawHud(S){const p=S.p,k=g;k.textAlign='left';
 k.fillStyle=lgr(k,0,0,0,30,['rgba(8,3,10,.62)','rgba(8,3,10,0)']);k.fillRect(0,0,VW,30);
 for(let i=0;i<p.max;i++){const x=12+i*13.4,y=12,on=i<p.hp;k.save();k.translate(x,y);if(on&&p.hp===1){const u=1+.12*Math.sin(S.time*8);k.scale(u,u);}for(let j=0;j<5;j++){k.save();k.rotate(j*PI*.4);k.beginPath();k.moveTo(0,0);k.bezierCurveTo(-3.6,-2.6,-2.9,-6.2,-.7,-5.9);k.lineTo(0,-5.1);k.lineTo(.7,-5.9);k.bezierCurveTo(2.9,-6.2,3.6,-2.6,0,0);k.fillStyle=on?j%2?'#ff5a4a':'#e23a34':'rgba(255,255,255,.14)';k.fill();k.restore();}k.fillStyle=on?'#ffe08a':'rgba(255,255,255,.18)';k.beginPath();k.arc(0,0,1.4,0,7);k.fill();k.restore();}
 const x0=20+p.max*13.4;k.font='600 9.4px '+FONT;k.fillStyle='#fff3d8';coin(k,x0+4,12,0);k.fillStyle='#fff3d8';k.fillText(game.coins+S.coins,x0+11,15.4);
 if(p.kunai>0||game.sawKunai){game.sawKunai=1;const x=x0+18+k.measureText(''+(game.coins+S.coins)).width;kunaiShape(k,x+8,12,-.8,.86);k.fillStyle='#fff3d8';k.fillText(p.kunai,x+18,15.4);}
 const b=S.en.find(e=>FOES[e.type].boss&&e.aware&&e.st!=='dead');if(b){const F=FOES[b.type],w=190,x=VW/2-w/2,y=VH-15;k.fillStyle='rgba(8,3,10,.72)';k.beginPath();k.roundRect(x-4,y-13,w+8,22,3);k.fill();k.textAlign='center';k.font='600 9px '+FONT;k.fillStyle='#ffe2a0';k.fillText(F.name,VW/2,y-4);k.fillStyle='#3a1418';k.fillRect(x,y,w,4.6);k.fillStyle=lgr(k,0,y,0,y+5,['#ff8a5a','#c21f1f']);k.fillRect(x,y,w*Math.max(0,b.hp)/F.hp,4.6);k.fillStyle='rgba(8,3,10,.8)';for(let i=1;i<F.hp;i++)k.fillRect(x+w*i/F.hp-.4,y,.8,4.6);k.textAlign='left';}
}
/* ---------- capa e final ---------- */
let coverC=null;
function drawCover(t,dt,end){
 if(!coverC){coverC=layer(VW,VH);const k=coverC.k,q=rng(8);vg(k,0,0,VW,VH,['#2a0a24','#7a1c34','#e0563a','#ffbe6a']);
  glow(k,256,92,190,'255,200,120',.6);k.fillStyle=lgr(k,0,30,0,150,['#fff6d4','#ffd484','#ff9a5a']);k.beginPath();k.arc(256,92,58,0,7);k.fill();for(let i=0;i<10;i++)cloud(k,q()*VW,20+q()*90,150,12,'255,190,160',.2,q);
  mountains(k,VW,VH,176,70,14,['#8a2f44','#c4573e'],{lit:'255,200,140'});haze(k,VW,120,60,'255,170,110',.6);pagoda(k,286,186,.94,{wall:['#5a1c30','#2e0c1c'],post:'#1f0814',win:'#ffd87a',roof:['#2a0a1a','#4a1428'],edge:'#160510'});for(const[x,s]of[[352,.5],[222,.42]])pagoda(k,x,190,s,{wall:['#5a1c30','#2e0c1c'],post:'#1f0814',win:'#ffd87a',roof:['#2a0a1a','#4a1428'],edge:'#160510'},3);
  mountains(k,VW,VH,206,34,5,['#3a0f22','#240914']);haze(k,VW,160,56,'60,12,30',.6);
  k.fillStyle=lgr(k,0,176,0,216,['#2a0c18','#0c0308']);k.beginPath();k.moveTo(0,184);k.quadraticCurveTo(70,176,140,190);k.quadraticCurveTo(200,204,260,210);k.lineTo(384,214);k.lineTo(384,217);k.lineTo(0,217);k.closePath();k.fill();for(let i=0;i<90;i++){const x=q()*200,y=182+x*.06+q()*4;line(k,[[x,y],[x+q()*4-2,y-3-q()*5]],'#1a0710',.8);}
  broadTree(k,-8,196,215,'#1c0812',['#7a2440','#d0607e','#ff9ab0','#ffd0d8'],23);}
 g.setTransform(Q,0,0,Q,0,0);g.drawImage(coverC.c,0,0,VW,VH);const o={wind:t*4,move:.55};
 if(end){stamp(g,150,193,1,'255,210,150',false,k=>{k.scale(1.35,1.35);fighter(k,P.kneel,LOOK.hero,{...o,move:.2,sheathed:1});});g.save();g.translate(196,196);g.scale(-1.35,1.35);empress(g,t);g.restore();}
 else{g.save();g.translate(104,188);g.scale(2.05,2.05);stampBig(o,t);g.restore();}
 wx.length||(wx=[]);const P9={clima:'petalas',cf:['#ffd0dc','#ff94b0']};const keep=scene;scene=scene||{};weather(g,dt,P9,0,0,t);scene=keep;
}
let bigC=null;
function stampBig(o,t){fighter(g,mix(P.guard,P.guard2,.5+.5*Math.sin(t*1.6)),LOOK.hero,{...o,sword:1,glint:t%5<.14});}
