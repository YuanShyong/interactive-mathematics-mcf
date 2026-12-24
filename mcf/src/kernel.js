
const FN={__proto__:null,sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,log:Math.log,sqrt:Math.sqrt,abs:Math.abs,asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh};
function compile(src){
 let s=src.trim().replace(/[−–—]/g,'-').replace(/[×·⋅]/g,'*').replace(/π/g,'pi').replace(/²/g,'^2').replace(/³/g,'^3').replace(/\*\*/g,'^');
 if(s.includes('=')){let m=s.match(/^\s*(?:z|r|x|y)\s*\(\s*u\s*\)\s*=\s*(.+)$/i);if(!m)throw Error("Use the form z(u)=… or r(u)=… for each coordinate.");s=m[1];}
 if(!s||s.length>250)throw Error("Enter an expression of 1 to 250 characters.");
 let tok=[];let pos=0;
 while(pos<s.length){let ch=s[pos];if(/\s/.test(ch)){pos++;continue;}
 let num=s.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?/);if(num){tok.push({t:'num',v:+num[0]});pos+=num[0].length;continue;}
 let id=s.slice(pos).match(/^[a-zA-Z_][a-zA-Z_0-9]*/);if(id){tok.push({t:'id',v:id[0]});pos+=id[0].length;continue;}
 if('()+-*/^,'.includes(ch)){tok.push({t:ch,v:ch});pos++;continue;}
 throw Error("Unsupported character "+ch);
 }
 let a=[];for(let i=0;i<tok.length;i++){let p=tok[i-1],c=tok[i];if(p&&(p.t==='num'||p.t==='id'||p.t===')')&&(c.t==='num'||c.t==='id'||c.t==='(')&&!(p.t==='id'&&c.t==='('&&FN[p.v]))a.push({t:'*'});a.push(c);}a.push({t:'end'});
 let k=0;const prec={'+':10,'-':10,'*':20,'/':20,'^':30};
 function expect(t){if(a[k].t!==t)throw Error("Expected "+t+". Check brackets.");k++;}
 function unary(){let c=a[k++];if(c.t==='num')return()=>c.v;
 if(c.t==='+'||c.t==='-'){let f=expr(25);return c.t==='-'?(u)=>-f(u):f;}
 if(c.t==='('){let f=expr(0);expect(')');return f;}
 if(c.t==='id'){if(c.v==='u')return u=>u;if(c.v==='pi')return()=>Math.PI;if(c.v==='e')return()=>Math.E;
 if(!FN[c.v])throw Error("Unknown function "+c.v+". The only variable is u.");expect('(');let arg=expr(0);expect(')');return u=>FN[c.v](arg(u));}
 throw Error("Incomplete expression. Check numbers, brackets and operators.");}
 function expr(min){let l=unary();while(prec[a[k].t]!==undefined&&prec[a[k].t]>=min){let op=a[k++].t,r=expr(prec[op]+(op==='^'?0:1)),p=l;
 if(op==='+')l=u=>p(u)+r(u);else if(op==='-')l=u=>p(u)-r(u);else if(op==='*')l=u=>p(u)*r(u);else if(op==='/')l=u=>p(u)/r(u);else if(op==='^')l=u=>Math.pow(p(u),r(u));}return l;}
 let f=expr(0);if(a[k].t!=='end')throw Error("Unparsed characters in the expression.");return f;
}
'use strict';
const pi=Math.PI, A=n=>new Float64Array(n), hyp=(x,y)=>Math.sqrt(x*x+y*y), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const models={
 eight:{name:"Figure eight × ℝ",x:'2.2sin(u)',y:'.62sin(2u)',sym:true,grim:true},
 rot:{name:"Immersed surface of revolution",x:'2.2sin(u)',y:'2+.62sin(2u)',rot:true,grim:true},
 multi:{name:"Multiple crossings",x:'2sin(2u)',y:'2+.62sin(3u)',rot:true},
 torus:{name:"Embedded torus",x:'1.25cos(u)',y:'2+.65sin(u)',rot:true},
 circle:{name:"Shrinking cylinder",x:'cos(u)',y:'sin(u)',cyl:true},
 oval:{name:'Angenent oval × ℝ',exact:true,grim:true}
};
function redistribute(x,y,n,ox,oy){
 const m=x.length,c=A(m+1);
 for(let i=0;i<m;i++){let k=(i+1)%m;c[i+1]=c[i]+hyp(x[k]-x[i],y[k]-y[i]);}
 let j=0,D=A(6),I=A(6);
 for(let i=0;i<n;i++){
  let t=c[m]*i/n;
  while(j<m-1 && c[j+1]<t)j++;
  for(let a=0;a<6;a++){let k=j+a-2;I[a]=(k+m)%m;D[a]=c[I[a]]-t+(k<0?-c[m]:k>=m?c[m]:0);}
  let X=0,Y=0;
  for(let a=0;a<6;a++){
   let w=1;for(let b=0;b<6;b++) if(b!==a)w*=D[b]/(D[b]-D[a]);
   X+=w*x[I[a]];Y+=w*y[I[a]];
  }
  ox[i]=X;oy[i]=Y;
 }
}
function input(m,n){
 let fx=compile(m.x),fy=compile(m.y),k=Math.max(2048,n*4),x=A(k),y=A(k),min=Infinity,L=0;
 for(let i=0;i<k;i++){
   let u=2*pi*i/k; x[i]=fx(u); y[i]=fy(u);
   if(!Number.isFinite(x[i]+y[i])||Math.max(Math.abs(x[i]),Math.abs(y[i]))>1e5||m.rot&&y[i]<=0)throw Error("Check the coordinates near u ≈ "+u.toFixed(4)+". Use finite coordinates and r > 0 for surfaces of revolution.");
 }
 for(let i=0;i<k;i++){let j=(i+1)%k,d=hyp(x[j]-x[i],y[j]-y[i]);min=Math.min(min,d);L+=d;}
 if(!L||min<.008*L/k)throw Error("The curve may be irregular. Check for near-zero speed.");
 for(let f of [fx,fy]){
   let p=2*pi,h=1e-5;
   if(!(Math.abs(f(0)-f(p))<1e-7*L&&Math.abs(f(h)-f(-h)-f(p+h)+f(p-h))<h*L*1e-4))throw Error("Use a smooth 2π-periodic curve. Match positions and first derivatives at the endpoints.");
 }
 let X=A(n),Y=A(n);redistribute(x,y,n,X,Y);return [X,Y];
}
function geom(x,y,rot,vx,vy,g,details){
 let n=x.length,Q2=-1,idx=0,hmin=Infinity,hmax=0,rmin=Infinity,amin=0,len=0;
 for(let i=0;i<n;i++){
  let a=i>0?i-1:n-1,b=i<n-1?i+1:0,c=a>0?a-1:n-1,d=b<n-1?b+1:0;
  let dx=(8*(x[b]-x[a])-(x[d]-x[c]))/12,dy=(8*(y[b]-y[a])-(y[d]-y[c]))/12;
  let ddx=(16*((x[b]-x[i])+(x[a]-x[i]))-(x[d]-x[i])-(x[c]-x[i]))/12;
  let ddy=(16*((y[b]-y[i])+(y[a]-y[i]))-(y[d]-y[i])-(y[c]-y[i]))/12;
  let h2=dx*dx+dy*dy,h=Math.sqrt(h2),nz=-dy/h,nr=dx/h;
  let k=(ddx*nz+ddy*nr)/h2,l=rot?-nr/y[i]:0,V=k+l;
  if(vx){vx[i]=V*nz;vy[i]=V*nr;}
  let q=k*k+l*l;
  if(q>Q2){Q2=q;idx=i;amin=h;}
  if(details){details.k[i]=k;details.l[i]=l;details.h[i]=h;}
  hmin=Math.min(hmin,h);hmax=Math.max(hmax,h);rmin=Math.min(rmin,y[i]);len+=h;
 }
 g.q=Math.sqrt(Q2);g.j=idx;g.hmin=hmin;g.hmax=hmax;g.h=amin;g.r=rmin;g.len=len;
 return g;
}
function sym(x,y){
 let n=x.length,h=n/2;
 x[0]=x[h]=y[0]=y[h]=y[n/4]=0;
 for(let i=1;i<n/4;i++){x[h-i]=x[i];y[h-i]=-y[i];}
 for(let i=1;i<h;i++){x[i+h]=-x[i];y[i+h]=y[i];}
}
function simulate(m,n,progress){
 let [x,y]=input(m,n),mx=A(n),my=A(n),vx=A(n),vy=A(n),g={},t=0,steps=0,last=-1,frames=[],reason='',q0,peak=0,rr=0;
 if(m.sym)sym(x,y);
   if(m.id==='rot')for(let i=0;i<n/2;i++){x[i+n/2]=-x[i];y[i+n/2]=y[i];}
 const start=performance.now();
 for(;;){
   geom(x,y,m.rot,vx,vy,g);
   if(steps>0&&(steps-rr>=30||g.hmin<.72*g.hmax)){
    redistribute(x,y,n,mx,my);x.set(mx);y.set(my);rr=steps;
    if(m.sym)sym(x,y);
   if(m.id==='rot')for(let i=0;i<n/2;i++){x[i+n/2]=-x[i];y[i+n/2]=y[i];}
    geom(x,y,m.rot,vx,vy,g);
   }
   let q=g.q;
   if(!Number.isFinite(q+g.hmin+g.hmax)||g.hmin<1e-12||m.rot&&g.r<=0){reason="Regularity or radius limit";break;}
   if(!steps){q0=q;if(q*g.hmax>.22)throw Error("Initial curvature exceeds the mesh resolution. Smooth the sharp bends.");}
   if(q*g.hmax>.22 && steps>0)reason="Mesh resolution limit";
   if(m.rot && g.r<4*g.hmax)reason="Near the rotation axis";
   if(q>=q0*128)reason="Reached 128 times the initial peak curvature";
   if(steps>=182000)reason="Step limit reached";
   if(!steps||reason||(t-last)*q*q>=.016||steps-frames.at(-1).step>=100){
     let j=g.j;
     let X=A(n),Y=A(n);redistribute(x,y,n,X,Y);
     if(m.sym)sym(X,Y);
     let data={k:A(n),l:A(n),h:A(n)},G=geom(X,Y,m.rot,null,null,{},data);
     q=G.q;j=G.j;
     // For equally high symmetric tips, follow the one with larger axial coordinate.
     if(m.sym||m.cyl||m.id==='rot'||m.id==='torus'){
       for(let i=0;i<n;i++)if(X[i]>X[j] && hyp(data.k[i],data.l[i])>=q*(1-1e-7)) j=i;
     }
     q=hyp(data.k[j],data.l[j]);
     const m1=(n+j-1)%n,p1=(j+1)%n;
     let vl=hyp(data.k[m1],data.l[m1]),vr=hyp(data.k[p1],data.l[p1]),den=vl-2*q+vr;
     let v=den< -q*1e-10?clamp((vl-vr)/(2*den),-.5,.5):0;
     function cubic(z){
       return -v*(v-1)*(v-2)*z[m1]/6+(v+1)*(v-1)*(v-2)*z[j]/2-(v+1)*v*(v-2)*z[p1]/2+(v+1)*v*(v-1)*z[(j+2)%n]/6;
     }
     let px=cubic(X),py=cubic(Y),az=cubic(data.l);
     q+=v*(vr-vl)/4;
     frames.push({x:X,y:Y,t,q,j,h:g.hmax,step:steps,px,py,az});last=t;
   }
   if(reason)break;
   let dt=Math.min(.245*g.hmin**2,.012/(q*q),m.rot?.018*g.r*g.r:Infinity);
   for(let i=0;i<n;i++){mx[i]=x[i]+.5*dt*vx[i];my[i]=y[i]+.5*dt*vy[i];}
   geom(mx,my,m.rot,vx,vy,g);
   for(let i=0;i<n;i++){x[i]+=dt*vx[i];y[i]+=dt*vy[i];}
   if(m.sym)sym(x,y);
   if(m.id==='rot')for(let i=0;i<n/2;i++){x[i+n/2]=-x[i];y[i+n/2]=y[i];}
   t+=dt;steps++;
   if(progress&&steps%5000===0)progress(steps,q/q0);
 }
 if(frames.length<4)throw Error("The evolution stops too early. Check the initial curve.");
 return {frames,n,reason,steps,ms:performance.now()-start};
}
// A horizontal Angenent oval times a line.  cos(y) = exp(t) cosh(x).
function oval(t,n=512){
 let b=-t,L=b+Math.log1p(Math.sqrt(-Math.expm1(-2*b))),x=A(n),y=A(n);
 // Use adaptive density near the tips, then equalize by arclength.
 let count=Math.max(2048,4*n),X=A(count),Y=A(count);
 for(let i=0;i<count;i++){
   let u=2*pi*i/count,v=L*Math.cos(u);
   X[i]=v;Y[i]=(i===0||i===count/2)?0:(i<count/2?1:-1)*Math.acos(Math.min(1,.5*(Math.exp(v-b)+Math.exp(-v-b))));
 }
 redistribute(X,Y,n,x,y);
 return {x,y,t,q:1/Math.sqrt(-Math.expm1(-2*b)),j:0,h:hyp(x[1]-x[0],y[1]-y[0])};
}
function anchors(run,m){
 let f=run.frames,out=[];
 if(m.exact){for(let t of [-8,-2,-.5,-.125,-.03125,-.0078125,-.001953125])out.push(oval(t,run.n));}
 else{
  let top=0;
  for(let i=0;i<f.length;i++)if(f[i].q>f[top].q)top=i;
  if(top<4||f[top].q<1.4*f[0].q){
    let k=Math.min(5,f.length-1);for(let i=1;i<=k;i++)out.push(f[Math.round(i*(f.length-1)/k)]);
    run.noGrowth=true;
  }else{
    let end=top;out.push(f[top]);
    for(let k=1;k<=6;k++){
     let q=f[top].q/2**k;
     if(q<f[0].q*1.08)break;
     while(end>0&&f[end].q>q)end--;
     if(end===0)break;
     out.push(Math.abs(f[end].q-q)<Math.abs(f[end+1].q-q)?f[end]:f[end+1]);
    }
    if(out.length<3)for(let k=1;k<=3;k++)out.push(f[Math.max(1,Math.round(top*k/4))]);
    out=Array.from(new Set(out)).sort((a,b)=>a.t-b.t);
  }
 }
 return out.map((a,i)=>({...a,i,px:a.px??a.x[a.j],py:a.py??a.y[a.j],past:a.q*a.q*(a.t-(m.exact?-32:0))}));
}
function at(run,m,a,s){
 if(s< -a.past-1e-8||s>0)return null;
 if(!s)return a;
 let t=a.t+s/(a.q*a.q);
 if(m.exact)return oval(t,run.n);
 let f=run.frames,l=0,r=f.length-1;
 while(l+1<r){let b=(l+r)>>1;if(f[b].t>t)r=b;else l=b;}
 let p=f[l],b=f[r],u=clamp((t-p.t)/(b.t-p.t),0,1),n=p.x.length,x=A(n),y=A(n);
 for(let i=0;i<n;i++){x[i]=p.x[i]+(b.x[i]-p.x[i])*u;y[i]=p.y[i]+(b.y[i]-p.y[i])*u;}
 return {x,y,t:Math.max(0,t)};
}
function quadrature(f,rot){
 let {x,y}=f,n=x.length,d={k:A(n),l:A(n),h:A(n)},g=geom(x,y,rot,null,null,{},d);
 return {...d,x,y,rot,n,g};
}
// i0e(v) = exp(-v) I0(v).  Positive series or large-argument expansion.
function i0e(z){
 if(z<14){
  let v=z*z*.25,p=1,w=1;
  for(let k=1;k<41;k++){p*=v/(k*k);w+=p;if(p<1e-14*w)break;}
  return Math.exp(-z)*w;
 }
 let r=1/(8*z),q=1,p=1;
 for(let k=1;k<11;k++){p*=r*(2*k-1)**2/k;q+=p;}
 return q/Math.sqrt(2*pi*z);
}
function Gaussian(d,a,b,tau){
 if(!(tau>0))return NaN;
 let {x,y,h,n,rot}=d,C=.25/tau,sum=0;
 for(let i=0;i<n;i++){
   let dx=x[i]-a,dy=y[i]-b,v=C*(dx*dx+dy*dy);
   if(v<40)sum+=h[i]*Math.exp(-v)*(rot?y[i]*i0e(2*C*b*y[i]):1);
 }
 return sum*(rot?2*C:Math.sqrt(C/pi));
}
function crossing(d){
 const {x,y,n}=d,out=[];
 for(let i=0;i<n;i++){
  let k=(i+1)%n,X=x[i],Y=y[i],a=x[k]-X,b=y[k]-Y;
  let minx=Math.min(X,x[k]),maxx=Math.max(X,x[k]),miny=Math.min(Y,y[k]),maxy=Math.max(Y,y[k]);
  for(let j=i+2;j<n;j++){
   let l=(j+1)%n;if(l===i)continue;
   if((x[j]<minx&&x[l]<minx)||(x[j]>maxx&&x[l]>maxx)||(y[j]<miny&&y[l]<miny)||(y[j]>maxy&&y[l]>maxy))continue;
   let c=x[l]-x[j],e=y[l]-y[j],D=a*e-b*c;
   if(Math.abs(D)<1e-8*hyp(a,b)*hyp(c,e))continue;
   let t=((x[j]-X)*e-(y[j]-Y)*c)/D,u=((x[j]-X)*b-(y[j]-Y)*a)/D;
   if(t>=-1e-8&&u>=-1e-8&&t<=1+1e-8&&u<=1+1e-8){
     let p=[X+t*a,Y+t*b];
     if(!out.some(w=>hyp(w[0]-p[0],w[1]-p[1])<d.g.hmin*.03))out.push(p);
   }
  }
 }
 return out;
}
// Multi-start pattern search in (axial coordinate, transverse coordinate, log sqrt(tau)).
function entropy(d,crosses){
 let {x,y,n,rot,g}=d,X=Math.min(...x),Y=Math.min(...y),W=Math.max(...x)-X,H=Math.max(...y)-Y;
 let lo=1.25*g.hmax,hi=hyp(W,rot?2*(Y+H):H),starts=[],K=[];
 let cx=X+.5*W,cy=Y+.5*H;
 starts.push([cx,cy],...crosses.slice(0,16));
 if(rot)for(let j=0;j<=4;j++)starts.push([X+W*j/4,0]);
 for(let j=0;j<12;j++){
  let i=Math.floor(n*j/12);starts.push([x[i],y[i]],[(x[i]+cx)*.5,(y[i]+cy)*.5]);
 }
 function tryG(a,b,r){
  a=clamp(a,X,X+W);b=clamp(b,rot?0:Y,Y+H);r=clamp(r,lo,hi);
  return {a,b,r,f:Gaussian(d,a,b,r*r)};
 }
 for(let k=0;k<=12;k++){
   let r=lo*(hi/lo)**(k/12),best={f:-Infinity};
   for(let [a,b] of starts){
    let p=tryG(a,b,r);if(p.f>best.f)best=p;
   }
   K.push(best);
 }
 K.sort((a,b)=>b.f-a.f);
 let best=K[0],list=[];
 for(let w of K){
  if(list.some(p=>Math.abs(Math.log(w.r/p.r))<.42&&hyp(w.a-p.a,w.b-p.b)<w.r))continue;
  list.push(w);if(list.length>=4)break;
 }
 for(let w of list){
  let z=w,u=.6;
  for(let c=0;c<60&&u>.0002;c++){
    let p=z,L=z.r*u;
    for(let j of [-1,1]){
      for(let t of [tryG(z.a+j*L,z.b,z.r),tryG(z.a,z.b+j*L,z.r),tryG(z.a,z.b,z.r*Math.exp(j*u*.6))])if(t.f>p.f)p=t;
    }
    if(p===z)u*=.5;
    z=p;
  }
  if(z.f>best.f)best=z;
 }
 return {...best,lo,hi,edge:best.r<lo*1.005||best.r>hi*.995};
}
function field(run,m,a,s,solve=true){
 let f=at(run,m,a,s);if(!f)return null;
 let d=quadrature(f,m.rot),tau=-s/(a.q*a.q),c=crossing(d);
 let theta=Math.sqrt(tau)>=1.25*d.g.hmax?Gaussian(d,a.px,a.py,tau):null;
 let e=solve?entropy(d,c):null;
 if(e&&theta!=null&&theta>e.f&&Math.sqrt(tau)<=e.hi)e={...e,f:theta,a:a.px,b:a.py,r:Math.sqrt(tau),edge:false};
 return {f,d,s,c,theta,e};
}
function section(f,a,rot=false){
 let n=f.x.length,U=[];
 for(let sign of rot?[1,-1]:[1]){
  let x=A(n),y=A(n);
  for(let i=0;i<n;i++){x[i]=(f.x[i]-a.px)*a.q;y[i]=(sign*f.y[i]-a.py)*a.q;}
  U.push({x,y});
 }
 return U;
}
function segments(curves){
 let out=[];
 for(let {x,y} of curves){
  for(let i=0;i<x.length;i++){
   let k=(i+1)%x.length,dx=x[k]-x[i],dy=y[k]-y[i];
   out.push([x[i],y[i],dx,dy,1/(dx*dx+dy*dy)]);
  }
 }
 return out;
}
function nearest(x,y,S){
 let m=Infinity;
 for(let j=0;j<S.length;j++){
  let w=S[j],dx=x-w[0],dy=y-w[1],u=clamp((dx*w[2]+dy*w[3])*w[4],0,1);
  m=Math.min(m,(dx-u*w[2])**2+(dy-u*w[3])**2);
 }
 return Math.sqrt(m);
}
function dist4(S,T){
 function direct(P,R){
   let max=-1;
   for(let [x,y,dx,dy] of P){
    for(let u of [0,.5]){
     let a=x+dx*u,b=y+dy*u;
     if(a*a+b*b<=16)max=Math.max(max,nearest(a,b,R));
    }
   }
   return max;
 }
 let a=direct(S,T),b=direct(T,S);
 return a<0||b<0?null:Math.max(a,b);
}
function grimError(S,s){
 let val=0;
 for(let j=-40;j<=40;j++){
   let v=1.2*j/40,u=-s+Math.log(Math.cos(v));
   val=Math.max(val,nearest(u,v,S));
 }
 return val;
}
