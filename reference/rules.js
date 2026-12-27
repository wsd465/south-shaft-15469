'use strict';
// One accepted action costs one turn. Map draws never use the loot stream.
function generate(seed,level){
 let state=(seed+Math.imul(level,10007))>>>0;
 const roll=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state>>>16};
 const edges=[[0,1],[0,2],[1,3],[2,4],[3,4],[3,5],[4,6],[5,7],[6,7]];
 edges.push(roll()%2?[1,4]:[2,3]);
 if(roll()%2)edges.push(roll()%2?[3,6]:[4,5]);
 const key=3+roll()%2,danger=1+roll()%2,boss=5+roll()%2;
 const rooms=Array.from({length:8},(_,i)=>{
  const kind=i===0?'入口':i===7?'升降机':i===key?'黄铜钥匙':i===7-key?'温泉':i===danger?'爆裂巢':i===boss?'铁甲卫':i<3?'岩蛛':'巡逻卫';
  const foe=[1,2,5,6].includes(i);
  let hp=foe?(i<3?3:5)+level+roll()%2+(i===boss?3:0):0;
  return {kind,hp,max:hp,rage:i===danger||i===boss,used:i===0,seen:i===0,locked:i>4&&i<7};
 });
 return {edges,rooms,mapState:state};
}
function createMine(){
 let passed=0,best=0,s,msg,firstError;
 const next=(n)=>((n*5+3)%16);
 const view=()=>JSON.parse(JSON.stringify({...s,passed,best,msg,firstError}));
 function floor(level){
  Object.assign(s,generate(s.seed,level),{level,pos:0,key:false,phase:'map',offers:[],paused:false});
  msg='选一条矿道，找到黄铜钥匙。';
 }
 function start(seed=7,mode='正式',level=1){
  s={seed,mode,hp:12,atk:3,shield:0,turn:0,score:0,loot:seed%16,draws:[],bag:[]};
  firstError='';floor(level);
  if(mode==='教学')msg='第一步 · 点 1 号房，观察敌人意图。';
 }
 start(7,'教学');
 function reject(why){
  msg=why;
  if(s.mode==='教学'&&!firstError)firstError=why;
 }
 function act(a){
  if(a==='reset'||a==='lesson'||a==='new'||/^seed:\d+$/.test(a)){
   let n=a==='new'?(s.seed+1)%1000000:a.startsWith('seed:')?Number(a.slice(5)):s.seed;
   if(!Number.isInteger(n)||n>999999)return reject('种子范围 0–999999。');
   return start(n,a==='lesson'?'教学':'正式');
  }
  if(a.startsWith('train:')){
   let l=Number(a.slice(6));if(![1,2,3].includes(l)||l>passed)return reject('只有正式通过的段可以训练。');
   return start(s.seed,'训练',l);
  }
  if(['won','dead','retired','trained','taught'].includes(s.phase))return;
  if(a==='pause'){s.paused=!s.paused;return}
  if(s.paused)return;
  let r=s.rooms[s.pos];
  if(a.startsWith('go:')){
   let j=Number(a.slice(3));
   if(s.phase!=='map')return reject('门已锁：先清敌并领取遗物，或处理当前事件。');
   if(!s.edges.some(e=>e.includes(s.pos)&&e.includes(j))||s.pos===j)return reject('矿道不相连，请选相邻房间。');
   let dest=s.rooms[j];
   if(dest.locked&&!s.key)return reject('闸门未开：先取黄铜钥匙。');
   dest.locked=false;dest.seen=true;s.pos=j;
   if(dest.hp>0){s.phase='fight';msg=s.mode==='教学'?'观察下次伤害。重击时格挡会反击，之后自行探索。':'遭遇'+dest.kind+'，清敌前无法离开。'}
   else if(j===7){s.phase='exit';msg='已抵达升降机，请确认行程。'}
   else if(!dest.used){s.phase='event';msg='发现'+dest.kind+'，按 E 互动。'}
   else msg='矿道已清理。';
  }else if(s.phase==='fight'&&['hit','guard'].includes(a)){
   const dmg=r.rage?(r.kind==='爆裂巢'?12:4+s.level):1+s.level;
   const guard=a==='guard';
   r.hp=Math.max(0,r.hp-(guard?(r.rage?2:0):s.atk));
   const wound=r.hp===0||guard?0:Math.max(0,dmg-s.shield);
   s.hp=Math.max(0,s.hp-wound);r.rage=!r.rage;
   msg=guard?'格挡成功。':'挥镐命中，损失 '+wound+' 生命。';
   if(!s.hp){s.phase='dead';msg='阵亡 · 伤害超过剩余生命。重试同图或改走新路线。'}
   else if(!r.hp){
    r.used=true;s.score+=10*s.level;
    s.loot=next(s.loot);s.draws.push(s.loot);
    const pool=['磨石','护甲','绷带'];s.offers=[pool[s.loot%3],pool[(s.loot+1)%3]];
    s.phase='loot';msg='清敌成功。选一件遗物再出发。';
   }
  }else if(s.phase==='loot'&&['pick:0','pick:1'].includes(a)){
   const item=s.offers[Number(a.at(-1))];s.bag.push(item);s.offers=[];
   if(item==='磨石')s.atk++;else if(item==='护甲')s.shield++;else s.hp=Math.min(12,s.hp+5);
   s.phase='map';msg='获得'+item+'。矿道已开放。';
  }else if(s.phase==='event'&&a==='use'){
   r.used=true;s.phase='map';
   if(r.kind==='黄铜钥匙'){s.key=true;msg='取得黄铜钥匙。可开两道闸门。'}
   else{s.hp=Math.min(12,s.hp+4);msg='温泉恢复至 '+s.hp+' 生命。'}
  }else if(s.phase==='exit'&&a==='back'){s.phase='map';msg='可沿矿道折返。'}
  else if(s.phase==='exit'&&(a==='confirm'||a==='leave')){
   s.score+=50*s.level;
   if(s.mode==='教学'){s.phase='taught';msg='教学完成。正式挑战从第一段开始。'}
   else if(s.mode==='训练'){s.phase='trained';msg='本段训练结束，不计入正式纪录。'}
   else{
    passed=Math.max(passed,s.level);
    if(s.level===3||a==='leave'){
     s.phase=s.level===3?'won':'retired';best=Math.max(best,s.score);
     msg=s.phase==='won'?'三段贯通 · 成功回到南站。':'提前撤出 · 已保留本局积分。';
    }else{floor(s.level+1);msg='进入下一段，生命与遗物保留。'}
   }
  }else return reject('当前操作无效，请按房间提示行动。');
  s.turn++;
 }
 return {act,view};
}
if(typeof module!=='undefined')module.exports={createMine,generate};
