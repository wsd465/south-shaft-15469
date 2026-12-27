const {chromium}=require('playwright'),cp=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8173/',out=root+'/evidence/';
const srv=cp.spawn('python',['-m','http.server','8173','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const put=(name,v)=>fs.writeFileSync(out+name+'.json',JSON.stringify(v,null,2));
(async()=>{let browser;try{
 fs.mkdirSync(out,{recursive:true});
 browser=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 console.log(process.platform,require('node:os').release(),process.arch,'node',process.version,'playwright',require('playwright/package.json').version,'Chrome',browser.version(),cp.execFileSync('python',['-V'],{encoding:'utf8'}).trim());
 const ctx=await browser.newContext({viewport:{width:1280,height:880},deviceScaleFactor:1}),errors=[];
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():(errors.push(r.request().url()),r.abort()));
 const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.goto(base+'tests/');
 for(const [name,target,bad] of [['reference','reference',false],['negative','reference',true],['starter','starter',false]]){
  const report=await p.evaluate(([t,v])=>run(t,v),[target,bad]);
  const fails=report.checks.filter(x=>!x.ok).map(x=>x.id);
  console.log(name,report.checks.length,'checks, failed',fails.length,'first',fails[0]||'none');
  put(name,report);
  if(name==='reference'){assert.deepEqual(fails,[]);put('gate',report.edges)}
  if(bad)assert.deepEqual(fails,['R2.draw2']);
  if(name==='starter')assert(fails.includes('R1.win')&&fails.includes('R2.count'));
 }
 let maps=0;const {generate}=require('../reference/rules.js');
 for(let i=0;i<1024;i++)for(let j=1;j<=3;j++){
  const a=generate(i,j),reach=new Set([0]);
  for(let allow of [false,true]){
   for(let k=0;k<8;k++)for(let [u,v] of a.edges){
    if(reach.has(u)&&(allow||!a.rooms[v].locked))reach.add(v);
    if(reach.has(v)&&(allow||!a.rooms[u].locked))reach.add(u);
   }
   if(!allow)assert(reach.has(a.rooms.findIndex(r=>r.kind==='黄铜钥匙'))&&!reach.has(7));
   else assert.equal(reach.size,8);
  }maps++;
 }
 console.log('BFS',maps,'maps: key before gate, lift after gate, connected');
 async function open(t){await p.goto(base+t+'/');await p.waitForFunction(()=>window.mine?.ready())}
 const shot=async n=>{await p.waitForTimeout(95);await p.screenshot({path:out+n+'.png'})};
 await open('starter');await p.click('#nodes [data-a="go:1"]');await p.waitForFunction(()=>mine.read().pos===1);await shot('starter');
 await open('reference');console.log(await p.evaluate(()=>cc.ENGINE_VERSION));
 await shot('lesson');await p.keyboard.press('1');await p.keyboard.press('3');await p.waitForFunction(()=>mine.read().firstError);await shot('mistake');
 await p.click('header [data-a="reset"]');await p.waitForFunction(()=>mine.read().mode==='正式');await shot('start');
 await p.keyboard.press('2');await p.keyboard.press('a');await p.waitForFunction(()=>mine.read().phase==='dead');await shot('death');
 await p.click('header [data-a="reset"]');await p.waitForFunction(()=>mine.read().turn===0);
 const keys='1aaq3e5aaq7!2aaw4e6aaq7!1aaq3e5aaq7!',states=[];
 const video=process.env.CAPTURE_DIR;
 if(video){fs.mkdirSync(video,{recursive:true});await p.screenshot({path:video+'/000.png'})}
 for(let i=0;i<keys.length;i++){
  await p.keyboard.press(keys[i]==='!'?'Enter':keys[i]);
  await p.waitForFunction(n=>mine.read().turn===n,i+1,{timeout:2500});
  const s=await p.evaluate(()=>mine.read());states.push({key:keys[i],phase:s.phase,turn:s.turn,level:s.level,hp:s.hp,score:s.score});
  if([4,5,6,12,24,36].includes(i+1))await shot('turn-'+(i+1));
  if(video){await p.waitForTimeout(60);await p.screenshot({path:video+'/'+String(i+1).padStart(3,'0')+'.png'})}
 }
 put('keyboard',states);assert.equal(states.at(-1).phase,'won');assert.equal(states.at(-1).score,420);
 console.log('keyboard',states.length,'actions |',states.at(-1).phase,'| score',states.at(-1).score,'| hp',states.at(-1).hp);
 assert.deepEqual(errors,[]);console.log('0 external requests | 0 browser errors | PASS');
}finally{if(browser)await browser.close();srv.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
