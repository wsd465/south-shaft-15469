// 起始场景只示范移动与重置。按 brief 接入战斗、解锁、事件和结算。
function createMine(){
 const s={seed:7,level:1,mode:'起始',hp:12,atk:3,shield:0,score:0,best:0,passed:0,key:false,turn:0,bag:[],draws:[],loot:7,pos:0,phase:'map',msg:'点击相邻房间，开始制作你的地牢。',edges:[[0,1],[0,2],[1,3],[2,4],[3,4],[3,5],[4,6],[5,7],[6,7]],rooms:['入口','岩蛛','爆裂巢','黄铜钥匙','温泉','铁甲卫','巡逻卫','升降机'].map((kind,i)=>({kind,hp:0,seen:i===0,used:false,locked:i===5||i===6}))};
 return {view:()=>JSON.parse(JSON.stringify(s)),act(a){
  const j=Number(a.slice(3));
  if(a==='reset'){s.turn=0;s.pos=0;s.rooms.forEach((r,i)=>r.seen=i===0)}
  else if(a.startsWith('go:')&&j!==s.pos&&s.edges.some(e=>e.includes(j)&&e.includes(s.pos))){s.pos=j;s.rooms[j].seen=true;s.turn++}
  else s.msg='起始工程：此动作留给解题者实现。';
 }};
}
