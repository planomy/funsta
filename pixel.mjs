import {randomBytes,createHash} from 'node:crypto';
export const PIXEL_SIZE=32,PIXEL_PALETTE=['#ffffff','#121827','#475569','#94a3b8','#d9dce4','#f5deb3','#8b552f','#e63946','#f68b43','#ffd166','#a6d64b','#38a169','#0e7490','#38bdf8','#3659cf','#854ed1','#e879c6','#f6a9a9','#713c2b','#164e38'];
const blank='0'.repeat(PIXEL_SIZE**2),valid=new RegExp('^[0-9a-j]{'+PIXEL_SIZE**2+'};
export function newPixel(ids,prompt,duration,now=Date.now()){
 const title=String(prompt||'').trim().slice(0,100);
 if(!title)throw Error('Enter a drawing challenge');
 if(ids.length<2)throw Error('At least two connected students are needed');
 return {phase:'draw',prompt:title,deadline:now+Math.min(600,Math.max(30,Number(duration)||180))*1000,entries:new Map(ids.map(id=>[id,{key:randomBytes(12).toString('hex'),art:blank,rev:0,submitted:false}])),votes:new Map(),gallery:[],winners:[]}
}
export function savePixel(g,id,art,rev,submit=false,now=Date.now()){
 const e=g.entries.get(id);
 if(g.phase!=='draw'||now>=g.deadline||!e||e.submitted)throw Error('Drawing is locked');
 if(typeof art!=='string'||!valid.test(art)||!Number.isSafeInteger(rev)||rev<1||rev<=e.rev)throw Error('Invalid drawing revision');
 e.art=art;e.rev=rev;if(submit)e.submitted=true;
}
export function openPixelVoting(g,now=Date.now()){
 if(g.phase!=='draw')return false;
 g.gallery=[...g.entries].filter(([,e])=>e.art!==blank).map(([id,e])=>({id,key:e.key,art:e.art}));
 g.phase='vote';g.deadline=now+60000;
 if(!g.gallery.length)finishPixel(g);return true;
}
export function castPixelVote(g,id,keys,now=Date.now()){
 if(g.phase!=='vote'||now>=g.deadline||!g.entries.has(id)||g.votes.has(id))throw Error('Voting is closed or already submitted');
 if(!Array.isArray(keys)||keys.length>3||new Set(keys).size!==keys.length||!keys.every(k=>typeof k==='string'&&g.gallery.some(a=>a.key===k&&a.id!==id)))throw Error('Choose up to three other artworks');
 g.votes.set(id,[...keys]);
 if(g.votes.size===g.entries.size)finishPixel(g);
}
export function finishPixel(g){
 if(g.phase==='finished')return false;
 if(g.phase==='draw'){openPixelVoting(g);return true}
 const counts=new Map(g.gallery.map(a=>[a.key,0]));for(const keys of g.votes.values())for(const k of keys)if(counts.has(k))counts.set(k,counts.get(k)+1);
 const scores=[...new Set([...counts.values()].filter(n=>n>0))].sort((a,b)=>b-a).slice(0,3);
 g.winners=g.gallery.filter(a=>scores.includes(counts.get(a.key))).map(a=>({...a,rank:scores.indexOf(counts.get(a.key))+1,votes:counts.get(a.key)})).sort((a,b)=>a.rank-b.rank);
 g.phase='finished';g.deadline=0;return true
}
export function advancePixel(g,now=Date.now()){
 if(g.phase==='finished'||now<g.deadline)return false;
 return g.phase==='draw'?openPixelVoting(g,now):finishPixel(g)
}
export function removePixel(g,id){
 const e=g.entries.get(id);if(!e)return;
 g.entries.delete(id);g.votes.delete(id);g.gallery=g.gallery.filter(a=>a.id!==id);
 for(const [v,keys] of g.votes)g.votes.set(v,keys.filter(k=>k!==e.key));
 if(g.phase==='vote'&&g.votes.size===g.entries.size)finishPixel(g);
}
const shuffleKey=(id,key)=>createHash('sha256').update(String(id)+':'+key).digest('hex');
export function pixelView(g,id,names){
 if(!g)return null;
 const e=g.entries.get(id),gallery=g.phase==='draw'?[]:g.gallery.filter(a=>a.id!==id).map(a=>({key:a.key,art:a.art})).sort((a,b)=>shuffleKey(id,a.key).localeCompare(shuffleKey(id,b.key)));
 return {phase:g.phase,prompt:g.prompt,deadline:g.deadline,participant:!!e,art:g.phase==='draw'?e?.art:undefined,rev:e?.rev||0,submitted:!!e?.submitted,submittedCount:[...g.entries.values()].filter(x=>x.submitted).length,total:g.entries.size,voted:g.votes.has(id),votedCount:g.votes.size,gallery,winners:g.phase==='finished'?g.winners.map(a=>({key:a.key,art:a.art,rank:a.rank,votes:a.votes,name:names.get(a.id)||'Artist'})):[]};
}
);
export function newPixel(ids,prompt,duration,now=Date.now()){
 const title=String(prompt||'').trim().slice(0,100);
 if(!title)throw Error('Enter a drawing challenge');
 if(ids.length<2)throw Error('At least two connected students are needed');
 return {phase:'draw',prompt:title,deadline:now+Math.min(600,Math.max(30,Number(duration)||180))*1000,entries:new Map(ids.map(id=>[id,{key:randomBytes(12).toString('hex'),art:blank,rev:0,submitted:false}])),votes:new Map(),gallery:[],winners:[]}
}
export function savePixel(g,id,art,rev,submit=false,now=Date.now()){
 const e=g.entries.get(id);
 if(g.phase!=='draw'||now>=g.deadline||!e||e.submitted)throw Error('Drawing is locked');
 if(typeof art!=='string'||!valid.test(art)||!Number.isSafeInteger(rev)||rev<1||rev<=e.rev)throw Error('Invalid drawing revision');
 e.art=art;e.rev=rev;if(submit)e.submitted=true;
}
export function openPixelVoting(g,now=Date.now()){
 if(g.phase!=='draw')return false;
 g.gallery=[...g.entries].filter(([,e])=>e.art!==blank).map(([id,e])=>({id,key:e.key,art:e.art}));
 g.phase='vote';g.deadline=now+60000;
 if(!g.gallery.length)finishPixel(g);return true;
}
export function castPixelVote(g,id,keys,now=Date.now()){
 if(g.phase!=='vote'||now>=g.deadline||!g.entries.has(id)||g.votes.has(id))throw Error('Voting is closed or already submitted');
 if(!Array.isArray(keys)||keys.length>3||new Set(keys).size!==keys.length||!keys.every(k=>typeof k==='string'&&g.gallery.some(a=>a.key===k&&a.id!==id)))throw Error('Choose up to three other artworks');
 g.votes.set(id,[...keys]);
 if(g.votes.size===g.entries.size)finishPixel(g);
}
export function finishPixel(g){
 if(g.phase==='finished')return false;
 if(g.phase==='draw'){openPixelVoting(g);return true}
 const counts=new Map(g.gallery.map(a=>[a.key,0]));for(const keys of g.votes.values())for(const k of keys)if(counts.has(k))counts.set(k,counts.get(k)+1);
 const scores=[...new Set([...counts.values()].filter(n=>n>0))].sort((a,b)=>b-a).slice(0,3);
 g.winners=g.gallery.filter(a=>scores.includes(counts.get(a.key))).map(a=>({...a,rank:scores.indexOf(counts.get(a.key))+1,votes:counts.get(a.key)})).sort((a,b)=>a.rank-b.rank);
 g.phase='finished';g.deadline=0;return true
}
export function advancePixel(g,now=Date.now()){
 if(g.phase==='finished'||now<g.deadline)return false;
 return g.phase==='draw'?openPixelVoting(g,now):finishPixel(g)
}
export function removePixel(g,id){
 const e=g.entries.get(id);if(!e)return;
 g.entries.delete(id);g.votes.delete(id);g.gallery=g.gallery.filter(a=>a.id!==id);
 for(const [v,keys] of g.votes)g.votes.set(v,keys.filter(k=>k!==e.key));
 if(g.phase==='vote'&&g.votes.size===g.entries.size)finishPixel(g);
}
const shuffleKey=(id,key)=>createHash('sha256').update(String(id)+':'+key).digest('hex');
export function pixelView(g,id,names){
 if(!g)return null;
 const e=g.entries.get(id),gallery=g.phase==='draw'?[]:g.gallery.filter(a=>a.id!==id).map(a=>({key:a.key,art:a.art})).sort((a,b)=>shuffleKey(id,a.key).localeCompare(shuffleKey(id,b.key)));
 return {phase:g.phase,prompt:g.prompt,deadline:g.deadline,participant:!!e,art:g.phase==='draw'?e?.art:undefined,rev:e?.rev||0,submitted:!!e?.submitted,submittedCount:[...g.entries.values()].filter(x=>x.submitted).length,total:g.entries.size,voted:g.votes.has(id),votedCount:g.votes.size,gallery,winners:g.phase==='finished'?g.winners.map(a=>({key:a.key,art:a.art,rank:a.rank,votes:a.votes,name:names.get(a.id)||'Artist'})):[]};
}
