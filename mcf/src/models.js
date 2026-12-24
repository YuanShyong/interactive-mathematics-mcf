// Planar profiles times a line. Times, lengths and curvature use H = k1 + k2.
const Families=(()=>{
 const {sqrt,exp,cos,sin,acos,acosh,cosh,log,PI}=Math;
 const times=[[-.5,-.5],[-2,-.03125],[-8,-1/512]];
 const tip=t=>acosh(exp(-t)), q=t=>1/sqrt(-Math.expm1(2*t));
 const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 function ovalAt(t){
  let a=tip(t);
  return arc(600,u=>{let v=2*PI*u,x=a*cos(v);return [x,(u===0||u===.5||u===1)?0:(u<.5?1:-1)*acos(Math.min(1,exp(t)*cosh(x)))]})
 }
 const circle=(r,dx=0)=>arc(360,u=>[dx+r*cos(2*PI*u),r*sin(2*PI*u)]);
 function grim(t){
  return arc(540,u=>{let k=2*u-1,x=12*k*k;return [-x-t,Math.sign(k)*acos(exp(-x))]})
 }
 // Even expander f(0)=1. Integrate p=f' and w=f-xp to avoid subtractive loss in the tails.
 function expander(h=1/128){
  let p=0,w=1,half=[[0,1]];
  function rhs(x,p,w){let d=(1+p*p)*w/2;return [d,-x*d]}
  for(let i=0;i<10/h;i++){
   let x=i*h;
   let a=rhs(x,p,w),b=rhs(x+h/2,p+h*a[0]/2,w+h*a[1]/2),
       c=rhs(x+h/2,p+h*b[0]/2,w+h*b[1]/2),d=rhs(x+h,p+h*c[0],w+h*c[1]);
   p+=h*(a[0]+2*b[0]+2*c[0]+d[0])/6;w+=h*(a[1]+2*b[1]+2*c[1]+d[1])/6;
   half.push([x+h,w+(x+h)*p])
  }
  half.push([64,64*p+w]);
  return {slope:p,sample:half.slice(1).reverse().map(([x,y])=>[-x,y]).concat(half)}
 }
 const expProfile=expander();
 function compare(ti,s,left){
  let Q=q(ti),t=ti+s/(Q*Q),a=tip(ti);
  let curve=ovalAt(t).map(([x,y])=>[Q*(x-a),Q*y]);
  let error=0;
  for(let i=0;i<=100;i++){
   let y=.9*i/100, X=Q*(acosh(exp(-t)*cos(y/Q))-a);
   let goal=left?log(cos(y))-s:-1+sqrt(1-2*s-y*y);
   error=Math.max(error,Math.abs(X-goal))
  }
  return {curve,reference:left?grim(s):circle(sqrt(1-2*s),-1),error,Q,t,ti,center:[0,0],extent:[4.4,3.05]}
 }
 function scene(id,u,pair){
  if(id==='limits'){
   let s=3*(u-1);
   return {time:s,plots:times[pair].map((ti,i)=>compare(ti,s,i===0))}
  }
  let t,curve,normal,center=[0,0],extent=[4.4,3.2],ratio,ghost;
  if(id==='shrink'){
   t=-4*Math.pow(.005,u);curve=circle(sqrt(-2*t));normal=circle(sqrt(2));ghost=circle(sqrt(8))
  }else if(id==='translate'){
   t=-3+3*u;curve=grim(t);normal=grim(0);ghost=grim(-3);extent=[4.2,2.45]
  }else if(id==='expand'){
   t=.02*Math.pow(200,u);center=[0,2.15];extent=[4.25,2.55];
   curve=expProfile.sample.map(([x,y])=>[x*sqrt(t),y*sqrt(t)]);normal=expProfile.sample;
   ghost=[[-10,10*expProfile.slope],[0,0],[10,10*expProfile.slope]]
  }else{
   t=-6*Math.pow(.02/6,u);curve=ovalAt(t);extent=[7.4,3.1];
   let radius=acos(exp(t));normal=curve.map(([x,y])=>[x/radius,y/radius]);ratio=tip(t)/radius;
   ghost=ovalAt(-6)
  }
  return {time:t,ratio,plots:[{curve,ghost,center,extent},{curve:normal,center,extent:id==='oval'?[4.8,2.55]:extent,reference:id==='oval'?circle(1):undefined}]}
 }
 return {scene,compare,times,expander,q,tip}
})();
