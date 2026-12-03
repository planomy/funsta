// Authoritative Barnyard Bandits simulation; no client-supplied positions.
export const W=1200,H=800,R=18,SPEED=170;
export const obstacles=[[240,180,95,65],[865,180,95,65],[240,555,95,65],[865,555,95,65],[520,330,160,140],[510,100,180,48],[510,652,180,48]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clear=(x,y,r=R)=>x>=r&&x<=W-r&&y>=r&&y<=H-r&&!obstacles.some(([a,b,w,h])=>Math.hypot(x-clamp(x,a,a+w),y-clamp(y,b,b+h))<r);
function spot(g,r=R){for(let i=0;i<200;i++){const x=40+g.rand()*(W-80),y=40+g.rand()*(H-80);if(clear(x,y,r))return [x,y]}return [60,60]}
function coin(g){const [x,y]=spot(g,12),n=g.rand();return [++g.seq,Math.round(x),Math.round(y),n<.60?5:n<.86?15:n<.96?30:n<.995?75:150]}
export function newBarn(ids,now=Date.now(),rand=Math.random){if(ids.length<2||ids.length>40)throw Error('Barnyard needs 2–40 connected players');const g={players:new Map(),coins:[],seq:0,events:[],last:now,deadline:now+120000,rand};ids.forEach((id,i)=>{const [x,y]=spot(g);g.players.set(id,{x,y,dx:0,dy:0,angle:Math.PI/2,score:0,kind:i%12,until:0,shield:now+2000,seen:0,tagAt:0,seq:-1,online:true})});for(let i=0;i<Math.max(35,ids.length*3);i++)g.coins.push(coin(g));return g}
export function cardinal(x,y){if(Math.max(Math.abs(x),Math.abs(y))<.12)return [0,0];return Math.abs(x)>=Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]}
export function inputBarn(g,id,x,y,seq,now=Date.now()){const p=g.players.get(id);if(!p||!p.online||now>=g.deadline||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isSafeInteger(seq)||seq<0)return false;if(seq<=p.seq)return false;p.seq=seq;[p.dx,p.dy]=cardinal(x,y);p.seen=now;return true}
export function tagBarn(g,id,now=Date.now()){const p=g.players.get(id);if(!p||!p.online||now>=g.deadline||now<p.until||now<p.tagAt)return null;let best=null,dist=52;for(const [key,q] of g.players){if(key===id||!q.online||now<q.shield||now<q.until)continue;const dx=p.x-q.x,dy=p.y-q.y,n=Math.hypot(dx,dy);if(n<1||n>dist)continue;if((dx*Math.cos(q.angle)+dy*Math.sin(q.angle))/n>-.5)continue;if(((-dx)*Math.cos(p.angle)+(-dy)*Math.sin(p.angle))/n<.15)continue; // attacker must face target
// Reject tags across a solid obstacle.
if([.25,.5,.75].some(t=>!clear(q.x+dx*t,q.y+dy*t,2)))continue;
best=[key,q];dist=n}
if(!best)return null;p.tagAt=now+1000;const [target,q]=best,pct=[10,20,25][Math.min(2,Math.floor(g.rand()*3))],points=Math.floor(q.score*pct/100);q.score-=points;p.score+=points;q.until=now+3000;q.shield=now+5000;q.dx=q.dy=0;const event=[++g.seq,id,target,points,pct];g.events.unshift(event);g.events=g.events.slice(0,8);return event}
export function tickBarn(g,now=Date.now()){const end=Math.min(now,g.deadline),dt=clamp((end-g.last)/1000,0,.15);g.last=end;const moved=[];for(const [id,p] of g.players){if(!p.online||end<p.until||end-p.seen>350){p.dx=p.dy=0;continue}if(Math.hypot(p.dx,p.dy)>.05)p.angle=Math.atan2(p.dy,p.dx);const x=clamp(p.x+p.dx*SPEED*dt,R,W-R),y=clamp(p.y+p.dy*SPEED*dt,R,H-R);const ox=p.x,oy=p.y;if(clear(x,p.y))p.x=x;if(clear(p.x,y))p.y=y;if(p.x!==ox||p.y!==oy)moved.push(id)}
if(end<g.deadline)for(const id of moved)tagBarn(g,id,end);
for(const p of g.players.values()){if(!p.online||end<p.until)continue;for(let i=0;i<g.coins.length;i++){const a=g.coins[i];if(Math.hypot(a[1]-p.x,a[2]-p.y)<R+10){p.score+=a[3];g.coins[i]=coin(g)}}}return now>=g.deadline}
export function viewBarn(g){return {players:[...g.players].map(([id,p])=>[id,Math.round(p.x),Math.round(p.y),Math.round(p.angle*100),p.score,p.kind,p.until,p.shield,p.online?1:0,Math.hypot(p.dx,p.dy)>.05?1:0,p.seq]),coins:g.coins,events:g.events,deadline:g.deadline}}
