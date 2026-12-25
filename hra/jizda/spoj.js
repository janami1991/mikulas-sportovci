/* Hra Jízda – spojení všech stran Lidečka do jedné mapy.
   Vstup: LID (lidecko.js = podklad celého okolí), STRANY_MAPY[strana] = MAPA strany, DB_UPR[strana] = úpravy z editoru (databáze), DOMY, DOMY_OBJ, DOMY_NOVE, MAPA_FIX.
   Každé místo patří právě jedné straně (podle hranic stran) – domy, ploty, stromy a opravy se berou jen z ní. Výstup: MAPA, UPRAVY, STRANA='vse'. */
'use strict';
(()=>{
/* x = zem. délka·kx + cx, z = zem. šířka·kz + cz (stejné konstanty jako kontrola/ploty9.py) */
const G={polnak:[72746.0085386,-1313326.4151557,-110539.6171847,5437855.721389],stred:[72740.0570116,-1313060.1988245,-110539.7421827,5438606.1135619],pila:[72743.0310967,-1313428.6533902,-110539.9079396,5438326.6317592],nadrazi:[72726.5555182,-1312922.3250701,-110540.0079329,5439503.6408507],hulikac:[72723.2798157,-1312476.0946785,-110540.1926041,5439763.3135124],racne:[72732.1987192,-1311584.9337072,-110539.7945848,5438975.6751869],muzikov:[72699.585382,-1310708.6355163,-110535.1527835,5441170.6429178],sever:[72690.9694742,-1312186.098907,-110538.8880284,5442053.1692566],vychod:[72722.2984684,-1314587.34597816,-110537.089012931,5439683.07928]};
const clone=o=>JSON.parse(JSON.stringify(o)),r2=v=>Math.round(v*100)/100,L=window.LID,g0=L.g,S={};
const cen=P=>{let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return[x/P.length,z/P.length]};
for(const s in G){const M=(window.STRANY_MAPY||{})[s];if(!M)continue;const g=G[s],ax=g0[0]/g[0],bx=g0[1]-g[1]*ax,az=g0[2]/g[2],bz=g0[3]-g[3]*az,t=p=>[r2(p[0]*ax+bx),r2(p[1]*az+bz)].concat(p.slice(2)),P=M.poly.map(t);
  S[s]={M,t,P,x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),z0:Math.min(...P.map(p=>p[1])),z1:Math.max(...P.map(p=>p[1]))}}
/* vlastník místa: strana, ve které leží; jinak nejbližší do 130 m; jinak nikdo ('') */
const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const dP=(x,z,P)=>{let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const ax=P[j][0],az=P[j][1],dx=P[i][0]-ax,dz=P[i][1]-az,l=dx*dx+dz*dz;let t=l?((x-ax)*dx+(z-az)*dz)/l:0;t=t<0?0:t>1?1:t;m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t))}return m};
const OW=new Map();
const own=(x,z,R)=>{R=R===undefined?130:R;const k=Math.round(x)+','+Math.round(z);let o=OW.get(k);if(!o){let b='',bd=1e9;for(const s in S){const q=S[s];if(x<q.x0-130||x>q.x1+130||z<q.z0-130||z>q.z1+130)continue;const d=inP(x,z,q.P)?-1:dP(x,z,q.P);if(d<bd){bd=d;b=s;if(d<0)break}}o=[b,bd];OW.set(k,o)}return o[1]<=R?o[0]:''};
const X0=L.x0+15,Z0=L.z0+15,X1=L.x0+L.tx*L.ts-15,Z1=L.z0+L.tz*L.ts-15,ins=(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1;
const U={v:1,t:0,b:{},r:{},nr:[],cesty:{},o:[],mod:{},st:[],lm:{},fd:[],tm:{}},B=new Map(),T=[],lamps=[],RS=new Map();
for(const b of L.b)B.set(b.id,b);
for(const r of L.r)RS.set(r.id,r);
const RE=new Map();   /* upravené cesty: id → {strana: úprava} */
for(const s in S){const{M,t}=S[s],my=p=>own(p[0],p[1])===s;
  /* stejné pořadí jako ve svet.js: databáze ← domy.js ← opravy.js */
  const u=Object.assign({t:0,b:{},r:{},nr:[],cesty:{},o:[],mod:{},st:[],lm:{},fd:[],tm:{}},clone((window.DB_UPR||{})[s]||{}));
  for(const n of (window.DOMY_NOVE||{})[s]||[])if(!M.b.some(b=>b.id===n.id))M.b.push(Object.assign({v:0,a:60,t:'yes'},n));
  for(const[id,d]of Object.entries((window.DOMY||{})[s]||{}))if(!(u.t>=d.t))u.b[id]=Object.assign({},u.b[id],clone(d.ov));
  {const D=(window.DOMY_OBJ||{})[s];if(D&&!(u.t>=D.t))for(const o of D.o)if(!u.o.some(q=>q.id===o.id))u.o.push(clone(o))}
  {const X=(window.MAPA_FIX||{})[s];if(X){for(const i in X.r||{})if(!u.r[i])u.r[i]=X.r[i];for(const i in X.cesty||{})if(!u.cesty[i])u.cesty[i]=X.cesty[i];for(const r of X.nr||[])if(!u.nr.some(q=>q.id===r.id))u.nr.push(clone(r));for(const i in X.lm)if(u.lm[i]===undefined)u.lm[i]=X.lm[i];
    for(const k in X.tm)if(!u.tm[k]&&!u.st.includes(k))u.tm[k]=X.tm[k];for(const k of X.st)if(!u.tm[k]&&!u.st.includes(k))u.st.push(k);
    const del=new Set();for(const o of u.o){const f=X.o[o.id];if(!f)continue;const c=o.p?[o.p[0][0],o.p[0][1],o.p.length]:[o.x,o.z];if(JSON.stringify(c)!==JSON.stringify(f[0]))continue;if(!f[1])del.add(o);else Object.assign(o,f[1])}
    u.o=u.o.filter(o=>!del.has(o));if(!(u.t>=X.t))for(const o of X.add)if(!u.o.some(q=>q.id===o.id))u.o.push(clone(o))}}
  /* budovy (čí je místo, toho je dům) */
  const mine=new Set();for(const b of M.b){const p=b.p.map(t),c=cen(p);if(own(c[0],c[1])!==s||!ins(c[0],c[1]))continue;mine.add(String(b.id));B.set(b.id,Object.assign({},b,{p}));const ov=u.b[b.id];if(!ov)continue;const o=clone(ov);
    if(Array.isArray(o.p))o.p=o.p.map(t);if(Array.isArray(o.pc))o.pc=t(o.pc);if(o.pp)for(const k in o.pp)if(Array.isArray(o.pp[k]))o.pp[k]=t(o.pp[k]);U.b[b.id]=o}
  for(const i in u.cesty)if(mine.has(i)){const c=clone(u.cesty[i]);if(c.p)c.p=c.p.map(t);U.cesty[i]=c}
  /* objekty */
  for(const o0 of u.o){const o=clone(o0);if(o.p){o.p=o.p.map(t);if(!my(cen(o.p)))continue}else if(o.x!==undefined){const q=t([+o.x,+o.z]);if(!my(q))continue;o.x=q[0];o.z=q[1]}else continue;o.id=s+'_'+o.id;U.o.push(o)}
  Object.assign(U.mod,u.mod);
  /* stromy a lampy */
  const gone=new Set(u.st);for(const q of M.trees||[]){const k=q[0]+','+q[1];if(gone.has(k))continue;const m=u.tm[k],p=t(Array.isArray(m)?[+m[0],+m[1]]:[q[0],q[1]]);if(own(p[0],p[1],100)===s&&ins(p[0],p[1]))T.push([p[0],p[1],q[2]])}
  (M.lamps||[]).forEach((q,i)=>{const o=u.lm[i];if(o&&o.del)return;const p=t(Array.isArray(o)?[+o[0],+o[1]]:q);if(my(p))lamps.push(p)});
  /* cesty: úpravy, nové a ty, které v podkladu nejsou */
  for(const id in u.r){const r=u.r[id],q=clone(r);if(q.p)q.p=q.p.map(t);if(!RE.has(+id))RE.set(+id,{});RE.get(+id)[s]=q}
  const add=(r,own1)=>{const p=r.p.map(t);if(!p.every(q=>ins(q[0],q[1]))||own1&&!my(cen(p)))return;if(!RS.has(r.id))RS.set(r.id,Object.assign({},r,{p}))};
  for(const r of M.r)if(r.id>=9e9)add(r,true);for(const r of u.nr)if(!r.del){const p=r.p.map(t);if(my(cen(p))&&p.every(q=>ins(q[0],q[1])))RS.set(s+'_'+r.id,Object.assign({},r,{id:s+'_'+r.id,p}))}}
/* úprava cesty platí od strany, ve které je většina cesty */
for(const[id,E]of RE){const r=RS.get(id);if(!r)continue;const n={};for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(l/15));for(let j=0;j<k;j++){const s=own(a[0]+(b[0]-a[0])*(j+.5)/k,a[1]+(b[1]-a[1])*(j+.5)/k);if(s)n[s]=(n[s]||0)+l/k}}
  let s=null,m=0;for(const q in E)if((n[q]||0)>m){m=n[q];s=q}if(!s)continue;const q=E[s];if(q.del){RS.delete(id);continue}RS.set(id,Object.assign({},r,q,{id}))}
const R=[...RS.values()],tu=R.filter(r=>r.tu).map(r=>r.id),rb=[];L.rail.forEach((r,i)=>{if(r.br)rb.push(i)});
window.JZ_OWN=own;window.JZ_STRANY=S;
window.MAPA={trees:T,f:L.f,poly:[[L.x0,L.z0],[L.x0+L.tx*L.ts,L.z0],[L.x0+L.tx*L.ts,L.z0+L.tz*L.ts],[L.x0,L.z0+L.tz*L.ts]],b:[...B.values()],r:R,w:L.w,rail:L.rail,rb,tu,start:[0,0],lamps,box:[L.x0+50,L.z0+50,L.x0+L.tx*L.ts-50,L.z0+L.tz*L.ts-50],ter:L.ter,zdroj:L.zdroj};
window.UPRAVY=U;window.STRANA='vse';window.STRANA_N='Lidečko';
/* svet.js nesmí strany přidat podruhé */
{const V=[];for(const s in window.PLOTY_VZHLED||{})if(S[s])for(const[a,p]of window.PLOTY_VZHLED[s]){const q=p.map(S[s].t);if(own(cen(q)[0],cen(q)[1])===s)V.push([a,q])}window.PLOTY_VZHLED={vse:V}}
window.DOMY={};window.DOMY_OBJ={};window.DOMY_NOVE={};window.MAPA_FIX={};
})();
