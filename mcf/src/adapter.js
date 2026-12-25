const lectureAdapter={
 corePages:8,
 // Look up the sibling default v2 draft only when this exact v3 starter is open.
 priorDraft(base){
  const v2=JSON.parse(JSON.stringify(base));
  v2.schemaVersion=2;v2.pages.splice(7,1);return v2
 },
 viewName(v){if(v.kind==='family')return familyView.name()},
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
 },
 pause(){familyView.stop();stop();pauseLecture()},
 groups:[
  {title:'Closed surfaces',ids:['title','surface','velocity','speed-law','speed-tip','area','area-law','caption']},
  {title:'Blow-up analysis',ids:['profile','entropy','comparison','q-rot','q-eight','q-multi','q-torus','q-circle','q-oval','q-custom']},
  {title:'Solitons & ancient flow',ids:["model-limits-title", "model-limits-caption", "model-limits-law", "model-shrink-title", "model-shrink-caption", "model-shrink-law", "model-translate-title", "model-translate-caption", "model-translate-law", "model-expand-title", "model-expand-caption", "model-expand-law", "model-oval-title", "model-oval-caption", "model-oval-law"]}
 ],
 active(){return familyView.visible()?2:Number(researchActive)},
 refresh(){familyView.render();if(m)window.showPrompt(m.id);refreshIntro()},
 show(i){if(i<2){if(this.active()!==i)switchDemo(!!i)}else if(i===2)familyView.show();else openNotes(i-3)},
 capture(){
  if(familyView.visible())return familyView.capture();
  if(!researchActive){if(!result)throw Error('Wait until the mesh is ready.');return {kind:'mesh',idx,selection,yaw,pitch,wire}}
  if(!a||!$('busy').hidden)throw Error('Wait until the flow is ready.');
  return {kind:'profile',model:m.id,custom:m.id==='custom'?{x:m.x,y:m.y,rot:m.rot}:null,anchor:a.i,s,ang,tilt,space,backward,advanced:$('analysisPanel').open,ref:$('reference').value,laws:$('lawPanel').open,rates:$('ratePanel').open}
 },
 validate(v){
  if(v.kind==='family')return familyView.valid(v);
  let finite=(...args)=>args.every(x=>Number.isFinite(x)&&Math.abs(x)<1e12);
  let between=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  if(v.kind==='mesh')return between(v.idx,201)&&between(v.selection,2562)&&finite(v.yaw,v.pitch)&&typeof v.wire==='boolean';
  if(v.kind!=='profile'||!['rot','multi','torus','eight','circle','oval','custom'].includes(v.model)||!between(v.anchor,40)||!finite(v.s,v.ang,v.tilt)||v.s>0||typeof v.space!=='boolean'||typeof v.backward!=='boolean')return false;
  if(v.ref!==undefined&&(typeof v.ref!=='string'||!Object.hasOwn(Diagnostics.labels,v.ref)))return false;
  if([v.laws,v.rates].some(x=>x!==undefined&&typeof x!=='boolean'))return false;
  if(v.advanced!==undefined&&typeof v.advanced!=='boolean')return false;
  if(v.model==='custom'){let c=v.custom;if(!c||typeof c.x!=='string'||typeof c.y!=='string'||typeof c.rot!=='boolean'||c.x.length>250||c.y.length>250)return false;input({x:c.x,y:c.y,rot:c.rot},512)}
  return true
 },
 restore(v){
  this.pause();
  if(v.kind==='family'){familyView.show(v);return}
  familyView.hide();
  if(v.kind==='mesh'){
   if(!result)return alert('Mesh is loading. Please select this view again in a moment.');
   switchDemo(false);({yaw,pitch,selection,wire}=v);$('meshLines').setAttribute('aria-pressed',wire);seek(v.idx);return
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
