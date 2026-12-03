// Authoritative Barnyard Bandits simulation; no client-supplied positions.
import {W,H,R,SPEED,obstacles,clamp,clear,cardinal,moveBarn} from './public/barn-motion.mjs';
export {W,H,R,SPEED,obstacles,cardinal};
function spot(g,r=R){for(let i=0;i<200;i++){const x=40+g.rand()*(W-80),y=40+g.rand()*(H-80);if(clear(x,y,r))return [x,y]}return [60,60]}
function coin(g){const [x,y]=spot(g,12),n=g.rand();return [++g.seq,Math.round(x),Math.round(y),n<.60?5:n<.86?15:n<.96?30:n<.995?75:150]}
export function newBarn(ids,now=Date.now(),rand=Math.random){if(ids.length<2||ids.length>40)throw Error('Barnyard needs 2–40 connected players');const g={players:new Map(),coins:[],seq:0,events:[],last:now,deadline:now+120000,rand};ids.forEach((id,i)=>{const [x,y]=spot(g);g.players.set(id,{x,y,dx:0,dy:0,angle:Math.PI/2,score:0,kind:i%12,until:0,shield:now+2000,seen:0,tagAt:0,seq:-1,online:true})});for(let i=0;i<Math.max(35,ids.length*3);i++)g.coins.push(coin(g));return g}
export function inputBarn(g,id,x,y,seq,now=Date.now()){const p=g.players.get(id);if(!p||!p.online||now>=g.deadline||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isSafeInteger(seq)||seq<0)return false;if(seq<=p.seq)return false;p.seq=seq;[p.dx,p.dy]=cardinal(x,y);p.seen=now;return true}
export function tagBarn(g,id,now=Date.now()){const p=g.players.get(id);if(!p||!p.online||now>=g.deadline||now<p.until||now<p.tagAt)return null;let best=null,dist=52;for(const [key,q] of g.players){if(key===id||!q.online||now<q.shield||now<q.until)continue;const dx=p.x-q.x,dy=p.y-q.y,n=Math.hypot(dx,dy);if(n<1||n>dist)continue;if((dx*Math.cos(q.angle)+dy*Math.sin(q.angle))/n>-.5)continue;if(((-dx)*Math.cos(p.angle)+(-dy)*Math.sin(p.angle))/n<.15)continue; // attacker must face target
// Reject tags across a solid obstacle.
if([.25,.5,.75].some(t=>!clear(q.x+dx*t,q.y+dy*t,2)))continue;
best=[key,q];dist=n}
if(!best)return null;p.tagAt=now+1000;const [target,q]=best,pct=[10,20,25][Math.min(2,Math.floor(g.rand()*3))],points=Math.floor(q.score*pct/100);q.score-=points;p.score+=points;q.until=now+3000;q.shield=now+5000;q.dx=q.dy=q.vx=q.vy=0;const event=[++g.seq,id,target,points,pct];g.events.unshift(event);g.events=g.events.slice(0,8);return event}
export function tickBarn(g,now=Date.now()){const end=Math.min(now,g.deadline),dt=clamp((end-g.last)/1000,0,.15);g.last=end;const moved=[];for(const [id,p] of g.players){if(!p.online||end<p.until||end-p.seen>350){p.dx=p.dy=p.vx=p.vy=0;continue}if(moveBarn(p,p.dx,p.dy,dt))moved.push(id)}
if(end<g.deadline)for(const id of moved)tagBarn(g,id,end);
for(const p of g.players.values()){if(!p.online||end<p.until)continue;for(let i=0;i<g.coins.length;i++){const a=g.coins[i];if(Math.hypot(a[1]-p.x,a[2]-p.y)<R+10){p.score+=a[3];g.coins[i]=coin(g)}}}return now>=g.deadline}
export function viewBarn(g){return {players:[...g.players].map(([id,p])=>[id,Math.round(p.x),Math.round(p.y),Math.round(p.angle*100),p.score,p.kind,p.until,p.shield,p.online?1:0,Math.hypot(p.vx||0,p.vy||0)>.05?1:0,p.seq,p.vx||0,p.vy||0]),coins:g.coins,events:g.events,deadline:g.deadline}}
