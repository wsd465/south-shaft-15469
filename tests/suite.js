const $=id=>document.getElementById(id);
let latest;
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(latest,null,2)],{type:'application/json'}));a.download='mine-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
$('run').onclick=()=>run($('target').value,$('bad').checked);
async function run(target='reference',bad=false){
 $('run').disabled=true;$('save').disabled=true;$('log').textContent='加载场景…';
 const checks=[],trace=[],edges=[],f=document.querySelector('iframe');
 const check=(id,actual,expected)=>{
  const ok=JSON.stringify(actual)===JSON.stringify(expected);
  checks.push({id,actual,expected,ok,step:trace.length});
  $('log').textContent+='\n'+(ok?'✓ ':'× ')+id+'　'+JSON.stringify(actual)+' / '+JSON.stringify(expected);
 };
 try{
  await new Promise(r=>{f.onload=r;f.src='../'+target+'/'});
  const win=f.contentWindow;
  for(let j=0;j<200&&!win.mine?.ready();j++)await new Promise(r=>setTimeout(r,50));
  let game=win.mine;if(!game?.ready())throw Error('Cocos 启动超时');
  check('engine',win.cc.director.getRunningScene() instanceof win.cc.Scene,true);
  const clean=s=>{const {msg,firstError,...rest}=s;return JSON.stringify(rest)};
  const step=async a=>{
   const v=await game.send(a);
   const {level,pos,phase,hp,score,turn,loot,passed,best,key,mode,msg}=v;
   trace.push({a,level,pos,phase,hp,score,turn,loot,passed,best,key,mode,msg});return v;
  };
  const seq=async list=>{for(let a of list)await step(a);return game.read()};
  const base=await step('reset');
  await seq(['lesson','go:1']);const before=game.read(),locked=await step('go:3');
  check('R1.lock',[locked.phase,locked.pos,clean(before)===clean(locked),locked.msg.includes('锁')],['fight',1,true,true]);
  check('R4.error',!!locked.firstError,true);
  const after=await step('reset');check('R4.clean',[JSON.stringify(base)===JSON.stringify(after),after.firstError,after.mode],[true,'','正式']);
  const frozen=await step('pause');check('R5.freeze',[frozen.paused,clean(frozen)===clean(await step('go:1'))],[true,true]);
  await step('pause');let s=await step('go:1');check('R5.resume',[s.turn,s.pos],[1,1]);
  s=await seq(['reset','go:2','hit']);let dead=s;await step('hit');
  check('R5.death',[s.phase,s.hp,clean(game.read())===clean(s)],['dead',0,true]);
  s=await step('new');check('R1.new',[s.seed,JSON.stringify(s.edges)!==JSON.stringify(base.edges)],[8,true]);
  s=await seq(['seed:7','reset','reset']);check('R5.restart',[clean(base)===clean(s),s.turn,s.hp],[true,0,12]);
  s=await seq(['go:2','guard','hit','pick:0','go:4','use']);edges.push(s);
  let denied=await step('go:6');edges.push(denied);
  check('R6.closed',[s.pos,s.key,clean(denied)===clean(s),denied.msg.includes('钥匙')],[4,false,true,true]);
  edges.push(await step('go:3'));edges.push(await step('use'));edges.push(await step('go:5'));
  check('R6.open',[edges[3].key,edges[4].pos,edges[4].rooms[5].locked],[true,5,false]);
  let unreachable=0,disconnected=0;
  for(let seed of [0,1,7,8,137,999999]){
   const g=await step('seed:'+seed);
   for(let allow of [false,true]){
    let reach=new Set([0]);
    for(let k=0;k<8;k++)for(let e of g.edges)for(let i of e)if(reach.has(i))for(let j of e)if(allow||!g.rooms[j].locked)reach.add(j);
    if(!allow&&!reach.has(g.rooms.findIndex(r=>r.kind==='黄铜钥匙')))unreachable++;
    if(allow&&reach.size!==8)disconnected++;
   }
  }
  check('R6.search',[unreachable,disconnected],[0,0]);
  await step('seed:7');
  let draw=0;
  for(let [j,a] of victory.entries()){
   s=await step(a);
   if(s.draws.length>draw&&draw<3)check('R2.draw'+(draw+1),s.draws[draw],(bad?[6,2,8]:[6,1,8])[draw++]);
   if(j===11)check('R3.stage1',[s.passed,s.level,s.score],[1,2,70]);
   if(j===23)check('R3.stage2',[s.passed,s.level,s.score],[2,3,210]);
  }
  check('R2.count',draw,3);
  check('R1.win',[s.phase,s.score,s.turn,s.best,s.passed],['won',420,36,420,3]);
  check('R5.end',clean(s)===clean(await step('confirm')),true);
  s=await seq(['train:1',...level1]);check('R3.train',[s.phase,s.best,s.score,s.passed],['trained',420,70,3]);
  // Reload to test profile isolation, replay and early extraction.
  await new Promise(r=>{f.onload=r;f.src='../'+target+'/?fresh'});
  for(let j=0;j<200&&!f.contentWindow.mine?.ready();j++)await new Promise(r=>setTimeout(r,50));
  game=f.contentWindow.mine;
  for(let a of ['reset',...level1,'reset',...level1,'train:3'])s=await step(a);
  check('R3.noSkip',[s.passed,s.level,s.mode,s.msg.includes('正式通过')],[1,2,'正式',true]);
  for(let a of ['reset',...level1.slice(0,-1),'leave'])s=await step(a);
  check('R3.retire',[s.phase,s.best,s.passed],['retired',70,1]);
  latest={target,bad,checks,trace,edges,dead,base,after};$('save').disabled=false;
  return latest;
 }catch(e){$('log').textContent+='\n'+e;throw e}finally{$('run').disabled=false}
}
