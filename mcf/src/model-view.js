const familyView=(()=>{
 const ids=['limits','shrink','translate','expand','oval'];
 const names=['Two limits','Round cylinder','Grim reaper cylinder','Expanding wedge × ℝ','Angenent oval × ℝ'];
 const transforms=['','Divide by √(−t)','Translate by t e₁','Divide by √t','Divide by short semiaxis'];
 let state={kind:'family',id:'limits',frame:400,pair:1,three:false,yaw:-.46,pitch:.31},raf=null,dragStart;
 const visible=()=>!$('families').hidden;
 const group=Array.from($('familyPick').children),pairs=Array.from($('pairBtns').children);
 function stopView(){cancelAnimationFrame(raf);raf=null;put('fPlay',state.frame===600?'↻ Replay':'▶ Play')}
 function drawPlot(k,data){
  let g=canvas('fC'+k);if(!g)return;
  const {c,w,h}=g,[mx,my]=data.center,solid='#63efda',dash='#ffc28c';
  const {three,yaw,pitch}=state,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const scale=Math.min((w-18)/2/data.extent[0],(h-16)/2/data.extent[1])*(three?.82:1);
  function project(x,y,z=0){
   x-=mx;y-=my;
   if(!three)return [w/2+scale*x,h/2-scale*y];
   let depth=-sy*x+cy*z;
   return [w/2+scale*(cy*x+sy*z),h/2-scale*(cp*y-sp*depth),sp*y+cp*depth]
  }
  function path(P,z,col,width,pattern=[]){
   c.beginPath();for(let [x,y] of P){let [a,b]=project(x,y,z);c.lineTo(a,b)}
   c.setLineDash(pattern);c.strokeStyle=col;c.lineWidth=width;c.stroke();c.setLineDash([])
  }
  if(!three){
   const d=nice(28/scale),dx=w/scale/2,dy=h/scale/2;
   for(let i=Math.ceil((mx-dx)/d);i<=(mx+dx)/d;i++){
    let x=project(i*d,0)[0];line(c,x,0,x,h,i?'#a1d4e018':'#b5dfed50');
    if(i&&i%2===0&&x>14&&x<w-14)label(c,short(i*d),x,h-9,'#acc5cf','center')
   }
   for(let i=Math.ceil((my-dy)/d);i<=(my+dy)/d;i++){
    let y=project(0,i*d)[1];line(c,0,y,w,y,i?'#a1d4e018':'#b5dfed50');
    if(i&&y>10&&y<h-18)label(c,short(i*d),4,y,'#adc9d3')
   }
  }
  if(data.ghost)path(data.ghost,0,'#b6cbd483',1.5,[3,5]);
  if(three){
   let P=data.curve,z=1.85,faces=[],distance=0;
   for(let i=1;i<P.length;i++){
    let [x,y]=P[i-1],[u,v]=P[i],dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    if(len<1e-9)continue;
    let a=project(x,y,-z),b=project(u,v,-z),d=project(x,y,z),e=project(u,v,z);
    let light=Math.abs((.7*dy+.5*dx)/len);
    distance+=len;let edge=distance>.34;if(edge)distance=0;
    faces.push({points:[a,b,e,d],depth:a[2]+e[2],light,edge})
   }
   for(let f of faces.sort((a,b)=>a.depth-b.depth)){
    const [a,b,e,d]=f.points;
    c.beginPath();for(let p of f.points)c.lineTo(p[0],p[1]);c.closePath();
    c.fillStyle='rgba(50,218,193,'+(.19+.37*f.light)+')';c.fill();
    if(f.edge)line(c,a[0],a[1],d[0],d[1],'#b9fff860',.82)
   }
   for(let j=-4;j<=4;j++)if(j)path(P,j*z/4,j%4?'#85ecdc50':'#8affedb0',j%4?.75:1.4);
  }
  path(data.curve,0,solid,3.5);
  if(data.reference)path(data.reference,0,dash,2,[7,6]);
  if(state.id==='limits')dot(c,...project(0,0).slice(0,2),4,'#102835','#efffff');
 }
 function render(){
  if(!visible())return;
  let {id,frame,pair}=state,n=ids.indexOf(id),limits=n===0,scene=Families.scene(id,frame/600,pair);
  $('fTime').value=frame;
  let clock=(limits?'s':'t')+' = '+scene.time.toFixed(3);
  put('fStamp',clock);$('fTime').setAttribute('aria-valuetext',clock);
  if(raf==null)put('fPlay',frame===600?'↻ Replay':'▶ Play');
  scene.plots.forEach((item,k)=>{
   if(limits){
    put('fH'+k,k?'Extinction end':'Past tip');
    put('fT'+k,'tᵢ = '+Number(item.ti.toPrecision(5))+'   Qᵢ = '+item.Q.toFixed(3));
    put('fL'+k,k?'– –  Shrinking cylinder':'– –  Grim reaper cylinder');
    put('fE'+k,'ΔX = '+item.error.toExponential(2))
   }else{
    put('fH'+k,k?'Moving frame':names[n]);put('fT'+k,k?transforms[n]:'Physical time');
    put('fL'+k,k?(n===4?'– –  Unit circle':'Fixed profile'):(n===3?'Dotted · limiting cone':'Dotted · starting slice'));
    put('fE'+k,k?(n===4?'Shape changes':'Shape preserved'):(n===4?'Aspect ratio '+scene.ratio.toFixed(3):['','t < 0','All real times','t > 0'][n]))
   }
   drawPlot(k,item)
  })
 }
 function resetUI(){
  const {id,pair,three}=state,n=ids.indexOf(id);tour.watch(id);
  group.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));pairs.forEach((b,i)=>b.setAttribute('aria-pressed',i===pair));
  $('pairGroup').hidden=n!==0;$('fInspect').hidden=n===3;
  put('fInspect',n===2?'Compare figure eight in 02 ↗':n===1?'Check cylinder in 02 ↗':'Inspect oval in 02 ↗');
  put('fNotes',n===0?'Why these limits? ↗':'Solitons & time ↗');
  put('fLegend',n===0?'Solid · rescaled oval    /    Ring · fixed basepoint    /    ΔX · local gap':n===4?'Compare aspect ratios as the oval contracts.':'Watch the right profile as physical time changes.');
  $('fGesture').hidden=!three;$('dimSwitch').setAttribute('aria-pressed',three);
  for(let c of document.querySelectorAll('.fplots canvas'))c.classList.toggle('rotatable',three);
  for(let child of $('fDetails').children)child.hidden=child.dataset.for!==id;
  render()
 }
 function jump(frame){stopView();state.frame=clamp(Math.round(frame),0,600);render()}
 function play(){
  if(raf!==null){stopView();return}
  if(state.frame===600)state.frame=0;
  const base=state.frame,started=performance.now();
  function tick(now){
   state.frame=Math.min(600,base+Math.max(0,Math.round((now-started)/16)));render();
   if(state.frame===600)stopView();else raf=requestAnimationFrame(tick)
  }
  put('fPlay','Ⅱ Pause');raf=requestAnimationFrame(tick)
 }
 function show(v){
  stopView();stop();pauseLecture();researchActive=false;
  if(v){const {model,pair,frame,three,yaw,pitch}=v;state={kind:"family",id:model,pair,frame,three,yaw,pitch}}
  $('research').hidden=$('intro').hidden=true;$('families').hidden=false;
  for(let name of ['introNav','researchNav','familyNav'])$(name).setAttribute('aria-pressed',name==='familyNav');
  resetUI()
 }
 function hide(){stopView();$('families').hidden=true;$('familyNav').setAttribute('aria-pressed',false)}
 $('familyNav').onclick=()=>show();$('fPlay').onclick=play;$('fReset').onclick=()=>jump(0);
 $('fTime').oninput=e=>jump(+e.target.value);$('fNotes').onclick=()=>openNotes(6);
 $('dimSwitch').onclick=()=>{state.three=!state.three;resetUI()};
 group.forEach((b,i)=>b.onclick=()=>{if(state.id!==ids[i]){stopView();state.id=ids[i];state.frame=i?0:400;resetUI()}});
 pairs.forEach((b,i)=>b.onclick=()=>{state.pair=i;resetUI()});
 $('fInspect').onclick=()=>{
  let id=state.id==='translate'?'eight':state.id==='shrink'?'circle':'oval';
  let s0=state.id==='limits'?3*(state.frame/600-1):-1;
  let t0=Families.times[state.pair][0];
  hide();$('intro').hidden=true;$('research').hidden=false;researchActive=true;
  $('introNav').setAttribute('aria-pressed',false);$('researchNav').setAttribute('aria-pressed',true);
  load({...models[id],id},id==='oval'?768:256,false,()=>{
   if(id==='oval'&&state.id==='limits')choose(list.findIndex(p=>p.t===t0));
   mode(false);setTime(s0)
  })
 };
 for(let c of document.querySelectorAll('.fplots canvas')){
  c.onpointerdown=e=>{if(!state.three)return;dragStart=[e.clientX,e.clientY,state.yaw,state.pitch];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!dragStart)return;state.yaw=dragStart[2]+.008*(e.clientX-dragStart[0]);state.pitch=clamp(dragStart[3]+.008*(e.clientY-dragStart[1]),-1.45,1.45);render()};
  c.onlostpointercapture=()=>dragStart=null
 }
 new ResizeObserver(render).observe($('fC0'));
 return {visible,show,hide,render,stop:stopView,capture:()=>{const {id,...fields}=state;return {...fields,model:id}},name:()=>names[ids.indexOf(state.id)],
  valid:v=>ids.includes(v.model)&&Number.isInteger(v.frame)&&v.frame>=0&&v.frame<=600&&[0,1,2].includes(v.pair)&&typeof v.three==='boolean'&&Number.isFinite(v.yaw)&&Number.isFinite(v.pitch),
  key:e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)play()}else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(state.frame+(e.key==='ArrowRight'?1:-1))}}
 }
})();
