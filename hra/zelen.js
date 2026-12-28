/* ZELEŇ Z LISTŮ: stromy, keře, živé ploty a jehličnany složené z kartiček s listím a větvičkami (jedna společná textura, jeden materiál).
   Načítá se po grafika.js (ve hře Jízda až po leto.js a strom.js). Barva je ve vrcholech, textura je jen světlo/tma a průhlednost. */
'use strict';
(()=>{const G=GFX,T3=THREE,q2=G.q===2,LT=()=>!!G.leto,rng=G.rng,PI=Math.PI,col=c=>c&&c.isColor?c:new T3.Color(c);
/* ---------- textura: 4 políčka – listí, smrková větev, koruna z dálky, smrk z dálky; roh (0,0) je plný (kmeny a tvary bez textury) ---------- */
const S=q2?1024:512,H=S/2;
/* políčka: [u0,v0] vlevo dole */
const BU={list:[0,.5],vetev:[.5,.5],koruna:[0,0],smrk:[.5,0]};
function kresli(x,F){/* F(l) = barva pro světlost l 0–255 */
  const k=H/512,cell=(cx,cy,f)=>{x.save();x.beginPath();x.rect(cx*H,cy*H,H,H);x.clip();x.translate(cx*H,cy*H);x.scale(k,k);f();x.restore()};
  const list=(X,Y,a,l,w,c)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=F(c);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(l*.25,-w,l*.7,-w*.8,l,0);x.bezierCurveTo(l*.7,w*.8,l*.25,w,0,0);x.fill();x.strokeStyle=F(Math.max(0,c-34));x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(l*.92,0);x.stroke();x.restore()};
  /* listí: větvičky od středu, na nich listy; vpředu světlejší */
  cell(0,0,()=>{const R=rng(3);x.lineCap='round';for(let i=0;i<13;i++){const a=i*2.4+R()*.5,l=120+R()*95;x.strokeStyle=F(95);x.lineWidth=5;x.beginPath();x.moveTo(256,256);x.quadraticCurveTo(256+Math.cos(a+.3)*l*.5,256+Math.sin(a+.3)*l*.5,256+Math.cos(a)*l,256+Math.sin(a)*l);x.stroke()}
    for(let i=0;i<250;i++){const v=i/250,a=R()*6.28,r=Math.sqrt(R())*(222-v*26),l=40+R()*30,b=a+(R()-.5)*2.4;const X=256+Math.cos(a)*r*.86,Y=256+Math.sin(a)*r*.86;list(X,Y,b,l,l*(.27+R()*.1),128+v*92+(R()-.5)*50)}});
  /* smrková větev: kořen vlevo, špička vpravo, postranní větvičky s jehličím */
  cell(1,0,()=>{const R=rng(8),jeh=(x0,y0,x1,y1,n,l,c)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;x.strokeStyle=F(82);x.lineWidth=4;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();for(let i=0;i<n;i++){const t=i/n,X=x0+dx*t,Y=y0+dy*t,s=i%2?1:-1,g=.62+R()*.4,e=l*(.75+R()*.5)*(1-t*.35);x.strokeStyle=F(c+(R()-.5)*70+t*34);x.lineWidth=5.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(ux*g-uy*s*(1-g*.35))*e,Y+(uy*g+ux*s*(1-g*.35))*e);x.stroke()}};
    x.lineCap='round';for(let i=0;i<19;i++){const t=.05+i/19*.86,s=i%2?1:-1,l=(1-t)*228+34,X=20+t*460;jeh(X,256,X+l*.72,256+s*l*.92,Math.round(l/4.4),26,140)}jeh(10,256,500,256,120,28,160)});
  /* koruna listnáče z dálky */
  cell(0,1,()=>{x.translate(48,0);x.scale(.9,.9);/* roh políčka je plný (kmeny) – koruna se mu vyhne */const R=rng(5);for(let i=0;i<1500;i++){const v=i/1500,a=R()*6.28,r=Math.pow(R(),.55),w=226*(1+.1*Math.sin(a*5+1)+.06*Math.sin(a*9)),X=256+Math.cos(a)*r*w,Y=250+Math.sin(a)*r*w*.98,l=16+R()*20,sv=1-(Y-20)/470;list(X,Y,R()*6.28,l,l*.42,88+sv*112+v*20+(R()-.5)*62)}});
  /* smrk z dálky */
  cell(1,1,()=>{const R=rng(6);x.lineCap='round';for(let k=0;k<30;k++){const t=k/29,y=26+t*440,w=(8+Math.pow(t,.86)*196),n=Math.round(10+t*46);for(let i=0;i<n;i++){const s=(i/(n-1)*2-1),L=w*(.8+R()*.34),X=256+s*L*.75;x.strokeStyle=F(92+(1-Math.abs(s))*44+(R()-.5)*76);x.lineWidth=7;x.beginPath();x.moveTo(256+s*L*.25,y-10);x.quadraticCurveTo(X,y,256+s*L,y+22+R()*16);x.stroke()}}})}
let TEX=null;const tex=()=>{if(TEX)return TEX;const mk=(bg,F)=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,S,S);kresli(x,F);return x.getImageData(0,0,S,S).data};
  const A=mk('#969696',l=>{l=Math.max(0,Math.min(255,l|0));return`rgb(${l},${l},${l})`}),B=mk('#000',()=>'#fff'),d=new Uint8Array(S*S*4),p=S/22|0;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const s=(j*S+i)*4,o=((S-1-j)*S+i)*4,v=S-1-j,f=i<p&&v<p,l=f?255:Math.min(255,A[s]*1.14);d[o]=d[o+1]=d[o+2]=l;d[o+3]=f?255:B[s]}
  TEX=new T3.DataTexture(d,S,S,T3.RGBAFormat);TEX.generateMipmaps=true;TEX.minFilter=T3.LinearMipmapLinearFilter;TEX.magFilter=T3.LinearFilter;TEX.anisotropy=q2?4:2;TEX.needsUpdate=true;return TEX};
/* ---------- materiál: listy se nasvítí podle koruny (ne podle natočení kartičky), v dálce se neztrácejí ---------- */
const MZ=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide,alphaTest:.5});MZ.map=tex();MZ.extensions={derivatives:true};
MZ.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(/gl_FrontFacing/g,'true').replace('#include <alphatest_fragment>',`{vec2 q=vUv*${S}.;float m=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q))));vec2 dx=dFdx(q),dy=dFdy(q);diffuseColor.a*=(1.+max(0.,m)*.34)*(vUv.x<.045&&vUv.y<.045?1.:smoothstep(.16,.42,abs(dx.x*dy.y-dx.y*dy.x)/max(1e-6,max(dot(dx,dx),dot(dy,dy)))));}\n#include <alphatest_fragment>`)};
G.mat.z=MZ;const DZ=G.depZ=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:tex(),alphaTest:.45});
/* ---------- stavebnice: L = {p,n,c,u} ---------- */
G.Zel=()=>({p:[],n:[],c:[],u:[]});
const v3=()=>new T3.Vector3(),_a=v3(),_b=v3(),_o=v3(),_c=new T3.Color(),UP=new T3.Vector3(0,1,0),SNIH=new T3.Color(0xeef3f9);
/* kartička: střed, osy a (vpravo) a b (nahoru) už s velikostí, normála, políčko, barva dole a nahoře */
function karta(L,x,y,z,a,b,nx,ny,nz,k,c0,c1){const[u,v]=BU[k],e=.012,z0=k==='koruna'?.057:e,P=[[-1,-1,u+z0,v+z0,c0],[1,-1,u+.5-e,v+z0,c0],[1,1,u+.5-e,v+.5-e,c1],[-1,1,u+z0,v+.5-e,c1]];for(const i of[0,1,2,0,2,3]){const q=P[i];L.p.push(x+a.x*q[0]+b.x*q[1],y+a.y*q[0]+b.y*q[1],z+a.z*q[0]+b.z*q[1]);L.n.push(nx,ny,nz);L.c.push(q[4].r,q[4].g,q[4].b);L.u.push(q[2],q[3])}}
/* koruna: elipsoid z kartiček s listím; cs barvy, o: {sn sníh 0–1, k políčko, dno = nejnižší y} */
G.koruna=(L,R,x,y,z,rx,ry,rz,n,s,cs,o)=>{o=o||{};const sn=LT()?0:(o.sn===undefined?.8:o.sn),c0=new T3.Color(),c1=new T3.Color();for(let i=0;i<n;i++){const v=1-2*(i+.5)/n,w=Math.sqrt(1-v*v),g=i*2.39996+R()*.6,ox=Math.cos(g)*w,oy=v,oz=Math.sin(g)*w,r=.62+R()*.36,X=x+ox*rx*r,Z=z+oz*rz*r;let Y=y+oy*ry*r;if(o.dno!==undefined&&Y<o.dno+s*.25)Y=o.dno+s*(.2+R()*.2);
    _o.set(ox*.8+(R()-.5)*1.1,oy*.7+(R()-.5)*1.1+.15,oz*.8+(R()-.5)*1.1).normalize();_a.crossVectors(_o,Math.abs(_o.y)>.9?_a.set(1,0,0):UP).normalize();_b.crossVectors(_a,_o).normalize();const t=R()*6.28,q=s*(.38+R()*.24),A=_a.clone().multiplyScalar(Math.cos(t)*q).addScaledVector(_b,Math.sin(t)*q),B=_a.clone().multiplyScalar(-Math.sin(t)*q).addScaledVector(_b,Math.cos(t)*q);
    const f=(.6+.4*(oy*.5+.5))*(.86+R()*.3)*(.72+r*.3);c0.copy(col(cs[Math.floor(R()*cs.length)])).multiplyScalar(f);c1.copy(c0).multiplyScalar(1.08);if(sn&&oy>-.1){const k=sn*Math.min(1,(oy+.1)*1.5)*(.5+R()*.6);c1.lerp(SNIH,Math.min(1,k));c0.lerp(SNIH,Math.min(1,k*.75))}
    const l=Math.hypot(ox,oy+.42,oz)||1;karta(L,X,Y,Z,A,B,ox/l,(oy+.42)/l,oz/l,o.k||'list',c0,c1)}};
/* jedna kartička listí na ploše (živý plot): normála o, velikost s, cs barvy, top = vršek (v zimě sníh) */
G.listek=(L,R,x,y,z,ox,oy,oz,s,cs,top)=>{const l=Math.hypot(ox,oy,oz)||1;_o.set(ox/l+(R()-.5)*.7,oy/l+(R()-.5)*.7,oz/l+(R()-.5)*.7).normalize();_a.crossVectors(_o,Math.abs(_o.y)>.9?_a.set(1,0,0):UP).normalize();_b.crossVectors(_a,_o).normalize();const t=R()*6.28,q=s*(.4+R()*.2),A=_a.clone().multiplyScalar(Math.cos(t)*q).addScaledVector(_b,Math.sin(t)*q),B=_a.clone().multiplyScalar(-Math.sin(t)*q).addScaledVector(_b,Math.cos(t)*q),c=_c.copy(col(cs[Math.floor(R()*cs.length)])).multiplyScalar(.9+R()*.4);if(top&&!LT())c.lerp(SNIH,.55+R()*.45);karta(L,x,y,z,A,B,ox/l,oy/l,oz/l,'list',c,c)};
/* jehličnan: patra větví; h výška, w poloměr dole, lod 0/1, cs [tmavá, světlá], sn sníh, od = odkud začínají větve */
G.jehlican=(L,R,x,y,z,h,w,lod,cs,sn,od)=>{od=od===undefined?.1:od;const N=lod?Math.max(5,Math.round(h*.95)):Math.max(8,Math.round(h*2.3)),c0=new T3.Color(),c1=new T3.Color(),D=col(cs[0]),S1=col(cs[1]);sn=LT()?0:sn===undefined?.75:sn;
  for(let k=0;k<N;k++){const f=k/(N-1),yy=y+h*(od+(.93-od)*f),r=w*Math.pow(1-f,.85)*(.88+R()*.24)+h*.03,n=Math.max(3,Math.round((lod?6:9.5)*(1-f*.5))),a0=R()*6.28;
    for(let i=0;i<n;i++){const a=a0+i/n*2*PI+(R()-.5)*.35,ca=Math.cos(a),sa=Math.sin(a),L0=r*(.86+R()*.28)/2,dr=-.34+f*.62+(R()-.5)*.14,W=L0*(lod?.92:.78);_a.set(ca,dr,sa).normalize().multiplyScalar(L0);const ro=(R()-.5)*1;_b.set(-sa*Math.cos(ro),Math.sin(ro),ca*Math.cos(ro)).multiplyScalar(W);
      const X=x+ca*L0*.98,Z=z+sa*L0*.98,Y=yy+dr*L0*.5,g=.82+R()*.34;const ny=.62,nl=Math.hypot(1,ny);
      /* barva: u kmene tmavší, na konci světlejší, sníh na konci větví */c0.copy(D).lerp(S1,.15+f*.3).multiplyScalar(g);c1.copy(S1).multiplyScalar(g);if(sn){c1.lerp(SNIH,sn*(.55+R()*.5)>1?1:sn*(.55+R()*.5));c0.lerp(SNIH,sn*.3*R())}
      const[u,v]=BU.vetev,e=.012,Q=[[-1,-1,u+e,v+e,c0],[1,-1,u+.5-e,v+e,c1],[1,1,u+.5-e,v+.5-e,c1],[-1,1,u+e,v+.5-e,c0]];for(const j of[0,1,2,0,2,3]){const q=Q[j];L.p.push(X+_a.x*q[0]+_b.x*q[1],Y+_a.y*q[0]+_b.y*q[1],Z+_a.z*q[0]+_b.z*q[1]);L.n.push(ca/nl,ny/nl,sa/nl);L.c.push(q[4].r,q[4].g,q[4].b);L.u.push(q[2],q[3])}}}
  /* špička */for(let i=0;i<2;i++){const a=i*PI/2;_a.set(0,h*.085,0);_b.set(Math.cos(a)*h*.035,0,Math.sin(a)*h*.035);c1.copy(S1).lerp(SNIH,sn*.6);const[u,v]=BU.vetev,Q=[[-1,-1,u+.01,v+.01],[1,-1,u+.49,v+.01],[1,1,u+.49,v+.49],[-1,1,u+.01,v+.49]];for(const j of[0,1,2,0,2,3]){const q=Q[j];L.p.push(x+_a.x*q[0]+_b.x*q[1],y+h*.935+_a.y*q[0]+_b.y*q[1],z+_a.z*q[0]+_b.z*q[1]);L.n.push(0,1,0);L.c.push(c1.r,c1.g,c1.b);L.u.push(q[2],q[3])}}};
/* dřevo: kmen nebo větev od a do b (textura = plný roh) */
G.drevo=(L,a,b,r0,r1,n,c)=>{const d=_o.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize().clone(),s=v3().crossVectors(d,Math.abs(d.y)>.95?new T3.Vector3(1,0,0):UP).normalize(),t=v3().crossVectors(d,s),C=col(c),P=(q,r,i)=>{const g=i/n*2*PI,x=Math.cos(g),y=Math.sin(g),nx=s.x*x+t.x*y,ny=s.y*x+t.y*y,nz=s.z*x+t.z*y;return[q[0]+nx*r,q[1]+ny*r,q[2]+nz*r,nx,ny,nz]};
  for(let i=0;i<n;i++){const A=P(a,r0,i),B=P(a,r0,i+1),E=P(b,r1,i+1),D=P(b,r1,i);for(const q of[A,B,E,A,E,D]){L.p.push(q[0],q[1],q[2]);L.n.push(q[3],q[4],q[5]);L.c.push(C.r,C.g,C.b);L.u.push(.015,.015)}}};
G.zelGeo=L=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(L.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(L.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(L.c,3));g.setAttribute('uv',new T3.Float32BufferAttribute(L.u,2));g.computeBoundingSphere();return g};
G.zelMesh=L=>{const m=new T3.Mesh(G.zelGeo(L),MZ);m.customDepthMaterial=DZ;m.castShadow=m.receiveShadow=true;return m};
/* ---------- hotové stromy (jehličnan 7,6 m, listnáče 4,6 m), lod 0 blízko, 1 dál, 2 v dálce ---------- */
const ZE=[0x608a3c,0x6f9a46,0x527a36,0x7ca64c],JE=[0x2a4a30,0x5c8349];
const kriz=(L,w,y0,y1,k,c0,c1)=>{for(let i=0;i<3;i++){const a=i*PI/3,A=v3().set(Math.cos(a)*w,0,Math.sin(a)*w),B=v3().set(0,(y1-y0)/2,0);karta(L,0,(y0+y1)/2,0,A,B,0,1,0,k,c0,c1)}};
const lC=G.conifer;G.conifer=lod=>{const L=G.Zel(),R=rng(17+lod),sn=LT()?0:.8;G.drevo(L,[0,-.3,0],[0,lod?4:6.4,0],.17,.05,lod?4:7,0x4f3c2e);G.jehlican(L,R,0,0,0,7.6,2.05,lod,JE,sn,.12);return G.zelGeo(L)};
/* typ 0 menší strom (ovocný, u domu), 1 velký strom (javor, lípa) */
G.listnac=(typ,lod)=>{const L=G.Zel(),R=rng(typ?41:29),W=typ?0x5d4f42:0x5a463a,n=lod?4:7;
  const B=typ?[[0,3.3,0,1.15,1.2],[.8,2.55,.35,.95,.95],[-.8,2.6,.3,.95,.95],[.15,2.4,-.9,.95,.9],[-.25,2.25,.95,.9,.8],[.55,3.75,-.35,.75,.75],[-.5,3.8,.2,.75,.75],[0,2,0,1.1,.7]]
    :[[0,3.2,0,1.25,1.1],[1.15,2.7,.35,1.05,.95],[-1.1,2.65,.5,1.05,.95],[.3,2.55,-1.2,1.05,.95],[-.35,2.5,1.2,1,.85],[.6,3.6,-.4,.85,.8],[-.65,3.55,-.35,.85,.8]];
  G.drevo(L,[0,-.3,0],[.03,typ?1.7:1.5,.02],typ?.15:.17,typ?.1:.12,n,W);if(typ)G.drevo(L,[.03,1.7,.02],[0,3.3,0],.1,.04,n,W);
  for(const[x,y,z]of B.slice(1,lod?4:8))G.drevo(L,[.02,1.25+R()*.4,.01],[x*.85,y,z*.85],.065,.022,lod?3:5,W);
  const tot=lod?(typ?70:52):(q2?(typ?340:270):(typ?170:130)),sz=lod?(typ?1.1:1.25):(typ?.68:.76);let V=0;for(const b of B)V+=b[3]*b[4];for(const[x,y,z,r,h]of B)G.koruna(L,R,x,y,z,r,h,r,Math.max(4,Math.round(tot*r*h/V)),sz,ZE);
  /* zastínění uprostřed koruny a dole */const P=L.p,C=L.c,U=L.u;for(let i=0;i<P.length/3;i++){if(U[i*2]<.03)continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2],d=Math.min(1,Math.hypot(x/2,(y-2.8)/1.8,z/2)),k=.62+.38*d*d;for(let j=0;j<3;j++)C[i*3+j]*=k}
  return G.zelGeo(L)};
const dl=G.dalky;G.dalky=kind=>{const L=G.Zel();if(!kind){G.drevo(L,[0,-.3,0],[0,1.6,0],.17,.14,3,0x4f3c2e);const a=col(JE[0]).clone(),b=col(JE[1]).clone().multiplyScalar(1.1);if(!LT()){a.lerp(SNIH,.18);b.lerp(SNIH,.5)}kriz(L,2.2,.55,7.75,'smrk',a,b);return G.zelGeo(L)}
  if(!LT())return dl(kind);G.drevo(L,[0,-.3,0],[0,1.7,0],.15,.1,3,0x5a463a);const a=col(ZE[2]).clone(),b=col(ZE[3]).clone();kriz(L,kind===2?1.95:2.2,kind===2?1:1.35,4.65,'koruna',a,b);return G.zelGeo(L)};
const ll=G.leafless;G.leafless=lod=>LT()?G.listnac(0,lod):ll(lod);
/* sada pro lesy a zahrady: [jehličnan, menší listnáč, velký listnáč] × podrobnost */
G.stromy=d=>[0,1,2].map(k=>{const A=k===0?[G.conifer(0),G.conifer(1)]:LT()?[G.listnac(k-1,0),G.listnac(k-1,1)]:[ll(0),ll(1)];if(d)A.push(G.dalky(k));return A});
/* druh listnáče podle výšky; odstín stromu */
G.druh=h=>h>=6.5?2:1;
G.odstin=(c,q,kind)=>{const l=.84+((q*7.3)%1)*.3;c.setScalar(l);if(!kind||!LT())return c;const t=(q*13.7)%1;if(t<.18){c.r*=1.16;c.g*=1.07;c.b*=.8}else if(t<.36){c.r*=.86;c.g*=.94;c.b*=1.02}else c.r*=.92+q*.2;return c};
/* ---------- keř: s velikost (m), q = 0–1 podle místa vybere druh ---------- */
const KE=[[0x4c7238,0x5a8240,0x426634],[0x668c44,0x769e50,0x5a803e],[0x3e6038,0x4a6e42,0x365432],[0x8f9c44,0x7e8f40,0xa0ac54],[0x5a8044,0x6a9250,0x4e7444]];
G.ker=(L,x,y,z,s,q,cs,vys)=>{const R=rng(Math.floor(q*9999)+7),h=vys||s*.95,b=Math.floor(q*3)+2;cs=cs||KE[Math.floor(q*KE.length)%KE.length];const sz=Math.min(.62,.3+s*.18),n=Math.round((q2?34:20)*Math.max(.7,s*Math.max(1,h/s)));
  G.koruna(L,R,x,y+h*.46,z,s*.56,h*.5,s*.56,Math.round(n*.65),sz,cs,{dno:y});for(let i=0;i<b;i++){const a=R()*6.28,r=s*.32;G.koruna(L,R,x+Math.cos(a)*r,y+h*(.4+R()*.32),z+Math.sin(a)*r,s*.34,h*.32,s*.34,Math.max(5,Math.round(n*.5/b)),sz,cs,{dno:y})}};
/* sloupec nebo kužel z listí (túje, cypřišky): tvar(v) = poloměr v poměrné výšce */
G.sloup=(L,x,y,z,h,tvar,cs,q)=>{const R=rng(Math.floor(q*9999)+3),sn=LT()?0:.7,c0=new T3.Color(),c1=new T3.Color(),sz=Math.max(.2,Math.min(.55,h*.13)),n=Math.round((q2?46:28)*Math.max(1,h/1.8));for(let i=0;i<n;i++){const v=Math.pow((i+.5)/n,.9),r=tvar(v)*(.72+R()*.3),a=i*2.39996+R()*.5,ox=Math.cos(a),oz=Math.sin(a),Y=y+.06+v*h*.96,t=(R()-.5)*.9,s=sz*(.5+R()*.28)*(1-v*.35);
    _a.set(-oz*Math.cos(t),Math.sin(t),ox*Math.cos(t)).multiplyScalar(s);_b.set(ox*.25-(-oz)*Math.sin(t),Math.cos(t),oz*.25-ox*Math.sin(t)).normalize().multiplyScalar(s*1.35);const f=.78+R()*.34;c0.copy(col(cs[Math.floor(R()*cs.length)])).multiplyScalar(f*.86);c1.copy(c0).multiplyScalar(1.28);if(sn&&R()<.6){c1.lerp(SNIH,sn)}
    const l=Math.hypot(1,.4);karta(L,x+ox*r,Y,z+oz*r,_a,_b,ox/l,.4/l,oz/l,'list',c0,c1)}};
})();
