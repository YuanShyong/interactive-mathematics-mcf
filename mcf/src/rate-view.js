Object.assign(guide,{
 reference:['Reference solitons',texLaw`|\widetilde A|(0,0)=1,\qquad r_{\rm cyl}=\sqrt{1-2s},\quad r_{\rm sph}=\sqrt{2-4s}`,
 'The white dashed section goes through the origin at s = 0. Its outward axis is fixed by the sampled profile normal opposite the bending direction at the base tip. The cylinder and sphere centers are one and √2 units behind that tip.',
 'The grim reaper travels inward at speed 1. The bowl travels at √2 because both tip curvatures are 1/√2. Compare the same reference at several times, especially −4, −1 and 0.',
 'This registration uses the generating curve at the base time. It can be unsuitable at a neck or if the peak jumps. The bowl uses the radial graph ODE up to unit-speed radius 32 and is displayed for s ≥ −64.'],
 shape:['Section gap',texLaw`\max_{x\in\Gamma_{\rm ref}\cap B_4}\operatorname{dist}(x,\Gamma_s)`,
 'The largest sampled distance from the selected reference section inside radius four to the measured polyline, in rescaled coordinates.',
 'This tests the chosen model at a fixed position and orientation. Compare the selected model at more than one s.',
 'Extra sheets and differences normal to the section can go undetected. A dash can mean that the reference misses B₄. The separate Eɢ column always uses the horizontal grim reaper.'],
 law:['Reference equation defect',texLaw`\left(\frac{\int_{M\cap B_4} e^2\,d\mu}{\int_{M\cap B_4}d\mu}\right)^{1/2}`,
 'For a translator, e is the normal component of H⃗ − V at the prescribed velocity. For a shrinker it is the normal component of H⃗ + (Y − c)/(1−2s), using its fixed center c and extinction time 1/2 in rescaled units.',
 'The computation weights by surface area, including all local sheets. The straight direction is integrated exactly on products. On rotating surfaces 24 midpoint angles per half arc represent each ring inside the ball.',
 'A common motion law can admit many solutions. This test alone cannot select a unique model. Coarse mesh spacing, interpolation and small intersections with B₄ affect accuracy.'],
 fit:['Best instantaneous translation',texLaw`\min_{V\in\mathbb R^3}\left(\frac{1}{|S|}\int_S|\vec H-V^\perp|^2\,d\mu\right)^{1/2},\quad S=\widetilde M_s^{\,i}\cap B_4`,
 'The displayed quantity is the area-normalized root mean square after fitting a constant velocity on this single slice. Reflection symmetry lets us set the third component to zero. A tangential component may be undetermined.',
 'Compare the residual and the fitted velocity across several s. A translator should admit one velocity throughout. A small residual with speed near zero may indicate a nearly static patch.',
 'Nearly parallel normals make the fit ill-conditioned. We discard eigenvalues below 10⁻⁹ times the sampled area. Independent fits at separate times do not prove translating motion.'],
 projection:['Where T comes from',texLaw`Q_{\max}(t)^{-2}\approx b(\widehat T-t)`,
 'The cylinder has T = 1/2 and the Angenent oval has T = 0. Otherwise a line is fitted to inverse squared peak curvature over the tail beginning near one half of the final peak. Its zero is the extrapolated time.',
 'The shaded band varies the start of the fit from one third to two thirds of the final peak. It measures sensitivity to that choice. A marker on each graph identifies the selected base time tᵢ.',
 'Linear extrapolation favors Type I behavior. A stable fit does not justify the ansatz. The band is not a confidence interval. No extrapolation is shown for weak growth, poor resolution, short or unstable fits. The final solver time is never used as T.'],
 growth:['Peak curvature history',texLaw`Q_{\max}(t)=\max_{M_t}|A|,\quad x=-\log(T-t),\quad y=\log Q_{\max}`,
 'Each numerical frame supplies one peak. The exact oval is sampled on a logarithmic time grid. This history covers the run, independent of the slice slider.',
 'Dots mark selectable base times. The dashed line has slope 1/2 and passes through the last point. Parallel growth is consistent with a power law of exponent 1/2 over this interval.',
 'Changing T changes the horizontal coordinate. If no credible estimate is available, the plot uses physical time and hides the guide. A finite interval cannot determine the singularity type.'],
 rate:['Normalized peak curvature',texLaw`\mathcal R(t)=(T-t)\,Q_{\max}(t)^2`,
 'At finite singular time T, Type I means this quantity remains bounded near T. Type II means its limsup is infinite. In the absence of T the right chart shows adjacent secants instead.',
 'The round cylinder and round sphere both yield 1/2 in the norm of the second fundamental form. Examine the trend near the right end and compare the uncertainty band when T is estimated.',
 'A finite increase or plateau cannot establish either class. The fitted time uses the same observations as this plot, so also inspect the T-free statistic.'],
 secant:['A comparison without T',texLaw`B_i=\frac{t_i-t_{i-1}}{Q_{i-1}^{-2}-Q_i^{-2}}`,
 'The inverse magnitude of a secant slope of Q⁻² between adjacent increasing base curvatures. It is independent of any singular time estimate.',
 'If Q² = C/(T−t) throughout the interval then Bᵢ = C. Compare later pairs with earlier pairs. The shrinking cylinder gives 1/2.',
 'Pairs with at most 1% growth or nonincreasing times are omitted. Small differences amplify noise. This local statistic does not classify the singularity.']
});
let localTest=null,rateRun=null;
function defaultReference(){return m.cyl||m.id==='torus'?'cylinder':m.grim?'grim':'none'}
function setupRunTests(){
 $('reference').value=defaultReference();
 rateRun=Diagnostics.rates(run,m);
 rateRun.sec=list.map((v,i)=>Diagnostics.secant(list[i-1],v));
 for(const b of [$('ratePanel'),$('lawPanel')])b.open=false;
}
function analyzeSlice(){
 const key=$('reference').value,dir=Diagnostics.axis(a);
 const points=Diagnostics.reference(key,s,dir);
 const P=Diagnostics.samples(now.d,a);
 const r=Diagnostics.residual(P,key,s,dir);
 const gap=Diagnostics.profileGap(points,rows[a.i].S);
 localTest={key,dir,points,gap,r};
 const shrinking=key==='sphere'||key==='cylinder',none=key==='none';
 const show=x=>fmt(x,5);
 put('lawBrief',none?'Choose a reference in Profiles · Best translation '+show(r?.fit):Diagnostics.labels[key]+' · Gap '+show(gap)+' · Equation RMS '+show(r?.law));
 put('refGap',show(gap));put('refLaw',show(r?.law));put('fitError',show(r?.fit));
 put('lawName',(none?'Reference':shrinking?'Shrinker':'Translator')+' defect');
 const q=key==='sphere'||key==='bowl'?Math.SQRT2:1;
 const vec=(x,y)=>'('+fmt(x,3)+', '+fmt(y,3)+', 0)';
 put('lawExplain',none?'Choose a soliton to test its motion law.':(shrinking?'Fixed center c = ':'Fixed velocity V = ')+vec(-q*dir[0],-q*dir[1])+(shrinking?' and rescaled extinction at ½.':'.'));
 put('fitV',r?'Fitted V = '+vec(r.vx,r.vy)+(r.rank<2?' · Poorly constrained.':' · One slice only.'):'Insufficient surface inside B₄.');
 let foot='Both defects are area-weighted RMS values on the rescaled surface inside B₄. Check other times and refine the mesh before interpreting small errors.';
 if(!r||!points&&!none)foot=!r?'Too few surface samples in B₄. Move closer to s = 0.':'The numerical bowl profile is displayed from s = −64. Its motion law can still be tested.';
 else if(now.d.g.hmax*a.q>.22)foot='Coarse slice in blow-up units. Qᵢh exceeds 0.22 here. Interpret these estimates with caution.';
 put('lawCaution',foot);
 const {T,lo,hi,exact}=rateRun,ok=Number.isFinite(T);
 const prec=x=>Number(x.toPrecision(8)).toString();
 const tag=exact?'Known T = '+prec(T):ok?'Extrapolated T̂ ≈ '+prec(T):'Singular time unavailable';
 $('ratePanel').dataset.state=exact?'exact':ok?'estimate':'unavailable';
 put('rateBrief',tag+(ok?' · '+(exact?'(T − tᵢ)':'(T̂ − tᵢ)')+'Qᵢ² = '+short((T-a.t)*a.q*a.q):' · T-free comparison'));
 put('rateStatus',tag);
 put('fitRange',exact?'Analytic extinction time · '+m.name:ok?'Tail fits span '+prec(lo)+' to '+prec(hi)+' · Model-dependent estimate':'The recorded tail does not support a stable fit. Only measured quantities are shown.');
 put('rateTitle',ok?'Normalized curvature':'T-free secants');
 put('peakValue','Qᵢ = '+short(a.q));
 put('rateValue',ok?'ℛᵢ = '+fmt((T-a.t)*a.q*a.q,5):'Bᵢ = '+fmt(rateRun.sec[a.i],5));
 put('growthKey',ok?'Dashed line · slope ½ through the final point. Select a dot to change base time.':'Select a dot to change base time. The horizontal axis is physical time.');
 put('rateKey',ok?(exact?'Dashed line · cylinder benchmark ½.':'Band · varying the fit window at the same physical times. Dashed line · cylinder ½.'):'Each point compares adjacent increasing base curvatures.');
 put('secant','T-free Bᵢ = '+fmt(rateRun.sec[a.i],5));
 put('rateCaution',exact?'These readings refer to the selected base tᵢ, independent of playback in s.':ok?'The linear fit favors Type I scaling. Compare the T-free statistic. A finite plot cannot determine Type I or II.':'No solver stop time is substituted for T.');
}
function ratePlot(id,data,markers,xTitle,yTitle,guideLine,band){
 const ctx=canvas(id);if(!ctx)return;
 const {c,w,h}=ctx,l=58,r=w-18,top=30,b=h-42;
 if(!data.length){label(c,'No increasing pairs',w/2,h/2,'#5c7278','center');$(id).onclick=null;return}
 let min=Math.min(...data.map(p=>p[0])),max=Math.max(...data.map(p=>p[0]));
 if(max-min<1e-14){min-=.5;max+=.5}
 let values=[...data,...guideLine,...band].map(p=>p[1]);
 let low=Math.min(...values),high=Math.max(...values),pad=Math.max(.035,.1*(high-low));
 low-=pad;high+=pad;
 if(id==='normalized')low=Math.max(0,low);
 const X=x=>l+(r-l)*(x-min)/(max-min),Y=y=>b-(b-top)*(y-low)/(high-low);
 const ink='#45636e',accent='#007c71',muted='#dce6e5';
 label(c,yTitle,l,11,ink);label(c,xTitle,(l+r)/2,h-8,ink,'center');
 for(let j=0;j<=4;j++){
  const v=low+(high-low)*j/4,y=Y(v);
  line(c,l,y,r,y,muted);label(c,qlabel(v),l-6,y,ink,'right');
 }
 let n=w<370?2:4;
 for(let j=0;j<=n;j++){
  const x=min+(max-min)*j/n;
  label(c,qlabel(x),X(x),b+13,ink,j===n?'right':j===0?'left':'center');
 }
 if(band.length){
  c.beginPath();for(const [x,y] of band)c.lineTo(X(x),Y(y));
  c.closePath();c.fillStyle='#df874949';c.fill();
 }
 if(guideLine.length){
  const [[x,y],[u,v]]=guideLine;
  line(c,X(x),Y(y),X(u),Y(v),'#a76136',1.7,[5,4]);
 }
 c.beginPath();for(const [x,y] of data)c.lineTo(X(x),Y(y));
 c.strokeStyle=accent;c.lineWidth=2.3;c.stroke();
 const selected=markers.find(p=>p[2]===a.i);
 if(selected)line(c,X(selected[0]),top,X(selected[0]),b,'#b66036',1,[3,4]);
 for(const [x,y,i] of markers)dot(c,X(x),Y(y),i===a.i?5.6:3.7,i===a.i?'#c35725':accent,'white');
 $(id).onclick=event=>{
  let best=Infinity,index;
  for(const [x,y,i] of markers){
   const d=Math.hypot(event.offsetX-X(x),event.offsetY-Y(y));
   if(d<best){best=d;index=i}
  }
  if(best<30)choose(index);
 };
}
function drawRates(){
 if(!$('ratePanel').open||!rateRun||!researchActive)return;
 const {f,T,lo,hi,exact,sec}=rateRun,ok=Number.isFinite(T);
 const X=v=>ok?-Math.log(T-v.t):v.t;
 const peak=v=>[X(v),Math.log(v.q)],norm=(v,time=T)=>[X(v),(time-v.t)*v.q*v.q];
 const first=f[0],last=f.at(-1),end=peak(last);
 const xLabel=ok?(exact?'−log(T − t)':'−log(T̂ − t)'):'Physical time t';
 const slope=ok?[[X(first),end[1]+.5*(X(first)-end[0])],end]:[];
 ratePlot('growth',f.map(peak),list.map(v=>[...peak(v),v.i]),xLabel,'log max |A|',slope,[]);
 if(ok){
  const band=exact?[]:f.map(v=>norm(v,lo)).concat(f.map(v=>norm(v,hi)).reverse());
  ratePlot('normalized',f.map(v=>norm(v)),list.map(v=>[...norm(v),v.i]),xLabel,
   (exact?'(T − t)':'(T̂ − t)')+' max |A|²',[[X(first),.5],[X(last),.5]],band);
 }else{
  const pairs=list.filter(v=>Number.isFinite(sec[v.i])).map(v=>[v.i+1,sec[v.i],v.i]);
  ratePlot('normalized',pairs,pairs,'Base index i','Bᵢ',[],[]);
 }
}
function setupTests(){
 const el=$('reference');
 for(const [k,name] of Object.entries(Diagnostics.labels))el.add(new Option(name,k));
 el.onchange=()=>{stop();analyzeSlice();drawScope()};
 $('ratePanel').ontoggle=drawRates;
 $('growthNotes').onclick=()=>openNotes(7);
 $('lawNotes').onclick=()=>{
  openNotes(7);
  const heading=$('pages').children[7].querySelectorAll('h4')[1];
  if(heading)heading.scrollIntoView({block:'start'});
 };
}
