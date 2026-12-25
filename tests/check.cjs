const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('mcf/index.html','utf8');
function load(s,prior){
 let blobs=[],issues=[];
 let win=new JSDOM(s,{runScripts:'dangerously',url:'https://example.test/mcf/',pretendToBeVisual:true,beforeParse(w){
  w.ResizeObserver=class{observe(){}};
  w.HTMLCanvasElement.prototype.getContext=()=>null;
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.HTMLAnchorElement.prototype.click=()=>{};
  w.prompt=()=> 'Sample view';
  w.Blob=Blob;w.URL.createObjectURL=b=>{blobs.push(b);return 'blob:mock'};w.URL.revokeObjectURL=()=>{};
  if(prior)w.localStorage.setItem(...prior);
  w.addEventListener('error',e=>issues.push(e.message))
 }}).window;
 let d=win.document,$=id=>d.getElementById(id),click=id=>$(id).click(),write=(text,id='sourceText')=>{$(id).value=text;$(id).dispatchEvent(new win.Event('input'))};
 assert.deepEqual(issues,[]);assert.equal(d.querySelectorAll('#pages article').length,8+(s===html?0:1));
 assert.deepEqual([...d.querySelectorAll('.texError')].map(n=>n.dataset.error),[]);
 return {win,d,$,click,write,blobs,issues}
}
(async()=>{
 const {win,d,$,click,write,blobs,issues}=load(html);
 click('editTalk');write('A shrinking sphere');click('undoEdit');assert.equal($('sourceText').value,'what is mean curvature flow?');click('redoEdit');assert.equal($('sourceText').value,'A shrinking sphere');
 click('newPage');write('Test page','tabTitle');write('Curvature');
 $('newType').value='Theorem';click('plusBlock');write('At $t=0$, test </script> & markup.');
 $('newType').value='Equation';click('plusBlock');write('\\badCommand');assert.ok($('editErr').textContent);write('R(t)=\\sqrt{1-4t}');assert.ok(!$('editErr').textContent);
 click('upBlock');click('copyBlock');click('delBlock');
 click('saveData');let data=JSON.parse(await blobs.at(-1).text());
 assert.equal(data.pages.at(-1).blocks[1].type,'Equation');
 const stored=[win.localStorage.key(0),win.localStorage.getItem(win.localStorage.key(0))];
 click('saveHTML');assert.equal($('editErr').textContent,'');let out=await blobs.at(-1).text();assert.ok(out.startsWith('<!DOCTYPE html>'));
 click('presentNow');assert.equal(d.title,'A shrinking sphere');assert.ok($('methods').open);assert.ok(d.querySelector('article:last-child .katex'));
 assert.deepEqual(issues,[]);win.close();
 let fresh=load(out);assert.equal(fresh.d.title,'A shrinking sphere');assert.equal(fresh.$('model').options.length,6);
 fresh.click('editTalk');fresh.click('saveHTML');assert.equal((await fresh.blobs.at(-1).text()).length,out.length);
 fresh.click('presentNow');
 const w=fresh.win;
 w.eval("meshFlow=()=>({frames:Array.from({length:201},(_,i)=>({H:[1],t:i/1000,area:16-i/20})),area0:16})");
 await new Promise(r=>setTimeout(r,90));
 fresh.write(45,'meshTime');fresh.click('editTalk');fresh.click('newShot');fresh.click('presentNow');
 assert.equal(fresh.$('marks').options.length,2);
 fresh.click('rewind');fresh.$('marks').value='0';fresh.$('marks').onchange();assert.equal(fresh.$('meshTime').value,'45');
 w.eval("switchDemo(false);init('oval');switchDemo(true);mode(true);setTime(-4)");
 fresh.click('editTalk');fresh.click('newShot');fresh.click('presentNow');assert.equal(fresh.$('marks').options.length,3);
 fresh.click('introNav');fresh.$('marks').value='1';fresh.$('marks').onchange();assert.equal(fresh.$('space').getAttribute('aria-pressed'),'true');assert.equal(fresh.$('time').getAttribute('aria-valuetext'),'-4');
 w.eval("mode(false);setTime(-1)");
 fresh.click('cycle');assert.equal(w.eval('a.i'),0);assert.equal(w.eval('s'),-1);
 fresh.click('play');assert.equal(w.eval('cycleId'),null);assert.equal(w.eval('playing'),true);fresh.click('play');
 fresh.click('earliest');assert.ok(fresh.$('cycle').disabled||w.eval('scaleIndices(list,s).length')>=2);
 w.eval('Object.keys(guide).forEach(key=>{explain(key);document.getElementById("quantity").close()})');
 fresh.click('familyNav');fresh.click('dimSwitch');fresh.$('pairBtns').lastElementChild.click();
 fresh.write(400,'fTime');assert.ok(fresh.$('fE0').textContent.includes('e-8'));
 fresh.click('editTalk');fresh.click('newShot');fresh.click('presentNow');
 fresh.click('introNav');fresh.$('marks').value='2';fresh.$('marks').onchange();
 assert.equal(fresh.$('families').hidden,false);assert.equal(fresh.$('dimSwitch').getAttribute('aria-pressed'),'true');
 fresh.click('fInspect');assert.ok(fresh.$('anchorRead').textContent.includes('−8')||fresh.$('anchorRead').textContent.includes('-8'));
 assert.equal(fresh.$('time').getAttribute('aria-valuetext'),'-1');
 assert.deepEqual(fresh.issues,[]);fresh.win.close();console.log('PASS saved view controls and analytic blow-up view');
 let recovery=load(html,stored);assert.ok(recovery.$('draft').open);recovery.click('takeDraft');assert.equal(recovery.$('sourceText').value,'A shrinking sphere');
 let f=recovery.$('readData');Object.defineProperty(f,'files',{value:[new Blob([JSON.stringify(data)])],configurable:true});await f.onchange({target:f});assert.equal(recovery.$('editErr').textContent,'');
 let old={...data,schemaVersion:1,fixed:data.fixed.filter(b=>!b.id.startsWith('model-')),pages:data.pages.filter(p=>!['page-solitons','page-tests'].includes(p.id))};
 Object.defineProperty(f,'files',{value:[new Blob([JSON.stringify(old)])],configurable:true});await f.onchange({target:f});assert.equal(recovery.$('editErr').textContent,'');
 recovery.click('saveData');let upgraded=JSON.parse(await recovery.blobs.at(-1).text());
 assert.deepEqual(upgraded,data);
 let v2={...data,schemaVersion:2,pages:data.pages.filter(p=>p.id!=='page-tests')};
 Object.defineProperty(f,'files',{value:[new Blob([JSON.stringify(v2)])],configurable:true});await f.onchange({target:f});
 recovery.click('saveData');assert.deepEqual(JSON.parse(await recovery.blobs.at(-1).text()),data);
 const prior=load(html,['math-talk:mcf:1649979805',JSON.stringify({doc:v2,when:Date.now()})]);
 assert.ok(prior.$('draft').open);prior.click('takeDraft');assert.equal(prior.$('sourceText').value,'A shrinking sphere');prior.win.close();
 Object.defineProperty(f,'files',{value:[new Blob(['{}'])]});await f.onchange({target:f});assert.ok(recovery.$('editErr').textContent.includes('failed'));recovery.win.close();
 console.log('PASS notes, formulas, history, reorder, recovery, JSON import, HTML export and reopen');
 const vm=require('node:vm');
 const context=vm.createContext({performance,Math,Number,Float64Array,Float32Array,Uint32Array,Int32Array,Array,Object});
 for(let path of ['kernel','meshKernel'])vm.runInContext(fs.readFileSync('mcf/src/'+path+'.js','utf8'),context);
 vm.runInContext(`let mesh=meshFlow();let circle=simulate(models.circle,256);let anchorsC=anchors(circle,models.circle);let B=field(circle,models.circle,anchorsC.at(-1),-1);globalThis.stats=[mesh.frames[0].area,mesh.frames.at(-1).area,mesh.frames.every((f,i,a)=>!i||f.area<a[i-1].area),B.e.f]`,context);
 console.log(context.stats);assert.ok(context.stats[2]);assert.ok(Math.abs(context.stats[3]-Math.sqrt(2*Math.PI/Math.E))<.002)
})().catch(e=>{console.error(e);process.exit(1)});
