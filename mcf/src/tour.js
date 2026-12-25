// The short talk shares the numerical mesh and the soliton viewer with Analysis.
const tour=(()=>{
 let step=0,tube=false,frame=null,news=[],renderBlock,current=0;
 const guided=()=>document.body.classList.contains('guided');
 const inTalk=()=>guided()&&step!==0;
 document.querySelector('#intro .lecture').prepend($('motionText'));
 $('families').prepend($('modelLead'));
 function pause(){
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;
  put('runExact',+$('clock').value===1000?'▶ Replay':'▶ Play')
 }
 function draw(){
  if($('pinch').hidden)return;
  const t0=tube ? .5 : .25;
  const fraction=1-10**(-4*Number($('clock').value)/1000),r=Math.sqrt(1-fraction);
  put('radius',r.toFixed(3));put('magnitude',short((tube?1:2)/r));
  put('exactTime','t = '+(t0*fraction).toFixed(6)+'   /   T = '+t0);
  put('mag','Magnified × '+short(1/r));
  const g=canvas('collapse');if(!g)return;
  const {c,w,h}=g,unit=Math.min(w*.193,h*.30),mid=h*.50;
  line(c,w/2,12,w/2,h-12,'#41606d',1,[3,5]);
  const ang=.29,sa=Math.sin(ang),ca=Math.cos(ang);
  function drawSurface(cx,R){
   // Orthographic view of latitude rings tipped toward the viewer.
   const cells=[],N=48,M=32;
   function point(i,j){
    const u=2*Math.PI*i/N,v=(j/M-.5)*Math.PI;
    const rr=tube?R:R*Math.cos(v),z=tube?2.55*unit*(j/M-.5):R*Math.sin(v);
    const x=rr*Math.cos(u),y=rr*Math.sin(u);
    return [cx+x,mid-z*ca+y*sa,y*ca+z*sa]
   }
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const p=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
    const u=2*Math.PI*(i+.5)/N,v=tube?0:((j+.5)/M-.5)*Math.PI;
    const brightness=Math.max(0,Math.cos(v)*(-.48*Math.cos(u)+.56*Math.sin(u))+.67*Math.sin(v));
    cells.push({p,i,j,z:p.reduce((a,v)=>a+v[2],0),brightness})
   }
   for(const {p,i,j,brightness:f} of cells.sort((a,b)=>a.z-b.z)){
    c.beginPath();for(const q of p)c.lineTo(q[0],q[1]);c.closePath();
    c.fillStyle=c.strokeStyle='rgb('+[21+67*f,106+118*f,114+95*f].map(Math.round).join(',')+')';
    c.lineWidth=.85;c.fill();c.stroke();
    if(R>20){
     if(i%4===0)line(c,...p[0].slice(0,2),...p[3].slice(0,2),'#103d4c88',.9);
     if(j%4===0)line(c,...p[0].slice(0,2),...p[1].slice(0,2),'#103d4c7a',.9)
    }
   }
  }
  if(tube){
   for(const sign of [-1,1])line(c,w/4+sign*unit,mid-1.275*unit*ca,w/4+sign*unit,mid+1.275*unit*ca,'#a1c4cd',1,[4,5]);
  }else{c.setLineDash([4,5]);dot(c,w/4,mid,unit,null,'#8cb1be');c.setLineDash([])}
  drawSurface(w/4,unit*r);drawSurface(3*w/4,unit);
 }
 function shape(isTube){
  pause();tube=isTube;
  $('ball').setAttribute('aria-pressed',!tube);$('tube').setAttribute('aria-pressed',tube);
  katex.render(tube?'r(t)=\\sqrt{1-2t}':'r(t)=\\sqrt{1-4t}',$('radiusEq'),{displayMode:true});
  put('shapeNote',tube?'An infinite round cylinder collapses toward its axis. Only a strip is shown. This is an exact solution and a model for neck pinches.':'A unit sphere shrinks toward a single point. The dashed outline marks its initial size. Both views stop just before extinction.');
  draw();
 }
 function play(){
  if(frame!==null){pause();return}
  if(+$('clock').value===1000)$('clock').value=0;
  const from=+$('clock').value,start=performance.now();
  function tick(t){
   $('clock').value=Math.min(1000,Math.round(from+(t-start)/11));draw();
   if(+$('clock').value===1000)pause();else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick);put('runExact','Ⅱ Pause')
 }
 $('runExact').onclick=play;
 $('clock').oninput=()=>{pause();draw()};
 $('resetExact').onclick=()=>{$('clock').value=0;pause();draw()};
 $('ball').onclick=()=>shape(false);$('tube').onclick=()=>shape(true);
 new ResizeObserver(draw).observe($('collapse'));
 function updateNews(items,render){
  news=items;renderBlock=render;showNews(current)
 }
 function showNews(index){
  current=Math.max(0,Math.min(index,news.length-1));
  const panel=$('story');panel.replaceChildren();$('papers').replaceChildren();
  news.forEach((item,k)=>{
   const btn=document.createElement('button'),tag=document.createElement('small');
   tag.textContent=item.blocks.find(b=>b.type==='Caption')?.text||'Result '+(k+1);
   btn.append(tag,document.createTextNode(item.title));
   btn.setAttribute('aria-pressed',k===current);
   btn.onclick=()=>{showNews(k);$('papers').children[k].focus({preventScroll:true})};
   $('papers').append(btn)
  });
  if(!news.length){panel.textContent='Choose Edit talk → New result to add a paper.';return}
  for(const block of news[current].blocks){
   const child=renderBlock(block);
   if(block.type==='Caption')child.classList.add('kicker');
   if(block.type==='Reference')child.classList.add('cite');
   panel.append(child)
  }
 }
 function leave(){
  pause();document.body.classList.remove('guided');
  $('pinch').hidden=$('highlights').hidden=$('modelLead').hidden=true;
  put('labSwitch','← Introduction')
 }
 function go(i,story=current){
  pause();stop();pauseLecture();familyView.stop();
  const old=step,was=guided();
  step=i;document.body.classList.add('guided');put('labSwitch','Analysis ↗');
  $('pinch').hidden=i!==1;$('highlights').hidden=i!==3;$('modelLead').hidden=i!==2;
  for(const b of $('tourNav').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.dataset.step===i);
  if(i===0)switchDemo(false);
  else if(i===2){
   if(!was||old!==2)familyView.show({model:'shrink',frame:0,three:false,pair:1,yaw:-.46,pitch:.31});
   else familyView.show();
  }else{
   familyView.hide();researchActive=false;$('intro').hidden=$('research').hidden=true;
   if(i===1)shape(tube);else showNews(story)
  }
  document.documentElement.scrollTop=0;document.body.scrollTop=0
 }
 function watch(id){
  if(!guided())return;
  for(const el of $('watch').children)el.hidden=el.dataset.which!==id
 }
 $('labSwitch').onclick=()=>{
  if(!guided()){go(step);return}
  leave();switchDemo(true)
 };
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>go(+b.dataset.step);
 document.addEventListener('keydown',e=>{
  if(!guided()||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return;
  if(['PageDown','PageUp'].includes(e.key)){
   e.preventDefault();go(clamp(step+(e.key==='PageDown'?1:-1),0,3))
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {go,guided,leave,watch,updateNews,pause,inTalk,play,index:()=>step,story:()=>current,
  refresh(){if(guided()&&step===1)draw()},
  capture(){return {kind:'tour',step,clock:+$('clock').value,tube,story:news[current]?.id||''}},
  restore(v){$('clock').value=v.clock;tube=v.tube;go(v.step,news.findIndex(n=>n.id===v.story))}}
})();
