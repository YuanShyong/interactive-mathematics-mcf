const lectureAdapter={
 corePages:8,bibliography:'page-sources',
 draftKeys:{'math-talk:mcf:4082051461':['math-talk:mcf:4116250525','math-talk:mcf:2966273103','math-talk:mcf:1649979805']},
 results:{
  paint:tour.updateNews,index:tour.story,visible:()=>tour.guided()&&tour.index()===3,
  show:j=>tour.go(3,j),
  create(uid){
   const rows=[['Caption','Date · Preprint or publication'],['Title','What question does the paper answer?'],
    ['Text','State the result and the assumptions in plain language.'],['Heading','Why it matters'],
    ['Text','What can we now explain about the flow?'],['Reference','Authors ↗\nPaper title']];
   return {id:uid(),title:'New result',blocks:rows.map(([type,text])=>({id:uid(),type,text}))}
  }
 },
 priorDraft(base){
  const v3=JSON.parse(JSON.stringify(base));
  v3.schemaVersion=3;delete v3.results;v3.fixed=v3.fixed.filter(b=>!b.id.startsWith('tour-'));
  const v2=JSON.parse(JSON.stringify(v3));
  v2.schemaVersion=2;v2.pages.splice(7,1);return [v3,v2]
 },
 viewName(v){if(v.kind==='tour')return ['Motion','Singularities','Special solutions','Results'][v.step];if(v.kind==='family')return familyView.name()},
 upgrade(data,base){
  if(data?.project!=='mcf'||!Array.isArray(data.fixed)||!Array.isArray(data.pages))return;
  if(data.schemaVersion===1&&data.pages.length>=6){
   data.fixed.push(...base.fixed.filter(b=>b.id.startsWith('model-')).map(b=>({...b})));
   data.pages.splice(6,0,JSON.parse(JSON.stringify(base.pages[6])));
   data.schemaVersion=2
  }
  if(data.schemaVersion===2&&data.pages.length>=7){
   data.pages.splice(7,0,JSON.parse(JSON.stringify(base.pages[7])));
   data.schemaVersion=3
  }
  if(data.schemaVersion===3){
   data.fixed.push(...base.fixed.filter(b=>b.id.startsWith('tour-')).map(b=>({...b})));
   data.results=JSON.parse(JSON.stringify(base.results));
   data.schemaVersion=4
  }
 },
 pause(){tour.pause();familyView.stop();stop();pauseLecture()},
 groups:[
  {title:'Motion & introduction',ids:['title','tour-motion','tour-rule','tour-try','surface','velocity','speed-law','speed-tip','area','area-law','caption']},
  {title:'Blow-up analysis',ids:['profile','entropy','comparison','q-rot','q-eight','q-multi','q-torus','q-circle','q-oval','q-custom']},
  {title:'Solitons & ancient flow',ids:['tour-special','tour-shrink','tour-translate','tour-expand','tour-oval',"model-limits-title", "model-limits-caption", "model-limits-law", "model-shrink-title", "model-shrink-caption", "model-shrink-law", "model-translate-title", "model-translate-caption", "model-translate-law", "model-expand-title", "model-expand-caption", "model-expand-law", "model-oval-title", "model-oval-caption", "model-oval-law"]},
  {title:"Singularities",ids:["tour-singular","tour-singularLead","tour-zoom"]},
  {title:"Results heading",ids:["tour-news"]}
 ],
 active(){if(tour.inTalk())return [0,3,2,4][tour.index()];return familyView.visible()?2:Number(researchActive)},
 refresh(){tour.refresh();familyView.render();if(m)window.showPrompt(m.id);refreshIntro()},
 show(i){
  if(i>=this.groups.length){openNotes(i-this.groups.length);return}
  if(i===1){tour.leave();switchDemo(true);return}
  if(i>=3||tour.guided()){tour.go([0,0,2,1,3][i]);return}
  if(i===0)switchDemo(false);else familyView.show()
 },
 capture(){
  if(tour.inTalk()&&tour.index()!==2)return tour.capture();
  if(familyView.visible())return {...familyView.capture(),guided:tour.guided()};
  if(!researchActive){if(!result)throw Error('Wait until the mesh is ready.');return {kind:'mesh',guided:tour.guided(),idx,selection,yaw,pitch,vectors}}
  if(!a||!$('busy').hidden)throw Error('Wait until the flow is ready.');
  return {kind:'profile',model:m.id,custom:m.id==='custom'?{x:m.x,y:m.y,rot:m.rot}:null,anchor:a.i,s,ang,tilt,space,backward,advanced:$('analysisPanel').open,ref:$('reference').value,laws:$('lawPanel').open,rates:$('ratePanel').open}
 },
 validate(v){
  if(v.kind==='tour')return [1,3].includes(v.step)&&Number.isInteger(v.clock)&&v.clock>=0&&v.clock<=1000&&typeof v.tube==='boolean'&&typeof v.story==='string';
  if(v.kind==='family')return familyView.valid(v);
  let finite=(...args)=>args.every(x=>Number.isFinite(x)&&Math.abs(x)<1e12);
  let between=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  if(v.kind==='mesh')return between(v.idx,201)&&between(v.selection,2562)&&finite(v.yaw,v.pitch)&&typeof (v.vectors??v.wire)==='boolean';
  if(v.kind!=='profile'||!['rot','multi','torus','eight','circle','oval','custom'].includes(v.model)||!between(v.anchor,40)||!finite(v.s,v.ang,v.tilt)||v.s>0||typeof v.space!=='boolean'||typeof v.backward!=='boolean')return false;
  if(v.ref!==undefined&&(typeof v.ref!=='string'||!Object.hasOwn(Diagnostics.labels,v.ref)))return false;
  if([v.laws,v.rates].some(x=>x!==undefined&&typeof x!=='boolean'))return false;
  if(v.advanced!==undefined&&typeof v.advanced!=='boolean')return false;
  if(v.model==='custom'){let c=v.custom;if(!c||typeof c.x!=='string'||typeof c.y!=='string'||typeof c.rot!=='boolean'||c.x.length>250||c.y.length>250)return false;input({x:c.x,y:c.y,rot:c.rot},512)}
  return true
 },
 restore(v){
  this.pause();cancelSolve();
  if(v.kind==='tour'){tour.restore(v);return}
  if(v.guided&&v.kind==='family'&&v.model!=='limits')tour.go(2);
  else if(v.guided&&v.kind==='mesh')tour.go(0);
  else tour.leave();
  if(v.kind==='family'){familyView.show(v);return}
  familyView.hide();
  if(v.kind==='mesh'){
   if(!result)return alert('Mesh is loading. Please select this view again in a moment.');
   switchDemo(false);({yaw,pitch,selection}=v);showVectors(v.vectors===true);seek(v.idx);return
  }
  const replay=()=>{if(!list[v.anchor])return alert('This scale is unavailable.');$('reference').value=v.ref??defaultReference();
   $('lawPanel').open=!!v.laws;$('ratePanel').open=!!v.rates;
   $('analysisPanel').open=!!v.advanced;choose(v.anchor);setTime(v.s);ang=v.ang;tilt=v.tilt;mode(v.space,v.backward)};
  if(m?.id===v.model&&m.id!=='custom'){switchDemo(true);replay();return}
  researchActive=true;$('research').hidden=false;$('intro').hidden=true;$('introNav').setAttribute('aria-pressed',false);$('researchNav').setAttribute('aria-pressed',true);
  let id=v.model,model=id==='custom'?{id,name:'Custom surface',x:v.custom.x,y:v.custom.y,rot:v.custom.rot}:{...models[id],id};
  load(model,id==='multi'?640:id==='oval'?768:id==='custom'?512:256,false,replay)
 }
};
