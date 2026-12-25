;((host)=>{
const el=id=>document.getElementById(id),E=(tag,txt)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n},
 clone=x=>JSON.parse(JSON.stringify(x)),uid=()=>crypto.getRandomValues(new Uint32Array(3)).join('-');
const types=['Text','Equation','Title','Heading','Definition','Theorem','Proof','Example','Remark','Open problem','Prompt','Caption','Reference'];
const studio=el('studio'),paper=el('paper'),src=el('sourceText'),err=el('editErr'),buttons=el('marks');
const base=JSON.parse(el('documentData').textContent);
let doc=clone(base),section=0,pos=0,undo=[],redo=[],lastKey='',lastAt=0,dragged=-1;
const count=host.groups.length,isFixed=()=>section<count,chapter=()=>[...doc.pages,...(doc.results||[])][section-count];
const resultStart=()=>count+doc.pages.length,isResult=()=>section>=resultStart();
function blocks(){return isFixed()?host.groups[section].ids.map(id=>doc.fixed.find(b=>b.id===id)):chapter().blocks}
function check(d){
 const reject=()=>{throw Error('Incompatible project or missing data. The current talk is unchanged.')};
 if(d?.schemaVersion!==base.schemaVersion||d.project!==base.project||!Array.isArray(d.fixed)||!Array.isArray(d.pages)||!Array.isArray(d.views)||d.pages.length<host.corePages||d.pages.length>150||d.fixed.length!==base.fixed.length)reject();
 let seen=new Set(),str=(v,max=12000)=>typeof v==='string'&&v.length<=max;
 function id(b){if(!str(b.id,100)||!b.id||seen.has(b.id))reject();seen.add(b.id)}
 function test(b){id(b);if(!str(b.text)||!types.includes(b.type)||(b.url!=null&&!str(b.url,4096)))reject()}
 d.fixed.forEach(test);for(let b of base.fixed)if(d.fixed.find(v=>v.id===b.id)?.type!==b.type)reject();
 if(host.results&&(!Array.isArray(d.results)||d.results.length>150))reject();
 [...d.pages,...(d.results||[])].forEach((p,i)=>{id(p);if(!str(p.title,60)||!Array.isArray(p.blocks)||p.blocks.length>500||i<host.corePages&&base.pages[i].id!==p.id)reject();p.blocks.forEach(test)});
 for(let v of d.views){id(v);if(!str(v.name,100)||!host.validate(v))reject()}
}
function tex(code,display){
 let n=E('span');
 katex.render(code,n,{displayMode:display,throwOnError:true,trust:false,strict:'ignore',maxSize:20,maxExpand:500,output:'htmlAndMathml'});
 return n
}
function inline(n,text){
 let parts=text.split(/(?<!\\)\$/);
 if(parts.length%2===0)throw Error('Close the inline formula with a second $ sign.');
 parts.forEach((v,i)=>n.append(i%2?tex(v,false):document.createTextNode(v.replaceAll('\\$','$'))))
}
function render(b,preview=false){
 let t=b.type,n=E(t==='Title'?'h3':t==='Heading'?'h4':t==='Equation'?'div':'p');
 try{
  if(t==='Equation'){n.className='mathDisp';n.append(tex(b.text,true))}
  else{
   n.className='prose';
   if(t==='Prompt')n.classList.add('prompt');
   if(t==='Reference'){
    n.classList.add('citation');
    let [label,...lines]=b.text.split('\n'),link=E('a',label);
    if(b.url){let url=new URL(b.url);if(url.protocol!=='https:')throw Error('Use an https link.');if(!preview){link.href=url.href;link.target='_blank';link.rel='noopener noreferrer'}}
    n.append(link,E('br'));inline(n,lines.join('\n'))
   }else{
    if(types.slice(4,10).includes(t)){n.classList.add('theorem');n.append(E('strong',t+'. '))}
    inline(n,b.text)
   }
  }
 }catch(e){n.className='texError prose';n.textContent=b.text;n.dataset.error=e.message}
 return n
}
function content(node,b){
 let x=render(b);node.replaceChildren(...x.childNodes);node.title=x.dataset.error||''
}
window.showPrompt=id=>content(el('question'),doc.fixed.find(b=>b.id==='q-'+id));
function paint(){
 document.title=doc.fixed.find(b=>b.id==='title').text;
 for(let n of document.querySelectorAll('[data-slot]'))content(n,doc.fixed.find(b=>b.id===n.dataset.slot));
 let tabs=document.querySelector('.notebar'),pages=el('pages');tabs.replaceChildren();pages.replaceChildren();
 doc.pages.forEach((p,i)=>{
  let button=E('button',p.title||'Untitled'),article=E('article');button.onclick=()=>selectPage(i);
  button.dataset.index=article.dataset.index=i;
  tabs.append(button);article.hidden=true;for(let b of p.blocks)article.append(render(b));pages.append(article)
 });
 // Keep the saved chapter indices stable for old talks and cross-links.
 const ref=doc.pages.findIndex(p=>p.id===host.bibliography);
 if(ref>=0){
  const bibliography=pages.children[ref];
  bibliography.className='bibliography';tabs.append(tabs.children[ref]);pages.append(bibliography);
  const urls=new Set(doc.pages[ref].blocks.map(b=>b.url).filter(Boolean));
  let heading=false;
  (doc.results||[]).forEach((result,i)=>result.blocks.forEach((block,j)=>{
   if(block.type!=='Reference'||!block.url||urls.has(block.url))return;
   if(!heading){bibliography.append(E('h4','Papers from Results'));heading=true}
   urls.add(block.url);
   const item=render(block);item.dataset.result=i;item.dataset.block=j;bibliography.append(item)
  }))
 }
 host.results?.paint(doc.results,render);
 buttons.replaceChildren(new Option('Saved views',''));buttons.hidden=!doc.views.length;
 doc.views.forEach((v,i)=>buttons.add(new Option(v.name,i)));
 host.refresh()
}
buttons.onchange=()=>{let v=doc.views[buttons.value];buttons.value='';if(v)host.restore(v)};
function draftKey(data){
 let fingerprint=0;for(let c of JSON.stringify(data))fingerprint=(Math.imul(fingerprint,31)+c.charCodeAt(0))>>>0;
 return 'math-talk:'+data.project+':'+fingerprint
}
const key=draftKey(base);
function save(){
 try{localStorage.setItem(key,JSON.stringify({doc,when:Date.now()}));el('saveState').textContent='Draft saved locally'}
 catch{el('saveState').textContent='Local save unavailable. Save JSON.'}
 el('undoEdit').disabled=!undo.length;el('redoEdit').disabled=!redo.length
}
function state(){return {doc:clone(doc),section,pos}}
function edit(fn,k=''){
 let t=Date.now();
 if(!k||k!==lastKey||t-lastAt>700){undo.push(state());if(undo.length>75)undo.shift()}
 lastKey=k;lastAt=t;redo=[];fn();save();
 if(!k)draw()
}
function history(from,to){
 if(!from.length)return;
 to.push(state());({doc,section,pos}=from.pop());lastKey='';draw();save()
}
el('undoEdit').onclick=()=>history(undo,redo);el('redoEdit').onclick=()=>history(redo,undo);
studio.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&!e.altKey){
  let k=e.key.toLowerCase();
  if(['z','y','s'].includes(k)){e.preventDefault();if(k==='s')el('saveData').click();else el(k==='y'||e.shiftKey?'redoEdit':'undoEdit').click()}
 }
});
function go(i,j=0){section=i;pos=j;draw();paper.parentElement.scrollTop=0}
function nav(){
 for(let id of ['fixedList','chapters','shots','resultList'])el(id).replaceChildren();
 [...host.groups,...doc.pages,...(doc.results||[])].forEach((v,i)=>{
  let b=E('button',v.title||'Untitled');b.setAttribute('aria-current',section===i);b.onclick=()=>go(i);
  el(i<count?'fixedList':i<resultStart()?'chapters':'resultList').append(b)
 });
 const ref=doc.pages.findIndex(p=>p.id===host.bibliography);
 if(ref>=0)el('chapters').append(el('chapters').children[ref]);
 doc.views.forEach((v,i)=>{
  let r=E('div'),b=E('button',v.name),x=E('button','×');r.className='shot';x.title='Remove view';
  b.onclick=()=>{if(valid()){paint();studio.close();host.restore(v)}};
  x.onclick=()=>edit(()=>doc.views.splice(i,1));r.append(b,x);el('shots').append(r)
 })
}
function updateCard(i){
 let b=blocks()[i],n=paper.children[i].lastElementChild,x=render(b,true);
 n.replaceChildren();
 if(isFixed())n.append(Object.assign(E('div',b.id.startsWith('q-')?'Prompt · '+b.id.slice(2):b.id.replaceAll('-',' ')),{className:'eyebrow'}));
 if(!b.text)x.textContent='Click to add '+b.type.toLowerCase();
 n.append(x);
 if(pos===i)err.textContent=x.dataset.error||''
}
function focusCard(i,focus=true){
 pos=i;lastKey='';let b=blocks()[i],fixed=isFixed();
 [...paper.children].forEach((n,j)=>n.setAttribute('aria-current',i===j));
 el('properties').hidden=!b;err.textContent='';if(!b)return;
 src.value=b.text;el('blockType').value=b.type;el('blockType').disabled=fixed;
 el('linkBox').hidden=b.type!=='Reference';el('sourceURL').value=b.url||'';
 el('moveTools').hidden=fixed;el('upBlock').disabled=i===0;el('downBlock').disabled=i===blocks().length-1;
 el('syntax').textContent=b.type==='Equation'?'LaTeX · Enter the formula without $ delimiters.':b.type==='Reference'?'First line for the link title. Add notes below.':'Inline math uses $…$ delimiters. Example: $H=\\kappa_1+\\kappa_2$.';
 updateCard(i);if(focus)src.focus({preventScroll:true})
}
function move(i,j){if(i===j||i<0||j<0||j>=blocks().length||isFixed())return;edit(()=>{let a=blocks();a.splice(j,0,a.splice(i,1)[0]);pos=j})}
function draw(){
 nav();let fixed=isFixed(),p=fixed?host.groups[section]:chapter(),list=blocks();
 el('nowPage').textContent=p.title||'Untitled';
 el('newType').hidden=el('plusBlock').hidden=el('pageTools').hidden=fixed;
 el('tabTitle').value=p.title;el('delPage').hidden=section<count+host.corePages;
 el('undoEdit').disabled=!undo.length;el('redoEdit').disabled=!redo.length;
 paper.replaceChildren();pos=Math.max(0,Math.min(pos,list.length-1));
 list.forEach((b,i)=>{
  let r=E('div');r.className='chunk';r.tabIndex=0;
  if(!fixed){
   let h=E('span','⠿');h.className='handle';h.draggable=true;h.title='Drag to reorder';
   h.ondragstart=e=>{dragged=i;e.dataTransfer.setData('text/plain',String(i))};h.ondragend=()=>dragged=-1;
   r.ondragover=e=>{if(dragged>=0){e.preventDefault();r.classList.add('over')}};
   r.ondragleave=()=>r.classList.remove('over');
   r.ondrop=e=>{e.preventDefault();r.classList.remove('over');move(dragged,i);dragged=-1};r.append(h)
  }
  r.append(E('div'));paper.append(r);updateCard(i);r.onclick=()=>focusCard(i);r.onkeydown=e=>{if(e.key==='Enter')focusCard(i)}
 });
 if(!list.length)paper.append(E('p','Choose a block type above and click Add block.'));
 focusCard(pos,false);paper.children[pos]?.scrollIntoView({block:'nearest'})
}
src.oninput=()=>{edit(()=>blocks()[pos].text=src.value,'text');updateCard(pos)};
el('sourceURL').oninput=e=>{edit(()=>blocks()[pos].url=e.target.value,'url');updateCard(pos)};
el('tabTitle').oninput=e=>{edit(()=>chapter().title=e.target.value,'title');nav();el('nowPage').textContent=chapter().title};
for(let t of types)for(let k of ['newType','blockType'])el(k).add(new Option(t,t));
el('blockType').onchange=e=>edit(()=>blocks()[pos].type=e.target.value);
function insert(b){edit(()=>{pos=Math.min(pos+1,blocks().length);blocks().splice(pos,0,{...b,id:uid()})});src.focus();src.select()}
el('plusBlock').onclick=()=>insert({type:el('newType').value,text:''});
el('copyBlock').onclick=()=>insert(blocks()[pos]);
el('upBlock').onclick=()=>move(pos,pos-1);el('downBlock').onclick=()=>move(pos,pos+1);
el('delBlock').onclick=()=>edit(()=>blocks().splice(pos,1));
el('newPage').onclick=()=>{edit(()=>{doc.pages.push({id:uid(),title:'New page',blocks:[{id:uid(),type:'Title',text:'Untitled'}]});section=count+doc.pages.length-1;pos=0});el('tabTitle').select()};
el('newResult').hidden=!host.results;
el('newResult').onclick=()=>{
 if(doc.results.length>=150){err.textContent='The results list is full.';return}
 edit(()=>{doc.results.unshift(host.results.create(uid));section=resultStart();pos=0});
 el('tabTitle').select()
};
el('delPage').onclick=()=>edit(()=>{
 if(isResult()){doc.results.splice(section-resultStart(),1);section=doc.results.length?resultStart():host.active()}
 else {doc.pages.splice(section-count,1);section--}
 pos=0
});
el('newShot').onclick=()=>{
 try{let data=host.capture(),name=prompt('Name this simulation view',host.viewName?.(data)??(data.kind==='mesh'?'Surface · t = '+(data.idx/1000).toFixed(3):data.model+' · s = '+data.s.toFixed(3)));
 if(name?.trim())edit(()=>doc.views.push({...data,name:name.trim().slice(0,100),id:uid()}))}catch(e){err.textContent=e.message}
};
function start(i,j=0){host.pause();if(el('methods').open)el('methods').close();studio.showModal();go(i,j)}
function openResult(j=0){start(resultStart()+host.results.index(),j)}
if(host.results){
 el('editStory').onclick=()=>{if(doc.results.length)openResult();else{start(host.active());el('newResult').click()}};
 el('story').ondblclick=e=>{if(!e.target.closest('a')&&doc.results.length)openResult([...el('story').children].findIndex(n=>n.contains(e.target)))}
}
el('editTalk').onclick=()=>{if(host.results?.visible()&&doc.results.length)openResult();else start(host.active())};
el('editPage').onclick=()=>start(count+page);
el('pages').ondblclick=e=>{
 if(e.target.closest('a'))return;
 const a=e.target.closest('article'),r=e.target.closest('[data-result]');
 if(r){start(resultStart()+Number(r.dataset.result),Number(r.dataset.block));return}
 if(a){
  const j=[...a.children].findIndex(n=>n.contains(e.target));
  if(j>=0&&j<doc.pages[page].blocks.length)start(count+page,j)
 }
};
for(let node of [...document.querySelectorAll('[data-slot]'),el('question')])node.ondblclick=()=>{
 let id=node.dataset.slot||'q-'+m.id,i=host.groups.findIndex(g=>g.ids.includes(id));if(i>=0)start(i,host.groups[i].ids.indexOf(id))
};
function valid(){
 try{check(doc)}catch(e){err.textContent=e.message;return false}
 for(let [i,list] of [...host.groups.map(g=>g.ids.map(id=>doc.fixed.find(b=>b.id===id))),...[...doc.pages,...(doc.results||[])].map(p=>p.blocks)].entries()){
  let j=list.findIndex(b=>render(b).dataset.error);if(j>=0){go(i,j);paper.children[j].scrollIntoView({block:'center'});return false}
 }return true
}
el('presentNow').onclick=()=>{if(valid()){paint();studio.close();if(isResult())host.results.show(section-resultStart());else host.show(section)}};
studio.oncancel=e=>{e.preventDefault();if(valid()){paint();studio.close()}};
function download(name,body,type){
 let url=URL.createObjectURL(new Blob([body],{type})),a=E('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
el('saveData').onclick=()=>download('mcf-project.json',JSON.stringify(doc,null,2),'application/json');
el('loadData').onclick=()=>el('readData').click();
el('readData').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{if(f.size>4000000)throw Error('Use a JSON project smaller than 4 MB.');let data=JSON.parse(await f.text());host.upgrade?.(data,base);check(data);edit(()=>{doc=data;section=pos=0});valid()}
 catch(ex){err.textContent='Import failed. '+ex.message}
};
el('saveHTML').onclick=()=>{
 if(!valid())return;
 let copy=shellCopy.cloneNode(true);copy.querySelector('#documentData').textContent=JSON.stringify(doc).replaceAll('<','\\u003c');
 copy.querySelector('title').textContent=doc.fixed.find(b=>b.id==='title').text;
 download('mcf-presentation.html','<!DOCTYPE html>\n'+copy.outerHTML,'text/html;charset=utf-8')
};
paint();
try{
 let old=JSON.parse(localStorage.getItem(key));
 if(!old&&host.priorDraft){
  for(const earlier of [host.priorDraft(base)].flat()){
   old=JSON.parse(localStorage.getItem(draftKey(earlier)));
   if(old)break
  }
  if(!old&&host.draftKeys?.[key]){
   for(const k of host.draftKeys[key]){
    old=JSON.parse(localStorage.getItem(k));
    if(old)break
   }
  }
  if(old?.doc)host.upgrade?.(old.doc,base)
 }
 if(old&&JSON.stringify(old.doc)!==JSON.stringify(base)){
  check(old.doc);el('draftInfo').textContent='A draft from '+new Date(old.when).toLocaleString()+' is available in this browser. The embedded copy stays in your file.';
  el('skipDraft').onclick=()=>el('draft').close();
  el('takeDraft').onclick=()=>{doc=old.doc;el('draft').close();paint();start(0);valid()};
  el('draft').showModal()
 }
}catch{}
})(lectureAdapter);
