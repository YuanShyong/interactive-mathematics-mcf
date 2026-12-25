// All spatial coordinates and velocities in the local tests use the anchor Q, p.
// This module reads stored slices and leaves the time stepping kernels untouched.
const Diagnostics=(()=>{
 const root2=Math.SQRT2, radius=4;
 const labels={none:'None',cylinder:'Shrinking cylinder',sphere:'Shrinking sphere',grim:'Grim reaper cylinder',bowl:'Bowl translator'};
 const shrink=k=>k==='sphere'||k==='cylinder';
 const scale=k=>k==='sphere'||k==='bowl'?root2:1;
 function tangent(f,i){
  const n=f.x.length,d=x=>(8*(x[(i+1)%n]-x[(i+n-1)%n])-(x[(i+2)%n]-x[(i+n-2)%n]))/12;
  let x=d(f.x),y=d(f.y),h=Math.hypot(x,y);
  return [x/h,y/h];
 }
 // Fix the outward tip axis at s=0. Use the normal to the generating
 // curve oriented opposite its curvature vector, never refit subsequent frames.
 function axis(a){
  const n=a.x.length,i=a.j;
  // Recover a sub-grid tangent from the same interpolated basepoint.
  let [tx,ty]=tangent(a,i);
  const im=(i+n-1)%n,ip=(i+1)%n;
  const h=Math.hypot(a.x[ip]-a.x[im],a.y[ip]-a.y[im])/2;
  const offset=Math.max(-.5,Math.min(.5,((a.px-a.x[i])*tx+(a.py-a.y[i])*ty)/h));
  if(Math.abs(offset)>1e-8){
   const L=tangent(a,im),R=tangent(a,ip);
   const interp=(v,k)=>v+offset*(R[k]-L[k]+offset*(R[k]+L[k]-2*v))/2;
   const x=interp(tx,0),y=interp(ty,1),norm=Math.hypot(x,y);
   tx=x/norm;ty=y/norm;
  }
  const dd=x=>x[(i+1)%n]-2*x[i]+x[(i+n-1)%n];
  const sig=tx*dd(a.y)-ty*dd(a.x)>0?-1:1;
  return [-sig*ty,sig*tx];
 }
 // Unit-speed bowl U(r). Regular expansion near the removable singularity.
 function bowlTable(step=1/128,end=32){
  const v=[[0,0,0]];
  let r=step,p=r/2+r**3/32+r**5/768,u=r*r/4+r**4/128+r**6/4608;
  const rhs=(x,y)=>(1+y*y)*(1-y/x);
  for(;r<=end;r+=step){
   v.push([r,u,p]);
   const k1=step*rhs(r,p),k2=step*rhs(r+step/2,p+k1/2),
         k3=step*rhs(r+step/2,p+k2/2),k4=step*rhs(r+step,p+k3);
   u+=step*(p+(k1+k2+k3)/6);
   p+=(k1+2*k2+2*k3+k4)/6;
  }
  return v;
 }
 const bowl=bowlTable();
 function reference(key,s,dir){
  if(key==='none'||(key==='bowl'&&s< -64))return null;
  const [dx,dy]=dir,r=scale(key),points=[];
  const add=(x,y)=>points.push([dx*x-dy*y,dy*x+dx*y]);
  if(shrink(key)){
   const rho=r*Math.sqrt(1-2*s);
   for(let j=0;j<=512;j++){
    const phi=Math.PI*j/256;
    add(rho*Math.cos(phi)-r,rho*Math.sin(phi));
   }
  }else if(key==='bowl'){
   for(let j=1-bowl.length;j<bowl.length;j+=2){
    const [y,x]=bowl[Math.abs(j)];
    add(-root2*s-x/root2,Math.sign(j)*y/root2);
   }
  }else{
   // Arclength parameterization with analytic asymptotes for distant wings.
   const last=48+Math.abs(s),start=Math.max(0,-s-48);
   for(const sign of [-1,1]){
    for(let j=0;j<=960;j++){
     const v=start+(last-start)*(sign<0?960-j:j)/960;
     const x=-s-(v+Math.log1p(Math.exp(-2*v))-Math.LN2);
     add(x,sign*(Math.PI/2-2*Math.atan(Math.exp(-v))));
    }
    if(start>0&&sign<0)points.push(null);
   }
  }
  return points;
 }
 // One-way gap, reference to measured section, with no artificial closing chord.
 function profileGap(points,segments){
  let gap=0,count=0;
  for(const p of points||[])if(p&&p[0]**2+p[1]**2<=radius*radius){
   gap=Math.max(gap,nearest(p[0],p[1],segments));count++;
  }
  return count>4?gap:null;
 }
 // Samples [weight, H.n, nx, ny, Y.n]. The odd third component of the
 // normal cancels by reflection. On products integrate the line analytically.
 function samples(d,a,angular=24){
  const out=[],q=a.q,B=a.py*q;
  let count=0;
  for(let i=0;i<d.n;i++){
   const x=q*(d.x[i]-a.px),r=q*d.y[i],y=r-B;
   const remain=radius**2-x*x-y*y;
   if(remain<=0)continue;
   count++;
   const [tx,ty]=tangent(d,i),nx=-ty,nr=tx;
   const w=d.h[i]*q,H=(d.k[i]+d.l[i])/q;
   if(!d.rot)out.push([w*2*Math.sqrt(remain),H,nx,nr,x*nx+y*nr]);
   else{
    const alpha=2*Math.asin(Math.min(1,Math.sqrt(remain/(4*r*B))));
    for(let j=0;j<angular;j++){
     const c=Math.cos(alpha*(j+.5)/angular);
     out.push([w*r*2*alpha/angular,H,nx,nr*c,x*nx+(r-B*c)*nr]);
    }
   }
  }
  return count<6?[]:out;
 }
 function residual(P,key,s,[dx,dy]){
  if(P.length<6)return null;
  let xx=0,xy=0,yy=0,hx=0,hy=0,W=0,reference=0;
  for(const [w,H,x,y,yn] of P){
   W+=w;xx+=w*x*x;xy+=w*x*y;yy+=w*y*y;hx+=w*x*H;hy+=w*y*H;
   const along=scale(key)*(dx*x+dy*y);
   // Both shrinkers obey the full ambient self-shrinker equation.
   // The axis is tangent to an exact cylinder, so its normal term vanishes.
   const signed=shrink(key)?H+(yn+along)/(1-2*s):H+along;
   reference+=w*signed*signed;
  }
  if(!(W>0))return null;
  const angle=Math.atan2(2*xy,xx-yy)/2,c=Math.cos(angle),d=Math.sin(angle);
  let vx=0,vy=0,rank=0;
  for(const [x,y] of [[c,d],[-d,c]]){
   const eig=x*x*xx+2*x*y*xy+y*y*yy;
   if(eig<1e-9*W)continue;
   const speed=(x*hx+y*hy)/eig;
   vx+=x*speed;vy+=y*speed;rank++;
  }
  let error=0;
  for(const [w,H,x,y] of P)error+=w*(H-x*vx-y*vy)**2;
  return {law:key==='none'?null:Math.sqrt(reference/W),fit:Math.sqrt(error/W),vx,vy,rank};
 }
 // Regress q^(-2) on t over a final range of curvatures. This ansatz
 // presupposes near-linear behavior and cannot classify a singularity.
 function projectTime(frames,factor){
  const last=frames.at(-1),cut=last.q/factor;
  let first=frames.length-1;
  while(first>0&&frames[first].q>cut)first--;
  const v=frames.slice(first),n=v.length;
  if(n<10||v[0].q>cut*1.03||v.some(f=>f.q* f.h>.22))return null;
  let mx=0,my=0;
  for(let f of v){mx+=(f.t-last.t)/n;my+=1/(f.q*f.q*n)}
  let xx=0,xy=0,yy=0;
  for(let f of v){
   const x=f.t-last.t-mx,y=f.q**-2-my;
   xx+=x*x;xy+=x*y;yy+=y*y;
  }
  const T=last.t+mx-my*xx/xy;
  if(!(xy<0&&xy*xy>=.98*xx*yy&&T>last.t&&Number.isFinite(T)))return null;
  return T;
 }
 // This secant uses only measured times. For a cylinder it is 1/2.
 function secant(prev,v){
  if(!prev||v.q<=1.01*prev.q||v.t<=prev.t)return null;
  return (v.t-prev.t)/(prev.q**-2-v.q**-2);
 }
 function rates(run,m){
  const f=m.exact?Array.from({length:301},(_,i)=>{
   const t=-32*2**(-14*i/300);
   return {t,q:1/Math.sqrt(-Math.expm1(2*t))};
  }):run.frames;
  if(m.exact||m.cyl)return {f,T:m.cyl ? .5 : 0,exact:true};
  const last=f.at(-1);
  if(run.noGrowth||last.q<3*f[0].q||f.some(v=>v.q>last.q*1.005))return {f};
  const estimates=[1.5,2,3].map(k=>projectTime(f,k));
  if(!estimates.every(Number.isFinite))return {f};
  const T=estimates[1],lo=Math.min(...estimates),hi=Math.max(...estimates);
  if(hi-lo>.5*(T-last.t))return {f};
  return {f,T,lo,hi,exact:false};
 }
 return {labels,axis,bowlTable,reference,profileGap,samples,residual,rates,secant,projectTime};
})();
