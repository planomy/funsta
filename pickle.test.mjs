import test from 'node:test';import assert from 'node:assert/strict';
import {newBattle,randomFleet,validFleet,moveFleet,chooseShot,advanceBattle,battleView,fleetStats,cells,legalShot,removeFleet,stopBattle} from './pickle.mjs';
test('25 by 25 fleet placement, no overlaps, exact five lengths',()=>{for(let i=0;i<500;i++)assert.ok(validFleet(randomFleet()));const g=newBattle(['a','b'],0);const f=g.fleets.get('a').ships;assert.throws(()=>moveFleet(g,'a',f.map(s=>({...s,x:0,y:0,v:false})),1));assert.throws(()=>moveFleet(g,'a',f,10000));assert.equal(battleView(g,'host').fleet,null);assert.equal(battleView(g,'a').fleet.length,5);assert.equal(battleView(g,'b').fleet,g.fleets.get('b').ships)});
test('volley resolves simultaneously, no self hit, hits earn bonus, no repeat damage',()=>{const g=newBattle(['a','b','c'],0);const a=g.fleets.get('a'),b=g.fleets.get('b'),c=g.fleets.get('c');const hit=cells(b.ships[0])[0];const other=Array.from({length:625},(_,i)=>i).find(i=>i!==hit&&[a,b,c].every(p=>p.ships.every(s=>!cells(s).includes(i))));advanceBattle(g,10000);chooseShot(g,'a',hit,1,10001);chooseShot(g,'b',other,1,10001);chooseShot(g,'c',other,1,10001);assert.equal(battleView(g,'host').selected,null);assert.equal(battleView(g,'b').selected,other);advanceBattle(g,20000);assert.ok(b.hits.has(hit));assert.equal(a.hits.has(hit),false);assert.equal(fleetStats(g,'a').score>=10,true);assert.equal(legalShot(g,'a',hit),false);advanceBattle(g,20850);assert.equal(g.bonus,true);assert.equal(battleView(g,'a').eligible,true);assert.equal(battleView(g,'b').eligible,false);assert.throws(()=>chooseShot(g,'b',4,2,20851));assert.throws(()=>chooseShot(g,'a',hit,2,20851));});
test('simultaneous final deaths share victory, removal finishes, timeout does not fire',()=>{const g=newBattle(['a','b'],0);const a=g.fleets.get('a'),b=g.fleets.get('b'),ac=a.ships.flatMap(cells),bc=b.ships.flatMap(cells);a.hits=new Set(ac.slice(1));b.hits=new Set(bc.slice(1));advanceBattle(g,10000);chooseShot(g,'a',bc[0],1,10001);chooseShot(g,'b',ac[0],1,10001);advanceBattle(g,20000);assert.equal(g.phase,'finished');assert.deepEqual(g.winners,['a','b']);const h=newBattle(['a','b'],0);advanceBattle(h,10000);advanceBattle(h,20000);assert.equal(h.history.size,0);assert.equal(h.phase,'reveal');advanceBattle(h,20850);assert.equal(h.phase,'aim');removeFleet(h,'a');assert.deepEqual(h.winners,['b']);const j=newBattle(['a','b'],0);stopBattle(j);assert.deepEqual(j.winners,['a','b'])});

test('30 students: repeated full-class and bonus volleys terminate without leaking private fleets or repeating damage',()=>{
 const ids=Array.from({length:30},(_,i)=>'p'+i),g=newBattle(ids,0);
 let steps=0;
 while(g.phase!=='finished'&&steps++<3000){
  if(g.phase==='aim')for(const id of g.eligible){const c=Array.from({length:625},(_,i)=>i).find(i=>legalShot(g,id,i));if(c!==undefined)chooseShot(g,id,c,g.volley,g.deadline-1)}
  advanceBattle(g,g.deadline);
  for(const id of ids){const p=g.fleets.get(id);assert.ok(p.hits.size<=14);assert.ok([...p.hits].every(c=>p.incoming.has(c)))}
 }
 assert.equal(g.phase,'finished');assert.ok(g.winners.length>=1);assert.ok(g.history.size<=625);
 assert.equal(battleView(g,'teacher').fleet,null);
});

test('only connected human selections are resolved, and public results identify shooters',()=>{const g=newBattle(['a','b','c'],0);advanceBattle(g,10000);assert.equal(g.deadline,20000);chooseShot(g,'a',1,1,10001);chooseShot(g,'b',2,1,10002);assert.equal(battleView(g,'host').lastResults.length,0);advanceBattle(g,20000,new Set(['a','c']));assert.deepEqual(g.lastShots,[1]);assert.equal(g.lastResults[0].id,'a');assert.equal(g.fleets.get('a').incoming.size,0);assert.equal(g.fleets.get('c').incoming.size,1);assert.equal(g.history.has(2),false);});
