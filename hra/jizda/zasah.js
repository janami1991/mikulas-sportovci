/* Hra Jízda – policie a hasiči.
   Policie: rychlost nad 80 km/h (déle než chvilku) nebo ohrožení lidí → vyjede policejní auto, při dalších přestupcích druhé. Jede po silnicích skutečnou fyzikou,
   hráč může ujet (dost daleko a z dohledu), nebo ho zastaví a dá pokutu.
   Hasiči: občas začne hořet dům, Tatra ze zbrojnice č. p. 32 vyjede, uhasí a zacouvá zpátky. Auto si může vzít i hráč (F = voda).
   Načítá se po provoz.js a před jizda.js. */
'use strict';
const ZASAH=(()=>{const O={},PI=Math.PI,SA=PROVOZ.SA,angd=a=>Math.atan2(Math.sin(a),Math.cos(a)),rn=(a,b)=>a+Math.random()*(b-a),HY=Math.hypot;
/* ===================== TRASA PO SILNICÍCH ===================== */
const promit=(e,x,z)=>{let b=1e9,s=0;for(let i=1;i<e.p.length;i++){const a=e.p[i-1],c=e.p[i],l=e.cu[i]-e.cu[i-1]||1e-6,t=clamp(((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/l,0,l),d=HY(a[0]+(c[0]-a[0])*t/l-x,a[1]+(c[1]-a[1])*t/l-z);if(d<b){b=d;s=e.cu[i-1]+t}}return[b,s]};
function nejHrana(x,z,R){let b=null,bd=R||400;const gx=Math.floor(x/100),gz=Math.floor(z/100);for(let r=1;r<=4;r+=1){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const e of SA.G.get((gx+i)+','+(gz+j))||[]){const[d,s]=promit(e,x,z);if(d<bd){bd=d;b={e,s,d}}}if(b&&bd<r*100-50)break}return b}
/* nejkratší cesta z místa na místo: body osy po cca 3 m posunuté do pravého pruhu, [x,z,ux,uz] */
function trasa(x0,z0,x1,z1,pruh){const A=nejHrana(x0,z0),B=nejHrana(x1,z1);if(!A||!B)return null;const D=new Map(),Q=[],put=(n,d,pr)=>{const o=D.get(n);if(o&&o.d<=d)return;D.set(n,{d,pr});let i=Q.length;Q.push([d,n]);while(i){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},vem=()=>{const t=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let k=2*i+1;if(k>=Q.length)break;if(k+1<Q.length&&Q[k+1][0]<Q[k][0])k++;if(Q[k][0]>=Q[i][0])break;[Q[k],Q[i]]=[Q[i],Q[k]];i=k}}return t};
  const us=[];if(A.e===B.e)us.push({e:A.e,a:A.s,b:B.s,L:Math.abs(A.s-B.s)});
  put(A.e.a,A.s,null);put(A.e.b,A.e.L-A.s,null);let nej=us.length?us[0].L:1e9,kon=null;const W=e=>e.t==='primary'||e.t==='tertiary'?1:1.15;
  for(let g=0;Q.length&&g<20000;g++){const[d,n]=vem();if(d>nej)break;const o=D.get(n);if(d>o.d)continue;if(n===B.e.a&&d+B.s<nej){nej=d+B.s;kon=[n,1]}if(n===B.e.b&&d+B.e.L-B.s<nej){nej=d+B.e.L-B.s;kon=[n,-1]}for(const e of n.e){const m=e.a===n?e.b:e.a;put(m,d+e.L*W(e),[n,e])}}
  const S=[];if(kon){let n=kon[0];const L=[];for(;;){const o=D.get(n);if(!o.pr)break;L.push([o.pr[1],o.pr[0]===o.pr[1].a?1:-1]);n=o.pr[0]}L.reverse();S.push(n===A.e.a&&!(n===A.e.b&&A.s>A.e.L/2)?[A.e,A.s,0]:[A.e,A.s,A.e.L]);for(const[e,d]of L)S.push(d>0?[e,0,e.L]:[e,e.L,0]);S.push(kon[1]>0?[B.e,0,B.s]:[B.e,B.e.L,B.s])}else if(us.length)S.push([A.e,A.s,B.s]);else return null;
  const P=[];for(const[e,a,b]of S){const d=b>=a?1:-1,l=Math.abs(b-a),n=Math.max(1,Math.ceil(l/3));if(l<.05)continue;const o=pruh===undefined?PROVOZ.off(e):pruh;for(let i=P.length?1:0;i<=n;i++){const s=a+(b-a)*i/n,p=PROVOZ.at(e,d>0?s:e.L-s,d);P.push([p[0]-p[3]*o,p[1]+p[2]*o,p[2],p[3]])}}
  if(P.length<2)return null;/* zaoblení rohů */for(let k=0;k<3;k++)for(let i=1;i<P.length-1;i++){P[i][0]=(P[i-1][0]+2*P[i][0]+P[i+1][0])/4;P[i][1]=(P[i-1][1]+2*P[i][1]+P[i+1][1])/4}P.L=nej;return P}
O.trasa=trasa;
/* ===================== MAJÁKY ===================== */
const zas=[];   /* vozidla s majákem, kterým se ostatní vyhýbají */
O.blizkoMajak=v=>{for(const m of zas)if(m!==v&&m.u.maj.on&&Math.abs(m.x-v.x)<55&&Math.abs(m.z-v.z)<55&&HY(m.vx,m.vz)>2)return true;return false};O.maj=v=>!!v.u.maj;
O.pujc=v=>{const i=POL.indexOf(v);if(i>=0)POL.splice(i,1);v.npc=false;v.ai=null;v.hon=null;v.jede=null;v.havar=0;v.spi=false;v.u.maj.set(true);if(v===CAS.v)CAS.st='hrac'};
/* ===================== POLICIE ===================== */
const POL=O.pol=[],H=O.H={st:0,duv:{},max:0,ztr:0,cas:0,klid:0,stoj:0,ohr:0,pok:0,rt:0};
const ZAST=6,LIM=80/3.6,NAZ={r:'rychlá jízda',o:'ohrožení lidí',u:'ujíždění policii'};
const box=(()=>{const d=document.createElement('div');d.id='pol';d.style.cssText='position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:none;z-index:5;pointer-events:none;color:#fff;font-size:14px;text-align:center;border-radius:10px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,.45);min-width:190px';d.innerHTML='<div style="font-weight:700;letter-spacing:2px;padding:5px 14px;background:#1b3f94"></div><div style="background:rgba(0,0,0,.72);padding:5px 12px 7px"></div><div style="height:4px;background:#333"><i style="display:block;height:4px;background:#ffd34d;width:0"></i></div>';document.body.appendChild(d);return d})(),[bA,bB,bC]=box.children;
const vozH=()=>P.vuz&&P.vuz.druh!=='letadlo'?P.vuz:null,kde=()=>P.vuz||P;
/* přímá viditelnost (domy v cestě) */
const vidi=(x,z,X,Z)=>{const l=HY(X-x,Z-z),n=Math.ceil(l/5);for(let i=1;i<n;i++)if(insideAny(x+(X-x)*i/n,z+(Z-z)*i/n,-.2))return false;return true};
const zaber=(x,z)=>{_z.set(x,SVET.gz(x,z)+1,z).project(camera);return _z.z<1&&Math.abs(_z.x)<1.1&&Math.abs(_z.y)<1.2},_z=new THREE.Vector3();
function prestupek(d){if(H.klid>0||P.pad)return;const n=!H.st;H.duv[d]=(H.duv[d]||0)+1;if(n){H.st=1;H.ztr=0;H.cas=0;H.stoj=0;H.rt=.1;toast('Policie! Zastav, nebo zkus ujet',2600)}}
O.ohrozeni=v=>{if(CAS.v===v&&POZ.a&&v.u.maj.on)return;const t=performance.now();if(t-(H.tO||0)<600)return;H.tO=t;H.ohr+=Math.abs(v.v)>4?1:.4;if(H.ohr>=1.9||H.st&&H.ohr>=1){H.ohr=0;prestupek('o')}};
/* policejní auto vznikne na silnici mimo záběr */
function novaPol(){const h=kde(),L=[];for(let k=0;k<60;k++){const a=rn(0,6.283),r=rn(80,150)+(k>30?90:0),q=nejHrana(h.x+Math.sin(a)*r,h.z+Math.cos(a)*r,70);if(!q||q.e.t==='service'||q.e.L<14)continue;const p=PROVOZ.at(q.e,q.s,1),d=HY(p[0]-h.x,p[1]-h.z);if(d<70||d>300||zaber(p[0],p[1])&&d<190&&vidi(h.x,h.z,p[0],p[1])||VOZY.some(v=>HY(v.x-p[0],v.z-p[1])<12)||insideAny(p[0],p[1],1.2)||SVET.objs===undefined)continue;const t=trasa(p[0],p[1],h.x,h.z);if(!t||t.L>620)continue;L.push([t.L,t,q]);if(L.length>5)break}
  if(!L.length)return null;L.sort((a,b)=>a[0]-b[0]);const t=L[0][1],q=L[0][2],p=t[0],v=new Vuz('policie',PROVOZ.model('policie'),p[0],p[1],Math.atan2(t[1][0]-p[0],t[1][1]-p[1]),{npc:true});v.ridic='npc';v.spi=false;{const w=q.e.t==='primary'?clamp(HY(h.vx||0,h.vz||0),9,27):9;v.vx=Math.sin(v.face)*w;v.vz=Math.cos(v.face)*w;v.v=w}v.hon={T:t,i:0,t:rn(.6,1.1),stuck:0,zpet:0};v.u.maj.set(true);POL.push(v);zas.push(v);return v}
const zrusPol=v=>{let i=POL.indexOf(v);if(i>=0)POL.splice(i,1);i=zas.indexOf(v);if(i>=0)zas.splice(i,1);PROVOZ.zrus(v)};
/* řízení podle bodů trasy: zatočení a plyn/brzda pro Vuz.fyz */
function ridPo(v,T,h,dt,vmax,vse){const s=Math.sin(v.face),c=Math.cos(v.face),d=v.d;let i=h.i,bd=1e9,bi=i;for(let k=Math.max(0,i-2);k<Math.min(T.length,i+14);k++){const q=HY(T[k][0]-v.x,T[k][1]-v.z);if(q<bd){bd=q;bi=k}}h.i=bi;
  const lk=clamp(3.5+Math.abs(v.v)*.5,5,17);let j=bi,l=0;while(j<T.length-1&&l<lk){l+=HY(T[j+1][0]-T[j][0],T[j+1][1]-T[j][1]);j++}let X=T[j][0],Z=T[j][1];
  /* vyhnutí pomalému autu vpředu */for(const q of VOZY){if(q===v||q===P.vuz&&!vse)continue;const ax=q.x-v.x,az=q.z-v.z,f=ax*s+az*c,r=-ax*c+az*s;if(f>1&&f<9+Math.abs(v.v)*1.1&&Math.abs(r)<2.1&&q.v<Math.abs(v.v)){const bk=r>-.4?[-1,1]:[1,-1];let k=0;for(const w of bk){const px=q.x-c*w*2.7,pz=q.z+s*w*2.7;if(onRoad(px,pz)&&!inWater(px,pz,.5)){k=w;break}}if(k){X+=-c*k*2.7;Z+=s*k*2.7;vmax=Math.min(vmax,Math.max(5,Math.abs(q.v)+6+f*.4))}else vmax=Math.min(vmax,Math.max(0,Math.abs(q.v)+(f-q.d.len/2-v.d.len/2-1.5)*.7));break}}
  const dx=X-v.x,dz=Z-v.z,df=dx*s+dz*c,dr=-dx*c+dz*s,ld=HY(df,dr)||1,st=Math.atan2(2*d.L*dr/ld,ld),mu=povrch(v.x,v.z)[0],lim=mu*GRAV*(d.L>3.5?1.02:1.42),mx=Math.min(d.st,Math.atan(d.L*v.bok(mu,v.v)*1.12/Math.max(1,v.v*v.v)));v.ovl.s=clamp(st/mx,-1,1)*(v.v<-.5?-1:1);
  /* rychlost podle zatáček před autem */let vm=vmax;l=0;for(let k=bi+1;k<T.length-2&&l<8+v.v*2.6;k++){l+=HY(T[k][0]-T[k-1][0],T[k][1]-T[k-1][1]);const a0=Math.atan2(T[k][0]-T[k-1][0],T[k][1]-T[k-1][1]),a1=Math.atan2(T[k+2][0]-T[k+1][0],T[k+2][1]-T[k+1][1]),w=Math.abs(angd(a1-a0)),len=HY(T[k+1][0]-T[k-1][0],T[k+1][1]-T[k-1][1])||3;if(w<.03)continue;const R=len/w,vz=Math.sqrt(lim*.62*R);vm=Math.min(vm,Math.sqrt(vz*vz+2*mu*6.2*Math.max(0,l-3)))}
  if(df<0)vm=Math.min(vm,5);const e=vm-v.v;v.ovl.g=e>.3?clamp(e*.5,.25,1):0;v.ovl.b=e<-.8?clamp(-e*.28,.15,1):0;v.ovl.h=0;return bd}
function polJed(v,dt){const h=v.hon,c=kde(),d=HY(c.x-v.x,c.z-v.z),pv=Math.abs(P.vuz?HY(P.vuz.vx||0,P.vuz.vz||0):0),o=v.ovl;v.havar=0;h.t-=dt;
  if(h.t<0){h.t=d<70?.45:1.1;h.vid=d<120&&vidi(v.x,v.z,c.x,c.z);const nh=nejHrana(c.x,c.z,60);h.mimo=!nh||nh.d>nh.e.w/2+4;const T=trasa(v.x,v.z,c.x,c.z);h.pr=d<38&&h.vid||T&&d<60&&h.vid&&T.L>d*1.8||!T;if(T){/* začít bodem před autem */h.T=T;h.i=0}if(T&&(h.mimo||h.pr)&&d<70){T.push([c.x,c.z,0,1])}}
  /* zaseknuté: couvnout, nebo přesadit, když není vidět */if(Math.abs(v.v)<.8&&d>11)h.stuck+=dt;else h.stuck=Math.max(0,h.stuck-dt*2);
  if(h.zpet>0){h.zpet-=dt;o.g=-1;o.b=0;o.h=0;o.s=h.zs;if(h.zpet<=0)h.t=0}
  else if(h.stuck>1.4){h.stuck=0;h.nz=(h.nz||0)+1;h.zpet=1.3;h.zs=Math.random()<.5?-1:1;if(h.nz>2&&d>45&&!zaber(v.x,v.z)){zrusPol(v);return}}
  else{let vm=Math.min(38,Math.max(26,pv+12));const od=(P.vuz?P.vuz.d.len/2:.4)+v.d.len/2;if(d<45)vm=Math.min(vm,pv*.93+Math.sqrt(2*2.8*Math.max(0,d-od-(P.vuz?3.6:4))));
    if(h.pr&&d<60){const T=[[v.x,v.z],[(v.x+c.x)/2,(v.z+c.z)/2],[c.x,c.z]];const g={i:0};ridPo(v,T,g,dt,vm)}else if(h.T){const b=ridPo(v,h.T,h,dt,vm);if(b>14)h.t=Math.min(h.t,.05)}
    if(d<od+4.2&&pv<1.5){o.g=0;o.b=1}}
  let r=dt;while(r>1e-5){const s=Math.min(r,1/50);r-=s;v.fyz(s)}}
/* odjezd po zákroku nebo ztrátě: klidně pryč po silnici */
function polPryc(v,dt){const h=v.hon;if(!h.od){h.od=true;h.odT=0;v.u.maj.set(false);let T=null;for(let k=0;k<6&&!T;k++){const a=rn(0,6.283);T=trasa(v.x,v.z,v.x+Math.sin(a)*520,v.z+Math.cos(a)*520)}h.T=T;h.i=0}h.odT+=dt;const d=HY(P.x-v.x,P.z-v.z);if(!h.T||h.i>=h.T.length-3||d>320||h.odT>20&&!zaber(v.x,v.z)&&d>60||h.odT>70){zrusPol(v);return}
  if(Math.abs(v.v)<.5)h.stuck+=dt;else h.stuck=Math.max(0,h.stuck-dt);if(h.stuck>2.2&&!(h.zpet>0)){h.stuck=0;h.zpet=1.6}if(h.zpet>0){h.zpet-=dt;v.ovl.g=-1;v.ovl.b=0;v.ovl.s=0}else ridPo(v,h.T,h,dt,11,1);v.havar=0;let r=dt;while(r>1e-5){const s=Math.min(r,1/50);r-=s;v.fyz(s)}}
function konec(ujel){const dv=Object.keys(H.duv).map(k=>NAZ[k]);if(ujel)toast('Ujel jsi policii',3200);H.st=0;H.duv={};H.max=0;H.ztr=0;H.cas=0;H.stoj=0;H.ohr=0;H.klid=ujel?6:14;H.nad=0;return dv}
function pokuta(){const r=H.duv.r?(H.max>130/3.6?10000:H.max>100/3.6?5000:2500):0,o=(H.duv.o||0)*3000,u=H.cas>25?5000:0,k=r+o+u,t=[r?`${NAZ.r} (${Math.round(H.max*3.6)} km/h)`:'',o?NAZ.o:'',u?NAZ.u:''].filter(Boolean).join(', ');H.pok+=k;konec(false);JZH.stuj=2.5;toast(`Zastavila tě policie – ${t}. Pokuta ${k.toLocaleString('cs-CZ')} Kč (celkem ${H.pok.toLocaleString('cs-CZ')} Kč)`,6500)}
function policie(dt){const v=vozH(),v0=v?HY(v.vx,v.vz):0;H.klid=Math.max(0,H.klid-dt);H.ohr=Math.max(0,H.ohr-dt*.12);
  const sluz=v&&v.u.maj&&(v===CAS.v&&POZ.a);   /* hasiči cestou k požáru smí */
  if(v&&!sluz&&v.druh!=='kolo'&&v0>LIM+.6&&onRoad(v.x,v.z)){H.nad=(H.nad||0)+dt;H.max=Math.max(H.max,v0);if(H.nad>1.3){H.nad=-6;prestupek('r')}}else H.nad=Math.min(H.nad||0,0)+(H.nad<0?dt:0);
  if(H.st){if(P.vuz&&P.vuz.druh==='letadlo'&&!P.vuz.zem){konec(true);return}
    H.cas+=dt;H.rt-=dt;const chci=(H.duv.r||0)+(H.duv.o||0)>=3||H.cas>40?2:1;if(H.rt<0){H.rt=1.6;if(POL.filter(q=>!q.hon.od).length<chci&&!(H.ztr>3))novaPol()}
    let md=1e9,vid=false;const c=kde();for(const q of POL){if(q.hon.od)continue;const d=HY(q.x-c.x,q.z-c.z);md=Math.min(md,d);if(d<120&&q.hon.vid)vid=true}
    if(H.cas>4){if(md>190||md>90&&!vid)H.ztr+=dt*(md>240?1.8:1);else H.ztr=Math.max(0,H.ztr-dt*2.5)}if(H.ztr>13){konec(true);return}
    if(H.cas>2&&md<(P.vuz?11:6)&&v0<1.7)H.stoj+=dt;else H.stoj=Math.max(0,H.stoj-dt*1.5);if(H.stoj>ZAST){pokuta();return}
    const bl=Math.floor(performance.now()/280)%2;box.style.display='block';bA.textContent='POLICIE';bA.style.background=bl?'#1b3f94':'#3f6fe0';bB.textContent=H.stoj>.2?`Zastavují tě… ${Math.ceil(ZAST-H.stoj)} s`:H.ztr>.5?'Ztrácejí tě z dohledu':md<1e8?`Zastav, nebo ujeď · ${Math.round(md)} m`:'Zastav, nebo ujeď';bC.firstChild.style.width=Math.min(100,(H.stoj>.2?H.stoj/ZAST:H.ztr/13)*100)+'%';bC.firstChild.style.background=H.stoj>.2?'#e0473a':'#ffd34d'}
  else box.style.display='none';
  for(const q of POL.slice()){if(H.st&&!q.hon.od)polJed(q,dt);else polPryc(q,dt)}
  document.getElementById('rN').style.color=v&&!sluz&&v0>LIM+.3?'#ff6a5a':''}
/* ===================== HASIČI ===================== */
const ZB=PAM.zbrojnice,CAS=O.CAS={v:null,st:'doma'},POZ=O.POZ={a:null,t:rn(70,120)};
/* stání v pravé garáži čelem ven */
const GX=(()=>{const A=ZB.A,B=ZB.B,l=HY(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-u[1],u[0]],s=(ZB.C[0]-A[0])*n[0]+(ZB.C[1]-A[1])*n[1]>0?-1:1,o=[n[0]*s,n[1]*s];return{x:A[0]+u[0]*ZB.x,z:A[1]+u[1]*ZB.x,o,f:Math.atan2(o[0],o[1])}})();   /* o = ven ze vrat */
const gar=d=>[GX.x+GX.o[0]*d,GX.z+GX.o[1]*d];
O.priprav=()=>{const p=gar(-3.25);CAS.v=new Vuz('hasici',PROVOZ.model('hasici'),p[0],p[1],GX.f);CAS.v.spi=true;CAS.st='doma';zas.push(CAS.v)};
/* jízda po čáře (bez smyků): T = body, sm = −1 couvání */
function koleje(v,dt,vmax,sm){const J=v.jede,T=J.T;if(!T.cu){T.cu=[0];for(let i=1;i<T.length;i++)T.cu.push(T.cu[i-1]+HY(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]))}const L=T.cu[T.length-1],bodT=s=>{s=clamp(s,0,L);let i=J.i||1;while(i>1&&T.cu[i-1]>s)i--;while(i<T.length-1&&T.cu[i]<s)i++;J.i=i;const f=(s-T.cu[i-1])/(T.cu[i]-T.cu[i-1]||1);return[T[i-1][0]+(T[i][0]-T[i-1][0])*f,T[i-1][1]+(T[i][1]-T[i-1][1])*f]};
  let vm=vmax;for(let l=2;l<8+J.v*2.4;l+=3){const a=bodT(J.s+l),b=bodT(J.s+l+3),c=bodT(J.s+l+6),w=Math.abs(angd(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])));if(J.s+l+6>L||w<.03)continue;const vz=Math.sqrt(3.2*3/w);vm=Math.min(vm,Math.sqrt(vz*vz+2*2.6*l))}vm=Math.min(vm,Math.sqrt(2*2.4*Math.max(0,L-J.s))+.25);
  /* auta, lidé a hráč v cestě */const s0=Math.sin(v.face)*sm,c0=Math.cos(v.face)*sm;let gap=1e9;const zk=(x,z,r)=>{const f=(x-v.x)*s0+(z-v.z)*c0,l=-(x-v.x)*c0+(z-v.z)*s0;if(f>0&&f<30&&Math.abs(l)<v.d.W/2+r+.2)gap=Math.min(gap,f-v.d.len/2-r)};J.ot=Math.max(0,(J.ot||0)-dt);const mz=sm>0&&HY(v.x-GX.x,v.z-GX.z)>30;for(const q of VOZY)if(q!==v&&HY(q.x-v.x,q.z-v.z)<34){const f=(q.x-v.x)*s0+(q.z-v.z)*c0,l=-(q.x-v.x)*c0+(q.z-v.z)*s0;if(mz&&f>-6&&f<26&&l>-2.4&&l<4.4&&Math.cos(q.face-v.face)>.2&&Math.abs(q.v)<9&&l+(J.o||0)*0>-1.2)J.ot=1.2;if(mz&&(J.o||0)>1.2&&l>1.7)continue;zk(q.x,q.z,1.0)}if(J.ot>0)vm=Math.min(vm,8.5);J.o=(J.o||0)+clamp((J.ot>0?2.5:0)-(J.o||0),-dt*1.4,dt*2.2);for(const q of PROVOZ.lide)zk(q.x,q.z,.4);if(!P.vuz)zk(P.x,P.z,.4);if(gap<1e8)vm=Math.min(vm,gap<2?0:Math.sqrt(2*3.4*(gap-2)));
  /* stojí-li něco v cestě dlouho, protáhne se */if(vm<.3){J.ce=(J.ce||0)+dt;if(J.ce>5)vm=2.5;if(J.ce>9)J.ce=0}else if(gap>6)J.ce=0;
  J.v+=clamp(vm-J.v,-dt*5,dt*2);J.v=Math.max(0,J.v);J.s+=J.v*dt;const a=bodT(J.s-v.d.L*.5),b=bodT(J.s+v.d.L*.5),tl=HY(b[0]-a[0],b[1]-a[1])||1,ox=(b[1]-a[1])/tl*(J.o||0),oz=-(b[0]-a[0])/tl*(J.o||0),x=(a[0]+b[0])/2+ox,z=(a[1]+b[1])/2+oz,f=J.s<.3&&J.f0!==undefined?J.f0:Math.atan2(b[0]-a[0],b[1]-a[1])+(sm<0?PI:0),of=v.face;v.face+=angd(f-v.face)*Math.min(1,dt*(3+J.v));v.x+=(x-v.x)*Math.min(1,dt*6+J.v*dt);v.z+=(z-v.z)*Math.min(1,dt*6+J.v*dt);v.v=J.v*sm;v.vx=Math.sin(v.face)*v.v;v.vz=Math.cos(v.face)*v.v;v.st=clamp(-angd(v.face-of)/Math.max(dt*Math.max(J.v,.5),1e-4)*v.d.L*sm,-.6,.6)*.5+(v.st||0)*.5;
  const S=v.sklon(),k=Math.min(1,dt*7);v.y=S.y;v.pit+=(S.p-v.pit)*k;v.rol+=(S.r-v.rol)*k;v.kresli(dt);return J.s>=L-.15}
const bez=(A,B,C,n)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,q=1-t;P.push([q*q*A[0]+2*q*t*B[0]+t*t*C[0],q*q*A[1]+2*q*t*B[1]+t*t*C[1]])}return P};
/* výjezd: z garáže obloukem na silnici ve směru trasy */
function vyjezd(v,cx,cz){const g=nejHrana(...gar(10),30);if(!g)return null;const q0=PROVOZ.at(g.e,g.s,1);let T=trasa(q0[0],q0[1],cx,cz);if(!T||T.length<6)return null;let i=0;while(i<T.length-2&&HY(T[i][0]-q0[0],T[i][1]-q0[1])<13)i++;const S=[v.x,v.z],A=gar(3.5),R=T[i],B=T[Math.max(0,i-1)],m=[(R[0]+B[0])/2,(R[1]+B[1])/2],dx=R[0]-T[i-1][0],dz=R[1]-T[i-1][1],l=HY(dx,dz)||1,ux=dx/l,uz=dz/l,den=GX.o[0]*uz-GX.o[1]*ux;let k=den?((R[0]-A[0])*uz-(R[1]-A[1])*ux)/den:6;k=clamp(k,2,14);return[S,...bez(A,[A[0]+GX.o[0]*k,A[1]+GX.o[1]*k],R,10),...T.slice(i+1)]}
/* ---------- požár ---------- */
function vyberDum(){const L=[];for(const b of B){if(!b.adr||b.t==='church'||b.id===116523332)continue;const d=HY(b.cx-P.x,b.cz-P.z),z=HY(b.cx-GX.x,b.cz-GX.z);if(z<90||z>1900||d<60||d>900)continue;const h=nejHrana(b.cx,b.cz,45);if(!h||h.d>26||h.d<5)continue;L.push([b,h])}return L.length?L[Math.floor(Math.random()*L.length)]:null}
O.zapal=b0=>{const q=b0?[b0,nejHrana(b0.cx,b0.cz,80)]:vyberDum();if(!q)return null;const[b,h]=q,s=PROVOZ.at(h.e,h.s,1);let R=0;for(const p of b.p)R=Math.max(R,HY(p[0]-b.cx,p[1]-b.cz));
  let rh=0;for(const q of(b.ov&&b.ov.rp)||[])rh=Math.max(rh,+q.r||0);POZ.a={b,rh:rh||2.4,i:.12,t:0,R,top:b.top,cp:b.adr,x:b.cx,z:b.cz,sx:s[0],sz:s[1],voda:0,sv:null};
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xff7a20,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(b.cx,b.top+(rh||2.4)*.7,b.cz);scene.add(m);POZ.a.sv=m;toast(`Hoří dům ${POZ.a.cp}!`+(CAS.st==='hrac'?' Hasičské auto máš ty – jeď hasit (F = voda)':' Hasiči vyjíždějí'),5200);
  const v=CAS.v;if(CAS.st!=='hrac'){if(P.vuz!==v&&HY(v.x-gar(-3.25)[0],v.z-gar(-3.25)[1])>4)domu();if(CAS.st==='doma'){CAS.st='poplach';CAS.t=3.5}}return POZ.a};
const domu=()=>{const v=CAS.v,p=gar(-3.25);v.npc=false;v.ridic=null;v.jede=null;v.x=p[0];v.z=p[1];v.face=GX.f;v.vx=v.vz=v.v=0;v.st=0;v.yg=undefined;v.air=false;v.pv=v.rv=v.sp=v.sr=0;v.u.maj.set(false);v.voda=false;v.usad();v.spi=true;CAS.st='doma'};
function ohen(dt){const a=POZ.a;if(!a){POZ.t-=dt;if(POZ.t<0){if(!O.zapal())POZ.t=20;else POZ.t=rn(150,300)}return}
  a.t+=dt;const d=HY(P.x-a.x,P.z-a.z);if(a.voda>0){a.i-=dt*.036*a.voda;a.voda=Math.max(0,a.voda-dt*2)}else a.i=Math.min(1,a.i+dt*.014);
  const k=a.i;if(k<=0||a.t>420){scene.remove(a.sv);a.sv.material.dispose();POZ.a=null;POZ.t=rn(150,300);if(k<=0){toast(CAS.st==='hrac'&&a.hr?`Uhasil jsi dům ${a.cp}! Díky!`:`Dům ${a.cp} je uhašený`,4200)}return}
  a.sv.material.opacity=(.35+Math.random()*.25)*Math.min(1,k*1.5);const s=(a.R*2+3)*(.6+k*.7);a.sv.scale.set(s,s,1);if(d>1100)return;
  const b=a.b,PR=JZH.PRC,md=d<260;if(!PR)return;a.f=(a.f||0)+dt*(md?42*k+6:0);while(a.f>1){a.f--;const p=b.p[Math.floor(Math.random()*b.p.length)],q=b.p[(b.p.indexOf(p)+1)%b.p.length],w=Math.random(),ex=p[0]+(q[0]-p[0])*w,ez=p[1]+(q[1]-p[1])*w,st=Math.random()<.3,r=st?1.04:Math.sqrt(Math.random())*.95,x=a.x+(ex-a.x)*r,z=a.z+(ez-a.z)*r,y=st?b.y0+b.h*rn(.35,.95):a.top+a.rh*(1-r)*.95+.15;PR.add(x,y,z,rn(-.3,.3),rn(1.6,3.6),rn(-.3,.3),rn(.55,1.15),rn(1.5,3)*(.55+k),.4,.9,Math.random()<.4?[1,.84,.32]:Math.random()<.6?[1,.52,.1]:[.95,.3,.06],-1.6)}
  a.s=(a.s||0)+dt*(4+7*k);while(a.s>1){a.s--;const vl=a.voda>0;PR.add(a.x+rn(-1,1)*a.R*.5,a.top+a.rh*.8+rn(0,2),a.z+rn(-1,1)*a.R*.5,rn(.8,2),rn(3.4,5.4),rn(-.6,.4),md?8:10,3,(md?13:19)*(.55+k*.75),.62,vl?[.7,.71,.73]:Math.random()<.5?[.1,.095,.09]:[.19,.18,.17],-.1)}}
/* proud vody z místa x,y,z na cíl */
function voda(x,y,z,X,Y,Z,dt,o){o.vf=(o.vf||0)+dt*46;const PR=JZH.PRC;while(o.vf>1){o.vf--;const d=HY(X-x,Z-z),T=.55+d*.028,k=(1-Math.exp(-.9*T))/.9,g=9.8,q=()=>rn(-.35,.35)*(.3+d*.05);PR.add(x,y,z,(X-x+q())/k,(Y-y+q()+.5*g*T*T)/T,(Z-z+q())/k,T*1.02,.34,1+d*.03,.8,[.86,.93,1],g)}}
/* dva hasiči u auta */
let MU=null;const muzi=z=>{if(z&&!MU){MU=[0,1].map(i=>{const m=MODELY.person('m',3+i,{top:0x1f2a3a,pants:0x1f2a3a,hair:0x2a2522,cap:i?0xc8201a:0xe8e24a});m.scale.setScalar(1.02);m.userData.armL.rotation.x=m.userData.armR.rotation.x=-1.25;scene.add(m);return m})}if(MU)for(const m of MU)m.visible=!!z};
function hasici(dt){const v=CAS.v,a=POZ.a;if(!v)return;v.u.maj.upd(dt);
  if(CAS.st==='hrac'){if(P.vuz!==v){v.voda=false;if(!POZ.a&&(HY(v.x-P.x,v.z-P.z)>300||HY(v.x-P.x,v.z-P.z)>160&&!zaber(v.x,v.z)))domu();else if(POZ.a&&(HY(v.x-P.x,v.z-P.z)>300||HY(v.x-P.x,v.z-P.z)>120&&!zaber(v.x,v.z))){domu();CAS.st='poplach';CAS.t=2}return}
    if(v.voda){const s=Math.sin(v.face),c=Math.cos(v.face),x=v.x+s*.9-c*-.35,z=v.z+c*.9+s*-.35,y=v.y+3.15;let X=v.x+s*24,Z=v.z+c*24,Y=v.y+1;if(a&&HY(a.x-v.x,a.z-v.z)<a.R+34){X=a.x;Z=a.z;Y=a.top+a.rh*.5;a.voda=1.3;a.hr=1}voda(x,y,z,X,Y,Z,dt,v)}return}
  if(P.vuz===v){CAS.st='hrac';return}
  if(CAS.st==='poplach'){CAS.t-=dt;if(CAS.t<2.2)v.u.maj.set(true);if(CAS.t<0){if(!a){domu();return}const T=vyjezd(v,a.x,a.z);if(!T){CAS.st='doma';v.u.maj.set(false);return}v.npc=true;v.ridic='npc';v.spi=false;v.jede={T,s:0,v:0,f0:GX.f};CAS.st='tam'}}
  else if(CAS.st==='tam'){if(koleje(v,dt,17.5,1)||!a){if(a){CAS.st='hasi';CAS.t=0;const T=v.jede.T;v.v=0;muzi(true);const dx=a.x-v.x,dz=a.z-v.z,l=HY(dx,dz)||1;MU.forEach((m,i)=>{const k=i?-1:1,X=v.x+dx/l*Math.min(l*.42,4.2)-dz/l*k*2.1,Z=v.z+dz/l*Math.min(l*.42,4.2)+dx/l*k*2.1,p={x:X,z:Z};pushOut(p,.4);m.position.set(p.x,groundH(p.x,p.z),p.z);m.rotation.y=Math.atan2(a.x-p.x,a.z-p.z)})}else{CAS.st='hasi';CAS.t=9}}}
  else if(CAS.st==='hasi'){v.v=0;v.vx=v.vz=0;CAS.t+=dt;if(a){if(CAS.t>1.5){const s=Math.sin(v.face),c=Math.cos(v.face);a.voda=1;voda(v.x+s*.9+c*.35,v.y+3.15,v.z+c*.9-s*.35,a.x,a.top+a.rh*.5,a.z,dt*.8,v);if(MU){const m=MU[Math.floor(performance.now()/60)%2],f=m.rotation.y,p=a.b.p[Math.floor(performance.now()/2600)%a.b.p.length];voda(m.position.x+Math.sin(f)*.7,m.position.y+1.25,m.position.z+Math.cos(f)*.7,(a.x+p[0])/2,a.b.y0+a.b.h*.55,(a.z+p[1])/2,dt*.7,m)}}CAS.k=0}
    else{CAS.k=(CAS.k||0)+dt;if(CAS.k>6){muzi(false);v.u.maj.set(false);const g=gar(9),h=nejHrana(g[0],g[1],30),T=h&&(()=>{const q=PROVOZ.at(h.e,h.s,1);return trasa(v.x,v.z,q[0],q[1])})();if(!T){if(!zaber(v.x,v.z))domu();CAS.k=3;return}/* přejet kousek za vjezd, pak zacouvat */const e=T[T.length-1],f=T[T.length-2],l=HY(e[0]-f[0],e[1]-f[1])||1,ux=(e[0]-f[0])/l,uz=(e[1]-f[1])/l;for(let i=1;i<=4;i++)T.push([e[0]+ux*3.1*i,e[1]+uz*3.1*i]);
        /* otočení na místě silnicí: nejdřív se srovná do směru trasy */v.jede={T,s:0,v:0};CAS.st='zpet';CAS.d=[ux,uz]}}}
  else if(CAS.st==='zpet'){if(a&&a.t<3&&false)return;if(koleje(v,dt,13,1)){const A=[v.x,v.z],E=gar(2.5),l=((v.x-E[0])*GX.o[0]+(v.z-E[1])*GX.o[1]),K=[E[0]+GX.o[0]*l,E[1]+GX.o[1]*l];const T=[...bez(A,K,E,12)];for(let i=1;i<=5;i++)T.push(gar(2.5-5.75*i/5));v.jede={T,s:0,v:0};CAS.st='couva'}}
  else if(CAS.st==='couva'){if(koleje(v,dt,2.6,-1))domu();else if(a&&!zaber(v.x,v.z)){domu();CAS.st='poplach';CAS.t=2}}
  if(CAS.st==='doma'&&a&&P.vuz!==v){CAS.st='poplach';CAS.t=3}}
/* ===================== MAPA, SNÍMEK ===================== */
O.mapa=(x,q,W,dp)=>{const bl=Math.floor(performance.now()/220)%2,kr=(X,Z,r,c)=>{let p=q(X,Z);if(W){const d=HY(p[0]-W/2,p[1]-W/2),m=W/2-10;if(d>m)p=[W/2+(p[0]-W/2)/d*m,W/2+(p[1]-W/2)/d*m]}x.beginPath();x.arc(p[0],p[1],r*dp,0,7);x.fillStyle=c;x.fill();x.lineWidth=1.6*dp;x.strokeStyle='#fff';x.stroke();return p};
  for(const v of POL)kr(v.x,v.z,5.5,v.u.maj.on&&bl?'#7fb0ff':'#1b3f94');if(CAS.v&&CAS.v!==P.vuz)kr(CAS.v.x,CAS.v.z,5,CAS.v.u.maj.on&&bl?'#ff8a7a':'#d0201a');
  if(POZ.a){const p=kr(POZ.a.x,POZ.a.z,8,bl?'#ff8a1e':'#ffb52e');x.fillStyle='#a01208';x.beginPath();x.moveTo(p[0],p[1]-5.5*dp);x.quadraticCurveTo(p[0]+5*dp,p[1]+1*dp,p[0]+3*dp,p[1]+4*dp);x.quadraticCurveTo(p[0],p[1]+6*dp,p[0]-3*dp,p[1]+4*dp);x.quadraticCurveTo(p[0]-5*dp,p[1]+1*dp,p[0],p[1]-5.5*dp);x.fill()}};
O.upd=dt=>{policie(dt);for(const v of POL){v.u.maj.upd(dt);v.mesh.visible=true}ohen(dt);hasici(dt);if(P.vuz&&P.vuz.u.maj&&P.vuz!==CAS.v)P.vuz.u.maj.upd(dt)};
return O})();
