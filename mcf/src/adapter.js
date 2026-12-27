// Keep user edits. Only replace a block if it still has the exact earlier wording.
const previousWording={
 "speed-law": "(\\partial_t X)^\\perp = \\vec H = -H\\nu",
 "model-shrink-title": "Shrinkers preserve shape under dilation",
 "model-translate-title": "A translator moves without changing shape",
 "model-expand-title": "An expander smooths a wedge",
 "model-oval-title": "An ancient solution can change shape",
 "tour-motion": "Which way will the surface move?",
 "tour-rule": "Pick a point on the surface. Add its two principal curvatures to get $H$. The point moves along the normal with speed $|H|$. The sign tells you which way.",
 "tour-try": "Turn on Curvature vectors and press Play. Watch the orange dents fill in. How can parts of the surface move outward while the total area falls?",
 "tour-singular": "What happens as the radius goes to zero?",
 "tour-singularLead": "Start with a sphere or cylinder of radius one. As the radius shrinks, the curvature increases and the surface moves faster. At time $T$ the radius reaches zero.",
 "tour-zoom": "Watch the two views together. On the right we keep the radius equal to one. This is the simplest example of a blow-up.",
 "tour-special": "Does the shape change?",
 "tour-shrink": "This circle is a slice through a shrinking cylinder. On the right we undo the shrinking. The circle stays put.",
 "tour-translate": "The grim reaper cylinder slides to the left at constant speed. On the right we travel with it.",
 "tour-expand": "Two rays meet at a corner. As the corner rounds off, the curve grows. Divide lengths by $\\sqrt{t}$ and the curve stands still.",
 "tour-oval": "The Angenent oval has been evolving for all past time. Even after we fix its height, it gets rounder. The oval times a line gives an ancient surface that is not a soliton.",
 "tour-news": "What do we know about singularities?",
 "flow-1": "Which way does a surface move?",
 "flow-2": "Let $X(\\cdot,t):M^2\\to\\mathbb R^3$ be a smooth family of immersions with image $M_t$. For a unit normal $\\nu$, set $H=\\operatorname{div}_{M_t}\\nu=\\kappa_1+\\kappa_2$. We use the sum of the principal curvatures, with no factor of one half.",
 "flow-8": "Turn on Curvature vectors. Pick a point in a dent, then one on a bump. Which moves faster?",
 "area-6": "Both inward and outward motion reduce the total area because the integrand is $H^2$. The area can stop decreasing only if $H$ vanishes everywhere. In this sense MCF is the negative $L^2$ gradient flow of area.",
 "limits-1": "What do we see when we zoom in?",
 "soliton-note-2": "How far back does the solution exist? An ancient solution exists for all past time. How does it move? A soliton keeps its shape up to scaling and rigid motions. Shrinkers are ancient, translators exist for all time, and our expander starts at $t=0$ with a corner."
};
const addedInFive=new Set([
 "tour-heat",
 "tour-cylinder",
 "tour-neck",
 "tour-ball-note",
 "tour-tube-note",
 "tour-scale",
 "tour-results-lead",
 "tour-sphere-law",
 "tour-cylinder-law",
 "flow-heat",
 "flow-heat-text",
 "flow-heat-law",
 "area-budget",
 "area-budget-text",
 "area-bound",
 "area-steep",
 "reaction-title",
 "reaction-pre",
 "reaction-law",
 "reaction-ex",
 "reaction-shapes",
 "reaction-ode",
 "reaction-neck",
 "tangent-title",
 "tangent-law",
 "tangent-why",
 "tangent-link",
 "limits-type2",
 "limits-tip",
 "sources-ilmanen",
 "sources-iw",
 "soliton-guide",
 "soliton-clock",
 "soliton-clock2",
 "soliton-after",
 "soliton-afterText",
 "soliton-cone",
 "soliton-order"
]);
function upgradeIntroduction(data,base){
 function merge(blocks,defaults){
  const byId=new Map(blocks.map(b=>[b.id,b]));
  let pos=0;
  for(const template of defaults){
   const current=byId.get(template.id);
   if(current){
    pos=blocks.indexOf(current)+1;
    if(Object.hasOwn(previousWording,current.id)&&current.text===previousWording[current.id]&&
        (current.type===template.type||current.id==='limits-1'&&current.type==='Title')){
     current.text=template.text;current.type=template.type
    }
   }else if(addedInFive.has(template.id))blocks.splice(pos++,0,{...template})
  }
 }
 merge(data.fixed,base.fixed);
 for(const page of data.pages){
  const source=base.pages.find(p=>p.id===page.id);
  if(source)merge(page.blocks,source.blocks)
 }
 data.schemaVersion=5
}
const lectureAdapter={
 corePages:8,bibliography:'page-sources',
 draftKeys:{'math-talk:mcf:1820590226':['math-talk:mcf:4082051461','math-talk:mcf:4116250525','math-talk:mcf:2966273103','math-talk:mcf:1649979805']},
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
  if(data.schemaVersion===4)upgradeIntroduction(data,base)
 },
 pause(){tour.pause();familyView.stop();stop();pauseLecture()},
 groups:[
  {title:'Motion & introduction',ids:['title','tour-motion','tour-rule','speed-law','area-law','tour-try','tour-heat','surface','velocity','speed-tip','area','caption']},
  {title:'Blow-up analysis',ids:['profile','entropy','comparison','q-rot','q-eight','q-multi','q-torus','q-circle','q-oval','q-custom']},
  {title:'Solitons & ancient flow',ids:['tour-special','tour-scale','tour-shrink','tour-translate','tour-expand','tour-oval',"model-limits-title", "model-limits-caption", "model-limits-law", "model-shrink-title", "model-shrink-caption", "model-shrink-law", "model-translate-title", "model-translate-caption", "model-translate-law", "model-expand-title", "model-expand-caption", "model-expand-law", "model-oval-title", "model-oval-caption", "model-oval-law"]},
  {title:"Singularities",ids:["tour-singular","tour-singularLead","tour-sphere-law","tour-zoom","tour-ball-note","tour-cylinder","tour-cylinder-law","tour-neck","tour-tube-note"]},
  {title:"Results heading",ids:["tour-news","tour-results-lead"]}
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
