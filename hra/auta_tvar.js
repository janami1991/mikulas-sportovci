/* TVORBA TVARŮ OSOBNÍCH AUT – hra tento soubor nenačítá. Spočítá karoserie a uloží je do auta_data.js (hotové tvary, které hra jen rozbalí).
   Vlastní tvary bez značek a log. Rozměry typů jsou v auta.js (MODELY.autoT).
   Karoserie = hladké těleso popsané vzdáleností F(x,y,z) (spodek + kabina, oblé přechody); síť se na něj promítne a světla, skla, spáry, masky a podběhy se do ní přesně vyříznou.
   Vše jede přes jeden lakový materiál (barva auta = uP) a jedno sklo. Přídí k +z, počátek na zemi. */
'use strict';
(()=>{const G=GFX,X=MODELY,PI=Math.PI,H=PI/2,{ss,rbox,cyl,sph,tor,lath,tube,loft,bar}=G,K=c=>new THREE.Color(c);
const V={h:.092,j:1.45};
const smax=(a,b,k)=>{const h=k-Math.abs(a-b);return h>0?Math.max(a,b)+h*h/(4*k):Math.max(a,b)},smin=(a,b,k)=>-smax(-a,-b,k),lp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>x<a?a:x>b?b:x;
/* hladká křivka body [x,y] bez překmitů */
function sp(P){P=P.slice().sort((a,b)=>a[0]-b[0]);const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));m.push(d[0]);for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));m.push(d[n-2]);
  const f=x=>{if(x<=P[0][0])return P[0][1]+(x-P[0][0])*m[0];if(x>=P[n-1][0])return P[n-1][1]+(x-P[n-1][0])*m[n-1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,t2=t*t,t3=t2*t;return P[i][1]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+P[i+1][1]*(3*t2-2*t3)+m[i+1]*h*(t3-t2)};
  /* tabulka po 2 mm (rychlejší než počítat křivku pokaždé) */const a=P[0][0]-.4,k=500,q=new Float64Array(Math.ceil((P[n-1][0]+.4-a)*k)+2);for(let i=0;i<q.length;i++)q[i]=f(a+i/k);return x=>{let u=(x-a)*k;if(u<0||u>=q.length-1)return f(x);const i=u|0;u-=i;return q[i]+(q[i+1]-q[i])*u}}
/* vzdálenost od mnohoúhelníku (uvnitř záporná), r = zaoblení rohů */
const poly=(P,r)=>{r=r||0;return(x,y)=>{let d=1e9,s=1;for(let i=0,j=P.length-1;i<P.length;j=i++){const ex=P[j][0]-P[i][0],ey=P[j][1]-P[i][1],wx=x-P[i][0],wy=y-P[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const a=y>=P[i][1],b=y<P[j][1],c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s}return s*Math.sqrt(d)-r}};

const T=X.autoT;
/* ===================== TVAR ===================== */
function teleso(p){const S=sp(p.S),Y=sp(p.Y),fp=sp([[.12,.1],[.2,.055],[.32,.012],[.45,0],[.58,.01],[.7,.035],[.85,.1]].map(q=>[q[0]*(p.S[p.S.length-1][1]/.655),q[1]*(p.old?.5:1)])),rp=sp([[.15,.09],[.28,.02],[.42,0],[.6,.008],[.8,.035],[1.0,.09]]),wsl=Math.hypot(p.wt-p.ws,p.yt-p.hc),rsl=Math.hypot(p.rt-p.rs,p.yr-p.hr),ck=p.old?.3:.42,dk=p.deck||p.zr<p.rs-.2?0:.09;
  const zW=(X,y)=>{const t=(y-p.hc)/(p.yt-p.hc);return p.ws+(p.wt-p.ws)*t-.17*X*X/.64+.03*Math.sin(PI*cl(t,0,1))},zR=(X,y)=>{const t=Math.max(0,(y-p.hr)/(p.yr-p.hr));return p.rs+(p.rt-p.rs)*t+.09*X*X/.64-.025*Math.sin(PI*cl(t,0,1))};
  const wb=(y,z)=>{const s=S(z),t=Math.max(0,(y-s)/(p.yt-s));return lp(p.Wb,p.Wr,t)+.02*Math.sin(PI*cl(t,0,1))-(z>.1?.055*(z-.1)*(z-.1):.03*(z-.1)*(z-.1)*(p.van?.2:1))};
  const W=(y,z)=>{const a=Math.max(0,(z-.7)/(p.zf-.7)),b=Math.max(0,(-z-.9)/(-p.zr-.9)),s=S(z),yc=s-(p.old?.1:.15),y0=p.yb+.13;let w=p.W-.085*a*a-.05*b*b;
    /* prolis: nad hranou se bok láme dovnitř, pod ní mírně vydutý */if(y>yc)w-=(p.van?.35:1)*(.05*(y-yc)/(s-yc)+.02*Math.pow((y-yc)/(s-yc),2));else if(y>y0)w-=(p.old?.004:.016)*Math.sin(PI*(y-y0)/(yc-y0));if(y<y0)w-=.05*Math.pow((y0-y)/(y0-p.yb),1.5);
    for(const q of p.wz){const d=Math.hypot(z-q,y-p.r)-p.R-.02;w+=(p.old?.008:.02)*Math.exp(-d*d/.0036)}return w};
  const F=(x,y,z)=>{const X=Math.abs(x),s=S(z),e=.05,ds=(S(z+e)-S(z-e))/(2*e);
    const hood=z>p.ws-.3?ss(p.ws-.3,p.ws+.1,z):0,top=(y-(s+dk*ss(p.rs+.42,p.rs+.12,z)+.028*(1-X*X/.6)+hood*.014*Math.exp(-Math.pow((X-.5)/.07,2))))/Math.sqrt(1+ds*ds);let a=(X-W(y,z))*.99;
    const fr=(z-(p.zf-.19*Math.pow(X/p.W,2.5)-fp(y)))*.96,re=((p.zr+.12*Math.pow(X/p.W,3)+rp(y/(p.van||p.st===2?1.15:1)))-z)*.97,bo=p.yb+.05*ss(p.wz[0]+p.R,p.zf,z)+.07*ss(-p.wz[1]+p.R,-p.zr,-z)-y;
    a=smax(a,fr,ck);a=smax(a,re,p.old?.2:.3);a=smax(a,top,p.old?.07:.1);a=smax(a,bo,.06);
    if(y<s-.32)return a;
    const t=y>p.yt?1:0;let g=(X-wb(y,z))*.93;g=smax(g,(z-zW(X,y))*(p.yt-p.hc)/wsl,.12);g=smax(g,(zR(X,y)-z)*(p.yr-p.hr)/rsl,p.van?.06:.13);g=smax(g,y-(Y(z)-.05*X*X/.36),p.van?.1:.1);
    g+=Math.max(0,s-.08-y);return smin(a,g,p.van?.09:.045)};
  return{F,S,Y,zW,zR,W,wb}}

/* ===================== SÍŤ ===================== */
/* plocha F=0 z mřížky (duální síť), vyhlazení a promítnutí; T = trojúhelníky, k = třída */
class Sit{constructor(p,h){this.b=teleso(p);this.F=this.b.F;this.P=[];this.N=[];this.T=[];this.k=[];const F=this.F,nx=Math.ceil(.98/h)+2,x0=-nx*h,NX=2*nx+1,y0=p.yb-2*h,NY=Math.ceil((p.Y.reduce((a,b)=>Math.max(a,b[1]),0)+2*h-y0)/h)+1,z0=p.zr-2*h,NZ=Math.ceil((p.zf+2*h-z0)/h)+1,V=new Float32Array(NX*NY*NZ),id=(i,j,k)=>i+NX*(j+NY*k);
    for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<=nx;i++)V[id(i,j,k)]=V[id(NX-1-i,j,k)]=F(x0+i*h,y0+j*h,z0+k*h);
    const C=new Map(),E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float32Array(8);
    for(let k=0;k<NZ-1;k++)for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){let m=0;for(let c=0;c<8;c++){v[c]=V[id(i+(c&1),j+(c>>1&1),k+(c>>2))];if(v[c]<0)m|=1<<c}if(m===0||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=lp(a&1,b&1,t);y+=lp(a>>1&1,b>>1&1,t);z+=lp(a>>2,b>>2,t);n++}
      C.set(id(i,j,k),this.P.length);this.P.push([x0+(i+x/n)*h,y0+(j+y/n)*h,z0+(k+z/n)*h])}
    const q=(a,b,c,d,f)=>{if(a===undefined||b===undefined||c===undefined||d===undefined)return;f?this.T.push([a,b,c],[a,c,d]):this.T.push([a,c,b],[a,d,c])};
    for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const o=V[id(i,j,k)]<0,g=(a,b,c)=>C.get(id(a,b,c));
      if(o!==V[id(i+1,j,k)]<0)q(g(i,j-1,k-1),g(i,j,k-1),g(i,j,k),g(i,j-1,k),o);if(o!==V[id(i,j+1,k)]<0)q(g(i-1,j,k-1),g(i-1,j,k),g(i,j,k),g(i,j,k-1),o);if(o!==V[id(i,j,k+1)]<0)q(g(i-1,j-1,k),g(i,j-1,k),g(i,j,k),g(i-1,j,k),o)}
    /* vyhlazení po ploše */const nb=this.P.map(()=>new Set());for(const t of this.T)for(let i=0;i<3;i++){nb[t[i]].add(t[(i+1)%3]);nb[t[i]].add(t[(i+2)%3])}
    for(let it=0;it<3;it++){const Q=this.P.map((p,i)=>{let x=0,y=0,z=0,n=0;for(const j of nb[i]){x+=this.P[j][0];y+=this.P[j][1];z+=this.P[j][2];n++}return n?[lp(p[0],x/n,.55),lp(p[1],y/n,.55),lp(p[2],z/n,.55)]:p});this.P=Q;for(let i=0;i<Q.length;i++)this.prom(i,1)}
    for(let i=0;i<this.P.length;i++)this.prom(i,2,true);this.k=this.T.map(()=>'p')}
  grad(p){const F=this.F,e=.004,x=F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),y=F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),z=F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e),l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l,l/(2*e)]}
  prom(i,n,nor){const p=this.P[i];let g;for(let k=0;k<n;k++){g=this.grad(p);const f=cl(this.F(p[0],p[1],p[2])/Math.max(.5,g[3]),-.04,.04);p[0]-=g[0]*f;p[1]-=g[1]*f;p[2]-=g[2]*f}if(nor)this.N[i]=this.grad(p)}
  add(p){const i=this.P.length;this.P.push(p);this.prom(i,1,true);return i}
  /* rozdělí hrany: ma(a,b) = má se dělit, te(a,b) = kde; sousedi se dělí stejně, takže nevznikají díry */
  del(ma,te){const M=new Map(),nov=[],e=(a,b)=>{const A=a<b?a:b,B=a<b?b:a;if(!ma(A,B))return-1;const k=A*1e6+B;let r=M.get(k);if(r===undefined){const t=te(A,B),P=this.P[A],Q=this.P[B];r=this.add([lp(P[0],Q[0],t),lp(P[1],Q[1],t),lp(P[2],Q[2],t)]);M.set(k,r);nov.push(r)}return r};
    const T=[],k=[],L=this.T.length;for(let i=0;i<L;i++){const t=this.T[i],a=t[0],b=t[1],c=t[2],z=this.k[i],A=e(a,b),B=e(b,c),C=e(c,a),n=(A>=0)+(B>=0)+(C>=0);if(!n){T.push(t);k.push(z);continue}const u=(...t)=>{T.push(t);k.push(z)};if(n===3){u(a,A,C);u(A,b,B);u(C,B,c);u(A,B,C)}else{let q=[a,b,c],m=[A,B,C];if(n===1)while(m[0]<0){q=[q[1],q[2],q[0]];m=[m[1],m[2],m[0]]}else while(m[2]>=0){q=[q[1],q[2],q[0]];m=[m[1],m[2],m[0]]}
        if(n===1){u(q[0],m[0],q[2]);u(m[0],q[1],q[2])}else{u(m[0],q[1],m[1]);if(this.dl(q[0],m[1])<this.dl(m[0],q[2])){u(q[0],m[0],m[1]);u(q[0],m[1],q[2])}else{u(q[0],m[0],q[2]);u(m[0],m[1],q[2])}}}}this.T=T;this.k=k;return nov}
  dl(x,y){const a=this.P[x],b=this.P[y];return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
  hod(f){const D=[];return i=>{while(D.length<this.P.length){const j=D.length;D.push(f(this.P[j],this.N[j]))}return D[i]}}
  zjemni(f,l,m){l*=JEM;const D=this.hod(f);this.del((a,b)=>{const x=Math.abs(D(a)),y=Math.abs(D(b)),q=m||.06;return(x<q||y<q)&&this.dl(a,b)>l},()=>.5)}
  /* vrcholy těsně u řezu se na něj posunou (místo tenkých třísek) */
  prichyt(f,D,ok){const Z=this.Z||(this.Z=[]);for(const t of this.T)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],x=D(a),y=D(b);if((x<0)===(y<0)||ok&&!ok(a,b))continue;const s=x/(x-y),v=s<.3?a:s>.7?b:-1;if(v<0||Z[v])continue;const P=this.P[a],Q=this.P[b];this.P[v]=[lp(P[0],Q[0],s),lp(P[1],Q[1],s),lp(P[2],Q[2],s)];this.prom(v,1,true);Z[v]=1;D.set(v,0)}}
  zam(n){const Z=this.Z||(this.Z=[]);for(const i of n)Z[i]=1}
  mapa(f){const A=[],d=i=>{while(A.length<this.P.length){const j=A.length;A.push(f(this.P[j],this.N[j]))}return A[i]};d.set=(i,v)=>{d(i);A[i]=v};return d}
  /* vyřízne oblast f<0 a dá jí třídu k (jen z tříd z) */
  rez(f,k,z){const D=this.mapa(f);this.prichyt(f,D);this.zam(this.del((a,b)=>{const x=D(a),y=D(b);return(x<0)!==(y<0)&&Math.abs(x)>4e-4&&Math.abs(y)>4e-4},(a,b)=>{const x=D(a),y=D(b);let t=x/(x-y);const P=this.P[a],Q=this.P[b],N=this.N[a],O=this.N[b];for(let i=0;i<2;i++){const m=f([lp(P[0],Q[0],t),lp(P[1],Q[1],t),lp(P[2],Q[2],t)],[lp(N[0],O[0],t),lp(N[1],O[1],t),lp(N[2],O[2],t)]);t=cl(t-m/(y-x),.02,.98)}return t}));
    if(k!==undefined)for(let i=0;i<this.T.length;i++){if(z&&!z.includes(this.k[i]))continue;const t=this.T[i],a=this.b0(D,t[0]),b=this.b0(D,t[1]),c=this.b0(D,t[2]);if(a+b+c<0&&Math.min(a,b,c)<-3e-4)this.k[i]=k}}
  b0(D,i){return D(i)}
  /* spára: tenká čára d=0 v oblasti lim<0 */
  cara(d,lim,w,k,z){const D=this.mapa(d),L=this.hod(lim),v=(a,b)=>Math.min(L(a),L(b))<.03;this.prichyt(d,D,v);this.zam(this.del((a,b)=>{const x=D(a),y=D(b);return(x<0)!==(y<0)&&Math.abs(x)>5e-4&&Math.abs(y)>5e-4&&v(a,b)},(a,b)=>{const x=D(a);return cl(x/(x-D(b)),.02,.98)}));this.rez((p,n)=>Math.max(Math.abs(d(p,n))-w,lim(p,n)),k||'sp',z||['p'])}}
const JEM=V.j;

/* ===================== POVRCHY ===================== */
/* c barva, m kov, r drsnost, k lesklý lak navrch, e svit, i zapuštění, l = lak v barvě auta */
const D={p:{c:0xffffff,m:.18,r:.5,k:1,l:1},sp:{c:0x07080a,m:0,r:.9,k:0,i:.004},pl:{c:0x15171a,m:0,r:.62,k:.12},gu:{c:0x0c0d0f,m:0,r:.8,k:0},lc:{c:0x08090b,m:0,r:.35,k:.9},ch:{c:0xd4d9de,m:1,r:.16,k:0},al:{c:0xaeb4bb,m:.85,r:.32,k:.35},hl:{c:0x6d747c,m:.9,r:.3,k:0},tm:{c:0x0b0c0e,m:.1,r:.75,k:0},
 lz:{c:0x2b3138,m:.7,r:.28,k:0},ls:{c:0xeef3f8,m:.2,r:.35,k:0,e:.55},lk:{c:0xf6f8fa,m:.9,r:.12,k:0,e:.12},lo:{c:0xb5641e,m:.2,r:.4,k:.3},tz:{c:0x5a0c10,m:.25,r:.35,k:0,e:.1},ts:{c:0xe0231b,m:0,r:.4,k:0,e:.55},tw:{c:0xcfd2d2,m:.3,r:.3,k:0},pd:{c:0x23262b,m:0,r:.85,k:0},se:{c:0x2c2f35,m:0,r:.95,k:0},sn:{c:0xeef3fa,m:0,r:.95,k:0},ku:{c:0xe3b48f,m:0,r:.8,k:0},bu:{c:0x3d4a63,m:0,r:.95,k:0},va:{c:0x3a2a1f,m:0,r:.95,k:0}};
for(const k in D){const d=D[k];d.C=K(d.c);d.i=d.i||0;d.e=d.e||0}
/* sběrač geometrie */
class Sb{constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.s=[];this.x=[]}
  v(p,n,d,o){this.p.push(p[0]-n[0]*o,p[1]-n[1]*o,p[2]-n[2]*o);this.n.push(n[0],n[1],n[2]);this.c.push(d.C.r,d.C.g,d.C.b);this.a.push(d.l?1:0,d.m,d.r,d.k);this.s.push(d.e);return this.p.length/3-1}
  geo(g,t,x,y,z,rx,ry,rz,sx,sy,sz){const d=typeof t==='string'?D[t]:t,m=new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),new THREE.Vector3(sx===undefined?1:sx,sy===undefined?sx===undefined?1:sx:sy,sz===undefined?sx===undefined?1:sx:sz)),nm=new THREE.Matrix3().getNormalMatrix(m),P=g.attributes.position,N=g.attributes.normal,o=this.p.length/3,a=new THREE.Vector3(),b=new THREE.Vector3();
    for(let i=0;i<P.count;i++){a.fromBufferAttribute(P,i).applyMatrix4(m);b.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.v([a.x,a.y,a.z],[b.x,b.y,b.z],d,0)}const I=g.index,f=m.determinant()<0,n=I?I.count:P.count;for(let i=0;i<n;i+=3){const u=I?I.getX(i):i,v=I?I.getX(i+1):i+1,w=I?I.getX(i+2):i+2;f?this.x.push(o+u,o+w,o+v):this.x.push(o+u,o+v,o+w)}return this}
  hot(){const g=new THREE.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('a',this.a,4);f('sv',this.s,1);g.setIndex(this.x);g.computeBoundingSphere();return g}}
/* sklo: c zabarvení, o krytí */
const SKL={gl:[0x0d1412,.42],gz:[0x07090a,.78],gc:[0xdfe8ee,.1],gr:[0xc0141a,.34]};

/* ===================== STAVBA AUTA ===================== */
function postav(typ,low){const p=T[typ],s=new Sit(p,low?.14:V.h),b=s.b,O=new Sb(),Z=new Sb(),W=p.W,zs=p.zf-.12,hN=p.S[p.S.length-1][1],hk=hN-.655;
  const AX=q=>Math.abs(q[0]),bok=(n,m)=>((m||.45)-Math.abs(n[0]))*.25,U=q=>AX(q)+.85*Math.max(0,zs-q[2]),UZ=q=>AX(q)+.85*Math.max(0,q[2]-(p.zr+.1));
  const L=a=>low?null:a;
  /* podběhy */
  for(const w of p.wz){const f=q=>Math.max(Math.hypot(q[2]-w,q[1]-p.r)-p.R,(W-.3)-AX(q));if(!low)s.zjemni(f,.05);s.rez(f,'x')}
  /* boční okna: těsnění, sloupky, skla */
  {const cc=y=>lp(p.C,p.C1,(y-p.S[2][1])/(p.yt-p.S[2][1])),okno=(q,n)=>{const X=.72,z=q[2],y=q[1];let d=smax(b.S(z)+.03-y,y-(b.Y(z)-.05-.028*1.2),.05);d=smax(d,(z-(b.zW(X,y)-.055))*(p.yt-p.hc)/Math.hypot(p.wt-p.ws,p.yt-p.hc),.07);if(p.van)d=smax(d,(p.B+.05)-z,.05);else d=smax(d,(cc(y)-z)*.92,.09);return Math.max(d,bok(n,.5))};
    if(!low)s.zjemni(okno,.04,.03);s.rez(okno,'gu',['p']);if(!low)s.rez((q,n)=>okno(q,n)+.013,'gl',['gu']);else s.k=s.k.map(k=>k==='gu'?'gz':k);
    if(!low&&!p.van){const sl=(z0,w)=>(q,n)=>Math.max(Math.abs(q[2]-z0-(q[1]-1.1)*.1)-w,bok(n));s.rez(sl(p.B,.042),'lc',['gl']);s.cara(q=>q[2]-p.B-(q[1]-1.1)*.1,(q,n)=>Math.max(bok(n),b.S(q[2])+.02-q[1]),.003,'sp',['lc']);if(p.Q)s.rez(sl(p.Q,.028),'lc',['gl']);s.k=s.k.map((k,i)=>{if(k!=='gl')return k;const t=s.T[i],z=(s.P[t[0]][2]+s.P[t[1]][2]+s.P[t[2]][2])/3;return z<p.B?'gz':k})}}
  /* čelní a zadní sklo */
  {const cel=(o)=>(q,n)=>{const y=q[1],x=AX(q),e=b.wb(y,b.zW(.7,y));let d=smax(x-(e-.052)+o,p.hc+.02+.035*(1-x*x/.5)-y+o,.06);d=smax(d,y-(p.yt-.012)+o,.07);return Math.max(d,(.25-n[2])*.3,(p.wt-.25)-q[2])};if(!low)s.zjemni(cel(0),.045,.03);s.rez(cel(0),low?'gz':'lc',['p']);if(!low)s.rez(cel(.02),'gl',['lc']);
   const zad=o=>(q,n)=>{const y=q[1],x=AX(q),e=b.wb(y,b.zR(.7,y))-(p.van?.1:.075);let d=smax(x-e+o,p.hr+.035-y+o,.07);d=smax(d,y-(p.yr-.02)+o,.07);if(p.van)d=Math.max(d,.03-x+o);return Math.max(d,(n[2]+.12)*.3,q[2]-(p.rt+.35))};if(!low)s.zjemni(zad(0),.045,.03);s.rez(zad(0),low?'gz':'lc',['p']);if(!low)s.rez(zad(.022),'gz',['lc'])}
  /* předek */
  const vp=q=>(p.wz[0]+p.R+.02)-q[2],Pf=(P,r)=>{const f=poly(P.map(a=>[a[0],a[1]+hk]),r);return(q,n)=>Math.max(f(U(q),q[1]),vp(q),(.1-n[2]*1-Math.abs(n[0])*.4)*.05)},Pz=(P,r)=>{const f=poly(P,r);return(q,n)=>Math.max(f(UZ(q),q[1]),q[2]-(p.wz[1]-p.R-.02))};
  const vyr=(f,k,z,m)=>{if(!low){s.zjemni(f,m||.045,.03)}s.rez(f,k,z||['p'])};
  const st=p.st;let FL,MA,NA=[],ML;
  if(st===3){FL=[[.42,.55],[.42,.665],[.8,.665],[.86,.64],[.86,.55]];MA=[[-.4,.565],[-.4,.655],[.4,.655],[.4,.565]]}
  else if(st===0){FL=[[.47,.6],[.5,.655],[.72,.69],[1.12,.76],[1.16,.735],[1.0,.63],[.82,.575],[.55,.57]];MA=[[-.43,.585],[-.45,.645],[.45,.645],[.43,.585]];NA=[[[-.52,.275],[-.62,.41],[.62,.41],[.52,.275]]];ML=[[.7,.3],[.7,.39],[.86,.42],[.88,.33]]}
  else if(st===1){FL=[[.44,.59],[.46,.665],[.75,.7],[1.14,.77],[1.2,.75],[1.02,.65],[.86,.6]];MA=[[-.3,.5],[-.4,.655],[.4,.655],[.3,.5]];NA=[[[-.5,.255],[-.56,.365],[.56,.365],[.5,.255]]];ML=[[.64,.28],[.68,.38],[.88,.41],[.86,.3]]}
  else{FL=[[.47,.6],[.47,.69],[.8,.72],[1.08,.765],[1.12,.74],[1.02,.6],[.7,.575]];MA=[[-.34,.5],[-.42,.685],[.42,.685],[.34,.5]];NA=[[[-.5,.27],[-.56,.385],[.56,.385],[.5,.27]]];ML=[[.66,.3],[.68,.4],[.86,.42],[.86,.31]]}
  const fl=Pf(FL,.008);vyr(fl,low?'ls':'Fz');if(!low){const zuz=o=>(q,n)=>fl(q,n)+o;s.zjemni(fl,.03,.04);s.zjemni(fl,.016,.024);
    if(p.old){s.rez((q,n)=>Math.max(fl(q,n)+.01,U(q)-.72),'Fs',['Fz']);s.rez((q,n)=>Math.max(fl(q,n)+.006,.745-U(q)),'Fo',['Fz'])}
    else{/* denní svícení: linka podél spodní a vnitřní hrany, dva projektory */const li=q=>q[1]-(FL[0][1]+hk+.055+.16*Math.max(0,U(q)-.6));s.rez((q,n)=>Math.max(fl(q,n)+.0095,li(q)),'Fs',['Fz']);s.rez(zuz(.0225),'Fz',['Fs']);for(const[u,v,r]of[[.63,.632,.034],[.79,.655,.036]]){const c=q=>Math.hypot(U(q)-u,q[1]-v-hk)-r;s.zjemni(c,.016,.02);s.rez(c,'Fc',['Fz']);s.rez(q=>c(q)+.011,'Fk',['Fc'])}s.rez((q,n)=>Math.max(fl(q,n)+.012,.99-U(q),q[1]-(.715+hk)),'Fo',['Fz'])}}
  const ma=Pf(MA,.012);vyr(ma,low?'pl':'ch');if(!low){s.rez((q,n)=>ma(q,n)+(p.old?.005:.013),'Mz',['ch'])}for(const P of NA)vyr(Pf(P,.012),low?'pl':'Mz');if(ML&&!low){const m=Pf(ML,.012);vyr(m,'pl');const c=q=>Math.hypot(U(q)-(ML[0][0]+.085),q[1]-(ML[0][1]+ML[2][1])/2-hk)-.032;s.zjemni(c,.018,.02);s.rez(c,'Fc',['pl']);s.rez(q=>c(q)+.008,'Fk',['Fc'])}
  /* záď */
  let TL;const hZ=b.S(p.zr+.25);if(p.van||typ==='mpv'){const k=p.van?0:-.3;TL=[[.7,.62],[.7,hZ+.25+k],[.9,hZ+.27+k],[1.0,hZ+.05+k*.6],[1.0,.62]]}else if(p.old)TL=[[.44,hZ-.2],[.44,hZ-.045],[.92,hZ-.045],[.92,hZ-.2]];else if(typ==='suv')TL=[[.44,hZ-.17],[.44,hZ-.08],[.76,hZ-.045],[1.12,hZ+.0],[1.14,hZ-.06],[1.0,hZ-.21],[.7,hZ-.22]];else if(st===0)TL=[[.5,hZ-.2],[.5,hZ-.1],[.8,hZ-.06],[1.06,hZ-.02],[1.08,hZ-.1],[1.0,hZ-.25],[.76,hZ-.25]];else TL=[[.4,hZ-.17],[.4,hZ-.085],[.78,hZ-.06],[1.14,hZ-.015],[1.16,hZ-.05],[1.0,hZ-.2],[.78,hZ-.215]];
  const tl=Pz(TL,.01);vyr(tl,low?'ts':'Tz');if(!low){s.zjemni(tl,.03,.03);const y0=Math.min(...TL.map(a=>a[1])),y1=Math.max(...TL.map(a=>a[1])),ym=(y0+y1)/2;if(p.old||p.van||typ==='mpv'){const f=(a,b)=>(q,n)=>Math.max(tl(q,n)+.012,a-q[1],q[1]-b);if(p.old){s.rez((q,n)=>Math.max(tl(q,n)+.01,UZ(q)-.62),'Tw',['Tz']);s.rez((q,n)=>Math.max(tl(q,n)+.01,.79-UZ(q)),'Fo',['Tz'])}else{s.rez(f(y0,y0+(y1-y0)*.42),'Ts',['Tz']);s.rez(f(y0+(y1-y0)*.45,y0+(y1-y0)*.66),'Fo',['Tz']);s.rez(f(y0+(y1-y0)*.7,y0+(y1-y0)*.86),'Tw',['Tz'])}}
    else{s.rez((q,n)=>tl(q,n)+.011,'Ts',['Tz']);s.rez((q,n)=>tl(q,n)+.03,'Tz',['Ts']);s.rez((q,n)=>Math.max(tl(q,n)+.042,UZ(q)-.64),'Tw',['Tz']);s.rez((q,n)=>Math.max(tl(q,n)+.042,.67-UZ(q),q[1]-(hZ-.15)),'Fo',['Tz'])}}
  if(!low){
    /* spáry: dveře, kapota, víko, nárazníky, víčko nádrže */
    const ln=(d,lim,z)=>s.cara(d,(q,n)=>Math.max(lim(q,n),bok(n,.35)),.0028,'sp',z),y0=p.yb+.115,pod=q=>Math.max(q[1]-b.S(q[2])-.028,y0-q[1]),zB=q=>q[2]-p.B-(q[1]-1.1)*.1*ss(.6,1.1,q[1]);
    ln(q=>q[2]-p.d0-.05*Math.pow((q[1]-.6)/.4,2)*(q[1]<.6?-1:1),pod);ln(zB,pod);if(p.van){ln(q=>q[2]+.72,pod);ln(q=>q[1]-(b.S(q[2])-.16),q=>Math.max(q[2]+.75,-2.2-q[2]))}else{const zc=p.wz[1]+p.R*.55;ln(q=>q[2]-(zc+.5*Math.max(0,q[1]-.85)-.02),q=>Math.max(q[1]-b.S(q[2])-.028,.55-q[1]))}
    ln(q=>q[1]-y0,q=>Math.max(q[2]-p.d0+.02,(p.van?-.7:p.wz[1]+p.R)-q[2]));
    s.cara((q,n)=>AX(q)-(W-.155-.02*(q[2]-1)),(q,n)=>Math.max((.35-n[1])*.3,p.ws-.12-q[2],vp([0,0,q[2]+.0])>0?-.1:-.1,q[2]-(p.zf-.16),q[2]<p.ws-.12?.1:-1),.0028);
    s.cara(q=>q[1]-(hN+.018-.02*AX(q)*AX(q)),(q,n)=>Math.max(vp(q),AX(q)-.62,(.2-n[2])*.2),.0028);
    s.cara(q=>q[1]-(p.old?.52:.565+hk),(q,n)=>Math.max(p.wz[0]+.1-q[2],.88-U(q),q[1]-.95),.0028);
    const yn=p.old?.5:p.van?.55:.6;s.cara(q=>q[1]-yn,q=>q[2]-(p.wz[1]-p.R-.01),.0028);if(p.van)s.cara(q=>AX(q),q=>Math.max(q[2]-p.zr-.4,yn-q[1]),.003);
    s.cara(q=>UZ(q)-(p.van?.82:.72+.02*Math.sin(q[1]*9)),q=>Math.max(q[2]-(p.zr+.45),yn-q[1],q[1]-(p.deck?hZ+.02:p.hr+.03)),.0028);if(p.deck)s.cara(q=>q[2]-(p.rs-.05),(q,n)=>Math.max((.5-n[1])*.3,AX(q)-.68),.0028);
    {const f=q=>Math.abs(Math.hypot(Math.max(0,Math.abs(q[2]-p.wz[1]-.02)-.045),Math.max(0,Math.abs(q[1]-(hZ-.13))-.04))-.03)-.0022;if(!p.van){const g=(q,n)=>Math.max(f(q),bok(n),q[0]);s.cara(q=>Math.hypot(Math.max(0,Math.abs(q[2]-p.wz[1]-.02)-.045),Math.max(0,Math.abs(q[1]-(hZ-.13))-.04))-.03,(q,n)=>Math.max(bok(n),q[0]+.2,Math.hypot(q[2]-p.wz[1],q[1]-(hZ-.13))-.14),.0022)}}
    /* prahy, spodek nárazníků, difuzor */
    if(p.clad){s.rez((q,n)=>Math.max(q[1]-p.yb-.16,-1),'pl',['p']);for(const w of p.wz)s.rez((q,n)=>Math.max(Math.hypot(q[2]-w,q[1]-p.r)-p.R-.055,bok(n,.3)),'pl',['p'])}
    else s.rez(q=>q[1]-p.yb-(p.old?.05:.07)-.03*ss(-p.wz[1]+p.R,-p.zr,-q[2]),'pl',['p']);
    if(!p.old&&!p.van)s.rez((q,n)=>Math.max(poly([[-.56,p.yb],[-.48,p.yb+.17],[.48,p.yb+.17],[.56,p.yb]],.01)(AX(q),q[1]),(n[2]+.3)*.3),'pl',['p']);
    /* červené odrazky vzadu */if(!p.van)s.rez(q=>Math.max(Math.abs(q[1]-(p.old?.42:.4+hk*.8))-.014,Math.abs(UZ(q)-.78)-.085,q[2]-p.zr-.5),'Rr',['p']);
    if(p.old){/* plastové nárazníky */s.rez((q,n)=>Math.max(Math.abs(q[1]-.4)-.085,Math.max(vp(q),-vp(q)-9)),'pl',['p']);s.rez(q=>Math.max(Math.abs(q[1]-.4)-.085,q[2]-(p.wz[1]-p.R-.02)),'pl',['p'])}}
  if(window.CNT){const q={};for(const k of s.k)q[k]=(q[k]||0)+1;console.log(typ,low,JSON.stringify(q))}
  /* ---- výstup: každá třída vlastní vrcholy ---- */
  const MAP={p:['p'],sp:['sp'],pl:['pl'],gu:['gu'],lc:['lc'],ch:['ch'],Rr:['ts'],ls:['ls'],ts:['ts'],Mz:['tm',.03],Fz:['lz',.03,'gc'],Fs:['ls',.012,'gc'],Fc:['ch',.022,'gc'],Fk:['lk',.034,'gc'],Fo:['lo',.015,'gc'],Tz:['tz',.022,'gr'],Ts:['ts',.01,'gr'],Tw:['tw',.014,'gr'],gl:[null,.004,'gl'],gz:[null,.004,'gz']};
  if(low)MAP.gz=['lc'];
  const VO=new Map(),vz=(A,t,i,d,o)=>{const k=t+'|'+o+'|'+i+(A===Z?'z':'');let r=VO.get(k);if(r===undefined){r=A.v(s.P[i],s.N[i],d,o);VO.set(k,r)}return r},GS={};for(const k in SKL)GS[k]={C:K(SKL[k][0]),m:0,r:SKL[k][1],k:1,e:0,i:0};
  const hr=new Map();
  for(let i=0;i<s.T.length;i++){const k=s.k[i],m=MAP[k];if(!m)continue;const t=s.T[i];if(m[0]){const d=D[m[0]],o=m[1]===undefined?d.i:m[1];for(const j of t)O.x.push(vz(O,m[0],j,d,o))}if(m[2])for(const j of t)Z.x.push(vz(Z,m[2],j,GS[m[2]],m[0]?-.001:m[1]))}
  /* stěny zapuštěných míst (světla, masky) */
  if(!low){const ed=new Map(),zap=k=>MAP[k]&&(MAP[k][1]||0)>.008;for(let i=0;i<s.T.length;i++){const t=s.T[i],k=s.k[i];if(k==='x')continue;for(let e=0;e<3;e++){const a=t[e],c=t[(e+1)%3],q=a<c?a*1e6+c:c*1e6+a,r=ed.get(q);if(r===undefined)ed.set(q,[k,a,c]);else if(r!==0){if(r[0]!==k){const A=MAP[r[0]]&&MAP[r[0]][1]||0,B=MAP[k]&&MAP[k][1]||0;if(Math.abs(A-B)>.008){const d=(zap(r[0])&&r[0][0]==='T'||zap(k)&&k[0]==='T')?D.tz:D.tm;const P=(j,o)=>O.v(s.P[j],s.N[j],d,o),x=P(r[1],A),y=P(r[2],A),z=P(r[2],B),w=P(r[1],B);O.x.push(x,z,y,x,w,z)}}ed.set(q,0)}}}}
  /* bod na povrchu ve směru */
  const paprsek=(o,d)=>{let t=0;for(let i=0;i<60;i++){const f=s.F(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);t+=f*.8;if(Math.abs(f)<.0008)break}return[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t]},pred=(x,y)=>paprsek([x,y,p.zf+.5],[0,0,-1])[2],zadz=(x,y)=>paprsek([x,y,p.zr-.5],[0,0,1])[2],bokx=(y,z)=>paprsek([W+.5,y,z],[-1,0,0])[0];
  /* pás po předku: lamely masky */
  const pas=(y,x0,h,t,o)=>{const n=10,g=new THREE.BufferGeometry(),P=[],N=[],I=[];for(let i=0;i<=n;i++){const x=lp(-x0,x0,i/n),z=pred(x,y)-o;for(const[dy,dz]of[[-h,-.012],[-h*.4,0],[h*.4,0],[h,-.012]]){P.push(x,y+dy,z+dz);N.push(x*.2,dy/h*.5,.9)}}for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j;I.push(a,a+4,a+5,a,a+5,a+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);O.geo(g,t)};
  /* podlaha, podběhy zevnitř */
  O.geo(rbox(W*2-.46,.1,p.zf-p.zr-.8,.03),'tm',0,p.yb+.1,(p.zf+p.zr)/2);
  for(const w of p.wz)for(const e of[-1,1]){const du=Math.asin(cl((p.r-p.yb-.035)/p.R,-.5,.9)),a=new THREE.CylinderGeometry(p.R+.004,p.R+.004,.3,low?10:20,1,true,-du,PI+2*du);a.rotateZ(H);const q=a.attributes.normal;for(let i=0;i<q.count;i++)q.setXYZ(i,-q.getX(i),-q.getY(i),-q.getZ(i));const I=a.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}O.geo(a,'tm',e*(W-.17),p.r,w);const c=new THREE.CircleGeometry(p.R,low?10:20,-du,PI+2*du);O.geo(c,'tm',e*(W-.31),p.r,w,0,e*H)}
  /* vnitřek: palubka, sedadla, volant */
  const hB=b.S(0);if(!low){O.geo(rbox(W*2-.26,.04,p.ws-.1-p.wz[1]+.25,.01),'pd',0,hB-.42,(p.ws-.1+p.wz[1]-.25)/2);O.geo(loft([{z:-.18,w:W-.2,a:-.26,b:.0,r:.05},{z:.0,w:W-.17,a:-.2,b:.03,r:.06},{z:.36,w:W-.2,a:-.1,b:-.01,r:.03}],4),'pd',0,hB-.02,p.ws-.55);const sed=(x,z,w)=>{O.geo(rbox(w,.14,.5,.06,2),'se',x,hB-.36,z+.06,-.12);O.geo(rbox(w*.96,.62,.13,.06,2),'se',x,hB-.06,z-.24,-.2);O.geo(rbox(Math.min(.25,w*.5),.17,.09,.045,2),'se',x,hB+.33,z-.33,-.12)};
    const z1=p.B+.32;for(const e of[-1,1])sed(e*.36,z1,.48);if(!p.van){sed(0,p.B-.62,1.2);for(const e of[-1,1])O.geo(rbox(.24,.15,.09,.045,2),'se',e*.4,hB+.3,p.B-.96,-.12);O.geo(rbox(W*2-.34,.03,Math.max(.2,p.B-1.05-p.rs-.12),.01),'pd',0,hB-.01,(p.B-1.05+p.rs+.12)/2)}else O.geo(rbox(p.Wr*2-.12,.8,.03,.01),'pd',0,hB+.24,p.B-.12);
    O.geo(tor(.175,.014,6,20),'pd',.36,hB+.02,p.ws-.78,-.42);O.geo(rbox(.3,.03,.02,.008),'pd',.36,hB+.02,p.ws-.775,-.42);O.geo(rbox(.2,.055,.03,.015),'pd',0,b.zW?p.yt-.12:1.3,p.wt+.02)}
  if(!low){O.geo(rbox(W*1.5,.13,.07,.02),'hl',0,.48,p.zf-.34);O.geo(rbox(W*1.1,.42,.05,.02),'gu',0,.52,p.zf-.46);O.geo(rbox(W*1.5,.13,.07,.02),'hl',0,.48,p.zr+.3)}
  /* lamely */
  if(!low){const y0=MA[0][1]+hk,y1=MA[1][1]+hk,n=p.old?4:st===0?2:4;for(let i=1;i<=n;i++){const t=i/(n+1);pas(lp(y0,y1,t),lp(Math.abs(MA[0][0]),Math.abs(MA[1][0]),t)-.008,.0065,p.old?'pl':'lc',.01)}for(const P of NA){for(let i=1;i<=2;i++){const t=i/3;pas(lp(P[0][1],P[1][1],t)+hk,lp(-P[0][0],-P[1][0],t)-.01,.006,'pl',.012)}}}
  /* značka vpředu a vzadu: podložka; číslo dostane každé auto zvlášť */
  const yp=p.old?.4:st===0?.485+hk:NA.length?.435+hk:.45,yz=p.old?.4:p.van?.66:p.deck?hZ-.14:hZ-.21;const zp=pred(.2,yp)-.0,zq=zadz(.2,yz);O.geo(rbox(.53,.12,.02,.005),'pl',0,yp,zp+.008);O.geo(rbox(.53,.12,.02,.005),'pl',0,yz,zq-.008);
  if(!low){if(!p.old)O.geo(rbox(.6,.02,.04,.008),p.van?'pl':'ch',0,yz+.085,zadz(.25,yz+.085)-.008);
    /* kliky, zrcátka, stěrače, výfuk, anténa, lišty na střeše */
    for(const z of p.van?[p.B+.13]:[p.B+.14,p.wz[1]+p.R*.55+.12]){const y=hB-.105,x=bokx(y,z);for(const e of[-1,1]){O.geo(sph(.04,12,8),'gu',e*(x-.012),y-.002,z,0,0,0,.35,.62,1.5);O.geo(rbox(.024,.026,.19,.012,2),'p',e*(x+.016),y+.006,z)}}
    for(const e of[-1,1]){const z=p.ws-.5,y=b.S(z)+.085,x=W-.05;O.geo(bar([e*(x-.08),y-.045,z],[e*(x+.07),y-.02,z+.01],.05,.03),'lc');const g=sph(.1,18,12).clone(),q=g.attributes.position;for(let i=0;i<q.count;i++){let a=q.getX(i),d=q.getY(i),c=q.getZ(i);const f=v=>Math.sign(v)*Math.pow(Math.abs(v)/.1,.72)*.1;a=f(a);d=f(d);if(c<-.02)c=-.02-(c+.02)*.02;else c*=1.05;q.setXYZ(i,a,d,c)}g.computeVertexNormals();O.geo(g,'p',e*(x+.15),y+.025,z,0,-e*.1,0,1.02,.68,.95);O.geo(rbox(.17,.102,.006,.03,1),D.ch,e*(x+.15),y+.025,z-.0225,0,-e*.1);O.geo(rbox(.1,.014,.02,.006),'lo',e*(x+.19),y+.03,z+.093,0,e*.35)}
    for(const x0 of[.14,-.42]){const a=[x0+.0,0],q=(x,y)=>{const z=paprsek([x,y,p.zf+.4],[0,0,-1])[2];return[x,y,z+.014]},y1=p.hc+.055;O.geo(bar(q(x0,y1),q(x0+.42,y1+.055),.014),'gu');O.geo(bar(q(x0+.06,y1-.025),q(x0+.2,y1+.03),.018,.012),'gu')}
    if(p.old||p.van)O.geo(cyl(.028,.028,.16,12),'al',-W+.42,p.yb+.02,p.zr+.06,H);else for(const e of p.st===1?[-1,1]:[-1])O.geo(rbox(.13,.055,.12,.025,2),'ch',e*(W-.4),p.yb+.07,p.zr+.12);
    const ya=z=>paprsek([0,3,z],[0,-1,0])[1];if(p.old)O.geo(bar([W*.55,ya(p.wt-.1)-.04,p.wt-.12],[W*.55,ya(p.wt-.1)+.5,p.wt-.5],.007),'gu');else O.geo(loft([{z:-.09,w:.024,a:-.03,b:.055,r:.012},{z:-.02,w:.024,a:-.03,b:.05,r:.012},{z:.1,w:.008,a:-.03,b:.004,r:.004}],3),'p',0,ya(p.rt+.22),p.rt+.22);
    if(p.rail)for(const e of[-1,1]){const x=p.Wr-.09,R=[];for(let i=0;i<=8;i++){const z=lp(p.wt-.22,p.rt+.18,i/8),y=b.Y(z)-.05*x*x/.36-.004;R.push([e*x,y+(i===0||i===8?-.004:.042),z,.015])}O.geo(tube(R,24,8),'al')}
    if(!p.deck&&!p.old&&!p.van&&typ!=='lift'){const z=p.rt+.0,y=ya(p.rt+.05);const sw=bokx(p.yr-.06,p.rt+.03)-.035;O.geo(loft([{z:-.13,w:sw-.03,a:-.03,b:-.018,r:.005,t:sw-.04},{z:-.06,w:sw,a:-.05,b:-.004,r:.012,t:sw-.03},{z:.06,w:sw,a:-.06,b:-.004,r:.012,t:sw-.05},{z:.1,w:sw-.03,a:-.06,b:-.014,r:.008,t:sw-.08}],3),'p',0,y,z);O.geo(rbox(.3,.012,.012,.004),'ts',0,y-.025,z-.131)}}
  /* sněhová peřina (jen zaparkované v zimě) */
  let sn=null;{const A=new Sb(),V=new Map(),q=new Sit(p,.15);q.rez((a,n)=>Math.max((.72-n[1])*.3,.5-a[1]),'S');for(let i=0;i<q.T.length;i++)if(q.k[i]==='S')for(const j of q.T[i]){let r=V.get(j);if(r===undefined){const n=q.N[j];r=A.v(q.P[j],n,D.sn,-.075*ss(.7,.93,n[1])-.002);V.set(j,r)}A.x.push(r)}sn=A.hot();sn.computeVertexNormals()}
  if(window.CNT)console.log('celkem',typ,low,O.x.length/3,'plocha',s.T.length);return{O:O.hot(),Z:Z.x.length?Z.hot():null,sn,zn:[zp+.0195,yp,zq-.0195,yz]}}
/* kolo: pneumatika s dezénem, ráfek s paprsky, kotouč brzdy; líc k +x */
function kolo(p,low){const O=new Sb(),r=p.r,w=.205,rr=r*(p.old?.66:.7),t=lath([[rr-.012,-w/2+.012],[rr+.004,-w/2],[r*.86,-w*.56],[r*.955,-w*.47],[r*.99,-w*.38],[r,-w*.2],[r,w*.2],[r*.99,w*.38],[r*.955,w*.47],[r*.86,w*.56],[rr+.004,w/2],[rr-.012,w/2-.012]],low?14:36);t.rotateZ(-H);O.geo(t,{C:K(0x141517),m:0,r:.82,k:.06,e:0});
  if(low){O.geo(cyl(rr,rr,.02,14),'al',w*.4,0,0,0,0,H);return O.hot()}
  for(let i=0;i<4;i++){const g=tor(r*.9985,.0035,4,36);O.geo(g,'gu',(i-1.5)*w*.17,0,0,0,H)}
  const ba=lath([[rr+.004,w*.47],[rr,w*.52],[rr-.012,w*.5],[rr-.022,w*.4],[rr-.034,w*.25],[rr-.034,-w*.4]],36);ba.rotateZ(-H);O.geo(ba,Object.assign({},D.al,{C:K(0x8b9198)}));O.geo(cyl(rr-.03,rr-.03,.01,28),'tm',-w*.12,0,0,0,0,H);O.geo(cyl(rr*.7,rr*.7,.02,28),{C:K(0x8a8d90),m:.8,r:.45,k:0,e:0},.0,0,0,0,0,H);O.geo(rbox(.05,.09,.13,.02),{C:K(0x4a4d50),m:.4,r:.6,k:0,e:0},.004,rr*.05,-rr*.58);
  const al=p.old?Object.assign({},D.al,{m:.35,r:.5}):D.al,fx=w*.43;if(p.old){const pk=lath([[rr*.98,-.004],[rr*.9,.012],[rr*.62,.006],[rr*.55,.014],[.05,.022],[.0,.02]],36);pk.rotateZ(-H);O.geo(pk,al,fx-.012);for(let i=0;i<10;i++){const a=i/10*PI*2;O.geo(rbox(.01,.045,.02,.006),'tm',fx+.0,Math.cos(a)*rr*.77,Math.sin(a)*rr*.77,a)}}
  else{const n=p.sp;for(let i=0;i<n;i++)for(const e of n===5?[-1,1]:[0]){const a=i/n*PI*2,g=loft([{z:.03,w:.016,a:-.03,b:.004,r:.006},{z:rr*.5,w:n===5?.017:.023,a:-.026,b:.002,r:.006},{z:rr*.97,w:n===5?.024:.03,a:-.028,b:-.004,r:.006}],3);/* loft: z podél paprsku, y ven → natočit do kola */const m=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,-1,0));g.applyMatrix4(m);O.geo(g,al,fx,0,0,a+e*.12+(e?0:0))}
    O.geo(cyl(.062,.068,.035,20),al,fx-.012,0,0,0,0,-H);O.geo(cyl(.03,.032,.012,16),'lc',fx+.008,0,0,0,0,-H);for(let i=0;i<5;i++){const a=i/5*PI*2+.3;O.geo(cyl(.008,.008,.01,6),'hl',fx+.008,Math.cos(a)*.047,Math.sin(a)*.047,0,0,H)}}
  return O.hot()}
/* řidič za volantem */
function ridic(p,b){const O=new Sb(),y=b.S(0)-.13-(p.van?-.08:0),z=p.B+.2;O.geo(rbox(.4,.52,.23,.1,3),'bu',.36,y+.0,z-.0,-.14);O.geo(cyl(.05,.055,.1,10),'ku',.36,y+.3,z-.03);O.geo(sph(.1,16,12),'ku',.36,y+.42,z,0,0,0,.92,1.15,1);O.geo(sph(.106,16,10),'va',.36,y+.445,z-.018,-.25,0,0,.95,1.05,1);for(const e of[-1,1])O.geo(tube([[.36+e*.19,y+.18,z,.055],[.36+e*.24,y-.02,z+.16,.047],[.36+e*.13,y+.03,p.ws-.82,.038]],10,8),'bu');for(const e of[-1,1])O.geo(sph(.042,10,8),'ku',.36+e*.13,y+.04,p.ws-.79);return O.hot()}


/* ===================== ULOŽENÍ ===================== */
/* bod: 3×int16 (0,125 mm), normála 2×int8 (osmistěn), povrch 1×uint8 (řádek palety); trojúhelníky uint16 */
const PAL=[],PK=new Map(),b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
function bal(g){const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,A=g.attributes.a,S=g.attributes.sv,n=P.count,p=new Int16Array(n*3),q=new Int8Array(n*2),k=new Uint8Array(n);if(n>65535)throw Error('moc bodů');
  for(let i=0;i<n;i++){for(let c=0;c<3;c++)p[i*3+c]=Math.round(P.array[i*3+c]*8000);let x=N.getX(i),y=N.getY(i),z=N.getZ(i);const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;z/=l;let u=x,v=y;if(z<0){u=(1-Math.abs(y))*(x<0?-1:1);v=(1-Math.abs(x))*(y<0?-1:1)}q[i*2]=Math.round(u*127);q[i*2+1]=Math.round(v*127);
    const t=[C.getX(i),C.getY(i),C.getZ(i),A.getX(i),A.getY(i),A.getZ(i),A.getW(i),S.getX(i)].map(a=>+a.toFixed(3)),K=t.join();let r=PK.get(K);if(r===undefined){r=PAL.length;PAL.push(t);PK.set(K,r)}k[i]=r}
  /* rozdíly proti předchozímu bodu a nižší / vyšší bajty zvlášť – web to pak stáhne několikrát menší */const roz=(a,s)=>{const m=a.length,o=new Uint8Array(m*2);for(let i=0;i<m;i++){const d=(i<s?a[i]:a[i]-a[i-s])&65535,c=i%s*(m/s)+Math.floor(i/s);o[c]=d&255;o[m+c]=d>>8}return b64(o)};
  /* trojúhelníky: přečíslovat body podle prvního použití, uložit odstup od nejvyššího čísla */const M=new Int32Array(n).fill(-1),I=g.index.array,X2=new Uint16Array(I.length),po=[];let hi=0;for(let i=0;i<I.length;i++){let r=M[I[i]];if(r<0){r=M[I[i]]=po.length;po.push(I[i])}X2[i]=hi-r;if(r===hi)hi++}
  const m=po.length,p2=new Int16Array(m*3),q2=new Int8Array(m*2),k2=new Uint8Array(m);po.forEach((o,i)=>{for(let c=0;c<3;c++)p2[i*3+c]=p[o*3+c];q2[i*2]=q[o*2];q2[i*2+1]=q[o*2+1];k2[i]=k[o]});return[roz(p2,3),b64(new Uint8Array(q2.buffer)),b64(k2),roz1(X2)]}
const roz1=a=>{const m=a.length,o=new Uint8Array(m*2);for(let i=0;i<m;i++){o[i]=a[i]&255;o[m+i]=a[i]>>8}return b64(o)};
X.uvar=t=>{const p=T[t],a=postav(t,false),b=postav(t,true);return{O:bal(a.O),Z:bal(a.Z),S:bal(a.sn),zn:a.zn.map(v=>+v.toFixed(4)),D:bal(b.O),K:bal(kolo(p,false)),L:bal(kolo(p,true)),R:bal(ridic(p,teleso(p))),n:[a.O.index.count/3,a.Z.index.count/3,b.O.index.count/3]}};X.paleta=()=>PAL;
})();
