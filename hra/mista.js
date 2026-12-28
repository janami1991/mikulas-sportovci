/* MÍSTA PODLE PANORAMATU mapy.cz (6/2023): autobusové zastávky se zálivy, roubenka pod Čertovými skalami, stodola za č. p. 331, č. p. 48, hasičská zbrojnice č. p. 32.
   Načítá se po okoli.js a před svet.js, doplňuje PAM. Souřadnice = Jízda, v obchůzce posun podle OFS (okoli.js). Výšky jsou odhad z panoramatu. */
(()=>{const O=PAM,PI=Math.PI,col=c=>new THREE.Color(c),{at,uvnitr}=O._.o,{dum,okn,plne,kamen,zabr,kytky,pl,D1}=O._.u;
const S0=[-1,0],S1=[1,0],Z=[0,-1],V=[0,1],hs=n=>hashT(Math.round(n*977)|0);
/* soustava: A→B je u, v míří dovnitř (k bodu C); Y = výška nuly */
const osa=(A,B,C,Y)=>{const o=at(0,0),ox=A[0]+o[0],oz=A[1]+o[1],l=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/l,uz=(B[1]-A[1])/l;let vx=-uz,vz=ux;if((C[0]-A[0])*vx+(C[1]-A[1])*vz<0){vx=-vx;vz=-vz}
  return{Y,L:l,W:(u,v,y)=>[ox+ux*u+vx*v,Y+y,oz+uz*u+vz*v],D:(u,v,y)=>[ux*u+vx*v,y||0,uz*u+vz*v],P:(u,v)=>[ox+ux*u+vx*v,oz+uz*u+vz*v],I:(x,z)=>[(x-ox)*ux+(z-oz)*uz,(x-ox)*vx+(z-oz)*vz],ry:Math.atan2(ux,uz)}};
const vys=(P,f)=>{const h=P.map(p=>{const q=at(...p);return gy(q[0],q[1])}).sort((a,b)=>a-b);return h[0]+(h[h.length-1]-h[0])*(f===undefined?.5:f)};
const zem=(S,u,v)=>{const p=S.F.P(u,v);return gy(p[0],p[1])-S.F.Y};
/* ---------- stavební kousky ---------- */
/* svislá prkna na stěně a→b (ven n), horní hrana může být funkce délky */
function prkna(S,a,b,y0,y1,n,C,o){o=o||{};const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/(o.w||.17))),w=l/m,d=o.d||.03;for(let i=0;i<m;i++){const f=(i+.5)/m,t=typeof y1==='function'?y1(f*l):y1,k=typeof y0==='function'?y0(f*l):y0;if(t-k<.08)continue;const c=col(C).multiplyScalar(.78+hs(i*3.1+l+y0*0)*.4);S.box(S.gr,a[0]+(b[0]-a[0])*f+n[0]*d,a[1]+(b[1]-a[1])*f+n[1]*d,(t+k)/2,n[0]?.04:w-.014,n[0]?w-.014:.04,t-k,c)}}
/* roubená stěna z ležatých trámů (jen podél os) */
function srub(S,a,b,y0,y1,C,t){t=t||.2;const n=Math.max(1,Math.round((y1-y0)/.22)),h=(y1-y0)/n,su=Math.abs(b[0]-a[0]),sv=Math.abs(b[1]-a[1]),um=(a[0]+b[0])/2,vm=(a[1]+b[1])/2;for(let i=0;i<n;i++){const c=col(C).multiplyScalar(.82+hs(i*7.7+su+sv*3)*.3);S.box(S.gr,um,vm,y0+(i+.5)*h,su||t,sv||t,h-.025,c)}S.box(S.gr,um,vm,(y0+y1)/2,su?su-.02:t-.05,sv?sv-.02:t-.05,y1-y0-.02,col(C).multiplyScalar(.45))}
/* zeď z cihel */
function cihly(S,a,b,y0,y1,n){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],B=[0xb4623c,0xa85632,0xc07448,0xa04e30,0xb86a44];S.q(S.gr,[[...a,y0],[...b,y0],[...b,y1],[...a,y1]].map(p=>[p[0]+n[0]*.03,p[1]+n[1]*.03,p[2]]),n.concat(0),col(0x9a8d80));let k=0;
  for(let y=y0,r=0;y<y1-.03;y+=.095,r++)for(let s=(r%2)*-.14;s<l-.03;s+=.29){const s0=Math.max(0,s)+.006,s1=Math.min(l,s+.28);if(s1-s0<.04)continue;const P=(q,yy)=>[a[0]+t[0]*q+n[0]*.042,a[1]+t[1]*q+n[1]*.042,yy];S.q(S.gr,[P(s0,y),P(s1,y),P(s1,Math.min(y1,y+.083)),P(s0,Math.min(y1,y+.083))],n.concat(0),col(B[Math.floor(hs(++k*1.3+l)*5)]).multiplyScalar(.85+hs(k*2.9)*.3))}}
/* sedlová střecha: hřeben podél u ve v = vm, pe/pr = přesah štítu u okapu / u hřebene */
function sedlo(S,o){const{u0,u1,W,hz,hr,oo,R,VB}=o,vm=W/2,k=(hr-hz)/vm,y0=hz-k*oo,t=o.t||.16,RC=col(R),C=col(VB),C2=col(VB).multiplyScalar(.7),pe=o.pe,pr=o.pr===undefined?pe:o.pr;
  for(const s of[0,1]){const VV=v=>s?W-v:v,n=s?1:-1,E=[u0-pe,VV(-oo),y0],F=[u1+pe,VV(-oo),y0],G=[u1+pr,vm,hr],H=[u0-pr,vm,hr],dn=p=>[p[0],p[1],p[2]-t];S.q(S.gz,[E,F,G,H],[0,n*k,1],RC);S.q(S.gr,[dn(E),dn(F),dn(G),dn(H)],[0,0,-1],C2);S.q(S.gr,[dn(E),dn(F),F,E],[0,n,0],C);S.q(S.gr,[dn(E),dn(H),H,E],[-1,0,0],C);S.q(S.gr,[dn(F),dn(G),G,F],[1,0,0],C)}
  S.box(S.gr,(u0+u1)/2,vm,hr+.02,u1-u0+2*pr,.22,.09,col(R).multiplyScalar(.8));return{k,ro:v=>hz+k*Math.min(v,W-v)}}
/* kulatý terč zastávky */
let TZ=null;const terc=()=>{if(TZ)return TZ;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#f4f4f0';x.beginPath();x.arc(128,128,127,0,7);x.fill();x.lineWidth=20;x.strokeStyle='#1d4f9a';x.beginPath();x.arc(128,128,114,0,7);x.stroke();x.fillStyle='#b8231c';x.fillRect(16,100,224,56);x.fillStyle='#fff';x.font='bold 37px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ZASTÁVKA',128,130);x.fillStyle='#1d2227';x.fillRect(92,46,72,36);x.fillStyle='#f4f4f0';for(let i=0;i<4;i++)x.fillRect(97+i*17,51,13,13);x.fillStyle='#1d2227';for(const q of[108,148]){x.beginPath();x.arc(q,84,8,0,7);x.fill()}const t=new THREE.CanvasTexture(c);t.anisotropy=8;return TZ=new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.5,side:THREE.DoubleSide})};
const disk=(S,u,v,y,r,n)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),terc()),p=S.F.W(u,v,y),d=S.F.D(n[0],n[1]);m.position.set(...p);m.rotation.y=Math.atan2(d[0],d[2]);S.T.push(m)};
const lavice=(S,u,v,l,y,C)=>{for(let i=0;i<3;i++)S.box(S.gr,u,v-.15+i*.15,y+.45,l,.13,.045,col(C).multiplyScalar(.9+i*.08));for(const s of[-1,1])S.box(S.gr,u+s*(l/2-.2),v,y+.21,.09,.36,.44,col(0x6d6a64))};
const kos=(S,u,v,y,C)=>{gbPrim(S.gr,'cyl',...S.F.W(u,v,y+.55),.34,.6,.34,0,0,col(C||0x3d5a3a));gbPrim(S.gr,'cyl',...S.F.W(u,v,y+.86),.38,.04,.38,0,0,col(0x24282a));S.box(S.gr,u,v,y+.2,.06,.06,.5,col(0x55595d))};
/* vývěska: tabule na dvou sloupcích se stříškou, n = kam se dívá */
const vyveska=(S,u,v,w,h,o)=>{o=o||{};const y=zem(S,u,v),C=0x5d3a22;for(const s of[-1,1])S.box(S.gr,u+s*(w/2+.06),v,y+(h+1)/2,.11,.11,h+1.2,col(C));S.box(S.gr,u,v,y+.95+h/2,w,.07,h,col(o.c||0x7a5030));S.box(S.gr,u,v-.045,y+.95+h/2,w-.14,.02,h-.14,col(o.p||0xe9e4d6));const r=GFX.rng(Math.round(w*100+h*7));for(let i=0;i<(o.n||7);i++){const a=(r()-.5)*(w-.5),b=(r()-.5)*(h-.45);S.box(S.gr,u+a,v-.06,y+.95+h/2+b,.2+r()*.16,.012,.24+r()*.1,col([0xffffff,0xf2e7b0,0xcfe0ee,0xf0c9c0,0xffffff][i%5]))}
  for(const s of[-1,1])S.q(S.gz,[[u-w/2-.35,v+s*.5,y+h+1.02],[u+w/2+.35,v+s*.5,y+h+1.02],[u+w/2+.35,v,y+h+1.38],[u-w/2-.35,v,y+h+1.38]],[0,s*.7,1],col(o.r||0x8c3a2a))};

/* ===================== ZASTÁVKY ===================== */
/* P = přední (k silnici) levý a pravý roh při pohledu ze silnice …, C = bod vzadu; typ A valba se štítem, B lomená střecha na pilířích, C roubená čekárna */
const ZA=[
 {id:929788417,t:'A',A:[-91,710.5],B:[-91.3,703.9],C:[-86.5,703.5],kam:1,nas:1,r:0x9c4234,zl:1,out:6.5,s:'Lidečko'},
 {id:929788418,t:'A',A:[-115,619.1],B:[-114.5,625],C:[-119.3,619.5],kam:1,map:1,r:0x9c4234,zl:1,out:7.2},
 {id:929788419,t:'A',A:[-141.6,-201.2],B:[-139.1,-196.3],C:[-135.2,-198.2],r:0x8f3c30,out:6.1},
 {id:929788420,t:'A',A:[-191.8,-268.2],B:[-189.8,-263.4],C:[-193.6,-261.9],kam:2,r:0x8f3c30,out:5.8},
 {id:929788421,t:'A',A:[-347.9,-709.7],B:[-350.9,-704.8],C:[-354.6,-707],r:0x8f3c30,out:5.8},
 {id:929788422,t:'A',A:[-301.4,-751.8],B:[-298.5,-756.7],C:[-294.7,-754.4],r:0x8f3c30,out:6},
 {id:929788424,t:'A',A:[-1466.2,-2621.8],B:[-1469.6,-2623.1],C:[-1468.5,-2626],r:0x8f3c30,out:7},
 {id:929788414,t:'A',A:[189.3,1417.7],B:[191.8,1422.7],C:[185.4,1419.6],kv:1,r:0x9c4234,zl:1,out:6},
 {id:929788409,t:'B',A:[331.4,2314],B:[332.3,2320],C:[327.4,2314.6],r:0x9c3a2e,nas:1,zl:1,out:7.1},
 {id:929788410,t:'B',A:[349.9,2311.8],B:[349.2,2306.3],C:[353.2,2305.7],r:0x6a4030,nas:1,zl:1,out:7},
 {id:929788423,t:'C',A:[-221.2,-1356.3],B:[-214.2,-1356.9],C:[-221.6,-1360.9]}];
const stred=z=>[z.A[0]+(z.B[0]-z.A[0])/2,z.A[1]+(z.B[1]-z.A[1])/2];
function zastA(z,S,L,W){const{gz,gr,box,tyc}=S,DR=0x6f4426,TD=0x4d2e1a,hz=2.45,oo=.5,k=.86,ye=hz-oo*k,hw=W/2,hr=ye+k*(hw+oo),R=col(z.r),PC=col(TD),kY=[0xb9a58a,0xc9b38f,0xb59a74,0xd1bd9c,0xa58d6c,0xc2a57a];
  /* podlaha a zámková dlažba kolem řeší cesty */box(gz,L/2,W/2,-.36,L+.1,W+.1,.8,col(0xb6aea4));
  /* zadní a boční stěny */const sv=.95,pod=z.kam?1.05:0;
  for(const[a,b,n]of[[[.12,W-.12],[L-.12,W-.12],V],[[.12,sv],[.12,W-.12],S0],[[L-.12,sv],[L-.12,W-.12],S1]]){const st=z.kam&&(n!==V);const m=[-n[0],-n[1]];if(st||z.kam===1){const h=z.kam===2&&st?[1.75,1.3]:[pod,pod];kamen(S,[a[0]+n[0]*.1,a[1]+n[1]*.1],[b[0]+n[0]*.1,b[1]+n[1]*.1],-.5,h[0],n,[0x8d7f6c,...kY]);kamen(S,[a[0]+m[0]*.1,a[1]+m[1]*.1],[b[0]+m[0]*.1,b[1]+m[1]*.1],0,h[0],m,[0x8d7f6c,...kY]);box(gr,(a[0]+b[0])/2,(a[1]+b[1])/2,h[0]+.03,n[0]?.36:Math.abs(b[0]-a[0])+.1,n[0]?Math.abs(b[1]-a[1])+.1:.36,.07,col(0xa89a84));prkna(S,a,b,h[0]+.05,hz-.02,n,DR,{d:.0});if(n[0])box(gr,a[0],sv,h[0]/2,.36,.34,h[0],col(kY[1]))}
    else prkna(S,a,b,.05,hz-.02,n,DR,{d:0});box(gr,(a[0]+b[0])/2+m[0]*.05,(a[1]+b[1])/2+m[1]*.05,hz-.1,n[0]?.12:Math.abs(b[0]-a[0]),n[0]?Math.abs(b[1]-a[1]):.12,.14,PC);if(!z.kam)for(const y of[.9])box(gr,(a[0]+b[0])/2+m[0]*.04,(a[1]+b[1])/2+m[1]*.04,y,n[0]?.05:Math.abs(b[0]-a[0]),n[0]?Math.abs(b[1]-a[1]):.05,.1,PC)}
  /* sloupky a vaznice vpředu */const uc=L/2,g=1.42,vf=-oo-.45;for(const u of[.12,L-.12]){box(gr,u,.12,hz/2-.2,.16,.16,hz+.4,PC);tyc([u,.12,hz-.65],[u+(u<uc?.6:-.6),.12,hz-.12],.09,PC)}for(const s of[-1,1]){box(gr,uc+s*(g-.12),vf+.2,ye/2-.2,.16,.16,ye+.4,PC);tyc([uc+s*(g-.12),vf+.2,ye-.6],[uc+s*(g-.62),vf+.2,ye-.05],.08,PC)}box(gr,uc,.12,hz-.08,L-.1,.15,.16,PC);
  /* valbová střecha */const a=[-oo,-oo,ye],b=[L+oo,-oo,ye],c=[L+oo,W+oo,ye],d=[-oo,W+oo,ye],h1=[hw,hw,hr],h2=[L-hw,hw,hr];S.q(gz,[a,b,h2,h1],[0,-k,1],R);S.q(gz,[d,c,h2,h1],[0,k,1],R);pl(S,gz,[a,d,h1],[-k,0,1],R);pl(S,gz,[b,c,h2],[k,0,1],R);const RR=col(z.r).multiplyScalar(.78);for(const[p,q]of[[a,h1],[d,h1],[b,h2],[c,h2],[h1,h2]])tyc([p[0],p[1],p[2]+.03],[q[0],q[1],q[2]+.03],.13,RR);
  /* podhled a okapní prkna */const dn=.14;S.q(gr,[a,b,c,d].map(p=>[p[0],p[1],p[2]-dn+.02]),[0,0,-1],col(0x7c5434));for(const[p,q,n]of[[a,b,Z],[d,c,V],[a,d,S0],[b,c,S1]])S.q(gr,[p,q,q,p].map((e,i)=>[e[0],e[1],e[2]-(i<2?dn:0)]),[n[0],n[1],0],PC);
  /* štít k silnici */const G2=g+.28,yr=ye+k*G2,vr=G2-oo;for(const s of[-1,1]){S.q(gz,[[uc,vf-.12,yr+.05],[uc+s*G2,vf-.12,ye+.05],[uc+s*G2,-oo,ye+.05],[uc,vr,yr+.05]],[s*k,0,1],R);S.q(gr,[[uc,vf-.12,yr-.09],[uc+s*G2,vf-.12,ye-.09],[uc+s*G2,-oo,ye-.09],[uc,vr,yr-.09]],[0,0,-1],col(0x7c5434));S.q(gr,[[uc,vf-.12,yr-.1],[uc+s*G2,vf-.12,ye-.1],[uc+s*G2,vf-.12,ye+.06],[uc,vf-.12,yr+.06]],[0,-1,0],PC);tyc([uc+s*g*.96,vf+.1,ye+.08],[uc,vf+.1,yr-.2],.12,PC);tyc([uc+s*.62,vf+.1,ye+.06],[uc,vf+.1,ye+.62],.09,PC)}
  box(gr,uc,vf+.1,ye+.02,2*g+.1,.15,.16,PC);box(gr,uc,vf+.1,(ye+yr)/2,.12,.12,yr-ye-.2,PC);disk(S,uc,vf-.02,ye+.52,.33,Z);
  /* uvnitř */lavice(S,L/2,W-.5,L-1.3,.04,0x9a6a3c);S.box(gr,L/2,W-.21,.88,L-1.4,.04,.3,col(0x9a6a3c));kos(S,L-.6,.75,.04);box(gr,.9,W-.2,1.6,.7,.04,.95,col(0xf0eee6));S.text('JÍZDNÍ ŘÁD',.9,W-.2,Z,1.95,.6,.12,'#1d2f55',{d:.04});for(let i=0;i<3;i++)box(gr,.72+i*.18,W-.23,1.5,.14,.01,.55,col(0xd8dfe6));
  if(z.kv){for(const u of[.9,L-.9])kytky(S,u,-.35,.02,1.1,Z)}}
function zastB(z,S,L,W){const{gz,gr,box,tyc}=S,R=col(z.r),TD=col(0x4d2e1a),kY=[0xb9a58a,0xc9b38f,0xb59a74,0xd1bd9c,0xa58d6c,0xc2a57a];box(gz,L/2,W/2,-.36,L+.1,W+.1,.8,col(0xb6aea4));
  const pil=(u,v,h)=>{for(const n of[S0,S1,Z,V]){const t=n[0]?[0,1]:[1,0],c=[u+n[0]*.24,v+n[1]*.24];kamen(S,[c[0]-t[0]*.27,c[1]-t[1]*.27],[c[0]+t[0]*.27,c[1]+t[1]*.27],-.5,h,n,[0x8d7f6c,...kY])}box(gr,u,v,h+.03,.62,.62,.08,col(0xa89a84))};
  /* střecha: levý přední a pravý zadní roh nízko, zbylé dva vysoko, hřeben šikmo */const o=.65,lo=2.35,hi=3.75,A=[-o,-o,lo],B=[L+o,-o,hi],C=[L+o,W+o,lo+.15],D=[-o,W+o,hi];const T=(P,n,dy,G,c)=>pl(S,G,P.map(p=>[p[0],p[1],p[2]+dy]),n,c);T([A,B,D],[-.3,-.3,1],0,gz,R);T([B,C,D],[.3,.3,1],0,gz,R);T([A,B,D],[0,0,-1],-.17,gr,col(0x7c5434));T([B,C,D],[0,0,-1],-.17,gr,col(0x7c5434));for(const[p,q,n]of[[A,B,Z],[B,C,S1],[C,D,V],[D,A,S0]])S.q(gr,[[p[0],p[1],p[2]-.18],[q[0],q[1],q[2]-.18],[q[0],q[1],q[2]+.02],[p[0],p[1],p[2]+.02]],[n[0],n[1],0],TD);tyc([B[0],B[1],B[2]+.03],[D[0],D[1],D[2]+.03],.13,col(z.r).multiplyScalar(.8));
  const ry=(u,v)=>{const s=(u+o)/(L+2*o),t=(v+o)/(W+2*o);return s+t<1?lo+(hi-lo)*(s+t):hi+(lo+.15-hi)*(s+t-1)};
  for(const[u,v]of[[.3,.3],[L-.3,.3],[.3,W-.3],[L-.3,W-.3]]){pil(u,v,1.55);box(gr,u,v,(1.55+ry(u,v))/2,.2,.2,ry(u,v)-1.65,TD)}tyc([.1,.3,ry(.1,.3)-.28],[L-.1,.3,ry(L-.1,.3)-.28],.18,TD);tyc([.1,W-.3,ry(.1,W-.3)-.28],[L/2,W-.3,ry(L/2,W-.3)-.28],.16,TD);tyc([L/2,W-.3,ry(L/2,W-.3)-.28],[L-.1,W-.3,ry(L-.1,W-.3)-.28],.16,TD);
  prkna(S,[.5,W-.3],[L-.5,W-.3],.1,2.1,V,0x8a5a34,{d:0});prkna(S,[.3,.6],[.3,W-.5],.1,2,S0,0x8a5a34,{d:0});prkna(S,[L-.3,1.5],[L-.3,W-.5],.1,2,S1,0x8a5a34,{d:0});for(const y of[.35,1.9])box(gr,L/2,W-.36,y,L-1,.06,.12,TD);
  lavice(S,L/2,W-.7,L-1.8,.04,0x9a6a3c);kos(S,L-.95,.7,.04);disk(S,.95,.12,2.05,.3,Z);box(gr,.95,.2,1.95,.07,.07,.9,TD);box(gr,L/2+.3,W-.4,1.4,.7,.03,.8,col(0xf0eee6));S.text('JÍZDNÍ ŘÁD',L/2+.3,W-.4,Z,1.68,.6,.11,'#1d2f55',{d:.03})}
function zastC(z,S,L,W){/* čelo se štítem na jih, hřeben od jihu k severu: místní u podél čela */const{gz,gr,box}=S,LO=0x8a5a34,TD=col(0x4d2e1a),hz=2.6,hr=5;box(gz,L/2,W/2,-.5,L+.2,W+.2,1.1,col(0x9d978c));
  const vm=L/2,k=(hr-hz)/vm,oo=.7,y0=hz-k*oo,R=col(0x7a3a2c),D=.9;
  srub(S,[.1,W-.1],[L-.1,W-.1],.06,hz,LO);srub(S,[.1,.1],[.1,W-.1],.06,hz,LO);srub(S,[L-.1,.1],[L-.1,W-.1],.06,hz,LO);srub(S,[.1,.1],[1.7,.1],.06,hz,LO);srub(S,[L-1.7,.1],[L-.1,.1],.06,hz,LO);srub(S,[1.7,.1],[L-1.7,.1],2.2,hz,LO);
  for(const v of[.1,W-.1]){const n=8;for(let i=0;i<n;i++){const y=hz+(i+.5)*(hr-hz-.15)/n,w=vm-(y-hz)/k;if(w>.15)box(gr,vm,v,y,2*w,.18,(hr-hz)/n-.03,col(LO).multiplyScalar(.85+hs(i*5)*.25))}}
  for(const s of[-1,1]){const E=[[vm+s*(vm+oo),-D,y0],[vm+s*(vm+oo),W+.5,y0],[vm,W+.5,hr],[vm,-D,hr]];S.q(gz,E,[s*k,0,1],R);S.q(gr,E.map(p=>[p[0],p[1],p[2]-.16]),[0,0,-1],col(0x7c5434));for(const[v,n]of[[-D,-1],[W+.5,1]])S.q(gr,[[vm+s*(vm+oo),v,y0-.17],[vm,v,hr-.17],[vm,v,hr+.03],[vm+s*(vm+oo),v,y0+.03]],[0,n,0],TD)}
  for(const u of[.1,L-.1]){box(gr,u,-D+.2,hz/2-.1,.18,.18,hz+.2,TD)}box(gr,vm,-D+.2,hz-.05,L,.16,.18,TD);disk(S,L-1,-.12,1.75,.32,Z);lavice(S,vm,W-.5,L-1.4,.06,0x9a6a3c);lavice(S,.55,W/2,.01,.06,0x9a6a3c);kos(S,1.35,-.35,.06,0x55595d);
  /* jízdní řád na sloupku */{const y=zem(S,L+.9,-1.6);box(gr,L+.9,-1.6,y+1.3,.07,.07,2.6,col(0x9aa0a4));box(gr,L+.9,-1.66,y+1.45,.42,.04,.6,col(0xf0eee6));disk(S,L+.9,-1.67,y+2.35,.26,Z)}}
function zastavka(z){const L=Math.hypot(z.B[0]-z.A[0],z.B[1]-z.A[1]),D=[z.A,z.B,z.C],F0=osa(z.A,z.B,z.C,0),W=Math.abs(F0.I(...at(...z.C))[1]),F=osa(z.A,z.B,z.C,vys([z.A,z.B,z.C],.95)+.07),S=D1(F);(z.t==='A'?zastA:z.t==='B'?zastB:zastC)(z,S,L,W);
  if(z.nas)vyveska(S,z.t==='B'?-1.9:L+1.8,.9,1.7,1.05);if(z.map)vyveska(S,L+2.6,1.4,2.7,1.7,{p:0xbfd3a4,n:3,r:0x8c3a2a});return S.hotovo()}
/* povrch bez měkkých okrajů (materiály silnic mají kraje do ztracena podle uv) */
const PV={};const povrch=(t,c,f)=>{if(!PV[t]){const a=GFX.tileNoise(41),b=GFX.tileNoise(42),R=GFX.rng(8);PV[t]=GFX.pixTex(256,256,(u,v,o)=>{const g=a(u,v,5,5,3),h=b(u,v,90,90,2),k=b(u,v,13,13,3);let q=t==='asf'?118+(g-.5)*52+(h-.5)*44+(R()-.5)*16:t==='dvur'?142+(g-.5)*70+(h-.5)*50+(k-.5)*36+(R()-.5)*20:150+(h-.5)*150+(k-.5)*40+(R()-.5)*46;if(!LETO)q=188+(q-130)*.35;const w=LETO?(t==='asf'?0:t==='dvur'?5:3):-5;o[0]=q+w;o[1]=q;o[2]=q-w;if(o.length>3)o[3]=255});PV[t].wrapS=PV[t].wrapT=THREE.RepeatWrapping;PV[t].anisotropy=8}
  return new THREE.MeshLambertMaterial({map:PV[t],color:col(c),polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f*9,side:THREE.DoubleSide})};
/* záliv: pruh asfaltu mezi silnicí a nástupištěm s nápisem BUS a klikatou čarou */
let TB={};const zaliv=z=>{if(z.t==='C'||!M.r)return null;const c=at(...stred(z));let bd=40,q=null;for(const r of M.r){if(r.t!=='primary')continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)continue;const t=clamp(((c[0]-a[0])*(b[0]-a[0])+(c[1]-a[1])*(b[1]-a[1]))/l,0,l),x=a[0]+(b[0]-a[0])*t/l,y=a[1]+(b[1]-a[1])*t/l,d=Math.hypot(x-c[0],y-c[1]);if(d<bd){bd=d;q={r,i,t,x,z:y}}}}if(!q)return null;
  const n=[(c[0]-q.x)/bd,(c[1]-q.z)/bd],P=q.r.p,hw=(q.r.w||7.8)/2;
  /* bod osy ve vzdálenosti s po směru jízdy (nástupiště vpravo: směr = (nz,−nx)) */const dir=(P[q.i][0]-P[q.i-1][0])*n[1]-(P[q.i][1]-P[q.i-1][1])*n[0]>0?1:-1;
  const osaB=s=>{let i=q.i,x=q.x,y=q.z,rest=Math.abs(s),d=s>=0?dir:-dir;for(let g=0;g<60;g++){const e=d>0?P[i]:P[i-1],l=Math.hypot(e[0]-x,e[1]-y);if(l>=rest||(d>0?i>=P.length-1:i<=1)){const k=l>.01?rest/l:0;const ux=l>.01?(e[0]-x)/l:0,uz=l>.01?(e[1]-y)/l:0;return[x+(e[0]-x)*k,y+(e[1]-y)*k,ux*(s>=0?1:-1),uz*(s>=0?1:-1)]}rest-=l;x=e[0];y=e[1];i+=d}return[x,y,0,0]};
  const LB=30,N=30,Mm=4,inn=hw-.25,ou=Math.max(inn+1.2,z.out),pr=(s,g)=>{const k=clamp(Math.min(s+LB/2,LB/2-s)/6.5,0,1),kk=k*k*(3-2*k);return inn+(ou-inn)*kk};const pos=[],uv=[],uv2=[],I=[];
  for(let i=0;i<=N;i++){const s=-LB/2+LB*i/N,o=osaB(s),a=osaB(s-1),b=osaB(s+1);let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx,e=pr(s);for(let j=0;j<=Mm;j++){const d=inn+(e-inn)*j/Mm,x=o[0]+nx*d,y=o[1]+nz*d;pos.push(x,Math.max(gy(x,y),roadH(x,y))+.065,y);uv.push(x/4,y/4);uv2.push(i/N,1-(d-inn)/(ou-inn))}}
  for(let i=0;i<N;i++)for(let j=0;j<Mm;j++){const a=i*(Mm+1)+j,b=a+Mm+1;I.push(a,a+1,b,b,a+1,b+1)}
  const mk=(U,m,o)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const e=new THREE.Mesh(g,m);e.receiveShadow=true;e.renderOrder=o;return e},g=new THREE.Group(),k=z.zl?'z':'b';
  if(!TB.a){TB.a=povrch('asf',0xf2f4f8,-6)}
  if(!TB[k]){const w=2048,h=192,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),m=w/LB;x.strokeStyle=x.fillStyle=z.zl?'#e2b21e':'#e6e6e2';x.lineWidth=.13*m;x.lineJoin='miter';const x0=7*m,x1=(LB-7)*m;for(const[a,b]of[[x0,w/2-2.4*m],[w/2+2.4*m,x1]]){x.beginPath();const n=Math.round((b-a)/(1.6*m));for(let i=0;i<=n;i++){const X=a+(b-a)*i/n,Y=i%2?h*.12:h*.88;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}
    x.save();x.translate(w/2,h/2);x.rotate(PI/2);x.textAlign='center';x.textBaseline='middle';const f=3.4*m;x.font='bold '+f+'px Arial,sans-serif';const tw=x.measureText('BUS').width;x.scale(h*.74/tw,1);x.fillText('BUS',0,f*.05);x.restore();
    /* ošoupaná barva */x.globalCompositeOperation='destination-out';const r=GFX.rng(4);for(let i=0;i<900;i++){x.fillStyle='rgba(0,0,0,'+(r()*.5)+')';x.fillRect(r()*w,r()*h,2+r()*9,1+r()*3)}
    const t=new THREE.CanvasTexture(c);t.anisotropy=8;TB[k]=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-90,side:THREE.DoubleSide})}
  g.add(mk(uv,TB.a,3));if(LETO)g.add(mk(uv2,TB[k],4));return g};

/* ===================== ROUBENKA POD ČERTOVÝMI SKALAMI ===================== */
function roubenka(){const A=[-187.2,-939.1],B=[-190.7,-929.2],C=[-181.8,-937.2],F=osa(A,B,C,vys([A,B,C,[-185.4,-927.2]],.75)+.05),S=D1(F),{gz,gr,box,tyc}=S,L=10.5,W=5.7,LO=0xa8521f,TD=col(0x5a2c14),f=.55,hz=2.75,uv=6.9;
  box(gz,L/2,W/2,f/2-.6,L,W,f+1.2,col(0x8a3a1c));box(gr,(uv+L)/2,W/2,f+.02,L-uv,W-.05,.05,col(0x9a6236));for(let i=0;i<20;i++)box(gr,(uv+L)/2,(i+.5)*W/20,f+.05,L-uv,.02,.012,col(0x5e3a20));
  srub(S,[.12,.1],[uv,.1],f,hz,LO);srub(S,[.12,W-.1],[uv,W-.1],f,hz,LO);srub(S,[.12,.1],[.12,W-.1],f,hz,LO);srub(S,[uv,.1],[uv,W-.1],f,hz,LO);
  /* zhlaví trámů v rozích */for(const u of[.12,uv])for(const v of[-.12,W+.12])for(let i=0;i<10;i++)box(gr,u,v,f+.11+i*.22,.17,.22,.17,col(LO).multiplyScalar(.75+hs(i+u)*.3));
  const H=sedlo(S,{u0:0,u1:L,W,hz:hz+.05,hr:5.35,oo:.95,pe:1.05,pr:.45,R:0x6b2f33,VB:0x5a2c14});
  for(const[u,n]of[[.05,-1],[uv+.05,1]])for(let i=0;i<13;i++){const y=hz+(i+.5)*.2,w=(5.3-y)/H.k;if(w>.1)box(gr,u,W/2,y,.12,2*w,.185,col(LO).multiplyScalar(.8+hs(i*4+u)*.25))}
  box(gr,0,W/2,4.35,.3,.36,.42,col(0x1f1713));   /* otvor ve štítu */
  /* veranda: sloupky, vazba, zábradlí, schody na jižní straně */for(const u of[8.7,L-.12])for(const v of[.12,W-.12]){box(gr,u,v,(f+hz)/2,.17,.17,hz-f,TD);for(const s of[-1,1])if(!(u>10&&s>0))tyc([u,v,hz-.55],[u+s*.5,v,hz-.05],.09,TD)}for(const v of[.12,W-.12])box(gr,(uv+L)/2,v,hz-.02,L-uv,.17,.18,TD);box(gr,L-.12,W/2,hz-.02,.17,W,.18,TD);
  const Zc='#9a4a1e';for(const v of[.1,W-.1])zabr(S,[uv+.15,v],[L-.15,v],f+.05,.95,'late',Zc);zabr(S,[L-.1,1.75],[L-.1,W-.15],f+.05,.95,'late',Zc);
  const g0=zem(S,L+1,.9),ns=4,dy=(f-g0)/(ns);for(let i=0;i<ns-1;i++)box(gr,L+.16+i*.3,.92,f-dy*(i+1)-.05,.3,1.35,.1,col(0x7c4a28));for(const v of[.22,1.62]){tyc([L,v,f-.1],[L+1.05,v,g0+.1],.12,TD);tyc([L,v,f+.98],[L+1.1,v,g0+1],.08,TD);box(gr,L+1.08,v,g0+.5,.1,.1,1.1,TD);for(let i=1;i<6;i++){const q=i/6;box(gr,L+1.1*q,v,f+.45+(g0-f)*q,.09,.025,.85,col(0x9a4a1e))}}
  /* okap, svod, komínky, cedulka */tyc([-1,-.98,hz-.85],[L+1,-.98,hz-.85],.11,col(0x8d9296));tyc([.1,-.98,hz-.9],[.05,-.12,hz-1.1],.07,col(0x8d9296));box(gr,.05,-.08,(hz-1)/2,.08,.08,hz-.9,col(0x8d9296));for(const u of[1.6,8.8])gbPrim(gr,'cyl',...F.W(u,W/2,5.65),.16,.6,.16,0,0,col(0x4a2a24));box(gr,.9,-.02,1.75,.24,.02,.18,col(0xe8e8e4));
  /* lavice a stůl na verandě */lavice(S,8.6,W-.6,2.6,f+.04,0x9a5a2c);box(gr,8.6,W-1.5,f+.78,2.2,.7,.06,col(0x9a5a2c));for(const u of[7.8,9.4])box(gr,u,W-1.5,f+.4,.09,.5,.74,TD);
  return S.hotovo()}

/* ===================== STODOLA ZA Č. P. 331 ===================== */
function stodola(){const A=[-387.9,-390.4],B=[-373.9,-399.2],C=[-384,-384.9],F=osa(A,B,C,vys([[-384.5,-392.5]],0)+.08),S=D1(F),{gz,gr,box,tyc}=S,L=16.4,W=6.7,hz=3.9,TP=0x3f322a,H=dum(S,{L,W,hz,hr:7.9,oo:.45,os:[.55,.35],zed:0x6a5346,roof:0xb5603c,prkno:0x4a3a2e,svody:0,D:5});
  /* sever: pilíř, červená plechová vrata, pilíř, šedá dřevěná vrata, prkna */cihly(S,[0,0],[1.3,0],-1.5,hz-.25,Z);cihly(S,[4.55,0],[5.35,0],-1.5,3.1,Z);cihly(S,[8.45,0],[8.8,0],-2,hz-.25,Z);box(gr,2.92,-.06,1.45,3.25,.06,2.95,col(0x7d7a72));for(const s of[-1,1]){box(gr,2.92+s*.78,-.11,1.45,1.52,.05,2.82,col(0x8e3226));box(gr,2.92+s*.78,-.14,1.45,1.46,.02,.05,col(0x74271e));box(gr,2.92+s*1.5,-.14,1.45,.06,.03,2.8,col(0x74271e));box(gr,2.92+s*.05,-.14,1.45,.05,.03,2.8,col(0x74271e))}box(gr,3.02,-.18,1.35,.04,.05,.35,col(0x9aa0a4));
  prkna(S,[1.3,0],[5.35,0],3.0,hz-.05,Z,0xb07f4c,{d:.06});for(const u of[1.5,2.7,3.9,5.1])gbPrim(gr,'cyl',...F.W(u,-.3,hz-.18),.24,.6,.24,F.ry,PI/2,col(0x2f2620));prkna(S,[5.35,0],[8.45,0],-.4,2.3,Z,0x8c857b,{d:.07,w:.22});for(const s of[-1,1])tyc([6.9+s*.1,-.13,.2],[6.9+s*1.4,-.13,2],.08,col(0x6d665c));prkna(S,[5.35,0],[8.45,0],2.35,hz-.05,Z,TP,{d:.05});prkna(S,[8.8,0],[L,0],-3.2,hz-.05,Z,TP,{d:.05});
  /* betonový nájezd a prkna před vraty */{const y=Math.max(zem(S,2.9,-1),zem(S,2.9,-.4));box(gz,2.9,-.9,y-.18,3.2,1.7,.5,col(0xa9a59b));for(let i=0;i<4;i++)box(gr,.75+i*.02,-.55-i*.24,zem(S,.8,-.8)+.24-(i%2)*.04,2,.2,.09,col([0x9a958c,0x8d877c][i%2]))}
  /* plechový přístavek u východního konce */{const u0=12.2,u1=15.6,y0=zem(S,14,-1.5);for(const u of[u0,u1])box(gr,u,-2.1,y0+1,.12,.12,2.4,col(0x4a3a2e));S.q(gr,[[u0-.2,-2.4,y0+2.1],[u1+.2,-2.4,y0+2.1],[u1+.2,0,y0+2.9],[u0-.2,0,y0+2.9]],[0,-.3,1],col(0x9da2a4));for(let i=0;i<17;i++)tyc([u0-.1+i*.22,-2.4,y0+2.13],[u0-.1+i*.22,0,y0+2.93],.05,col(0x868c8f));for(let i=0;i<11;i++)for(let j=0;j<5;j++)gbPrim(gr,'cyl',...F.W(u0+.35+i*.27,-.6,y0+.16+j*.24),.23,.9,.23,F.ry+PI/2,PI/2,col([0xb08a5a,0x9a744a,0xc09a68][(i+j*2)%3]))}
  /* západní štít k silnici: tmavá prkna, cihlové rohy, přístřešek s vlnitým plechem a střešními taškami */cihly(S,[0,0],[0,.85],-1.5,hz-.3,S0);cihly(S,[0,W-.7],[0,W],-1.5,hz-.3,S0);prkna(S,[0,.85],[0,W-.7],-.5,hz,S0,TP,{d:.05});prkna(S,[0,0],[0,W],hz-.28,v=>H.ro(v)-.08,S0,0x352a24,{d:.07});
  {const y0=zem(S,-.7,W/2+.4),v0=1.2,v1=W-.2,TR=col(0x9a6a3a);for(const v of[v0,(v0+v1)/2,v1]){box(gr,-.98,v,y0+1,.13,.13,2.2,TR);tyc([-1.15,v,y0+2.24],[0,v,y0+2.55],.12,TR)}box(gr,-.98,(v0+v1)/2,y0+2.24,.14,v1-v0+.3,.16,TR);S.q(gr,[[-1.3,v0-.3,y0+2.3],[-1.3,v1+.3,y0+2.3],[0,v1+.3,y0+2.7],[0,v0-.3,y0+2.7]],[-.25,0,1],col(0xa8aaa6));for(let i=0;i<27;i++){const v=v0-.25+i*(v1-v0+.5)/26;tyc([-1.3,v,y0+2.33],[0,v,y0+2.73],.05,col(i%5?0x8f938f:0x9a6a4a))}
    const R=GFX.rng(7);for(let k=0;k<5;k++){const v=v0+.35+k*.95;for(let j=0;j<7+(k%3)*3;j++)box(gr,-.62+(R()-.5)*.06,v+(R()-.5)*.05,y0+.08+j*.1,.6,.78,.085,col([0xb55a34,0xa34c2c,0xc56a40][Math.floor(R()*3)]))}for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(gr,-.27,v0+.3+i*.55,y0+.11+j*.21,.36,.5,.19,col([0xbf6238,0xb0552f][(i+j)%2]))}
  /* jih: cihlové pilíře a tmavé výplně, hromady dřeva */const PU=[0,4,8.1,12.2,L-.55];for(let i=0;i<PU.length;i++){cihly(S,[PU[i],W],[PU[i]+.55,W],-3,hz-.2,V);if(i<PU.length-1)prkna(S,[PU[i]+.55,W],[PU[i+1],W],-3,hz-.05,V,i===1?0x6e5a48:TP,{d:.03})}
  {/* nižší pult na východním konci jižní strany */const u0=8.2,u1=L+.2,y1=H.ro(-.4);S.q(gz,[[u0,W+.35,y1+.02],[u1,W+.35,y1+.02],[u1,W+2.3,y1-1.15],[u0,W+2.3,y1-1.15]],[0,.6,1],col(0xb5603c));S.q(gr,[[u0,W+.35,y1-.1],[u1,W+.35,y1-.1],[u1,W+2.3,y1-1.27],[u0,W+2.3,y1-1.27]],[0,0,-1],col(0x4a3a2e));for(const u of[u0+.1,(u0+u1)/2,u1-.1]){const g=zem(S,u,W+2.1);box(gr,u,W+2.1,(g+y1-1.2)/2,.15,.15,y1-1.2-g,col(0x4a3a2e))}
    for(const[u,l]of[[2.4,2.6],[10.4,3]]){const v=u<5?W+.55:W+1.1,g=zem(S,u,v);for(let i=0;i<Math.round(l/.2);i++)for(let j=0;j<6;j++)gbPrim(gr,'cyl',...F.W(u-l/2+i*.2,v,g+.1+j*.19),.18,.85,.18,F.ry+PI/2,PI/2,col([0xb08a5a,0x9a744a,0xc4a070,0x8a6844][(i*3+j)%4]))}}
  /* směrová tabule v zatáčce */{const y=zem(S,-.9,.1);for(const v of[-.55,.75]){box(gr,-1.0,v,y+.8,.07,.07,1.7,col(0x9aa0a4))}box(gr,-1.03,.1,y+1.35,.03,1.7,.5,col(0xf2f2ee));for(let i=0;i<3;i++)for(const s of[-1,1])tyc([-1.06,-.45+i*.5,y+1.35],[-1.06,-.18+i*.5,y+1.35+s*.24],.13,col(0xc8281e))}
  return S.hotovo()}

/* ===================== Č. P. 48 ===================== */
const OM48=0xd9a884,PL48=0xc9cdce;
const sambr=(S,u,v,n,w,h,y,o)=>{S.box(S.gz,u+n[0]*.012,v+n[1]*.012,y+h/2,n[0]?.03:w+.34,n[0]?w+.34:.03,h+.3,col(0xeeebe4));okn(S,u,v,n,w,h,y,Object.assign({kr:2,c:col(0x7a4526),pc:col(0x5c4030)},o))};
const kY48=[0x9c8c74,0xc8b48e,0xb8a27c,0xd2c09c,0xa9a79c,0xc4a878,0xb5ab98,0xccb890];
function d48(b){const A=[-219.9,-227.23],B=[-228.92,-226.01],C=[-218.88,-219.7],F=osa(A,B,C,vys([A],0)),S=D1(F),{gz,gr,box,okno,tyc}=S,L=9.1,W=7.57,sh=2.3,hz=4.95,hr=8.55;
  const H=dum(S,{L,W,hz,hr,oo:.6,os:[.55,.45],zed:OM48,roof:PL48,plech:1,prkno:0x7a3f22,svod:0x4a2a1e,sh,sokl:0xb8a88c,svody:[.12]});
  /* falcovaný plech */const fal=(s,a,b2,v0)=>{for(let u=a;u<b2;u+=.52)tyc([u,s?W+.6:v0===undefined?-.6:v0,H.ro(v0===undefined?-.6:v0)+.03],[u,W/2,hr+.03],.035,col(0xaeb3b5))};fal(0,-.4,L+.4);fal(1,-.4,L+.4);
  /* sokl z pískovcových kvádrů */kamen(S,[0,0],[4,0],-1,sh,Z,kY48);kamen(S,[0,0],[0,W],-1,sh,S0,kY48);kamen(S,[0,W],[L,W],-1,sh,V,kY48);kamen(S,[L,0],[L,W],0,sh,S1,kY48);
  /* východní štít k silnici */sambr(S,0,4.9,S0,1,1.15,hz+.75);sambr(S,0,3.5,S0,.5,.55,sh+1.15,{kr:1});gbPrim(gr,'sph',...F.W(-.12,2.6,sh+1.5),.16,.16,.16,0,0,col(0xf2f2ee));S.text('48',0,.55,S0,sh+.75,.42,.26,'#4a2a1a',{d:.05});
  /* jižní strana */sambr(S,2.1,W,V,1.25,1.35,sh+.8);sambr(S,6.2,W,V,1.25,1.35,sh+.8);okno(1.9,W,V,.9,.5,1.35,{c:col(0x7a4526),par:0,tma:1});okno(6.3,W,V,.9,.5,1.35,{c:col(0x7a4526),par:0,tma:1});H.vikyr(1,5.3,3.6,0,1.75,1.75,{stena:OM48,roof:PL48});sambr(S,5.3,W,V,1.2,1.25,hz+.35);
  sambr(S,L,W/2,S1,1.1,1.2,hz+.6);sambr(S,L,5.4,S1,1.2,1.3,sh+.8);
  /* sever: okno a dveře pod verandou, střešní okna, nerezový komín */sambr(S,1.25,0,Z,.95,1.3,sh+.75);plne(S,3.2,-.03,Z,1,2.1,sh+.02,0x4a2c1c,0x5a3826);box(gr,2.35,-.1,sh+1.75,.12,.14,.22,col(0xf0ede2));H.stresni(2.7,0,1.7,.8,1.1);H.stresni(3.5,0,2.3,.8,1.1);gbPrim(gr,'cyl',...F.W(3.2,W/2+.3,hr+.45),.16,1.5,.16,0,0,col(0xc4c9cc));gbPrim(gr,'cyl',...F.W(3.2,W/2+.3,hr+1.22),.26,.1,.26,0,0,col(0x9ea4a8));
  if(!JZ){const d=doorOf(b);if(d){const[u,v]=F.I(d.cp[0],d.cp[1]);const e=[[Math.abs(u),S0],[Math.abs(u-L),S1],[Math.abs(v),Z],[Math.abs(v-W),V]].sort((p,q)=>p[0]-q[0])[0][1];plne(S,e[0]?(e[0]<0?-.05:L+.05):u,e[1]?(e[1]<0?-.05:W+.05):v,e,1,2.05,doorSill(b,d)-F.Y+.02,0x6b4a36,0x5a3826)}}
  /* veranda: schody podél zdi od silnice nahoru, podesta, zábradlí, protažená střecha */const uW=4.08,ns=13,us=-1.35,ut=2.15,vS=-1.45,g0=zem(S,us-.15,-.7),dy=(sh-g0)/ns,run=(ut-us)/ns,BT=col(0xb4afa4),BT2=col(0x9a958a);
  for(let i=0;i<ns;i++){const y=g0+dy*(i+1),u=us+run*(i+.5);box(gz,u,vS/2-.02,(y+g0)/2-.4,run+.005,-vS-.04,y-g0+.8,BT2);box(gr,u-.015,vS/2-.02,y-.02,run+.03,-vS,.05,BT)}
  box(gz,(ut+uW)/2,-1.15,sh-.11,uW-ut,2.3,.2,BT2);box(gr,(ut+uW)/2,-1.15,sh+.0,uW-ut,2.32,.04,BT);S.q(gz,[[ut,-2.2,-1.5],[uW,-2.2,-1.5],[uW,-2.2,sh-.1],[ut,-2.2,sh-.1]],[0,-1,0],col(0xc9c4b8));S.q(gz,[[ut,-2.2,-1.5],[ut,vS,-1.5],[ut,vS,sh-.1],[ut,-2.2,sh-.1]],[-1,0,0],col(0xc9c4b8));{const y=zem(S,3.3,-2.6);plne(S,3.3,-2.22,Z,.9,Math.min(1.85,sh-.25-y),y+.02,0xe6e4dc,0xd0cec6)}
  const DR=col(0x5a3220),Zc='#6e3c22';zabr(S,[ut+.05,-2.2],[uW-.05,-2.2],sh+.02,.95,'late',Zc);{const l=ut-us;tyc([us+.1,vS,g0+dy+.95],[ut,vS,sh+.97],.09,DR);tyc([us+.1,vS,g0+dy+.2],[ut,vS,sh+.2],.07,DR);for(let i=0;i<24;i++){const f=(i+.5)/24,u=us+.1+(l-.1)*f,y=g0+dy+(sh-g0-dy)*f;box(gr,u,vS,y+.58,.085,.03,.74,col(0x6e3c22))}box(gr,us+.1,vS,g0+.7,.12,.12,1.3,DR);tyc([ut,vS,sh+.97],[ut,-2.2,sh+.97],.08,DR);tyc([ut,vS,sh+.12],[ut,-2.2,sh+.12],.06,DR)}
  const vo=-2.75,ya=H.ro(.25)+.07,yb=sh+2.3,u0=-.55;S.q(gr,[[u0,vo,yb],[uW,vo,yb],[uW,.25,ya],[u0,.25,ya]],[0,-.25,1],col(PL48));for(let u=u0+.1;u<uW;u+=.52)tyc([u,vo,yb+.03],[u,.25,ya+.03],.035,col(0xaeb3b5));S.q(gr,[[u0,vo,yb-.16],[uW,vo,yb-.16],[uW,.2,ya-.2],[u0,.2,ya-.2]],[0,0,-1],col(0x8a4c28));for(let i=1;i<14;i++)tyc([u0,vo+i*.22,yb-.165+(ya-yb)*(i*.22/3)],[uW,vo+i*.22,yb-.165+(ya-yb)*(i*.22/3)],.012,col(0x5e3018));S.q(gr,[[u0,vo,yb-.17],[uW,vo,yb-.17],[uW,vo,yb+.02],[u0,vo,yb+.02]],[0,-1,0],DR);S.q(gr,[[u0,vo,yb-.17],[u0,.2,ya-.2],[u0,.2,ya+.02],[u0,vo,yb+.02]],[-1,0,0],DR);tyc([u0,vo-.07,yb-.04],[uW,vo-.07,yb-.04],.11,col(0x4a2a1e));
  {const y=zem(S,-.2,-2.35);box(gr,-.2,-2.35,(y+yb-.2)/2,.16,.16,yb-.2-y,DR);box(gr,-.32,-2.5,(y+yb)/2,.09,.09,yb-y,col(0x4a2a1e));box(gr,uW/2-.1,-2.35,yb-.24,uW+.4,.15,.18,DR);tyc([-.2,-2.35,yb-.9],[.5,-2.35,yb-.3],.1,DR)}
  /* schránka, dřevo pod plechem u štítu */box(gr,.55,-.12,sh-.35,.4,.16,.3,col(0x5a3826));{const v0=5.5,v1=W+.1,g=zem(S,-.4,6.5);for(let i=0;i<10;i++)for(let j=0;j<6;j++)gbPrim(gr,'cyl',...F.W(-.4,v0+(i+.5)*(v1-v0)/10,g+.12+j*.17),.17,.5,.17,F.ry,PI/2,col([0xb88a58,0xa2764a,0xcaa070][(i*2+j)%3]));box(gr,-.45,(v0+v1)/2-.2,g+1.15,.85,v1-v0+.5,.04,col(0x9da2a4))}
  return S.hotovo()}
function k48(){const A=[-225.45,-237.68],B=[-223.95,-226.58],C=[-230.4,-237.01],Y=vys([[-219.9,-227.23]],0),F=osa(A,B,C,Y),S=D1(F),{gz,gr,box,tyc}=S,L=11.2,W=5,sh=2.3,hz=4.95,hr=7.75;
  const H=dum(S,{L,W,hz,hr,oo:.5,os:[.5,-.1],zed:OM48,roof:PL48,plech:1,prkno:0x7a3f22,svod:0x4a2a1e,sh,sokl:0xcfcac0,svody:[.12]});for(const s of[0,1])for(let u=-.4;u<L;u+=.52)tyc([u,s?W+.5:-.5,H.ro(-.5)+.03],[u,W/2,hr+.03],.035,col(0xaeb3b5));
  /* dvoukřídlá dřevěná vrata, okno nad nimi, okno ve štítu, komín */const g=zem(S,2.4,-.6);box(gr,2.4,-.04,(g+sh+.3)/2,2.75,.05,sh+.3-g+.1,col(0x4a2c1c));for(const s of[-1,1])prkna(S,[2.4+s*.66-.62,0],[2.4+s*.66+.62,0],g+.04,sh+.24,Z,0x7a4527,{d:.09,w:.14});for(const y of[g+.4,sh-.15])box(gr,2.4,-.13,y,2.5,.03,.1,col(0x55301c));box(gr,2.46,-.15,(g+sh)/2,.05,.04,.22,col(0x24201c));
  sambr(S,2.5,0,Z,1.45,1.15,sh+1.15);sambr(S,0,W/2,S0,1.05,1.3,hz+.35);sambr(S,0,3.6,S0,.9,1.1,sh+1.1);sambr(S,3.4,W,V,1.2,1.2,sh+.9);sambr(S,7.6,W,V,1.2,1.2,sh+.9);H.komin(5.6,W/2+.35,.62,1.3,0xcf9c78,0xb9b5ac);return S.hotovo()}

/* ===================== HASIČSKÁ ZBROJNICE Č. P. 32 ===================== */
/* pravá garáž je otevřená (vnitřek se staví zvlášť, v Jízdě tam parkuje hasičské auto) */
const ZB={A:[-94.77,651.36],B:[-95.58,639.59],C:[-88.09,650.9],x:3.1,w:3.1,h:3.4,L:11.8,W:6.7};O.zbrojnice=ZB;
function garazZB(){const F=osa(ZB.A,ZB.B,ZB.C,vys([ZB.A,ZB.B,[-98,648]],.5)+.05),S=D1(F),{gz,gr,box,tyc}=S,u0=ZB.x-1.75,u1=ZB.x+1.75,W=6.45,H=ZB.h+.12,BI=col(0xe6e2d6);
  S.q(gz,[[u0,W,0],[u1,W,0],[u1,W,H],[u0,W,H]],[0,-1,0],BI);S.q(gz,[[u0,.12,0],[u0,W,0],[u0,W,H],[u0,.12,H]],[1,0,0],BI);S.q(gz,[[u1,.12,0],[u1,W,0],[u1,W,H],[u1,.12,H]],[-1,0,0],BI);S.q(gr,[[u0,.1,H],[u1,.1,H],[u1,W,H],[u0,W,H]],[0,0,-1],col(0xd8d5cc));S.q(gr,[[u0,-.3,.03],[u1,-.3,.03],[u1,W,.03],[u0,W,.03]],[0,0,1],col(0x8a8781));
  /* oranžový rám a rolovací vrata vytažená nahoru */const OR=col(0xd07a28);for(const s of[-1,1])box(gr,ZB.x+s*(ZB.w/2+.08),-.04,ZB.h/2,.18,.12,ZB.h,OR);box(gr,ZB.x,-.04,ZB.h+.06,ZB.w+.34,.12,.16,OR);for(let i=0;i<4;i++)box(gr,ZB.x,.35+i*.5,ZB.h+.02,ZB.w,.46,.05,OR);
  /* věšáky s výstrojí, hadice, přilby na zadní stěně */for(let i=0;i<6;i++){const u=u0+.35+i*.56;box(gr,u,W-.14,1.35,.4,.16,.85,col(i%2?0x1f2a3a:0x2a3444));box(gr,u,W-.23,1.25,.4,.02,.06,col(0xe8e24a));gbPrim(gr,'sph',...F.W(u,W-.16,1.98),.27,.2,.3,0,0,col(i%3?0xc23a20:0xf0ede2))}box(gr,ZB.x,W-.16,2.18,3.2,.3,.04,col(0x8a6a48));for(let i=0;i<3;i++)gbPrim(gr,'cyl',...F.W(u0+.1,2.2+i*.7,2),.5,.09,.5,F.ry,0,col(0xd9d4c4),PI/2);
  /* rizalit: dřevěný štít s větví a nápis pod ním */S.text('Bohu ke cti – bližnímu ku pomoci',5.9,-.06,Z,3.56,5.2,.27,'#f0e2bd',{d:.05,b:'italic bold'});
  /* dřevěný štít rizalitu */prkna(S,[3.45,-.02],[8.35,-.02],5.75,u=>5.75+Math.min(u,4.9-u)*.98,Z,0x5e3f28,{d:.05,w:.16});for(const[a,b]of[[[5.9,6],[5.9,7.7]],[[5.9,6.5],[5.2,6.9]],[[5.9,6.5],[6.6,6.9]],[[5.9,6.9],[5.4,7.25]],[[5.9,6.9],[6.4,7.25]]])tyc([a[0],-.11,a[1]],[b[0],-.11,b[1]],.08,col(0xb98a52));
  const r=S.hotovo();r.userData.zb=F;return r}
/* půdorysy bez vlastní budovy se vykreslí v O.areal */
const V48={pn:{0:[{x:5.9,y:3.62,w:11.8,h:.44,c:'#4a4038',d:.03}]},wo:{0:[{x:10.1,y:4.47,w:1.4,h:1.35},{x:6,y:4.47,w:1.6,h:1.35},{x:2.1,y:4.47,w:1.4,h:1.35},{x:10.3,y:1.68,w:1,h:1.35},{x:6.9,y:1.5,w:2.9,h:2.95,k:'v',c:'#d08030',s:0}]}};

/* ---------- zpevněné plochy podle panoramatu: mnohoúhelník položený na terén, bez trávy ---------- */
const PLO=[
 /* dvůr mezi garáží 564 a č. p. 158 (parkoviště strojů): sahá od silnice až k domu 559 a pod přístřešek */['dvur',0xd9d6d0,[[47.4,1437.2],[46.6,1435.4],[45.5,1433.4],[44.5,1431.4],[43.2,1427.4],[47.4,1423],[46,1420.6],[54.4,1415.1],[57.7,1415.9],[65.3,1426.7],[62.4,1427.9],[63.2,1429.7],[56.5,1433.2],[50.6,1436.3]]],
 /* betonová cestička od schodů u garáže k domu 564 */['asf',0xffffff,[[44.15,1436.25],[46.5,1435.3],[44.2,1430.9],[42,1426.5],[39.7,1422.2],[38.1,1423],[40.3,1427.4],[42.15,1431.2]]],
 /* štěrk vedle garáže 564 před betonovým plotem */['sterk',0xd4d2ce,[[35.2,1441.2],[34.6,1442.1],[31.4,1442.9],[28.8,1443.1],[26.4,1441.9],[26.9,1438.9],[31.8,1436.8],[32.2,1436.4]]]];
let PM=null;const plocha=([t,c,P])=>{const Q=P.map(p=>at(...p)),tri=THREE.ShapeUtils.triangulateShape(Q.map(p=>new THREE.Vector2(p[0],-p[1])),[]),pos=[],uv=[];
  const del=(a,b,c,n)=>{const e=[[a,b],[b,c],[c,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])),i=e.indexOf(Math.max(...e));if(e[i]>1&&n<14){const[p,q,o]=[[a,b,c],[b,c,a],[c,a,b]][i],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];del(p,m,o,n+1);del(m,q,o,n+1);return}const k=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(const p of k<0?[a,b,c]:[a,c,b]){pos.push(p[0],gy(p[0],p[1])+.06,p[1]);uv.push(p[0]/(t==='sterk'?2.5:5),p[1]/(t==='sterk'?2.5:5))}};
  for(const f of tri)del(Q[f[0]],Q[f[1]],Q[f[2]],0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  PM=PM||{};const k=t+c;if(!PM[k]){PM[k]=povrch(t,c,-4)}const m=new THREE.Mesh(g,PM[k]);m.receiveShadow=true;m.renderOrder=2;return m};
const vPlose=(x,z)=>{const o=at(0,0);for(const[,,P]of PLO)if(inPoly(x-o[0],z-o[1],P))return true;return false};
const vl0=O.volno;O.volno=(x,z,h,i)=>vl0(x,z,h,i)||vPlose(x,z);
/* ulice kolem stodoly za č. p. 331 je ve skutečnosti užší než v mapě (stodola stojí hned u ní) */
const cs0=O.cesty;O.cesty=()=>{cs0();if(!M.r||!uvnitr(-390,-392))return;const N=[[-385.85,-381.07],[-390.88,-389.39],[-390.92,-391.24],[-390.66,-394.76],[-390.6,-398.25],[-390.06,-401.87]].map(q=>at(...q)),bl=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.8;const r=M.r.find(r=>r.t==='residential'&&r.p.some(p=>bl(p,N[2]))&&r.p.some(p=>bl(p,N[3])));if(!r)return;
  const I=N.map(q=>r.p.findIndex(p=>bl(p,q))).filter(i=>i>=0),a=Math.min(...I),b=Math.max(...I);if(b-a<2)return;const P=r.p.map((p,i)=>i>a&&i<b?[+(p[0]-.55).toFixed(2),p[1]]:p),K=[],k=(l,w,n)=>{if(l.length>1)K.push(Object.assign({},r,{p:l,w,id:n?r.id+'u'+n:r.id}))};k(P.slice(0,a+1),r.w,0);k(P.slice(a,b+1),4.6,1);k(P.slice(b),r.w,2);M.r.splice(M.r.indexOf(r),1,...K)};
const dl0=O.dlazba;O.dlazba=(x,z)=>dl0(x,z)||vPlose(x,z);
/* ---------- zapojení ---------- */
const MOD=new Map();for(const z of ZA)MOD.set(z.id,[()=>zastavka(z),stred(z)]);MOD.set(116523217,[roubenka,[-186,-933]]);MOD.set(116523337,[stodola,[-379,-392]]);MOD.set(116523233,[d48,[-224,-223]]);MOD.set(9970481,[k48,[-227,-232]]);MOD.set(9970482,[()=>new THREE.Group(),[-222,-229]]);
const VOL=new Set([...ZA.map(z=>z.id),9970482,116523332]);
const jeM=b=>{const m=MOD.get(b.id);return!!(m&&uvnitr(...m[1]))},je0=O.je,vo0=O.volna,st0=O.stavba,ar0=O.areal,ko0=O.kolize,vj0=O.vjezdy;
O.je=b=>je0(b)||jeM(b);O.volna=b=>vo0(b)||VOL.has(b.id)&&(b.id===116523332?uvnitr(-92,645):jeM(b));O.stavba=b=>jeM(b)?MOD.get(b.id)[0](b):st0(b);
O.areal=()=>{const a=ar0(),g=new THREE.Group();if(a)g.add(a);if(!M.b)return a;for(const z of ZA)if(uvnitr(...stred(z))&&M.b.some(b=>b.id===z.id)){try{const q=zaliv(z);if(q)g.add(q)}catch(e){console.warn('záliv',z.id,e)}}if(uvnitr(-92,645)&&M.b.some(b=>b.id===116523332))g.add(garazZB());for(const p of PLO)if(p[2].every(q=>uvnitr(...q)))g.add(plocha(p));return g.children.length?g:null};
/* trávníkové trsy a stromy ne na beton u garáže 564 */
O.vjezdy=()=>{const L=vj0();if(uvnitr(40,1440)){const{gS}=O._.u,P=(u,d)=>at(...gS(u,d));for(const[a,b,w]of[[[60,1429],[52.5,1417.5],7.6],[[53,1433.2],[47.6,1424.5],7],[[48.6,1435.6],[45.6,1429],4],[[27.5,1441],[34,1439],4.4],[[45.3,1435.6],[39,1422.8],2]])L.push({w,p:[at(...a),at(...b)]});L.push({w:2.2,p:[P(.6,.9),P(5.6,1.2)]},{w:2.4,p:[P(9.2,1.9),P(13,1.6)]},{w:1.6,p:[P(6,.5),P(12,.5)]})}for(const z of ZA)if(uvnitr(...stred(z))){const F=osa(z.A,z.B,z.C,0),W=Math.abs(F.I(...at(...z.C))[1]);L.push({w:W,p:[F.P(.3,W/2),F.P(F.L-.3,W/2)]})}return L};
/* lampa nesmí stát ve výjezdu ze zbrojnice, na nástupišti ani na schodech */
O.bezLamp=(x,z)=>{const o=at(0,0),X=x-o[0],Q=z-o[1];if(X>-103.5&&X<-94&&Q>639&&Q<652)return true;for(const s of ZA)if(Math.hypot(X-stred(s)[0],Q-stred(s)[1])<4.4)return true;return Math.hypot(X+219,Q+228.2)<2.6};
O.kolize=()=>{ko0();const seg=(F,a,b,t)=>addWallSeg(...F.P(...a),...F.P(...b),t||.12,0);
  for(const z of ZA){if(!uvnitr(...stred(z)))continue;const F=osa(z.A,z.B,z.C,0),L=F.L,W=Math.abs(F.I(...at(...z.C))[1]);if(z.t==='A'){seg(F,[.1,W-.1],[L-.1,W-.1]);seg(F,[.1,.9],[.1,W-.1]);seg(F,[L-.1,.9],[L-.1,W-.1]);for(const[u,v]of[[.12,.12],[L-.12,.12],[L/2-1.3,-.75],[L/2+1.3,-.75]])addCirc(...F.P(u,v),.12);addCirc(...F.P(L-.6,.75),.22)}
    else if(z.t==='B'){seg(F,[.3,W-.3],[L-.3,W-.3]);seg(F,[.3,.3],[.3,W-.3]);seg(F,[L-.3,1.5],[L-.3,W-.3]);for(const u of[.3,L-.3])addCirc(...F.P(u,.3),.32)}
    else{seg(F,[.1,W-.1],[L-.1,W-.1]);seg(F,[.1,.1],[.1,W-.1]);seg(F,[L-.1,.1],[L-.1,W-.1]);seg(F,[.1,.1],[1.7,.1]);seg(F,[L-1.7,.1],[L-.1,.1])}
    if(z.nas||z.map){const u=z.map?L+2.6:z.t==='B'?-1.9:L+1.8,w=z.map?1.4:.9,v=z.map?1.4:.9;seg(F,[u-w,v],[u+w,v],.08)}}
  if(uvnitr(-92,645)){const F=osa(ZB.A,ZB.B,ZB.C,0),{x,w,L,W}=ZB,a=x-w/2,b=x+w/2;for(const[p,q]of[[[0,0],[a,0]],[[b,0],[L,0]],[[0,0],[0,W]],[[0,W],[L,W]],[[L,0],[L,W]],[[a-.1,0],[a-.1,W]],[[b+.1,0],[b+.1,W]]])seg(F,p,q)}
  if(uvnitr(-224,-228)){const F=osa([-219.9,-227.23],[-228.92,-226.01],[-218.88,-219.7],0);seg(F,[-1.35,-1.45],[2.15,-1.45]);seg(F,[2.15,-1.45],[2.15,-2.2]);seg(F,[2.15,-2.2],[4.08,-2.2]);seg(F,[-1.35,0],[-1.35,-1.45]);addCirc(...F.P(-.2,-2.35),.14)}
  if(uvnitr(-379,-392)){const F=osa([-387.9,-390.4],[-373.9,-399.2],[-384,-384.9],0);seg(F,[-1,-.6],[-1,6.5]);seg(F,[12.2,-2.1],[15.6,-2.1]);seg(F,[8.2,8.8],[16.4,8.8])}};
/* dlažba nástupišť, dvory, zeleň a drobnosti */
const dl=z=>{const c=stred(z),ux=(z.B[0]-z.A[0]),uz=(z.B[1]-z.A[1]),l=Math.hypot(ux,uz),n0=[-uz/l,ux/l],s=(z.C[0]-z.A[0])*n0[0]+(z.C[1]-z.A[1])*n0[1]>0?-1:1,n=[n0[0]*s,n0[1]*s],w=1.9,P=(u,v)=>[+(c[0]+ux/l*u+n[0]*v).toFixed(2),+(c[1]+uz/l*u+n[1]*v).toFixed(2)];return['dlazba',0xbdb3a8,w,[P(-l/2-2.2,.95),P(l/2+2.2,.95)]]};
O.okoli({
 domy:[[116523332,{op:{0:[{x:3.1,y:0,w:3.1,h:3.4,z:80,t:'n'}]},...V48,dv:{e:0,t:.784,w:1,none:1}}]],
 smaz:['foto_48_2'],
 cesty:[...ZA.filter(z=>z.t!=='C').map(dl),['dlazba',0xa59d92,2.4,[[-221.6,-1355],[-213.8,-1355.7]]],
  ['asf',0xffffff,5,[[-219,-233.6],[-224.4,-234.6]]],['asf',0xffffff,8.6,[[-101.5,647.9],[-95.6,647.4]]],['beton',0xa8a49a,2.6,[[-383.9,-393.6],[-386.2,-396.8]]]],
 rost:[['k',25.6,1442.6,1.3],['k',23.2,1443,1.7],['k',-190.9,-934,.75],['k',-217.9,-240.4,.8],['k',-221.4,-239.3,.7],['y',-219.2,-216.6,2.2]],
 veci:[['pop',-218.75,-226.5],['pop',-218.66,-225.85],['pop',-218.57,-225.2],['kam',[[-219.4,-237.3],[-222.4,-238],[-225.2,-238.9]],.7],['skr',-218.7,-218.7,98,1,.95,.5,0x8a3f2c]],
 ploty:[['zivy','#3f6a30',.95,[[-218.05,-224.6],[-217.45,-219.4]],{w:.7}]],
 auta:[[-220.6,-233.1,82,'#8fa6c8']]});
})();
