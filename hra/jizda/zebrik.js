/* Hra Jízda – výsuvný žebřík na hasičském autě: točna, zvedání, čtyři díly do sebe, koš. Ovládá se jako auto: doleva/doprava otáčí, plyn (W) zvedá a vysouvá, brzda (S) zasouvá.
   Když má cíl (kočka, člověk na balkoně), sám hledí ve správném sklonu. Auto při tom stojí. Model je v vozidla.js (tocna, zvih, dily, kos). Načítá se po zasah.js a před mise.js. */
'use strict';
const ZEB=(()=>{const O={st:'dole',yaw:0,el:0,ex:0,k:0,cil:null,hotovo:null},HY=Math.hypot,PI=Math.PI,angd=a=>Math.atan2(Math.sin(a),Math.cos(a)),EX=12.6,L0=4.75,C=ZASAH.CAS,_p=new THREE.Vector3(),_t=new THREE.Vector3();
O.PIV=new THREE.Vector3(-.12,3.37,-2.42);O.tip=new THREE.Vector3();
O.moje=()=>P.vuz&&P.vuz===C.v;O.venku=()=>O.st!=='dole';
/* cíl v souřadnicích auta: směr, sklon, vzdálenost od točny */
const mist=q=>{const v=C.v;v.mesh.updateMatrixWorld(true);_p.set(q.x,q.y,q.z);v.mesh.worldToLocal(_p).sub(O.PIV);const h=HY(_p.x,_p.z);return{yaw:Math.atan2(_p.x,_p.z),el:Math.atan2(_p.y-.1,h),d:HY(h,_p.y)-.35}};
O.dosah=q=>{if(!q||!C.v)return false;const m=mist(q);return m.d>L0+.2&&m.d<L0+EX-.2&&m.el<1.36&&m.el>-.02};
O.prepni=()=>{if(!O.moje())return false;if(O.st==='ven'){O.st='dolu';return true}if(O.st==='dolu')return true;if(Math.abs(C.v.v)>1.5){obr(['stop'],1200);return true}O.st='ven';C.v.vF=false;C.v.vx=C.v.vz=C.v.v=0;return true};
O.zpet=()=>{if(O.st==='ven')O.st='dolu'};O.reset=()=>{O.st='dole';O.yaw=O.el=O.ex=0;postav()};
function postav(){const u=C.v&&C.v.u;if(!u||!u.tocna)return;u.tocna.rotation.y=O.yaw;u.zvih.rotation.x=-O.el;for(const d of u.dily)d.position.z=O.ex/3;u.kos.rotation.x=O.el;const k=O.k;u.kos.scale.y=.22+.78*k}
/* co zmáčknout (pro radu na obrazovce) */
O.rada=()=>{if(O.st!=='ven')return null;if(!O.cil)return'volne';const m=mist(O.cil),d=angd(m.yaw-O.yaw);if(!O.dosah(O.cil))return'daleko';return Math.abs(d)>.24?(d>0?'vlevo':'vpravo'):'nahoru'};
const ax=(a,b)=>(INP.k[a]?1:0)-(INP.k[b]?1:0);
O.upd=dt=>{const v=C.v;if(!v||!v.u.tocna)return;if(O.st==='ven'&&!O.moje())O.st='dolu';O.k+=clamp((O.st==='dole'?0:1)-O.k,-dt*1.4,dt*1.4);
  if(O.st==='ven'){const T=INP.t,lr=clamp(ax('KeyA','KeyD')+ax('ArrowLeft','ArrowRight')+(T.vlevo?1:0)-(T.vpravo?1:0),-1,1),ud=clamp(ax('KeyW','KeyS')+ax('ArrowUp','ArrowDown')+(T.plyn?1:0)-(T.couv?1:0),-1,1),m=O.cil&&O.dosah(O.cil)?mist(O.cil):null,dy=m?angd(m.yaw-O.yaw):9;
    O.vy=(O.vy||0)+(lr*.6-(O.vy||0))*Math.min(1,dt*5);if(!lr&&m&&Math.abs(dy)<.24)O.yaw+=clamp(dy,-.35,.35)*Math.min(1,dt*3.2);else O.yaw=angd(O.yaw+O.vy*dt);
    const mi=O.ex>0||Math.abs(O.yaw)>.25?.3:.14,ce=m&&Math.abs(dy)<.7?Math.max(.12,m.el):1.12;if(O.el<mi)O.el=Math.min(mi,O.el+dt*.3);
    O.vz=(O.vz||0)+(ud-(O.vz||0))*Math.min(1,dt*5);if(O.vz>.03){if(O.el<ce-.03)O.el=Math.min(ce,O.el+dt*.36*O.vz);else O.ex=Math.min(m?Math.max(0,Math.min(EX,m.d-L0+.1)):EX,O.ex+dt*2.3*O.vz)}else if(O.vz<-.03){if(O.ex>0)O.ex=Math.max(0,O.ex+dt*2.8*O.vz);else O.el=Math.max(mi,O.el+dt*.36*O.vz)}
    if(m&&Math.abs(dy)<.3&&O.el>ce+.02)O.el=Math.max(ce,O.el-dt*.3)}
  else if(O.st==='dolu'){O.vy=O.vz=0;if(O.ex>0)O.ex=Math.max(0,O.ex-dt*4.2);else{if(Math.abs(O.yaw)>.02){O.el+=(.3-O.el)*Math.min(1,dt*3);O.yaw-=clamp(O.yaw,-dt*1.1,dt*1.1)}else{O.yaw=0;O.el=Math.max(0,O.el-dt*.4);if(O.el<=0){O.st='dole';if(O.slozeno)O.slozeno()}}}}
  if(O.st!=='dole'||O.k>0)postav();
  v.u.kos.updateWorldMatrix(true,false);O.tip.set(0,.1,.36);v.u.kos.localToWorld(O.tip);
  if(O.st==='ven'&&O.cil&&HY(O.tip.x-O.cil.x,O.tip.y-O.cil.y,O.tip.z-O.cil.z)<1.15){const f=O.hotovo;O.cil=null;O.st='dolu';if(f)f()}};
return O})();
