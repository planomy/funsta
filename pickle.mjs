// Server-authoritative simultaneous fleet game.
import {randomInt} from 'node:crypto';
export const SIZE=25,LENGTHS=[2,2,3,3,4];
export function cells(ship){return Array.from({length:LENGTHS[ship.id]},(_,i)=>(ship.y+(ship.v?i:0))*SIZE+ship.x+(ship.v?0:i))}
export function validFleet(fleet){
 if(!Array.isArray(fleet)||fleet.length!==LENGTHS.length)return false;
 const occupied=new Set(),ids=new Set();
 for(const s of fleet){
  if(!s||!Number.isInteger(s.id)||s.id<0||s.id>=LENGTHS.length||ids.has(s.id)||!Number.isInteger(s.x)||!Number.isInteger(s.y)||typeof s.v!=='boolean'||s.x<0||s.y<0||s.x+(s.v?1:LENGTHS[s.id])>SIZE||s.y+(s.v?LENGTHS[s.id]:1)>SIZE)return false;
  ids.add(s.id);for(const c of cells(s)){if(occupied.has(c))return false;occupied.add(c)}
 }return true
}
export function randomFleet(rand=randomInt){const fleet=[],occupied=new Set();for(let id=0;id<LENGTHS.length;id++){let placed=false;for(let i=0;i<2000;i++){const v=!!rand(2),s={id,x:rand(SIZE-(v?0:LENGTHS[id]-1)),y:rand(SIZE-(v?LENGTHS[id]-1:0)),v};if(cells(s).every(c=>!occupied.has(c))){fleet.push(s);cells(s).forEach(c=>occupied.add(c));placed=true;break}}if(!placed)throw Error('Could not deploy fleet')}return fleet}
export const health=p=>p?LENGTHS.reduce((a,b)=>a+b,0)-p.hits.size:0;
export const alive=g=>[...g.fleets].filter(([,p])=>!p.removed&&health(p)>0).map(([id])=>id);
export function newBattle(ids,now=Date.now(),rand=randomInt){
 if(ids.length<2)throw Error('At least two connected students are needed');
 return {phase:'deploy',deadline:now+10000,volley:0,bonus:false,fleets:new Map(ids.map(id=>[id,{ships:randomFleet(rand),hits:new Set(),incoming:new Set(),score:0,eliminatedAt:null,removed:false,last:null}])),history:new Map(),eligible:new Set(ids),shots:new Map(),lastShots:[],lastResults:[],winners:[],reason:null};
}
export function legalShot(g,id,c){if(!Number.isInteger(c)||c<0||c>=SIZE*SIZE)return false;const h=g.history.get(c);return !h||(h.spared!==null&&h.spared!==id&&!g.fleets.get(h.spared)?.removed&&health(g.fleets.get(h.spared))>0)}
export function moveFleet(g,id,fleet,now=Date.now()){
 const p=g.fleets.get(id);
 if(g.phase!=='deploy'||now>=g.deadline||!p||p.removed)throw Error('Deployment is locked');
 if(!validFleet(fleet))throw Error('Pickles must fit without overlapping');
 p.ships=fleet.map(({id,x,y,v})=>({id,x,y,v}));return true
}
export function chooseShot(g,id,c,volley,now=Date.now()){
 if(g.phase!=='aim'||now>=g.deadline||volley!==g.volley||!g.eligible.has(id)||!alive(g).includes(id))throw Error('This volley is not active');
 if(!legalShot(g,id,c))throw Error('That square has already been bombarded');
 g.shots.set(id,c);return true
}
function endBattle(g,winners,reason){g.phase='finished';g.winners=winners;g.reason=reason;g.deadline=0;g.eligible.clear();g.shots.clear()}
export function stopBattle(g){if(g.phase==='finished')return;const survivors=alive(g);const max=Math.max(0,...survivors.map(id=>health(g.fleets.get(id))));endBattle(g,survivors.filter(id=>health(g.fleets.get(id))===max),'teacher')}
export function removeFleet(g,id){const p=g.fleets.get(id);if(!p)return;p.removed=true;g.eligible.delete(id);g.shots.delete(id);const remaining=alive(g);if(g.phase!=='finished'&&remaining.length<=1)endBattle(g,remaining,'survivor')}
function beginAim(g,ids,now,bonus){g.phase='aim';g.deadline=now+10000;g.volley++;g.bonus=bonus;g.eligible=new Set(ids);g.shots.clear()}
export function advanceBattle(g,now=Date.now(),connected=null){
 if(g.phase==='finished'||now<g.deadline)return false;
 const before=alive(g);if(before.length<=1){endBattle(g,before,'survivor');return true}
 if(g.phase==='deploy'){beginAim(g,before,now,false);return true}
 if(g.phase==='reveal'){
  const bonus=before.filter(id=>g.eligible.has(id));
  beginAim(g,bonus.length?bonus:before,now,bonus.length>0);return true
 }
 if(g.phase!=='aim')return false;
 const shots=new Map();
 for(const id of before.filter(id=>g.eligible.has(id))){
  if(connected&&!connected.has(id))continue;
  const c=g.shots.get(id);
  if(legalShot(g,id,c))shots.set(id,c);
 }
 if(!shots.size){g.lastShots=[];g.lastResults=[];for(const p of g.fleets.values())p.last=null;g.phase='reveal';g.deadline=now+850;g.shots.clear();g.eligible.clear();return true}
 const byCell=new Map();for(const [id,c] of shots){if(!byCell.has(c))byCell.set(c,[]);byCell.get(c).push(id)}
 const results=new Map([...shots].map(([id,c])=>[id,{cell:c,hits:0,sunk:0}]));
 for(const [c,shooters] of byCell){
  let totalHits=0;
  for(const target of before){
   if(!shooters.some(id=>id!==target))continue;
   const p=g.fleets.get(target);if(p.incoming.has(c))continue;
   p.incoming.add(c);const ship=p.ships.find(s=>cells(s).includes(c));if(!ship)continue;
   p.hits.add(c);totalHits++;
   const sunk=cells(ship).every(x=>p.hits.has(x));
   for(const id of shooters)if(id!==target){const result=results.get(id);result.hits++;if(sunk)result.sunk++}
  }
  const previous=g.history.get(c);
  // A sole shooter is immune to their own shot; a later opponent may bombard that one remaining board.
  g.history.set(c,{spared:previous||shooters.length>1?null:shooters[0],hits:(previous?.hits||0)+totalHits});
 }
 for(const p of g.fleets.values())p.last=null;
 for(const [id,result] of results){const p=g.fleets.get(id);p.last=result;p.score+=10*result.hits+15*result.sunk}
 for(const id of before){const p=g.fleets.get(id);if(!health(p))p.eliminatedAt=g.volley}
 g.lastShots=[...byCell.keys()];g.lastResults=[...results].map(([id,result])=>({id,...result}));const after=alive(g);
 if(after.length<=1){endBattle(g,after.length?after:before,after.length?'survivor':'shared');return true}
 g.phase='reveal';g.deadline=now+850;g.shots.clear();g.eligible=new Set(after.filter(id=>results.get(id)?.hits>0));return true
}
export function battleView(g,id){
 if(!g)return null;const p=g.fleets.get(id);
 return {phase:g.phase,deadline:g.deadline,volley:g.volley,bonus:g.bonus,eligible:g.phase==='aim'&&g.eligible.has(id)&&!!p&&!p.removed&&health(p)>0,selected:g.shots.get(id)??null,alive:alive(g).length,winners:g.winners,reason:g.reason,lastShots:g.lastShots,lastResults:g.lastResults,eligibleIds:g.phase==='aim'?[...g.eligible]:[],history:[...g.history].map(([c,h])=>[c,h.hits,legalShot(g,id,c)?1:0]),fleet:p&&!p.removed?p.ships:null,hits:p?[...p.hits]:[],incoming:p?[...p.incoming]:[],last:p?.last||null};
}
export function fleetStats(g,id){const p=g?.fleets.get(id);return {health:health(p),fleetCount:p?p.ships.filter(s=>cells(s).some(c=>!p.hits.has(c))).length:0,eliminatedAt:p?.eliminatedAt??null,participant:!!p&&!p.removed,winner:!!g?.winners.includes(id),score:p?.score||0}}
