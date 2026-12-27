'use strict';
const el=id=>document.getElementById(id);
const xy=[[76,223],[225,122],[225,318],[386,122],[386,318],[547,122],[547,318],[692,223]];
const model=createMine(),queue=[];
let sound=false,ac,tick=0,world,actor,current,dirty=true;
function tone(ok){
 if(!sound||!ac)return;
 const osc=ac.createOscillator(),vol=ac.createGain(),t=ac.currentTime;
 osc.type='triangle';osc.frequency.setValueAtTime(ok?480:145,t);osc.frequency.exponentialRampToValueAtTime(ok?710:65,t+.085);
 vol.gain.setValueAtTime(.09,t);vol.gain.exponentialRampToValueAtTime(.001,t+.1);
 osc.connect(vol).connect(ac.destination);osc.start();osc.stop(t+.105);
}
el('audio').onclick=()=>{sound=!sound;el('audio').textContent='声效 '+(sound?'开':'关');if(sound){ac??=new AudioContext();ac.resume();tone(true)}};
function draw(s){
 world.clear();actor.clear();
 let pen=world;
 const color=h=>cc.color(parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),255);
 const pt=(x,y)=>cc.p(x,450-y);
 const line=(x,y,u,v,r,c)=>pen.drawSegment(pt(x,y),pt(u,v),r,color(c));
 const dot=(x,y,r,c)=>pen.drawDot(pt(x,y),r,color(c));
 const poly=(a,c)=>pen.drawPoly(a.map(p=>pt(...p)),color(c),0,color(c));
 const box=(x,y,w,h,c)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);
 const gold='ffc263',sea='75dcc0',rose='fa8167',dark='0c1622',slate='35485d';
 box(0,0,768,450,'0b1621');
 let z=917+s.level;
 function rand(n){z=(z*16807)%2147483647;return z%n}
 for(let k of [0,1]){
  let y=k?450:0,dir=k?-1:1;
  for(let i=-24;i<806;i+=18){
   let h=15+rand(42),w=14+rand(39);
   poly([[i-w,y],[i+w,y],[i,y+h*dir]],k?'173141':'182c3c');
   poly([[i-w,y],[i,y+h*dir],[i-6,y+6*dir]],k?'203f4b':'203647');
  }
 }
 for(let i=0;i<150;i++)dot(rand(768),rand(450),.4+rand(12)/10,rand(5)?'28404c':'646454');
 for(let i of [44,157,316,467,610,742]){
  let y=430-rand(25);
  for(let k=-1;k<=1;k++){
   let x=i+k*8,h=12+rand(27);
   poly([[x-6,y],[x-4,y-h],[x+k*6,y-h-6],[x+5,y-h+2],[x+5,y]],'246065');
   poly([[x,y],[x+k*6,y-h-6],[x+5,y-h+2],[x+5,y]],'408783');
  }
 }
 for(const e of s.edges){
  let [x,y]=xy[e[0]],[u,v]=xy[e[1]],lit=e.includes(s.pos);
  line(x,y,u,v,6,'132b38');line(x,y,u,v,2,lit?'c59959':'365065');
  for(let j=1;j<12;j++)dot(x+(u-x)*j/12,y+(v-y)*j/12,1.8,lit?'ffda90':'608194');
 }
 for(let i=0;i<8;i++){
  let [x,y]=xy[i],r=s.rooms[i],here=i===s.pos;
  const edge=here?gold:r.used?sea:s.edges.some(e=>e.includes(i)&&e.includes(s.pos))?'92b6c3':slate;
  const hex=(r,c,y0=y)=>poly(Array.from({length:6},(_,j)=>[x+r*Math.cos(j*Math.PI/3),y0+r*Math.sin(j*Math.PI/3)]),c);
  hex(43,'07111d',y+6);hex(42,edge);hex(39,here?'493726':'172736');hex(34,here?'382f28':'12202e');
  if(here)continue;
  if(r.used&&i!==0){line(x-11,y,x-3,y+8,3,sea);line(x-3,y+8,x+12,y-8,3,sea)}
  else if(i===0||i===7){
   box(x-15,y-16,30,32,sea);box(x-11,y-12,22,28,dark);line(x,y-10,x,y+12,1.5,sea);
   for(let v of [-6,5])line(x-9,y+v,x+9,y+v,1.5,sea);
  }else if(r.kind==='黄铜钥匙'){
   dot(x-7,y-6,10,gold);dot(x-7,y-6,5,dark);line(x-1,y+1,x+12,y+14,3,gold);line(x+9,y+10,x+14,y+5,2,gold);
  }else if(r.kind==='温泉'){
   for(let j of [-6,3,12])for(let u=-15;u<15;u+=5)line(x+u,y+j+Math.sin(u/3)*2,x+u+5,y+j+Math.sin((u+5)/3)*2,1.8,sea);
  }else{
   const c=r.rage?rose:'daa48a';
   for(let k of [-1,1])for(let a of [-8,0,8]){line(x+7*k,y+a,x+17*k,y+a-5,2,c);line(x+17*k,y+a-5,x+21*k,y+a+2,1.5,c)}
   hex(14,c);box(x-8,y-3,16,6,dark);dot(x-4,y,1.8,gold);dot(x+4,y,1.8,gold);
   if(r.locked){dot(x+24,y-24,11,'332d2a');dot(x+24,y-26,5,gold);dot(x+24,y-26,3,dark);box(x+18,y-25,12,9,gold)}
  }
 }
 pen=actor;
 const [x,y]=xy[s.pos];
 poly([[x-6,y-53],[x+6,y-53],[x,y-45]],gold);
 box(x-12,y+5,24,14,'42868a');box(x-14,y+17,10,5,'94bfad');box(x+4,y+17,10,5,'94bfad');
 dot(x,y-4,15,'e8a373');box(x-12,y-7,24,10,dark);dot(x-5,y-2,2,'fff1b2');dot(x+5,y-2,2,'fff1b2');
 poly([[x-15,y-10],[x-11,y-20],[x+11,y-20],[x+15,y-10]],gold);box(x-18,y-12,36,5,'f49a44');dot(x,y-16,6,'fff5c6');
 line(x+12,y+15,x+22,y-7,2,'b89168');line(x+14,y-10,x+28,y-3,2.5,'bad4d4');
}
function ui(s){
 const set=(k,v)=>el(k).textContent=v;
 const r=s.rooms[s.pos],button=(a,t)=>'<button data-a="'+a+'">'+t+'</button>';
 const names=['风井口','青石层','熔心层'];
 set('mode',s.mode+'挑战   /   0'+s.level+'   OF   03');set('floor',names[s.level-1]);
 set('health',s.hp+' / 12');el('pips').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i<s.hp?'':'empty')+'"></i>').join('');
 set('stats',s.atk+' / '+s.shield);set('score',s.turn+' / '+s.score);
 set('room','ROOM   0'+s.pos+'    /    '+r.kind);el('seed').value=s.seed;
 const titles={fight:'遭遇 · '+r.kind,loot:'挑选遗物',event:r.kind,exit:'确认行程',dead:'矿灯熄灭',won:'贯通三段',trained:'训练结束',retired:'安全撤出',taught:'教学完成',map:'选择矿道'};
 set('title',titles[s.phase]);set('note',s.msg);
 el('nodes').innerHTML=xy.map(([x,y],i)=>'<button data-a="go:'+i+'" class="'+(i===s.pos?'here':'')+'" style="left:'+x+'px;top:'+y+'px">'+i+' · '+s.rooms[i].kind+'</button>').join('');
 let acts='',tip=s.firstError?'首次失误 · '+s.firstError:'';
 if(s.phase==='map'){
  for(let e of s.edges.filter(e=>e.includes(s.pos))){
   let j=e.find(j=>j!==s.pos);acts+=button('go:'+j,j+'　'+s.rooms[j].kind+(s.rooms[j].locked&&!s.key?'　▥':'')+'　→');
  }
 }else if(s.phase==='fight'){
  const dmg=r.rage?(r.kind==='爆裂巢'?12:4+s.level):1+s.level;
  acts=button('hit','A　挥镐　−'+s.atk)+button('guard','G　格挡'+(r.rage?'　反击 2':'　免伤'));
  tip='敌方生命 '+r.hp+' / '+r.max+'　'+(r.rage?'重击':'普攻')+' '+dmg+' 点\n'+tip;
 }else if(s.phase==='loot'){
  acts=s.offers.map((v,i)=>button('pick:'+i,(i?'W':'Q')+'　'+v+'　'+({磨石:'攻击 +1',护甲:'减伤 +1',绷带:'生命 +5'})[v])).join('');
 }else if(s.phase==='event')acts=button('use','E　'+(r.kind==='温泉'?'回复 4 点':'取钥匙'));
 else if(s.phase==='exit'){
  acts=button('confirm',s.mode==='正式'&&s.level<3?'进入下一段　↵':'确认撤离　↵');
  if(s.level<3&&s.mode==='正式')acts+=button('leave','提前撤出并保分');
  acts+=button('back','返回矿道');
 }else acts=button('reset','正式重开 · 同种子')+button('new','新路线');
 el('actions').innerHTML=acts;set('tip',tip);
 set('items','钥匙　'+(s.key?'已取得':'未取得')+'\n遗物　'+(s.bag.join(' · ')||'尚未拾取'));
 el('practice').innerHTML=[1,2,3].map(j=>'<button data-a="train:'+j+'" '+(j>s.passed?'disabled':'')+'>第 '+j+' 段</button>').join('');
 set('record','正式最高分　'+s.best);set('pause',s.paused?'继续 P':'暂停 P');el('veil').hidden=!s.paused;
}
const enqueue=a=>queue.push({a});
function click(e){
 let a=e.target.closest('[data-a]')?.dataset.a;
 if(!a)return;
 if(a==='reset'){
  const v=el('seed');if(!v.reportValidity()||v.value==='')return;
  a='seed:'+v.valueAsNumber;
 }
 enqueue(a);
}
function key(e){
 if(e.repeat||e.target.tagName==='INPUT')return;
 const k=e.key.toLowerCase(),a=/^[0-7]$/.test(k)?'go:'+k:({a:'hit',g:'guard',q:'pick:0',w:'pick:1',e:'use',p:'pause',enter:'confirm'})[k];
 if(a){e.preventDefault();enqueue(a)}
}
cc.game.onStart=function(){
 const MineScene=cc.Scene.extend({
  onEnter(){this._super();world=new cc.DrawNode();actor=new cc.DrawNode();this.addChild(world);this.addChild(actor,1);
   document.addEventListener('click',click);document.addEventListener('keydown',key);this.scheduleUpdate();dirty=true},
  onExit(){document.removeEventListener('click',click);document.removeEventListener('keydown',key);this.unscheduleUpdate();queue.length=0;this._super()},
  update(dt){
   tick+=Math.min(.15,dt);
   while(tick>=1/30){tick-=1/30;
    if(queue.length){
     const {a,done}=queue.shift(),before=model.view();model.act(a);current=model.view();
     tone(current.turn>before.turn);dirty=true;
     if(done)done(current);
    }
   }
   if(dirty){current=model.view();draw(current);ui(current);dirty=false}
  }
 });
 cc.director.runScene(new MineScene());
 window.mine={read:()=>model.view(),send:a=>new Promise(done=>queue.push({a,done})),ready:()=>!!current};
};
cc.game.run();
