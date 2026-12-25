
'use strict';
let researchActive=false,page=0;
const tr=z=>z,trError=z=>z;
function modelName(id){return tr(models[id].name);}
function showEquation(model,txt){
 let tmp=document.getElementById('eq-'+model.id);
 if(tmp)$('equation').innerHTML=tmp.innerHTML;
 else $('equation').textContent='Initial  '+txt;
}

'use strict';
const $=id=>document.getElementById(id),put=(id,t)=>$(id).textContent=t;
const fmt=(x,d=3)=>Number.isFinite(x)?(Math.abs(x)<.5*10**(-d)&&x!==0?x.toExponential(1):x.toFixed(d)):'—';
const short=x=>!Number.isFinite(x)?'—':x===0?'0':Math.abs(x)>=10000?Math.round(x).toLocaleString('en-US'):Number(x.toPrecision(4)).toString();
const qlabel=x=>Number(x.toPrecision(3)).toString();
let m,run,list,a,now,rows=[],s=-1,series=[],fine,space=false,backward=false,ang=-.61,tilt=.32,playing=false,animId,worker,calcToken=0,drag;
function canvas(id){
 let el=$(id),w=el.clientWidth,h=el.clientHeight,p=Math.min(2.5,window.devicePixelRatio||1);
 if(!w||!h)return null;
 if(el.width!==Math.round(w*p)||el.height!==Math.round(h*p)){el.width=Math.round(w*p);el.height=Math.round(h*p);}
 let c=el.getContext('2d');c.setTransform(p,0,0,p,0,0);c.clearRect(0,0,w,h);
 c.lineJoin='round';c.lineCap='round';c.font='11px ui-monospace,Menlo,monospace';c.textBaseline='middle';
 return {c,w,h};
}
function line(c,x,y,X,Y,col,width=1,dash=[]){
 c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.setLineDash([]);
}
function label(c,t,x,y,col,align='left'){c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y);}
function dot(c,x,y,R,fill,stroke){
 c.beginPath();c.arc(x,y,R,0,2*pi);if(fill){c.fillStyle=fill;c.fill();}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}
}
function curve(c,f,X,Y,color,width=2,dash=[]){
 c.beginPath();for(let i=0;i<f.x.length;i++)c.lineTo(X(f.x[i]),Y(f.y[i]));c.closePath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
}
function nice(v){let k=10**Math.floor(Math.log10(v));return ([1,2,5,10].find(x=>x*k>=v)||10)*k;}
function drawWorld(){
 let g=canvas('world');if(!g)return;
 let {c,w,h}=g,{f,e}=now,{x,y}=f;
 let l=Math.min(...x,a.px),r=Math.max(...x,a.px),b=Math.min(...y,a.py),t=Math.max(...y,a.py);
 let k=Math.min((w-36)/(r-l),(h-37)/(t-b)),X=v=>w/2+(v-(l+r)/2)*k,Y=v=>(h-11)/2-(v-(b+t)/2)*k;
 let sc=nice(22/k);
 line(c,9,h-8,9+k*sc,h-8,'#6d858a',1.3);line(c,9,h-11,9,h-5,'#6d858a');line(c,9+k*sc,h-11,9+k*sc,h-5,'#6d858a');label(c,short(sc),9,h-20,'#5d757b');
 if(Y(0)<h)line(c,0,Y(0),w,Y(0),'#d1dcda',1,[3,5]);
 if(X(0)>0&&X(0)<w)line(c,X(0),0,X(0),h,'#d1dcda',1,[3,5]);
 if(e){
   let u=X(e.a),v=Y(e.b),R=2*e.r*k;
   if(Math.abs(v-h/2)<h/2-5){
    c.setLineDash([4,3]);c.beginPath();c.arc(u,v,R,0,2*pi);c.fillStyle='#00857408';c.strokeStyle='#69b0a5';c.lineWidth=1;c.fill();c.stroke();c.setLineDash([]);
    dot(c,u,v,4,'#fff','#008071');line(c,u-6,v,u+6,v,'#008071');line(c,u,v-6,u,v+6,'#008071');
   }else{
    label(c,'⊕ ρ₀ = '+short(e.b)+' ↓',w-6,h-9,'#00796d','right');
   }
 }
 if(s<0)curve(c,a,X,Y,'#bd633386',1.35,[4,4]);
 curve(c,f,X,Y,'#173e4b',2.1);
 let U=X(a.px),V=Y(a.py);
 c.setLineDash([3,3]);c.strokeStyle='#c575513f';c.beginPath();c.arc(U,V,4/a.q*k,0,pi*2);c.stroke();c.setLineDash([]);
 dot(c,U,V,4.7,'#c1592e','#fff');
 label(c,m.rot?'r':'y',6,9,'#557279');label(c,m.rot?'z':'x',w-4,9,'#557279','right');
}
function drawScope(){
 let g=canvas('scope');if(!g)return;
 let {c,w,h}=g;
 let half=backward?3.5:Math.max(3.1,1.86*Math.sqrt(-s)),scale=Math.min((w-28)/(2*half),(h-24)/(2*half));
 if(space){draw3(g,half);return;}
 let left=half>50?42:30,ox=w/2,oy=h/2,X=t=>ox+t*scale,Y=t=>oy-t*scale;
 let step=nice(37/scale),ink='#92aeba';
 for(let j=0;j*step*scale<Math.max(w,h)/2;j++)for(let sign of j?[-1,1]:[1]){
  let z=sign*j*step,x=X(z),y=Y(z);
  if(x>8&&x<w-8){line(c,x,10,x,h-17,j?'#25434e':'#53707c',j?.75:1.1);if(x<w-44&&x>35)label(c,short(z),x,h-7,ink,'center');}
  if(y>12&&y<h-22){line(c,left,y,w-9,y,j?'#25434e':'#53707c',j?.75:1.1);if(j&&y>22)label(c,short(z),left-5,y,ink,'right');}
 }
 label(c,backward?(m.rot?'Yᵣ':'Y'):(m.rot?'Δr·Q':'Δy·Q'),3,9,'#b1c9d1');label(c,backward?(m.rot?'Xz':'X'):(m.rot?'Δz·Q':'Δx·Q'),w-3,h-7,'#b1c9d1','right');
 c.save();c.beginPath();c.rect(left,7,w-left-7,h-24);c.clip();
 let available=rows.filter(r=>r.F&&r.a.i<=a.i),ids=Array.from(new Set([0,Math.floor((available.length-1)/2),available.length-1]));
 let legend=[];
 const sw=(name,col,dash)=>'<span style="color:'+col+'"><i class="sw" style="border-top-style:'+(dash?'dashed':'solid')+'"></i>'+name+'</span>';
 if(backward){
   if(s===0){
    label(c,tr("Choose s < 0 for a blow-down."),ox,oy+35,'#ecfaf7','center');
   }else for(let [v,col] of [[s/16,'#eaa76f'],[s/4,'#aaa9f9'],[s,'#5ce7ce']]){
    let B=v===s?now:field(run,m,a,v,false);
    let T=section(B.f,{...a,q:a.q/Math.sqrt(-v)},m.rot);
    for(let f of T)curve(c,f,X,Y,col,v===s?2.8:1.85);
    legend.push(sw('s '+short(v)+' · Θ '+fmt(B.theta,3),col));
   }
 }else for(let j of ids){
  let row=available[j],active=row.a===a,col=active?'#5ce7ce':j===0?'#eaa76f':'#aaa9f9';
  for(let f of row.C)curve(c,f,X,Y,col,active?2.8:1.9);
  legend.push(sw(m.exact?'tᵢ '+short(row.a.t):'Q '+short(row.a.q),col));
 }
 if(!backward&&localTest?.points){
  c.beginPath();
  let first=true;
  for(const p of localTest.points){
   if(!p){first=true;continue}
   if(first)c.moveTo(X(p[0]),Y(p[1]));else c.lineTo(X(p[0]),Y(p[1]));
   first=false;
  }
  c.strokeStyle='#f9fafb';c.lineWidth=1.8;c.setLineDash([6,5]);c.stroke();c.setLineDash([]);
  legend.push(sw(Diagnostics.labels[localTest.key],'#f9fafb',true));
 }else if(!backward&&localTest?.key==='bowl')legend.push('Bowl overlay available at s ≥ −64');
 c.restore();dot(c,ox,oy,3.5,'#ffac78','#142f39');label(c,'pᵢ',ox+7,oy-11,'#ffbd8b');
 $('legend').innerHTML=legend.join('');
}
function draw3({c,w,h},half){
 let R=half*1.18,k=.45*Math.min(w,h)/R,ca=Math.cos(ang),sa=Math.sin(ang),ct=Math.cos(tilt),st=Math.sin(tilt);
 function proj(x,y,z){
   let u=ca*x+sa*z,v=-sa*x+ca*z;
   return [w/2+k*u,h/2-k*(ct*y-st*v),st*y+ct*v];
 }
 let {x,y}=now.f,n=x.length,faces=[],O=a.py*a.q;

 let K=72;
 function point(i,j){
   let U=(x[i]-a.px)*a.q,B=y[i]*a.q,D=U*U+(B-O)**2,S=Math.sqrt(Math.max(0,R*R-D));
   let lim=m.rot?2*Math.asin(Math.min(1,S/(2*Math.sqrt(B*O)))):S,v=(2*j/K-1)*lim;
   let V=m.rot?B*Math.cos(v)-O:B-O,W=m.rot?B*Math.sin(v):v;
   if(D>R*R){let f=R/Math.sqrt(D);U*=f;V*=f;}
   let res=proj(U,V,W);res.push(U*U+V*V+W*W);return res;
 }
 for(let i=0;i<n;i++){
    let l=(i+1)%n;
    if(hyp(x[i]-a.px,y[i]-a.py)*a.q>=R&&hyp(x[l]-a.px,y[l]-a.py)*a.q>=R)continue;
    let P=point(i,0),T=point(l,0);
    for(let j=1;j<=K;j++){
     let U=point(i,j),V=point(l,j);
     if(P[3]+T[3]+V[3]+U[3]<=4.00001*R*R){
       let nz=((T[0]-P[0])*(U[1]-P[1])-(U[0]-P[0])*(T[1]-P[1]))/k/k,
           nx=((T[1]-P[1])*(U[2]-P[2])-(U[1]-P[1])*(T[2]-P[2]))/k,
           ny=((T[2]-P[2])*(U[0]-P[0])-(U[2]-P[2])*(T[0]-P[0]))/k;
       let v=Math.abs(.35*nx+.56*ny+.74*nz)/(Math.hypot(nx,ny,nz)||1);
       faces.push({P,T,U,V,z:(P[2]+T[2]+U[2]+V[2])/4,v,j,i});
     }P=U;T=V;
    }
 }
 faces.sort((u,v)=>u.z-v.z);
 for(let {P,T,U,V,z,v,j,i} of faces){
   let f=.2+.64*v+.13*z/R;
   c.fillStyle='rgb('+Math.round(22+85*f)+','+Math.round(88+149*f)+','+Math.round(109+112*f)+')';
   c.beginPath();c.moveTo(P[0],P[1]);for(let b of [T,V,U])c.lineTo(b[0],b[1]);c.closePath();c.fill();c.lineWidth=.65;c.strokeStyle=c.fillStyle;c.stroke();
   if(j%6===0)line(c,U[0],U[1],V[0],V[1],j===K/2?'#f6fcff':'#123b4e70',j===K/2?1.7:.75);
   if(i%Math.max(2,Math.ceil(n/90))===0)line(c,P[0],P[1],U[0],U[1],'#12394455',.6);
 }
 if(!faces.length)label(c,tr("Surface outside the local window"),w/2,h/2+30,'#c3d9de','center');
 dot(c,w/2,h/2,3.5,'#ffab74','#102b36');
 label(c,'B('+short(R)+')',6,14,'#b3c8d2');let B=nice(25/k);line(c,8,h-12,8+B*k,h-12,'#d9efef',2);label(c,short(B),8,h-25,'#d9efef');
 $('legend').innerHTML='<span>Q = '+short(a.q)+tr("</span><span style=\"color:#b6cdd5\">Drag to rotate · White line = central section</span>");
}
const fraction=(s0)=>1-Math.log1p(-s0)/Math.log1p(a.past);
const untime=u=>u===0?-a.past:-Math.expm1((1-u)*Math.log1p(a.past));
function drawChart(){
 let obj=canvas('entropy');if(!obj)return;
 let {w,h,c}=obj,all=series.filter(Boolean);
 if(!all.length)return;
 let vals=[...all.map(v=>v.lambda),...all.map(v=>v.theta),now.e?.f,now.theta].filter(Number.isFinite);
 let step=nice((Math.max(...vals)-Math.min(...vals)+.05)/4.5);
 let b=Math.floor((Math.min(...vals)-.015)/step)*step,t=Math.ceil((Math.max(...vals)+.015)/step)*step;
 let X=v=>35+(w-48)*fraction(v),Y=v=>11+(h-33)*(t-v)/(t-b);
 for(let j=0;j*step<t-b+.01*step;j++){
   let v=b+j*step,y=Y(v);label(c,short(v),29,y,'#617983','right');line(c,35,y,w-13,y,'#e1e9e6');
 }
 for(let i=0;i<=3;i++){let z=untime(i/3);label(c,i===0?'s '+short(z):qlabel(z),X(z),h-8,'#617983',i===0?'left':i===3?'right':'center');}
 for(let [key,col,dash] of [['lambda','#007c6e',[]],['theta','#bc5e34',[5,4]]]){
   let started=false;c.beginPath();
   for(let e of series){
    if(!e||!Number.isFinite(e[key])){started=false;continue;}
    if(started)c.lineTo(X(e.s),Y(e[key]));else c.moveTo(X(e.s),Y(e[key]));started=true;
   }
   c.strokeStyle=col;c.lineWidth=2;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 let u=X(s);line(c,u,5,u,h-21,'#819595',1,[3,3]);
 if(now.e)dot(c,u,Y(now.e.f),3.9,'#007c6e','white');if(now.theta!=null)dot(c,u,Y(now.theta),3.9,'#bc5e34','white');
}

function stop(){
 playing=false;cancelAnimationFrame(animId);clearTimeout(cycleId);cycleId=null;
 put('play','▶ Play time');
 if(a&&rows[a.i])refreshControls();
}
function choose(k,first=false,cycling=false){
 if(!cycling)stop();
 const previousTime=s;
 a=list[k];s=first?Math.max(-1,-a.past):Math.max(-a.past,s);
 $('scales').replaceChildren();
 for(let v of list){
   let b=document.createElement('button');b.textContent=m.exact?qlabel(v.t):short(v.q);
   b.title='tᵢ = '+v.t.toPrecision(7)+'   Qᵢ = '+v.q.toPrecision(6);
   b.setAttribute('aria-pressed',v===a);b.onclick=()=>choose(v.i);$('scales').append(b);
 }
 put('begin','−'+short(a.past)+tr("  earliest"));
 for(let b of document.querySelectorAll('[data-s]'))b.disabled=+b.dataset.s< -a.past;
 series=Array(33).fill(null);
 update();historyForAnchor();
 if(!first&&!cycling&&previousTime<s)put('lock','Moved to earliest available s');
}
function historyForAnchor(){
 const token=++calcToken;
 if(!$('analysisPanel').open)return;
 let order=[0,32,16,8,24,4,12,20,28];for(let i=0;i<=32;i++)if(!order.includes(i))order.push(i);
 
 function one(){
   if(token!==calcToken)return;
   let i=order.shift(),v=untime(i/32),B=field(run,m,a,v);
   series[i]={s:v,t:B.f.t,lambda:B.e.f,theta:B.theta,...B.e,cross:B.c.length};
   drawChart();
   if(order.length)setTimeout(one,5);
   else{hints();}
 }
 setTimeout(one,12);
}
function hints(){
 let e=now.e,txt=tr("λ̂ searches the whole surface. Θᵢ fixes the basepoint. ");
 if(m.cyl)txt=tr("Cylinder λ = √(2π/e) ≈ 1.52035. ");
 if(now.c.length)txt=tr("A transverse crossing gives λ ≥ 2. ");
 if(e.edge)txt+=tr("Search boundary reached. ");
 if(now.theta==null)txt+=s===0?tr("Θᵢ is undefined at s = 0."):tr("The scale of Θᵢ is below mesh resolution.");
 let up=0;
 for(let i=1;i<series.length;i++)if(series[i]&&series[i-1]){
   for(let k of ['theta','lambda'])if(series[i][k]!=null&&series[i-1][k]!=null)up=Math.max(up,series[i][k]-series[i-1][k]);
 }
 if(up>.001)txt+=tr("Sampled increase ")+fmt(up)+tr(". Check the mesh.");
 else if(now.theta!=null&&!e.edge)txt+=tr("Select a time on the chart.");
 put('hint',txt);
}
function comparison(){
 let head=[tr("Scale Qᵢ"),tr("Time tᵢ"),tr("Past Lᵢ"),'Qᵢ h','|κθ| / Qᵢ',tr("Slice t(s)"),'Θᵢ(s)','D₄'];
 if(!m.rot)head.splice(4,1);
 if(m.grim)head.push('Eɢ');
 if(m.cyl)head.push(tr("Radius error"));
 let keys=['Q','base','past','mesh',...(m.rot?['az']:[]),'slice','theta','gap',...(m.grim?['grim']:[]),...(m.cyl?['radius']:[])];
 let tbody='';
 rows=[];let prev=null;
 for(let ai of list){
   let F=at(run,m,ai,s),C=F?section(F,ai,m.rot):null,S=C?segments(C):null;
   let D=S&&prev?dist4(prev,S):null,err=null;
   if(m.grim&&S&&s>=-4)err=grimError(S,s);
   if(m.cyl&&S)err=Math.abs(C[0].x[0]+1-Math.sqrt(1-2*s));
   let theta=null; if(F&&s<0){let d=quadrature(F,m.rot),tau=-s/(ai.q*ai.q);if(Math.sqrt(tau)>=1.25*d.g.hmax)theta=Gaussian(d,ai.px,ai.py,tau);}
   let val=[fmt(ai.q,3),fmt(ai.t,7),short(ai.past),fmt(ai.q*ai.h,4)];
   if(m.rot)val.push(fmt(Math.abs(ai.az)/ai.q,5));
   val.push(F?fmt(F.t,7):tr("Out of range"),fmt(theta,5),fmt(D,5));
   if(m.grim||m.cyl)val.push(fmt(err,5));
   tbody+='<tr data-row="'+ai.i+'" class="'+(ai===a?'pick':'')+'"><td><button aria-pressed="'+(ai===a)+'">'+val.shift()+'</button></td>'+val.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
   rows.push({a:ai,F,C,S,D,err,theta});prev=S;
 }
 $('thead').innerHTML='<tr>'+head.map((v,i)=>'<th>'+v+' <button class="infoBtn" data-info="'+keys[i]+'" aria-label="Explain '+v+'">i</button></th>').join('')+'</tr>';
 $('tbody').innerHTML=tbody;
 put('readS','s = '+short(s)+tr(" · Select a row to change basepoint"));
}
function update(){
 if(!a)return;
 comparison();
 now=field(run,m,a,s);
 $('time').value=Math.round(2400*fraction(s));
 $('time').setAttribute('aria-valuetext',short(s));
 put('stamp','s = '+short(s).replace('-','−'));
 put('anchorRead','Qᵢ = '+short(a.q)+'   ·   tᵢ = '+fmt(a.t,7)+'   ·   pᵢ = ('+short(a.px)+', '+short(a.py)+')');
 put('physical','t = '+fmt(now.f.t,7));
 put('crossings',now.c.length+(now.c.length===1?(m.rot?" crossing circle":" crossing line"):m.rot?tr(" crossing circles"):tr(" crossing lines")));
 put('lambda',fmt(now.e.f,5));put('theta',fmt(now.theta,5));
 put('maxcenter','c ≈ ('+short(now.e.a)+', '+short(now.e.b)+')　√τ ≈ '+short(now.e.r));
 analyzeSlice();hints();drawScope();drawWorld();drawChart();compareFine();refreshControls();drawRates();
}
function compareFine(){
 if(!fine){put('refineResult','');return;}
 let b;
 if(m.exact)b=anchors(fine,m)[a.i];
 else {
  let i=0,F=fine.frames,min=Infinity;
  for(let j=0;j<F.length;j++){
    let d=Math.abs(Math.log(F[j].q/a.q))+.05*Math.abs(F[j].t-a.t)/Math.max(a.t,1e-10);
    if(d<min){min=d;i=j;}
  }
  let z=F[i];b={...z,past:z.q**2*z.t};
 }
 if(Math.abs(b.q/a.q-1)>.02||b.past< -s){put('refineResult',tr("The finer run has no matching Qᵢ or lacks the requested history."));return;}
 let P=field(fine,m,b,s),D=dist4(rows[a.i].S,segments(section(P.f,b,m.rot)));
 put('refineResult','N = '+fine.n+tr(" mesh check · Q′ = ")+short(b.q)+'　D₄ = '+fmt(D,5)+'　|Δλ̂| = '+fmt(Math.abs(now.e.f-P.e.f),6));
 now.fine={q:b.q,t:b.t,d:D,e:P.e.f,delta:Math.abs(now.e.f-P.e.f)};
}
let solverRequest=0;
function cancelSolve(){
 solverRequest++;
 if(worker){worker.terminate();worker=null}
 $('busy').hidden=true;
}
function load(model,n,verify=false,onReady){
 cancelSolve();
 const request=solverRequest;
 stop();$('error').hidden=true;$('busy').hidden=false;$('abort').hidden=!m;
 put('progress',(verify?tr("Refine mesh"):tr("Solving MCF"))+' · N = '+n);
 function finish(res){
  $('busy').hidden=true;if(worker){worker.terminate();worker=null;}
  if(res.error){put('error',trError(res.error));$('error').hidden=false;$('model').value=m?.id||'rot';return;}
  if(verify){fine=res;put('refine',tr("Refined to ")+n);$('refine').disabled=true;compareFine();return;}
  m=model;run=res;fine=null;list=anchors(run,m);ang=-.61;tilt=.32;
  if(m.id==='custom'){models.custom=m;if(!$('model').querySelector('option[value=custom]'))$('model').add(new Option(tr("Custom surface"),'custom'));}
  $('model').value=m.id;
  $('refine').disabled=false;put('refine',tr("Refine mesh"));
  $('edit').disabled=!!m.exact;
  setupRunTests();describeRun();
  choose(m.exact?0:list.length-1,true);onReady?.();
 }
 if(model.exact){finish({n,frames:[]});return;}
 function fallback(){setTimeout(()=>{if(request!==solverRequest)return;let r;try{r=simulate(model,n);}catch(e){r={error:e.message};}finish(r);},40);}
 try{
   const src=$('kernel').textContent+'\nonmessage=function(e){try{postMessage(simulate(e.data.model,e.data.n,(steps,q)=>postMessage({steps,q,progress:true})));}catch(err){postMessage({error:err.message});}}';
   let url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
   worker=new Worker(url);URL.revokeObjectURL(url);
   worker.onmessage=({data})=>{
    if(request!==solverRequest)return;
    if(data.progress)put('progress','N = '+n+'　·　'+data.steps+tr(" steps · Q / Q₀ ≈ ")+short(data.q));
    else finish(data);
   };
   worker.onerror=e=>{e.preventDefault();if(request!==solverRequest)return;worker.terminate();worker=null;fallback();};
   worker.postMessage({model,n});
 }catch(e){fallback();}
}
function setTime(v){stop();s=clamp(v,-a.past,0);update();}
$('time').oninput=()=>setTime(untime(+$('time').value/2400));
for(let b of document.querySelectorAll('[data-s]'))b.onclick=()=>setTime(+b.dataset.s);
$('earliest').onclick=()=>setTime(-a.past);
$('play').onclick=()=>{
 if(playing){stop();return;}
 stop();
 if(s>=-.001)s=-Math.min(4,a.past);
 playing=true;put('play',tr("Ⅱ Pause"));
 let pos=fraction(s),last=performance.now();
 function loop(t){
  if(!playing)return;
  if(t-last>42){
    pos=Math.min(1,pos+Math.min(130,t-last)/(Math.log1p(a.past)*2050));last=t;s=untime(pos);update();
    if(pos>=1){stop();return;}
  }
  animId=requestAnimationFrame(loop);
 }
 animId=requestAnimationFrame(loop);
};
$('entropy').onclick=e=>setTime(untime(clamp((e.offsetX-35)/($('entropy').clientWidth-48),0,1)));
$('tbody').onclick=e=>{let tr=e.target.closest('tr');if(tr)choose(+tr.dataset.row);};
function mode(v,b=false){
 $('modeInfo').dataset.info=b?'down':v?'local':'profiles';
 $('modeInfo').setAttribute('aria-label','Explain '+guide[$('modeInfo').dataset.info][0]);
 $('refBox').hidden=v||b;
 $('lawPanel').hidden=v||b;
 space=v;backward=b;$('back').setAttribute('aria-pressed',b);$('plotTitle').innerHTML=v?'Local 3D':b?tr("Blow-down <span class=\"small\"> · M̃ᶦ(s) / √(−s)</span>"):tr("Parabolic blow-up");$('sec').setAttribute('aria-pressed',!v&&!b);$('space').setAttribute('aria-pressed',v);$('scope').classList.toggle('drag',v);drawScope();}
$('back').onclick=()=>{if(s===0)setTime(-1);mode(false,true);};$('sec').onclick=()=>mode(false);$('space').onclick=()=>mode(true);
$('scope').onpointerdown=e=>{if(space){drag=[e.clientX,e.clientY,ang,tilt];$('scope').setPointerCapture(e.pointerId);}};
$('scope').onpointermove=e=>{if(space&&drag){ang=drag[2]+.012*(e.clientX-drag[0]);tilt=clamp(drag[3]-.012*(e.clientY-drag[1]),-1.55,1.55);drawScope();}};
$('scope').onlostpointercapture=()=>drag=null;
$('scope').onpointerup=()=>drag=null;
$('refine').onclick=()=>load(m,run.n*2,true);
$('abort').onclick=()=>{cancelSolve();$('model').value=m.id;};
function init(id){load({...models[id],id},id==='multi'?640:id==='oval'?768:id==='custom'?512:256);}
for(let id of ['rot','eight','multi','torus','circle','oval'])$('model').add(new Option(modelName(id),id));
$('model').onchange=()=>init($('model').value);
function modal(id){tour.pause();familyView.stop();pauseLecture();stop();$(id).showModal();$(id).scrollTop=0;}
$('help').onclick=()=>openNotes(familyView.visible()?6:researchActive?2:tour.guided()&&tour.index()===1?0:tour.guided()&&tour.index()===3?5:0);$('def').onclick=()=>openNotes(3);

for(let el of document.querySelectorAll('.close'))el.onclick=()=>el.closest('dialog').close();
$('edit').onclick=()=>{
 modal('editor');$('x').value=m.x;$('y').value=m.y;$('kind').value=m.rot?'rot':'prod';$('kind').onchange();put('bad','');
};
$('kind').onchange=()=>{let r=$('kind').value==='rot';put('xl',r?'z(u)':'x(u)');put('yl',r?'r(u)':'y(u)');};
$('eg').onclick=()=>{$('x').value='2sin(u)';$('y').value=($('kind').value==='rot'?'2+':'')+'.62sin(2u)+.15cos(u)';};
$('apply').onclick=()=>{
 let v={id:'custom',name:tr("Custom surface"),x:$('x').value,y:$('y').value,rot:$('kind').value==='rot'};
 try{input(v,512);}catch(e){put('bad',trError(e.message));return;}
 $('editor').close();load(v,512);
};
new ResizeObserver(()=>{if(now&&researchActive){drawScope();drawWorld();drawChart();drawRates();}}).observe(document.querySelector('.board'));


function describeRun(){let n=run.n;
  let eq=m.exact?'cos y = exp(t) cosh x　× ℝ':(m.rot?'z = ':'x = ')+m.x+(m.rot?'   r = ':'   y = ')+m.y+(m.rot?'':'　× ℝ');
  showEquation(m,eq);$('equation').title=eq;
  window.showPrompt?.(m.id);
  put('runInfo',m.exact?tr("Exact ancient solution × ℝ · N = ")+n+tr(" · Display starts at t = −32"):(m.rot?tr("Rotational MCF"):tr("Curve shortening × ℝ"))+'　·　N = '+n+'　·　'+run.frames.length+tr(" forward snapshots · ")+tr(run.reason)+(run.noGrowth?tr(" · No sustained curvature growth"):''));
  put('tableNote',tr("Lᵢ is the length of the recorded past in rescaled time. Smaller Qᵢ h means finer sampling at the curvature scale. D₄ compares consecutive profiles inside radius 4. ")+(m.grim?tr("Eɢ measures one-way distance from the central grim reaper arc to the profile for −4 ≤ s ≤ 0. "):'')+tr("A dash means no comparison is available."));
  $('scaleName').innerHTML=m.exact?tr("Base time <i>tᵢ</i>"):tr("Base scale <i>Qᵢ</i>");
}

let result=null,idx=0,yaw=-.53,pitch=.15,vectors=false,selection=0,gesture=null,playId=null,frameStart=0,playFrom=0,hit,meshBusy=false;
const globe=$('globe'), layer=document.createElement('canvas'),brush=layer.getContext('2d');
let zbuffer,idbuffer,rect,xyz,visual,light,color,surfaceImage;
function drawMesh(){
 if(!result||researchActive||$('intro').hidden)return;
 const {T,n,frames}=result,F=frames[idx],{P,N,H}=F;
 let C=canvas('globe');if(!C)return;
 let {c,w,h}=C;
 const quality=Math.min(2,1250/w,950/h),W=Math.round(w*quality),B=Math.round(h*quality);
 const size=W*B,sc=Math.min(W/3.47,B/3.47),cx=W*.5,cy=B*.5;
 if(!zbuffer||W!==layer.width||B!==layer.height){
   layer.width=W;layer.height=B;surfaceImage=brush.createImageData(W,B);
   zbuffer=new Float32Array(size);idbuffer=new Int32Array(size);
   xyz=new Float32Array(3*n);visual=new Float32Array(3*n);color=new Float32Array(3*n);
 }
 zbuffer.fill(-1e9);idbuffer.fill(-1);const pix=surfaceImage.data;pix.fill(0);
 let sa=Math.sin(yaw),ca=Math.cos(yaw),sb=Math.sin(pitch),cb=Math.cos(pitch);
 for(let j=0;j<n;j++){
   let i=3*j;
   for(let k=0;k<2;k++){
     let D=k?N:P,Y=k?visual:xyz;
     let x=ca*D[i]+sa*D[i+2],v=-sa*D[i]+ca*D[i+2];
     let y=cb*D[i+1]-sb*v,z=sb*D[i+1]+cb*v;
     Y[i]=k?x:cx+sc*x;Y[i+1]=k?y:cy-sc*y;Y[i+2]=z;
   }
   let x=visual[i],y=visual[i+1],z=visual[i+2];
   // The sign encodes inward and outward motion; highlights encode lighting only.
   let l=Math.max(0,-.47*x+.68*y+.56*z),rim=(1-Math.max(0,z))**3;
   let spec=54*Math.pow(Math.max(0,-.268*x+.387*y+.882*z),25);
   let shadow=.31+.67*l+.10*Math.max(0,x*.6-y*.5+z*.4);
   let u=clamp(.5+H[j]*1.3,0,1),hi=spec+rim*22;
   color[i]=(52+211*u)*shadow+hi+rim*9;
   color[i+1]=(208-53*u)*shadow+hi+rim*22;
   color[i+2]=(199-114*u)*shadow+hi+rim*31;
 }
 for(let k=0;k<T.length;k+=3){
    let i=3*T[k],j=3*T[k+1],l=3*T[k+2];
    let x=xyz[i],y=xyz[i+1],xx=xyz[j],yy=xyz[j+1],u=xyz[l],v=xyz[l+1];
    let a=xx-x,b=yy-y,d=u-x,e=v-y,det=a*e-b*d;
    if(det>=-1e-7)continue;
    let lo=Math.max(0,Math.ceil(Math.min(x,xx,u))),hi=Math.min(W-1,Math.floor(Math.max(x,xx,u)));
    let bottom=Math.max(0,Math.ceil(Math.min(y,yy,v))),top=Math.min(B-1,Math.floor(Math.max(y,yy,v)));
    let iz=1/det,dx=e*iz,dy=-b*iz;
    for(let Y=bottom;Y<=top;Y++){
      let m1=((lo-x)*e-(Y-y)*d)*iz,m2=(a*(Y-y)-b*(lo-x))*iz,q=Y*W+lo;
      for(let X=lo;X<=hi;X++,m1+=dx,m2+=dy,q++){
        let m0=1-m1-m2;
        if(m0< -1e-6||m1< -1e-6||m2< -1e-6)continue;
        let z=m0*xyz[i+2]+m1*xyz[j+2]+m2*xyz[l+2];
        if(z<=zbuffer[q])continue;
        zbuffer[q]=z;idbuffer[q]=(m0>=m1&&m0>=m2?i:m1>=m2?j:l)/3;
        for(let r=0;r<3;r++)pix[4*q+r]=(m0*color[i+r]+m1*color[j+r]+m2*color[l+r]);
        pix[4*q+3]=255;
      }
    }
 }
 brush.putImageData(surfaceImage,0,0);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(layer,0,0,w,h);
 hit=(x,y)=>idbuffer[Math.round(y*B/h)*W+Math.round(x*W/w)];
 // H in the kernel is the signed normal speed, i.e. minus the scalar
 // curvature in the notes. Rotate the full vector before projecting it.
 function arrow(j,selected=false){
  const p=3*j,X=xyz[p]*w/W,Y=xyz[p+1]*h/B;
  const q=Math.round(xyz[p+1])*W+Math.round(xyz[p]);
  if(visual[p+2]<=0 || xyz[p+2]<zbuffer[q]-.032)return false;
  const dx=visual[p]*H[j]*.048*sc*w/W,dy=-visual[p+1]*H[j]*.048*sc*h/B;
  const len=Math.hypot(dx,dy),tip=Math.min(len*.43,selected?8:5.2);
  if(len>(selected?3:5)){
   const ink=selected?'#fff':H[j]>0?'#ffbc63':'#a5fff6';
   c.save();c.translate(X,Y);c.rotate(Math.atan2(dy,dx));
   c.lineCap='round';c.lineJoin='round';
   c.beginPath();c.moveTo(0,0);c.lineTo(len,0);
   c.moveTo(len-tip,-.6*tip);c.lineTo(len,0);c.lineTo(len-tip,.6*tip);
   c.lineWidth=selected?5:3.7;c.strokeStyle='#092431e8';c.stroke();
   c.lineWidth=selected?2.35:1.65;c.strokeStyle=ink;c.stroke();c.restore();
  }
  if(selected)dot(c,X,Y,4.5,'#092d3a','white');
  return true
 }
 // The first 162 vertex IDs form a stable coarse icosphere sample.
 if(vectors)for(let j=0;j<Math.min(162,n);j++)if(j!==selection)arrow(j);
 const front=arrow(selection,true);
 let r=H[selection],col=r>0?'#ab4e26':'#006e65';
 put('pointH',(-r).toFixed(3));
 put('tourPoint','Speed '+Math.abs(r).toFixed(2)+' · '+(Math.abs(r)<.0005?'nearly stationary':r>0?'moving outward':'moving inward')+(front?'':' · hidden'));
 put('pointDirection',(Math.abs(r)<.0005?'Nearly stationary':r>0?'Outward':'Inward')+(front?'':' · hidden'));
 $('pointDirection').style.color=col;
}
function plotArea(){
 let G=canvas('areaPlot');if(!G||!result)return;
 let {w,h,c}=G,F=result.frames;
 let X=i=>30+i*(w-42)/(F.length-1),Y=v=>9+(20-v)*(h-33)/20;
 for(let v of [0,5,10,15,20]){label(c,String(v),21,Y(v),'#5e747d','right');line(c,X(0),Y(v),X(200),Y(v),'#dee7e6');}
 for(let i of [0,50,100,150,200])label(c,i?(i/1000).toFixed(2):'0',X(i),h-8,'#5e747d',i===200?'right':'center');
 label(c,'t',w-1,h-8,'#486568','right');
 c.beginPath();for(let i=0;i<=200;i++)c.lineTo(X(i),Y(F[i].area));c.lineWidth=1.6;c.strokeStyle='#87ada5';c.setLineDash([4,5]);c.stroke();c.setLineDash([]);
 let A=X(idx),b=Y(F[idx].area);
 c.beginPath();for(let i=0;i<=idx;i++)c.lineTo(X(i),Y(F[i].area));c.lineWidth=2.8;c.strokeStyle='#00806f';c.stroke();
 c.lineTo(A,Y(0));c.lineTo(30,Y(0));c.closePath();let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#07917c33');grad.addColorStop(1,'#07917c02');c.fillStyle=grad;c.fill();
 line(c,A,b,A,Y(0),'#a1b8b8',1,[2,3]);dot(c,A,b,4.7,'#006e65','white');
}
function refreshIntro(){
 if(!result||researchActive||$('intro').hidden)return;
 const F=result.frames[idx];$('meshTime').value=idx;
 put('meshT','t = '+F.t.toFixed(3));put('areaNow',F.area.toFixed(3));
 put('areaDiff',(100*(F.area/result.area0-1)).toFixed(1)+'%');
 put('goMesh',playId!==null?'Ⅱ Pause':idx===200?'▶ Replay':'▶ Play');
 put('tourArea',F.area.toFixed(2));put('tourDrop',(100*(F.area/result.area0-1)).toFixed(1)+'%');
 drawMesh();plotArea();
}
function pauseLecture(){
 if(playId!==null){cancelAnimationFrame(playId);playId=null;}
 put('goMesh',idx===200?'▶ Replay':'▶ Play');
}
function seek(v){if(!result)return;pauseLecture();idx=clamp(Math.round(v),0,200);refreshIntro();}
function startLecture(){
 if(!result)return;
 if(playId!==null){pauseLecture();return;}
 if(idx>=200)idx=0;
 playFrom=idx;frameStart=performance.now();
 function go(t){
  let next=Math.min(200,playFrom+Math.floor((t-frameStart)/71));
  if(next!==idx){idx=next;refreshIntro();}
  if(idx>=200){pauseLecture();return;}
  playId=requestAnimationFrame(go);
 }
 playId=requestAnimationFrame(go);refreshIntro();
}
$('goMesh').onclick=startLecture;$('meshTime').oninput=()=>seek(+$('meshTime').value);$('rewind').onclick=()=>seek(0);
$('areaPlot').onclick=e=>seek((e.offsetX-30)*200/($('areaPlot').clientWidth-42));
function showVectors(on){
 vectors=on;$('fieldToggle').setAttribute('aria-pressed',on);
 document.querySelector('.legend3 .gesture').textContent=on?'Arrows show velocity in the view plane':'Drag to rotate · Click a point to see its speed';
 drawMesh()
}
$('fieldToggle').onclick=()=>showVectors(!vectors);
$('resetView').onclick=()=>{yaw=-.53;pitch=.15;if(result)selection=result.startPoint;drawMesh();};
globe.onpointerdown=e=>{if(!result)return;gesture=[e.clientX,e.clientY,yaw,pitch,false];globe.setPointerCapture(e.pointerId);};
globe.onpointermove=e=>{if(!gesture)return;let dx=e.clientX-gesture[0],dy=e.clientY-gesture[1];if(Math.hypot(dx,dy)>3)gesture[4]=true;if(!gesture[4])return;yaw=gesture[2]+dx*.009;pitch=clamp(gesture[3]+dy*.009,-1.56,1.56);drawMesh();};
globe.onpointerup=e=>{if(gesture&&!gesture[4]){let j=hit(e.offsetX,e.offsetY);if(j>=0){selection=j;drawMesh();}}gesture=null;};
globe.onlostpointercapture=()=>gesture=null;
new ResizeObserver(()=>{if(result&&!researchActive){drawMesh();plotArea();}}).observe(globe);
function computeMesh(){
 let w=null,local=false;
 function accept(res){
   if(w){w.terminate();w=null;}
   result=res;let H=result.frames[0].H;
   let p=0;for(let i=1;i<H.length;i++)if(H[i]>H[p])p=i;
   selection=result.startPoint=p;
   $('meshLoading').hidden=true;$('goMesh').disabled=false;refreshIntro();
 }
 function fallback(){if(local)return;local=true;setTimeout(()=>{try{accept(meshFlow());}catch(e){put('solveTxt','Solver failed. Please reload.');}},30);}
 try{
  let code=$('meshKernel').textContent+'\nself.onmessage=()=>{const r=meshFlow();postMessage(r,[r.T.buffer,...r.frames.flatMap(f=>[f.P.buffer,f.N.buffer,f.H.buffer])]);};';
  let u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  w=new Worker(u);URL.revokeObjectURL(u);w.onmessage=e=>accept(e.data);w.onerror=e=>{e.preventDefault();w.terminate();w=null;fallback();};w.postMessage(1);
 }catch(e){fallback();}
}
function switchDemo(research){
 familyView.hide();
 stop();pauseLecture();researchActive=research;
 $('research').hidden=!research;$('intro').hidden=research;
 $('introNav').setAttribute('aria-pressed',!research);$('researchNav').setAttribute('aria-pressed',research);
 if(research){if(!run)init('rot');else update();}
 else refreshIntro();
}
$('introNav').onclick=()=>switchDemo(false);$('researchNav').onclick=()=>switchDemo(true);
function selectPage(i,reset=true){
 let pages=document.querySelectorAll('#pages article'),tabs=document.querySelectorAll('.notebar button');
 page=clamp(i,0,pages.length-1);
 const position=[...tabs].findIndex(el=>+el.dataset.index===page);
 pages.forEach((el,k)=>el.hidden=k!==position);
 tabs.forEach((el,k)=>el.setAttribute('aria-pressed',k===position));
 $('prevNote').disabled=position===0;$('nextNote').disabled=position===pages.length-1;
 put('methodCount',(position+1)+' / '+pages.length);
 if(reset)$('pages').scrollTop=0;
 let tab=tabs[position],bar=tab.parentElement;bar.scrollLeft=tab.offsetLeft-bar.offsetLeft-(bar.clientWidth-tab.offsetWidth)/2;
}
function openNotes(i){modal('methods');selectPage(i);}
function stepPage(d){
 const b=document.querySelector('.notebar button[aria-pressed=true]');
 (d>0?b?.nextElementSibling:b?.previousElementSibling)?.click()
}
$('prevNote').onclick=()=>stepPage(-1);$('nextNote').onclick=()=>stepPage(1);
$('velNotes').onclick=()=>openNotes(0);$('areaNotes').onclick=()=>openNotes(1);
document.addEventListener('keydown',e=>{
 if($('quantity').open||$('studio').open||$('draft').open)return;
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if($('methods').open){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepPage(e.key==='ArrowRight'?1:-1);}
  return;
 }
 if($('editor').open||!$('busy').hidden||e.target.tagName==='SELECT')return;
 if(tour.inTalk()&&!familyView.visible()){
  if(tour.index()===1&&e.code==='Space'&&!e.target.matches('button,input')){e.preventDefault();if(!e.repeat)tour.play()}
  return
 }
 if(familyView.visible()){familyView.key(e);return}
 if(e.code==='Space'){
   if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!['goMesh','play'].includes(e.target.id))return;
   e.preventDefault();if(!e.repeat){if(researchActive)$('play').click();else startLecture();}
 }
 if(!researchActive&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();seek(idx+(e.key==='ArrowRight'?1:-1));
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){familyView.stop();stop();pauseLecture();}});
setupResearch();setupTests();
computeMesh();
