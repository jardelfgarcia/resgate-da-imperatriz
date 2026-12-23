// joga as 10 fases pelas telas reais, com as entradas que solve.js gravou em /tmp/r2_N.json. Uso: node e2e.js [arquivo ou endereço]
const{chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const url=process.argv[2]||'file://'+__dirname+'/../index.html';const b=await chromium.launch();const err=[];
const c=await b.newContext({viewport:{width:1152,height:648}});const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
await p.goto(url);await p.waitForTimeout(500);
const routes=LV=>LV.map(i=>JSON.parse(fs.readFileSync(`/tmp/r2_${i}.json`)));
const r=await p.evaluate(routes=>{window.requestAnimationFrame=()=>0;const out=[],shots=[];$('novoN').click();
 routes.forEach((f,lv)=>{
  if(game.S.lv!==lv)throw Error('esperava a fase '+lv);game.carry.max=4+Math.floor(lv/3);game.carry.kunai=0;game.carry.edgeUp=0;story(lv);$('hVai').click();let n=0,talks=0;
  for(const m of f){if(!game.S||game.mode!=='jogo')break;held.l=m&1;held.r=m&2?1:0;held.u=m&4?1:0;held.d=m&8?1:0;held.w=m&16?1:0;press.a=m&32;press.u=m&64;press.d=m&128;press.k=m&256;tick(1/60);
   while(game.mode==='conversa'){if(!talks)draw(.016);talks++;$('cVai').click();}
   if(++n%30===0)draw(.5);const s=game.S;if(s&&!shots[lv]&&s.en.some(e=>e.aware&&e.st==='wind'&&e.t>.2&&Math.abs(e.x-s.p.x)<60)){draw(.05);shots[lv]=$('tela').toDataURL('image/jpeg',.85);}}
  clearKeys();for(let i=0;i<240&&game.mode==='jogo';i++)tick(1/60);out.push(`${lv+1}: ${game.mode}, moedas ${game.coins}, falas ${talks}`);
  if(game.mode==='resultado'&&lv===2)window.__loja=[...document.querySelectorAll('.item')].map(b=>b.innerText.replace(/\n/g,' ')+(b.disabled?' (x)':''));
  if(lv<9)$('rVai').click();});
 draw(.016);return{out,shots,loja:window.__loja,txt:$('fTxt').textContent}},routes([0,1,2,3,4,5,6,7,8,9]));
console.log(r.out.join('\n'),'\n',r.loja,'\n',r.txt);await p.screenshot({path:'/tmp/e_final.jpg',type:'jpeg'});
r.shots.forEach((s,i)=>s&&fs.writeFileSync(`/tmp/e_luta${i}.jpg`,Buffer.from(s.split(',')[1],'base64')));
console.log('erros',err);await b.close()})();
