const fs=require('node:fs'),assert=require('node:assert/strict');
const M=Function(fs.readFileSync('mcf/src/models.js','utf8')+';return Families')();
const near=(x,y,tol)=>assert.ok(Math.abs(x-y)<tol,[x,y].join(' vs '));
for(const s of [-3,-2,-1,-.25,0]){
 let pairs=[0,1,2].map(i=>M.scene('limits',1+s/3,i).plots);
 assert.deepEqual(pairs[0][0].curve,pairs[0][1].curve);
 for(let k of [0,1]){
  assert.ok(pairs[0][k].error>pairs[1][k].error && pairs[1][k].error>pairs[2][k].error);
  for(let p of pairs.map(row=>row[k])){
   for(let [x,y] of p.curve)near(Math.cos(y/p.Q),Math.exp(p.t)*Math.cosh(x/p.Q+M.tip(p.ti)),1e-12);
   if(s===0)near(Math.hypot(...p.curve[0]),0,1e-10);
   for(let [x,y] of p.reference){
    if(k===0)near(Math.cos(y),Math.exp(x+s),1e-12);
    else near((x+1)**2+y*y,1-2*s,1e-12);
   }
  }
 }
}
for(let id of ['expand','shrink','translate']){
 let fixed=M.scene(id,0).plots[1].curve;
 for(let u of [0,.25,.75,1]){
  let {time,plots}=M.scene(id,u);
  for(let [j,[x,y]] of plots[0].curve.entries()){
   let d=id==='translate'?1:Math.sqrt(Math.abs(time));
   near((x+(id==='translate'?time:0))/d,fixed[j][0],1e-10);
   near(y/d,fixed[j][1],1e-10)
  }
 }
}
assert.ok(M.scene('oval',0).ratio>4&&M.scene('oval',1).ratio<1.01);
const P=M.expander(),F=M.expander(1/256);
near(P.slope,F.slope,1e-8);
let h=1/128,max=0;
for(let i=1;i<P.sample.length-2;i++){
 let [x,y]=P.sample[i];if(Math.abs(x)>7)continue;
 let a=P.sample[i-1][1],b=P.sample[i+1][1],d=(b-a)/(2*h);
 max=Math.max(max,Math.abs((a-2*y+b)/(h*h*(1+d*d))-(y-x*d)/2))
}
assert.ok(max<1e-5);
console.log('PASS two matched limits, fixed frames, aspect ratios, expander residual',max);
