// Explanations live outside the editable document so every reading keeps its units.
const texLaw=String.raw;
const guide={
 guide:['Reading a curvature blow-up',texLaw`\widetilde M_s^{\,i}=Q_i(M_{t_i+s/Q_i^2}-p_i)`,
 '1 · Choose a flow. The orange point stays fixed in the original coordinates and becomes the origin of the rescaled plot.',
 '2 · Select a base scale. 3 · Play scales at s = −1 to compare the shapes. Play time to follow just one of them. Start with the shrinking cylinder and check that its profiles coincide.',
 'The physical time changes when you switch scales. The largest displayed curvature is a regular sample. It does not identify the singular time.'],
 Q:['Curvature scale',texLaw`Q_i=|A|(p_i,t_i),\qquad |\widetilde A|(0,0)=1`,
 'Each button picks a recorded time and a point of peak curvature. Lengths are multiplied by Qᵢ. The oval buttons show base times because its past tip curvature changes very little.',
 'Compare the cyan profiles at a common s. Each step selects a new spacetime point. Look at the orange point on the left to check which tip you follow.',
 'Equal peaks may switch branches. A larger Qᵢ need not mean a better resolved surface.'],
 point:['Basepoint and base time',texLaw`p_i\in M_{t_i},\qquad t(0)=t_i`,
 'The orange dot marks the selected high-curvature point at the base time. Its circle has radius 4/Qᵢ. The dashed orange profile marks the base slice while the dark curve moves.',
 'At s = 0 the dot lies on the surface. Rewind time and the earlier profile can move away from it.',
 'Each base time is regular. The point stays fixed for a whole movie and may be away from the singular set.'],
 base:['Base time',texLaw`t_i=t(0)`,'The original time of the selected curvature peak.','Select a row to change the anchor of the movie.','This is a regular time, distinct from a singular time T.'],
 playtime:['Rescaled time',texLaw`s=Q_i^2(t-t_i)\le 0`,'One rescaled time unit represents 1/Qᵢ² units of physical time.','Rewind to −4, then play toward s = 0. The slider uses log(1−s).','Playback speed varies in s. Do not measure physical velocity by the animation speed.'],
 playback:['Two ways to play',texLaw`i\ \mathrm{fixed}:\ s\nearrow 0\quad\big|\quad s\ \mathrm{fixed}:\ i=1,2,\ldots`,
 'Play time holds the basepoint and scale fixed. Play scales holds s fixed and steps through the available basepoints in chronological order.',
 'Try Play scales at −1. Compare the selected profile with the previous ones. Then use Play time on one scale. Starting at zero replays the last four rescaled units when available.',
 'A scale with insufficient past is skipped. Selecting it manually moves s to its earliest available slice. The two movies cannot run together.'],
 slice:['Physical time',texLaw`t(s)=t_i+s/Q_i^2`,'The time shown in the original profile. Both panels use this same slice.','Compare rows with different t(s) and a common s.','Intermediate slices use time interpolation in the numerical runs.'],
 past:['Recorded past',texLaw`L_i=Q_i^2(t_i-t_{\rm start})`,'The available rescaled interval is [−Lᵢ, 0].','Larger Lᵢ permits longer comparisons. Use Earliest to see the first available slice.','The oval display starts at −32. A growing window alone does not imply Type II behavior.'],
 profiles:['Rescaled profiles',texLaw`Y=Q_i(X-p_i)`,'The cyan curve is the selected scale. Orange and violet show the first and middle available earlier comparisons at this s.','Look for agreement on bounded regions over several times. For a surface of revolution the section includes both sides of the axis.','Coincident sections can hide extra sheets or different curvatures. The plot adjusts its range with s.'],
 down:['Blow-down',texLaw`R^{-1}\widetilde M^{\,i}_{-R^2},\quad R=\sqrt{-s}`,'Compare radii R/4, R/2 and R for one basepoint.','Use a large negative s and inspect the three curves. For the ancient limit, compare increasing i at fixed R before increasing R.','The oldest slices can reflect the initial data. The scale is undefined at s = 0.'],
 local:['Local surface',texLaw`Y=Q_i(X-p_i)`,'The section generates a surface by rotation or translation along a line. The display shows a bounded patch.','Drag to rotate. The orange dot is the origin. The white trace follows the central section.','The clipping sphere and shading are display choices. An empty patch can mean that the surface has left the window.'],
 center:['Gaussian center',texLaw`c,\quad 2\sqrt{\tau}`,'The green cross and circle show a candidate center and twice the Gaussian length scale for the entropy search.','Compare this center with the orange basepoint. A crossing can attract the maximum away from the tip.','The search is finite and the optimum can be nonunique. A center outside the plotted section may be labelled near its edge.'],
 lambda:['Estimated entropy',texLaw`\widehat\lambda\approx\sup_{c,\tau>0}F_{c,\tau}(M_t)`,'The solid line estimates the largest Gaussian area over centers and scales for the whole surface.','The shrinking cylinder gives about 1.52035. At a transverse double point the true entropy is at least two.','Inspect the search bounds and mesh if the estimate increases. The plot samples finitely many times.'],
 theta:['Fixed Gaussian area',texLaw`\Theta_i(s)=F_{0,-s}(\widetilde M_s^{\,i}),\quad s<0`,'The dashed line uses one fixed spacetime center. Its Gaussian width changes with the time left until the base slice.','It should be nonincreasing toward s = 0 and approach 1 at a regular single sheet.','No value is displayed at zero or below the resolution of the mesh. This is not density at a known singular time.'],
 mesh:['Mesh resolution',texLaw`Q_i h,\quad N\longrightarrow 2N`,'h is a mesh spacing at the base time. Qᵢh expresses it in rescaled coordinates. N counts profile samples.','Smaller is finer. Refine mesh reruns the solver and compares near the same Qᵢ, at the same s, with each run’s own basepoint. For the exact oval only the sampling changes.','A coarse–fine gap and an adjacent-scale gap answer different questions. Branch changes or mismatched scales can invalidate the comparison.'],
 az:['Azimuthal curvature fraction',texLaw`|\kappa_\theta(p_i,t_i)|/Q_i`,'The fraction of the base curvature in the circular direction of a surface of revolution.','A small value means the circular direction is nearly flat at the basepoint in rescaled units.','A single point cannot establish splitting on an entire limiting flow.'],
 gap:['Adjacent profile gap',texLaw`D_4(\Gamma_{i-1},\Gamma_i)`,'Compare in both directions. For samples inside radius four, measure distance to the other full polyline and take the largest distance.','Small values indicate local shape agreement at the same s. A dash means there is no valid pair.','A sampled distance ignores multiplicity and derivatives. A jump can indicate a change of tip.'],
 grim:['Grim reaper error',texLaw`X=-s+\log\cos Y,\quad |Y|\le1.2`,'The largest distance from 81 samples of this reference arc to the measured profile.','Look for small errors over −4 ≤ s ≤ 0. The reference travels left at unit speed.','This one-way comparison has a fixed orientation. It misses other branches and is only reported near the base time.'],
 radius:['Cylinder radius error',texLaw`|r_{\rm sampled}-\sqrt{1-2s}|`,'Deviation from the cylindrical radius in rescaled coordinates measured along the right radius.','The error should be small at every available scale.','One radius alone cannot measure the full shape.']
};
function explain(key){
 const [name,law,meaning,read,caution]=guide[key];
 put('qTitle',name);put('qMeaning',meaning);put('qRead',read);put('qCaution',caution);
 katex.render(law,$('qLaw'),{displayMode:true,throwOnError:true});
 modal('quantity');
}
function scaleIndices(scales,time){return scales.filter(v=>v.past>=-time).map(v=>v.i)}
let cycleId=null;
function cycleScales(){
 if(cycleId!==null){stop();return}
 stop();
 const ids=scaleIndices(list,s);
 if(ids.length<2)return;
 let j=0;
 function step(){
  if(j>=ids.length){stop();return}
  cycleId=setTimeout(step,1450);
  choose(ids[j++],false,true);
 }
 step();
}
function refreshControls(){
 put('baseQ',short(a.q));put('basePast',short(a.past));put('baseGap',fmt(rows[a.i]?.D,4));
 const n=scaleIndices(list,s).length;
 $('cycle').disabled=n<2;
 const active=cycleId!==null;
 put('cycle',active?'Ⅱ Pause scales':'▶ Play scales');
 $('cycle').setAttribute('aria-pressed',active);
 put('lock',playing?'Fixed base · s advances':active?'Fixed s · '+n+' available bases':n<2?'Only one base covers this s':n+' of '+list.length+' bases cover this s');
}
function setupResearch(){
 $('cycle').onclick=cycleScales;
 $('numNote').onclick=()=>openNotes(4);
 $('analysisPanel').ontoggle=()=>{
  if(!now)return;
  if(!$('analysisPanel').open){calcToken++;return}
  drawChart();if(series.some(v=>!v))historyForAnchor()
 };
 $('research').addEventListener('click',e=>{
  const b=e.target.closest('[data-info]');
  if(b)explain(b.dataset.info);
 });
 for(const b of $('research').querySelectorAll('[data-info]'))if(b.classList.contains('infoBtn'))b.setAttribute('aria-label','Explain '+guide[b.dataset.info][0]);
}
