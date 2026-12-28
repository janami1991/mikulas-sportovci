/* Hra Jízda – zvířata: v lesích občas srnky, jeleni, stáda divočáků, vlci a medvěd (plaší se a utíkají), v létě krávy a ovce na loukách.
   Modely jsou v modely.js (X.zvire). Načítá se po provoz.js a před jizda.js. */
'use strict';
const ZVIRATA=(()=>{const O={},SK=O.skup=[],PI=Math.PI,HY=Math.hypot,Q=SVET.Q,rn=(a,b)=>a+Math.random()*(b-a),angd=a=>Math.atan2(Math.sin(a),Math.cos(a)),lesM=(x,z)=>SVET.les(Math.floor((x-SVET.X0)/10),Math.floor((z-SVET.Z0)/10));
/* chůze, útěk (m/s), na kolik metrů se lekne pěšího / vozidla, délka kroku (fáze na metr), úhel krku při pastvě, půlka délky a šířky, jak moc zabrzdí auto */
const D={srnka:{w:.9,u:10.5,p:26,a:42,f:3.4,g:2.15,l:.55,s:.16,m:.1},jelen:{w:1,u:10.5,p:34,a:50,f:2.1,g:2.0,l:.95,s:.26,m:.3},lan:{w:1,u:10.5,p:34,a:50,f:2.3,g:2.05,l:.85,s:.22,m:.22},divocak:{w:1.1,u:8.5,p:20,a:34,f:3.6,g:.62,l:.72,s:.25,m:.25},sele:{w:1.3,u:8,p:20,a:34,f:7,g:.6,l:.36,s:.12,m:.03},
  vlk:{w:1.5,u:9.5,p:32,a:46,f:3.4,g:.5,l:.62,s:.17,m:.12},medved:{w:1.1,u:7.5,p:16,a:34,f:2.5,g:.75,l:.95,s:.38,m:.5},krava:{w:.7,u:3.6,p:3.2,a:11,f:2,g:1.35,l:1.1,s:.42,m:.6},krava2:{w:.7,u:3.6,p:3.2,a:11,f:2,g:1.35,l:1.1,s:.42,m:.6},ovce:{w:.7,u:5,p:7,a:16,f:4.2,g:1.45,l:.52,s:.27,m:.2}};
O.D=D;
function zvire(k,x,z,mer){const m=MODELY.zvire(k),q={k,d:D[k],m,x,z,y:groundH(x,z),face:rn(0,6.28),v:0,cil:0,ph:rn(0,6),t:rn(0,4),st:'pase',g:0,mer:mer||1,sp:0};m.scale.setScalar(q.mer);m.rotation.order='YXZ';scene.add(m);return q}
/* kde může zvíře být: ne v domě, ve vodě, na silnici a u domů */
const volno=(x,z,d)=>x>SVET.X0+30&&x<SVET.X1-30&&z>SVET.Z0+30&&z<SVET.Z1-30&&!insideAny(x,z,d||1)&&!inWater(x,z,.6);
const PM=new THREE.Matrix4(),FR=new THREE.Frustum(),_v=new THREE.Vector3(),vidim=(x,z)=>FR.containsPoint(_v.set(x,groundH(x,z)+1,z));
const DRUHY=[['srnky',4,3],['jeleni',2.4,8],['divocaci',2.6,7],['vlci',1,9],['medved',.8,10]];   /* název, jak často, nejmenší les v okolí */
O.nova=(kde,co)=>{const c=[],n=(k,p,m)=>{for(let i=0;i<p;i++)c.push([k,m?m():rn(.94,1.06)])};
  if(co==='srnky'){n('srnka',2+Math.floor(rn(0,3)))}else if(co==='jeleni'){n('jelen',1);n('lan',2+Math.floor(rn(0,3)))}else if(co==='divocaci'){n('divocak',2+Math.floor(rn(0,3)),()=>rn(.85,1.12));n('sele',3+Math.floor(rn(0,4)))}else if(co==='vlci')n('vlk',2+Math.floor(rn(0,3)));else n('medved',1);
  const g={co,x:kde[0],z:kde[1],r:co==='medved'?1:5,cl:[],t:0,ut:0,vek:0,plan:rn(6,14)};for(const[k,m]of c){let x=g.x,z=g.z;for(let i=0;i<8;i++){const a=rn(0,6.28),r=rn(0,g.r+c.length*.5);x=g.x+Math.sin(a)*r;z=g.z+Math.cos(a)*r;if(volno(x,z)&&!onRoad(x,z)&&!g.cl.some(q=>HY(q.x-x,q.z-z)<1.3))break}g.cl.push(zvire(k,x,z,m))}SK.push(g);return g};
const zrus=g=>{for(const q of g.cl)scene.remove(q.m);const i=SK.indexOf(g);if(i>=0)SK.splice(i,1)};O.zrus=zrus;
/* divoká zvěř: jen u lesa, dál od domů, mimo pohled hráče (za jízdy spíš před ním) */
function zkusNovou(){const v=P.vuz,rych=v?HY(v.vx||0,v.vz||0):0;if(v&&v.druh==='letadlo'&&!v.zem)return false;for(let k=0;k<14;k++){const a=rych>6?P.face+rn(-.9,.9):rn(0,6.28),r=rych>6?rn(110,200):rn(55,130),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;let n=0,vn=lesM(x,z)>0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(lesM(x+i*10,z+j*10)>3)n++;if(n<3||!volno(x,z,2)||onRoad(x,z)||insideAny(x,z,38)||nejS(x,z)<9)continue;if(vn&&Math.random()<.65)continue;if(!vn&&r<125&&vidim(x,z)||vn&&r<75&&vidim(x,z))continue;
    let s=0;const L=DRUHY.filter(d=>n>=d[2]);for(const d of L)s+=d[1];s*=Math.random();for(const d of L)if((s-=d[1])<=0){O.nova([x,z],d[0]);return true}}return false}
const nejS=(x,z)=>{const q=ZASAH.nejHrana?ZASAH.nejHrana(x,z,30):null;return q?q.d:99};
/* pastviny: střed, poloměr, druh, počet */
const PAST=O.past=LETO?[[640,1770,42,'krava',9],[690,2445,36,'ovce',14],[455,450,34,'ovce',12],[-65,2315,38,'krava',8],[-1135,75,40,'krava',9],[-672,-2235,34,'krava',8],[-2365,2360,42,'ovce',14]]:[];
function pastviny(){for(const p of PAST){const d=HY(p[0]-P.x,p[1]-P.z);if(!p.g&&d<340){const g={past:p,x:p[0],z:p[1],r:p[2],cl:[],t:0,ut:0,vek:0,plan:0};for(let i=0;i<Math.ceil(p[4]*(Q===0?.6:1));i++)for(let k=0;k<20;k++){const a=rn(0,6.28),r=Math.sqrt(Math.random())*p[2],x=p[0]+Math.sin(a)*r,z=p[1]+Math.cos(a)*r;if(!volno(x,z,3)||onRoad(x,z)||g.cl.some(q=>HY(q.x-x,q.z-z)<3))continue;g.cl.push(zvire(p[3]==='krava'?Math.random()<.68?'krava':'krava2':p[3],x,z,rn(.92,1.05)));break}SK.push(g);p.g=g}else if(p.g&&d>420){zrus(p.g);p.g=null}}}
/* směr útěku: od nebezpečí, volnou cestou, zvěř nejraději do lesa */
const kam=(q,a,g)=>{let b=a,bs=-9;for(const o of[0,.4,-.4,.9,-.9,1.5,-1.5]){const s=Math.sin(a+o),c=Math.cos(a+o);if(!volno(q.x+s*4,q.z+c*4)||!volno(q.x+s*9,q.z+c*9))continue;let h=-Math.abs(o);if(g.past)h-=Math.max(0,HY(q.x+s*9-g.x,q.z+c*9-g.z)-g.r-6)*.3;else if(lesM(q.x+s*25,q.z+c*25)>3)h+=.8;if(h>bs){bs=h;b=a+o}}return b};
function lekni(g,x,z,t){g.ut=Math.max(g.ut,t);for(const q of g.cl){const d=HY(q.x-x,q.z-z);if(g.past&&d>16)continue;q.st='uteka';q.t=rn(.7,1.2)*t;q.az=kam(q,Math.atan2(q.x-x,q.z-z)+rn(-.3,.3),g);q.ko=rn(.4,.9)}}
O.lekni=lekni;
function skupina(g,dt){g.vek+=dt;g.t-=dt;const dp=HY(P.x-g.x,P.z-g.z),L=g.cl;
  if(g.t<0&&dp<260){g.t=.22;let st=null;for(const q of L){const d=q.d;if(!P.vuz){const r=HY(P.x-q.x,P.z-q.z);if(r<d.p*(P.v>3.4?1.35:P.v<.3?.6:1)){st=[P.x,P.z,r];break}}for(const v of VOZY){const vv=HY(v.vx||0,v.vz||0);if(vv<1.5&&v!==P.vuz||Math.abs(v.x-q.x)>70||Math.abs(v.z-q.z)>70||v.druh==='letadlo'&&v.y>q.y+45)continue;const r=HY(v.x-q.x,v.z-q.z);if(r<d.a*(vv<4?.55:1)*(v.druh==='kolo'?.6:1)&&(!g.past||r<d.a)){st=[v.x,v.z,r];break}}if(st)break}
    if(st){if(g.co==='medved'&&!P.vuz&&!g.stal&&st[2]>7){g.stal=1;const q=L[0];q.st='kouka';q.t=3.2;if(!g.hl){g.hl=1}}else if(!(g.co==='medved'&&L[0].st==='kouka'&&st[2]>7))lekni(g,st[0],st[1],g.past?rn(1.4,2.4):rn(5,8))}}
  g.ut=Math.max(0,g.ut-dt);
  /* klid: skupina se občas kousek posune */if(!g.past){let x=0,z=0;for(const q of L){x+=q.x;z+=q.z}g.x+=(x/L.length-g.x)*Math.min(1,dt*(g.ut>0?4:.1));g.z+=(z/L.length-g.z)*Math.min(1,dt*(g.ut>0?4:.1));g.plan-=dt;if(g.plan<0&&!g.ut){g.plan=rn(9,20);for(let k=0;k<8;k++){const a=rn(0,6.28),r=rn(9,22),X=g.x+Math.sin(a)*r,Z=g.z+Math.cos(a)*r;if(volno(X,Z,3)&&!onRoad(X,Z)&&nejS(X,Z)>7&&(k>5||!lesM(X,Z))){g.x=X;g.z=Z;for(const q of L)if(q.st!=='uteka')q.t=Math.min(q.t,rn(0,3));break}}}}
  for(const q of L)jedno(q,g,dt)}
function jedno(q,g,dt){const d=q.d,r=HY(P.x-q.x,P.z-q.z);q.m.visible=r<(Q===2?330:220);if(r>380)return;q.t-=dt;let vc=0,gc=0,vz=0;
  if(q.st==='uteka'){vc=d.u;q.ko-=dt;if(q.ko<0){q.ko=rn(.4,.8);q.az=kam(q,q.az,g)}q.face+=angd(q.az-q.face)*Math.min(1,dt*5);if(q.t<0){q.st='stoji';q.t=rn(1,3)}}
  else if(q.st==='jde'){vc=d.w;const dx=q.cx-q.x,dz=q.cz-q.z;if(dx*dx+dz*dz<.5||q.t<0){q.st='pase';q.t=rn(4,14)}else q.face+=angd(Math.atan2(dx,dz)-q.face)*Math.min(1,dt*1.8)}
  else if(q.st==='pase'){gc=1;if(q.t<0){if(Math.random()<.45){q.st='stoji';q.t=rn(1.5,4)}else{for(let k=0;k<6;k++){const R=g.past?g.r:g.r+L0(g)*.5,a=rn(0,6.28),l=Math.sqrt(Math.random())*R,X=g.past?q.x+rn(-7,7):g.x+Math.sin(a)*l,Z=g.past?q.z+rn(-7,7):g.z+Math.cos(a)*l;if(!volno(X,Z,1.5)||onRoad(X,Z)||g.past&&HY(X-g.x,Z-g.z)>g.r||g.cl.some(w=>w!==q&&HY(w.x-X,w.z-Z)<d.l*2))continue;q.cx=X;q.cz=Z;q.st='jde';q.t=rn(6,14);break}if(q.st!=='jde')q.t=rn(3,8)}}}
  else if(q.st==='kouka'){vz=1;q.face+=angd(Math.atan2(P.x-q.x,P.z-q.z)-q.face)*Math.min(1,dt*2.5);if(q.t<0){lekni(g,P.x,P.z,5)}}
  else if(q.t<0){q.st='pase';q.t=rn(4,12)}
  q.v+=clamp(vc-q.v,-dt*6,dt*(vc>3?9:1.5));if(q.v>.02){let x=q.x+Math.sin(q.face)*q.v*dt,z=q.z+Math.cos(q.face)*q.v*dt;if(!volno(x,z,.4)){q.az=q.face+=rn(1.2,2);q.v*=.4;x=q.x;z=q.z}const p={x,z};if(q.st!=='uteka'){const x0=p.x,z0=p.z;pushOut(p,d.s);if(HY(p.x-x0,p.z-z0)>.02&&q.st==='jde')q.t=Math.min(q.t,.3)}q.x=p.x;q.z=p.z}
  /* rozestupy */for(const w of g.cl)if(w!==q){const dx=q.x-w.x,dz=q.z-w.z,l=HY(dx,dz),m=(d.l+w.d.l)*.75;if(l<m&&l>.01){const k=(m-l)*Math.min(.5,dt*3);q.x+=dx/l*k;q.z+=dz/l*k}}
  /* vozidla: zvíře odskočí, auto dostane ránu; hráč pěší jím neprojde */if(r<60){for(const v of VOZY){if(Math.abs(v.x-q.x)>7||Math.abs(v.z-q.z)>7||v.y>q.y+3)continue;const s=Math.sin(v.face),c=Math.cos(v.face),dx=q.x-v.x,dz=q.z-v.z,f=dx*s+dz*c,b=-dx*c+dz*s,W=v.d.W/2+d.s+.05,H=v.d.len/2+d.s+.05;if(Math.abs(f)>H||Math.abs(b)>W)continue;const vv=HY(v.vx||0,v.vz||0),o=(W-Math.abs(b)+.05)*(b<0?-1:1);if(vv>4&&!(q.ra>0)&&v.druh!=='letadlo'){q.ra=1.5;const k=1-d.m*.7;v.vx*=k;v.vz*=k;v.bum=Math.max(v.bum||0,2+d.m*10);if(typeof NEHODY!=='undefined'&&NEHODY.zasah&&d.m>.15&&vv>9)NEHODY.zasah(v,v.x+s*v.d.len/2,v.z+c*v.d.len/2,s,c,vv*d.m*.9,'zed');q.sp=.55}q.x+=-c*o;q.z+=s*o;if(q.st!=='uteka'&&vv>.5)lekni(g,v.x,v.z,3)}
    if(!P.vuz&&!P.pad&&r<d.l*.8+.3&&r>.01){const k=d.l*.8+.3-r;P.x+=(P.x-q.x)/r*k;P.z+=(P.z-q.z)/r*k}}
  if(q.ra>0)q.ra-=dt;if(q.sp>0)q.sp-=dt;
  /* pohyb: krok (do kříže), klus, cval s houpáním; sklon podle terénu */q.y=groundH(q.x,q.z);q.g+=(gc-q.g)*Math.min(1,dt*2.2);q.vst=(q.vst||0)+(vz-(q.vst||0))*Math.min(1,dt*2.2);const S=Math.sin(q.face),C=Math.cos(q.face),e=d.l*.8,u=q.m.userData,cv=clamp((q.v-3)/2,0,1);q.ph+=q.v*dt*d.f*(1-cv*.45);const a=q.v<.04?0:.26+.12*Math.min(1,q.v)+cv*.42,s1=Math.sin(q.ph)*a,s2=Math.sin(q.ph+PI)*a,s3=Math.sin(q.ph+PI+.5)*a,s4=Math.sin(q.ph+.45)*a,l=u.legs;
  l[0].rotation.x=s1;l[1].rotation.x=s2*(1-cv)+s4*cv;l[2].rotation.x=s2*(1-cv)+s3*cv;l[3].rotation.x=s1*(1-cv)+(s3+.12*a)*cv;
  const pr=q.st==='pase'?Math.sin(performance.now()/420+q.ph)*.05:0;if(u.krk===u.head)u.head.rotation.x=q.g*d.g+pr;else u.krk.rotation.x=q.g*(d.g+pr)-(q.st==='stoji'?.06:0)+cv*.18*Math.sin(q.ph)-q.vst*.1;
  const tm=performance.now()/1000+q.ph;u.tail.rotation.z=Math.sin(tm*(g.past?2.1:3))*(g.past?.32:.12);if(q.v>4&&(q.k==='srnka'||q.k==='lan'))u.tail.rotation.x=1.6;
  const hop=cv*Math.max(0,Math.sin(q.ph))*(q.k==='srnka'?.42:.16)*q.mer+(q.sp>0?Math.sin(q.sp/.55*PI)*.5:0),pit=-Math.atan2(groundH(q.x+S*e,q.z+C*e)-groundH(q.x-S*e,q.z-C*e),2*e)+cv*Math.cos(q.ph)*.1;
  /* medvěd se postaví na zadní */const st=q.vst*1.12;q.m.position.set(q.x-S*st*.42,q.y+hop+st*.34,q.z-C*st*.42);q.m.rotation.set(pit-st,q.face,q.sp>0?Math.sin(q.sp/.55*PI)*.5:0);if(st>.05){l[2].rotation.x+=st*.95;l[3].rotation.x+=st*.95;l[0].rotation.x+=st*.45;l[1].rotation.x+=st*.5;u.krk.rotation.x+=st*.75}}
const L0=g=>g.cl.length;
let tn=rn(12,25),tp=0;
O.upd=dt=>{PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM);tp-=dt;if(tp<0){tp=.8;pastviny();for(const g of SK.slice()){if(g.past)continue;const d=HY(g.x-P.x,g.z-P.z);if(d>300||g.vek>150&&d>70&&!g.cl.some(q=>vidim(q.x,q.z)))zrus(g)}}
  tn-=dt;if(tn<0){const n=SK.filter(g=>!g.past).length;tn=n<(Q?2:1)&&zkusNovou()?rn(35,80):4}for(const g of SK)skupina(g,dt)};
O.reset=()=>{for(const g of SK.slice())zrus(g);for(const p of PAST)p.g=null;tn=rn(6,15)};
return O})();
