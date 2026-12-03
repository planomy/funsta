export const W=1200,H=800,R=18,SPEED=170;
export const obstacles=[[240,180,95,65],[865,180,95,65],[240,555,95,65],[865,555,95,65],[520,330,160,140],[510,100,180,48],[510,652,180,48]];
export const barnMaps={farm:obstacles,orchard:[[170,180,95,65],[935,180,95,65],[170,555,95,65],[935,555,95,65],[520,330,160,140],[365,100,180,48],[655,652,180,48]],harvest:[[260,110,95,65],[845,110,95,65],[260,625,95,65],[845,625,95,65],[520,330,160,140],[210,376,180,48],[810,376,180,48]]};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const clear=(x,y,r=R,arena='farm')=>x>=r&&x<=W-r&&y>=r&&y<=H-r&&!(barnMaps[arena]||obstacles).some(([a,b,w,h])=>Math.hypot(x-clamp(x,a,a+w),y-clamp(y,b,b+h))<r);
export function cardinal(x,y){if(Math.max(Math.abs(x),Math.abs(y))<.12)return [0,0];return Math.abs(x)>=Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]}
function freeDistance(p,dx,dy,n){if(!n)return 0;if(clear(p.x+dx*n,p.y+dy*n,R,p.arena))return n;let lo=0,hi=n;for(let i=0;i<9;i++){const m=(lo+hi)/2;if(clear(p.x+dx*m,p.y+dy*m,R,p.arena))lo=m;else hi=m}return lo}
export function moveBarn(p,dx,dy,dt,mult=1){let budget=SPEED*mult*Math.max(0,Math.min(.15,dt));const ox=p.x,oy=p.y;const [x,y]=cardinal(dx,dy);if(!x&&!y){p.vx=p.vy=0;return false}let vx=p.vx||0,vy=p.vy||0;while(budget>.0001){const n=Math.min(2,budget);let d=freeDistance(p,x,y,n);if(d>=n-.025){p.x+=x*d;p.y+=y*d;vx=x;vy=y;}else if(vx*x+vy*y===0&&(vx||vy)&&freeDistance(p,vx,vy,n)>=n-.025){ // permit a buffered turn only near a reachable corner
 const probe={x:p.x,y:p.y,arena:p.arena};let found=false;for(let k=2;k<=18;k+=2){if(!clear(probe.x+vx*2,probe.y+vy*2,R,p.arena))break;probe.x+=vx*2;probe.y+=vy*2;if(freeDistance(probe,x,y,2)>=1.975){found=true;break}}if(found){const step=freeDistance(p,vx,vy,n);p.x+=vx*step;p.y+=vy*step;}else{p.x+=x*d;p.y+=y*d;vx=x;vy=y;}
 }else{p.x+=x*d;p.y+=y*d;vx=x;vy=y;}budget-=n;}p.vx=vx;p.vy=vy;if(vx||vy)p.angle=Math.atan2(vy,vx);return Math.hypot(p.x-ox,p.y-oy)>.001}
