// Server-authoritative real-time fleet battle.
import {randomInt} from 'node:crypto';
export const SIZE=25,LENGTHS=[2,2,3,3,4];
export const boardSize=count=>Math.min(SIZE,Math.max(10,Math.ceil(Math.sqrt(30*count))));
export function cells(ship,size=SIZE){return Array.from({length:LENGTHS[ship.id]},(_,i)=>(ship.y+(ship.v?i:0))*size+ship.x+(ship.v?0:i))}
export function validFleet(fleet,size=SIZE){
 if(!Array.isArray(fleet)||fleet.length!==LENGTHS.length)return false;
 const occupied=new Set(),ids=new Set();
 for(const s of fleet){
  if(!s||!Number.isInteger(s.id)||s.id<0||s.id>=LENGTHS.length||ids.has(s.id)||!Number.isInteger(s.x)||!Number.isInteger(s.y)||typeof s.v!=='boolean'||s.x<0||s.y<0||s.x+(s.v?1:LENGTHS[s.id])>size||s.y+(s.v?LENGTHS[s.id]:1)>size)return false;
  ids.add(s.id);for(const c of cells(s,size)){if(occupied.has(c))return false;occupied.add(c)}
 }return true
}
export function randomFleet(rand=randomInt,size=SIZE){const fleet=[],occupied=new Set();for(let id=0;id<LENGTHS.length;id++){let placed=false;for(let i=0;i<2000;i++){const v=!!rand(2),s={id,x:rand(size-(v?0:LENGTHS[id]-1)),y:rand(size-(v?LENGTHS[id]-1:0)),v};if(cells(s,size).every(c=>!occupied.has(c))){fleet.push(s);cells(s,size).forEach(c=>occupied.add(c));placed=true;break}}if(!placed)throw Error('Could not deploy fleet')}return fleet}
export const health=p=>p?LENGTHS.reduce((a,b)=>a+b,0)-p.hits.size:0;
export const alive=g=>[...g.fleets].filter(([,p])=>!p.removed&&health(p)>0).map(([id])=>id);
export function newBattle(ids,now=Date.now(),rand=randomInt){
 if(ids.length<2)throw Error('At least two connected students are needed');
 const size=boardSize(ids.length);
 return {size,phase:'deploy',deadline:now+10000,volley:0,bonus:false,fleets:new Map(ids.map(id=>[id,{ships:randomFleet(rand,size),hits:new Set(),incoming:new Set(),misses:new Set(),score:0,lastFireAt:-Infinity,eliminatedAt:null,removed:false,last:null}])),history:new Map(),eligible:new Set(ids),shots:new Map(),lastShots:[],lastResults:[],commentary:[],commentarySeq:0,sunkShips:[],winners:[],reason:null,items:new Map(),discoveries:new Map(),rand};
}
export function legalShot(g,id,c){if(!Number.isInteger(c)||c<0||c>=g.size*g.size)return false;const h=g.history.get(c);return !h||(h.spared!==null&&h.spared!==id&&!g.fleets.get(h.spared)?.removed&&health(g.fleets.get(h.spared))>0)}
export function moveFleet(g,id,fleet,now=Date.now()){
 const p=g.fleets.get(id);
 if(g.phase!=='deploy'||now>=g.deadline||!p||p.removed)throw Error('Deployment is locked');
 if(!validFleet(fleet,g.size))throw Error('Pickles must fit without overlapping');
 p.ships=fleet.map(({id,x,y,v})=>({id,x,y,v}));return true
}
function endBattle(g,winners,reason){g.phase='finished';g.winners=winners;g.reason=reason;g.deadline=0;g.eligible.clear();g.shots.clear()}
export function stopBattle(g){if(g.phase==='finished')return;const survivors=alive(g),max=Math.max(0,...survivors.map(id=>health(g.fleets.get(id))));endBattle(g,survivors.filter(id=>health(g.fleets.get(id))===max),'teacher')}
export function removeFleet(g,id){const p=g.fleets.get(id);if(!p)return;p.removed=true;g.eligible.delete(id);const remaining=alive(g);if(g.phase!=='finished'&&remaining.length<=1)endBattle(g,remaining,'survivor')}
export function advanceBattle(g,now=Date.now()){
 if(g.phase!=='deploy'||now<g.deadline)return false;
 const remaining=alive(g);if(remaining.length<=1)endBattle(g,remaining,'survivor');else{g.phase='frenzy';g.deadline=0;g.eligible=new Set(remaining);seedPickleItems(g)}return true
}
export function seedPickleItems(g){const occupied=new Set([...g.fleets.values()].flatMap(p=>p.ships.flatMap(s=>cells(s,g.size))));const free=Array.from({length:g.size*g.size},(_,i)=>i).filter(i=>!occupied.has(i));for(let i=free.length-1;i>0;i--){const j=g.rand(i+1);[free[i],free[j]]=[free[j],free[i]]}const kinds=['repair','heist','shield','double','radar','trap','gold'],weights=[6,6,3,3,3,2,2],count=Math.round(free.length*.25);let assigned=0;const quotas=weights.map(w=>Math.floor(count*w/25));const order=weights.map((w,i)=>[i,count*w/25-quotas[i]]).sort((a,b)=>b[1]-a[1]);let left=count-quotas.reduce((a,b)=>a+b,0);for(let i=0;i<left;i++)quotas[order[i][0]]++;for(let i=0;i<kinds.length;i++)for(let n=0;n<quotas[i];n++)g.items.set(free[assigned++],kinds[i])}
function rewardPickle(g,p,id,c,result){const kind=g.items.get(c);if(!kind)return;g.items.delete(c);g.discoveries.set(c,kind);let message='',points=0;if(kind==='repair'){const damaged=[...p.hits].filter(x=>{const ship=p.ships.find(s=>cells(s,g.size).includes(x));return ship&&!cells(ship,g.size).every(y=>p.hits.has(y))});if(damaged.length){const x=damaged[0];p.hits.delete(x);p.incoming.delete(x);message='+1 fleet health'}else{points=50;message='No repairable damage · +50 points'}}else if(kind==='heist'){points=[50,100,200][g.rand(3)];message='+'+points+' Funsta points'}else if(kind==='gold'){points=500;message='+500 Funsta points'}else if(kind==='shield'){p.shield=true;message='Blocks your next hit'}else if(kind==='double'){p.double=true;message='Next shot fires an extra strike'}else if(kind==='radar'){const targets=[];for(let y=Math.max(0,Math.floor(c/g.size)-1);y<=Math.min(g.size-1,Math.floor(c/g.size)+1);y++)for(let x=Math.max(0,c%g.size-1);x<=Math.min(g.size-1,c%g.size+1);x++)targets.push(y*g.size+x);const contact=alive(g).some(key=>key!==id&&g.fleets.get(key).ships.some(s=>cells(s,g.size).some(x=>targets.includes(x)&&!g.fleets.get(key).hits.has(x))));message=contact?'Enemy detected nearby':'Nearby waters clear'}else if(kind==='trap'){const x=p.ships.flatMap(s=>cells(s,g.size)).find(x=>!p.hits.has(x));if(x!==undefined){p.hits.add(x);p.incoming.add(x);const ship=p.ships.find(s=>cells(s,g.size).includes(x));if(cells(ship,g.size).every(y=>p.hits.has(y)))g.sunkShips.push({...ship,seq:g.volley});if(!health(p)){p.eliminatedAt=g.volley;g.eligible.delete(id)}}message='−1 fleet health'}result.reward={kind,message,points};result.bonusPoints=points}
function announce(g,kind,actor,target,details={}){
 const event={seq:++g.commentarySeq,kind,actor,target,...details};
 g.commentary.unshift(event);if(g.commentary.length>40)g.commentary.length=40;
}
function remainingPickles(g,p){return p.ships.filter(s=>cells(s,g.size).some(c=>!p.hits.has(c))).length}
export function fireShot(g,id,c,now=Date.now()){
 const p=g.fleets.get(id);
 if(g.phase!=='frenzy'||!p||p.removed||!health(p))throw Error('You cannot fire in this battle');
 if(now-p.lastFireAt<250)throw Error('One shot at a time');
 if(!legalShot(g,id,c))throw Error('That square has already been bombarded');
 const extra=p.double;p.double=false;p.lastFireAt=now;
 const before=alive(g),result={id,cell:c,hits:0,sunk:0,seq:++g.volley};
 for(const target of before){if(target===id)continue;const victim=g.fleets.get(target);if(victim.incoming.has(c))continue;victim.incoming.add(c);
  const ship=victim.ships.find(s=>cells(s,g.size).includes(c));if(!ship)continue;
  if(victim.shield){victim.shield=false;victim.incoming.delete(c);continue}victim.hits.add(c);result.hits++;
  const sunk=cells(ship,g.size).every(x=>victim.hits.has(x));
  if(sunk){result.sunk++;g.sunkShips.push({id:ship.id,x:ship.x,y:ship.y,v:ship.v,seq:g.volley})}
  if(!health(victim)){victim.eliminatedAt=g.volley;g.eligible.delete(target);announce(g,'eliminated',id,target)}
  else if(sunk)announce(g,'sunk',id,target,{remaining:remainingPickles(g,victim)});
  else announce(g,'hit',id,target);
 }
 const ownBefore=remainingPickles(g,p);rewardPickle(g,p,id,c,result);
 if(result.reward){
  announce(g,'reward',id,null,{reward:result.reward.kind,...(result.reward.points?{points:result.reward.points}:{})});
  if(!health(p))announce(g,'eliminated',id,id);
  else if(remainingPickles(g,p)<ownBefore)announce(g,'sunk',id,id,{remaining:remainingPickles(g,p)});
 }
 const previous=g.history.get(c);g.history.set(c,{spared:previous?null:id,hits:(previous?.hits||0)+result.hits});
 if(result.hits===0)p.misses.add(c);
 p.last=result;p.score+=10*result.hits+15*result.sunk;
 g.lastShots=[c];g.lastResults.unshift(result);g.lastResults=g.lastResults.slice(0,12);
 const after=alive(g);
 if(before.length>3&&after.length===3)announce(g,'final-three',null,null);
 if(after.length<=1)endBattle(g,after,'survivor');
 else if(!after.some(id=>Array.from({length:g.size*g.size},(_,i)=>i).some(c=>legalShot(g,id,c))))endBattle(g,after,'shared');
 if(extra&&g.phase==='frenzy'&&health(p)>0){const nearby=[c-1,c+1,c-g.size,c+g.size].filter(x=>x>=0&&x<g.size*g.size&&Math.abs(x%g.size-c%g.size)+Math.abs(Math.floor(x/g.size)-Math.floor(c/g.size))===1&&legalShot(g,id,x));if(nearby.length){const saved=p.double;p.double=false;p.lastFireAt=now-250;const bonus=fireShot(g,id,nearby[g.rand(nearby.length)],now);p.double=p.double||saved;result.hits+=bonus.hits;result.sunk+=bonus.sunk;result.bonusPoints=(result.bonusPoints||0)+(bonus.bonusPoints||0);result.extra=bonus.reward||null;result.extraCell=bonus.cell;p.last=result}}return result
}
export function battleView(g,id){
 if(!g)return null;const p=g.fleets.get(id);
 return {size:g.size,phase:g.phase,deadline:g.deadline,volley:g.volley,bonus:g.bonus,eligible:g.phase==='frenzy'&&g.eligible.has(id)&&!!p&&!p.removed&&health(p)>0,selected:g.shots.get(id)??null,alive:alive(g).length,commentary:g.commentary,winners:g.winners,reason:g.reason,lastShots:g.lastShots,lastResults:g.lastResults.map(({reward,extra,...r})=>({...r,...(id==null||r.id===id?{reward,extra}: {})})),items:id==null?[...g.items]:[],discoveries:[...g.discoveries],shield:!!p?.shield,double:!!p?.double,sunkShips:g.sunkShips,eligibleIds:g.phase==='frenzy'?[...g.eligible]:[],history:[...g.history].map(([c,h])=>[c,h.hits,legalShot(g,id,c)?1:0]),fleet:p&&!p.removed?p.ships:null,hits:p?[...p.hits]:[],misses:p?[...p.misses]:[],incoming:p?[...p.incoming]:[],last:p?.last||null};
}
export function fleetStats(g,id){const p=g?.fleets.get(id);return {health:health(p),fleetCount:p?p.ships.filter(s=>cells(s,g.size).some(c=>!p.hits.has(c))).length:0,eliminatedAt:p?.eliminatedAt??null,participant:!!p&&!p.removed,winner:!!g?.winners.includes(id),score:p?.score||0}}
