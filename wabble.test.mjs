import test from 'node:test';
import assert from 'node:assert/strict';
import {newWabble,playWabble,previewWabble,wabbleView} from './wabble.mjs';
test('Shared Wabble puzzles have two playable words, private drafts and isolated scoring',()=>{
 for(let i=0;i<60;i++){
  const g=newWabble(['a','b'],180,0),p=g.players.get('a'),names=new Map([['a','Alice'],['b','Bob']]);
  assert.equal(g.puzzle.rack.length,8);assert.doesNotMatch(g.puzzle.rack.join(''),/[QX]/);
  assert.ok(g.puzzle.rack.filter(l=>'AEIOU'.includes(l)).length>=2);
  for(const w of g.puzzle.witness){
   const used=new Set(p.used),tiles=[...w.word.slice(1)].map((l,j)=>{const tile=g.puzzle.rack.findIndex((x,t)=>x===l&&!used.has(t));assert.ok(tile>=0);used.add(tile);return {cell:(5+j)*10+w.col,tile}});
   const score=p.score;assert.equal(previewWabble(g,'a',p.rev,1,tiles,500),true);
   assert.equal(p.score,score);assert.equal(wabbleView(g,null,false,names,true).liveBoards[0].draft.length,tiles.length);
   assert.equal(wabbleView(g,'b',false,names).liveBoards,undefined);assert.equal(wabbleView(g,'b',false,names).gallery,undefined);
   assert.equal(previewWabble(g,'a',p.rev,0,[],500),false);
   const rev=p.rev;playWabble(g,'a',rev,tiles,1000);assert.throws(()=>playWabble(g,'a',rev,tiles,1000));assert.equal(p.draft.length,0);
  }
  assert.ok(p.score>0);assert.equal(g.players.get('b').score,0);assert.equal(wabbleView(g,null,true,names,true).gallery[0].name,'Alice');
 }
});
