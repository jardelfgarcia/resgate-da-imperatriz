// prova, com a física e os inimigos reais, que cada fase tem solução; "luta" mede o equilíbrio dos combates
const fs=require('fs');const src=fs.readFileSync(__dirname+'/levels.js','utf8')+fs.readFileSync(__dirname+'/engine.js','utf8');
const E=new Function(src+';return{LEVELS,startLevel,step,rowOf,col,FOES,cell,hasFloor,moverX}')();
const DT=1/60,mk=o=>({l:0,r:0,u:0,d:0,w:0,ap:0,up:0,dp:0,kp:0,...o});
const cl=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o))return typeof o[0]==='string'?o.slice():o.map(cl);const n={};for(const k in o)n[k]=cl(o[k]);return n};
const enc=o=>(o.l?1:0)|(o.r?2:0)|(o.u?4:0)|(o.d?8:0)|(o.w?16:0)|(o.ap?32:0)|(o.up?64:0)|(o.dp?128:0)|(o.kp?256:0);
const acts={};
for(const d of['l','r']){acts['run'+d]=[18,{[d]:1}];acts['walk'+d]=[30,{[d]:1,w:1}];acts['tap'+d]=[6,{[d]:1}];acts['jump'+d]=[-1,{[d]:1},{up:1,u:1}];acts['roll'+d]=[-1,{[d]:1},{dp:1,d:1}];}
Object.assign(acts,{up:[-1,{},{up:1,u:1}],climb:[30,{u:1},{up:1}],rdown:[30,{d:1},{}],down:[-1,{},{dp:1,d:1}],wait:[18,{}],duck:[24,{d:1}],cut:[24,{},{ap:1}]});
const botFight=(S,e,mem)=>{ // luta sensata: defende o golpe comum, rola do golpe vermelho, contra-ataca
 const o={},p=S.p,d=Math.abs(e.x-p.x),F=E.FOES[e.type],ez=(S.easy?1.3:1)*(e.type==='X'&&e.hp<=5?.72:1),w=(e.heavy?F.wind+.25:F.wind)*ez;mem.n=(mem.n||0)+1;
 const arrow=S.proj.find(a=>!a.own&&(a.x-p.x)*a.vx<0&&Math.abs(a.x-p.x)<46);
 if(arrow&&!p.act){o.ap=1;o[arrow.x>p.x?'r':'l']=1;return o;}
 if(d>38)o[e.x>p.x?'r':'l']=1;
 if(!p.act&&p.st==='fight'){if(e.st==='wind'&&(p.x-e.x)*e.f>0){if(e.heavy?e.t>w-.2:e.t>w-.26){if(e.heavy)o.dp=o.d=1;else o.up=o.u=1;}}
  else if(d<41&&(e.st==='parried'||(e.st==='rec'&&(p.x-e.x)*e.f<0)||mem.n%70===0))o.ap=1;}
 return o;};
const walkable=(S,e)=>{const r=e.r;for(let c=E.col(Math.min(e.x,S.p.x));c<=E.col(Math.max(e.x,S.p.x));c++)if(!E.hasFloor(S,c,r)||'^bfw~'.includes(E.cell(S,c,r)))return false;return true;};
function run(S,[n,h,first],log){let i=0,idle=0,mem={};const go=o=>{log.push(enc(o));E.step(S,mk(o),DT)};
 do{const e=S.p.sword&&(S.p.st==='fight'||S.p.st==='ground')&&S.en.find(e=>e.st!=='dead'&&e.aware&&e.r===E.rowOf(S.p.y)&&Math.abs(e.x-S.p.x)<130&&walkable(S,e));
  if(e){if(++idle>2400)return false;go(botFight(S,e,mem));if(S.p.st==='dead')return false;i=0;if(e.st==='dead')return true;continue;}
  go(i===0&&first?{...h,...first}:h);i++;
  if(S.p.st==='dead')return false;if(S.done)return true;
 }while(i<(n<0?6:n)||(['air','hop','climb','down','roll'].includes(S.p.st)&&i<240)||(S.p.act&&i<60));
 return true;}
const key=S=>[Math.round(S.p.x/7),Math.round(S.p.y/6),S.p.st,S.p.f,Math.round(S.p.vx/50),S.p.sword,S.p.hp,S.exitOpen,S.en.filter(e=>e.st!=='dead').length,Object.keys(S.levers).join(''),
 Object.values(S.gates).map(g=>Math.ceil(Math.max(0,Math.min(g.hold,9))/2)+(g.open>.7)).join(),S.map.flat().filter(c=>c=='~').length,Math.floor(S.time%4.8/.4)].join('|');
module.exports={E,mk,DT,botFight};
if(require.main===module){
 const only=process.argv[2],LIM=(+process.argv[3]||55)*1000;
 if(only==='luta'){
  for(const type of process.argv[4]||'rnalgTVOX')for(const easy of[0,1])for(const bot of['reage','esmaga']){let w=0,hp=0,N=40,T=0;const max={T:5,V:6,O:6,X:7}[type]||4;
   for(let i=0;i<N;i++){const S=E.startLevel(3,{max,easy,edgeUp:0});S.seed=100+i*37;S.map=['............','............','____________'].map(s=>[...s]);S.w=12;S.h=3;S.gates={};S.cp.r=2;S.p.x=60;S.p.y=184;S.p.max=S.p.hp=max;
    S.en=[{...S.en[0],type,hx:200,r:2,x:200,y:184,hp:E.FOES[type].hp,st:'idle',t:0}];const e=S.en[0],mem={};let dec=1,sn=0;
    while(S.time<120&&S.p.st!=='dead'&&e.st!=='dead'){let o=botFight(S,e,mem);
     if(e.st==='wind'){if(!sn){sn=1;dec=Math.random()<.8}if(bot==='reage'&&!dec){o.up=o.dp=o.u=o.d=0}}else sn=0;
     if(bot==='esmaga'){o={};const d=Math.abs(e.x-S.p.x);if(d>38)o[e.x>S.p.x?'r':'l']=1;else if(!S.p.act)o.ap=1;}
     E.step(S,mk(o),DT)}
    if(e.st==='dead'){w++;hp+=S.p.hp}T+=S.time}
   console.log((easy?'aprendiz ':'samurai  ')+E.FOES[type].name.padEnd(22),bot.padEnd(7),'vitórias',w+'/'+N,'vida',(hp/Math.max(1,w)).toFixed(1)+'/'+max,(T/N).toFixed(0)+'s');}
 }else{const lv=+only,L=E.LEVELS[lv],S0=E.startLevel(lv,{max:4+Math.floor(lv/3)});
  // exploração guiada pela novidade: parte sempre das células menos visitadas
  let sd=(+process.argv[4]||1)*7919;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const ck=S=>[E.col(S.p.x),E.rowOf(S.p.y),S.p.sword?1:0,S.exitOpen?1:0,Object.keys(S.levers).join(''),S.en.filter(e=>e.st!=='dead').length,Object.values(S.gates).filter(g=>g.open>.7).map(g=>g.id).join('')].join();
  const arc=new Map(),cells=new Set(),cps=new Set([S0.cp.x+','+S0.cp.r]),t0=Date.now(),names=Object.keys(acts);let exp=0,win=null,stage=0;
  const add=n=>{const k=ck(n.S)+'|'+n.stage;let e=arc.get(k);if(!e)arc.set(k,e={list:[],n:0,stage:n.stage});cells.add(E.col(n.S.p.x)+','+E.rowOf(n.S.p.y));
   const sig=n.S.p.st+n.S.p.hp+Math.round(n.S.p.x/6)+Math.floor(n.S.time%4.8/.6);if(e.list.some(m=>m.sig===sig))return;n.sig=sig;
   if(e.list.length<14)e.list.push(n);else{const i=R()*14|0;if(e.list[i].S.p.hp<=n.S.p.hp)e.list[i]=n;}};
  add({S:S0,prev:null,stage:0});
  while(!win&&Date.now()-t0<LIM){
   const es=[...arc.values()].filter(e=>e.stage===stage||R()<.03);let best=null,bv=1e9;for(const e of es){const v=(e.n+1)*(.5+R());if(v<bv){bv=v;best=e}}
   for(let z=0;z<6&&!win;z++){best.n++;let c=best.list[R()*best.list.length|0];
    for(let d=0;d<4;d++){const st=c.S.p.st,ok=st==='hang'?['climb','climb','down']:st==='rope'?['climb','rdown','jumpl','jumpr']:names,a=ok[R()*ok.length|0];
     if(st!=='hang'&&st!=='rope'&&(a==='climb'||a==='rdown'))continue;
     const S=cl(c.S),log=[];exp++;if(!run(S,acts[a],log))break;S.talk='';const n={S,a:log,prev:c,stage:c.stage};
     if(S.done){win=n;break}
     const cp=S.cp.x+','+S.cp.r;if(!cps.has(cp)&&S.p.st==='ground'){cps.add(cp);n.stage=++stage;}
     add(n);c=n;}}}
  if(win){const p=[];for(let n=win;n.prev;n=n.prev)p.push(n.a);p.reverse();const f=p.flat();console.log('FASE',lv+1,'OK',win.S.time.toFixed(0)+'s de jogo, vivos',win.S.en.filter(e=>e.st!=='dead').length+'/'+win.S.en.length,'vida',win.S.p.hp+'/'+win.S.p.max,'busca',((Date.now()-t0)/1000|0)+'s');fs.writeFileSync(`/tmp/r2_${lv}.json`,JSON.stringify(f));}
  else{console.log('FASE',lv+1,'SEM SOLUCAO',exp,(Date.now()-t0)/1000|0,'pontos',[...cps].map(s=>s.split(',')[0]/32|0).join());console.log(L.map.map((s,r)=>[...s].map((c,k)=>cells.has(k+','+r)?'*':c).join('')).join('\n'));}
 }}
