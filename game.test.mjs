import test from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';import {hunts,forges,fits,makeHunt,selectedWord} from './game.mjs';
test('generated hunts contain every target, in both directions',()=>{for(const theme of Object.keys(hunts))for(let i=0;i<40;i++){const puzzle=makeHunt(theme);assert.equal(puzzle.words.length,12);for(const word of puzzle.words){const cells=puzzle.positions[word];assert.equal(selectedWord(puzzle.grid,cells[0],cells.at(-1)).word,word);assert.equal(selectedWord(puzzle.grid,cells.at(-1),cells[0]).word,[...word].reverse().join(''));}}});
test('forge validates letter multiplicities and word lists',()=>{assert.ok(fits('ARTISAN','AUSTRALIANA'));assert.ok(!fits('AUSTRALIANAS','AUSTRALIANA'));for(const [letters,words] of Object.entries(forges))for(const word of words){assert.ok(fits(word,letters));assert.notEqual(word,letters)}});
test('30 players receive real-time state; simultaneous claims award points once; individual mode hides other words',async()=>{const port=18472;const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});let clients=[];try{await once(proc.stdout,'data');const base='http://localhost:'+port;async function post(endpoint,b){const r=await fetch(base+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,...await r.json()};}const h=await post('create',{});assert.equal(h.status,200);const players=await Promise.all(Array.from({length:30},(_,i)=>post('join',{code:h.code,name:'P'+i})));assert.ok(players.every(p=>p.status===200));async function connect(p){const ctl=new AbortController();const r=await fetch(base+'/events?'+new URLSearchParams({code:p.code,token:p.token}),{signal:ctl.signal});assert.equal(r.status,200);const client={ctl,state:null};clients.push(client);(async()=>{let buffer='';try{for await(const chunk of r.body){buffer+=Buffer.from(chunk).toString();let i;while((i=buffer.indexOf('\n\n'))>=0){const line=buffer.slice(0,i);buffer=buffer.slice(i+2);if(line.startsWith('data: '))client.state=JSON.parse(line.slice(6));}}}catch{}})();return client;}await Promise.all([h,...players].map(connect));const wait=async fn=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('state timeout');};await wait(()=>clients.every(c=>c.state?.players.filter(p=>p.online).length===30));const act=(who,data)=>post('action',{code:who.code,token:who.token,...data});assert.equal((await act(players[0],{action:'start',game:'hunt',theme:'Wildlife'})).status,400);await act(h,{action:'start',game:'hunt',theme:'Wildlife',duration:180});await wait(()=>clients.every(c=>c.state?.phase==='playing'));const state=clients[0].state;const word=state.words[0];let coords;for(let y=0;y<12;y++)for(let x=0;x<12;x++)for(let ey=0;ey<12;ey++)for(let ex=0;ex<12;ex++)if(selectedWord(state.grid,[x,y],[ex,ey])?.word===word)coords={start:[x,y],end:[ex,ey]};assert.ok(coords);const results=await Promise.all(players.map(p=>act(p,{action:'claim',round:state.round,...coords})));assert.equal(results.filter(r=>r.ok).length,1);await wait(()=>clients.every(c=>c.state?.claims[word]));assert.equal(clients[0].state.players.reduce((n,p)=>n+p.score,0),10);await act(h,{action:'end'});await act(h,{action:'start',game:'forge',theme:'AUSTRALIANA',mode:'individual'});await wait(()=>clients.every(c=>c.state?.game==='forge'));await new Promise(r=>setTimeout(r,130));const round=clients[0].state.round;assert.equal((await act(players[2],{action:'claim',round,word:'AUSTRALIANA'})).status,400);const results2=await Promise.all(players.slice(0,2).map(p=>act(p,{action:'claim',round,word:'ARTISAN'})));assert.equal(results2.filter(r=>r.ok).length,2);await wait(()=>clients.every(c=>c.state?.players.filter(p=>p.score===7).length===2));for(const c of clients){for(const p of c.state.players)if(p.id!==c.state.me)assert.equal(p.found,undefined);}assert.ok(clients[0].state.events.every(e=>e.word===null));}finally{for(const c of clients)c.ctl.abort();proc.kill();await once(proc,'exit');}});

test('sketch secret, private guesses, validated ink, first winner, rotation and cumulative scores',async()=>{
 const port=18473,proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});const clients=[];
 try{await once(proc.stdout,'data');const base='http://localhost:'+port;
 const post=async(endpoint,b)=>{const r=await fetch(base+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,...await r.json()}};
 const h=await post('create',{}),a=await post('join',{code:h.code,name:'Artist'}),b=await post('join',{code:h.code,name:'Guesser'}),c=await post('join',{code:h.code,name:'Other'});
 async function connect(p){const ctl=new AbortController(),r=await fetch(base+'/events?'+new URLSearchParams({code:p.code,token:p.token}),{signal:ctl.signal});const client={ctl,state:null,ink:[]};clients.push(client);(async()=>{let buffer='';try{for await(const chunk of r.body){buffer+=Buffer.from(chunk).toString();let i;while((i=buffer.indexOf('\n\n'))>=0){const line=buffer.slice(0,i);buffer=buffer.slice(i+2);if(line.startsWith('data: '))client.state=JSON.parse(line.slice(6));if(line.startsWith('event: ink\n'))client.ink.push(JSON.parse(line.split('\ndata: ')[1]));}}}catch{}})();return client}
 const [hc,ac,bc,cc]=await Promise.all([h,a,b,c].map(connect));
 const wait=async fn=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('state timeout')};
 await wait(()=>clients.every(x=>x.state?.players.filter(p=>p.online).length===3));const act=(p,d)=>post('action',{code:p.code,token:p.token,...d});
 assert.equal((await act(h,{action:'start',game:'sketch',theme:'Everyday',duration:60})).status,200);
 await wait(()=>clients.every(x=>x.state?.game==='sketch'));const round=ac.state.round,answer=ac.state.sketch.answer;assert.ok(answer);
 assert.equal(hc.state.sketch.answer,undefined);assert.equal(bc.state.sketch.answer,undefined);assert.equal(cc.state.sketch.answer,undefined);
 const segment=[0,0,300,200,'#182234',7];
 assert.equal((await act(b,{action:'ink',round,segments:[segment]})).status,400);
 assert.equal((await act(a,{action:'guess',round,word:answer})).status,400);
 assert.equal((await act(a,{action:'ink',round,segments:[segment]})).status,200);
 await wait(()=>clients.every(x=>x.ink.some(i=>i.segments?.length===1)));
 const late=await post('join',{code:h.code,name:'Late'}),lc=await connect(late);await wait(()=>lc.state?.sketch?.ink.length===1);assert.equal(lc.state.sketch.answer,undefined);
 assert.equal((await act(b,{action:'guess',round,word:'definitelywrong'})).correct,false);await new Promise(r=>setTimeout(r,360));
 const guesses=await Promise.all([b,c].map(p=>act(p,{action:'guess',round,word:answer})));assert.equal(guesses.filter(g=>g.correct).length,1);
 await wait(()=>clients.every(x=>x.state?.phase==='finished'));assert.equal(hc.state.players.reduce((n,p)=>n+p.score,0),15);assert.equal(hc.state.sketch.answer,answer);
 await act(h,{action:'start',game:'sketch',theme:'Everyday',duration:60});await wait(()=>clients.every(x=>x.state?.round===round+1));
 assert.equal(bc.state.sketch.drawerId,bc.state.me);assert.notEqual(bc.state.sketch.answer,answer);assert.equal(ac.state.sketch.answer,undefined);assert.equal(hc.state.players.reduce((n,p)=>n+p.score,0),15);assert.equal(hc.state.sketch.ink.length,0);
 // A full cycle includes a late joiner, even if temporarily offline.
 assert.equal(hc.state.sketch.cycle,1);assert.equal(hc.state.sketch.served.length,2);
 assert.equal((await act(b,{action:'removePlayer',playerId:cc.state.me})).status,400);
 assert.equal((await act(h,{action:'start',game:'sketch',theme:'Everyday'})).status,400);
 await act(h,{action:'end'});await act(h,{action:'start',game:'sketch',theme:'Animals'});
 await wait(()=>hc.state?.round===round+2);assert.equal(hc.state.sketch.drawerId,cc.state.me);assert.equal(hc.state.sketch.cycle,1);
 lc.ctl.abort();await wait(()=>hc.state.players.find(p=>p.id===lc.state.me)?.online===false);
 await act(h,{action:'end'});assert.equal((await act(h,{action:'start',game:'sketch',theme:'Animals'})).status,400);
 const reconnected=await connect(late);await wait(()=>hc.state.players.find(p=>p.id===lc.state.me)?.online===true);
 await act(h,{action:'start',game:'sketch',theme:'Animals'});await wait(()=>hc.state?.round===round+3);
 assert.equal(hc.state.sketch.drawerId,reconnected.state?.me||lc.state.me);assert.equal(hc.state.sketch.served.length,4);
 await act(h,{action:'end'});await act(h,{action:'start',game:'sketch',theme:'Everyday'});
 await wait(()=>hc.state?.round===round+4);assert.equal(hc.state.sketch.cycle,2);assert.equal(hc.state.sketch.drawerId,ac.state.me);
 const removed=await act(h,{action:'removePlayer',playerId:ac.state.me});assert.equal(removed.status,200);
 await wait(()=>hc.state?.phase==='finished'&&hc.state.players.length===3);assert.equal(hc.state.sketch.cancelled,true);
 assert.equal((await act(a,{action:'ink',round:round+4,segments:[segment]})).status,400);
 await act(h,{action:'start',game:'sketch',theme:'Everyday'});await wait(()=>hc.state?.round===round+5);
 assert.equal(hc.state.sketch.drawerId,bc.state.me);assert.equal(hc.state.sketch.cycle,2);
 assert.equal((await act(b,{action:'finishSketch'})).status,400);assert.equal((await act(h,{action:'finishSketch'})).status,200);await wait(()=>hc.state.sketchComplete===true);assert.equal(hc.state.phase,'finished');
 await act(h,{action:'start',game:'sketch',theme:'School'});await wait(()=>hc.state?.round===round+6);assert.equal(hc.state.sketch.cycle,1);assert.equal(hc.state.sketchComplete,false);assert.equal(hc.state.players.reduce((n,p)=>n+p.score,0),0);
 }finally{for(const c of clients)c.ctl.abort();proc.kill();await once(proc,'exit')}
});
