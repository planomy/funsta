import test from 'node:test';import assert from 'node:assert/strict';
import {boardSize,newBattle,randomFleet,validFleet,moveFleet,fireShot,advanceBattle,battleView,fleetStats,cells,legalShot,removeFleet,stopBattle} from './pickle.mjs';
test('valid five-pickle private deployment',()=>{for(let i=0;i<500;i++)assert.ok(validFleet(randomFleet()));const g=newBattle(['a','b'],0),f=g.fleets.get('a').ships;assert.throws(()=>moveFleet(g,'a',f.map(s=>({...s,x:0,y:0,v:false})),1));assert.throws(()=>moveFleet(g,'a',f,10000));assert.equal(battleView(g,'host').fleet,null);assert.equal(battleView(g,'a').fleet.length,5);assert.throws(()=>fireShot(g,'a',1,9999));});
test('frenzy has no turn clock, no automatic shots, immediate results, no self hit or repeated damage',()=>{const g=newBattle(['a','b','c'],0);const a=g.fleets.get('a'),b=g.fleets.get('b');const hit=cells(b.ships[0],g.size)[0];advanceBattle(g,10000);assert.equal(g.phase,'frenzy');assert.equal(g.deadline,0);assert.equal(advanceBattle(g,999999),false);assert.equal(g.history.size,0);const r=fireShot(g,'a',hit,10001);assert.ok(r.hits>=1);assert.ok(b.hits.has(hit));assert.equal(a.hits.size,0);assert.equal(g.lastResults[0].id,'a');assert.equal(legalShot(g,'a',hit),false);assert.throws(()=>fireShot(g,'a',hit,10300));assert.throws(()=>fireShot(g,'spectator',0,10300));const other=Array.from({length:g.size*g.size},(_,i)=>i).find(c=>legalShot(g,'a',c));assert.throws(()=>fireShot(g,'a',other,10002));assert.doesNotThrow(()=>fireShot(g,'a',other,10300));});
test('last survivor wins and eliminated students cannot fire',()=>{const g=newBattle(['a','b'],0),b=g.fleets.get('b'),bc=b.ships.flatMap(s=>cells(s,g.size));b.hits=new Set(bc.slice(1));advanceBattle(g,10000);fireShot(g,'a',bc[0],10001);assert.equal(g.phase,'finished');assert.deepEqual(g.winners,['a']);assert.throws(()=>fireShot(g,'b',1,10400));const h=newBattle(['a','b'],0);removeFleet(h,'a');assert.deepEqual(h.winners,['b']);const j=newBattle(['a','b'],0);stopBattle(j);assert.deepEqual(j.winners,['a','b']);});
test('30-player independent attacks terminate, private fleets remain hidden',()=>{const ids=Array.from({length:30},(_,i)=>'p'+i),g=newBattle(ids,0);advanceBattle(g,10000);let now=10001,steps=0;while(g.phase!=='finished'&&steps++<2000){let fired=false;for(const id of ids){if(g.phase!=='frenzy')break;if(!battleView(g,id).eligible)continue;const c=Array.from({length:g.size*g.size},(_,i)=>i).find(i=>legalShot(g,id,i));if(c===undefined)continue;fireShot(g,id,c,now+=300);fired=true}if(!fired)break}assert.equal(g.phase,'finished');assert.ok(g.winners.length);assert.ok(g.history.size<=g.size*g.size);assert.equal(battleView(g,'host').fleet,null);for(const p of g.fleets.values()){assert.ok(p.hits.size<=14);assert.ok([...p.hits].every(c=>p.incoming.has(c)))}});

test('targeting panel stays visible; both clocks disappear after deployment; grid cannot fire',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('./public/app.js',import.meta.url),'utf8'),html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('./public/style.css',import.meta.url),'utf8');
 assert.ok(app.includes("$('pickleTarget').hidden=false"));
 assert.ok(app.includes("$('pickleRow').disabled=!aim"));
 assert.ok(app.includes("$('pickleCol').disabled=!aim"));
 assert.ok(app.includes("closest('.pickle-local-clock').hidden=!deploy"));
 assert.ok(css.includes('.pickle-active .topbar .clock{display:none!important}'));
 assert.ok(html.includes('id="pickleTarget"><'));
 const grid=app.slice(app.indexOf('pc.onpointerdown='),app.indexOf('pc.onpointermove='));
 assert.ok(!grid.includes('pickleShot')&&!grid.includes('selectTarget'));
});

test('enemy fleet positions revealed only after a whole pickle sinks',()=>{
 const g=newBattle(['a','b'],0),ship=g.fleets.get('b').ships[0],coords=cells(ship,g.size);
 advanceBattle(g,10000);assert.deepEqual(battleView(g,'a').sunkShips,[]);
 fireShot(g,'a',coords[0],10001);assert.deepEqual(battleView(g,'a').sunkShips,[]);
 fireShot(g,'a',coords[1],10301);assert.deepEqual(battleView(g,'a').sunkShips,[{...ship,seq:2}]);assert.deepEqual(battleView(g,'host').sunkShips,[{...ship,seq:2}]);assert.equal(battleView(g,'host').fleet,null);assert.equal(battleView(g,'a').fleet,g.fleets.get('a').ships);
});

test('misses are private to the firing player and survive later shots',()=>{
 const g=newBattle(['a','b','c'],0);
 const occupied=new Set([...g.fleets.values()].flatMap(p=>p.ships.flatMap(s=>cells(s,g.size))));
 const empty=Array.from({length:g.size*g.size},(_,i)=>i).filter(i=>!occupied.has(i));
 advanceBattle(g,10000);
 assert.equal(fireShot(g,'a',empty[0],10001).hits,0);
 assert.deepEqual(battleView(g,'a').misses,[empty[0]]);
 assert.deepEqual(battleView(g,'b').misses,[]);
 assert.deepEqual(battleView(g,'c').misses,[]);
 assert.deepEqual(battleView(g,'host').misses,[]);
 assert.ok(g.fleets.get('b').incoming.has(empty[0]));
 assert.equal(fireShot(g,'b',empty[1],10301).hits,0);
 assert.deepEqual(battleView(g,'a').misses,[empty[0]]);
 assert.deepEqual(battleView(g,'b').misses,[empty[1]]);
 const hit=cells(g.fleets.get('c').ships[0],g.size)[0];
 fireShot(g,'a',hit,10601);
 assert.ok(!battleView(g,'a').misses.includes(hit));
});
test('board uses private misses and dark blue fills, not incoming miss markers',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('./public/app.js',import.meta.url),'utf8');
 const draw=app.slice(app.indexOf('function drawPickles(){'),app.indexOf('function pPoint('));
 assert.ok(draw.includes("misses=new Set(p.misses||[])"));
 // Test the actual cell-colour expression, including the charcoal wreck exception.
 const colourExpr=draw.match(/ctx\.fillStyle=(hits\.has\(c\)[^;]+);ctx\.fillRect/)[1];
 const colour=Function('hits','misses','ownSunkCells','c','x','y','return '+colourExpr);
 const empty=new Set(),marked=new Set([0]);
 assert.equal(colour(empty,marked,empty,0,0,0),'#0d2336');
 assert.equal(colour(empty,marked,empty,0,1,0),'#0b1e30');
 assert.equal(colour(marked,empty,empty,0,0,0),'#44343e');
 assert.equal(colour(marked,empty,marked,0,0,0),'#1c435f');
 assert.equal(colour(empty,marked,marked,0,1,0),'#193e59');
 assert.ok(!draw.includes('incoming.has(c)'));
 assert.ok(!draw.includes('#34383f'));
});

test('own sunk sprites are charcoal while enemy wrecks remain red',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('./public/app.js',import.meta.url),'utf8');
 assert.ok(app.includes("const image=dead?(own?charcoalPickle:redPickle):pickleImage"));
 assert.ok(app.includes("drawPickleSprite(ctx,ship,dead,dead?scaleFor(ship):1,true)"));
 assert.ok(app.includes("drawPickleSprite(ctx,ship,true,scaleFor(ship))"));
 assert.ok(app.includes("tone=Math.round(14+lum*.20)"));
});

test('grid scales with roster and all fleets and shots respect the new boundaries',()=>{assert.equal(boardSize(2),10);assert.equal(boardSize(4),11);assert.equal(boardSize(10),18);assert.equal(boardSize(30),25);for(const count of [2,4,8,15,30,40]){const g=newBattle(Array.from({length:count},(_,i)=>'p'+i),0);assert.equal(battleView(g,'p0').size,boardSize(count));for(const p of g.fleets.values())assert.ok(validFleet(p.ships,g.size));assert.equal(legalShot(g,'p0',g.size*g.size),false);assert.equal(legalShot(g,'p0',g.size*g.size-1),true)}});

test('typed coordinate parsing supports case and spacing with dynamic bounds',async()=>{const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('./public/app.js',import.meta.url),'utf8');const source=app.slice(app.indexOf('function parsePickleCoord('),app.indexOf('function setPickleInputMode('));const parse=Function(source+';return parsePickleCoord')();assert.equal(parse('b1',10),10);assert.equal(parse('B 1',10),10);assert.equal(parse('d24',25),98);assert.equal(parse('d24',10),null);assert.equal(parse('K1',10),null);assert.equal(parse('A0',10),null)});
