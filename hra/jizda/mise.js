/* Hra Jízda – výjezdy hasičů: když hráč sedí v hasičském autě, dispečink hlásí požáry domů, hořící nehody a auta v příkopu.
   Za splnění je odměna (rychlejší zásah = víc peněz), konto se pamatuje; pokuty od policie se z něj odečítají. Načítá se po zasah.js a před jizda.js. */
'use strict';
const MISE=(()=>{const O={},HY=Math.hypot,rn=(a,b)=>a+Math.random()*(b-a),C=ZASAH.CAS,Z=ZASAH.POZ,cs=n=>Math.round(n).toLocaleString('cs-CZ'),NA=1100;
/* ---------- konto ---------- */
let kc=0;try{kc=+localStorage.getItem('jizda-konto')||0}catch(e){}
O.konto=()=>kc;O.kc=()=>cs(kc)+' Kč';O.pridej=n=>{kc+=Math.round(n);try{localStorage.setItem('jizda-konto',kc)}catch(e){}return kc};
/* ---------- stav: m = výjezd {typ, kroky, odměna}, V = vraky, L = lidé u nehody, R = lano ---------- */
let m=null,V=[],L=[],R=null,tm=5,bylo=false,T=null,tT=0,pocet=0;O.m=()=>m;O.lano=()=>R;O.vraky=()=>V;
const vAute=()=>P.vuz&&P.vuz===C.v;
const cena=()=>{const s=m.lim;return Math.round((m.zak+m.bon*clamp(1-Math.max(0,m.t-20)/s,0,1))/100)*100};
const cil=()=>{if(!m)return null;if(m.a&&Z.a===m.a)return{x:m.a.x,z:m.a.z};if(m.v)return{x:m.v.x,z:m.v.z};return null};O.cil=cil;
/* ---------- místo nehody: kraj silnice a volný příkop vedle ---------- */
function misto(){const E=ZASAH.hrany;for(let k=0;k<260;k++){const e=E[Math.floor(Math.random()*E.length)],s=rn(14,e.L-14),d=Math.random()<.5?1:-1,p=PROVOZ.at(e,s,d),r=HY(p[0]-P.x,p[1]-P.z);if(r<(k>160?140:230)||r>(k>160?1500:950))continue;const ux=p[2],uz=p[3],nx=-uz,nz=ux;   /* n = vpravo od směru jízdy */
    const o=e.w/2+rn(4.4,7),x=p[0]+nx*o,z=p[1]+nz*o;let ok=Math.abs(groundH(x,z)-groundH(p[0],p[1]))<2.6&&!insideAny(x,z,3.2)&&SVET.les(Math.floor((x-SVET.X0)/10),Math.floor((z-SVET.Z0)/10))<4;
    /* cesta z příkopu na silnici musí být volná i pro táhnutí kousek dopředu */for(let i=0;i<=3&&ok;i++)for(const f of[-3,0,3,7]){const a=p[0]+nx*(o*i/3)+ux*f,b=p[1]+nz*(o*i/3)+uz*f,q={x:a,z:b};pushOut(q,1.1);if(HY(q.x-a,q.z-b)>.02||inWater(a,b,1)||i>1&&PROVOZ.voz(a,b)){ok=false;break}}
    if(!ok||VOZY.some(v=>HY(v.x-p[0],v.z-p[1])<16))continue;const t=ZASAH.trasa(C.v.x,C.v.z,p[0],p[1]);if(!t||t.L>2600)continue;return{e,x,z,p,ux,uz,nx,nz,L:t.L}}return null}
const TYP=['hatch','kombi','sedan','lift','suv','starsi'];
function vrak(x,z,f,rany){const v=new Vuz('auto',PROVOZ.model('auto',CAR_COL[Math.floor(Math.random()*CAR_COL.length)],TYP[Math.floor(Math.random()*TYP.length)]),x,z,f);v.vrak=true;v.spi=true;const s=Math.sin(v.face),c=Math.cos(v.face);for(const[a,b,sila]of rany){v.zasT=0;/* a = vpředu(1)/vzadu(-1), b = bok */NEHODY.zasah(v,v.x+s*v.d.len/2*a+c*b,v.z+c*v.d.len/2*a-s*b,-s*a,-c*a,sila,'auto')}V.push(v);return v}
function clovek(x,z,k){const q={x,z};pushOut(q,.35);const g=PROVOZ.postava(k);g.position.set(q.x,groundH(q.x,q.z),q.z);scene.add(g);L.push(g)}
/* ---------- nový výjezd ---------- */
O.nova=typ=>{if(m)return m;let a=Z.a;
  if(a&&!a.auto||!a&&typ==='dum'){a=a||ZASAH.zapal();if(!a)return null;const t=ZASAH.trasa(C.v.x,C.v.z,a.x,a.z),l=t?t.L:600;return m={typ:'dum',n:`Hoří dům ${a.cp}`,a,zak:3000,bon:3000,lim:60+l/9,t:0}}
  if(a&&a.auto)return m={typ:'auto',n:'Hoří auto',a,zak:2000,bon:2000,lim:90,t:0};
  const w=misto();if(!w)return null;const f0=Math.atan2(w.ux,w.uz);uklid(true);
  if(typ==='nehoda'){/* jedno auto u kraje silnice hoří, druhé skončilo v příkopu */const o=Math.max(.6,w.e.w/2-1.15),x=w.p[0]+w.nx*o-w.ux*7,z=w.p[1]+w.nz*o-w.uz*7,h=vrak(x,z,f0+rn(-.25,.35),[[1,rn(-.4,.4),rn(11,14)]]),v=vrak(w.x,w.z,f0+rn(.5,1.1),[[1,rn(-.5,.5),rn(8,12)],[-1,rn(-.5,.5),rn(5,8)]]);
    clovek(x-w.ux*9+w.nx*2.2,z-w.uz*9+w.nz*2.2,'m');clovek(x-w.ux*10+w.nx*3.2,z-w.uz*10+w.nz*3.2,'z');const A=ZASAH.vznit(h,.4,true);m={typ,n:'Nehoda – hoří auto, druhé je v příkopu',a:A,v,h,zak:4500,bon:3500,lim:110+w.L/9,t:0}}
  else{const v=vrak(w.x,w.z,f0+(Math.random()<.5?1:-1)*rn(.5,1.2)+(Math.random()<.25?Math.PI:0),[[1,rn(-.5,.5),rn(4,8)]]);clovek(w.p[0]+w.nx*(w.e.w/2+1)-w.ux*5,w.p[1]+w.nz*(w.e.w/2+1)-w.uz*5,Math.random()<.5?'m':'z');m={typ:'vypros',n:'Auto skončilo v příkopu – vytáhni ho',v,zak:2500,bon:2000,lim:80+w.L/9,t:0}}
  toast(`Výjezd! ${m.n}. Trasa je na mapě modře`,5200);return m};
function uklid(hned){R=null;lanoKresli();for(const v of V.slice()){if(P.vuz===v)continue;if(hned||HY(v.x-P.x,v.z-P.z)>70&&!ZASAH.zaber(v.x,v.z)||HY(v.x-P.x,v.z-P.z)>420){if(Z.a&&Z.a.auto===v)continue;PROVOZ.zrus(v);V.splice(V.indexOf(v),1)}}if(!V.length||hned){for(const g of L)scene.remove(g);L.length=0}}
function splneno(){const k=cena();pocet++;O.pridej(k);toast(`Výjezd splněný! Odměna ${cs(k)} Kč · na kontě máš ${O.kc()}`,5600);m=null;T=null;tm=rn(14,24);R=null}
O.zrus=t=>{if(!m)return;m=null;T=null;R=null;tm=12;if(t)toast(t,3600)};
/* oheň skončil: ok = uhašený, hr = hasil hráč */
O.oheN=(a,ok)=>{if(m&&m.a===a){if(ok&&a.hr){if(m.v){toast('Oheň je uhašený! Teď vytáhni druhé auto z příkopu – zajeď k němu a zapni lano',5200);m.a=null;m.n='Vytáhni auto z příkopu';tT=0;return true}splneno();return true}if(m.v&&V.includes(m.v)){m.a=null;m.n='Vytáhni auto z příkopu';return false}O.zrus();return false}
  if(ok&&a.hr){const k=a.auto?2500:3500;O.pridej(k);toast(`Uhašeno! Odměna ${cs(k)} Kč · na kontě máš ${O.kc()}`,4600);return true}return false};
/* ---------- lano ---------- */
const konce=v=>{const s=Math.sin(v.face),c=Math.cos(v.face),l=v.d.len/2-.05;return[[v.x+s*l,v.z+c*l,1],[v.x-s*l,v.z-c*l,-1]]};
const nejb=(v,w)=>{let b=null;for(const a of konce(v))for(const q of konce(w)){const d=HY(a[0]-q[0],a[1]-q[1]);if(!b||d<b[0])b=[d,a[2],q[2]]}return b};
const dosah=()=>{if(!vAute()||!m||!m.v||m.a&&Z.a===m.a)return null;const b=nejb(C.v,m.v);return b[0]<11?b:null};
/* F (tlačítko) u auta v příkopu = zapnout nebo odepnout lano */
O.akce=()=>{if(!vAute())return false;if(R){R=null;lanoKresli();toast('Lano odepnuté');return true}const b=dosah();if(!b)return false;if(Math.abs(C.v.v)>3){toast('Nejdřív zastav');return true}R={v:m.v,a:b[1],b:b[2],l:clamp(b[0],3.2,9)};C.v.vF=false;toast('Lano drží – rozjeď se pomalu po silnici a auto vytáhni',4200);return true};
O.popis=()=>R?'Odepnout':dosah()?'Lano':null;
let LM=null;function lanoKresli(){if(!R){if(LM)LM.visible=false;return}if(!LM){const g=new THREE.CylinderGeometry(.035,.035,1,6);g.rotateX(Math.PI/2);LM=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xe8b71c}));LM.frustumCulled=false;scene.add(LM)}
  const A=konce(C.v)[R.a>0?0:1],B=konce(R.v)[R.b>0?0:1],ya=C.v.y+.75,yb=R.v.y+.45,l=HY(B[0]-A[0],yb-ya,B[1]-A[1])||1;LM.visible=true;LM.position.set((A[0]+B[0])/2,(ya+yb)/2,(A[1]+B[1])/2);LM.rotation.set(-Math.atan2(yb-ya,HY(B[0]-A[0],B[1]-A[1])),Math.atan2(B[0]-A[0],B[1]-A[1]),0,'YXZ');LM.scale.set(1,1,l)}
function tah(dt){if(!R)return;const v=C.v,w=R.v;if(!VOZY.includes(w)||!vAute()){R=null;lanoKresli();return}const A=konce(v)[R.a>0?0:1],B=konce(w)[R.b>0?0:1],dx=A[0]-B[0],dz=A[1]-B[1],d=HY(dx,dz);
  if(d>R.l+6){R=null;lanoKresli();toast('Lano prasklo – zkus to pomaleji');return}
  if(d>R.l){/* vrak jde za hákem jako vlečka, hasičské auto to brzdí */const k=(d-R.l)/d,hx=B[0]+dx*k,hz=B[1]+dz*k,cx=hx-w.x,cz=hz-w.z,l=HY(cx,cz)||1,h=w.d.len/2;let q={x:hx-cx/l*h,z:hz-cz/l*h};const x0=q.x,z0=q.z;pushOut(q,.8);const f=Math.atan2(cx,cz)+(R.b>0?0:Math.PI);w.face+=Math.atan2(Math.sin(f-w.face),Math.cos(f-w.face))*Math.min(1,dt*14);w.x=q.x;w.z=q.z;w.vx=w.vz=w.v=0;w.usad();const od=PROVOZ.voz(w.x,w.z)?.5:1.5,br=Math.max(0,1-od*dt);v.vx*=br;v.vz*=br;
    if(HY(q.x-x0,q.z-z0)>.05){v.vx*=.9;v.vz*=.9}if(Math.random()<dt*14&&!PROVOZ.voz(w.x,w.z))JZH.PRC.add(w.x+rn(-.8,.8),w.y+.2,w.z+rn(-.8,.8),rn(-.4,.4),.6,rn(-.4,.4),1.4,.4,1.9,.28,LETO?[.5,.42,.3]:[.93,.95,1])}
  lanoKresli();if(m&&m.v===w&&PROVOZ.voz(w.x,w.z)&&konce(w).every(p=>PROVOZ.voz(p[0],p[1])||HY(p[0]-w.x,p[1]-w.z)<w.d.len*.2)){R=null;lanoKresli();splneno()}}
/* ---------- okénko nahoře ---------- */
const box=(()=>{const d=document.createElement('div');d.id='vyjezd';d.style.cssText='position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:none;z-index:4;pointer-events:none;color:#fff;font-size:14px;text-align:center;border-radius:10px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,.45);min-width:210px;max-width:min(62vw,420px)';d.innerHTML='<div style="font-weight:700;padding:5px 14px;background:#b3201a"></div><div style="background:rgba(0,0,0,.72);padding:5px 12px 7px"></div>';document.body.appendChild(d);return d})(),[b1,b2]=box.children;
let hT=0;function okno(dt){hT-=dt;if(hT>0)return;hT=.2;if(!vAute()){box.style.display='none';return}box.style.display='block';if(!m){b1.textContent='Hasiči Lidečko';b2.textContent=`Čekáš na výjezd · konto ${O.kc()}`;return}const c=cil(),d=c?HY(c.x-C.v.x,c.z-C.v.z):0,km=T&&T.L>d?T.L:d;b1.textContent=m.n;b2.textContent=`${d<60?'na místě':km<950?Math.round(km/10)*10+' m':(km/1000).toFixed(1).replace('.',',')+' km'} · odměna ${cs(cena())} Kč`}
/* rada uprostřed obrazovky */
O.rada=()=>{if(!m||!vAute())return'';const F=isTouch?'Tlačítko':'F =';if(R)return'Jeď pomalu dopředu, dokud auto nebude na silnici';if(m.a&&Z.a===m.a)return HY(m.a.x-C.v.x,m.a.z-C.v.z)<48?(isTouch?'Tlačítko Voda = hasit, miř otáčením pohledu':'Miř myší na oheň, levé tlačítko = voda'):'';if(m.v)return dosah()?(isTouch?'Tlačítko Lano = zapnout lano':'F = zapnout lano'):HY(m.v.x-C.v.x,m.v.z-C.v.z)<45?'Zastav na silnici zadkem nebo předkem blízko auta':'';return''};
/* ---------- mapa: trasa a cíl ---------- */
O.mapa=(x,q,W,dp)=>{const c=cil();if(!c||!(vAute()||!W))return;if(T&&T.length>1){x.beginPath();let i0=0,bd=1e9;for(let i=0;i<T.length;i++){const d=HY(T[i][0]-C.v.x,T[i][1]-C.v.z);if(d<bd){bd=d;i0=i}}for(let i=i0;i<T.length;i+=2){const p=q(T[i][0],T[i][1]);i===i0?x.moveTo(...p):x.lineTo(...p)}x.lineTo(...q(c.x,c.z));x.lineWidth=(W?5:4)*dp;x.lineCap=x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.8)';x.stroke();x.lineWidth=(W?3:2.4)*dp;x.strokeStyle='#1f7bff';x.stroke()}
  if(!(m.a&&Z.a===m.a)){let p=q(c.x,c.z);if(W){const d=HY(p[0]-W/2,p[1]-W/2),r=W/2-10;if(d>r)p=[W/2+(p[0]-W/2)/d*r,W/2+(p[1]-W/2)/d*r]}x.beginPath();x.arc(p[0],p[1],7*dp,0,7);x.fillStyle='#ffb400';x.fill();x.lineWidth=2*dp;x.strokeStyle='#fff';x.stroke();x.fillStyle='#3a2600';x.font=`900 ${10*dp}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText('!',p[0],p[1]+.5*dp);x.textBaseline='alphabetic'}};
/* ---------- každý snímek ---------- */
let tu=0;O.upd=dt=>{const je=C.st==='hrac';okno(dt);tah(dt);tu-=dt;if(tu<0){tu=1;if(!m)uklid(false)}
  const t=performance.now()/1000;L.forEach((g,i)=>{const u=g.userData,c=cil();if(HY(g.position.x-P.x,g.position.z-P.z)>170)return;g.rotation.y=Math.atan2(P.x-g.position.x,P.z-g.position.z);const mav=m&&i===0&&HY(g.position.x-P.x,g.position.z-P.z)<120;u.armR.rotation.x=mav?-2.75+Math.sin(t*7)*.35:0;u.armR.rotation.z=mav?.25*Math.sin(t*7):0;if(MODELY.pose)MODELY.pose(g,null)});
  if(je&&vAute()){if(!bylo){bylo=true;tm=Z.a?1.5:5;toast(`Jsi hasič! Výjezdy ti hlásí dispečink, za každý je odměna · konto ${O.kc()}`,4600)}
    if(!m){tm-=dt;if(tm<0){tm=6;const r=Math.random();O.nova(pocet%3===0?(r<.5?'dum':'nehoda'):r<.38?'dum':r<.7?'nehoda':'vypros')}}}
  else if(!je){bylo=false;if(m)O.zrus('Výjezd převzali kolegové')}
  if(m){m.t+=dt;if(m.v&&!VOZY.includes(m.v)||!m.v&&m.a&&Z.a!==m.a){O.zrus();return}tT-=dt;if(tT<0){tT=1.5;const c=cil();T=c&&vAute()?ZASAH.trasa(C.v.x,C.v.z,c.x,c.z):null}}};
O.reset=()=>{};
return O})();
