/* ===== JOGO: telas, controles, som, loja e laço principal ===== */
const $=i=>document.getElementById(i);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='resgate-da-imperatriz-v2';
const game={mode:'capa',S:null,easy:false,time:0,deaths:0,coins:0,saved:0,kills:0,hintT:0,mute:false,carry:null,lvT:0,slow:0};
let saved=null;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch{return null;}};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}};
/* progresso: guarda com que força o jogador chegou a cada fase, para poder repetir qualquer uma */
const snap=lv=>({lv,easy:game.easy,time:game.time,deaths:game.deaths,coins:game.coins,saved:game.saved,kills:game.kills,...game.carry});
function record(lv){saved=saved&&saved.at?saved:{at:{},top:0};saved.at[lv]=snap(lv);saved.top=Math.max(saved.top,lv);saved.last=lv;store();}

/* ---------- som sintetizado ---------- */
let AC=null,master,musicBus,noiseB,amb=null,musT=0,musI=0;
function audio(){if(AC){AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
 master=AC.createGain();master.gain.value=game.mute?0:.55;const cp=AC.createDynamicsCompressor();master.connect(cp).connect(AC.destination);musicBus=AC.createGain();musicBus.gain.value=.85;musicBus.connect(master);
 const dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();dl.delayTime.value=.31;fb.gain.value=.34;wet.gain.value=.3;musicBus.connect(dl);dl.connect(fb).connect(dl);dl.connect(wet).connect(master);
 noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;musT=AC.currentTime+.3;ambience();}
function tone(f,d,v,type='square',f2=f,at=0,bus=master){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.006);q.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(q).connect(bus);o.start(t);o.stop(t+d);}
function hiss(d,v,f,q=1,at=0,bus=master){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b).connect(a).connect(bus);s.start(t,Math.random());s.stop(t+d);}
const SFX={step:()=>hiss(.05,.12,SFX.floor||500),jump:()=>hiss(.13,.14,900),land:()=>{hiss(.12,.4,260);tone(90,.1,.2,'sine',50);},grab:()=>hiss(.08,.28,700),climb:()=>hiss(.2,.12,600),roll:()=>{hiss(.3,.22,420);},
 swing:()=>hiss(.17,.4,2600,2),slam:()=>{hiss(.4,.8,160);tone(60,.4,.5,'sine',30);quake=.25;},clang:()=>{tone(1900,.28,.09,'square',1750);tone(2870,.24,.07,'triangle');hiss(.06,.3,5000);},parry:()=>{tone(2400,.55,.12,'square',2350);tone(3610,.5,.09,'triangle');hiss(.08,.4,6000);},
 hit:()=>{hiss(.14,.5,380);tone(160,.16,.25,'sawtooth',60);},hurt:()=>{hiss(.16,.5,320);tone(220,.22,.2,'sawtooth',80);},kill:()=>{tone(200,.5,.22,'sawtooth',45);hiss(.3,.35,500);},
 die:()=>{[392,370,294,196].forEach((f,i)=>tone(f,.6,.14,'triangle',f*.97,i*.2));hiss(.3,.4,250);},shake:()=>hiss(.3,.22,200),crash:()=>{hiss(.35,.7,180);tone(70,.25,.3,'sine',35);},shatter:()=>{hiss(.25,.5,3200,2);hiss(.2,.4,300);},
 gate:()=>{for(let i=0;i<7;i++)hiss(.06,.24,320+i*30,3,i*.09);},plate:()=>{hiss(.08,.4,220);tone(130,.09,.18,'square',90);},lever:()=>{hiss(.1,.4,500,3);tone(110,.12,.2,'square',70,.08);},open:()=>{hiss(.6,.35,180);tone(294,.6,.09,'triangle',440);},draw:()=>{hiss(.24,.2,4200,3);tone(1400,.3,.04,'triangle',2600);},
 alert:()=>tone(520,.12,.07,'square',780),boss:()=>{for(const i of[0,.3,.6]){tone(70,.5,.5,'sine',38,i);hiss(.2,.4,140,1,i);}},heavy:()=>tone(170,.4,.14,'sawtooth',340),aim:()=>hiss(.3,.1,900,4),shoot:()=>{hiss(.12,.3,1800,2);tone(300,.08,.1,'triangle',160);},throw:()=>hiss(.12,.3,3000,3),tick:()=>hiss(.05,.25,2400,3),empty:()=>tone(180,.08,.08,'square',150),
 coin:()=>{tone(1320,.09,.07,'square');tone(1760,.2,.06,'square',1760,.06);},smash:()=>{hiss(.22,.5,1500,1);hiss(.12,.4,3600,2,.03);},break:()=>{hiss(.3,.7,420);tone(110,.15,.25,'square',60);},kunais:()=>tone(900,.2,.09,'triangle',1500),rage:()=>{tone(90,1,.4,'sawtooth',50);hiss(.8,.5,300);quake=.5;},
 heal:()=>[587,784,880].forEach((f,i)=>tone(f,.25,.12,'triangle',f,i*.08)),scroll:()=>[392,523,587,784,1047].forEach((f,i)=>tone(f,.35,.13,'triangle',f,i*.09)),gift:()=>[440,587,784].forEach((f,i)=>tone(f,.3,.11,'triangle',f,i*.09)),
 katana:()=>{hiss(.4,.25,5000,3);[294,392,440,587].forEach((f,i)=>tone(f,.6,.14,'triangle',f,i*.12));},shrine:()=>[587,880].forEach((f,i)=>tone(f,1.3,.12,'sine',f,i*.16)),door:()=>[294,392,440,587,784].forEach((f,i)=>tone(f,.4,.12,'triangle',f,i*.09))};
game.thunder=()=>{hiss(1.7,.5,110,.7,.15);hiss(1.1,.35,60,.7,.4);};
/* ambiente contínuo: vento, água, fogo ou chuva */
const AMB={masmorra:[260,.03],caverna:[700,.035],bambu:[1500,.03],aldeia:[420,.09],neve:[620,.09],templo:[1200,.025],muralha:[800,.04],forja:[170,.16],palacio:[300,.015],torre:[2400,.07]};
function ambience(){if(!AC)return;if(amb){const a=amb;a.g.gain.linearRampToValueAtTime(0,AC.currentTime+.6);setTimeout(()=>a.s.stop(),800);amb=null;}if(!game.S)return;const[f,v]=AMB[LEVELS[game.S.lv].theme],s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=.6;l.frequency.value=.13;lg.gain.value=f*.35;l.connect(lg).connect(b.frequency);l.start();a.gain.setValueAtTime(0,AC.currentTime);a.gain.linearRampToValueAtTime(v,AC.currentTime+1.5);s.connect(b).connect(a).connect(master);s.start();amb={s,g:a};}
/* música: koto, flauta e taiko improvisando em escalas japonesas; cada lugar tem tom e andamento próprios */
const INN=[0,1,5,7,8],YO=[0,2,5,7,9],HIRA=[0,2,3,7,8];
const MUS={masmorra:[110,INN,.42,.38],caverna:[123.5,HIRA,.46,.34],bambu:[146.8,YO,.34,.5],aldeia:[110,HIRA,.24,.5],neve:[130.8,YO,.5,.36],templo:[146.8,HIRA,.36,.5],muralha:[123.5,INN,.34,.44],forja:[98,HIRA,.22,.5],palacio:[146.8,INN,.32,.52],torre:[103.8,INN,.21,.55]};
let motif=[];
function music(){if(!AC||game.mute||game.mode==='pausa'){if(AC)musT=Math.max(musT,AC.currentTime);return;}
 const S=game.S,[root,sc,bt0,den]=S?MUS[LEVELS[S.lv].theme]:[146.8,HIRA,.4,.5],foe=S&&S.p.st!=='dead'&&S.en.some(e=>e.aware&&e.st!=='dead'),boss=foe&&S.en.some(e=>e.aware&&e.st!=='dead'&&FOES[e.type].boss),bt=boss?.17:foe?Math.min(.22,bt0):bt0;
 while(musT<AC.currentTime+.25){const at=Math.max(0,musT-AC.currentTime),n=d=>root*2**((sc[((d%5)+5)%5]+12*Math.floor(d/5))/12);
  if(musI%32===0||!motif.length){let d=5+Math.floor(Math.random()*4);motif=Array.from({length:16},(_,i)=>{d=Math.max(2,Math.min(13,d+Math.floor(Math.random()*5)-2));return i%4===0||Math.random()<den?d:null;});}
  const m=motif[musI%16];if(m!=null&&!(musI%32>27)){const f=n(m)*(musI%64>31&&Math.random()<.3?2:1);tone(f,1.2,.085,'triangle',f*.997,at,musicBus);tone(f*2,.35,.022,'square',f*2,at,musicBus);hiss(.02,.05,3000,1,at,musicBus);}
  if(musI%16===0)tone(n(0)/2,2.2,.13,'sine',n(0)/2,at,musicBus);
  if(!foe&&musI%64===40){const f=n(9+Math.floor(Math.random()*3));tone(f*.985,2.4,.045,'sine',f,at,musicBus);hiss(1.6,.018,f*2,6,at,musicBus);}
  if(foe){const b=musI%8,dr=boss?[1,0,.5,.7,1,0,.8,.4]:[1,0,0,.5,.8,0,.4,0];if(dr[b]){tone(84,.22,.3*dr[b],'sine',46,at,musicBus);hiss(.09,.22*dr[b],150,1,at,musicBus);}if(boss&&b%2)hiss(.04,.07,5200,3,at,musicBus);}
  else if(bt0<.3&&musI%8===0){tone(80,.3,.16,'sine',44,at,musicBus);}
  musI++;musT+=bt;}
 if(musT<AC.currentTime-1)musT=AC.currentTime;}

/* ---------- controles ---------- */
const held={l:0,r:0,u:0,d:0,w:0},press={a:0,u:0,d:0,k:0};
const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ShiftLeft:'w',ShiftRight:'w',Space:'a',KeyX:'a',KeyJ:'a',KeyZ:'u',KeyE:'u',KeyK:'u',KeyC:'k',KeyV:'k',KeyL:'k'};
const down=k=>{if(k==='a'||k==='k')press[k]=1;else{if(!held[k]&&k in press)press[k]=1;held[k]=1;}},up=k=>{if(k in held)held[k]=0;};
const clearKeys=()=>{for(const k in held)held[k]=0;for(const k in press)press[k]=0;};
const buttons=()=>[...document.querySelectorAll('.painel:not([hidden]) button')].filter(b=>b.offsetParent&&!b.disabled);
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(game.mode==='jogo'){const k=MAP[e.code];if(k){e.preventDefault();if(!e.repeat)down(k);}
  else if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();}else if(e.code==='KeyM')toggleMute();else if(e.code==='KeyR'&&!e.repeat)die(game.S,'Você recomeçou do santuário');return;}
 if(game.mode==='conversa'){if(['Enter','Space','ArrowUp','KeyE','KeyX'].includes(e.code)){e.preventDefault();if(!e.repeat)nextLine();}return;}
 if(game.mode==='pausa'&&(e.code==='Escape'||e.code==='KeyP')){e.preventDefault();play();return;}
 if((game.mode==='fases'||game.mode==='controles')&&e.code==='Escape'){title();return;}
 if(e.code==='KeyM')toggleMute();
 if(e.code.startsWith('Arrow')){const b=buttons();if(b.length){e.preventDefault();const i=b.indexOf(document.activeElement);b[(i+(e.code==='ArrowUp'||e.code==='ArrowLeft'?-1:1)+b.length)%b.length].focus();}}
});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)up(k);});
addEventListener('blur',()=>{clearKeys();if(game.mode==='jogo')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(game.mode==='jogo')pause();AC?.suspend();}else AC?.resume();});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}b.classList.add('on');down(k);});
 for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('on');up(k);});
 b.addEventListener('contextmenu',e=>e.preventDefault());});

/* ---------- telas ---------- */
const fmt=s=>Math.floor(s/60)+' min '+String(Math.floor(s%60)).padStart(2,'0')+' s';
function show(id){for(const p of document.querySelectorAll('.painel'))p.hidden=p.id!==id;document.body.classList.toggle('jogando',game.mode==='jogo'||game.mode==='conversa');if(id){$('faixa').classList.remove('vai');const b=$(id).querySelector('button.forte:not([hidden])')||$(id).querySelector('button:not([hidden])');b?.focus({preventScroll:true});}}
/* no celular os avisos falam dos botões da tela, não das teclas */
const touch=matchMedia('(pointer: coarse)').matches;
const words=t=>!touch?t:t.replace('Segure Shift','Segure Devagar').replace('com Shift','com o botão Devagar').replace('Shift','Devagar').replace(/Espaço/g,'Golpe').replace('com a tecla C','com o botão Kunai').replace('tecla C','botão Kunai').replace(/\bC\b/g,'Kunai');
function say(t,hold=5){$('aviso').textContent=t=words(t);$('aviso').classList.toggle('ver',!!t);game.hintT=hold;}
function banner2(a,b){const f=$('faixa');f.innerHTML='';const x=document.createElement('strong'),y=document.createElement('span');x.textContent=a;y.textContent=b;f.append(y,x);f.classList.remove('vai');void f.offsetWidth;f.classList.add('vai');}
function title(){game.mode='capa';game.S=null;scene=null;ambience();say('',0);const c=saved&&saved.at&&saved.last!=null;$('continuar').hidden=!c;$('fasesBt').hidden=!c;if(c)$('continuar').textContent='Continuar: fase '+(saved.last+1);$('novoN').classList.toggle('forte',!c);show('capa');}
function fresh(easy){audio();saved={at:{},top:0};game.easy=easy;game.time=game.deaths=game.coins=game.saved=game.kills=0;game.sawKunai=0;game.carry={max:easy?6:4,sword:false,kunai:0,edgeUp:0};story(0);}
function load(lv){audio();const d=saved.at[lv];Object.assign(game,{easy:d.easy,time:d.time,deaths:d.deaths,coins:d.coins,saved:d.saved||0,kills:d.kills||0,sawKunai:0});game.carry={max:d.max,sword:d.sword,kunai:d.kunai,edgeUp:d.edgeUp};story(lv);}
function story(lv){game.mode='historia';game.S=startLevel(lv,{...game.carry,easy:game.easy});scene=null;record(lv);const L=LEVELS[lv];$('hNum').textContent='Fase '+(lv+1)+' de '+LEVELS.length+', '+L.place;$('hTit').textContent=L.name;$('hTxt').textContent=L.intro;say('',0);show('historia');}
function play(){audio();const first=game.mode==='historia';game.mode='jogo';clearKeys();show('');if(first){game.lvT=0;ambience();banner2(LEVELS[game.S.lv].name,LEVELS[game.S.lv].place);}}
function pause(){game.mode='pausa';clearKeys();show('pausa');}
function retry(){respawn(game.S);cam.on=false;say('',0);game.mode='jogo';play();}
function toggleMute(){game.mute=!game.mute;if(master)master.gain.value=game.mute?0:.55;document.querySelectorAll('.som').forEach(b=>b.textContent=game.mute?'Ligar o som':'Desligar o som');}
/* conversa */
let talk=null;
function openTalk(key){const n=LEVELS[game.S.lv].npcs[key];if(!n){game.S.talk='';return;}talk={key,n,i:0};game.mode='conversa';clearKeys();$('cNome').textContent=n.name;const c=$('cRetrato'),k=c.getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,c.width,c.height);const G=k.createRadialGradient(110,90,10,110,110,150);G.addColorStop(0,'#7d3a34');G.addColorStop(1,'#1d0a12');k.fillStyle=G;k.fillRect(0,0,220,220);k.translate(106,n.who==='crianca'?238:296);k.scale(7.2,7.2);townsman(k,n.who,1,n.tied&&!game.S.met[key]);line2();show('conversa');}
const line2=()=>{const done=game.S.met[talk.key];$('cTxt').textContent=words(done?talk.n.say[talk.n.say.length-1]:talk.n.say[talk.i]);$('cVai').textContent=done||talk.i===talk.n.say.length-1?'Despedir-se':'Continuar';};
function nextLine(){if(!talk)return;const S=game.S;if(!S.met[talk.key]&&++talk.i<talk.n.say.length){line2();return;}const m=finishTalk(S,talk.key);S.ev.length=0;talk=null;game.mode='jogo';play();if(m){SFX.gift();say(m,5);spark(S.p.x,S.p.y-30,16,['#ffe9a0','#fff'],60);}}
/* resultado e mercador */
const WARES=[{id:'max',name:'Flor da vida',what:'+1 de vida máxima',cost:c=>18+(c.max-4)*7,can:c=>c.max<10},{id:'edgeUp',name:'Fio da lâmina',what:'golpes causam +1',cost:c=>45+c.edgeUp*35,can:c=>c.edgeUp<2},{id:'kunai',name:'Três kunais',what:'para lançar com C',cost:()=>8,can:c=>c.kunai<30,n:3}];
function results(){const S=game.S;game.mode='resultado';const lv=S.lv;game.coins+=S.coins;game.saved+=S.saved;game.kills+=S.kills;game.carry={max:S.p.max,sword:S.p.sword,kunai:S.p.kunai,edgeUp:S.p.edgeUp};game.next=lv+1;const tot=Object.values(LEVELS[lv].npcs).filter(n=>n.tied).length;
 $('rTit').textContent=LEVELS[lv].name+': concluída';$('rTxt').textContent=`Tempo da fase: ${fmt(S.time)}. Inimigos vencidos: ${S.kills} de ${S.en.length}.`+(tot?` Prisioneiros soltos: ${S.saved} de ${tot}.`:'');game.S=null;wares();show('resultado');}
function wares(){$('rMoedas').textContent=game.coins+(game.coins===1?' moeda':' moedas');const box=$('loja');box.innerHTML='';for(const w of WARES){const c=w.cost(game.carry),b=document.createElement('button');b.type='button';b.className='item';b.disabled=!w.can(game.carry)||game.coins<c;const n=document.createElement('strong'),d=document.createElement('span'),v=document.createElement('em');n.textContent=w.name;d.textContent=words(w.what);v.textContent=w.can(game.carry)?c+' moedas':'no máximo';b.append(n,d,v);b.onclick=()=>{if(game.coins<c)return;game.coins-=c;game.carry[w.id]+=w.n||1;SFX.scroll();wares();const again=[...box.children][WARES.indexOf(w)];(again.disabled?$('rVai'):again).focus();};box.append(b);}}
/* escolha de fase com miniaturas pintadas pelos próprios cenários */
const thumbs={};
function levels(){game.mode='fases';const box=$('grade');box.innerHTML='';LEVELS.forEach((L,i)=>{const open=!!saved.at[i],b=document.createElement('button');b.type='button';b.className='fase';b.disabled=!open;const c=document.createElement('canvas');c.width=192;c.height=108;const s=document.createElement('span');s.textContent=(i+1)+'. '+(open?L.name:'Ainda fechada');b.append(c,s);b.onclick=()=>load(i);box.append(b);if(open)setTimeout(()=>{if(!thumbs[i]){const t=layer(VW,VH,.5),P=PLACES[L.theme];for(const n of['far','mid','near'])if(P[n])P[n](t.k,VW,VH,rng(i*31+7));thumbs[i]=t.c;}c.getContext('2d').drawImage(thumbs[i],0,0);},30+i*25);});show('fases');}
$('novoN').onclick=()=>fresh(false);$('novoF').onclick=()=>fresh(true);$('continuar').onclick=()=>load(saved.last);$('fasesBt').onclick=levels;$('fasesVolta').onclick=title;
$('hVai').onclick=play;$('volta').onclick=play;$('renasce').onclick=retry;$('denovo').onclick=title;$('btPausa').onclick=()=>game.mode==='jogo'&&pause();$('desiste').onclick=title;
$('ajuda').onclick=()=>{game.mode='controles';show('controles');};$('fechaAjuda').onclick=title;$('cVai').onclick=nextLine;$('rVai').onclick=()=>story(game.next);
if(touch){for(const x of document.querySelectorAll('#controles dt,#controles dd'))x.textContent=words(x.textContent);const k=[...document.querySelectorAll('#controles dt')].pop();k.nextElementSibling.remove();k.remove();}
document.querySelectorAll('.som').forEach(b=>b.onclick=()=>{audio();toggleMute();});
$('cheia').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();p?.catch?.(()=>{});};
if(!document.fullscreenEnabled)$('cheia').hidden=true;

/* ---------- laço ---------- */
let freeze=0,acc=0,last=0,clock=0,pace=0,paceN=0;
function events(S){const blood=['#e02a2a','#8c0f14'],P0=PLACES[LEVELS[S.lv].theme];for(const[n,x,y,a]of S.ev){
 if(n==='land'){if(a>12){SFX.land();dust(x,y,a>70?9:5);}}else SFX[n]?.();
 switch(n){
 case'step':dust(x,y,1);break;case'roll':dust(x,y,7);break;
 case'hit':case'hurt':spark(x,y,12,blood);freeze=.05;break;
 case'kill':spark(x,y-24,22,blood,110);freeze=.12;quake=.25;if(FOES[a].boss){game.slow=1.1;say(a==='X'?'O xogum caiu. O portão da imperatriz está aberto!':'Vitória! A saída está aberta',7);}break;
 case'clang':spark(x,y,10,['#fff','#ffd45a']);break;case'parry':spark(x,y,22,['#fff','#ffe98a','#8fd0ff'],130);freeze=.07;game.slow=Math.max(game.slow,.22);break;
 case'slam':dust(x,y,12);break;case'crash':case'shatter':dust(x,y,12);chunks(x,y,9,[P0.top[0],P0.cor[1],P0.cor[2]]);quake=.15;break;
 case'smash':chunks(x,y,13,['#d98a52','#9a4f28','#43200f']);break;case'break':chunks(x,y,20,['#a8743c','#5a3418','#d8b06a']);quake=.12;break;
 case'coin':spark(x,y,5,['#ffe98a','#fff'],36,.8);break;
 case'heal':case'scroll':case'shrine':case'katana':case'kunais':spark(x,y,18,['#ffe9a0','#fff'],60);
  say({heal:'Vida recuperada',scroll:'Pergaminho antigo: sua vida máxima aumentou',shrine:'Santuário aceso: você volta daqui se cair',katana:'Você recuperou sua katana!',kunais:'Três kunais: lance com a tecla C'}[n],3.5);break;
 case'open':say('A saída se abriu',3.5);break;case'hint':say(S.hint,6.5);break;case'boss':banner2(FOES[a].name,'Chefe');break;case'rage':say('O xogum está furioso!',3);spark(x,y-30,30,['#ff5a3a','#ffb03a'],150);break;
 case'talk':openTalk(S.talk);break;
 case'die':game.deaths++;if(a.includes('spinhos')||a.includes('lâminas'))spark(x,y-14,22,blood,100);break;}}}
function tick(dt){
 const S=game.S;game.time+=dt;
 step(S,{...held,ap:press.a,up:press.u,dp:press.d,kp:press.k},dt);press.a=press.u=press.d=press.k=0;events(S);
 if(S.p.st==='dead'&&S.p.deadT>1.1&&game.mode==='jogo'){game.mode='morte';$('mTxt').textContent=S.p.why+'.';show('morte');}
 if(S.done&&S.p.t>(S.won?2.2:.9)&&game.mode==='jogo'){
  if(S.won){game.saved+=S.saved;game.kills+=S.kills;game.mode='final';const tot=LEVELS.reduce((n,L)=>n+Object.values(L.npcs).filter(m=>m.tied).length,0);$('fTxt').textContent=`Tempo: ${fmt(game.time)}. Quedas: ${game.deaths}. Inimigos vencidos: ${game.kills}. Prisioneiros soltos: ${game.saved} de ${tot}. Modo ${game.easy?'aprendiz':'samurai'}.`;say('',0);show('final');SFX.door();game.S=null;scene=null;ambience();}
  else{SFX.door();results();}
 }}
function frame(now){
 const real=Math.min(.05,(now-last)/1000||0);last=now;clock+=real;
 if(game.mode==='jogo'||game.mode==='morte'){
  if(freeze>0)freeze-=real;else{game.slow=Math.max(0,game.slow-real);acc+=real*(game.slow>0?.35:1);while(acc>=1/60&&game.S&&(game.mode==='jogo'||game.mode==='morte')){acc-=1/60;tick(1/60);}}
  if(game.hintT>0&&(game.hintT-=real)<=0)say('',0);
 }
 if(game.mode==='historia'||game.mode==='jogo'&&paceN%12===6)warm(game.S);
 // se o aparelho não acompanha, desenha com menos pontos
 if(game.mode==='jogo'&&(game.lvT+=real)>3){if(real>.025)pace++;if(++paceN===150){if(pace>12&&slow<1.5){slow+=.5;setQuality();game.lvT=0;}pace=paceN=0;}}else pace=paceN=0;
 draw(real);music();requestAnimationFrame(frame);
}
function draw(dt){if(game.S)drawGame(game.S,dt);else drawCover(clock,dt,game.mode==='final');}
addEventListener('resize',()=>setQuality());
if(!window.__teste){
 const go=d=>{saved=(d&&d.at?d:null)||read();if(saved&&(!saved.at||!saved.at[saved.last]))saved=null;setQuality();title();requestAnimationFrame(frame);};
 window.claude?.hot?.snapshot?.(()=>saved||{});
 window.claude?.hot?.ready?window.claude.hot.ready(go):go(window.claude?.hot?.data);
}
