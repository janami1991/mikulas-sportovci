/* Hra Jízda – provoz: auta, autobusy a náklaďáky na silnicích, vlak, lidé, maminky s kočárkem, děti na koloběžce, cyklisté a psi. */
'use strict';
/* trasa vlaku: nejdelší souvislý řetěz kolejí po 2 m (stejné jako v doprava.js) */
function dpChain(segs){
  const S=segs.filter(p=>p&&p.length>1).map(p=>p.map(q=>[q[0],q[1]]));if(!S.length)return null;
  const ang=(ax,az,bx,bz)=>{const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;return Math.acos(clamp((ax*bx+az*bz)/la/lb,-1,1))};
  function grow(seed){const used=new Set([seed]);let ch=S[seed].slice();
    for(let side=0;side<2;side++){
      for(;;){const e=ch[ch.length-1],pe=ch[ch.length-2];let bi=-1,bs=1e9,br=false;
        S.forEach((s,i)=>{if(used.has(i))return;for(const r of[false,true]){const a=r?s[s.length-1]:s[0],b=r?s[s.length-2]:s[1];const d=Math.hypot(a[0]-e[0],a[1]-e[1]);if(d>3)continue;
          const t=ang(e[0]-pe[0],e[1]-pe[1],b[0]-a[0],b[1]-a[1]);if(t>1.05)continue;const sc=d+t*6;if(sc<bs){bs=sc;bi=i;br=r}}});
        if(bi<0)break;used.add(bi);const s=br?S[bi].slice().reverse():S[bi];ch=ch.concat(s.slice(1))}
      ch.reverse()}
    return ch}
  let best=null,bl=0;
  for(let i=0;i<S.length;i++){const c=grow(i);let l=0;for(let k=1;k<c.length;k++)l+=Math.hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1]);if(l>bl){bl=l;best=c}}
  /* převzorkovat po 2 m */
  const X=[],Z=[];let acc=0;X.push(best[0][0]);Z.push(best[0][1]);
  for(let k=1;k<best.length;k++){const[ax,az]=best[k-1],[bx,bz]=best[k];const d=Math.hypot(bx-ax,bz-az);let t=2-acc;
    while(t<=d){X.push(ax+(bx-ax)*t/d);Z.push(az+(bz-az)*t/d);t+=2}acc=d-(t-2)}
  /* jen nejdelší souvislý kus uvnitř mapy (terénu) */
  const bx=M.box,inb=i=>X[i]>bx[0]+4&&X[i]<bx[2]-4&&Z[i]>bx[1]+4&&Z[i]<bx[3]-4;let a0=-1,a1=-1,c0=-1;
  for(let i=0;i<=X.length;i++){if(i<X.length&&inb(i)){if(c0<0)c0=i}else if(c0>=0){if(i-c0>a1-a0){a0=c0;a1=i}c0=-1}}
  if(a0<0||a1-a0<40)return null;
  const P={x:X.slice(a0,a1),z:Z.slice(a0,a1)};P.n=P.x.length;P.L=(P.n-1)*2;
  P.x0=Math.min(...P.x)-8;P.x1=Math.max(...P.x)+8;P.z0=Math.min(...P.z)-8;P.z1=Math.max(...P.z)+8;return P}
const PROVOZ=(()=>{const Q=SVET.Q,O={auta:[],lide:[]},rn=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],angd=a=>Math.atan2(Math.sin(a),Math.cos(a));
const N_AUT=Q===2?16:Q===1?10:6,N_LID=Q===2?24:Q===1?15:9;
/* ---------- síť cest: hrany mezi křižovatkami ---------- */
function sit(typy){const V=new Map(),k=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2),R=M.r.filter(r=>typy.includes(r.t)&&r.p.length>1),E=[],ND=new Map();
  for(const r of R)r.p.forEach((p,i)=>{const q=k(p);V.set(q,(V.get(q)||0)+(i===0||i===r.p.length-1?1:2))});
  const nd=p=>{const q=k(p);let n=ND.get(q);if(!n)ND.set(q,n={p,e:[],q});return n};
  for(const r of R){let c=[r.p[0]];for(let i=1;i<r.p.length;i++){c.push(r.p[i]);if(i===r.p.length-1||V.get(k(r.p[i]))>2){let L=0;const cu=[0];for(let j=1;j<c.length;j++){L+=Math.hypot(c[j][0]-c[j-1][0],c[j][1]-c[j-1][1]);cu.push(L)}if(L>.5){const a=nd(c[0]),b=nd(c[c.length-1]),e={p:c,cu,L,w:r.w,t:r.t,a,b,ok:true};E.push(e);a.e.push(e);if(b!==a)b.e.push(e)}c=[r.p[i]]}}}
  /* slepé ulice (auta počítače do nich nejezdí) */for(let z=true;z;){z=false;for(const n of ND.values()){const l=n.e.filter(e=>e.ok);if(l.length===1&&l[0].t!=='primary'&&l[0].t!=='tertiary'){l[0].ok=false;z=true}}}
  const G=new Map();for(const e of E){const S=new Set();for(let s=0;s<=e.L;s+=20){const p=at(e,s,1);S.add(Math.floor(p[0]/100)+','+Math.floor(p[1]/100))}for(const q of S){if(!G.has(q))G.set(q,[]);G.get(q).push(e)}}return{E,G}}
function at(e,s,dir){if(dir<0)s=e.L-s;s=clamp(s,0,e.L);let i=1;const c=e.cu;while(i<c.length-1&&s>c[i])i++;const l=c[i]-c[i-1]||1,f=(s-c[i-1])/l,a=e.p[i-1],b=e.p[i],ux=(b[0]-a[0])/l*dir,uz=(b[1]-a[1])/l*dir;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,ux,uz]}
const SA=sit(['primary','secondary','tertiary','residential','unclassified','living_street','service']),SP=sit(['tertiary','residential','unclassified','living_street','service','footway','path','track']);
O.SA=SA;O.at=(e,s,d)=>at(e,s,d);O.off=e=>off(e);
const okoli=(S,x,z,r0,r1)=>{const l=[],n=Math.ceil(r1/100),gx=Math.floor(x/100),gz=Math.floor(z/100);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const q=S.G.get((gx+i)+','+(gz+j));if(q)for(const e of q)l.push(e)}return l};
const dalsi=(e,dir,ok)=>{const n=dir>0?e.b:e.a,s=n===e.a?e.b:e.a,z=at(e,e.L,dir),W={primary:6,tertiary:3,secondary:4,residential:1.2,unclassified:1,living_street:1,service:.25,footway:3,path:1,track:.25};let c=[],sum=0;for(const q of n.e){if(q===e||ok&&!q.ok)continue;for(const d of[1,-1]){if((d>0?q.a:q.b)!==n)continue;const p=at(q,0,d),dt=p[2]*z[2]+p[3]*z[3];if(dt<-.75)continue;const w=(W[q.t]||1)*(1+Math.max(0,dt)*1.5);c.push([w,q,d]);sum+=w}}
  if(!c.length)return null;let r=Math.random()*sum;for(const q of c)if((r-=q[0])<=0)return[q[1],q[2]];return[c[0][1],c[0][2]]};
/* ---------- auta ---------- */
const BAR=CAR_COL;
const bezSvetel=g=>{g.userData.svt=[];g.traverse(o=>{if(o.isSprite||o.material&&o.material.isMeshBasicMaterial&&o.material.blending===THREE.AdditiveBlending){o.visible=false;g.userData.svt.push(o)}});return g};
O.model=(druh,c,typ)=>{if(druh==='auto'||druh==='dodavka')return bezSvetel(MODELY.car(c,false,druh==='dodavka'?'van':typ||carTyp(Math.random()*.969)));if(druh==='autobus')return bezSvetel(MODELY.bus(c));if(druh==='nakladak')return bezSvetel(MODELY.truck(c,0xd9d6cc));if(druh==='traktor')return bezSvetel(MODELY.tractor('vlek'));if(druh==='tatra')return JMOD.tatra(c,0x6e747c);if(druh==='bagr')return JMOD.bagr(c);if(druh==='kolo')return JMOD.kolo(c);if(druh==='hasici')return JMOD.cas();if(druh==='policie')return JMOD.policie(bezSvetel(MODELY.car(0xcfd4d8,false,'kombi')))};
const off=e=>e.w>=6?e.w*.25:e.w>=5?e.w*.2:.55;   /* jízda vpravo */
const bod=(e,s,d)=>{const p=at(e,s,d),o=off(e);return[p[0]-p[3]*o,p[1]+p[2]*o,p[2],p[3]]};
const MAXV={primary:15.5,secondary:14,tertiary:13,residential:8.8,unclassified:9.5,living_street:5.5,service:5.5};
function noveAuto(P){const L=okoli(SA,P.x,P.z,0,420).filter(e=>e.ok&&e.L>12);if(!L.length)return;for(let k=0;k<12;k++){let e=pick(L);if(e.t!=='primary'&&Math.random()<.45)e=pick(L);const s=rn(0,e.L),d=Math.random()<.5?1:-1,p=bod(e,s,d),r=Math.hypot(p[0]-P.x,p[1]-P.z);if(r<150||r>400)continue;if(r<260&&videt(p[0],p[1]))continue;if(VOZY.some(v=>Math.hypot(v.x-p[0],v.z-p[1])<16)||insideAny(p[0],p[1],1))continue;
    const hl=e.t==='primary',q=Math.random(),dr=hl&&q<.1?'autobus':hl&&q<.24?'nakladak':q<.34?'dodavka':'auto';const v=new Vuz(dr,O.model(dr,dr==='autobus'?pick([0x9a2a22,0x2a5a8a,0x3f7a4a]):dr==='nakladak'?pick([0x2a4a7a,0xb8b8b4,0x8a2a22]):pick(BAR)),p[0],p[1],Math.atan2(p[2],p[3]),{npc:true});v.ai={e,s,d,v0:rn(.85,1.12),f:[],t:0};v.spi=false;v.ridic='npc';v.v=6;O.auta.push(v);return}}
const FR=new THREE.Frustum(),PM=new THREE.Matrix4(),VT=new THREE.Vector3();const videt=(x,z)=>FR.containsPoint(VT.set(x,SVET.gz(x,z)+1,z));
O.zrus=v=>{NEHODY.uklid(v);if(v.vlk)scene.remove(v.vlk);const i=VOZY.indexOf(v);if(i>=0)VOZY.splice(i,1);const j=O.auta.indexOf(v);if(j>=0)O.auta.splice(j,1);scene.remove(v.mesh)};
/* řidič vystoupí, auto dostane hráč */
O.pujc=v=>{v.havar=0;const j=O.auta.indexOf(v);if(j>=0)O.auta.splice(j,1);v.npc=false;v.ai=null;v.ridic=null;v.vx=Math.sin(v.face)*v.v;v.vz=Math.cos(v.face)*v.v;const s=Math.sin(v.face),c=Math.cos(v.face);clovek(pick(['m','z']),v.x+c*(v.d.W/2+.8),v.z-s*(v.d.W/2+.8),null)};
/* po ráně: řidič dupne na brzdu; po ťuknutí se za chvíli rozjede dál, bouračka zůstane stát */
function havarie(v,dt){v.havar+=dt;v.ovl.g=0;v.ovl.s=0;v.ovl.b=v.havar>.25?1:0;let r=dt;while(r>1e-5){const s=Math.min(r,.02);r-=s;v.fyz(s)}v.ai.stoji=(v.ai.stoji||0)+dt*.5;
  const k=v.sk?v.sk.c:0;if(k<.32&&Math.abs(v.v)<.2&&v.havar>3.5){const p=at(v.ai.e,clamp(v.ai.s,0,v.ai.e.L),v.ai.d);if(Math.cos(Math.atan2(p[2],p[3])-v.face)>.55&&Math.hypot(p[0]-v.x,p[1]-v.z)<9){v.havar=0;v.ovl.b=0;v.v=0;v.spin=0;v.ai.stoji=0}}}
function jedAuto(v,dt,P){const A=v.ai,d=v.d;let e=A.e;
  /* cíl na trase před autem */const look=clamp(Math.abs(v.v)*.75+d.L*.8+1.5,4,16);if(A.nx===undefined)A.nx=dalsi(e,A.d,true);let ts=A.s+look,p;if(ts<=e.L||!A.nx)p=bod(e,ts,A.d);else p=bod(A.nx[0],Math.min(A.nx[0].L,ts-e.L),A.nx[1]);const uh=typeof ZASAH!=='undefined'&&ZASAH.blizkoMajak(v);A.uh=(A.uh||0)+clamp((uh?1:0)-(A.uh||0),-dt*.5,dt*1.2);if(A.uh>.01){p[0]-=p[3]*A.uh*1.3;p[1]+=p[2]*A.uh*1.3}
  const s=Math.sin(v.face),c=Math.cos(v.face),dx=p[0]-v.x,dz=p[1]-v.z,df=dx*s+dz*c,dr=-dx*c+dz*s,ld=Math.hypot(df,dr)||1,st=clamp(Math.atan2(2*d.L*dr/ld,ld),-d.st,d.st);v.st+=clamp(st-v.st,-dt*2.2,dt*2.2);
  /* rychlost: typ cesty, zatáčka, křižovatka */let vm=(MAXV[e.t]||8)*A.v0*(d.m>9e3?.82:1);if(e.t==='primary'&&!JZ_OWN(v.x,v.z,60))vm*=1.35;const hz=Math.abs(v.st);vm=Math.min(vm,Math.sqrt(2.6*d.L/Math.max(.02,Math.tan(hz))));
  if(A.uh>.3)vm=Math.min(vm,4.5);const zb=e.L-A.s,b1=A.nx?at(A.nx[0],0,A.nx[1]):null;if(b1){const b0=at(e,e.L,A.d),cs=b0[2]*b1[2]+b0[3]*b1[3],vk=cs>.92?99:cs>.6?6:3.6;vm=Math.min(vm,Math.sqrt(vk*vk+2*2.4*Math.max(0,zb-3)))}else vm=Math.min(vm,Math.sqrt(2*2.4*Math.max(0,zb-4)));
  /* překážka před autem: jiné auto, hráč, chodec */const dos=d.len/2+3+v.v*v.v/7+v.v*.6;let gap=1e9;const zkus=(x,z,r,vv)=>{const ax=x-v.x,az=z-v.z,f=ax*s+az*c;if(f<0||f>dos+r+8)return;const l=-ax*c+az*s-Math.sin(v.st)*f*f/(2*d.L)*.8;if(Math.abs(l)<d.W/2+r+.25){const g=f-d.len/2-r;if(g<gap){gap=g;A.vv=vv}}};
  for(const q of VOZY)if(q!==v&&Math.abs(q.y-v.y)<4){const df=Math.cos(q.face-v.face);zkus(q.x,q.z,q.d.W/2+(q.d.len-q.d.W)/2*Math.abs(df),df>0?q.v:0)}for(const q of O.lide)if(!q.skok)zkus(q.x,q.z,.5,0);if(!P.vuz)zkus(P.x,P.z,.5,0);
  if(gap<1e8)vm=Math.min(vm,gap<1.8?0:Math.sqrt(2*3.2*Math.max(0,gap-1.8))+Math.max(0,A.vv)*.8);if(v.stuj>0){v.stuj-=dt;vm=0}
  A.stoji=vm<.3&&v.v<.5?(A.stoji||0)+dt:0;v.v+=clamp(vm-v.v,-dt*(gap<6?7:4),dt*1.9);v.v=Math.max(0,v.v);const om=v.v/d.L*Math.tan(v.st);v.face-=om*dt;v.om=om;v.ax=clamp(vm-v.v,-3,2);const S2=Math.sin(v.face),C2=Math.cos(v.face);v.vx=S2*v.v;v.vz=C2*v.v;v.x+=v.vx*dt;v.z+=v.vz*dt;
  /* průmět na trasu */A.s+=v.v*dt;const q=at(e,A.s,A.d);A.s+=clamp((v.x-q[0])*q[2]+(v.z-q[1])*q[3],-2,2)*.2;if(A.s>=e.L){if(!A.nx){A.konec=true;return}A.s-=e.L;A.e=A.nx[0];A.d=A.nx[1];A.nx=undefined}
  const T=v.sklon(),k=Math.min(1,dt*8);v.y=T.y;v.pit+=(T.p-v.pit)*k;v.rol+=(T.r-v.rol)*k;v.pv+=((clamp(-v.ax*.009,-.03,.03)-(v.sp||0))*70-v.pv*9)*dt;v.sp=(v.sp||0)+v.pv*dt;v.rv+=((clamp(om*v.v*.007,-.05,.05)-(v.sr||0))*60-v.rv*8)*dt;v.sr=(v.sr||0)+v.rv*dt;v.kresli(dt)}
/* ---------- lidé ---------- */
const KAB=[0x3f6ea8,0xb8433f,0xe8e4da,0x4f7d4a,0xd9a13a,0x7a4a8a,0x2f3a4a,0xd86a8a,0x5aa0a8],KAL=[0x2b3f66,0x3a3a3a,0x6a5a46,0x8a8576,0x24425a],VLA=[0x3b2a1e,0x6b4a2b,0x9a7b4f,0x2a2522,0xc9a46a,0x9f9a94],COT=[0x6d4c41,0x37474f,0x546e7a,0x8e3b46,0x455a64,0x3e5641];
const PMAX=Q===2?26:14,PC=[];   /* omezený počet podob, ať sdílejí tvary */
function postava(k){let c=PC.filter(q=>q.k===k);if(c.length<PMAX/4&&Math.random()<.7||!c.length){const q={k,h:Math.floor(rn(0,10)),c:LETO?{top:pick(KAB),pants:pick(KAL),hair:pick(VLA),cap:pick(KAB),leto:1}:{top:pick(COT),pants:pick(KAL),hair:pick(VLA),cap:pick(KAB)}};PC.push(q);c=[q]}
  const q=pick(c),g=MODELY.person(k,q.h,q.c),ch=k==='h'||k==='k';g.scale.setScalar(ch?rn(.62,.76):k==='z'?rn(.92,.98):rn(.99,1.06));return g}
O.postava=postava;
const PLE=MODELY.PSI;
function clovek(k,x,z,tr,co){const m=postava(k),u=m.userData,q={k,mesh:m,x,z,y:groundH(x,z),face:rn(0,6),ph:rn(0,6),v:0,tr,co:co||null,vm:rn(1.15,1.5)*(k==='h'||k==='k'?1.1:1),skok:0,lat:rn(-.35,.35)};
  if(co==='kocarek'){q.vec=JMOD.kocarek(pick([0x2f5a8a,0x8a3f5a,0x4a4a4a,0x4a7a5a]));q.vm=1.15;u.armL.rotation.x=u.armR.rotation.x=-.75}
  else if(co==='kolobezka'){q.vec=JMOD.kolobezka(pick([0xe0407a,0x2a8ad0,0x50b050,0xf0a020]));q.vm=rn(2.4,3.4)}
  else if(co==='kolo'){q.vec=JMOD.kolo(pick([0xc02a2a,0x2a5ab0,0x222222,0x3a8a4a]));q.vm=rn(3.8,5.6)}
  else if(co==='pes'){const d=MODELY.dog(pick(PLE));q.vec=d;q.pes=d.userData;q.dx=x+.8;q.dz=z;q.df=0;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3));q.vod=new THREE.Line(g,VOD);q.vod.frustumCulled=false;scene.add(q.vod)}
  if(q.vec)scene.add(q.vec);scene.add(m);O.lide.push(q);return q}
const VOD=new THREE.LineBasicMaterial({color:0x8a2a2a});
const smaz=q=>{scene.remove(q.mesh);if(q.vec)scene.remove(q.vec);if(q.vod){scene.remove(q.vod);q.vod.geometry.dispose()}O.lide.splice(O.lide.indexOf(q),1)};
const krok=e=>e.t==='footway'||e.t==='path'?0:e.w/2-.55;   /* po kraji silnice, po chodníku uprostřed */
/* vedle silnice po krajnici (když tam není plot, dům nebo voda), jinak těsně u kraje */
const pb=(e,s,d,q)=>{const p=at(e,s,d),k=krok(e);if(k&&q.co!=='kolo'){q.pk=(q.pk||0)-1;if(q.pk<0){q.pk=12;const w=e.w/2+.5,x=p[0]-p[3]*q.str*w,z=p[1]+p[2]*q.str*w,r={x,z};pushOut(r,.35);q.kr=Math.hypot(r.x-x,r.z-z)<.04&&!inWater(x,z,.4)&&Math.abs(groundH(x,z)-groundH(p[0],p[1]))<.7?w:k}}const o=q.str*(k&&q.kr&&q.co!=='kolo'?q.kr:k)+q.lat*(k?.25:1);return[p[0]-p[3]*o,p[1]+p[2]*o,p[2],p[3]]};
function novyClovek(P,blizko){const L=okoli(SP,P.x,P.z,0,150).filter(e=>e.L>10&&e.t!=='track');if(!L.length)return;const F=L.filter(e=>e.t==='footway');for(let k=0;k<10;k++){const e=F.length&&Math.random()<.55?pick(F):pick(L),s=rn(0,e.L),d=Math.random()<.5?1:-1,h=at(e,s,d),r=Math.hypot(h[0]-P.x,h[1]-P.z);if(r>(blizko?120:165)||r<(blizko?9:45))continue;if(!blizko&&r<115&&videt(h[0],h[1]))continue;if(!JZ_OWN(h[0],h[1],60)&&Math.random()<.6)continue;if(insideAny(h[0],h[1],.4))continue;
    const c=Math.random(),q=c<.13?['z','kocarek']:c<.3?[pick(['h','k','k']),'kolobezka']:c<.42?[pick(['m','z']),'pes']:c<.53&&e.t!=='footway'?[pick(['m','z','k']),'kolo']:[pick(['m','m','z','z','z','h','k'])];const p=clovek(q[0],h[0],h[1],{e,s,d},q[1]);p.str=Math.random()<.5?1:-1;if(p.co==='kolo')p.str=1;const b=pb(e,s,d,p);p.x=b[0];p.z=b[1];p.face=Math.atan2(b[2],b[3]);if(p.pes){p.dx=p.x+.8;p.dz=p.z}return}}
const HLASKY=['Pozor!','Hej!','Zpomal!','No dovol!','Kam se ženeš?!','Opatrně!'];
O.bubliny=[];
/* vozovka (bez chodníků a pěšin) */
const VTY=new Set(['primary','secondary','tertiary','residential','unclassified','living_street','service']),voz=O.voz=(x,z)=>{for(const s of RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC))||[]){if(!VTY.has(s.r.t))continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l);if(Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t)<s.hw+.05)return true}return false};
/* je volno přejít? auto (i hráčovo), které tudy projede do pár vteřin, nechá projet */
const volnoP=(x,z)=>{for(const v of VOZY){const vv=Math.abs(v.v);if(vv<1.4||v.druh==='letadlo')continue;const dx=x-v.x,dz=z-v.z,k=Math.sign(v.v),f=(dx*Math.sin(v.face)+dz*Math.cos(v.face))*k,l=Math.abs(-dx*Math.cos(v.face)+dz*Math.sin(v.face));if(f>-2&&f<10+vv*3.6&&l<5+f*.12)return false}return true};
function jdi(q,dt,P){const u=q.mesh.userData,vz=q.co==='kolo'||q.co==='kolobezka';
  /* uhýbání: auto, které míří na člověka */let hr=null;for(const v of VOZY){if(v.v<1.2&&v.v>-1.2)continue;const ax=q.x-v.x,az=q.z-v.z,r=Math.hypot(ax,az);if(r>9+Math.abs(v.v)*1.5)continue;if(v.druh==='letadlo'&&v.y>q.y+4)continue;const s=Math.sin(v.face)*Math.sign(v.v),c=Math.cos(v.face)*Math.sign(v.v),f=ax*s+az*c,l=-ax*c+az*s,st=v.st||0,l2=l-(v.v>0?Math.sin(st)*f*f/(2*v.d.L)*.8:0);if(f>-1&&f<v.d.len/2+1+Math.abs(v.v)*1.35&&Math.abs(l2)<v.d.W/2+(v.druh==='letadlo'?5.6:.75)&&!(v.npc&&f>v.d.len/2+2.5+Math.abs(v.v)*.5)){/* na krajnici mimo dráhu auta zůstane stát; jinak uskočí na bližší stranu, ale nikdy ne do silnice, když to jde na druhou */const mimo=!voz(q.x,q.z);if(mimo&&Math.abs(l)>v.d.W/2+.45&&Math.abs(l2)>v.d.W/2+.3)continue;let sd=l2>=0?1:-1;const u1=voz(q.x-c*sd*2,q.z+s*sd*2),u2=voz(q.x+c*sd*2,q.z-s*sd*2);if(u1&&!u2&&(mimo?f>3:Math.abs(l2)<v.d.W/2+.1&&f>Math.abs(v.v)*.55))sd=-sd;hr=[-c*sd,s*sd,v];break}}
  if(hr&&q.skok<=0){if(hr[2]===P.vuz&&typeof ZASAH!=='undefined')ZASAH.ohrozeni(hr[2]);q.skok=.55;q.sx=hr[0];q.sz=hr[1];if(!hr[2].npc&&O.bubliny.length<3&&!q.bub){q.bub=1.8;O.bubliny.push({q,t:pick(HLASKY)})}}
  if(q.bub>0)q.bub-=dt;let v=0;
  if(q.skok>0){q.skok-=dt;const k=4.4;q.x+=q.sx*k*dt;q.z+=q.sz*k*dt;const p={x:q.x,z:q.z};pushOut(p,.3);q.x=p.x;q.z=p.z;v=2.6;q.hop=Math.sin(clamp(1-q.skok/.55,0,1)*Math.PI)*.3;q.stoj=1.3;q.face+=angd(Math.atan2(q.sx,q.sz)-q.face)*Math.min(1,dt*10)}
  else{q.hop=0;if(q.stoj>0){q.stoj-=dt}
    else if(q.tr){const T=q.tr;let b=pb(T.e,T.s+Math.min(1.4,T.e.L-T.s)+.01,T.d,q);const dx=b[0]-q.x,dz=b[1]-q.z,l=Math.hypot(dx,dz);let vm=q.vm;/* nevrazit do hráče a stojících aut */if(!P.vuz&&Math.hypot(P.x-q.x,P.z-q.z)<1.3&&(P.x-q.x)*dx+(P.z-q.z)*dz>0)vm=0;
        /* než vstoupí do silnice, rozhlédne se a počká, až bude volno */if(q.co!=='kolo'&&l>.05){q.pt=(q.pt||0)-dt;if(q.pt<0){q.pt=.2;const ex=q.x+dx/l*.9,ez=q.z+dz/l*.9;q.ce=!voz(q.x,q.z)&&(voz(ex,ez)||voz(b[0],b[1]))&&!volnoP(ex+dx/l*1.2,ez+dz/l*1.2)}if(q.ce&&(q.cek=(q.cek||0)+dt)<14)vm=0;else q.cek=0}
        v=q.v+=clamp(vm-q.v,-dt*4,dt*2);if(l>.05){const a=Math.atan2(dx,dz);q.face+=angd(a-q.face)*Math.min(1,dt*(vz?5:7));q.x+=dx/l*v*dt;q.z+=dz/l*v*dt}T.s+=v*dt*(l>2.6?.3:1);if(l<.7&&v>.1)T.s+=dt*.6;
        if(!vz||q.co==='kolo'){for(const w of VOZY){if(w.npc||Math.abs(w.x-q.x)>6||Math.abs(w.z-q.z)>6)continue;const s=Math.sin(w.face),c=Math.cos(w.face),ax=q.x-w.x,az=q.z-w.z,f=ax*s+az*c,r=-ax*c+az*s,H=w.d.len/2+.4,W=w.d.W/2+.4;if(Math.abs(f)<H&&Math.abs(r)<W){const o=(W-Math.abs(r))*(r<0?-1:1);q.x+=-c*o;q.z+=s*o}}}
        if(T.s>=T.e.L-.05){const n=dalsi(T.e,T.d,false);if(n){T.e=n[0];T.d=n[1];T.s=0;/* držet se strany, na které už je (nepřebíhat silnici) */if(q.co!=='kolo'&&krok(T.e)){q.pk=0;const S0=q.str,D=[1,-1].map(s=>{q.str=s;q.pk=0;const a=pb(T.e,Math.min(2,T.e.L),T.d,q);return Math.hypot(a[0]-q.x,a[1]-q.z)});q.str=Math.abs(D[0]-D[1])<.3?S0:D[0]<D[1]?1:-1;q.pk=0}}else{T.d=-T.d;T.s=0}}}}
  q.y=groundH(q.x,q.z);let py;const sc0=q.mesh.scale.y;if(vz){q.ph+=v*dt*1.4;py=q.y+q.hop}
  else{q.ph=(q.ph+v*dt*MODELY.tempo(v)/sc0)%1;const ot=dt>0?angd((q.pf===undefined?q.face:q.pf)-q.face)/dt:0;q.pf=q.face;q.ot=(q.ot||0)+(clamp(ot,-6,6)-(q.ot||0))*Math.min(1,dt*6);py=q.y+q.hop+MODELY.chuze(q.mesh,{u:q.ph,v,dt,ot:q.ot,ruce:q.co==='kocarek'?false:undefined})*sc0;if(q.co==='pes'){u.armR.rotation.set(-.35,0,.1);u.foreR.rotation.x=-.35}}
  const S=Math.sin(q.face),C=Math.cos(q.face);
  if(q.co==='kocarek'){u.armL.rotation.x=u.armR.rotation.x=-.5;u.foreL.rotation.x=u.foreR.rotation.x=-.35;const x=q.x+S*.92,z=q.z+C*.92;q.vec.position.set(x,groundH(x,z),z);q.vec.rotation.set(-Math.atan2(groundH(x+S*.4,z+C*.4)-groundH(x-S*.4,z-C*.4),.8),q.face,0,'YXZ')}
  else if(vz){const h=groundH(q.x+S*.4,q.z+C*.4)-groundH(q.x-S*.4,q.z-C*.4);q.vec.position.set(q.x,q.y+q.hop,q.z);q.vec.rotation.set(-Math.atan2(h,.8),q.face,0,'YXZ');if(q.co==='kolobezka'){py=q.y+q.hop+.14;{const o=v>.3?Math.sin(q.ph*1.1):0;u.legR.rotation.x=v>.3?-.15+o*.6:.1;u.shinR.rotation.x=v>.3?.35-Math.cos(q.ph*1.1)*.3:.1;u.legL.rotation.x=-.14;u.shinL.rotation.x=.26;u.trup.rotation.x=.12}u.armL.rotation.x=u.armR.rotation.x=-.85}else{const sc=q.mesh.scale.y;py=q.y+q.hop+.93-.82*sc;MODELY.slape(q.mesh,q.ph*1.4)}}
  else if(q.pes){const tx=q.x+S*.9-C*.75,tz=q.z+C*.9+S*.75,dx=tx-q.dx,dz=tz-q.dz,l=Math.hypot(dx,dz),sp=Math.min(l*3,4.5);if(l>.05){q.dx+=dx/l*sp*dt;q.dz+=dz/l*sp*dt}if(sp>.25)q.df+=angd(Math.atan2(dx,dz)-q.df)*Math.min(1,dt*8);q.dp=(q.dp||0)+sp*dt*6;const y=groundH(q.dx,q.dz),L=q.pes.legs,k=Math.min(.6,sp*.35)*Math.sin(q.dp);q.vec.position.set(q.dx,y,q.dz);q.vec.rotation.y=q.df;L[0].rotation.x=L[3].rotation.x=k;L[1].rotation.x=L[2].rotation.x=-k;q.pes.tail.rotation.z=Math.sin(q.dp*1.7+performance.now()/170)*.4;
    const p=q.vod.geometry.attributes.position;p.setXYZ(0,q.x-C*.3+S*.25,q.y+.95*q.mesh.scale.y,q.z+S*.3+C*.25);p.setXYZ(1,q.dx+Math.sin(q.df)*.3,y+.42,q.dz+Math.cos(q.df)*.3);p.needsUpdate=true}
  q.mesh.position.set(q.x,py,q.z);q.mesh.rotation.y=q.face;if(MODELY.pose&&!vz&&q.co!=='kocarek')MODELY.pose(q.mesh,null)}
/* ---------- vlak ---------- */
const VL=(()=>{const S=M.rail.map(r=>r.p);const P=dpChain(S);if(!P)return null;P.h=[];for(let i=0;i<P.n;i++)P.h.push(railLv(P.x[i],P.z[i])+.46);const m=[bezSvetel(MODELY.loco())];for(let i=0;i<4;i++)m.push(MODELY.wagon());for(const g of m){g.visible=false;scene.add(g)}return{P,m,s:-1,t:rn(15,50),dir:1,D:[0,14.9,28.7,42.5,56.3]}})();O.vlak=VL;
const va=(P,s)=>{const f=clamp(s/2,0,P.n-1.001),i=Math.floor(f),u=f-i;return[P.x[i]+(P.x[i+1]-P.x[i])*u,P.h[i]+(P.h[i+1]-P.h[i])*u,P.z[i]+(P.z[i+1]-P.z[i])*u]};
function vlak(dt,P){if(!VL)return;if(VL.s<0){VL.t-=dt;if(VL.t<0){VL.s=0;VL.dir=-VL.dir;for(const g of VL.m)g.visible=true}return}VL.s+=22*dt;const L=VL.P.L;if(VL.s>L+70){VL.s=-1;VL.t=rn(60,140);for(const g of VL.m)g.visible=false;return}
  VL.m.forEach((g,i)=>{const s=VL.s-VL.D[i],q=k=>va(VL.P,VL.dir>0?k:L-k),a=q(s+4.6),b=q(s-4.6),c=q(s);g.visible=s>6&&s<L-6;if(!g.visible)return;g.position.set(c[0],(a[1]+b[1])/2,c[2]);g.rotation.set(-Math.atan2(a[1]-b[1],9.2),Math.atan2(a[0]-b[0],a[2]-b[2]),0,'YXZ');for(const w of g.userData.wheels||[])w.rotation.x+=22*dt/.5;
    /* co stojí na kolejích, vlak odhodí */for(const v of VOZY){const ax=v.x-c[0],az=v.z-c[2];if(Math.abs(ax)+Math.abs(az)>16||Math.abs(v.y-g.position.y)>2.6)continue;const S=Math.sin(g.rotation.y),C=Math.cos(g.rotation.y),f=ax*S+az*C,l=-ax*C+az*S;if(Math.abs(f)<7.8&&Math.abs(l)<1.5+v.d.W/2){const k=l<0?-1:1;v.x+=-C*k*.3;v.z+=S*k*.3;v.vx=S*12-C*k*9;v.vz=C*12+S*k*9;v.spi=false;v.vy=2;v.bum=9;if(v.npc)v.havar=v.havar||.01;NEHODY.zasah(v,v.x+C*k*v.d.W/2,v.z-S*k*v.d.W/2,-C*k,S*k,15,'zed')}}})}
/* ---------- každý snímek ---------- */
let t1=0,t2=0;
O.upd=(dt,P)=>{PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);const vys=P.vuz&&P.vuz.druh==='letadlo'&&!P.vuz.zem?.6:1;
  t1-=dt;if(t1<0){t1=.35;if(O.auta.length<N_AUT)noveAuto(P)}t2-=dt;if(t2<0&&vys===1){t2=.4;if(O.lide.length<N_LID)novyClovek(P)}
  for(const v of O.auta.slice()){const r=Math.hypot(v.x-P.x,v.z-P.z);if(r>480||v.ai.konec&&(r>90&&!videt(v.x,v.z)||r>200)||v.ai.stoji>25&&!videt(v.x,v.z)){O.zrus(v);continue}if(v.havar)havarie(v,dt);else if(!v.ai.konec)jedAuto(v,dt,P);v.mesh.visible=r<430}
  for(const q of O.lide.slice()){const r=Math.hypot(q.x-P.x,q.z-P.z);if(r>200){smaz(q);continue}jdi(q,dt,P);const vi=r<(Q===2?150:100);q.mesh.visible=vi;if(q.vec)q.vec.visible=vi}
  O.bubliny=O.bubliny.filter(b=>b.q.bub>0&&O.lide.includes(b.q));for(const q of O.lide)if(q.bub<=0)q.bub=0;vlak(dt,P)};
O.napln=P=>{for(let i=0;i<N_LID*.7;i++)novyClovek(P,true);for(let i=0;i<8;i++)noveAuto(P)};
O.reset=()=>{for(const v of O.auta.slice())O.zrus(v);for(const q of O.lide.slice())smaz(q)};
return O})();
