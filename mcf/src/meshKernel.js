
'use strict';
// Unit icosphere and a smooth positive radial graph, followed by an affine stretch.
function makeMesh(level=4,sphere=false){
 let g=(1+Math.sqrt(5))/2,pts=[],tri=[];
 for(let [x,y,z] of [[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]])add(x,y,z);
 function add(x,y,z){let d=Math.hypot(x,y,z);pts.push([x/d,y/d,z/d]);return pts.length-1;}
 tri=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let k=0;k<level;k++){
   let cache=new Map(),out=[];
   function mid(i,j){
    let key=Math.min(i,j)*1e6+Math.max(i,j);
    if(!cache.has(key)){let a=pts[i],b=pts[j];cache.set(key,add(a[0]+b[0],a[1]+b[1],a[2]+b[2]));}
    return cache.get(key);
   }
   for(let [i,j,l] of tri){
     let p=mid(i,j),q=mid(j,l),r=mid(l,i);
     out.push([i,p,r],[p,j,q],[r,q,l],[p,q,r]);
   }
   tri=out;
 }
 const lobes=[
  [-.81,.61,.26,.57,12],[.86,.51,.24,.48,15],[.19,-.85,.4,.47,16],
  [-.77,-.38,.51,.41,16],[.12,.15,1,-.43,14],[.03,.98,.04,-.33,16],
  [.61,-.23,.79,.4,18],[-.45,.45,-.83,.36,14],[-.51,-.43,-.84,.47,13],
  [.76,-.42,-.55,-.29,15],[-.46,.1,.93,-.3,18],[.78,.17,.47,-.32,22],
  [.17,.72,.68,.32,20],[-.15,-.59,.83,-.27,20],[.52,.31,-.79,.4,17],
  [-.94,-.06,-.17,-.31,17],[.06,-.93,-.4,.29,18],[.08,.08,-.99,-.24,16]
 ];
 let n=pts.length,P=new Float64Array(n*3);
 for(let i=0;i<n;i++){
   let [x,y,z]=pts[i],r=1;
   for(let [u,v,w,b,k] of lobes)r+=b*Math.exp(k*((u*x+v*y+w*z)/Math.hypot(u,v,w)-1));
   P.set(sphere?[x,y,z]:[1.13*r*x,.94*r*y,.96*r*z],i*3);
 }
 return {P,T:Uint32Array.from(tri.flat()),n};
}
function meshFlow(level=4,sphere=false,steps=200,dt=.001,progress=null){
 const {P,T,n}=makeMesh(level,sphere),L=n*3,vec=()=>new Float64Array(L),v=()=>new Float64Array(n);
 const mass=v(),diag=v(),weights=new Float64Array(T.length),to=new Uint32Array(T.length),R=vec(),Z=vec(),D=vec(),K=vec(),normal=vec();
 const frames=[];let start=performance.now(),maxIter=0,minQuality=1,maxRel=0;
 for(let f=0;f<T.length;f+=3){to[f]=T[f+1];to[f+1]=T[f+2];to[f+2]=T[f];}
 function op(U,V,addMass){
   for(let i=0;i<n;i++){
    let k=3*i,g=addMass?mass[i]:0;V[k]=g*U[k];V[k+1]=g*U[k+1];V[k+2]=g*U[k+2];
   }
   for(let k=0;k<T.length;k++){
    let i=3*T[k],j=3*to[k],w=weights[k];
    for(let h=0;h<3;h++){let t=w*(U[i+h]-U[j+h]);V[i+h]+=t;V[j+h]-=t;}
   }
 }
 let area0=0;
 for(let step=0;step<=steps;step++){
   mass.fill(0);diag.fill(0);normal.fill(0);
   let area=0,volume=0,quality=1;
   for(let f=0;f<T.length;f+=3){
     let i=T[f],j=T[f+1],k=T[f+2],a=3*i,b=3*j,c=3*k;
     let x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
     let u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];
     let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,B=Math.sqrt(nx*nx+ny*ny+nz*nz);
     area+=.5*B;volume+=(nx*P[a]+ny*P[a+1]+nz*P[a+2])/6;
     for(let index=f;index<f+3;index++){
       let h=T[index];mass[h]+=B/6;normal[3*h]+=nx;normal[3*h+1]+=ny;normal[3*h+2]+=nz;
     }
     let dot=x*u+y*v+z*w,xx=x*x+y*y+z*z,uu=u*u+v*v+w*w;
     quality=Math.min(quality,Math.sqrt(3)*B/(xx+uu-dot));
     let h=.5*dt/B,wa=h*dot,wb=h*(xx-dot),wc=h*(uu-dot);
     weights[f]=wc;weights[f+1]=wa;weights[f+2]=wb;
     diag[i]+=wb+wc;diag[j]+=wc+wa;diag[k]+=wa+wb;
   }
   if(!Number.isFinite(area)||quality<.015||volume<=0||step&&area>frames[step-1].area*(1+1e-10))throw Error('Mesh quality');
   if(step===0)area0=area;
   minQuality=Math.min(minQuality,quality);
   op(P,R,false);
   let B=0,zz=0,dis=0,hmax=0,H=new Float32Array(n);
   for(let i=0;i<n;i++){
     let p=3*i,nn=Math.hypot(normal[p],normal[p+1],normal[p+2]),val=0;
     diag[i]=1/(mass[i]+diag[i]);
     for(let a=p;a<p+3;a++){
       normal[a]/=nn;R[a]*=-1;val+=R[a]*normal[a];
       Z[a]=D[a]=R[a]*diag[i];zz+=Z[a]*R[a];B+=R[a]*R[a];
     }
     H[i]=val/(dt*mass[i]);hmax=Math.max(hmax,Math.abs(H[i]));dis+=mass[i]*H[i]**2;
   }
   frames.push({P:new Float32Array(P),N:new Float32Array(normal),H,area,volume,dis,quality,hmax,t:step*dt});
   if(step===steps)break;
   // Solve (M + dt S) delta = -dt S P by diagonally preconditioned CG.
   let relative=1,iter=0;
   for(;iter<100&&relative>1e-7;iter++){
     op(D,K,true);
     let prod=0;for(let l=0;l<L;l++)prod+=D[l]*K[l];
     let alpha=zz/prod,g=0,sum=0;
     for(let i=0;i<n;i++)for(let l=i*3;l<i*3+3;l++){
       P[l]+=alpha*D[l];R[l]-=alpha*K[l];sum+=R[l]*R[l];
       Z[l]=diag[i]*R[l];g+=R[l]*Z[l];
     }
     let beta=g/zz;for(let l=0;l<L;l++)D[l]=Z[l]+beta*D[l];zz=g;
     relative=Math.sqrt(sum/B);
   }
   maxIter=Math.max(maxIter,iter);maxRel=Math.max(maxRel,relative);
   if(!Number.isFinite(relative)||relative>1e-5)throw Error('Linear solve');
   if(progress&&step%20===0)progress(step);
 }
 return {T,n,frames,minQuality,maxIter,maxRel,dt,area0,ms:performance.now()-start};
}
