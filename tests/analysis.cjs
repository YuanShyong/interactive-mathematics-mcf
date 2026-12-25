// Numerical and geometric checks independent of the editor and the browser.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const core=vm.createContext({performance,Math,Float64Array,console});
for(const file of ['kernel','diagnostics'])vm.runInContext(fs.readFileSync('mcf/src/'+file+'.js','utf8'),core);
const {D,quad,seg,section,oval,anchors}=vm.runInContext('({D:Diagnostics,quad:quadrature,seg:segments,section,oval,anchors})',core);
const close=(x,y,eps)=>assert.ok(Number.isFinite(x)&&Math.abs(x-y)<eps,x+' differs from '+y+' by more than '+eps);
const direction=[1,0],n=768;
function circle(r,cx=0,cy=0){
 const f={x:[],y:[]};
 for(let i=0;i<n;i++){
  const u=i*2*Math.PI/n;
  f.x.push(cx+r*Math.cos(u));f.y.push(cy+r*Math.sin(u));
 }
 return f;
}
for(const s of [0,-1,-4]){
 const r=Math.sqrt(1-2*s),a={px:1,py:0,q:1};
 const f=circle(r),P=D.samples(quad(f,false),a);
 close(D.residual(P,'cylinder',s,direction).law,0,1e-8);
 assert.ok(D.residual(P,'sphere',s,direction).law>.005);
 close(D.profileGap(D.reference('cylinder',s,direction),seg(section(f,a))),0,4e-5);
 // Exact shrinking sphere, use latitude quadrature and area factors.
 const S=[],rho=Math.SQRT2*r;
 for(let j=1;j<200;j++){
  let z=j*Math.PI/200,x=Math.cos(z),y=Math.sin(z);
  S.push([y,-2/rho,x,y,rho-Math.SQRT2*x]);
 }
 close(D.residual(S,'sphere',s,direction).law,0,1e-12);
}
const ring=quad(circle(.47,0,1.2),true);
const P=D.samples(ring,{px:.47,py:1.2,q:1});
close(P.reduce((sum,[w])=>sum+w,0),4*Math.PI**2*1.2*.47,1e-8);
const clipped=D.samples(ring,{px:.47,py:1.2,q:3});
const dense=D.samples(ring,{px:.47,py:1.2,q:3},96);
close(D.residual(clipped,'sphere',-1,direction).law,D.residual(dense,'sphere',-1,direction).law,1e-4);
// A rotated translator recovers both velocity components, including sign.
const V=[-.6,-.8];
let translator=Array.from({length:160},(_,j)=>{
 let x=Math.cos(j/100),y=Math.sin(j/100);
 return [1,V[0]*x+V[1]*y,x,y,0];
});
const fitted=D.residual(translator,'grim',-1,[.6,.8]);
for(let e of [fitted.fit,fitted.law,fitted.vx-V[0],fitted.vy-V[1]])close(e,0,1e-12);
const ovalRun={n:768,frames:[]},ovalBase=anchors(ovalRun,{exact:true})[0];
const slice=oval(-8-ovalBase.q**-2,768);
const grim=D.residual(D.samples(quad(slice,false),ovalBase),'grim',-1,direction);
close(grim.law,0,1e-5);close(grim.vx,-1,1e-5);
assert.equal(D.rates(ovalRun,{exact:true}).T,0);
const bowl=D.bowlTable(),fine=D.bowlTable(1/256);
let diff=0,ode=0;
for(let i=2;i<bowl.length-2;i++){
 const [r,u,p]=bowl[i];
 diff=Math.max(diff,Math.abs(u-fine[i*2][1]));
 // Independent five-point derivative for the unit-speed radial ODE.
 const dp=128*(8*(bowl[i+1][2]-bowl[i-1][2])+bowl[i-2][2]-bowl[i+2][2])/12;
 ode=Math.max(ode,Math.abs(dp/(1+p*p)+p/r-1));
}
close(diff,0,1e-7);close(ode,0,2e-7);
const bowlRef=D.reference('bowl',0,direction),mid=(bowlRef.length-1)/2;
const tipCurvature=-2*bowlRef[mid+1][0]/bowlRef[mid+1][1]**2;
close(Math.SQRT2*tipCurvature,1,1e-4);
close(D.reference('bowl',-1,direction)[mid][0],Math.SQRT2,1e-12);
assert.equal(D.reference('bowl',-100,direction),null);
const frames=Array.from({length:301},(_,i)=>({t:1-2**(-i/30),q:Math.sqrt(.5*2**(i/30)),h:.0001}));
const R=D.rates({frames},{});
close(R.T,1,1e-10);assert.ok(R.T>frames.at(-1).t);
close(D.secant(frames[10],frames[90]),.5,1e-12);
assert.equal(D.secant(frames[10],frames[10]),null);
assert.equal(D.rates({frames:frames.slice(0,12)},{}).T,undefined);
assert.equal(D.rates({frames:frames.map(f=>({...f,h:.9}))},{}).T,undefined);
assert.equal(D.rates({frames:frames.map(f=>({...f,q:1}))},{}).T,undefined);
assert.equal(D.rates({frames},{cyl:true}).T,.5);
console.log('PASS shrinkers, rotational area, fitted velocity, oval, tail guards and bowl', {diff,ode,tipCurvature});
