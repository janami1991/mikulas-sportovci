/* OKOLÍ DOMŮ PODLE PANORAMATU mapy.cz (6/2023): vjezdy, keře, túje, záhony, skalky, schránky, popelnice, karavany, zaparkovaná auta, opravy plotů.
   Načítá se po ulice.js a před svet.js, doplňuje PAM. Souřadnice = Jízda (metry); obchůzka je posune podle OFS. Jen ve hře, v editoru se neukazuje.
   Přidání další ulice: PAM.okoli({cesty:[],rost:[],veci:[],ploty:[],oprava:[],auta:[],bezStromu:[]}) */
(()=>{const O=PAM,PI=Math.PI,col=c=>new THREE.Color(c),D=[];
const OFS={polnak:[-52.88,-1628.7],pila:[-208.88,-1172.1],stred:[105.84,-884.5],hulikac:[387.1,250.57],sever:[93.8,2604.7],racne:[1439.13,-517.5],nadrazi:[0,0],muzikov:[1727.6,1906],vychod:[-1742,323.1]};
const of=()=>JZ?[0,0]:OFS[STRANA]||null,at=(x,z)=>{const o=of();return[x+o[0],z+o[1]]},uvnitr=(x,z)=>{if(!of())return false;if(JZ)return true;const p=at(x,z),b=M.box;return p[0]>b[0]+4&&p[0]<b[2]-4&&p[1]>b[1]+4&&p[1]<b[3]-4};
O.okoli=d=>D.push(d);O.okoliVse=k=>vse(k);O.vjezdy=()=>of()?vse('cesty').filter(c=>c[3].every(q=>uvnitr(q[0],q[1]))).map(c=>({w:c[2],p:c[3].map(q=>at(q[0],q[1]))})).concat(typeof AVJ!=='undefined'&&AVJ||[]):[];
const vse=k=>D.flatMap(d=>d[k]||[]);
O._.o={at,uvnitr,of};

/* ---------- ploty: přidané a opravené (oprava: [koncovka id, null = smazat | změny]) ---------- */
const PL=(st,c,h,p,o)=>Object.assign({k:'plot',st,c,h,p},o),ob0=O.objekty;let N=0;
O.objekty=()=>{const A=ob0();if(GFX.editor)return A;let i=0;for(const[st,c,h,p,o]of vse('ploty'))if(p.every(q=>uvnitr(q[0],q[1])))A.push(PL(st,c,h,p.map(q=>at(q[0],q[1])),{id:'okoli_foto_p'+i++,...o}));
  for(const[x,z,rot,c]of vse('auta'))if(uvnitr(x,z)){const p=at(x,z);A.push({k:'auto',id:'okoli_foto_a'+i++,x:p[0],z:p[1],rot,c})}return A};
O.ploty=L=>{const F=vse('oprava');const Z=vse('smaz');if(GFX.editor)return L;const out=[];for(const o of L){if(/foto_/.test(o.id)&&Z.some(k=>o.id.endsWith(k)))continue;let z=null,hit=false;if((o.k==='plot'||o.k==='branka')&&/kat_/.test(o.id))for(const[k,q]of F)if(o.id===k||o.id.endsWith('_'+k)){hit=true;z=q}if(!hit)out.push(o);else if(z)out.push({...o,...z,p:z.p?z.p.map(q=>at(q[0],q[1])):o.p})}return out};
/* vzhled domů: [id, {změněné hodnoty}]; pozdější úprava v editoru má přednost */
const DT=1798372000000;O.domy=U=>{if(GFX.editor||(U.t||0)>=DT)return;for(const[id,q]of vse('domy'))U.b[id]=Object.assign({},U.b[id],q)};
const vo0=O.volno;O.volno=(x,z,h,i)=>{if(vo0(x,z,h,i))return true;const o=of();if(!o)return false;for(const[a,b,r]of vse('bezStromu'))if(Math.hypot(x-o[0]-a,z-o[1]-b)<r)return true;return false};

/* ---------- vykreslení po čtvercích 60 m, daleko se skryje ---------- */
const KOL=[],SK=[];let bun=null;
const G0=(x,z)=>{const k=Math.floor(x/60)+','+Math.floor(z/60);let c=bun.get(k);if(!c)bun.set(k,c={v:GB(),h:GB(),l:GFX.Zel(),x:(Math.floor(x/60)+.5)*60,z:(Math.floor(z/60)+.5)*60});return c};
/* místní soustava v bodě: B(druh, vpravo, nahoru, vpřed, šířka, výška, délka, barva, ry, rx, rz) */
const mist=(x,z,rot)=>{const p=at(x,z),c=G0(p[0],p[1]),r=(rot||0)*PI/180,C=Math.cos(r),S=Math.sin(r),y0=gy(p[0],p[1]),f=(Q,ter)=>(t,X,Y,Z,sx,sy,sz,cl,ry,rx,rz)=>{const wx=p[0]+X*C+Z*S,wz=p[1]-X*S+Z*C;gbPrim(Q,t,wx,(ter?gy(wx,wz):y0)+Y,wz,sx,sy,sz,r+(ry||0),rx||0,cl instanceof THREE.Color?cl:col(cl),rz||0)};return{B:f(c.v),T:f(c.v,true),H:f(c.h),p,r}};
const rnd=(x,z)=>GFX.rng(Math.round(Math.abs(x*131+z*977))+3),SNI=0xeef3f8;
/* zeleň z listů (zelen.js): L = společný sběrač pro čtverec */
const zl=(x,z)=>{const p=at(x,z);return{L:G0(p[0],p[1]).l,p,y:gy(p[0],p[1])-.04,q:Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1}};
const ZE=[0x4f7a35,0x446b2e,0x5a8840],TU=[0x3d5f2f,0x34522a,0x466b36],ZIT=[0xb39a35,0xa5902f,0xc2aa45];
const R1={
 k:(x,z,s,c)=>{const m=zl(x,z);GFX.ker(m.L,m.p[0],m.y,m.p[1],1.3*s,m.q,c||ZE,1.15*s);if(s>.95)KOL.push([m.p,.42*s])},          /* listnatý keř */
 j:(x,z,s,c)=>{const m=zl(x,z);GFX.ker(m.L,m.p[0],m.y,m.p[1],1.35*s,m.q,c||TU,1.2*s);if(s>.95)KOL.push([m.p,.45*s])},          /* stálezelený keř, kulatá túje */
 s:(x,z,h,c)=>{const m=zl(x,z);GFX.sloup(m.L,m.p[0],m.y,m.p[1],h,v=>.5*(h/4.5)*Math.min(1,.55+v*2)*(1-v*v*.8),c||TU,m.q);KOL.push([m.p,.4])},      /* sloupcová túje */
 y:(x,z,h,c)=>{const m=zl(x,z);GFX.sloup(m.L,m.p[0],m.y,m.p[1],h,v=>h*.27*Math.min(1,.7+v*2)*(1-v*.92),c||ZIT,m.q);KOL.push([m.p,h*.22])},  /* žlutá kuželová túje, cypřišek */
 t:(x,z,h,c)=>{const m=zl(x,z);GFX.sloup(m.L,m.p[0],m.y,m.p[1],h,v=>h*.24*(.75+v*.5)*(1-Math.pow(v,5)*.6),c||[0x2f4a27,0x273f22,0x38552d],m.q);KOL.push([m.p,h*.3])}, /* vzpřímený tis */
 b:(x,z,h,c,od,w)=>{const m=zl(x,z),a=col(c||0x7f9a9c);GFX.drevo(m.L,[m.p[0],m.y-.2,m.p[1]],[m.p[0],m.y+h*.8,m.p[1]],.05+h*.012,.03,6,0x5a4838);GFX.jehlican(m.L,rnd(x,z),m.p[0],m.y,m.p[1],h,h*(w||.27),0,[a.clone().multiplyScalar(.6),a.clone().multiplyScalar(1.12)],.7,od||.06);KOL.push([m.p,.35])},   /* stříbrný smrk */
 bo:(x,z,s)=>{const m=zl(x,z),R=rnd(x,z);for(const[a,b]of[[-.3,.25],[.3,-.2],[.05,.05]])GFX.drevo(m.L,[m.p[0],m.y,m.p[1]],[m.p[0]+a*1.6*s,m.y+1.2*s,m.p[1]+b*1.6*s],.07*s,.04*s,5,0x6a4a38);for(const[a,y,b,w]of[[-.65,1.05,.1,.75],[.6,1.15,-.1,.8],[0,1.75,.05,.85],[-.45,1.6,-.4,.6],[.5,1.75,.35,.62],[-.7,.65,-.3,.5],[.75,.7,.3,.5]])GFX.koruna(m.L,R,m.p[0]+a*s,m.y+y*s,m.p[1]+b*s,w*.5*s,w*.36*s,w*.5*s,26,.3*s,TU);KOL.push([m.p,.6*s])}, /* tvarovaná túje */
 z:(x,z,r,c)=>{const m=mist(x,z),R=rnd(x,z),n=Math.round(30*r*r)+10;if(!LETO){m.T('sph',0,.02,0,r*2,.24,r*2,SNI);return}const L=zl(x,z).L,F=c||[0xc83a48,0xe8a33a,0xd9d6cc,0xb04a8a];for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n)*r,X=m.p[0]+Math.cos(a)*q,Z=m.p[1]+Math.sin(a)*q,y=gy(X,Z),s=.3+R()*.2;for(let k=0;k<2;k++)GFX.listek(L,R,X+(R()-.5)*.15,y+.08+R()*.14,Z+(R()-.5)*.15,(R()-.5),1,(R()-.5),s*1.3,ZE,0);if(i%5>1)for(let k=0;k<2;k++)GFX.listek(L,R,X+(R()-.5)*.3,y+.24+R()*.16,Z+(R()-.5)*.3,(R()-.5)*.5,1,(R()-.5)*.5,.2,[F[i%F.length]],0)}}  /* záhon */
};
const V1={
 /* skalka z kamenů podél čáry */kam:(p,h,c)=>{const cs=c||[0x8d8378,0x766d63,0xa0968a,0x6b6259];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.42);for(let j=0;j<n;j++){const x=a[0]+(b[0]-a[0])*(j+.5)/n,z=a[1]+(b[1]-a[1])*(j+.5)/n,m=mist(x,z),R=rnd(x,z);for(let k=0;k<Math.ceil(h/.35);k++){const s=.26+R()*.24;m.B(k%2?'box':'sph',(R()-.5)*.3,.08+k*.24,(R()-.5)*.35-k*.05,s*1.25,s*.85,s,cs[Math.floor(R()*4)],R()*3,(R()-.5)*.6,(R()-.5)*.5)}if(!LETO)m.B('box',0,h+.05,0,.5,.08,.5,SNI,R());if(j%2)KOL.push([m.p,.3])}}},
 /* kamenný sloupek s lampou */slo:(x,z,h,c,rot)=>{const m=mist(x,z,rot),R=rnd(x,z);m.H('box',0,h/2-.2,0,.42,h+.4,.42,c);for(let i=0;i<h/.17;i++)for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]])m.B('box',a*.215+(b?(R()-.5)*.12:0),.08+i*.17,b*.215+(a?(R()-.5)*.12:0),a?.02:.2+R()*.16,.13,a?.2+R()*.16:.02,col(c).multiplyScalar(.75+R()*.4));m.B('box',0,h+.04,0,.52,.08,.52,LETO?0xb8ae9c:SNI);m.B('cyl',0,h+.13,0,.14,.1,.14,0x26282b);m.B('sph',0,h+.3,0,.3,.3,.3,0xd9d6cc);KOL.push([m.p,.3])},
 /* poštovní schránka na sloupku */sch:(x,z,rot,c,st)=>{const m=mist(x,z,rot);m.B('cyl',0,.5,0,.07,1.1,.07,0x5a4030);m.B('box',0,1.18,0,.38,.3,.24,c);if(st){m.B('box',-.1,1.4,0,.3,.03,.32,c,0,0,.6);m.B('box',.1,1.4,0,.3,.03,.32,c,0,0,-.6)}m.B('box',0,1.22,.125,.24,.03,.01,0x1f2022);KOL.push([m.p,.12])},
 /* plechové popelnice */pop:(x,z,c)=>{const m=mist(x,z);m.B('cyl',0,.45,0,.5,.9,.5,c||0x9a9fa3);for(const y of[.25,.5,.75])m.B('cyl',0,y,0,.53,.04,.53,0x7f8488);m.B('cyl',0,.94,0,.55,.1,.55,LETO?0x8a9094:SNI);KOL.push([m.p,.27])},
 /* karavan, vpřed = oj */kar:(x,z,rot)=>{const m=mist(x,z,rot),B=m.B,W=0xf0f0ec,T=0x3a444c,G=0x9fa5a8;B('box',0,1.55,0,2.25,1.75,5.6,W);B('box',0,1.45,2.95,2.2,1.4,.35,W,0,-.18);B('box',0,1.6,-2.86,2.2,1.5,.16,W);B('box',0,2.48,0,2.1,.14,5.4,W);B('box',0,.72,0,2.2,.2,5.7,G);for(const s of[-1,1]){B('box',s*1.13,1.12,0,.02,.12,5.5,0x5f7f9a);for(const[z0,w]of[[1.7,1.1],[-.1,.9],[-1.8,.9]])B('box',s*1.135,1.75,z0,.02,.55,w,T);B('cyl',s*1.0,.33,-.35,.64,.18,.64,0x1f2124,0,0,PI/2);B('cyl',s*1.03,.33,-.35,.34,.2,.34,0xc9cccd,0,0,PI/2);B('box',s*.85,.95,-2.96,.3,.34,.04,0xb52a22);B('box',s*.85,.7,-2.96,.22,.12,.04,0xe8932a)}B('box',0,1.75,-2.95,1.4,.5,.04,T);B('box',0,1.65,3.1,1.5,.5,.04,T,0,-.18);B('box',0,.5,3.6,.1,.1,1.2,G);B('cyl',0,.3,3.9,.1,.6,.1,G);if(!LETO)B('box',0,2.6,0,2.15,.12,5.5,SNI);KOL.push([m.p,1.1]);for(const s of[-1.8,1.8])KOL.push([[m.p[0]+Math.sin(m.r)*s,m.p[1]+Math.cos(m.r)*s],1.1])},
 /* dřevo pod modrou plachtou */pla:(x,z,rot,l,c)=>{const m=mist(x,z,rot),B=m.B;for(let i=0;i<Math.round(l/.24);i++)for(let j=0;j<4;j++)B('cyl',-.42,.14+j*.24,-l/2+.12+i*.24,.22,.9,.22,[0xc09a68,0xa9845a,0xb58f62][(i+j)%3],0,0,PI/2);B('box',.02,1.12,0,1.15,.06,l*1.02,c,0,0,.05);B('box',.5,.72,.1,.05,.85,l*.95,c,0,0,.1);B('box',-.5,.85,.2,.05,.55,l*.6,c,0,0,-.12);for(const s of[-1,1])B('box',0,.72,s*l*.5,1.05,.85,.05,c,0,s*.08);KOL.push([m.p,.8])},
 /* stříška nad vchodem na sloupcích, vpřed = od domu */stri:(x,z,rot,w,d,h,c,cd)=>{const m=mist(x,z,rot),B=m.B,H=m.H,k=d/.9;for(const s of[-1,1])B('box',s*(w/2-.08),h/2,d-.12,.1,h,.1,cd);H('box',0,h+.24,d*.45,w+.35,.07,d*1.18,c,0,.42);for(const s of[-1,1])B('box',s*(w/2-.1),h+.06,d*.45,.09,.12,d,cd);for(let i=0;i<Math.round(d/.14);i++)B('box',w/2-.08,.55,.1+i*.14,.03,.8,.07,cd);B('box',w/2-.08,.98,d/2,.07,.06,d,cd)},
 /* truhlík s květinami */kvet:(x,z,rot,l)=>{const m=mist(x,z,rot);m.B('box',0,.2,0,.42,.4,l,0x5a4034);if(LETO){const L=zl(x,z).L,R=rnd(x,z),y=gy(m.p[0],m.p[1]);for(let i=0;i<Math.round(l*26);i++){const u=(R()-.5)*.36,w=(R()-.5)*l;GFX.listek(L,R,m.p[0]+u*Math.cos(m.r)+w*Math.sin(m.r),y+.42+R()*.2,m.p[1]-u*Math.sin(m.r)+w*Math.cos(m.r),0,1,0,.26,i%2?ZE:[[0xd84a5a,0xf0c0c8,0xe8a33a][i%3]],0)}}},
 /* vyrovnané tašky nebo cihly u zdi */tas:(x,z,rot,n,c)=>{const m=mist(x,z,rot);for(let i=0;i<n;i++)for(let j=0;j<7;j++)m.B('box',0,.06+j*.09,(i-(n-1)/2)*.52,.42+(j%2)*.03,.075,.46,col(c).multiplyScalar(.85+((i*3+j)%4)*.09))},
 /* plechy na zemi */ple:(x,z,rot,w,l)=>{const m=mist(x,z,rot);for(let i=0;i<4;i++)m.B('box',0,.25+(i%2)*.03,-l/2+(i+.5)*l/4,w,.04,l/4+.05,[0xb9bab8,0x9a5a48,0xc9cac8,0x8a8378][i],0,.03)},
 /* zahradní lampa, sloupek hromosvodu apod. */tyc:(x,z,h,d,c)=>{const m=mist(x,z);m.B('cyl',0,h/2,0,d,h,d,c);KOL.push([m.p,.12])},
 /* svislá prkna na stěně od a do b (stará stodola), n = ven */prk:(a,b,h,c,n)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(l/.19),r=Math.atan2(b[0]-a[0],b[1]-a[1])*180/PI,R=rnd(a[0],a[1]),lo=Math.min(gy(...at(...a)),gy(...at(...b)))-.3;for(let i=0;i<m;i++){const f=(i+.5)/m,x=a[0]+(b[0]-a[0])*f+n[0]*.05,z=a[1]+(b[1]-a[1])*f+n[1]*.05,q=mist(x,z,r),y=gy(...at(x,z)),t=lo+.3+h-y-R()*.12;q.B('box',0,t/2-.05,0,.05,t+.1,l/m-.025,col(c).multiplyScalar(.72+R()*.5))}},
 skr:(x,z,rot,w,h,d,c)=>{const m=mist(x,z,rot);m.H('box',0,h/2-.1,0,w,h+.2,d,c);m.B('box',0,h+.04,0,w+.08,.08,d+.08,LETO?0x6b655c:SNI);KOL.push([m.p,Math.max(w,d)/2])}
};
/* materiály vjezdů: dlažba v odstínu, beton, štěrk */
let BT=null;const beton=()=>{if(BT)return BT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=GFX.rng(9);x.fillStyle='#d6d4ce';x.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const k=150+R()*105|0;x.fillStyle=`rgba(${k},${k},${k-6},.22)`;const s=1+R()*3;x.fillRect(R()*256,R()*256,s,s)}for(let i=0;i<9;i++){x.fillStyle='rgba(90,86,78,.07)';x.beginPath();x.arc(R()*256,R()*256,12+R()*34,0,7);x.fill()}x.fillStyle='rgba(80,78,72,.55)';x.fillRect(0,0,256,2);BT=new THREE.CanvasTexture(c);BT.wrapS=BT.wrapT=THREE.RepeatWrapping;BT.anisotropy=8;return BT};
const MT={};const mat=(v,c)=>{const k=v+c;if(MT[k])return MT[k];const m=(v==='asf'?MAT.road:v==='sterk'?MAT.path:MAT.pave).clone();if(v==='beton'&&LETO){m.map=beton();m.color=col(c)}else m.color=col(c);m.polygonOffset=true;m.polygonOffsetFactor=-6;m.polygonOffsetUnits=-60;return MT[k]=m};
const ar0=O.areal;O.areal=()=>{MAT.pave.polygonOffsetFactor=-5;MAT.pave.polygonOffsetUnits=-40;const g=new THREE.Group(),a=ar0();if(a)g.add(a);if(GFX.editor||!of())return g.children.length?g:null;bun=new Map();KOL.length=0;SK.length=0;
  for(const[t,x,z,...r]of vse('rost'))if(uvnitr(x,z))R1[t](x,z,...r);
  for(const[t,...r]of vse('veci')){const q=Array.isArray(r[0])?r[0][0]:r;if(uvnitr(q[0],q[1]))V1[t](...r)}
  const by=new Map();for(const[v,c,w,p]of vse('cesty'))if(p.every(q=>uvnitr(q[0],q[1]))){const k=v+'|'+c;if(!by.has(k))by.set(k,[]);by.get(k).push({p:p.map(q=>at(q[0],q[1])),w})}
  for(const v of vjezdyAuto()){const k=v.t[0]+'|'+v.t[1];if(!by.has(k))by.set(k,[]);by.get(k).push({p:v.p,w:v.w})}
  for(const[k,l]of by){const[v,c]=k.split('|');g.add(roadMesh(l,s=>s.w,v==='asf'?10:v==='beton'?2.5:2,mat(v,+c),2,.07))}
  for(const c of bun.values())for(const[q,m]of[[c.v,MAT.vc],[c.h,MAT.house]])if(q.p.length){const e=gbMesh(q,m);e.castShadow=e.receiveShadow=true;g.add(e);SK.push([c.x,c.z,e])}
  for(const c of bun.values())if(c.l.p.length){const e=GFX.zelMesh(c.l);g.add(e);SK.push([c.x,c.z,e])}
  if(!O._.skryv)O._.skryv=setInterval(()=>{if(typeof camera==='undefined')return;const R=GFX.q===2?260:GFX.q===1?150:90;for(const[x,z,e]of SK)e.visible=Math.hypot(camera.position.x-x,camera.position.z-z)<R+45},350);
  return g.children.length?g:null};
const ko0=O.kolize;O.kolize=()=>{ko0();for(const[p,r]of KOL)addCirc(p[0],p[1],r)};

/* ===================== DATA PO ULICÍCH ===================== */
/* ulice od č. p. 473 dolů k 335 (cesta 116523734) */
O.okoli({
 cesty:[['dlazba',0xe0b9a4,3.3,[[-29.4,1487.4],[-31.6,1488.9],[-33.9,1490.1]]],['sterk',0xd9c4a0,1.3,[[-30.6,1485.2],[-31.7,1486.3]]],
  ['dlazba',0xdcb894,3.5,[[-16.8,1511.4],[-20,1512.4],[-23.8,1513.6],[-33.2,1517.8]]],['dlazba',0xc9c2b8,3.3,[[1.1,1532.1],[4.1,1538.6],[7,1545]]],
  ['dlazba',0xc4c4c4,4,[[-5.7,1535.3],[-8.6,1536.9],[-11.3,1538.3]]],['beton',0xd5d2ca,1.2,[[-8.3,1530.9],[-11,1531.9],[-13.7,1533]]],
  ['dlazba',0xeab790,5.2,[[25,1568.3],[29,1565.6],[33.6,1562.7]]],['dlazba',0xe2d6c4,3.4,[[8.8,1563.7],[6,1565.6],[3.3,1567.5]]]],
 rost:[ /* 473 */['s',-31.9,1494.3,5.2],['s',-32.9,1494.9,4.8],['j',-34.3,1485.1,1.55],['j',-33.2,1483.8,1.35],['j',-32,1484.5,.75],['y',-35.8,1482,2.9],['j',-35.4,1484,1],['k',-31.9,1490.9,.9],['z',-31.3,1485.3,.45],
  /* 471 */['bo',-17.1,1519.7,1.05],['b',-18.7,1518.5,1.1,0x9ab4bd],['z',-18,1516.6,.8,[0xe0c23a,0xd9b52a]],['k',-17.2,1515.8,.5,[0x4d7a4a,0x5b8a55]],['j',-20.4,1515.1,.75],['j',-18.9,1521.9,.8],['z',-15.9,1518.6,.7,[0xe8e2d4,0xcfc8b8]],
  /* 477 */['s',-8.7,1506.4,4.6],['s',-8.1,1507.4,4.4],['j',-3.9,1509.4,.9],
  /* 476 */['y',5.7,1525.9,2.1],['j',7.1,1525.1,1],['k',3.7,1527.4,.95,[0xa09a3a,0x8a8a35,0xb0a545]],['j',4.9,1527.5,.8],['z',2.9,1528,.75],['z',3.7,1529.2,.7],['k',5.4,1533.6,.5,[0x7a8f62,0x6b8055]],['k',5.9,1534.7,.5,[0x7a8f62,0x8a78a8]],['k',6.4,1535.8,.5,[0x7a8f62,0x6b8055]],['j',8.1,1540.6,1.2],['k',7.2,1538.6,.6,[0x8a8a35,0x7a8035]],['k',9.2,1546.8,1.7],
  /* 470 */['j',-14.5,1529.3,.95],['k',-15.6,1530.1,.7],['s',-31.5,1537.5,3.4],['j',-8.2,1541.6,1],['j',-9.4,1542.6,.8],
  /* 469 */['y',-4.4,1545.6,2.5,[0x4a6b30,0x3f5f2b,0x567a38]],['j',-3.1,1547.3,.9,[0x6a7a55,0x5c6d4a]],['j',-3.9,1548.5,.8,[0x6a7a55,0x5c6d4a]],['j',-5.3,1547.2,.85,[0x6a7a55,0x5c6d4a]],['k',-10.4,1545.6,1.25],['k',-12.1,1546.3,1],['k',-5.1,1553.2,.8],
  /* 475 */['k',24.1,1563.2,.8],['z',27.4,1558.4,1.1,[0xc22a22,0xd9d6cc,0x9fb04a]],['j',27.9,1557.4,.6],['j',34.9,1568.5,1.1],
  /* 474 */['t',8,1569.4,2.7],['t',9,1570.7,2.5],['t',10.1,1571.9,2.4],['b',3.1,1562.6,4.6],['k',5.4,1568.4,.8],['z',10.6,1569.2,.7,[0x8a2f3a,0xe0c23a,0x9a3a48]],['k',7.2,1567.6,.55,[0xb0a545,0xa09a3a]],
  /* 391 */['k',71.2,1591.2,.6,[0x4f7a35,0xc8303a,0x5a8840]],
  /* 335 */['b',75.2,1637.3,3.3,0x4f7348],['b',76,1640.8,4.3,0x4f7348],['b',76.6,1644.4,3.2,0x557a4c],['b',74.9,1633.9,2.7,0x4f7348]],
 veci:[['kvet',-31.7,1483.2,25,1.1],['kam',[[-19.2,1515.4],[-17.3,1514.9],[-15.7,1516]],.3,[0xa08468,0x8d7258,0xb59a7c,0x7d6650]],['slo',-19.6,1514.7,1.05,0xa88a6d,20],['slo',-19.9,1510,1.05,0xa88a6d,20],
  ['pop',1.9,1528.4],['pop',2.2,1529.2],['sch',3.3,1532.6,-65,0x5a3a2c,1],['stri',9.1,1528.7,-156,1.9,1.6,2.6,0xb0573a,0x3a2a22],['sch',-8.4,1529.8,115,0x8a8f8c],['pla',-1.2,1549.4,25,3.2,0x2a4fa8],
  ['sch',22.6,1563.6,150,0x3f2620,1],['kar',31.8,1567.5,-59],['kam',[[7.6,1566.8],[9.3,1567.6],[11,1569.3],[12.4,1571]],.6],['sch',9.3,1565.6,120,0x6a7075],['ple',35.4,1585.2,110,1.6,3.4],
  ['tas',70.2,1589.9,-10,4,0x9a8a76],['skr',70.9,1620,0,.5,1.35,1.1,0x7a6a5e]],
 auta:[[4.5,1539.2,25,'#b8261c'],[-9.4,1537.3,-60,'#c8321f'],[29.4,1562.6,-58,'#eceef0'],[5.7,1565.7,125,'#f0f1f2']],
 ploty:[['zivy','#4c7033',.75,[[-32.6,1483],[-34.5,1479.9]],{w:.9}],['zed','#b59a7c',.6,[[-31,1492.3],[-33.4,1492.9]]],['zivy','#3f6331',4.3,[[-14.9,1494.6],[-10.6,1503.8]],{w:1.7}],['zivy','#4f7a38',1.05,[[-10.2,1505.9],[-2.3,1522.8]],{w:.95}],
  ['zivy','#3f6331',2.2,[[-21.1,1510.2],[-24.7,1511.5],[-33.8,1515.6]],{w:.9}],['zivy','#3f6331',1.8,[[22.2,1553.4],[29.6,1550]],{w:.9}],['prkna','#7a2f22',1.6,[[35.8,1570.4],[41.4,1567.6]]],
  ['latky','#4f4238',1.35,[[70.7,1591.7],[69.7,1594.5]]],['kov','#3f62b0',1.25,[[69.7,1594.5],[70.2,1598.7]],{pil:'#a5352c',roz:9}],['prkna','#4f4238',1.6,[[70.1,1616.2],[70.5,1619.3]]],['prkna','#1f4a3c',1.5,[[70.6,1620.9],[71.1,1625.4],[72.3,1632.6]]],['pletivo','#7d8488',1.6,[[73.6,1633.2],[75.2,1640.2],[76.9,1647.6]]]],
 oprava:[['kat_391_393',null],['kat_391_394',null],['kat_391_392',{p:[[116.99,1559.48],[116.86,1558.83],[80.34,1575.97]],c:'#5d6961'}],['kat_391_395',{c:'#5d6961'}],['kat_374_402',{c:'#5d6961'}],['kat_375_241',{c:'#5d6961'}]],
 bezStromu:[[-12.8,1501.3,1.5],[67.6,1589.4,1.5],[-26.3,1514.2,1.5]]});
/* ulice od č. p. 321 přes 265, 372, 464, 111, 360 k 426 (cesta 116523634) */
O.okoli({
 domy:[[116523117,{h:3.7,r:3.9,st:'v',cs:'#aaa59b',cr:'#5f4039',cp:'#4a302b',rm:'#6a4a34',os:.5,oo:.5,ov:1}],[116523665,{h:2.35,r:1.5,cs:'#9f978b',cr:'#8d5f4e',cp:'#5a4034',ov:1}],[116523149,{cs:'#9c8c82',rm:'#eceae6'}],[116523176,{cs:'#5f5a54',cr:'#8d8985',cp:'#5a5650',ov:1}],[116523852,{cs:'#e9e7e2'}]],
 cesty:[['asf',0xb5b5b5,5,[[136.4,1532.6],[128,1531.9],[120,1533.4],[112,1536],[103,1539.4]]],['sterk',0xc9c6c0,8.5,[[124.5,1539],[118,1541.8],[111.5,1544.6]]],['beton',0x9c9a96,3.2,[[119,1511.3],[114.6,1512.3]]],['beton',0xa5a39f,3,[[142.6,1551.4],[147.6,1549.9],[152.4,1549]]],
  ['beton',0xcfccc4,1,[[126.4,1697.2],[119,1697],[104,1696.1]]],['beton',0xcfccc4,1,[[126.1,1699],[119,1698.8],[104,1698]]],['beton',0xc4c1b9,.9,[[74.1,1336.2],[78,1346.2]]]],
 rost:[['k',92.9,1393.2,.6],['k',94.6,1397.6,.65],['k',95.9,1401,.6],['k',104.9,1427.2,.5,[0x5a7a35,0xb0a53a,0x6b8a40]],
  ['j',119,1480.7,.7,[0x5a8060,0x4d7354]],['k',124.6,1492.6,.8],['z',123.9,1494.6,.8],['z',125.4,1493.4,.6,[0xe07a92,0xf0ece4]],
  ['k',115.1,1508,.55,[0x7d9a72,0x6b8a62]],['j',141,1546.8,.75],['z',139.9,1546,.35,[0xb8431f,0xc85a2a]],['y',116.8,1527.4,6,[0x3f5f33,0x35522b,0x4a6d3b]],['k',136.6,1567.6,.8]],
 veci:[['kam',[[119.4,1483.2],[120,1485.4]],.22],['kvet',120.75,1484.4,16,2],['kvet',121.5,1487.4,16,1.8],['pop',113.1,1459.4,0xb5281f],['skr',116.4,1509.4,-18,.42,1.15,.9,0xc9c5bb],['skr',140.7,1543.3,22,.4,1.25,1,0x7a5a48],['pop',142.2,1548.4],
  ['kvet',136.5,1565,-14,1.5],['kvet',135.4,1560.3,-14,1.5],['skr',136.7,1562.7,-14,.4,.42,2.3,0xa8452c],['prk',[148.8,1569.2],[150.9,1577.1],3.9,0x67625a,[-.966,.257]],['prk',[148.8,1569.2],[160.7,1566.1],3.9,0x67625a,[-.25,-.968]],
  ['kar',114.4,1548.4,-72],['tyc',74.4,1342.6,.35,1.7,0xb5ab9c]],
 auta:[[122.4,1688.6,96,'#2f3a55']],
 ploty:[['prkna','#8f4a2c',1.35,[[117.6,1545.2],[104.8,1550]]],['zed','#a5573c',1.3,[[103.2,1543.6],[101.4,1539.8]]]],
 oprava:[['kat_373_89',{st:'pletivo',c:'#2f5a4a',h:1.4}],['kat_373_90',{st:'pletivo',c:'#2f5a4a',h:1.4}],['kat_134_57',{pod:.5,pc:'#8a7f76'}],['kat_134_56',{pod:.5,pc:'#8a7f76'}]],
 smaz:['foto_strom_618_-1228','foto_strom_628_-1208','foto_strom_660_-1485']});
/* 200, 435, 125, 121, 202, 351, 448 a dvojdomky 225–444 (cesta 116523750) */
O.okoli({
 cesty:[['dlazba',0xcac8c4,3.1,[[203.9,1793.6],[204.9,1806.4]]],['beton',0xb5b1a8,3.4,[[215,1848.4],[221.6,1850.2]]],['beton',0xb0aca3,5,[[216.6,1870],[223.2,1869.6]]],['beton',0xb0aca3,3.4,[[217.2,1876.6],[229,1877]]],
  ['beton',0xb0aca3,4.2,[[212.2,1873.8],[208.6,1874.2]]],['beton',0xb0aca3,4,[[213.8,1893.4],[210.4,1893.8]]],['dlazba',0xc9b5aa,1.1,[[218.7,1883.5],[225.8,1883.9]]],['dlazba',0xc9b5aa,1.1,[[218.9,1886],[225.8,1886.4]]],['dlazba',0xc4b8a8,3,[[221.6,1914.8],[228.2,1915.4]]],
  ['dlazba',0xddb5a0,3.2,[[135.2,1687.6],[139.6,1689.6],[143.2,1690.2]]],['beton',0xb0aca3,2.6,[[118.4,1722.4],[112.5,1720.4]]]],
 rost:[['b',141.6,1684.3,17,0x5c8349,.2,.17],['j',207.8,1851.5,1.15],['j',207.6,1849.3,1.1],['z',208.4,1860.7,.6,[0xe8a23a,0xe0b84a]],['b',218.7,1857.4,6.2],['k',218.8,1853.2,1.1,[0x6a3a40,0x7a4448,0x5a3036]],['j',219.6,1855.1,.9],
  ['j',218.3,1863.8,1.5],['j',219.5,1866,1.4],['k',222.2,1873.3,1,[0x4f7a35,0xd9cfd4,0x5a8840]],['k',211.2,1881.2,.9],['k',211.5,1882.9,.8],['k',221.4,1889,1.15,[0x6a2f35,0x7a3a40,0x5a2830]],['j',224.3,1897.5,.9],['k',222.6,1906.3,1.05],['z',223.6,1903.6,.7,[0xe8a23a,0xe8c25a]],
  ['k',217.2,1819.3,1.9,[0xd6c8b6,0xc7b8a2,0x9ca686]],['y',194,1762.4,2.2,[0x4a6d3b,0x3f5f33,0x567a45]],['z',187.4,1739.3,2.5,[0x4f7a35]],['z',192,1739.6,2.4,[0x5a8840]]],
 veci:[['slo',205.3,1793.1,1.05,0xc9a878,0],['slo',206.2,1807.6,1.05,0xc9a878,0],['skr',229,1885.4,0,6,2.5,3.9,0xdcd9d2],['skr',225.95,1885.4,0,.1,2.1,3.3,0x2c2624],['skr',222.7,1909.8,8,.4,1.1,.8,0xb9bcbc],
  ['pop',157.6,1631.7,0xa5402c],['pop',158.4,1632.4,0x9a3c2a],['skr',156.9,1628.6,14,1.5,1.7,1.9,0x8a5a44],['kam',[[160,1634.8],[163.2,1636.8]],.5,[0x9a8f80,0x857a6c,0xb0a594,0x6f665a]]],
 auta:[[220.4,1876.4,92,'#23262b']],
 ploty:[['zivy','#8f8f45',.85,[[206.3,1808.4],[206.8,1812.4]],{w:.8}],['zivy','#8f8f45',.85,[[204.7,1788.6],[205.1,1792.4]],{w:.8}],['zivy','#3f6331',2.6,[[197,1791.3],[203.6,1790.6]],{w:1}],
  ['latky','#9a7448',1.05,[[215.8,1851.2],[216.7,1860.8],[222,1861.2]],{pod:.25,pc:'#8a8f94'}],['latky','#3a2a26',1.1,[[210.7,1896.9],[213.7,1896.7],[214.7,1907.5]],{pod:.2,pc:'#8f8a80'}],['latky','#2f2826',1.15,[[219.3,1887.8],[220.6,1901.4]],{pod:.35,pc:'#8a857c'}],['latky','#4a332c',1.1,[[220.7,1902.8],[221.5,1911.6]],{pod:.35,pc:'#8a857c'}],
  ['zivy','#46682f',1.5,[[214.7,1822.4],[215,1826.4]],{w:.8}],['zivy','#46682f',1.5,[[215.2,1829.6],[215.4,1831]],{w:.8}],['kov','#3a5f9a',1.35,[[124.7,1705.4],[123.7,1708.1]]],['pletivo','#8a9098',1.35,[[123.7,1708.1],[114.6,1732.9]]]],
 smaz:['foto_strom_1674_2574','foto_strom_1648_2310','foto_strom_666_870'],bezStromu:[[141.6,1684.3,1.5]]});
/* 451, 459, 436, 28, 562 (cesta 1151954742), 234, 438, 460, 29 (531315491), 2, 450, 449, 356 */
O.okoli({
 cesty:[['dlazba',0xcdb8a8,3.2,[[62.6,1951.4],[60.6,1946.6],[58.6,1943.6]]],['dlazba',0xc99a88,2.2,[[50.6,1947.7],[58.6,1943.7]]],['dlazba',0xb98472,3.2,[[73.2,1949.6],[82.8,1947.2]]],['sterk',0xc2bcb2,4.6,[[45.8,1961.8],[48,1967.6],[50.4,1974]]],
  ['beton',0xb9b5ac,2.7,[[73.6,1853],[71,1850.3],[68.4,1848.4]]]],
 rost:[['y',46.1,1949.4,3.1,[0x3f6131,0x365528,0x4a6d3b]],['y',43.2,1950,2.6],['k',51.4,1950.4,.9,[0x4f7a35,0x8a7ab0,0x5a8840]],['z',57.2,1948.3,.5,[0xc83a58,0xd9d6cc]],
  ['k',29.8,1960.3,1.4],['k',33.4,1955.6,1.2,[0x7a2f38,0x8a3a42,0x5a2430]],['z',32.4,1959.9,1,[0xb04a8a,0xd9d6cc,0x5a8840]],['j',86.6,1945.9,1.7],['z',55.6,1962.9,1.2],['z',57.6,1961.6,.9,[0xe8a33a,0xb04a8a,0xd9d6cc]],
  ['k',6.6,1974.5,.85],['k',3.4,1976.1,.8],['k',.4,1977.6,.85],['k',-2.4,1979.2,.8],
  ['y',63.9,1855,3.2,[0x6f7a3a,0x5a6a34,0x7f8440]],['j',66.4,1854.6,1.3,[0xa39a3e,0x8f8a38,0xb3a648]],['k',68.2,1852.9,1,[0x5a7a48,0x4a6a3c,0x6a8a50]],['y',71.6,1846.8,2.3,[0x3a5a34,0x32502c,0x44663c]],['y',73.3,1846.9,2.1,[0x3a5a34,0x32502c,0x44663c]],
  ['j',46.4,1872.4,1.5,[0x5f7a66,0x54705c,0x6b8672]],['z',50.4,1885.5,.7,[0xc83a58,0xd8506a]],['z',41.6,1890.3,.5,[0xc83a48]],['s',36.5,1897.9,1.5],['s',37.1,1898.8,1.5],['s',37.7,1899.7,1.5],['s',38.3,1900.6,1.5],
  ['b',151.4,1849.9,8.5,0x4a6148],['y',155.4,1858,3,[0x3f6131,0x365528,0x4a6d3b]],['k',42.7,1820.2,1.2,[0xe0d8b0,0x5a8840,0x4f7a35]],['k',40.6,1822.6,1.1,[0x5a8840,0xe0d8b0,0x446b2e]]],
 veci:[['kam',[[41.6,1952.2],[48.4,1950.9]],.35],['skr',25.2,1965.3,-26,.5,1.35,.5,0xc3ae86],['skr',27.2,1964.3,-26,.5,1.25,.5,0xc3ae86],['skr',28.8,1963.5,-26,.5,1.35,.5,0xc3ae86],['tyc',53.4,1962.7,1,.2,0x2a2c2e],
  ['kam',[[66.2,1856.2],[69,1853.6]],.35],['skr',142.8,1811.4,0,1.3,1.1,.9,0x5a6870],['skr',157.6,1783.4,35,4.4,2.1,3.2,0x43372e]],
 auta:[[80.4,1947.8,104,'#1f2330'],[50.1,1973,19,'#23418f'],[-10.2,1977.4,62,'#2a2f55']],
 ploty:[['latky','#7d3a34',1.15,[[39.6,1958.3],[60.2,1948.4]],{pod:.25,pc:'#9a958a'}],['latky','#7d3a34',1,[[64.2,1949],[62,1942.6],[66.3,1938.5]]],
  ['prkna','#4a2f28',1.5,[[17.2,1968.9],[25,1965.2]]],['latky','#4a3028',1.1,[[25.5,1965],[28.8,1963.4],[38.2,1958.9]],{pod:.35,pc:'#b3a684'}],
  ['latky','#7a4a3a',1.05,[[76.1,1951.4],[75.2,1951.8],[76.4,1957.2]],{pod:.25,pc:'#8a857c'}],['zivy','#4a6a34',2.1,[[71.4,1962],[73,1968],[75.4,1978]],{w:1}],
  ['latky','#4a342a',.95,[[53.2,1960.6],[60.4,1957.1]],{pod:.35,pc:'#8a857c'}],['pletivo','#2f4a3a',1.5,[[10,1974],[0,1979.3],[-9.5,1985.4]],{pod:.25,pc:'#9a958a'}],
  ['latky','#6a6048',1.05,[[53.2,1880.5],[43.5,1888],[38.6,1891.6],[36,1893.4]],{pod:.45,pc:'#b3a68e',pil:'#b8ad98',roz:3.6}],
  ['latky','#4a3f35',1.1,[[143.4,1845.6],[146,1849.3],[152.9,1857.8],[157.6,1863.2]],{pod:.4,pc:'#b3a68e',pil:'#c0b090',roz:4}]],
 oprava:[['kat_436_22~u4',null],['kat_234_98',{st:'zed',c:'#98928c',h:.95,p:[[61.7,1862.6],[69.7,1852.8]]}],['kat_234_98~1',null],['kat_234_98~b0',null],['kat_234_99',{st:'kov',c:'#e2e2de',h:1.15,p:[[73.4,1848.4],[76.6,1845.2]]}]],
 smaz:['foto_strom_-56_3202','foto_strom_-90_3186','foto_strom_219_3250','foto_strom_226_3280','foto_strom_-28_3354','foto_strom_184_2202','foto_strom_172_2216','foto_strom_160_2230','foto_strom_146_2248','foto_strom_205_2176','foto_strom_122_2272','foto_strom_-126_1912','foto_strom_-156_1965'],
 bezStromu:[[49.1,1969.1,1.2],[151.6,1855.2,1]]});
/* hlavní (140962165) od 313 po 332 */
O.okoli({
 cesty:[['asf',0xffffff,5.6,[[262.4,1566],[262.8,1594.8]]],['dlazba',0xc2bdb4,6,[[262.6,1597.4],[262.9,1615.6]]],['asf',0xffffff,6.4,[[255.6,1619.4],[270,1619.6],[281,1620.4]]],['asf',0xffffff,4.2,[[246.4,1654.1],[241.2,1654.2]]],['dlazba',0xb87a5a,.5,[[241.4,1653.4],[227,1653.9]]],['dlazba',0xb87a5a,.5,[[241.4,1654.7],[227,1655.3]]],
  ['asf',0xffffff,3.3,[[247.4,1698.9],[242.6,1699]]],['asf',0xffffff,3,[[247.6,1711.5],[244.4,1711.6]]],['asf',0xffffff,7.4,[[264.4,1727],[269.2,1763.4]]]],
 rost:[['k',239.4,1652.2,1.25],['k',237.7,1652.3,1.1],['j',244.5,1676,1.15],['j',244.6,1677.6,1.2],['j',244.6,1679.2,1.1],['j',244.7,1680.8,1.2],['j',244.8,1682.4,1.15],['j',244.8,1684,1.2],['j',244.9,1685.6,1.1],['z',244.3,1691,.9,[0x4f7a35,0x5a8840]],['z',244.5,1693.4,.9,[0x4f7a35,0xc83a58]],
  ['k',245.8,1722.4,1.7],['k',245.2,1719,1.7,[0xb03a40,0x4f7a35,0x446b2e,0x5a8840,0xa83a3a]],['k',245.4,1714.6,1.75],['s',255.2,1779.9,4.4],['k',255.5,1782,1.5,[0x4f7a35,0x446b2e,0x9a4a3a]],['k',256.2,1789.2,2.3,[0x7f9a4a,0x6d8a40,0x93ab5a]],['z',269.2,1816.6,.8,[0xe8c25a,0xd8506a,0xd9d6cc]],['k',265.2,1826.6,1.9],['k',267.4,1827.4,1.7]],
 veci:[['pop',240.4,1621.6],['tyc',243,1651,2.7,.62,0x7a6654],['pop',243.8,1651.5],['skr',257.9,1549.9,0,.9,1.05,.4,0xc9c8c2],['skr',246.4,1708.8,2,.5,1,.8,0xa8aaa8],['pop',270.6,1818]],
 auta:[[262.4,1568.4,97,'#d9dcdc'],[262.2,1573.2,94,'#dcdedd'],[262,1585.6,90,'#a9adb0'],[262.4,1592,84,'#2b56a8'],[263.6,1599.4,92,'#1c1e21'],[261,1612.4,30,'#8a8c88'],[268.8,1624.4,100,'#2c3444'],[269.4,1627.4,98,'#b5a98a'],[266.6,1740.4,173,'#1d1f22'],[267.6,1747.2,173,'#26305a']],
 ploty:[['zivy','#3c5230',1.5,[[247.9,1512.6],[249.4,1518.8]]],['zed','#b5b1a6',.9,[[257.8,1597.6],[258,1614]]],['latky','#5a3a30',1.35,[[242.2,1700.6],[242.1,1697.5]]],['prkna','#dcdad4',1.5,[[244.2,1712.8],[243.9,1710.2]]],['kov','#a83a44',1.35,[[272.9,1823.4],[271.4,1818.6]]]],
 oprava:[['kat_263_573',{p:[[242.2,1697.4],[246,1697.3],[245.7,1688]]}],['kat_213_476',null]],
 smaz:['foto_272_popel','foto_272_pahyl','foto_strom_1919_911','foto_strom_1924_959','foto_strom_1915_859','foto_strom_1925_969','foto_strom_2013_1492','foto_strom_2007_1471']});
/* hlavní od 570 po 232, 532 */
O.okoli({
 cesty:[['sterk',0xb0aeb0,3,[[281.4,1837.9],[271.6,1841]]]],
 rost:[['b',277.4,1851.2,5.6],['k',275.4,1852.7,1.6,[0x5a2a30,0x4a2228,0x6a343a]],['j',287.6,1821.6,.8],['j',291.4,1832.6,.8]],
 auta:[[260.4,1636.4,2,'#e2e2de']],
 ploty:[['kov','#2a3a9a',1.5,[[285,1818],[294.5,1843.3]],{pod:.45,pc:'#a09a90',pil:'#a39d92',roz:6}],['kov','#7d8288',1.35,[[311.9,1882],[321.9,1910]],{pod:.2,pc:'#8a857c'}],['zed','#a8a498',.9,[[257.2,1628],[257.5,1639]]]],
 oprava:[['kat_332_431~u2_20',{st:'pletivo',c:'#c9a878',h:1.1}],['kat_332_432',{st:'pletivo',c:'#c9a878',h:1.1}]],
 smaz:['foto_strom_2253_2222']});
/* hlavní od 187 po 376 */
O.okoli({
 rost:[['k',136.4,1308.8,3.2,[0x5a2230,0x6a2a38,0x4a1c28]],['k',129.6,1296.6,2.9,[0x6f8a44,0x5f7a3a,0x7f9a52]],['j',133,1302.8,1.3],['j',131.9,1300.9,1.4],['b',151.4,1292.8,3.4],
  ['s',153.2,1300.2,3.2],['s',153.8,1301.5,3.3],['s',154.4,1302.8,3.1],['s',155,1304.1,3.3],['s',155.6,1305.4,3.2],['s',156.2,1306.7,3.1],['s',156.8,1308,3.3],['s',157.4,1309.3,3.2],
  ['s',212,1424.6,6.6],['s',213.1,1426.6,6.2],['s',207.8,1415.6,6.4],['s',209,1417.8,6.8],['s',214.4,1429,4.6],['s',223.5,1443.3,8],['s',224.4,1444,7.6],['s',224.1,1445.1,7.8],['s',224.7,1449.6,7.4],['s',225.3,1450.6,7]],
 ploty:[['kov','#3a322e',1.25,[[204.8,1412.8],[217.2,1440.2]],{pod:.3,pc:'#8a857c'}]],
 smaz:['foto_strom_814_-3190','foto_strom_1744_-1845','foto_strom_1702_-1791']});
})();
