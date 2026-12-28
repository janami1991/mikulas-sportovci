/* Svět Lidečka pro hru i editor: terén, potoky s mosty, silnice, domy, stromy, ploty, vlastní objekty a úpravy z editoru.
   Data: © přispěvatelé OpenStreetMap (ODbL), ČÚZK (CC BY 4.0) – viz polnak.js / stred.js. Grafika: three.js r128 (MIT). */
'use strict';
const M = window.MAPA;
/* hra Jízda (jizda.html): velká mapa, svět po částech kreslí jizda/teren.js; LETO = bez sněhu */
const JZ=!!window.JIZDA,LETO=JZ&&!window.JIZDA.zima,SN=c=>LETO?c:0xf2f6fb;
const $ = id => document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
PAM.cesty();
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function closestOnSeg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((px-ax)*dx+(pz-az)*dz)/l:0;t=clamp(t,0,1);return [ax+dx*t,az+dz*t,t]}
function toast(t,ms){const e=$('toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms||1800)}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

/* ===================== ÚPRAVY Z EDITORU ===================== */
/* zdroj nastaví stránka do window.UPRAVY (hra: uložené v databázi, jinak soubor upravy.js; editor: i neuložený koncept z prohlížeče) */
const UPR_KEY='lidecko-upravy'+(window.STRANA&&STRANA!=='polnak'?'-'+STRANA:'');   /* koncept editoru, každá strana zvlášť */
function normUpr(u){u=u&&typeof u==='object'?u:{};u.v=1;u.t=u.t||0;u.b=u.b||{};u.r=u.r||{};u.nr=u.nr||[];u.cesty=u.cesty||{};u.o=u.o||[];u.mod=u.mod||{};u.st=u.st||[];u.lm=u.lm||{};u.fd=u.fd||[];u.tm=u.tm||{};return u}
const UPR=normUpr(window.UPRAVY?JSON.parse(JSON.stringify(window.UPRAVY)):null);
/* budovy, které v mapě chybí (domy.js, DOMY_NOVE[strana] = [{id,p,h,t}]) – jen vzhled a překážka, neobchází se */
for(const n of (window.DOMY_NOVE||{})[window.STRANA]||[])if(!M.b.some(b=>b.id===n.id))M.b.push(Object.assign({v:0,a:60,t:'yes'},n));
/* domy podle fotek (domy.js) – jen když mapa z editoru není novější */
for(const[id,d]of Object.entries((window.DOMY||{})[window.STRANA]||{}))if(!(UPR.t>=d.t))UPR.b[id]=Object.assign({},UPR.b[id],JSON.parse(JSON.stringify(d.ov)));
/* objekty k domům podle fotek (schody, ploty, přístřešky) – stejné pravidlo; pevné id, aby se po uložení v editoru nezdvojily */
{const D=(window.DOMY_OBJ||{})[window.STRANA];if(D&&!(UPR.t>=D.t))for(const o of D.o)if(!UPR.o.some(q=>q.id===o.id))UPR.o.push(JSON.parse(JSON.stringify(o)))}
PAM.domy(UPR);   /* opravy vzhledu domů podle panoramatu (okoli.js) */
/* opravy umístění (opravy.js, MAPA_FIX[strana]): lampy a stromy mimo cesty a chodníky, dotažené ploty, otevřené branky.
   Co si uživatel v editoru sám posunul nebo smazal, se nemění (porovnává se s původní polohou) */
{const X=(window.MAPA_FIX||{})[window.STRANA];if(X&&!window.__NOFIX){
  /* užší cesta, kde dům stojí až u ní (r), cestička ke dveřím vedená kolem domu a plotu (cesty) – když je uživatel neupravil */
  for(const i in X.r||{})if(!UPR.r[i])UPR.r[i]=X.r[i];for(const i in X.cesty||{})if(!UPR.cesty[i])UPR.cesty[i]=X.cesty[i];
  for(const r of X.nr||[])if(!UPR.nr.some(q=>q.id===r.id))UPR.nr.push(JSON.parse(JSON.stringify(r)));
  for(const i in X.lm)if(UPR.lm[i]===undefined)UPR.lm[i]=X.lm[i];
  for(const k in X.tm)if(!UPR.tm[k]&&!UPR.st.includes(k))UPR.tm[k]=X.tm[k];for(const k of X.st)if(!UPR.tm[k]&&!UPR.st.includes(k))UPR.st.push(k);
  const del=new Set();for(const o of UPR.o){const f=X.o[o.id];if(!f)continue;const c=o.p?[o.p[0][0],o.p[0][1],o.p.length]:[o.x,o.z];if(JSON.stringify(c)!==JSON.stringify(f[0]))continue;if(!f[1])del.add(o);else Object.assign(o,f[1])}
  if(del.size)UPR.o=UPR.o.filter(o=>!del.has(o));if(!(UPR.t>=X.t))for(const o of X.add)if(!UPR.o.some(q=>q.id===o.id))UPR.o.push(JSON.parse(JSON.stringify(o)))}}
function saveUpr(){UPR.t=Date.now();try{localStorage.setItem(UPR_KEY,JSON.stringify(UPR));return true}catch(e){return false}}

/* ===================== TERÉN ===================== */
/* digitální model reliéfu ČÚZK (DMR 5G), mřížka 10 m; gy(x,z) = výška nad místem startu */
const TER=(()=>{const T=M.ter;if(!T)return null;const bin=atob(T.d),b2=T.b2?2:1,a=new Float32Array(bin.length/b2);for(let i=0;i<a.length;i++)a[i]=T.min+(b2==2?bin.charCodeAt(2*i)*256+bin.charCodeAt(2*i+1):bin.charCodeAt(i))*T.step;return {...T,a}})();
function tNode(i,j){const T=TER;i=i<0?0:i>=T.nx?T.nx-1:i;j=j<0?0:j>=T.nz?T.nz-1:j;return T.a[j*T.nx+i]}
function gyRaw(x,z){const T=TER;if(!T)return 0;const fx=(x-T.x0)/T.s,fz=(z-T.z0)/T.s,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j;
  const h00=tNode(i,j),h10=tNode(i+1,j),h01=tNode(i,j+1),h11=tNode(i+1,j+1);
  return u+v<1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v)}
const H0=M.start?gyRaw(M.start[0],M.start[1]):0;
/* terén: DMR + úpravy u trati (gyBase) + vyhlazené cesty (roadAdj) */
let RDS=[];const RDG=new Map(),RDC=8;
function gy(x,z){const h=gyBase(x,z);return RDS.length?roadAdj(x,z,h):h}
/* srovnané plochy (podlaha a dvůr garáže): [x0,z0,x1,z1, funkce(x,z,výška)] */
const ROV=PAM.roviny?PAM.roviny():[];
function gyBase(x,z){let e=gyNas(x,z);for(const r of ROV)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])e=r[4](x,z,e);return PODJ.length?Math.min(e,podjTarget(x,z)):e}   /* podjezd prořízne i násep trati (cesta nevyleze na násep) */
/* terén s náspem trati bez zářezů podjezdů (nad tunelem podjezdu násep pokračuje) */
function gyNas(x,z){const h=gyRaw(x,z)-H0;if(!RPS.length)return h;const s=railNear(x,z,RP_R);
  let e=h;if(s&&(!s.br||s.s.tun)){const c=s.d<=2.3?0:(s.d-2.3)/1.5;e=Math.min(Math.max(h,s.h-c),s.h+c)}
  return e}   /* u trati násep / zářez */
/* ===================== TRAŤ: vyhlazený výškový profil, násep/zářez, mosty =====================
   Výška kolejí se nebere bod po bodu z terénu (DMR nemá mosty a má 10m mřížku), ale vyhladí se:
   max. přes ±12 m (díry pod mosty/propustky) → Gaussovo vyhlazení (σ 10 m) → ještě jednou (σ 7 m).
   Mosty: M.rb = indexy M.rail s bridge=yes (z OSM), navíc kde trať kříží podjezd (M.tu = id cest s tunnel=yes).
   gy() pak v pásu kolem trati srovná terén na výšku trati (koruna 2×2,3 m, svahy 2:3), pod mosty nechá původní terén. */
const RPG=new Map(),RPC=8,RP_R=16;let RPS=[];
const rpKey=(i,j)=>i+','+j;
(()=>{const RL=M.rail||[];if(!RL.length)return;const brS=new Set(M.rb||[]),tuS=new Set(M.tu||[]),S=[];
  const TU=[];for(const r of (M.r||[]))if(tuS.has(r.id))for(let i=1;i<r.p.length;i++)TU.push([r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1],(r.w||5)/2+2.5]);
  /* cesta, která kříží trať bez společného bodu (v OSM není přejezd), vede pod tratí → podjezd (mosty silnic nad tratí a pěšiny se vynechají) */
  const near2=(a,b)=>Math.abs(a[0]-b[0])<.25&&Math.abs(a[1]-b[1])<.25;
  for(const r of (M.r||[])){if(r.br||tuS.has(r.id)||['footway','path','steps'].includes(r.t))continue;const P=r.p;
    for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i];let hit=false;
      for(const rl of RL){const q=rl.p;for(let j=1;j<q.length&&!hit;j++){const[cx,cz]=q[j-1],[dx,dz]=q[j],d1x=bx-ax,d1z=bz-az,d2x=dx-cx,d2z=dz-cz,den=d1x*d2z-d1z*d2x;if(Math.abs(den)<1e-9)continue;
        const t=((cx-ax)*d2z-(cz-az)*d2x)/den,u=((cx-ax)*d1z-(cz-az)*d1x)/den;if(t<-.01||t>1.01||u<-.01||u>1.01)continue;
        const X=[ax+d1x*t,az+d1z*t];if(P.some(v=>near2(v,X))&&q.some(v=>near2(v,X)))continue;   /* společný bod = přejezd v úrovni */
        hit=true}if(hit)break}
      if(hit)TU.push([ax,az,bx,bz,(r.w||5)/2+2.5])}}
  RL.forEach((r,k)=>{const p=r.p;for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/2));
    for(let j=(i===1?0:1);j<=n;j++){const t=j/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;let br=brS.has(k);
      if(!br)for(const s of TU){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<s[4]){br=true;break}}
      S.push({x,z,w:k,br,d:br?null:gyRaw(x,z)-H0})}}});
  const SG=new Map(),C=10;S.forEach((s,i)=>{const k=Math.floor(s.x/C)+','+Math.floor(s.z/C);if(!SG.has(k))SG.set(k,[]);SG.get(k).push(i)});
  const near=(s,R,f)=>{for(let gx=Math.floor((s.x-R)/C);gx<=Math.floor((s.x+R)/C);gx++)for(let gz=Math.floor((s.z-R)/C);gz<=Math.floor((s.z+R)/C);gz++){const l=SG.get(gx+','+gz);if(l)for(const i of l){const t=S[i],dd=(t.x-s.x)**2+(t.z-s.z)**2;if(dd<=R*R)f(t,dd)}}};
  for(const s of S){if(s.d===null)continue;let m=s.d;near(s,12,t=>{if(t.d!==null&&t.d>m)m=t.d});s.d1=m}
  const gauss=(src,dst,sig,R)=>{for(const s of S){let a=0,b=0;near(s,R,(t,dd)=>{const v=t[src];if(v===undefined||v===null)return;const w=Math.exp(-dd/(2*sig*sig));a+=w*v;b+=w});
      if(b<1e-6){let R2=R*2;while(b<1e-6&&R2<400){near(s,R2,(t,dd)=>{const v=t[src];if(v===undefined||v===null)return;const w=Math.exp(-dd/(2*R2*R2));a+=w*v;b+=w});R2*=2}}s[dst]=b>0?a/b:0}};
  gauss('d1','h1',10,26);gauss('h1','h',7,18);
  for(let i=1;i<S.length;i++){const A=S[i-1],B=S[i];if(A.w!==B.w)continue;const l=Math.hypot(B.x-A.x,B.z-A.z);if(l<.01)continue;
    const sg={ax:A.x,az:A.z,bx:B.x,bz:B.z,ha:A.h,hb:B.h,br:A.br&&B.br,bra:A.br,brb:B.br,l,ux:(B.x-A.x)/l,uz:(B.z-A.z)/l,w:A.w};RPS.push(sg);
    for(let gx=Math.floor((Math.min(A.x,B.x)-RP_R)/RPC);gx<=Math.floor((Math.max(A.x,B.x)+RP_R)/RPC);gx++)for(let gz=Math.floor((Math.min(A.z,B.z)-RP_R)/RPC);gz<=Math.floor((Math.max(A.z,B.z)+RP_R)/RPC);gz++){
      const k=rpKey(gx,gz);if(!RPG.has(k))RPG.set(k,[]);RPG.get(k).push(sg)}}})();
/* podjezdy: cesta, která vede pod mostem trati, se zahloubí tak, aby pod spodkem mostu bylo aspoň 2,5 m (spodek mostu = kolej − 0,9 m);
   nájezdy ve sklonu 10 %, okraje zářezu svahem 1:1 */
const PODJ=[],POD_CLR=2.5,POD_DECK=.9,POD_RAMP=.1;
/* podjezd = jedna cesta pod jednou i více kolejemi (křížení do 30 m od sebe): rovné dno ve výšce nejnižšího požadavku (kolej − 0,9 − 2,5 − 0,2 m)
   od prvního do posledního křížení ±6 m, pak nájezdy 10 % nahoru k terénu; nikde v podjezdu není kopec */
(()=>{const spans=RPS.filter(s=>s.br);if(!spans.length)return;
  /* cesta pod tratí bývá v OSM krátký kus (tunnel) → podjezd se počítá po celé navazující cestě (napojené kusy ve stejném směru, ±90 m) */
  const RR=(M.r||[]).filter(r=>r.p&&r.p.length>=2&&!r.br),VX=new Map(),vk=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2);
  for(const r of RR)r.p.forEach((p,k)=>{const key=vk(p);if(!VX.has(key))VX.set(key,[]);VX.get(key).push([r,k])});
  const extend=(pts,used)=>{let len=0;for(let n=0;n<40&&len<90;n++){const E=pts[pts.length-1],F=pts[pts.length-2],dx=E[0]-F[0],dz=E[1]-F[1],dl=Math.hypot(dx,dz)||1;let best=null,bd=.5;
      for(const[r,k]of (VX.get(vk(E))||[])){if(used.has(r))continue;for(const st of[1,-1]){const q=r.p[k+st];if(!q)continue;const ex=q[0]-E[0],ez=q[1]-E[1],el=Math.hypot(ex,ez)||1,dot=(dx*ex+dz*ez)/(dl*el);if(dot>bd){bd=dot;best=[r,k,st]}}}
      if(!best)break;const[r,k,st]=best;used.add(r);for(let j=k+st;j>=0&&j<r.p.length;j+=st){const q=r.p[j],L=pts[pts.length-1];len+=Math.hypot(q[0]-L[0],q[1]-L[1]);pts.push(q)}}return pts};
  for(const r0 of RR){const used=new Set([r0]);let P=extend(r0.p.slice(),used);P=extend(P.slice().reverse(),used);
    const r={id:r0.id,t:r0.t,w:r0.w,p:P};let acc=0;const cum=[0];for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);cum.push(acc)}
    const X=[];
    for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i];
      for(const s of spans){const d1x=bx-ax,d1z=bz-az,d2x=s.bx-s.ax,d2z=s.bz-s.az,den=d1x*d2z-d1z*d2x;if(Math.abs(den)<1e-9)continue;
        const t=((s.ax-ax)*d2z-(s.az-az)*d2x)/den,u=((s.ax-ax)*d1z-(s.az-az)*d1x)/den;if(t<0||t>1||u<-.05||u>1.05)continue;
        const x=ax+d1x*t,z=az+d1z*t,rh=s.ha+(s.hb-s.ha)*clamp(u,0,1);X.push({s0:cum[i-1]+Math.hypot(d1x,d1z)*t,top:rh-POD_DECK-POD_CLR-.2,g:gyRaw(x,z)-H0,x,z})}}
    X.sort((a,b)=>a.s0-b.s0);
    for(let k=0;k<X.length;){let e=k;while(e+1<X.length&&X[e+1].s0-X[e].s0<30)e++;const G=X.slice(k,e+1);k=e+1;
      const bot=Math.min(...G.map(q=>q.top)),dep=Math.max(...G.map(q=>q.g))-bot;if(dep<=.05)continue;
      const sA=G[0].s0,sB=G[G.length-1].s0,xm=G.reduce((a,q)=>a+q.x,0)/G.length,zm=G.reduce((a,q)=>a+q.z,0)/G.length;if(PODJ.some(q=>Math.hypot(q.x-xm,q.z-zm)<10))continue;
      /* pod náspem bývá v DMR terén zvednutý → cesta pod mostem vede přímo mezi výškami cesty 18 m před a za tratí (bez hrbolu) */
      const L=24,at=s=>{s=clamp(s,0,cum[cum.length-1]);for(let i=1;i<P.length;i++)if(s<=cum[i]||i===P.length-1){const f=clamp((s-cum[i-1])/((cum[i]-cum[i-1])||1),0,1);return gyRaw(P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f)-H0}};
      const lA=sA-L,lB=sB+L,hA=at(lA),hB=at(lB);
      PODJ.push({r,cum,sA,sB,bot,dep,lA,lB,hA,hB,hw:(r.w||5)/2+.5,x:xm,z:zm,R:Math.max(dep/POD_RAMP+12,L+6)+(sB-sA)/2+6})}}})();
/* podjezd = klenutý tunel skrz násep (podle skutečnosti): portály tam, kde násep klesne ke klenbě, nejblíž 2,6 m za krajní kolejí.
   tun: a,b = portály (staničení cesty), w = půl šířky otvoru, o = výška otvoru, arch = klenba / rovný překlad */
const podAt=(q,s)=>{const P=q.r.p,c=q.cum;s=clamp(s,0,c[c.length-1]);let i=1;while(i<P.length-1&&s>c[i])i++;const l=(c[i]-c[i-1])||1,f=(s-c[i-1])/l,ux=(P[i][0]-P[i-1][0])/l,uz=(P[i][1]-P[i-1][1])/l;return[P[i-1][0]+ux*(s-c[i-1]),P[i-1][1]+uz*(s-c[i-1]),ux,uz]};
const podFl=(q,s)=>{const out=s<q.sA-6?q.sA-6-s:s>q.sB+6?s-q.sB-6:0;let t=q.bot+POD_RAMP*out;if(s>q.lA&&s<q.lB)t=Math.min(t,q.hA+(q.hB-q.hA)*(s-q.lA)/(q.lB-q.lA));return t};
for(const q of PODJ){const rA=podAt(q,q.sA),rB=podAt(q,q.sB),top=Math.min(railNear(rA[0],rA[1],4)?railNear(rA[0],rA[1],4).h:1e9,railNear(rB[0],rB[1],4)?railNear(rB[0],rB[1],4).h:1e9);if(top>1e8)continue;
  const w=clamp((q.r.w||5)/2-.1,1.6,2.9),fl=Math.max(podFl(q,q.sA),podFl(q,q.sB)),D=top-fl,o=Math.min(4.4,D-.75),arch=o>=3.3;if(o<2)continue;
  for(const s of RPS)if(s.br){for(const e of[rA,rB])if(Math.hypot((s.ax+s.bx)/2-e[0],(s.az+s.bz)/2-e[1])<16)s.tun=q;for(let k=q.sA;k<=q.sB;k+=3){const e=podAt(q,k);if(Math.hypot((s.ax+s.bx)/2-e[0],(s.az+s.bz)/2-e[1])<14){s.tun=q;break}}}
  const go=(s0,d)=>{const L=q.cum[q.cum.length-1];let s=s0+d*2.6;for(;s>1&&s<L-1&&Math.abs(s-s0)<26;s+=d*.5){const e=podAt(q,s);if(gyNas(e[0],e[1])<podFl(q,s)+o+.55)break}return clamp(s,.5,L-.5)};
  q.tun={a:go(q.sA,-1),b:go(q.sB,1),w,o,arch,q}}
/* bod v tunelu (nebo do m metrů od otvoru do stran): {t, s, v = vzdálenost od osy} */
function tunAt(x,z,m){for(const q of PODJ){const T=q.tun;if(!T||Math.abs(x-q.x)>60||Math.abs(z-q.z)>60)continue;const P=q.r.p;let bd=1e9,bs=0;for(let i=1;i<P.length;i++){const c=closestOnSeg(x,z,P[i-1][0],P[i-1][1],P[i][0],P[i][1]),d=Math.hypot(x-c[0],z-c[1]);if(d<bd){bd=d;bs=q.cum[i-1]+(q.cum[i]-q.cum[i-1])*c[2]}}if(bs>T.a&&bs<T.b&&bd<T.w+(m||0))return{t:T,s:bs,v:bd}}return null}
function podjTarget(x,z){let best=Infinity;for(const q of PODJ){const E=q.R+q.hw+q.dep+2;if(Math.abs(x-q.x)>E||Math.abs(z-q.z)>E)continue;const P=q.r.p;
    let bd=1e9,bs=0;for(let i=1;i<P.length;i++){const c=closestOnSeg(x,z,P[i-1][0],P[i-1][1],P[i][0],P[i][1]),d=Math.hypot(x-c[0],z-c[1]);if(d<bd){bd=d;bs=q.cum[i-1]+(q.cum[i]-q.cum[i-1])*c[2]}}
    const T=q.tun;const out=bs<q.sA-6?q.sA-6-bs:bs>q.sB+6?bs-(q.sB+6):0;let tc=q.bot+POD_RAMP*out;
    if(bs>q.lA&&bs<q.lB)tc=Math.min(tc,q.hA+(q.hB-q.hA)*(bs-q.lA)/(q.lB-q.lA));const target=T&&bs>T.a-.3&&bs<T.b+.3?tc+Math.max(0,bd-T.w-2.2)*7:tc+Math.max(0,bd-q.hw);if(target<best)best=target}return best}
/* nejbližší úsek trati do vzdálenosti R: {d, h výška kolejí (vyhlazená), br most} */
function railNear(x,z,R){const l=RPG.get(rpKey(Math.floor(x/RPC),Math.floor(z/RPC)));if(!l)return null;let best=null,bd=R;
  for(const s of l){const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),qx=s.ax+s.ux*t,qz=s.az+s.uz*t,d=Math.hypot(x-qx,z-qz);if(d<bd){bd=d;const f=t/s.l;best={d,h:s.ha+(s.hb-s.ha)*f,br:f<.5?s.bra:s.brb,s}}}return best}
/* výška kolejí (pro koleje, pražce, štěrk, vlak) */
function railLv(x,z){const s=railNear(x,z,4);return s?s.h:gy(x,z)}

/* koryta potoků: hladina cca 1,5 m (řeka 2 m) pod okolním terénem, svahy břehů */
const WS=[],WGC=12,WG=new Map();
const wKey=(x,z)=>Math.floor(x/WGC)+','+Math.floor(z/WGC);
for(const w of M.w){const hw=w.w/2,d=w.d||1.5,bank=w.w>5?3.2:2.6;
  for(let i=1;i<w.p.length;i++){const[ax,az]=w.p[i-1],[bx,bz]=w.p[i];const s={ax,az,bx,bz,hw,d,bank,R:hw+bank,deep:d+.35};WS.push(s);
    for(let gx=Math.floor((Math.min(ax,bx)-s.R)/WGC);gx<=Math.floor((Math.max(ax,bx)+s.R)/WGC);gx++)for(let gz=Math.floor((Math.min(az,bz)-s.R)/WGC);gz<=Math.floor((Math.max(az,bz)+s.R)/WGC);gz++){
      const k=gx+','+gz;if(!WG.has(k))WG.set(k,[]);WG.get(k).push(s)}}}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
let CARVE_X=null;   /* Jízda: koryto podle vyhlazené hladiny (terén po 10 m má v korytě hrby) */
function carve(x,z){const l=WG.get(wKey(x,z));if(!l)return 0;let best=0;
  for(const s of l){const q=closestOnSeg(x,z,s.ax,s.az,s.bx,s.bz),dd=Math.hypot(x-q[0],z-q[1]);if(dd>=s.R)continue;
    const c=dd<=s.hw?s.deep:s.deep*(1-smooth((dd-s.hw)/s.bank));if(c>best)best=c}return CARVE_X&&best>.04?CARVE_X(x,z,best):best}
function gyC(x,z){return gy(x,z)-carve(x,z)}
/* výška pro postavy a auta: na silnici/mostě nad korytem zůstává původní terén */
const RSEG=new Map(),RGC=10;
function onRoad(x,z){const l=RSEG.get(Math.floor(x/RGC)+','+Math.floor(z/RGC));if(!l)return false;
  for(const s of l){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<s[4])return true}return false}
const STG=new Map();   /* schody z editoru (stairsReg) – postavy po nich chodí */
function groundH(x,z){const h=onRoad(x,z)?roadH(x,z):gy(x,z)-carve(x,z);if(STG.size){const s=stairsH(x,z);if(s>h)return s}return h}
/* voda: koryto potoka (hladina + kousek břehu), most/silnice nad ním se nepočítá */
function inWater(x,z,pad){const l=WG.get(wKey(x,z));if(!l)return false;pad=pad===undefined?.5:pad;
  for(const s of l){const q=closestOnSeg(x,z,s.ax,s.az,s.bx,s.bz);if(Math.hypot(x-q[0],z-q[1])<s.hw+pad)return !onRoad(x,z)}return false}

/* ===================== SILNICE (s úpravami) ===================== */
M.r0=M.r;
const ROAD_TYPES={primary:'Hlavní silnice',secondary:'Silnice II. třídy',tertiary:'Silnice III. třídy',residential:'Místní komunikace',unclassified:'Silnička',service:'Příjezdová cesta',living_street:'Obytná zóna',track:'Polní cesta',footway:'Chodník',path:'Pěšina',steps:'Schody'};
const HLS=new WeakMap();
function roadsEff(){const out=[];
  for(const r of M.r0){const o=UPR.r[r.id];if(o&&o.del)continue;out.push(o?{...r,...o,id:r.id}:r)}
  for(const r of UPR.nr)if(!r.del)out.push(r);
  /* hlavní silnice ve skutečné šířce (v mapě 9 m), ať se vedle ní vejde celý chodník */if(!GFX.editor)for(let i=0;i<out.length;i++){const r=out[i];if(r.t==='primary'&&+r.w===9){let q=HLS.get(r);if(!q)HLS.set(r,q={...r,w:7.8});out[i]=q}}
  return out}
M.r=roadsEff();
/* výškový profil cest (bez skoků): všechny cesty strany se počítají najednou jako jedna síť, vzorky po 2 m.
   Každý vzorek drží terén (gyBase) a zároveň výšku sousedů podél cesty (λ) i cest, které se s ním plochou překrývají (µ) → křižovatky a souběhy sedí.
   Na mostě (M.r[].br nebo kde cesta kříží potok) se terén nebere: DMR mosty nemá a silnice by spadla do údolí – vede se plynule od nájezdu k nájezdu.
   Úseky RDS s bg = mostovka: terén pod ní zůstává dole (gy), po mostě se chodí a jezdí po roadH. Počítá se při načtení (úpravy cest v editoru se projeví po obnovení). */
(()=>{const S=[],by=[],H=Math.hypot;
  for(const r of M.r){if(r.t==='steps'||!r.p||r.p.length<2)continue;const P=r.p,hw=Math.max(1.6,r.w||3)/2,cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+H(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=cum[P.length-1];if(L<.1)continue;
    let rg=[],kr=[];for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],ex=P[i][0]-ax,ez=P[i][1]-az,el=H(ex,ez);if(el<.02)continue;const ux=ex/el,uz=ez/el;
      for(const w of WS){const fx=w.bx-w.ax,fz=w.bz-w.az,den=ex*fz-ez*fx;if(Math.abs(den)<1e-6)continue;const t=((w.ax-ax)*fz-(w.az-az)*fx)/den,u=((w.ax-ax)*ez-(w.az-az)*ex)/den;if(t<0||t>1||u<0||u>1)continue;
        const fl=H(fx,fz)||1,half=Math.min(14,(w.hw+w.bank*.85)/Math.max(Math.abs(ux*fz/fl-uz*fx/fl),.4)+.4),c=cum[i-1]+el*t;rg.push([c-half,c+half])}
      if(r.br)for(const q of RPS){const fx=q.bx-q.ax,fz=q.bz-q.az,den=ex*fz-ez*fx;if(Math.abs(den)<1e-6)continue;const t=((q.ax-ax)*fz-(q.az-az)*fx)/den,u=((q.ax-ax)*ez-(q.az-az)*ex)/den;if(t>=0&&t<=1&&u>=0&&u<=1)kr.push(q.ha)}}
    /* most nad tratí: jen když jsou oba konce dost vysoko, jinak zůstane přechod v úrovni kolejí */
    const nad=!kr.length||Math.min(gyBase(P[0][0],P[0][1]),gyBase(P[P.length-1][0],P[P.length-1][1]))>Math.max(...kr)+3;if(r.br&&nad)rg.push([0,L]);
    rg=rg.map(q=>[Math.max(0,q[0]),Math.min(L,q[1])]).sort((a,b)=>a[0]-b[0]);const G=[];for(const q of rg){const l=G[G.length-1];if(l&&q[0]<l[1]+1.5)l[1]=Math.max(l[1],q[1]);else G.push(q)}
    let ss=[];for(let i=1;i<P.length;i++){const l=cum[i]-cum[i-1],n=Math.max(1,Math.ceil(l/2));for(let j=i===1?0:1;j<=n;j++)ss.push(cum[i-1]+l*j/n)}for(const q of G)ss.push(q[0],q[1]);ss.sort((a,b)=>a-b);ss=ss.filter((v,i)=>!i||v-ss[i-1]>.02);
    let k=1,pv=-1;const ids=[];for(const c of ss){while(k<P.length-1&&c>cum[k])k++;const l=cum[k]-cum[k-1]||1,f=clamp((c-cum[k-1])/l,0,1),x=P[k-1][0]+(P[k][0]-P[k-1][0])*f,z=P[k-1][1]+(P[k][1]-P[k-1][1])*f,d=gyBase(x,z);let w=1,e=1e9;
      for(const q of G)e=Math.min(e,c<q[0]?q[0]-c:c>q[1]?c-q[1]:-1);if(e<=0)w=0;const tr=RPS.length&&w?railNear(x,z,2.6):null;if(tr&&(!tr.br||tr.s.tun)&&!(PODJ.length&&podjTarget(x,z)<d+.01&&podjTarget(x,z)<tr.h-1.5))w=25;else if(w&&PODJ.length&&podjTarget(x,z)<=d+.01)w=3;
      const o={x,z,r,hw,d,w,e,c,h:d,a:pv,b:-1,q:[]},id=S.length;if(pv>=0)S[pv].b=id;S.push(o);ids.push(id);pv=id}
    by.push({r,G})}
  if(!S.length)return;
  /* sousední cesty, které se plochou překrývají */
  const SG=new Map(),C=10;S.forEach((s,i)=>{const k=Math.floor(s.x/C)+','+Math.floor(s.z/C);if(!SG.has(k))SG.set(k,[]);SG.get(k).push(i)});
  S.forEach((s,i)=>{const m=new Map();for(let gx=Math.floor(s.x/C)-1;gx<=Math.floor(s.x/C)+1;gx++)for(let gz=Math.floor(s.z/C)-1;gz<=Math.floor(s.z/C)+1;gz++)for(const j of SG.get(gx+','+gz)||[]){const t=S[j];if(t.r===s.r)continue;const d=H(t.x-s.x,t.z-s.z),R=s.hw+t.hw+.6;if(d>=R)continue;
      if(d>.6&&Math.abs(t.d-s.d)>3)continue;const q=m.get(t.r);if(!q||d<q[1])m.set(t.r,[j,d,R])}
    for(const[j,d,R]of m.values()){const w=14*(1-d/R);s.q.push([j,w]);S[j].q.push([i,w])}});
  const solve=(LA,n)=>{for(let it=0;it<n;it++)for(let k=0;k<S.length;k++){const s=S[it&1?S.length-1-k:k];let a=s.w*s.d,b=s.w;for(const j of[s.a,s.b])if(j>=0){const t=S[j],w=LA*2/Math.max(.3,Math.abs(t.c-s.c));a+=w*t.h;b+=w}for(const[j,w]of s.q){a+=w*S[j].h;b+=w}if(b>0)s.h+=1.5*(a/b-s.h)}};
  /* začátek na mostech: přímka mezi konci */
  for(let i=0;i<S.length;i++){if(S[i].w||(S[i].a>=0&&!S[S[i].a].w))continue;let j=i;while(S[j].b>=0&&!S[S[j].b].w)j=S[j].b;const A=S[i].a>=0?S[S[i].a]:null,E=S[j].b>=0?S[S[j].b]:null,ha=A?A.h:E?E.h:S[i].d,hb=E?E.h:ha;for(let k=i;k<=j;k++)S[k].h=ha+(hb-ha)*(k-i+1)/(j-i+2)}
  solve(5,120);
  /* nájezdy: propad terénu těsně u mostu (řeka v 10m mřížce) silnici nestahuje */
  for(const s of S)if(s.w===1&&s.e<14&&s.d<s.h)s.w=.05+.95*(s.e/14)**2;solve(6,160);
  for(const s of S){if(s.w<20){s.d=s.h;s.w=.5}}solve(6,80);
  for(const s of S){if(s.b<0)continue;const A=s,E=S[s.b],l=H(E.x-A.x,E.z-A.z);if(l<.01)continue;const M2=A.hw+3.2,sg={ax:A.x,az:A.z,ux:(E.x-A.x)/l,uz:(E.z-A.z)/l,l,ha:A.h,hb:E.h,hw:A.hw,r:A.r,bg:A.e<=.03&&E.e<=.03&&(A.e<0||E.e<0||A.r.br)};RDS.push(sg);
    for(let gx=Math.floor((Math.min(A.x,E.x)-M2)/RDC);gx<=Math.floor((Math.max(A.x,E.x)+M2)/RDC);gx++)for(let gz=Math.floor((Math.min(A.z,E.z)-M2)/RDC);gz<=Math.floor((Math.max(A.z,E.z)+M2)/RDC);gz++){
      const k=gx+','+gz;if(!RDG.has(k))RDG.set(k,[]);RDG.get(k).push(sg)}}})();
/* výška od cest v okolí: {h, k = vzdálenost od kraje nejbližší cesty}; mezi cestami plynulý přechod (vážený průměr), ne skok. br: 0 bez mostů, 1 i s mosty, 2 jen mosty */
function roadMix(x,z,br){const l=RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC));if(!l)return null;const N=[];
  for(const s of l){if(br===0&&s.bg||br===2&&!s.bg)continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),k=Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t)-s.hw;if(k>=3)continue;let q=null;for(const n of N)if(n.r===s.r){q=n;break}
    if(!q){q={r:s.r,k:9,h:0};N.push(q)}if(k<q.k){q.k=k;q.h=s.ha+(s.hb-s.ha)*t/s.l}}
  if(!N.length)return null;let a=0,b=0,k=9;for(const n of N){const w=(3-n.k)**3;a+=w*n.h;b+=w;if(n.k<k)k=n.k}return{h:a/b,k}}
function roadAdj(x,z,h){const m=roadMix(x,z,0);if(m)h=m.k<=0?m.h:m.h+(h-m.h)*smooth(m.k/3);
  const d=roadMix(x,z,2);if(d&&(!m||m.k>0)){const o=h-(d.h-.75);if(o>0)h-=o*(1-smooth(Math.max(0,d.k)/2))}return h}
/* výška vozovky (i na mostě) */
function roadH(x,z){const m=roadMix(x,z,1);if(!m)return gy(x,z);if(m.k<=0)return m.h;const g=gy(x,z);return m.h+(g-m.h)*smooth(m.k/3)}

/* ===================== BUDOVY: data, mřížka pro kolize ===================== */
const CELL=16, grid=new Map();
let B=[];
/* poloha budovy: původní obrys z mapy + posun (mx, mz) a otočení (mr) z editoru kolem původního středu */
/* ov.p = vlastní půdorys z editoru (souřadnice před posunem/otočením), ov.pc = pevný střed otáčení, aby se dům při úpravě rohů neposouval */
function applyB(b){const b0=M.b[b.i],ov=b.ov,P0=Array.isArray(ov.p)&&ov.p.length>=3?ov.p:b0.p;let c0x=0,c0z=0;for(const[x,z]of P0){c0x+=x;c0z+=z}c0x/=P0.length;c0z/=P0.length;
  if(Array.isArray(ov.pc)){c0x=ov.pc[0];c0z=ov.pc[1]}
  const mx=+ov.mx||0,mz=+ov.mz||0,a=(+ov.mr||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
  b.c0=[c0x,c0z];b.tf=(x,z)=>{const dx=x-c0x,dz=z-c0z;return [c0x+mx+dx*ca-dz*sa,c0z+mz+dx*sa+dz*ca]};
  b.itf=(x,z)=>{const dx=x-c0x-mx,dz=z-c0z-mz;return [c0x+dx*ca+dz*sa,c0z-dx*sa+dz*ca]};
  b.p=(mx||mz||a)?P0.map(([x,z])=>b.tf(x,z).map(v=>Math.round(v*100)/100)):P0;
  b.h=ov.h?+ov.h:b0.h;b.r=ov.r!==undefined&&ov.r!==''?+ov.r:b0.r;b._R=undefined;
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9,cx=0,cz=0,gmin=1e9,gs=0;
  for(const[x,z]of b.p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);cx+=x;cz+=z;const g=gyC(x,z);gmin=Math.min(gmin,g);gs+=g}
  Object.assign(b,{x0,z0,x1,z1,cx:cx/b.p.length,cz:cz/b.p.length,gmin,y0:gs/b.p.length});b.top=b.y0+b.h;return b}
function makeB(){B=[];grid.clear();
  M.b.forEach((b0,i)=>{const ov=UPR.b[b0.id]||{};if(ov.del)return;const b={...b0,i,ov,visited:false};applyB(b);B.push(b)});
  for(const b of B){for(let gx=Math.floor(b.x0/CELL);gx<=Math.floor(b.x1/CELL);gx++)for(let gz=Math.floor(b.z0/CELL);gz<=Math.floor(b.z1/CELL);gz++){
    const k=gx+','+gz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b)}}}
makeB();
function near(x,z){const out=new Set();const gx=Math.floor(x/CELL),gz=Math.floor(z/CELL);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=grid.get((gx+a)+','+(gz+c));if(l)for(const b of l)if(!PAM.volna(b))out.add(b)}return out}
function distToBuilding(b,x,z){let best=1e9,cp=null,ei=0,et=0;const P=b.p;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const q=closestOnSeg(x,z,P[j][0],P[j][1],P[i][0],P[i][1]);const d=Math.hypot(x-q[0],z-q[1]);if(d<best){best=d;cp=q;ei=i;et=q[2]}}
  return {d:best,cp,inside:inPoly(x,z,P),e:ei,t:et}}
function insideAny(x,z,pad){for(const b of near(x,z)){if(x<b.x0-pad||x>b.x1+pad||z<b.z0-pad||z>b.z1+pad)continue;const r=distToBuilding(b,x,z);if(r.inside||r.d<pad)return true}return false}
/* hrana domu i: z bodu p[i-1] do p[i]; vnější normála */
function edgeOf(b,i){const P=b.p,n=P.length,j=(i-1+n)%n,ax=P[j][0],az=P[j][1],bx=P[i][0],bz=P[i][1],l=Math.hypot(bx-ax,bz-az)||1,dx=(bx-ax)/l,dz=(bz-az)/l;
  let nx=dz,nz=-dx;const mx=(ax+bx)/2,mz=(az+bz)/2;if(inPoly(mx+nx*.3,mz+nz*.3,P)){nx=-nx;nz=-nz}return {ax,az,bx,bz,l,dx,dz,nx,nz}}

/* ===================== KOLIZE: zdi, ploty, zábradlí, objekty ===================== */
const WALLG=new Map(),WC=8;let CIRC=new Map();
/* s = [ax,az,bx,bz,tloušťka,výška plotu (0 = nejde přelézt),branka] */
let KOL_O=null,PO_K=0;   /* KOL_O = objekt, ke kterému překážka patří; PO_K = druh poslední překážky (1 zeď, dům, plot; 2 sloup, strom) */
function addWallSeg(ax,az,bx,bz,t,h,gate){const s=[ax,az,bx,bz,t||.1,h||0,gate?1:0];s.o=KOL_O;
  for(let gx=Math.floor((Math.min(ax,bx)-1)/WC);gx<=Math.floor((Math.max(ax,bx)+1)/WC);gx++)for(let gz=Math.floor((Math.min(az,bz)-1)/WC);gz<=Math.floor((Math.max(az,bz)+1)/WC);gz++){
    const k=gx+','+gz;if(!WALLG.has(k))WALLG.set(k,[]);WALLG.get(k).push(s)}return s}
function addCirc(x,z,r){const k=Math.floor(x/WC)+','+Math.floor(z/WC);if(!CIRC.has(k))CIRC.set(k,[]);const c=[x,z,r];c.o=KOL_O;CIRC.get(k).push(c)}
let PO_F=null,PO_GATE=false;   /* PO_F = plot, o který se postava naposledy zarazila; PO_GATE = branky propustí (postavy počítače je otevřou) */
function pushOut(pos,r){PO_F=null;PO_K=0;
  for(let it=0;it<2;it++)for(const b of near(pos.x,pos.z)){
    if(pos.x<b.x0-r||pos.x>b.x1+r||pos.z<b.z0-r||pos.z>b.z1+r)continue;
    const q=distToBuilding(b,pos.x,pos.z);if(q.inside||q.d<r)PO_K=1;
    if(q.inside){const dx=q.cp[0]-pos.x,dz=q.cp[1]-pos.z,l=Math.hypot(dx,dz)||1;pos.x=q.cp[0]+dx/l*r;pos.z=q.cp[1]+dz/l*r}
    else if(q.d<r){const dx=pos.x-q.cp[0],dz=pos.z-q.cp[1],l=q.d||1;pos.x=q.cp[0]+dx/l*r;pos.z=q.cp[1]+dz/l*r}}
  const gx=Math.floor(pos.x/WC),gz=Math.floor(pos.z/WC);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const k=(gx+a)+','+(gz+c);
    const wl=WALLG.get(k);if(wl)for(const s of wl){if(PO_GATE&&s[6])continue;const q=closestOnSeg(pos.x,pos.z,s[0],s[1],s[2],s[3]);let dx=pos.x-q[0],dz=pos.z-q[1];const d=Math.hypot(dx,dz),m=r+s[4];
      if(d<m){PO_K=1;if(d<1e-4){const l=Math.hypot(s[2]-s[0],s[3]-s[1])||1;dx=-(s[3]-s[1])/l;dz=(s[2]-s[0])/l}else{dx/=d;dz/=d}pos.x=q[0]+dx*m;pos.z=q[1]+dz*m;if(s[5])PO_F=s}}
    const cl=CIRC.get(k);if(cl)for(const o of cl){const dx=pos.x-o[0],dz=pos.z-o[1],d=Math.hypot(dx,dz),m=r+o[2];if(d<m&&d>1e-4){PO_K=2;pos.x=o[0]+dx/d*m;pos.z=o[1]+dz/d*m}}}
  treeBlock(pos,r);
  const bx=M.box;pos.x=clamp(pos.x,bx[0]+2,bx[2]-2);pos.z=clamp(pos.z,bx[1]+2,bx[3]-2);
}

/* ===================== SCÉNA ===================== */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isTouch?1.5:2));
const scene=new THREE.Scene();
const SKY=0x15223f;
scene.background=new THREE.Color(SKY);
scene.fog=new THREE.FogExp2(SKY,0.0115);
const camera=new THREE.PerspectiveCamera(62,1,0.3,230);
const hemi=new THREE.HemisphereLight(0x9aaee0,0x56617c,.54);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xc3d3ff,.56);scene.add(moon);
const lantern=new THREE.PointLight(0xffc67c,.95,17,1.5);scene.add(lantern);
/* na nejslabších zařízeních levnější nasvícení */
const phong=o=>{if(GFX.q>0)return new THREE.MeshPhongMaterial(o);const q=Object.assign({},o);for(const k of['specular','shininess','bumpMap','bumpScale'])delete q[k];return new THREE.MeshLambertMaterial(q)};
GFX.setup(renderer,scene,camera,moon);   /* nebe, odrazy, stíny, kvalita (grafika.js) */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
/* denní světlo (editor) */
function setDay(on,fog){scene.background.set(on?0xbcd2ea:SKY);scene.fog.color.set(on?0xbcd2ea:SKY);scene.fog.density=fog!==undefined?fog:(on?0.004:0.0115);
  hemi.intensity=on?.8:.54;hemi.color.set(on?0xffffff:0x9aaee0);hemi.groundColor.set(on?0x8a8f99:0x56617c);moon.intensity=on?.62:.56;moon.color.set(on?0xffffff:0xc3d3ff);lantern.intensity=on?0:.95;GFX.day(on)}

function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c)}
const GLOW=glowTex();
const stdM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));

/* sloučení geometrií do jedné (rychlejší vykreslování) */
function merged(list){let n=0;for(const g of list)n+=g.attributes.position.count;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const g of list){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);col.set(g.attributes.color.array,o*3);o+=g.attributes.position.count}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));return g}
function tris(arr,cols){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeVertexNormals();
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));return g}
/* stavebnice tvarů: kvádry a tělesa do jedné geometrie */
const GB=()=>({p:[],n:[],c:[]});
const _m4=new THREE.Matrix4(),_m3=new THREE.Matrix3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_w=new THREE.Vector3();
const PRIM={};
function prim(k){if(PRIM[k])return PRIM[k];let g;
  if(k==='box')g=new THREE.BoxGeometry(1,1,1);else if(k==='cyl')g=new THREE.CylinderGeometry(.5,.5,1,12);else if(k==='cone')g=new THREE.ConeGeometry(.5,1,10);
  else if(k==='sph')g=new THREE.SphereGeometry(.5,12,8);else if(k==='cyl6')g=new THREE.CylinderGeometry(.5,.5,1,6);
  g=g.toNonIndexed();return PRIM[k]={p:g.attributes.position.array,n:g.attributes.normal.array}}
function gbPrim(gb,k,x,y,z,sx,sy,sz,ry,rx,col,rz){const P=prim(k);_e.set(rx||0,ry||0,rz||0,'YXZ');_q.setFromEuler(_e);_m4.compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz));_m3.getNormalMatrix(_m4);
  const c=col.isColor?col:new THREE.Color(col);
  for(let i=0;i<P.p.length;i+=3){_w.set(P.p[i],P.p[i+1],P.p[i+2]).applyMatrix4(_m4);gb.p.push(_w.x,_w.y,_w.z);_w.set(P.n[i],P.n[i+1],P.n[i+2]).applyMatrix3(_m3).normalize();gb.n.push(_w.x,_w.y,_w.z);gb.c.push(c.r,c.g,c.b)}}
function gbQuad(gb,a,b,c,d,col){const C=col.isColor?col:new THREE.Color(col);
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  for(const p of[a,b,c,a,c,d]){gb.p.push(p[0],p[1],p[2]);gb.n.push(nx,ny,nz);gb.c.push(C.r,C.g,C.b)}}
function gbMesh(gb,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(gb.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(gb.n,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(gb.c,3));return new THREE.Mesh(g,mat||new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))}

/* ===================== ZEM (s korytem potoků) ===================== */
let groundMesh=null;
/* vykreslený terén je pod cestou o kousek níž, ať trojúhelníky terénu neprorážejí povrch cesty (výšky pro postavy počítá gy, ty se nemění) */
function roadSink(x,z){const l=RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC));if(!l)return 0;let k=9;for(const s of l){if(s.bg)continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l);k=Math.min(k,Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t)-s.hw)}return k<.1?.16:k<1.1?.16*(1.1-k):0}
if(!JZ){const bx=M.box,S=TER?TER.s:10,X0=TER?TER.x0:bx[0],Z0=TER?TER.z0:bx[1],SUB=5;
 const i0=Math.floor((bx[0]-250-X0)/S),i1=Math.ceil((bx[2]+250-X0)/S),j0=Math.floor((bx[1]-250-Z0)/S),j1=Math.ceil((bx[3]+250-Z0)/S),nx=i1-i0+1;
 const pos=[],idx=[],bank=new Map();for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i*S,z=Z0+j*S;pos.push(x,TER?tNode(i,j)-H0:0,z)}
 const fine=c=>{const x=c[0]+S/2,z=c[1]+S/2;for(const s of WS){const q=closestOnSeg(x,z,s.ax,s.az,s.bx,s.bz);if(Math.hypot(x-q[0],z-q[1])<s.R+S*.75)return true}return false};
 /* jen buňky blízko vody mají jemnou síť */
 const nearR=new Set();for(const s of RPS)for(let i=Math.floor((Math.min(s.ax,s.bx)-RP_R-2-X0)/S);i<=Math.floor((Math.max(s.ax,s.bx)+RP_R+2-X0)/S);i++)for(let j=Math.floor((Math.min(s.az,s.bz)-RP_R-2-Z0)/S);j<=Math.floor((Math.max(s.az,s.bz)+RP_R+2-Z0)/S);j++)nearR.add(i+','+j);
 const nearRd=new Set();for(const s of RDS)for(let i=Math.floor((Math.min(s.ax,s.ax+s.ux*s.l)-s.hw-4-X0)/S);i<=Math.floor((Math.max(s.ax,s.ax+s.ux*s.l)+s.hw+4-X0)/S);i++)for(let j=Math.floor((Math.min(s.az,s.az+s.uz*s.l)-s.hw-4-Z0)/S);j<=Math.floor((Math.max(s.az,s.az+s.uz*s.l)+s.hw+4-Z0)/S);j++)nearRd.add(i+','+j);
 for(const q of PODJ){const R=q.R+q.hw+q.dep+4;for(let i=Math.floor((q.x-R-X0)/S);i<=Math.floor((q.x+R-X0)/S);i++)for(let j=Math.floor((q.z-R-Z0)/S);j<=Math.floor((q.z+R-Z0)/S);j++)nearR.add(i+','+j)}
 const nearW=new Set();for(const s of WS){for(let i=Math.floor((Math.min(s.ax,s.bx)-s.R-X0)/S)-1;i<=Math.floor((Math.max(s.ax,s.bx)+s.R-X0)/S)+1;i++)for(let j=Math.floor((Math.min(s.az,s.bz)-s.R-Z0)/S)-1;j<=Math.floor((Math.max(s.az,s.bz)+s.R-Z0)/S)+1;j++)nearW.add(i+','+j)}
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
   const ck=i+','+j,sb=nearR.has(ck)||(nearW.has(ck)&&fine([X0+i*S,Z0+j*S]))?SUB:nearRd.has(ck)?3:0;   /* jemná síť: voda a trať po 2 m, cesty po 3,3 m */
   if(sb){const base=pos.length/3,n=sb+1;
     for(let b=0;b<=sb;b++)for(let a=0;a<=sb;a++){const x=X0+(i+a/sb)*S,z=Z0+(j+b/sb)*S,c=carve(x,z);pos.push(x,gy(x,z)-c-(c<.05?Math.max(roadSink(x,z),PAM.ponor(x,z)):0),z);bank.set(pos.length/3-1,Math.min(1,c/1.2))}
     for(let b=0;b<sb;b++)for(let a=0;a<sb;a++){const p=base+b*n+a,q=p+1,r=p+n,t=r+1;idx.push(p,r,q,q,r,t)}}
   else{const a=(j-j0)*nx+(i-i0),b=a+1,c=a+nx,d=c+1;idx.push(a,c,b,b,c,d)}}
 const g=new THREE.BufferGeometry(),nv=pos.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();GFX.weld(g);
 {const uv=new Float32Array(nv*2);for(let i=0;i<nv;i++){uv[i*2]=pos[i*3]/6.5;uv[i*2+1]=pos[i*3+2]/6.5}g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
 /* břehy potoků: tmavší (hlína a kamení pod sněhem); jinde jemné přechody bílé */
 const col=new Float32Array(pos.length),c0=new THREE.Color(0xe9eff8),c2=new THREE.Color(0xd3deee),c1=new THREE.Color(0x7d776e),t=new THREE.Color(),wn=(x,z)=>.5+.25*Math.sin(x*.071+Math.sin(z*.043)*2)+.25*Math.sin(z*.063+Math.sin(x*.051)*2);
 for(let i=0;i<nv;i++){const k=bank.get(i)||0;t.copy(c0).lerp(c2,wn(pos[i*3],pos[i*3+2])).lerp(c1,k*.75);col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));
 groundMesh=new THREE.Mesh(g,phong({vertexColors:true,map:GFX.tex('snow'),specular:0x1a2233,shininess:18,bumpMap:GFX.q===2?GFX.tex('snow'):null,bumpScale:.05}));groundMesh.receiveShadow=true;scene.add(groundMesh)}

/* ===================== PÁSY: silnice, voda, koleje ===================== */
function ribbons(list,y,colorOf,widthOf,tile,hf){const P=[],C=[],U=[];tile=tile||6;hf=hf||gy;
  let wi=0,yo=0,cur=null;const V=(x,z)=>[x,hf(x,z,cur)+y+yo,z];
  for(const r0 of list){cur=r0;yo=(wi++%8)*0.01;   /* každá cesta o kousek výš, ať se v křižovatkách neprolínají */
    const w=widthOf(r0)/2,c=new THREE.Color(colorOf(r0));let acc=0;
    const pts=[],cut=[];for(let i=0;i<r0.p.length;i++){if(i>0){const[px,pz]=r0.p[i-1],[qx,qz]=r0.p[i],n=Math.ceil(Math.hypot(qx-px,qz-pz)/2);
        for(let k=1;k<n;k++){pts.push([px+(qx-px)*k/n,pz+(qz-pz)*k/n]);cut.push(true)}}pts.push(r0.p[i]);cut.push(false)}
    for(let i=1;i<pts.length;i++){const[ax,az]=pts[i-1],[bx,bz]=pts[i];let dx=bx-ax,dz=bz-az;const l=Math.hypot(dx,dz);if(l<0.05)continue;dx/=l;dz/=l;
      const ea=cut[i-1]?0:w*0.9,eb=cut[i]?0:w*0.9,nx=-dz*w,nz=dx*w,u0=(acc-ea)/tile,u1=(acc+l+eb)/tile;acc+=l;
      const a=V(ax-dx*ea+nx,az-dz*ea+nz),b=V(ax-dx*ea-nx,az-dz*ea-nz),c2=V(bx+dx*eb+nx,bz+dz*eb+nz),d=V(bx+dx*eb-nx,bz+dz*eb-nz);
      P.push(...a,...c2,...b,...b,...c2,...d);U.push(u0,1,u1,1,u0,0,u0,0,u1,1,u1,0);for(let k=0;k<6;k++)C.push(c.r,c.g,c.b)}}
  const g=tris(P,C);g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g}
/* pás cesty s texturou napříč: v zatáčkách souvislý (společné hrany úseků), okraje se rozplývají do sněhu */
function strip(list,y,widthOf,tile,hf){const P=[],U=[],I=[];
  for(const r of list){const p=r.p.filter((q,i,a)=>!i||Math.hypot(q[0]-a[i-1][0],q[1]-a[i-1][1])>.05);if(p.length<2)continue;const w=widthOf(r)/2,ext=Math.min(w*.9,1.2),D=[],m=w>1.5&&y>.06?2*Math.ceil(w/1.5):2;
    for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);D.push([(p[i][0]-p[i-1][0])/l,(p[i][1]-p[i-1][1])/l,l])}
    const row=(x,z,dx,dz,k,u)=>{for(let j=0;j<=m;j++){const o=(1-j*2/m)*w*k,X=x-dz*o,Z=z+dx*o;P.push(X,hf(X,Z)+y,Z);U.push(u,1-j/m)}};
    let acc=(Math.abs(p[0][0]*7+p[0][1]*3)%tile),n0=P.length/3,rows=0;const f=D[0],e=D[D.length-1];
    row(p[0][0]-f[0]*ext,p[0][1]-f[1]*ext,f[0],f[1],1,(acc-ext)/tile);rows++;
    for(let i=0;i<p.length;i++){const a=D[Math.max(0,i-1)],b=D[Math.min(D.length-1,i)];let dx=a[0]+b[0],dz=a[1]+b[1],l=Math.hypot(dx,dz);if(l<.2){dx=b[0];dz=b[1];l=1}dx/=l;dz/=l;const k=Math.min(1.45,1/Math.max(.35,dx*b[0]+dz*b[1]));
      row(p[i][0],p[i][1],dx,dz,k,acc/tile);rows++;
      if(i<D.length){const L=D[i][2],n=Math.ceil(L/2);for(let q=1;q<n;q++){row(p[i][0]+D[i][0]*L*q/n,p[i][1]+D[i][1]*L*q/n,D[i][0],D[i][1],1,(acc+L*q/n)/tile);rows++}acc+=L}}
    const z=p[p.length-1];row(z[0]+e[0]*ext,z[1]+e[1]*ext,e[0],e[1],1,(acc+ext)/tile);rows++;
    for(let i=0;i<rows-1;i++)for(let j=0;j<m;j++){const a=n0+i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;I.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const roadMesh=(list,w,tile,mat,ord,y)=>{const m=new THREE.Mesh(strip(list,y||.05,w,tile,y>.06?(x,z)=>Math.max(gy(x,z),roadH(x,z)):roadH),mat);m.receiveShadow=true;m.renderOrder=ord;return m};
/* drátěné pletivo */
function meshTex(){const S=256,n=8,q=S/n,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.strokeStyle='rgba(126,134,140,1)';x.lineWidth=2.3;   /* oka 6 cm, dlaždice 0,5 m */
  x.beginPath();for(let i=-n;i<=n*2;i++){x.moveTo(i*q,-2);x.lineTo(i*q+S+4,S+2);x.moveTo(i*q,-2);x.lineTo(i*q-S-4,S+2)}x.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const MESHTEX=meshTex();
const PO=(m,f)=>Object.assign(m,{polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
const roadMat=(k,f,sh,sp)=>PO(phong({map:GFX.tex(k),transparent:true,depthWrite:false,specular:sp||0x1c2028,shininess:sh||20}),f);
const MAT={pave:roadMat('pave',-3),path:roadMat('path',-3),track:roadMat('track',-3),road:roadMat('road',-4,34,0x2a2f3a),roadP:roadMat('main',-4,46,0x3a404c),
  snow:phong({color:0xe6ecf5,map:GFX.tex('snow'),specular:0x1a2233,shininess:18}),
  vc:phong({vertexColors:true,side:THREE.DoubleSide,specular:0x0b0d12,shininess:12}),mesh:new THREE.MeshLambertMaterial({map:MESHTEX,transparent:true,alphaTest:.03,depthWrite:false,side:THREE.DoubleSide})};
/* domy: omítka se zrnem a stopami, na střechách řady tašek a sníh (počítá se ve shaderu podle polohy; barvy domů z editoru zůstávají) */
MAT.house=phong({vertexColors:true,side:THREE.DoubleSide,specular:0x0b0d12,shininess:12});MAT.house.extensions={derivatives:true};
MAT.house.onBeforeCompile=s=>{s.uniforms.uN={value:GFX.tex('house')};s.uniforms.uS={value:GFX.editor||LETO?0:1};s.uniforms.uZ={value:JZ?.74:1};
  s.vertexShader='varying vec3 vWP;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*normal;');
  s.fragmentShader='varying vec3 vWP;varying vec3 vWN;uniform sampler2D uN;uniform float uS;uniform float uZ;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 wn=normalize(vWN);
   {float lg=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(vec3(lg),diffuseColor.rgb,uZ);}   /* tlumené barvy: denní světlo je jinak dělalo křiklavé */
   if(wn.y>.25){vec2 dh=length(wn.xz)>.05?normalize(wn.xz):vec2(1.,0.);float a=dot(vWP.xz,dh)/max(wn.y,.3)/.33,b=dot(vWP.xz,vec2(-dh.y,dh.x))/.27,pit=smoothstep(.995,.97,wn.y);
     float k=pit*(1.-smoothstep(.22,.6,fwidth(a))),r=fract(a),c=fract(b+.5*floor(a));diffuseColor.rgb*=1.-k*(.34*(1.-smoothstep(0.,.3,r))+.16*(1.-smoothstep(.0,.12,min(c,1.-c))));
     diffuseColor.rgb*=.86+.28*texture2D(uN,vWP.xz*.31).r;
     float n=texture2D(uN,vWP.xz*.075).b,m=texture2D(uN,vWP.xz*.5).r,sn=smoothstep(.40,.56,n*.8+m*.2+.10*wn.y)*uS;sn=mix(max(sn,.9*uS),sn,pit);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.92+.14*m),sn*.94);}
   else if(wn.y>-.25){vec2 q=vec2(dot(vWP.xz,normalize(vec2(-wn.z,wn.x))),vWP.y);diffuseColor.rgb*=(.945+.11*texture2D(uN,q*.55).r)*(.9+.19*texture2D(uN,q*vec2(.11,.06)).g);}}`)};
/* voda a koleje se nemění */
/* hladina: hrby kratší než ~50 m (násep trati, silnice) se odříznou – potok tam teče propustkem pod nimi */
const WLV=new Map();for(const r of M.w){const S=[];for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/3));for(let j=i===1?0:1;j<=n;j++)S.push([ax+(bx-ax)*j/n,az+(bz-az)*j/n])}
  const n=S.length,K=8,h=S.map(p=>gy(p[0],p[1])),win=(a,f)=>a.map((_,i)=>{let v=a[i];for(let k=Math.max(0,i-K);k<=Math.min(n-1,i+K);k++)v=f(v,a[k]);return v}),o=win(win(h,Math.min),Math.max);WLV.set(r,S.map((p,i)=>[p[0],p[1],Math.min(h[i],o[i])]))}
const waterH=(x,z,r)=>{const L=WLV.get(r),g=gy(x,z);if(!L)return g;let a=0,b=0;for(const p of L){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<64){const w=1/(d+.3);a+=w*p[2];b+=w}}return b?Math.min(g,a/b+.05):g};
if(JZ){const G=new Map();for(const S of WLV.values())for(const p of S){const k=Math.floor(p[0]/8)+','+Math.floor(p[1]/8);if(!G.has(k))G.set(k,[]);G.get(k).push(p)}
  CARVE_X=(x,z,c)=>{let a=0,b=0;const i=Math.floor(x/8),j=Math.floor(z/8);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const p of G.get((i+u)+','+(j+v))||[]){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<64){const w=1/(d+.3);a+=w*p[2];b+=w}}if(!b)return c;const h=gy(x,z)-a/b;return h>0?c+h*smooth(c/.9):c}}
const VODA_M=new THREE.Mesh(ribbons(M.w,0,()=>0x24384f,r=>r.w+0.5,6,(x,z,r)=>waterH(x,z,r)-(r.d||1.5)),PO(new THREE.MeshPhongMaterial({vertexColors:true,emissive:0x050b16,specular:0x8fa6cc,shininess:70}),-1));scene.add(VODA_M);
/* železnice: štěrkové lože (se svahy), dřevěné pražce po 0,6 m a dvě kolejnice (rozchod 1,435 m) */
function ballastTex(){const W=256,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let r=11;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
  x.fillStyle='#77746e';x.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){const g=90+R()*90|0;x.fillStyle=`rgb(${g},${g-4|0},${g-10|0})`;x.beginPath();x.ellipse(R()*W,R()*H,1+R()*2.6,1+R()*2,R()*3,0,7);x.fill()}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(40,36,32,${.3+R()*.4})`;x.fillRect(R()*W,R()*H,1+R()*2,1+R()*2)}
  for(let i=0;i<(LETO?0:90);i++){x.fillStyle=`rgba(245,248,252,${.35+R()*.45})`;x.beginPath();x.ellipse(R()*W,(R()<.5?R()*.18:1-R()*.18)*H,4+R()*14,2+R()*5,0,0,7);x.fill()}   /* sníh hlavně po krajích */
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
{const RL=M.rail||[];
  scene.add(new THREE.Mesh(ribbons(RL,0.04,()=>0xb9b6b0,()=>4.4,4,railLv),PO(new THREE.MeshLambertMaterial({vertexColors:true,map:ballastTex()}),-3)));     /* svahy lože */
  scene.add(new THREE.Mesh(ribbons(RL,0.16,()=>0xffffff,()=>3.0,3,railLv),PO(new THREE.MeshLambertMaterial({map:ballastTex()}),-4)));                       /* koruna lože */
  const segs=[],sl=[];
  if(!JZ)for(const r of RL){const p=r.p;let acc=.3;for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;
    const ux=(bx-ax)/L,uz=(bz-az)/L,n=Math.max(1,Math.ceil(L/2));
    for(let k=0;k<n;k++){const a=k*L/n,b=(k+1)*L/n;segs.push([ax+ux*a,az+uz*a,ax+ux*b,az+uz*b])}
    while(acc<L){sl.push([ax+ux*acc,az+uz*acc,Math.atan2(ux,uz)]);acc+=.6}acc-=L}}
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),v=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1);
  if(sl.length){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2.5,.14,.24),new THREE.MeshLambertMaterial({color:0x4a3a2c}),sl.length);
    sl.forEach(([x,z,f],i)=>{e.set(0,f,0);q.setFromEuler(e);m4.compose(v.set(x,railLv(x,z)+.23,z),q,sc);im.setMatrixAt(i,m4)});im.instanceMatrix.needsUpdate=true;scene.add(im)}
  if(segs.length){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.15,1),new THREE.MeshLambertMaterial({color:0x5c6066}),segs.length*2),
      top=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.012,1),new THREE.MeshLambertMaterial({color:0xc9ced6,emissive:0x15181c}),segs.length*2);let j=0;
    for(const[ax,az,bx,bz]of segs){const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,ha=railLv(ax,az),hb=railLv(bx,bz),f=Math.atan2(ux,uz),pt=-Math.atan2(hb-ha,L);
      e.set(pt,f,0);q.setFromEuler(e);
      for(const sd of[-.7175,.7175]){const mx=(ax+bx)/2+uz*sd,mz=(az+bz)/2-ux*sd,my=(ha+hb)/2+.375;
        sc.set(1,1,L+.02);m4.compose(v.set(mx,my,mz),q,sc);im.setMatrixAt(j,m4);m4.compose(v.set(mx,my+.08,mz),q,sc);top.setMatrixAt(j,m4);j++}}
    sc.set(1,1,1);im.instanceMatrix.needsUpdate=top.instanceMatrix.needsUpdate=true;scene.add(im,top)}}
/* železniční mosty: nosná deska, římsy se zábradlím a opěry na koncích (úseky RPS s br) */
{const gb=GB(),cc=new THREE.Color(0x9c9a94),cd=new THREE.Color(0x7d7b76),rl=new THREE.Color(0x3d4148);let run=[];
  const flush=()=>{if(!run.length)return;
    for(const s of run){const mx=(s.ax+s.bx)/2,mz=(s.az+s.bz)/2,my=(s.ha+s.hb)/2,ry=Math.atan2(s.ux,s.uz),pt=-Math.atan2(s.hb-s.ha,s.l);
      gbPrim(gb,'box',mx,my-.45,mz,5,.9,s.l+.05,ry,pt,cc);
      for(const sd of[-2.45,2.45]){const x=mx+s.uz*sd,z=mz-s.ux*sd;gbPrim(gb,'box',x,my+.1,z,.25,.5,s.l+.05,ry,pt,cd);gbPrim(gb,'box',x,my+.95,z,.06,.06,s.l+.05,ry,pt,rl);
        gbPrim(gb,'box',x,my+.62,z,.05,.7,.05,ry,0,rl)}}
    for(const[s,e]of[[run[0],0],[run[run.length-1],1]]){const x=e?s.bx:s.ax,z=e?s.bz:s.az,h=e?s.hb:s.ha,g=Math.min(gyRaw(x,z)-H0,h-1.2)-1,ry=Math.atan2(s.ux,s.uz),hh=h-.4-g;
      gbPrim(gb,'box',x,g+hh/2,z,6.2,hh,1.6,ry,0,cc)}
    run=[]};
  for(const s of RPS){const br=s.br&&!s.tun;if(br&&(!run.length||run[run.length-1].w===s.w&&Math.hypot(run[run.length-1].bx-s.ax,run[run.length-1].bz-s.az)<.1))run.push(s);else{flush();if(br)run.push(s)}}flush();
  if(gb.p.length)scene.add(GFX.shadow(gbMesh(gb,MAT.vc)))}
/* tunely podjezdů: kamenné portály s klenbou, vnitřek a násep nad nimi */
const TUNW=[];
{const gb=GB(),sn=[],snc=[],hs=(a,b)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q)},ST=[0x9c8f79,0xa89a80,0x8d8270,0xb0a48c,0x958a78],stone=(a,b)=>new THREE.Color(ST[Math.floor(hs(a,b)*5)]).multiplyScalar(.82+hs(b,a)*.25);
 for(const q of PODJ){const T=q.tun;if(!T)continue;const n=Math.max(2,Math.ceil((T.b-T.a)/1.2)),prof=[];
  /* profil otvoru: svislé stěny a klenba, nebo rovný překlad */
  if(T.arch){const hw=Math.max(1.2,T.o-T.w);prof.push([-T.w,-.4],[-T.w,hw]);for(let i=1;i<12;i++){const a=Math.PI*(1-i/12);prof.push([Math.cos(a)*T.w,hw+Math.sin(a)*(T.o-hw)])}prof.push([T.w,hw],[T.w,-.4])}else prof.push([-T.w,-.4],[-T.w,T.o],[T.w,T.o],[T.w,-.4]);
  const top=v=>{v=Math.abs(v);if(v>=T.w)return -1;if(!T.arch)return T.o;const hw=Math.max(1.2,T.o-T.w);return hw+(T.o-hw)*Math.sqrt(1-(v/T.w)**2)};
  const R=[];for(let i=0;i<=n;i++){const s=T.a+(T.b-T.a)*i/n,e=podAt(q,s),y=roadH(e[0],e[1]);R.push({e,y,s})}
  const at=(r,v,y)=>[r.e[0]-r.e[3]*v,y,r.e[1]+r.e[2]*v];
  for(let i=1;i<R.length;i++)for(let k=1;k<prof.length;k++){const a=R[i-1],b=R[i],p=prof[k-1],o=prof[k],c=stone(i+k*7,k).multiplyScalar(k<2||k>prof.length-2?.8:.95);gbQuad(gb,at(a,p[0],a.y+p[1]),at(b,p[0],b.y+p[1]),at(b,o[0],b.y+o[1]),at(a,o[0],a.y+o[1]),c)}
  /* čelní zdi z kvádrů */
  for(const[r,d]of[[R[0],-1],[R[R.length-1],1]]){const W=Math.min(T.w+7.5,T.w+T.o+2.8),cx=r.e[0]+r.e[2]*d*.05,cz=r.e[1]+r.e[3]*d*.05,E=v=>gyNas(cx-r.e[3]*v,cz+r.e[2]*v),pt=(v,y,o)=>[cx-r.e[3]*v+r.e[2]*d*(o||0),y,cz+r.e[2]*v+r.e[3]*d*(o||0)],cop=r.y+T.o+(T.arch?.75:.6);
   const tp=v=>Math.abs(v)<=T.w+.9?Math.max(cop,Math.min(E(v)+.12,cop+.5)):Math.max(E(v)+.1,cop-(Math.abs(v)-T.w-.9)*.62);
   const bw=.5,bh=.42;for(let v=-W;v<W-.01;v+=bw){const v1=v+bw,m=v+bw/2,lo=Math.max(top(v+.02),top(m),top(v1-.02)),lo2=T.arch?Math.min(...[v+.02,m,v1-.02].map(top)):lo,t0=tp(m);let y=r.y+(lo2>0?lo2:-.8);while(y<t0-.02){const y1=Math.min(t0,y+bh);gbQuad(gb,pt(v,y),pt(v1,y),pt(v1,y1),pt(v,y1),stone(Math.round(v*2)+91,Math.round(y*3)));y=y1}}
   /* věnec klenby / překlad, římsa, zábradlí */
   if(T.arch){const m=15,hw=Math.max(1.2,T.o-T.w);for(let i=0;i<m;i++){const A=Math.PI*(1-i/m),B2=Math.PI*(1-(i+1)/m),f=(a,k)=>pt(Math.cos(a)*(T.w+k),r.y+hw+Math.sin(a)*(T.o-hw+k),.1);const c=stone(i*3+5,i+2).multiplyScalar(1.12);gbQuad(gb,f(A,-.04),f(A,.5),f(B2,.5),f(B2,-.04),c)}}
   else gbQuad(gb,pt(-T.w-.5,r.y+T.o-.05,.08),pt(T.w+.5,r.y+T.o-.05,.08),pt(T.w+.5,r.y+T.o+.42,.08),pt(-T.w-.5,r.y+T.o+.42,.08),new THREE.Color(0xb9b4a8));
   const ry=Math.atan2(r.e[2],r.e[3]),ct=Math.max(cop,Math.min(E(0)+.12,cop+.5));gbPrim(gb,'box',cx,ct+.08,cz,(T.w+.9)*2+.3,.2,.6,ry,0,0xb4aea0);gbPrim(gb,'box',cx,ct+.2,cz,(T.w+.9)*2+.24,.05,.56,ry,0,0xeef2f7);
   for(const y of[.62,1.12])gbPrim(gb,'box',cx,ct+y,cz,(T.w+.9)*2,.05,.05,ry,0,0x39404a);for(let v=-T.w-.85;v<=T.w+.86;v+=(T.w+.85)/2){const p=pt(v,0);gbPrim(gb,'box',p[0],ct+.6,p[2],.06,1.1,.06,ry,0,0x39404a)}
   for(const sd of[-1,1]){const a=pt(sd*T.w,0),b=pt(sd*(T.w+4.5),0);TUNW.push([a[0],a[2],b[0],b[2]])}}
  for(let i=1;i<R.length;i++)for(const sd of[-1,1]){const a=at(R[i-1],sd*(T.w+.12),0),b=at(R[i],sd*(T.w+.12),0);TUNW.push([a[0],a[2],b[0],b[2]])}
  /* násep nad tunelem (zasněžený) */
  const W=T.w+6,m=Math.ceil(W*2/1),g=[];for(let i=0;i<R.length;i++){const r=R[i],row=[];for(let k=0;k<=m;k++){const v=-W+2*W*k/m,x=r.e[0]-r.e[3]*v,z=r.e[1]+r.e[2]*v;let y=gyNas(x,z)+.03;if(Math.abs(v)<T.w+.4)y=Math.max(y,r.y+T.o+.35);row.push([x,y,z])}g.push(row)}
  for(let i=1;i<g.length;i++)for(let k=1;k<=m;k++){const a=g[i-1][k-1],b=g[i-1][k],c=g[i][k],d=g[i][k-1];sn.push(...a,...d,...c,...a,...c,...b)}}
 if(gb.p.length)scene.add(GFX.shadow(gbMesh(gb,MAT.vc)));
 if(sn.length){const g=new THREE.BufferGeometry(),uv=[];for(let i=0;i<sn.length;i+=3)uv.push(sn[i]/6.5,sn[i+2]/6.5);g.setAttribute('position',new THREE.Float32BufferAttribute(sn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();GFX.weld(g);const mt=MAT.snow.clone();mt.side=THREE.DoubleSide;const me=new THREE.Mesh(g,mt);me.receiveShadow=true;scene.add(me)}}
if(!JZ){const P=M.poly.concat([M.poly[0]]);scene.add(new THREE.Mesh(ribbons([{p:P}],0.2,()=>0xd1495b,()=>0.7),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.55})))}

/* silnice + mosty (přestavitelné z editoru) */
const FOOT=['footway','path','steps'];
let roadGroup=new THREE.Group();scene.add(roadGroup);let BRIDGEWALLS=[];
function buildRoads(){M.r=roadsEff();scene.remove(roadGroup);roadGroup.traverse(o=>{if(o.geometry)o.geometry.dispose()});roadGroup=new THREE.Group();scene.add(roadGroup);
  const R=M.r;
  /* mosty: mostovka po úsecích přesně podle výšky vozovky, zábradlí jen tam, kde nevede jiná cesta */
  const gb=GB();BRIDGEWALLS=[];const cover=(x,z,r)=>{for(const s of RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC))||[]){if(s.r===r)continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l);if(Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t)<s.hw+.1)return true}return false};
  for(let i=0;i<RDS.length;i++){if(!RDS[i].bg)continue;let j=i;while(j+1<RDS.length&&RDS[j+1].bg&&RDS[j+1].r===RDS[i].r&&Math.hypot(RDS[j].ax+RDS[j].ux*RDS[j].l-RDS[j+1].ax,RDS[j].az+RDS[j].uz*RDS[j].l-RDS[j+1].az)<.05)j++;
    const r=RDS[i].r,foot=FOOT.includes(r.t)||r.t==='track',ww=RDS[i].hw+.25,deck=foot?0x6b4a32:0x8b9098,rail=foot?0x5a3d28:0x30353d,Q=[];
    for(let k=i;k<=j+1;k++){const a=RDS[Math.max(i,k-1)],b=RDS[Math.min(j,k)],e=k>j?RDS[j]:null,x=e?e.ax+e.ux*e.l:b.ax,z=e?e.az+e.uz*e.l:b.az;let dx=a.ux+b.ux,dz=a.uz+b.uz;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const m=ww/Math.max(.5,dx*b.ux+dz*b.uz),p=o=>{const X=x-dz*o,Z=z+dx*o;return[X,roadH(X,Z),Z]};Q.push([p(-m),p(m),p(-m+.08),p(m-.08)])}
    for(let k=1;k<Q.length;k++){const[a,b]=Q[k-1],[c,d]=Q[k],v=(p,y)=>[p[0],p[1]+y,p[2]];gbQuad(gb,v(a,-.02),v(b,-.02),v(d,-.02),v(c,-.02),deck);gbQuad(gb,v(a,-.62),v(c,-.62),v(d,-.62),v(b,-.62),deck);gbQuad(gb,v(a,-.62),v(a,-.02),v(c,-.02),v(c,-.62),deck);gbQuad(gb,v(b,-.62),v(d,-.62),v(d,-.02),v(b,-.02),deck);
      if(k===1)gbQuad(gb,v(a,-.62),v(b,-.62),v(b,-.02),v(a,-.02),deck);if(k===Q.length-1)gbQuad(gb,v(c,-.62),v(c,-.02),v(d,-.02),v(d,-.62),deck);
      for(const sd of[2,3]){const A=Q[k-1][sd],E=Q[k][sd],l=Math.hypot(E[0]-A[0],E[2]-A[2]);if(l<.05)continue;const mx=(A[0]+E[0])/2,my=(A[1]+E[1])/2,mz=(A[2]+E[2])/2;if(cover(A[0],A[2],r)||cover(E[0],E[2],r)||cover(mx,mz,r))continue;
        const ry=Math.atan2(E[0]-A[0],E[2]-A[2]),pt=-Math.atan2(E[1]-A[1],l),L=Math.hypot(l,E[1]-A[1])+.03,bar=(y,w,h,c)=>gbPrim(gb,'box',mx,my+y,mz,w,h,L,ry,pt,c),post=p=>gbPrim(gb,'box',p[0],p[1]+.48,p[2],.1,1,.1,ry,0,rail);
        if(foot){bar(.95,.1,.1,rail);bar(.5,.06,.06,rail);post(A);if(k===Q.length-1)post(E)}else{bar(.35,.25,.7,0x9aa0a8);bar(.73,.3,.06,0xeef2f7);bar(.95,.07,.07,rail)}
        BRIDGEWALLS.push([A[0],A[2],E[0],E[2]])}}
    i=j}
  /* pořadí vrstev: chodníky a pěšiny → polní cesty → silnice → hlavní silnice (renderOrder), okraje průsvitné */
  if(!JZ)chodniky();if(!JZ)roadGroup.add(roadMesh(R.filter(r=>r.t==='path'),r=>Math.max(1.6,r.w)+.5,6,MAT.path,1),
    roadMesh(R.filter(r=>r.t==='track'),r=>r.w+.7,8,MAT.track,3),roadMesh(R.filter(r=>!FOOT.includes(r.t)&&r.t!=='track'&&r.t!=='primary'),r=>r.w+.8,10,MAT.road,4),roadMesh(R.filter(r=>r.t==='primary'),r=>r.w+.7,9,MAT.roadP,5));
  /* mřížka úseků silnic (pro výšku na mostech) */
  RSEG.clear();for(const r of R)for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],s=[ax,az,bx,bz,Math.max(1.6,r.w)/2+.25];
    for(let gx=Math.floor((Math.min(ax,bx)-s[4])/RGC);gx<=Math.floor((Math.max(ax,bx)+s[4])/RGC);gx++)for(let gz=Math.floor((Math.min(az,bz)-s[4])/RGC);gz<=Math.floor((Math.max(az,bz)+s[4])/RGC);gz++){
      const k=gx+','+gz;if(!RSEG.has(k))RSEG.set(k,[]);RSEG.get(k).push(s)}}
  if(gb.p.length)roadGroup.add(GFX.shadow(gbMesh(gb,MAT.vc)));
  rebuildGR()}

let chodM=null;function chodniky(){if(chodM&&chodM.parent){chodM.parent.remove(chodM);chodM.geometry&&chodM.geometry.dispose()}const v=OBJEFF&&!GFX.editor;CHP=null;chodM=roadMesh(M.r.filter(r=>r.t==='footway'||r.t==='steps').map(r=>v&&r.t==='footway'?{...r,p:chodVid(r)}:r),r=>Math.max(1.6,r.w)+.3,2,MAT.pave,2);roadGroup.add(chodM);
  /* po posunutém chodníku se i chodí */if(v&&!GR.pos){GR.pos=true;const H=new Set();for(const r of M.r)if(r.t!=='footway')for(const q of r.p)H.add(Math.round(q[0]*2)+','+Math.round(q[1]*2));const D=new Map();for(const r of M.r)if(r.t==='footway')for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const n=Math.ceil(l/8);for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,K=Math.round(x*2)+','+Math.round(z*2),id=GR.key.get(K);if(id===undefined||D.has(id)||H.has(K))continue;const q=chodPosun(x,z,(b[0]-a[0])/l,(b[1]-a[1])/l,Math.max(1.5,r.w||2));D.set(id,[x+q[0],z+q[1]])}}for(const[i,q]of D)GR.n[i]=q}}
/* ===================== GRAF CEST (chůze, trasy) ===================== */
const GR={n:[],adj:[],key:new Map()};
function gNode(x,z){const k=Math.round(x*2)+','+Math.round(z*2);let id=GR.key.get(k);if(id===undefined){id=GR.n.length;GR.key.set(k,id);GR.n.push([x,z]);GR.adj.push([])}return id}
function rebuildGR(){GR.pos=false;GR.n.length=0;GR.adj.length=0;GR.key.clear();
  /* cena úseku: chodník a pěšina levnější (chodí se po nich), hlavní silnice dražší */
  const W={footway:.8,path:.9,track:1.1,primary:1.4};
  for(const r of M.r){if(r.t==='steps')continue;let prev=null;const w=W[r.t]||1;
    for(let i=0;i<r.p.length;i++){const[x,z]=r.p[i];
      if(i>0){const[px,pz]=r.p[i-1];const d=Math.hypot(x-px,z-pz),n=Math.ceil(d/8);
        for(let k=1;k<=n;k++){const id=gNode(px+(x-px)*k/n,pz+(z-pz)*k/n);if(prev!==null&&prev!==id){const l=w*Math.hypot(GR.n[id][0]-GR.n[prev][0],GR.n[id][1]-GR.n[prev][1]);GR.adj[prev].push([id,l]);GR.adj[id].push([prev,l])}prev=id}}
      else prev=gNode(x,z)}}}
function nearestNode(x,z){let b=-1,bd=1e9;for(let i=0;i<GR.n.length;i++){const d=(GR.n[i][0]-x)**2+(GR.n[i][1]-z)**2;if(d<bd){bd=d;b=i}}return b}
function findPath(a,b,G){G=G||GR;/* A* */const N=G.n.length,g=new Float64Array(N).fill(Infinity),from=new Int32Array(N).fill(-1),open=new Set([a]),h=i=>Math.hypot(G.n[i][0]-G.n[b][0],G.n[i][1]-G.n[b][1]);
  const f=new Float64Array(N).fill(Infinity);g[a]=0;f[a]=h(a);
  while(open.size){let c=-1,cf=Infinity;for(const i of open)if(f[i]<cf){cf=f[i];c=i}if(c===b)break;open.delete(c);
    for(const[nb,l]of G.adj[c]){const t=g[c]+l;if(t<g[nb]){g[nb]=t;from[nb]=c;f[nb]=t+h(nb);open.add(nb)}}}
  if(from[b]===-1&&a!==b)return null;const out=[];for(let c=b;c!==-1;c=from[c])out.push(G.n[c]);return out.reverse()}
/* dveře: z editoru, jinak na kraji domu směrem k nejbližší cestě */
function doorOf(b){const dv=b.ov&&b.ov.dv;let e,t;
  if(dv&&dv.e<b.p.length){e=dv.e;t=dv.t}else{const ni=nearestNode(b.cx,b.cz),[nx,nz]=GR.n[ni]||[b.cx,b.cz+5];const q=distToBuilding(b,nx,nz);e=q.e;t=q.t}
  const E=edgeOf(b,e),mg=((dv&&+dv.w)||1)/2+.2;t=clamp(t,Math.min(.5,mg/E.l),Math.max(.5,1-mg/E.l));const cx=E.ax+(E.bx-E.ax)*t,cz=E.az+(E.bz-E.az)*t;
  const od=dv&&+dv.o>0?+dv.o:1.4,x=cx+E.nx*od,z=cz+E.nz*od,ni=nearestNode(x,z),[nx,nz]=GR.n[ni]||[x,z];
  return {x,z,node:ni,road:Math.hypot(nx-cx,nz-cz),e,t,cp:[cx,cz],E}}

/* chodník, který v mapě leží napůl v silnici, se posune na její okraj (nikdy do domu nebo plotu); tam, kde silnici přechází, zůstane */
let CHP=null;
function chodPlot(x,z){if(!CHP){CHP=new Map();for(const o of OBJEFF||[]){if(!o.p||o.k!=='plot')continue;for(let i=1;i<o.p.length;i++){const a=o.p[i-1],b=o.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.6);for(let k=0;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/(n||1),a[1]+(b[1]-a[1])*k/(n||1)],c=Math.floor(q[0]/4)+','+Math.floor(q[1]/4);if(!CHP.has(c))CHP.set(c,[]);CHP.get(c).push(q)}}}}
  let m=9;const i=Math.floor(x/4),j=Math.floor(z/4);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of CHP.get((i+a)+','+(j+b))||[])m=Math.min(m,Math.hypot(q[0]-x,q[1]-z));return m}
function chodPosun(x,z,ux,uz,w){let bd=0,b=null;for(const s of RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC))||[]){if(FOOT.includes(s.r.t)||s.r.t==='track'||s.bg||Math.abs(s.ux*ux+s.uz*uz)<.8)continue;const t=(x-s.ax)*s.ux+(z-s.az)*s.uz;if(t<-1||t>s.l+1)continue;const v=(x-s.ax)*-s.uz+(z-s.az)*s.ux,W=Math.max(1.6,s.r.w||3)/2,k=W+w/2+.12-Math.abs(v);if(Math.abs(v)<W*.45)return[0,0];if(k>-2.4&&k<4&&(b?k>bd:Math.abs(k)>.12)){bd=k;const g=Math.sign(v);b=[-s.uz*g,s.ux*g]}}
  if(!b)return[0,0];if(bd<0)return[b[0]*bd,b[1]*bd];for(let k=bd;k>.15;k-=.15){const X=x+b[0]*k,Z=z+b[1]*k;if(!insideAny(X,Z,w/2+.1)&&chodPlot(X,Z)>w/2)return[b[0]*k,b[1]*k]}return[0,0]}
function chodVid(r){const w=Math.max(1.5,r.w||2),S=[];for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const n=Math.max(1,Math.ceil(l/2.5)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;for(let k=i>1?1:0;k<=n;k++)S.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,...chodPosun(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,ux,uz,w),k===n])}
  if(!S.some(q=>q[2]||q[3]))return r.p;
  return S.map((q,i)=>{let x=0,z=0,n=0;for(let j=-2;j<=2;j++){const e=S[clamp(i+j,0,S.length-1)];x+=e[2];z+=e[3];n++}return[q[0]+x/n,q[1]+z/n]})}

/* práh dveří (absolutní výška): dv.y = výška prahu nad terénem (dveře v patře se schody), dv.o = jak daleko před dveřmi stojí družina (výchozí 1,4 m) */
function doorSill(b,d){const dv=b.ov&&b.ov.dv;return gyC(d.cp[0],d.cp[1])+((dv&&+dv.y)||0)}

/* obyvatelé domu: m muži, z ženy, h holky, k kluci; z editoru (ov.ob), jinak náhodně podle domu */
function obyvDef(b){if(!b.adr||GARAGE.includes(b.t)||b.t==='barn')return {m:0,z:0,h:0,k:0};
  const H=n=>((b.i*2654435761+n*40503)>>>0)%1000/1000,ad=1+Math.floor(H(1)*2.6),dt=Math.floor(H(2)*3.4);
  let m=0,z=0;if(ad>=2){m=1;z=1;if(ad>2)(H(3)<.5?m++:z++)}else(H(3)<.45?m=1:z=1);
  let h=0,k=0;for(let i=0;i<dt;i++)H(10+i)<.5?h++:k++;return {m,z,h,k}}
/* pes u domu a popelnice u domu: z editoru (ov.pes / ov.pop = 1 ano, 0 ne), jinak náhodně podle domu */
function bydli(b){return !!b.adr&&!GARAGE.includes(b.t)&&b.t!=='barn'}
function pes(b){const v=b.ov&&b.ov.pes;if(v!==undefined&&v!=='')return !!+v;return bydli(b)&&hash(b.i*7+3)<.22}
function kolo(b){const v=b.ov&&b.ov.kolo;if(v!==undefined&&v!=='')return !!+v;return bydli(b)&&hash(b.i*13+7)<.15}
function popel(b){const v=b.ov&&b.ov.pop;if(v!==undefined&&v!=='')return !!+v;return bydli(b)&&hash(b.i*11+5)<.6}
function obyv(b){const o=b.ov&&b.ov.ob;if(!o)return obyvDef(b);const c=v=>Math.max(0,Math.min(9,Math.round(+v||0)));return {m:c(o.m),z:c(o.z),h:c(o.h),k:c(o.k)}}

/* ===================== BUDOVY: vykreslení ===================== */
const WALLS=[0xf1e3c6,0xe8d1a8,0xd9dccf,0xf4efe6,0xcfd8c4,0xe9c9a6,0xd6c2b0,0xeadfcd];
const SNOW=new THREE.Color(0xf4f7fc);
const hash=i=>((i*2654435761)>>>0)%1000/1000;
const ROOF_OK=['house','residential','yes','detached','barn','semidetached_house','apartments'];
function wallColor(b){if(b.ov.cs)return new THREE.Color(b.ov.cs);
  return new THREE.Color(b.t==='barn'?0xa0826d:b.t==='garage'||b.t==='shed'?0xb8b8b8:b.t==='industrial'?0xbfc4cc:b.t==='apartments'?0xd9d4c7:WALLS[Math.floor(hash(b.i)*WALLS.length)])}
function roofColor(b){return b.ov.cr?new THREE.Color(b.ov.cr):b.rc?(LETO?new THREE.Color('#'+b.rc):new THREE.Color('#'+b.rc).lerp(SNOW,.3)):LETO?new THREE.Color(0x8b8a86):SNOW.clone()}
const GARAGE=['garage','shed','garages'];
/* střecha: sedlová (s), valbová (v), pultová (u) přes obdélník kolem domu; null = plochá */
/* díly střechy (ov.rp) – pro střechy do L, T, U…: každý díl = obdélník se svou střechou
   {x,z: střed vůči původnímu středu domu (jako prvky střechy), a: natočení hřebene (°), l: délka podél hřebene, w: šířka, st: s/v/u/p, r: výška střechy, y: posun okapu (m), os/oo: přesah u štítu / u okapu} */
/* přesahy střechy: os = u štítu (na koncích hřebene), oo = u okapu; z dílu, jinak z domu, jinak 0,45 m */
function roofO(b,q,k){const v=q&&q[k]!==undefined&&q[k]!==''&&q[k]!==null?q[k]:b.ov[k];return v!==undefined&&v!==''&&v!==null&&isFinite(+v)?Math.max(0,+v):.45}
/* výška stěny v rohu i (ov.ch = {roh: výška nad patou domu}); stěna i vede z rohu i-1 do rohu i */
function cornerH(b,i){const c=b.ov.ch,v=c&&c[i];return v!==undefined&&v!==null&&v!==''&&isFinite(+v)?Math.max(.5,+v):b.h}
const isNum=v=>v!==undefined&&v!==null&&v!==''&&isFinite(+v);
function hasCH(b){const c=b.ov.ch,w=b.ov.wh;if(c)for(const k in c)if(+k<b.p.length&&isNum(c[k]))return true;if(w)for(const k in w)if(+k<b.p.length&&Array.isArray(w[k]))return true;return false}
/* výška stěny i na začátku a na konci (m nad patou): ov.wh = {stěna:[začátek, konec]} jen pro tuto stěnu (na rozhraní se sousední vznikne schod), jinak výška rohu */
function wallEnds(b,i){const n=b.p.length,w=b.ov.wh&&b.ov.wh[i];return [w&&isNum(w[0])?Math.max(.5,+w[0]):cornerH(b,(i-1+n)%n),w&&isNum(w[1])?Math.max(.5,+w[1]):cornerH(b,i)]}
/* rovina, podle které se střecha nakloní, když mají stěny různé výšky (nejmenší čtverce přes rohy) */
function roofPlane(b){if(!+b.ov.rt||!hasCH(b))return null;const n0=b.p.length;   /* jen když je zapnuté „Naklonit střechu podle stěn“ (ov.rt) */
  let n=0,X=0,Z=0,Y=0,XX=0,ZZ=0,XZ=0,XY=0,ZY=0;
  b.p.forEach(([x,z],i)=>{const dx=x-b.cx,dz=z-b.cz,dy=(wallEnds(b,i)[1]+wallEnds(b,(i+1)%n0)[0])/2-b.h;n++;X+=dx;Z+=dz;Y+=dy;XX+=dx*dx;ZZ+=dz*dz;XZ+=dx*dz;XY+=dx*dy;ZY+=dz*dy});
  const A=[[n,X,Z],[X,XX,XZ],[Z,XZ,ZZ]],r=[Y,XY,ZY],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D=det(A);if(Math.abs(D)<1e-9)return {a:Y/n,gx:0,gz:0,cx:b.cx,cz:b.cz};const col=j=>A.map((row,i)=>row.map((v,k)=>k===j?r[i]:v));
  return {a:det(col(0))/D,gx:det(col(1))/D,gz:det(col(2))/D,cx:b.cx,cz:b.cz}}
const plY=(pl,x,z)=>pl?pl.a+pl.gx*(x-pl.cx)+pl.gz*(z-pl.cz):0;
function roofParts(b){const L=b.ov.rp;if(!Array.isArray(L)||!L.length)return null;const mr=(+b.ov.mr||0),pl=roofPlane(b);
  return L.map(q=>{const[cx,cz]=b.tf(b.c0[0]+(+q.x||0),b.c0[1]+(+q.z||0)),ang=((+q.a||0)+mr)*Math.PI/180,ux=Math.cos(ang),uz=Math.sin(ang),os=roofO(b,q,'os'),oo=roofO(b,q,'oo'),l=Math.max(1,+q.l||6)/2,w=Math.max(1,+q.w||5)/2;
    let st=q.st||'s',rh=q.r!==undefined&&q.r!==''?+q.r:Math.min(4.2,w*2*.42);if(st==='p'){st='s';rh=.12}
    const u0=-l-os,u1=l+os,v0=-w-oo,v1=w+oo,k=st==='v'?Math.min(w+oo,l+os-.1):0;
    return {st,ux,uz,vx:-uz,vz:ux,u0,u1,v0,v1,vm:0,k,rh,y:b.top+(+q.y||0),cx,cz,part:true,og:os,oe:oo,pl,gs:q.gs||null,cr:q.cr||null,pv:st==='s'&&Array.isArray(q.pv)&&rh>.3?q.pv.map(h=>Math.min(rh*.95,Math.max(0,+h||0))):null}})}
/* polovalba: pv = [výška useknutého vršku štítu na začátku, na konci] (m od hřebene dolů) */
/* ov.ra = jemné natočení střechy (°), ov.rox/roz = posun střechy (m, východ/jih), ov.roy = posun okapu nahoru/dolů, ov.gs = štíty {0|1: {r posun dovnitř, bal balkon, bd přesah desky, zt/zh/zc zábradlí, c barva desky}} */
function roofInfo(b){const ov=b.ov,st=ov.st||'a';
  b._RS=roofParts(b);if(b._RS)return b._RS[0];
  const autoRoof=ROOF_OK.includes(b.t)&&b.p.length<=8&&(b.r===undefined||b.r>=.8);
  if(!(st==='s'||st==='v'||st==='u'||(st==='a'&&autoRoof)))return null;
  let best=0,ang=0;for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){const dx=b.p[i][0]-b.p[j][0],dz=b.p[i][1]-b.p[j][1],l=Math.hypot(dx,dz);if(l>best){best=l;ang=Math.atan2(dz,dx)}}
  ang+=(+ov.ot||0)*Math.PI/2+(+ov.ra||0)*Math.PI/180;
  const ux=Math.cos(ang),uz=Math.sin(ang),vx=-uz,vz=ux;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
  for(const[x,z]of b.p){const u=(x-b.cx)*ux+(z-b.cz)*uz,v=(x-b.cx)*vx+(z-b.cz)*vz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  const W=v1-v0;
  if(st==='a'&&!(Math.abs(b.a)/((u1-u0)*W)>0.72&&W<17))return null;
  const os=roofO(b,null,'os'),oo=roofO(b,null,'oo');u0-=os;u1+=os;v0-=oo;v1+=oo;
  const low=b.r===undefined||b.r<.8;
  const rh=st==='u'?(low?Math.min(3,W*.3):b.r):(st!=='a'&&low)?Math.min(4.2,W*0.42):b.r!==undefined?(st==='a'?Math.min(b.r,W*.7):b.r):Math.min(4.2,W*0.42);
  const k=st==='v'?Math.min((v1-v0)/2,(u1-u0)/2-.1):0;
  return {st:st==='a'?'s':st,ux,uz,vx,vz,u0,u1,v0,v1,vm:(v0+v1)/2,k,rh,y:b.top+(+ov.roy||0),cx:b.cx+(+ov.rox||0),cz:b.cz+(+ov.roz||0),og:os,oe:oo,pl:roofPlane(b),gs:ov.gs||null}}
/* výška střechy v bodě */
function roofY(R,x,z){if(!R)return null;const d=plY(R.pl,x,z),u=(x-R.cx)*R.ux+(z-R.cz)*R.uz,v=(x-R.cx)*R.vx+(z-R.cz)*R.vz;
  if(u<R.u0||u>R.u1||v<R.v0||v>R.v1)return R.y+d;const hh=(R.v1-R.v0)/2;
  if(R.st==='u')return R.y+d+R.rh*(v-R.v0)/(R.v1-R.v0);
  let t=1-Math.abs(v-R.vm)/hh;if(R.st==='v'&&R.k>0)t=Math.min(t,Math.min(u-R.u0,R.u1-u)/R.k);if(R.pv)for(const e of[0,1])if(R.pv[e])t=Math.min(t,1-R.pv[e]/R.rh+(e?R.u1-u:u-R.u0)/hh);return R.y+d+R.rh*clamp(t,0,1)}
/* štít nad stěnou: 0 = na začátku hřebene, 1 = na konci; jinak null */
function gableEnd(b,R,E){if(!R||R.part||!(R.st==='s'||R.st==='u'))return null;if(Math.abs(E.dx*R.ux+E.dz*R.uz)>.35)return null;
  const mx=(E.ax+E.bx)/2,mz=(E.az+E.bz)/2,u=(mx-R.cx)*R.ux+(mz-R.cz)*R.uz;if(Math.abs(u-(R.u0+R.og))<1.2)return 0;if(Math.abs(u-(R.u1-R.og))<1.2)return 1;return null}
function roofYb(b,x,z){const R=b._R!==undefined?b._R:(b._R=roofInfo(b));
  if(b._RS){let m=null;for(const P of b._RS){const u=(x-P.cx)*P.ux+(z-P.cz)*P.uz,v=(x-P.cx)*P.vx+(z-P.cz)*P.vz;if(u<P.u0||u>P.u1||v<P.v0||v>P.v1)continue;const y=roofY(P,x,z);if(m===null||y>m)m=y}return m===null?b.top:m}
  const y=roofY(R,x,z);return y===null?b.top:y}
function gableRec(R,e){const g=R&&R.gs&&R.gs[e];if(!g)return 0;return clamp(+g.r||0,0,Math.max(0,(R.u1-R.u0)/2-R.og-1))}
/* prvky na střeše: střešní okno, vikýř pultový, vikýř sedlový (poloha vůči původnímu středu domu) */
const ROOF_EL={o:{n:'Střešní okno',w:.8,d:1.1},vp:{n:'Vikýř pultový',w:2.2,h:1.4,d:3},vs:{n:'Vikýř sedlový',w:2.2,h:1.3,d:3},fv:{n:'Solární panely',w:4,d:1.7},vt:{n:'Vikýř lichoběžníkový',w:3.2,h:1.3,d:3}};
const elOpt=(el,k)=>el[k]!==undefined&&el[k]!==''?+el[k]:ROOF_EL[el.k][k];
/* poloha a natočení prvku: f = směr dolů po střeše (vodorovně), s = napříč */
/* zafixuje směr prvku střechy podle spádu v místě, kde právě je */
function roofElFix(b,el){if(el.fa!==undefined&&el.fa!=='')return;const r=el.rot;el.rot=0;const F=roofElFrame(b,el);el.rot=r;
  const q0=b.itf(F.x,F.z),q1=b.itf(F.x+F.f[0],F.z+F.f[1]);el.fa=Math.round(Math.atan2(q1[0]-q0[0],q1[1]-q0[1])*1800/Math.PI)/10;if(el.rot===undefined)delete el.rot}
function roofElFrame(b,el){const[x,z]=b.tf(b.c0[0]+el.x,b.c0[1]+el.z),e=.12;
  let gx=roofYb(b,x+e,z)-roofYb(b,x-e,z),gz=roofYb(b,x,z+e)-roofYb(b,x,z-e),l=Math.hypot(gx,gz);
  let fx,fz;if(l<1e-4){const R=b._R;fx=R?R.vx:0;fz=R?R.vz:1}else{fx=-gx/l;fz=-gz/l}
  /* uložený směr (el.fa, ° v souřadnicích domu) – prvek se při posunu sám neotáčí */
  if(el.fa!==undefined&&el.fa!==''&&isFinite(+el.fa)){const t=+el.fa*Math.PI/180,p0=b.tf(b.c0[0],b.c0[1]),p1=b.tf(b.c0[0]+Math.sin(t),b.c0[1]+Math.cos(t)),dx=p1[0]-p0[0],dz=p1[1]-p0[1],dl=Math.hypot(dx,dz)||1;fx=dx/dl;fz=dz/dl}
  const a=(+el.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),f=[fx*ca-fz*sa,fx*sa+fz*ca];
  return {x,z,f,s:[f[1],-f[0]],y:roofYb(b,x,z)}}
function gbTri(gb,a,b,c,col){const C=col.isColor?col:new THREE.Color(col);
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;
  for(const p of[a,b,c]){gb.p.push(p[0],p[1],p[2]);gb.n.push(nx/l,ny/l,nz/l);gb.c.push(C.r,C.g,C.b)}}
const LIT=0xffcf73,DARK=0x1c2638;
function pushQuad(win,winC,a,b,c,d,col){const C=new THREE.Color(col);win.push(...a,...b,...c,...a,...c,...d);for(let q=0;q<6;q++)winC.push(C.r,C.g,C.b)}
function roofElement(b,el,gb,win,winC,wall,roofC,frame,seed){const F0=roofElFrame(b,el),{x,z,f,s}=F0,w=elOpt(el,'w'),d=elOpt(el,'d');
  const P=(sa,fa,y)=>[x+s[0]*sa+f[0]*fa,y,z+s[1]*sa+f[1]*fa],rY=(sa,fa)=>roofYb(b,x+s[0]*sa+f[0]*fa,z+s[1]*sa+f[1]*fa);
  const lit=el.sv!==undefined&&el.sv!==''?+el.sv:hash(seed)<(b.ov.sv!==undefined&&b.ov.sv!==''?+b.ov.sv:.58);
  if(el.k==='o'){const fr=new THREE.Color(el.rm||'#3b3f46'),q=(sa,fa,dy)=>P(sa,fa,rY(sa,fa)+dy);
    gbQuad(gb,q(-w/2,-d/2,.06),q(w/2,-d/2,.06),q(w/2,d/2,.06),q(-w/2,d/2,.06),fr);
    const i=.08;pushQuad(win,winC,q(-w/2+i,-d/2+i,.09),q(w/2-i,-d/2+i,.09),q(w/2-i,d/2-i,.09),q(-w/2+i,d/2-i,.09),lit?LIT:DARK);return}
  if(el.k==='fv'){/* solární panely: tmavě modrá deska se spárami, bez sněhu */const q=(sa,fa,dy)=>P(sa,fa,rY(sa,fa)+dy),n=Math.max(1,Math.round(w)),m=Math.max(1,Math.round(d/1.7)),c=new THREE.Color(el.c||'#16233f'),fr=new THREE.Color('#5b6675');
    gbQuad(gb,q(-w/2,-d/2,.1),q(w/2,-d/2,.1),q(w/2,d/2,.1),q(-w/2,d/2,.1),fr);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=-w/2+i*w/n+.03,e=-w/2+(i+1)*w/n-.03,g=-d/2+j*d/m+.03,k=-d/2+(j+1)*d/m-.03;pushQuad(win,winC,q(a,g,.13),q(e,g,.13),q(e,k,.13),q(a,k,.13),c)}return}
  const h=elOpt(el,'h'),wc=el.c?new THREE.Color(el.c):wall,rc=el.cr?new THREE.Color(el.cr):roofC,fc=new THREE.Color(el.rm||frame);
  if(el.k==='vt'){/* lichoběžníkové čelo (el.tz = poměr horní hrany), šikmé boky i vršek jsou střecha */
    const yF=rY(0,0),a=w/2,t=a*(+el.tz||.55),top=yF+h,o=.35,ov=.12;
    gbQuad(gb,P(-a,0,yF-.25),P(a,0,yF-.25),P(a,0,yF),P(-a,0,yF),wc);gbQuad(gb,P(-a,0,yF),P(a,0,yF),P(t,0,top),P(-t,0,top),wc);
    gbQuad(gb,P(-t-.1,o,top+ov),P(t+.1,o,top+ov),P(t+.1,-d,top+ov),P(-t-.1,-d,top+ov),rc);
    for(const sd of[-1,1]){const q=[P(sd*(a+.15),o,yF-.02),P(sd*(t+.1),o,top+ov),P(sd*(t+.1),-d,top+ov),P(sd*(a+.15),-d,yF-.02)];gbQuad(gb,...(sd<0?q:q.reverse()),rc);gbQuad(gb,P(sd*(a+.02),o-.02,yF-.1),P(sd*(t),o-.02,top),P(sd*(t),-d,top),P(sd*(a+.02),-d,yF-.1),fc)}
  }
  const yF=rY(0,0),yB=rY(0,-d),eave=yF+h,w2=w/2,o=.25,sed=el.k==='vs',gh=sed?(+el.g||w*.4):0,tB=sed?eave:eave+d*.12;
  if(el.k!=='vt'){for(const sd of[-1,1]){const sa=sd*w2;gbQuad(gb,P(sa,0,rY(sa,0)-.25),P(sa,-d,rY(sa,-d)-.25),P(sa,-d,tB),P(sa,0,eave),wc)}
  gbQuad(gb,P(-w2,0,rY(-w2,0)-.25),P(w2,0,rY(w2,0)-.25),P(w2,0,eave),P(-w2,0,eave),wc);
  gbQuad(gb,P(-w2,-d,yB-.25),P(w2,-d,yB-.25),P(w2,-d,tB),P(-w2,-d,tB),wc);
  if(sed){gbTri(gb,P(-w2,0,eave),P(w2,0,eave),P(0,0,eave+gh),wc);gbTri(gb,P(-w2,-d,eave),P(w2,-d,eave),P(0,-d,eave+gh),wc);
    const eL=eave-o*gh/w2,rg=eave+gh+.05;
    /* pořadí rohů podle strany, aby lícem byla vždy horní plocha (sníh a tašky na obou stranách) */
    for(const sd of[-1,1]){const q=[P(sd*(w2+o),o,eL),P(0,o,rg),P(0,-d,rg),P(sd*(w2+o),-d,eL)];gbQuad(gb,...(sd<0?q:q.reverse()),rc)}}
  else gbQuad(gb,P(-w2-o,o,eave+.03-o*.12),P(w2+o,o,eave+.03-o*.12),P(w2+o,-d,tB+.05),P(-w2-o,-d,tB+.05),rc)}
  /* okna v čele vikýře: el.wo = [{x od levého kraje čela, y spodní hrana nad střechou u čela, w, h, p příčky, c rám, s svítí}] (jako okna ve stěně);
     bez el.wo jedno automatické okno (staré el.on/ow/oh/oy/op) */
  const ry=Math.atan2(f[0],f[1]),L=dormerWins(el);
  for(const q of L){const ww=q.w,wh=q.h,sa=q.x-w2,Y=yF+q.y+wh/2,qc=q.c?new THREE.Color(q.c):fc,ql=q.s!==undefined&&q.s!==''?!!+q.s:lit;
    const at=(ds,dy,dd)=>[x+s[0]*(sa+ds)+f[0]*dd,Y+dy,z+s[1]*(sa+ds)+f[1]*dd];
    {const c=at(0,0,.03);gbPrim(gb,'box',c[0],c[1],c[2],ww+.16,wh+.16,.06,ry,0,qc)}
    pushQuad(win,winC,at(-ww/2,-wh/2,.08),at(ww/2,-wh/2,.08),at(ww/2,wh/2,.08),at(-ww/2,wh/2,.08),ql?LIT:DARK);
    const pr=WIN_P[q.p]?q.p:'s',hw=ww/2,hh=wh/2,Vb=(ds,y0,y1)=>{const c=at(ds,(y0+y1)/2,.1);gbPrim(gb,'box',c[0],c[1],c[2],.05,y1-y0,.03,ry,0,qc)},Hb=y=>{const c=at(0,y,.1);gbPrim(gb,'box',c[0],c[1],c[2],ww,.05,.03,ry,0,qc)};
    if(pr==='k'){Vb(0,-hh,hh);Hb(hh*.25)}else if(pr==='s')Vb(0,-hh,hh);else if(pr==='h')Hb(0);else if(pr==='3'){Vb(-hw/3,-hh,hh);Vb(hw/3,-hh,hh)}else if(pr==='ns')Hb(hh*.45);else if(pr==='nss'){Hb(hh*.45);Vb(0,-hh,hh*.45)}
    {const c=at(0,-wh/2-.06,.14);gbPrim(gb,'box',c[0],c[1],c[2],ww+.25,.07,.2,ry,0,0xf2f5fa)}}}
/* okna vikýře jako seznam (vlastní el.wo, jinak jedno automatické) */
function dormerWins(el){const w=elOpt(el,'w'),h=elOpt(el,'h');
  if(Array.isArray(el.wo))return el.wo.map(q=>({x:+q.x,y:+q.y||0,w:Math.max(.2,+q.w||.8),h:Math.max(.2,+q.h||.9),p:q.p,c:q.c,s:q.s}));
  if(el.on===0||el.on==='0')return[];
  const dw=Math.max(.3,Math.min(w*.55,w-.4)),dh=Math.max(.3,Math.min(h*.6,h-.3)),ww=clamp(+el.ow||dw,.2,w-.1),wh=clamp(+el.oh||dh,.2,Math.max(.2,h-.1)),yc=Math.max(.3,h*.55)+(+el.oy||0);
  return [{x:w/2,y:yc-wh/2,w:ww,h:wh,p:el.op,c:null,s:undefined}]}
/* okna jedné stěny: vlastní (ov.wo[i]) nebo automaticky; x = vzdálenost od začátku stěny, y = výška středu nad domem */
function wallWins(b,i,E,door){const ov=b.ov,c=ov.wo&&ov.wo[i];if(c)return c.map(w=>({x:+w.x,y:+w.y,w:+w.w||1.1,h:+w.h||1.2,c:w.c,s:w.s,k:w.k,p:w.p}));
  if(b.h<4||GARAGE.includes(b.t)||E.l<2)return[];const sz=+ov.ov||1;
  const cnt=ov.ok&&ov.ok[i]!==undefined?+ov.ok[i]:(E.l<4?0:Math.min(3,Math.floor(E.l/4.2)));if(!cnt)return[];
  const rows=[];for(let yy=1.9;yy<b.h-.9;yy+=2.8)rows.push(yy);if(!rows.length)rows.push(Math.min(1.9,b.h*.5));
  const out=[],hw=.55*sz;for(const yy of rows)for(let k=0;k<cnt;k++){const t=(k+1)/(cnt+1)*E.l;
    if(door&&door.e===i&&yy===rows[0]&&Math.abs(t-door.t*E.l)<hw+.8)continue;out.push({x:t,y:yy,w:1.1*sz,h:1.2*sz})}
  return out}
function doorDrawn(b){const dv=b.ov.dv;return dv?!dv.none:!!(b.adr&&!GARAGE.includes(b.t))}
/* pata otvoru = terén u stěny v místě otvoru (dům může stát ve svahu) */
function opBase(b,E,x){return gyC(E.ax+E.dx*x+E.nx*.3,E.az+E.dz*x+E.nz*.3)}
/* otvory (ov.op) jako seznam s polohou na stěně: {e, u0,u1 (od kraje), y0,y1 (absolutní výška), z hloubka zapuštění, t typ, c, j, bl = 1 bez levého ostění (rohová veranda otevřená i z boku)}
   typ t: z = zapuštěný (výchozí), p = průchod skrz (bez zadní plochy), s = sklo (průhledný kus stěny), n = neviditelný kus stěny */
const OP_T={z:'Zapuštěný (výklenek)',p:'Průchod skrz zeď',s:'Průhledný – sklo',n:'Průhledný – bez stěny'};
function wallTopAt(b,i,u){const E=edgeOf(b,i),[a,c]=wallEnds(b,i);return b.y0+a+(c-a)*clamp(u/E.l,0,1)}
/* hloubka domu od stěny dovnitř (pro průchod skrz) */
function depthAcross(b,E,x){const px=E.ax+E.dx*x-E.nx*.05,pz=E.az+E.dz*x-E.nz*.05;let d=.25;while(d<80&&inPoly(px-E.nx*d,pz-E.nz*d,b.p))d+=.25;return d}
function opList(b){const o=b.ov.op,L=[];if(!o)return L;
  for(const k of Object.keys(o)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);
    for(const q of o[k]){const t=OP_T[q.t]?q.t:'z',w=Math.max(.2,+q.w||2),h=Math.max(.2,+q.h||2),x=clamp(+q.x||0,w/2,Math.max(w/2,E.l-w/2)),y0=opBase(b,E,x)+(+q.y||0);
      const u0=Math.max(.05,x-w/2),u1=Math.min(E.l-.05,x+w/2),top=Math.min(wallTopAt(b,i,u0),wallTopAt(b,i,u1))-.03;
      const z=q.z!==undefined&&q.z!==''?+q.z:(t==='p'?depthAcross(b,E,x):.3);
      L.push({e:i,E,t,u0,u1,y0:Math.max(b.gmin-.35,y0),y1:Math.min(top,y0+h),z:clamp(z,.02,t==='p'?80:3),c:q.c,j:q.j,bl:q.bl})}}return L.filter(o=>o.y1>o.y0+.05)}
/* je bod (x od kraje, y nad patou domu) na stěně i uvnitř otvoru? → otvor */
function opAt(OPS,i,x,Y){if(!OPS||!OPS.length)return null;for(const o of OPS)if(o.e===i&&x>=o.u0-.01&&x<=o.u1+.01&&Y>=o.y0-.01&&Y<=o.y1+.01)return o;return null}
/* stěny po jedné (s dírami pro otvory, vlastní výškou v rozích, barvou a průhledností) + vnitřek otvoru + horní plocha */
function wallsWithHoles(b,base,OPS,wall,roofC,glz){const out=[],P=b.p,n=P.length,ov=b.ov,cc=(c,k,A)=>{for(let q=0;q<k;q++)A.push(c.r,c.g,c.b)};
  const topAt=i=>{const k=(i+n)%n;return b.y0+Math.min(wallEnds(b,k)[1],wallEnds(b,(k+1)%n)[0])},V2=P.map(([x,z])=>new THREE.Vector2(x,-z)),capT=THREE.ShapeUtils.triangulateShape(V2,[]);
  const cap=(yf,c)=>{const pos=[],col=[];for(const t of capT)for(const k of t){pos.push(P[k][0],yf(k),P[k][1]);col.push(c.r,c.g,c.b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();out.push(g)};
  cap(k=>topAt(k),roofC);
  const pos=[],col=[],tw=ov.tw||{},wc=ov.wc||{};let see=false;
  for(let i=0;i<n;i++){const E=edgeOf(b,i),we=wallEnds(b,i),tA=b.y0+we[0],tB=b.y0+we[1],W=(u,y,d)=>[E.ax+E.dx*u+E.nx*(d||0),y,E.az+E.dz*u+E.nz*(d||0)],wcol=wc[i]?new THREE.Color(wc[i]):wall;
    if(tw[i]==='s'){glz.push(...W(0,base),...W(E.l,base),...W(E.l,tB),...W(0,base),...W(E.l,tB),...W(0,tA));see=true;continue}
    if(tw[i]==='n'){see=true;continue}
    const ops=OPS.filter(o=>o.e===i);
    const outer=[new THREE.Vector2(0,base),new THREE.Vector2(E.l,base),new THREE.Vector2(E.l,tB),new THREE.Vector2(0,tA)];
    const holes=ops.map(o=>[new THREE.Vector2(o.u0,o.y0),new THREE.Vector2(o.u0,o.y1),new THREE.Vector2(o.u1,o.y1),new THREE.Vector2(o.u1,o.y0)]);
    const pts=outer.concat(...holes),tri=THREE.ShapeUtils.triangulateShape(outer,holes);
    for(const t of tri){let[a,c,d]=t.map(k=>W(pts[k].x,pts[k].y));
      const nx=(c[1]-a[1])*(d[2]-a[2])-(c[2]-a[2])*(d[1]-a[1]),nz=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);if(nx*E.nx+nz*E.nz<0)[c,d]=[d,c];
      pos.push(...a,...c,...d);cc(wcol,3,col)}
    for(const o of ops){if(o.t!=='z')see=true;
      if(o.t==='s'){glz.push(...W(o.u0,o.y0),...W(o.u1,o.y0),...W(o.u1,o.y1),...W(o.u0,o.y0),...W(o.u1,o.y1),...W(o.u0,o.y1));continue}
      if(o.t==='n')continue;
      const pc=new THREE.Color(o.c||'#33302c'),jc=o.j?new THREE.Color(o.j):wcol.clone().multiplyScalar(.82),jl=jc.clone().multiplyScalar(1.1),jd=jc.clone().multiplyScalar(.78),z=-o.z;
      const q=(A,B,C,D,c,up)=>{if(up&&((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]))*up<0)[B,D]=[D,B];pos.push(...A,...B,...C,...A,...C,...D);cc(c,6,col)};   /* up: líc nahoru 1 / dolů −1 (kvůli sněhu) */
      if(o.t==='z')q(W(o.u0,o.y0,z),W(o.u1,o.y0,z),W(o.u1,o.y1,z),W(o.u0,o.y1,z),pc);      /* zadní plocha (průchod ji nemá) */
      if(!o.bl)q(W(o.u0,o.y0,0),W(o.u0,o.y0,z),W(o.u0,o.y1,z),W(o.u0,o.y1,0),jl);                 /* ostění vlevo */
      q(W(o.u1,o.y0,z),W(o.u1,o.y0,0),W(o.u1,o.y1,0),W(o.u1,o.y1,z),jd);                 /* ostění vpravo */
      q(W(o.u0,o.y1,0),W(o.u0,o.y1,z),W(o.u1,o.y1,z),W(o.u1,o.y1,0),jd,-1);              /* nadpraží */
      q(W(o.u0,o.y0,z),W(o.u0,o.y0,0),W(o.u1,o.y0,0),W(o.u1,o.y0,z),jl,1)}}               /* práh */
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();out.push(g)}
  if(see)cap(()=>b.y0+.03,wall.clone().multiplyScalar(.45));   /* podlaha, když je do domu vidět */
  return out}
const GLASS_MAT=new THREE.MeshLambertMaterial({color:0xa9c7dd,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});
/* příčky oken */
const WIN_P={k:'Kříž (výchozí)',n:'Bez příček',s:'Svislá',h:'Vodorovná',3:'Tři díly',ns:'Nadsvětlík',nss:'Nadsvětlík + svislá'};
/* střecha jednoho obdélníku: horní plocha, podbití (spodní plocha), čelo, štíty v rovině stěn (posunuté dovnitř = lodžie) a balkon před štítem */
/* gs[e].gc = barva štítu, díl střechy cr = vlastní barva krytiny */
function roofGeo(b,R,gb,glz,wall,roofC){if(R.cr)roofC=new THREE.Color(R.cr);const gW=e=>R.gs&&R.gs[e]&&R.gs[e].gc?new THREE.Color(R.gs[e].gc):wall;const{u0,u1,v0,v1,vm,k,rh,y,ux,uz,vx,vz}=R,og=R.og,oe=R.oe,T=.14,ov=b.ov;
  const P=(u,v,yy)=>{const x=R.cx+u*ux+v*vx,z=R.cz+u*uz+v*vz;return [x,yy+plY(R.pl,x,z),z]},dn=p=>[p[0],p[1]-T,p[2]];
  const sof=ov.cp?new THREE.Color(ov.cp):roofC.clone().multiplyScalar(.6),fas=sof.clone().multiplyScalar(.85);
  const uw0=u0+og,uw1=u1-og,vw0=v0+oe,vw1=v1-oe,hh=(v1-v0)/2;
  const rec=[gableRec(R,0),gableRec(R,1)];
  /* líc plochy nahoru (1) nebo dolů (−1) – podle toho se kreslí sníh a tašky */
  const ny=(a,b,d)=>(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),upQ=(k,a,b,c,d,col)=>ny(a,b,c)*k>0?gbQuad(gb,a,b,c,d,col):gbQuad(gb,d,c,b,a,col),upT=(k,a,b,c,col)=>ny(a,b,c)*k>0?gbTri(gb,a,b,c,col):gbTri(gb,c,b,a,col);
  const edge=(p,q)=>gbQuad(gb,p,q,dn(q),dn(p),fas);
  if(R.st==='u'){const yv=v=>y+rh*(v-v0)/(v1-v0),A=P(u0,v0,y),Bq=P(u1,v0,y),C=P(u1,v1,y+rh),D=P(u0,v1,y+rh);
    upQ(1,A,Bq,C,D,roofC);upQ(-1,dn(A),dn(Bq),dn(C),dn(D),sof);edge(A,Bq);edge(Bq,C);edge(C,D);edge(D,A);
    for(const e of[0,1]){const ug=e?uw1-rec[1]:uw0+rec[0];gbQuad(gb,P(ug,vw0,y),P(ug,vw1,y),P(ug,vw1,yv(vw1)-T),P(ug,vw0,yv(vw0)-T),wall)}
    gbQuad(gb,P(uw0+rec[0],vw1,y),P(uw1-rec[1],vw1,y),P(uw1-rec[1],vw1,yv(vw1)-T),P(uw0+rec[0],vw1,yv(vw1)-T),wall)}
  else{const A=P(u0,v0,y),Bq=P(u1,v0,y),Cq=P(u1,v1,y),D=P(u0,v1,y),R0=P(u0+k,vm,y+rh),R1=P(u1-k,vm,y+rh);
    const pv=R.pv&&(R.pv[0]||R.pv[1])?R.pv:null;
    if(pv){const vh=e=>hh*pv[e]/rh,X=e=>e?u1:u0,S=e=>e?-1:1,Hp=(e,s)=>P(X(e),vm+s*vh(e),y+rh-pv[e]),Rr=e=>P(X(e)+S(e)*vh(e),vm,y+rh);
      for(const s of[-1,1]){const L=[s<0?A:D,s<0?Bq:Cq,Hp(1,s),Rr(1),Rr(0),Hp(0,s)];for(let i=1;i<5;i++){upT(1,L[0],L[i],L[i+1],roofC);upT(-1,dn(L[0]),dn(L[i]),dn(L[i+1]),sof)}}
      for(const e of[0,1])if(pv[e]){upT(1,Hp(e,-1),Hp(e,1),Rr(e),roofC);upT(-1,dn(Hp(e,-1)),dn(Hp(e,1)),dn(Rr(e)),sof)}
      edge(A,Bq);edge(D,Cq);
      for(const e of[0,1]){const a=e?Bq:A,d=e?Cq:D;edge(a,Hp(e,-1));if(pv[e])edge(Hp(e,-1),Hp(e,1));edge(Hp(e,1),d);
        const ug=e?uw1-rec[1]:uw0+rec[0],ys=v=>Math.min(y+rh*(1-Math.abs(v-vm)/hh),pv[e]?y+rh-pv[e]+Math.abs(ug-X(e))*rh/hh:1e9)-T,vq=Math.max(0,hh*(1-(ys(vm)+T-y)/rh)),pp=(v,yy)=>P(ug,v,yy),yb=y-.22,G=[pp(vw0,yb),pp(vw0,ys(vw0)),pp(vm-vq,ys(vm)),pp(vm+vq,ys(vm)),pp(vw1,ys(vw1)),pp(vw1,yb)],gw=gW(e);
        for(let i=1;i<5;i++)gbTri(gb,G[0],G[i],G[i+1],gw);
        const gg=R.gs&&R.gs[e];if(gg&&gg.tc){const ty=+gg.ty||0,vv=Math.min((vw1-vw0)/2,hh*(1-(ty+T)/rh)),uo=ug+(e?.03:-.03),tc=new THREE.Color(gg.tc);if(y+ty<ys(vm)){const q=[P(uo,vm-vv,y+ty),P(uo,vm-vq,ys(vm)),P(uo,vm+vq,ys(vm)),P(uo,vm+vv,y+ty)];gbTri(gb,q[0],q[1],q[2],tc);gbTri(gb,q[0],q[2],q[3],tc)}}}
    }else{upQ(1,A,Bq,R1,R0,roofC);upQ(1,D,Cq,R1,R0,roofC);upQ(-1,dn(A),dn(Bq),dn(R1),dn(R0),sof);upQ(-1,dn(D),dn(Cq),dn(R1),dn(R0),sof);
    edge(A,Bq);edge(D,Cq);
    if(R.st==='v'){upT(1,A,R0,D,roofC);upT(1,Bq,Cq,R1,roofC);upT(-1,dn(A),dn(R0),dn(D),sof);upT(-1,dn(Bq),dn(Cq),dn(R1),sof);edge(A,D);edge(Bq,Cq)}
    else{edge(A,R0);edge(R0,D);edge(Bq,R1);edge(R1,Cq);
      const ys=v=>y+rh*(1-Math.abs(v-vm)/hh)-T;
      for(const e of[0,1]){const ug=e?uw1-rec[1]:uw0+rec[0],yb=rec[e]?y:y-.22,p1=P(ug,vw0,yb),p2=P(ug,vw0,ys(vw0)),p3=P(ug,vm,ys(vm)),p4=P(ug,vw1,ys(vw1)),p5=P(ug,vw1,yb);   /* štít trochu přes stěnu – bez škvíry, když není dům přesně pravoúhlý */
        const gw=gW(e);gbTri(gb,p1,p2,p3,gw);gbTri(gb,p1,p3,p4,gw);gbTri(gb,p1,p4,p5,gw);
        /* gs[e].tc = barva horní části štítu (dřevo) od výšky ty nad okapem */const gg=R.gs&&R.gs[e];if(gg&&gg.tc){const ty=+gg.ty||0,vv=Math.min((vw1-vw0)/2,hh*(1-(ty+T)/rh)),uo=ug+(e?.03:-.03),tc=new THREE.Color(gg.tc);if(vv>.1){const a=P(uo,vm-vv,y+ty),b2=P(uo,vm+vv,y+ty),c1=P(uo,vm-vv,ys(vm-vv)),c2=P(uo,vm+vv,ys(vm+vv)),t=P(uo,vm,ys(vm));gbTri(gb,a,c1,t,tc);gbTri(gb,a,t,c2,tc);gbTri(gb,a,c2,b2,tc)}}}}}}
  /* balkon před štítem (deska a zábradlí) */
  /* by = posun podlahy balkonu proti okapu (záporný = níž, dorovná se i stěna pod štítem), pi = šířka zděných pilířků po stranách, tr = výška vodorovného trámu ve štítu nad okapem */
  if(R.gs&&R.st!=='v')for(const e of[0,1]){const g=R.gs[e];if(!g)continue;const by=+g.by||0,sgn=e?-1:1;
    if(+g.tr&&R.st==='s'){const vv=hh*(1-+g.tr/rh)-.05,ut=(e?u1-og*.55:u0+og*.55),A=P(ut,vm-vv,y+ +g.tr),Bq=P(ut,vm+vv,y+ +g.tr);if(vv>.2)gbPrim(gb,'box',(A[0]+Bq[0])/2,A[1],(A[2]+Bq[2])/2,.16,.2,Math.hypot(Bq[0]-A[0],Bq[2]-A[2]),Math.atan2(Bq[0]-A[0],Bq[2]-A[2]),0,sof)}
    if(!+g.bal)continue;const sg=e?-1:1,uw=e?uw1:uw0,bd=g.bd!==undefined&&g.bd!==''?Math.max(0,+g.bd):.25,uo=uw-sg*bd,ui=uw+sg*rec[e],TT=.2,c=new THREE.Color(g.c||'#d8d4cc');
    const yb=y+by+.03,pi=+g.pi||0;
    if(by<0){gbQuad(gb,P(ui,vw0,yb-TT),P(ui,vw1,yb-TT),P(ui,vw1,y),P(ui,vw0,y),wall);for(const[va,vb]of[[vw0,vw0+pi],[vw1-pi,vw1]])if(pi){/* pilířek od podlahy balkonu ke střeše */const top=v=>Math.min(y+rh*(1-Math.abs(v-vm)/hh)-T,y+.75),q=[P(uo,va,yb-TT),P(uo,vb,yb-TT),P(uo,vb,top(vb)),P(uo,va,top(va))],r=[P(ui,va,yb-TT),P(ui,vb,yb-TT),P(ui,vb,top(vb)),P(ui,va,top(va))];gbQuad(gb,...q,wall);for(const[i,j]of[[0,3],[1,2]])gbQuad(gb,q[i],r[i],r[j],q[j],wall);gbQuad(gb,q[3],q[2],r[2],r[3],wall)}}
    const a=P(uo,vw0,yb),bb=P(ui,vw0,yb),cq=P(ui,vw1,yb),d=P(uo,vw1,yb),dd=p=>[p[0],p[1]-TT,p[2]];
    upQ(1,a,bb,cq,d,c);upQ(-1,dd(a),dd(bb),dd(cq),dd(d),c);gbQuad(gb,a,d,dd(d),dd(a),c);gbQuad(gb,a,bb,dd(bb),dd(a),c);gbQuad(gb,d,cq,dd(cq),dd(d),c);
    /* zábradlí jen tam, kde nad ním je střecha dost vysoko */
    if((g.zt||'nerez')!=='zadne'){const ii=sg*.04,need=(+g.zh||1)+.15+T+by;let va=vw0+.04+pi,vb=vw1-.04-pi;
      if(R.st==='u'){if(rh>0)va=Math.max(va,v0+need/rh*(v1-v0))}else{const lim=rh>need?hh*(1-need/rh):0;va=Math.max(va,vm-lim);vb=Math.min(vb,vm+lim)}
      if(vb-va>.3)railing(gb,glz,pi?[P(uo+ii,va,yb),P(uo+ii,vb,yb)]:[P(ui,va,yb),P(uo+ii,va,yb),P(uo+ii,vb,yb),P(ui,vb,yb)],+g.zh||1,g.zt||'nerez',g.zc)}}}
/* spodek střechy nad bodem (null = není pod střechou) */
function roofUnder(b,x,z){const L=b._RS||(b._R?[b._R]:[]);let m=null;for(const P of L){const u=(x-P.cx)*P.ux+(z-P.cz)*P.uz,v=(x-P.cx)*P.vx+(z-P.cz)*P.vz;if(u<P.u0||u>P.u1||v<P.v0||v>P.v1)continue;const y=roofY(P,x,z)-.14;if(m===null||y>m)m=y}return m}
/* stěna pod štítem (štít kreslí střecha) nebo vysoká stěna pultové střechy → bez dorovnání */
function underGable(b,E){const L=b._RS||(b._R?[b._R]:[]),mx=(E.ax+E.bx)/2,mz=(E.az+E.bz)/2;
  for(const P of L){if(P.st==='v')continue;const u=(mx-P.cx)*P.ux+(mz-P.cz)*P.uz,v=(mx-P.cx)*P.vx+(mz-P.cz)*P.vz;if(v<P.v0-.5||v>P.v1+.5||u<P.u0-.5||u>P.u1+.5)continue;
    const along=Math.abs(E.dx*P.ux+E.dz*P.uz);if(along<.35&&(Math.abs(u-(P.u0+P.og))<1.5||Math.abs(u-(P.u1-P.og))<1.5))return true;
    if(P.st==='u'&&along>.9&&Math.abs(v-(P.v1-P.oe))<1.5)return true}return false}
/* dorovnání stěny až ke střeše, když je stěna nižší než střecha nad ní (snížená stěna nezůstane otevřená) */
function wallInfill(b,gb){const ov=b.ov,tw=ov.tw||{},wc=ov.wc||{},n=b.p.length;if(!b._R&&!b._RS)return;
  for(let i=0;i<n;i++){if(ov.nf&&ov.nf[i])continue;if(tw[i])continue;const E=edgeOf(b,i);if(underGable(b,E))continue;const c=wc[i]?new THREE.Color(wc[i]):wallColor(b),k=Math.max(1,Math.ceil(E.l/.5));let prev=null;
    for(let j=0;j<=k;j++){const u=E.l*j/k,x=E.ax+E.dx*u,z=E.az+E.dz*u,t=wallTopAt(b,i,u),r=roofUnder(b,x-E.nx*.02,z-E.nz*.02),cur={x,z,t,r:r===null?t:Math.max(t,r)};
      if(prev&&(prev.r>prev.t+.01||cur.r>cur.t+.01))gbQuad(gb,[prev.x,prev.t,prev.z],[cur.x,cur.t,cur.z],[cur.x,cur.r,cur.z],[prev.x,prev.r,prev.z],c);prev=cur}}}
/* detaily domu: sokl, okapy a svody, komíny, stříška a světlo u dveří, orámování oken. Výchozí podoba je odhad podle domu (hash), z editoru jde každá věc změnit:
   dso výška soklu (0 = bez; nad 1 m se u oken nepřerušuje), dsc barva; dok okapy 1/0, doc barva; dko počet komínů, dkc barva, dkp poloha podél hřebene −1…1; dks vzdálenost komínu od hřebene (m); dst stříška 1/0; dsa orámování oken 1/0, dsb barva orámování */
function detOpt(b,k){const v=b.ov[k],set=v!==undefined&&v!==''&&v!==null,h=n=>hash(b.i*31+n),ob=bydli(b),pit=!!b._R;
  switch(k){case'dso':return set?Math.max(0,+v):ob?.4+Math.round(h(1)*3)*.1:0;case'dsc':return set?v:['#8a857c','#6f6a63','#7d6a58','#8f7a66','#5f646b'][Math.floor(h(2)*5)];
    case'dok':return set?+v:(ob&&pit?1:0);case'doc':return set?v:['#6b4a38','#8d949d','#d9dadb','#4a3b33'][Math.floor(h(3)*4)];
    case'dko':return set?Math.min(4,+v):(ob&&pit&&b.t!=='apartments'?1:0);case'dkc':return set?v:h(4)<.6?'#8f4a38':'#b9b2a6';case'dkp':return set?Math.max(-1,Math.min(1,+v)):(h(5)-.5)*1.1;
    case'dst':return set?+v:(ob&&h(6)<.5?1:0);case'dsa':return set?+v:(ob&&h(7)<.35?1:0)}}
function houseExtras(b,gb,door,holes,win,winC){const so=detOpt(b,'dso');
  if(so>0){const c=new THREE.Color(detOpt(b,'dsc')),y0=b.gmin-.4,y1=b.y0+so,o=.03;for(let i=0;i<b.p.length;i++){if(b.ov.tw&&b.ov.tw[i])continue;const E=edgeOf(b,i);if(E.l<.15)continue;
      const cut=holes.filter(q=>q.e===i&&q.y<y1&&!(q.wn&&so>1)).map(q=>[q.a,q.b]).sort((a,b)=>a[0]-b[0]),seg=[];let s=-o;for(const[a,z]of cut){if(a>s)seg.push([s,a]);s=Math.max(s,z)}if(s<E.l+o)seg.push([s,E.l+o]);
      for(const[a,z]of seg){const p=(t,y,d)=>[E.ax+E.dx*t+E.nx*d,y,E.az+E.dz*t+E.nz*d];gbQuad(gb,p(a,y0,o),p(z,y0,o),p(z,y1,o),p(a,y1,o),c);gbQuad(gb,p(a,y1,o),p(z,y1,o),p(z,y1+.02,-.02),p(a,y1+.02,-.02),c)}}}
  const RL=b._RS||(b._R?[b._R]:[]);
  if(detOpt(b,'dok')&&!RL.some(R=>R.pl)){const c=new THREE.Color(detOpt(b,'doc'));RL.forEach((R,ri)=>{const at=(u,v)=>[R.cx+u*R.ux+v*R.vx,R.cz+u*R.uz+v*R.vz],yg=R.y-.09,ru=Math.atan2(R.ux,R.uz);
      for(const sd of R.st==='u'?[-1]:[-1,1]){const v=sd<0?R.v0-.05:R.v1+.05,m=at((R.u0+R.u1)/2,v);gbPrim(gb,'cyl6',m[0],yg,m[1],.13,R.u1-R.u0,.13,ru,Math.PI/2,c);
        /* svod u rohu domu */const u=(sd<0)===(ri%2===0)?R.u0+R.og+.18:R.u1-R.og-.18,vw=sd<0?R.v0+R.oe-.07:R.v1-R.oe+.07,w=at(u,vw),t=at(u,v),q=distToBuilding(b,w[0],w[1]);if(q.d>.25)continue;const gr=gyC(w[0],w[1]),dy=.3,dl=Math.hypot(t[0]-w[0],t[1]-w[1]),L=Math.hypot(dl,dy);
        gbPrim(gb,'cyl6',(w[0]+t[0])/2,yg-dy/2,(w[1]+t[1])/2,.085,L,.085,Math.atan2(t[0]-w[0],t[1]-w[1]),Math.atan2(dl,dy),c);gbPrim(gb,'cyl6',w[0],(yg-dy+gr)/2,w[1],.085,Math.max(.1,yg-dy-gr),.085,0,0,c)}
      if(R.st==='v')for(const u of[R.u0-.05,R.u1+.05]){const m=at(u,R.vm);gbPrim(gb,'cyl6',m[0],yg,m[1],.13,R.v1-R.v0,.13,Math.atan2(R.vx,R.vz),Math.PI/2,c)}})}
  const nk=detOpt(b,'dko');if(nk>0&&b._R){const R=RL[0],c=new THREE.Color(detOpt(b,'dkc')),hu=Math.max(.2,(R.u1-R.u0)/2-(R.st==='v'?R.k:0)-1.1),uc=(R.u0+R.u1)/2,vm=R.st==='u'?(R.v0+R.v1*3)/4:(R.v0+R.v1)/2,sv=b.ov.dks!==undefined&&b.ov.dks!==''?+b.ov.dks:(hash(b.i*31+8)<.5?-1:1)*Math.min(.55,(R.v1-R.v0)*.08),ru=Math.atan2(R.ux,R.uz);
    for(let k=0;k<nk;k++){const u=uc+Math.max(-1,Math.min(1,detOpt(b,'dkp')+(nk>1?(k/(nk-1)-.5)*1.2:0)))*hu,x=R.cx+u*R.ux+(vm+sv)*R.vx,z=R.cz+u*R.uz+(vm+sv)*R.vz,y=roofY(R,x,z),top=Math.max(y+.8,R.y+R.rh+.65);
      gbPrim(gb,'box',x,(y-.5+top)/2,z,.52,top-y+.5,.46,ru,0,c);gbPrim(gb,'box',x,top+.04,z,.66,.09,.6,ru,0,0x9a968e);gbPrim(gb,'cyl6',x,top+.17,z,.2,.2,.2,ru,0,0x6b3a2a);gbPrim(gb,'box',x,y+.06,z,.62,.16,.6,ru,0,0x6f757c)}}
  if(door&&door.drawn&&!opList(b).some(q=>q.e===door.e)){const E=door.E,dv=b.ov.dv||{},dw=+dv.w||1,dh=+dv.h||2.12,gh=doorSill(b,door),ry=Math.atan2(E.nx,E.nz),at=(s,d)=>[door.cp[0]+E.dx*s+E.nx*d,door.cp[1]+E.dz*s+E.nz*d],yt=gh+dh+.34;
    if(detOpt(b,'dst')&&yt<b.y0+b.h-.15){const p=at(0,.5);gbPrim(gb,'box',p[0],yt,p[1],dw+.42,.07,1.04,ry,.16,0x5d4634);gbPrim(gb,'box',p[0],yt+.075,p[1],dw+.36,.07,.98,ry,.16,0xf0f4fa);for(const s of[-1,1]){const q=at(s*(dw/2+.13),.3);gbPrim(gb,'box',q[0],yt-.24,q[1],.055,.055,.72,ry,-.75,0x5d4634)}}
    if(bydli(b)){const s=(door.t*E.l>1.3?1:-1)*(dw/2+.32),P=(a,y,d)=>{const q=at(s+a,d);return[q[0],y,q[1]]},y=gh+dh-.12;if(door.t*E.l+s>.15&&door.t*E.l+s<E.l-.15){const q=at(s,.07);gbPrim(gb,'box',q[0],y,q[1],.13,.24,.12,ry,0,0x2b2e33);for(const[a,d,a2,d2]of[[-.045,.135,.045,.135]])pushQuad(win,winC,P(a,y-.08,d),P(a2,y-.08,d2),P(a2,y+.07,d2),P(a,y+.07,d),0xffe2a0)}}}}
function houseParts(b){const ov=b.ov,geos=[],win=[],winC=[],glz=[];
  const wall=wallColor(b),roofC=roofColor(b);b._R=undefined;const R0=roofInfo(b);b._R=R0;const R=R0;
  const sh=new THREE.Shape(b.p.map(([x,z])=>new THREE.Vector2(x,-z)));
  const base=b.gmin-0.4,OPS=opList(b);
  const manual=OPS.length||hasCH(b)||(ov.tw&&Object.keys(ov.tw).length)||(ov.wc&&Object.keys(ov.wc).length);
  if(!manual){let g=new THREE.ExtrudeGeometry(sh,{depth:b.top-base,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,base,0);if(g.index)g=g.toNonIndexed();
    const n=g.attributes.normal,cols=new Float32Array(n.count*3);
    for(let i=0;i<n.count;i++){const c=n.getY(i)>0.7?roofC:wall;cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b}
    g.setAttribute('color',new THREE.BufferAttribute(cols,3));geos.push(g)}
  else geos.push(...wallsWithHoles(b,base,OPS,wall,roofC,glz));
  {const rg=GB();for(const RR of (b._RS||(R0?[R0]:[])))roofGeo(b,RR,rg,glz,wall,roofC);wallInfill(b,rg);if(rg.p.length)geos.push(gbMesh(rg).geometry)}
  const frame=ov.rm||'#dedbd2',fgb=GB(),holes=[],samb=detOpt(b,'dsa')?ov.dsb?new THREE.Color(ov.dsb):wall.clone().lerp(new THREE.Color(0xffffff),wall.r+wall.g+wall.b>2.45?-.0:.55):null;if(samb&&!ov.dsb&&wall.r+wall.g+wall.b>2.45)samb.multiplyScalar(.8);
  /* dveře */
  let door=null;
  if(doorDrawn(b)||b.adr){door=doorOf(b);door.drawn=doorDrawn(b)}
  if(door&&door.drawn){const d=door,E=d.E,dv=ov.dv||{},dc=new THREE.Color(dv.c||'#5a3a24'),fr=new THREE.Color(dv.f||'#d9d4c8');
    const dr=opAt(OPS,d.e,d.t*E.l,doorSill(b,d)+1),dz0=dr&&dr.t==='z'?-dr.z:0,cx=d.cp[0]+E.nx*(.04+dz0),cz=d.cp[1]+E.nz*(.04+dz0),gh=doorSill(b,d),dw=+dv.w||1,dh=+dv.h||2.12,ry=Math.atan2(E.nx,E.nz);
    gbPrim(fgb,'box',cx,gh+(dh+.2)/2-.06,cz,dw+.16,dh+.2,.06,ry,0,fr);gbPrim(fgb,'box',cx+E.nx*.03,gh+dh/2,cz+E.nz*.03,dw,dh,.06,ry,0,dc);
    const kx=cx+E.nx*.1+E.dx*(dw/2-.15),kz=cz+E.nz*.1+E.dz*(dw/2-.15);gbPrim(fgb,'box',kx,gh+Math.min(1,dh*.47),kz,.08,.08,.06,ry,0,0xc9a227);   /* klika */
    if(!(+dv.y>.3))gbPrim(fgb,'box',d.cp[0]+E.nx*.45,gh+.05,d.cp[1]+E.nz*.45,dw+.6,.3,.8,ry,0,0xb7b3ab)}                                                         /* schod */
  /* okna s rámy, sekční vrata */
  const lit=ov.sv!==undefined&&ov.sv!==''?+ov.sv:.58,wp=ov.wp||'k';
  for(let i=0;i<b.p.length;i++){const E=edgeOf(b,i),ry=Math.atan2(E.nx,E.nz),ge=gableEnd(b,R0,E),grec=ge===null?0:gableRec(R0,ge),gOff=x=>{/* vzdálenost roviny štítu od stěny v místě okna */const px=E.ax+E.dx*x,pz=E.az+E.dz*x,u=(px-R0.cx)*R0.ux+(pz-R0.cz)*R0.uz,c=E.nx*R0.ux+E.nz*R0.uz,ug=ge?R0.u1-R0.og-grec:R0.u0+R0.og+grec;return clamp((ug-u)/(Math.abs(c)<.5?1:c),-grec-.5,.5)};
    wallWins(b,i,E,door&&door.drawn?door:null).forEach((w,k)=>{const hw=w.w/2,hh=w.h/2,fc=new THREE.Color(w.c||frame);holes.push({e:i,a:w.x-hw-.1,b:w.x+hw+.1,y:b.y0+w.y-hh,wn:1});
      const rc=opAt(OPS,i,w.x,b.y0+w.y),high=w.y-hh>=b.h-.05,off=rc?(rc.t==='z'?.07-rc.z:.07):(high&&ge!==null?.07+gOff(w.x):.07),cx=E.ax+E.dx*w.x+E.nx*off,cz=E.az+E.dz*w.x+E.nz*off,Y=w.y+b.y0;   /* okno ve štítu posunutém dovnitř je s ním */
      const at=(s,dy,dd)=>[cx+E.dx*s+E.nx*dd,Y+dy,cz+E.dz*s+E.nz*dd];
      if(w.k==='v'){const pc=new THREE.Color(w.c||'#d6d6d2');                                                   /* sekční vrata: lamely, madlo */
        gbPrim(fgb,'box',cx-E.nx*.03,Y+.04,cz-E.nz*.03,hw*2+.14,hh*2+.08,.06,ry,0,pc.clone().multiplyScalar(.78));
        gbPrim(fgb,'box',cx+E.nx*.01,Y,cz+E.nz*.01,hw*2,hh*2,.04,ry,0,pc);
        const nl=Math.max(2,Math.round(hh*2/.5));for(let j=1;j<nl;j++){const p=at(0,-hh+j*hh*2/nl,.035);gbPrim(fgb,'box',p[0],p[1],p[2],hw*2-.04,.025,.012,ry,0,pc.clone().multiplyScalar(.7))}
        const m=at(0,-hh+.4,.05);gbPrim(fgb,'box',m[0],m[1],m[2],.3,.04,.03,ry,0,0x555555);return}
      const isLit=JZ?false:w.s!==undefined&&w.s!==''?!!+w.s:hash(b.i*7+i*3+k+Math.round(w.y*11))<lit;
      pushQuad(win,winC,[cx-E.dx*hw,Y-hh,cz-E.dz*hw],[cx+E.dx*hw,Y-hh,cz+E.dz*hw],[cx+E.dx*hw,Y+hh,cz+E.dz*hw],[cx-E.dx*hw,Y+hh,cz-E.dz*hw],isLit?LIT:DARK);
      gbPrim(fgb,'box',cx-E.nx*.03,Y,cz-E.nz*.03,hw*2+.16,hh*2+.16,.06,ry,0,fc);
      if(samb&&!rc)gbPrim(fgb,'box',cx-E.nx*.055,Y+.03,cz-E.nz*.055,hw*2+.46,hh*2+.5,.05,ry,0,samb);
      const pr=WIN_P[w.p]?w.p:wp,Vb=(s,y0,y1)=>{const p=at(s,(y0+y1)/2,.02);gbPrim(fgb,'box',p[0],p[1],p[2],.05,y1-y0,.03,ry,0,fc)},Hb=y=>{const p=at(0,y,.02);gbPrim(fgb,'box',p[0],p[1],p[2],hw*2,.05,.03,ry,0,fc)};
      if(pr==='k'){Vb(0,-hh,hh);Hb(hh*.25)}else if(pr==='s')Vb(0,-hh,hh);else if(pr==='h')Hb(0);else if(pr==='3'){Vb(-hw/3,-hh,hh);Vb(hw/3,-hh,hh)}
      else if(pr==='ns')Hb(hh*.45);else if(pr==='nss'){Hb(hh*.45);Vb(0,-hh,hh*.45)}
      if(!rc)gbPrim(fgb,'box',cx+E.nx*.1,Y-hh-.06,cz+E.nz*.1,hw*2+.25,.07,.2,ry,0,SN(0xd9d8d3))})           /* parapet se sněhem */
    /* barevné plochy na stěně (dřevěný obklad, kámen, stupačka…): ov.pn = {stěna:[{x střed od kraje, y střed nad patou domu, w, h, c barva, d tloušťka}]} */
    const pn=ov.pn&&ov.pn[i];if(Array.isArray(pn))for(const q of pn){const t=+q.d||.045,px=E.ax+E.dx*q.x+E.nx*t/2,pz=E.az+E.dz*q.x+E.nz*t/2;gbPrim(fgb,'box',px,b.y0+ +q.y,pz,+q.w,+q.h,t,ry,0,new THREE.Color(q.c||'#3a241a'))}
    /* balkony na stěně */
    const bl=ov.bl&&ov.bl[i];if(Array.isArray(bl))for(const q of bl)wallBalcony(fgb,glz,b,E,q)}
  /* střešní okna a vikýře */
  /* svislé stěny uvnitř půdorysu (bok vyvýšené části nad nižší střechou): ov.iw = [{a:[x,z], b:[x,z] vůči původnímu středu, y0, y1 nad patou domu, c barva}] */
  for(const q of ov.iw||[]){const A=b.tf(b.c0[0]+q.a[0],b.c0[1]+q.a[1]),D=b.tf(b.c0[0]+q.b[0],b.c0[1]+q.b[1]);const V=[[A[0],b.y0+q.y0,A[1]],[D[0],b.y0+q.y0,D[1]],[D[0],b.y0+q.y1,D[1]],[A[0],b.y0+q.y1,A[1]]],c=q.c?new THREE.Color(q.c):wall;gbQuad(fgb,V[0],V[1],V[2],V[3],c);gbQuad(fgb,V[3],V[2],V[1],V[0],c)}
  (ov.ro||[]).forEach((el,k)=>{if(ROOF_EL[el.k])roofElement(b,el,fgb,win,winC,wall,roofC,frame,b.i*13+k*7)});
  if(door&&door.drawn){const dw=+((ov.dv||{}).w)||1;holes.push({e:door.e,a:door.t*door.E.l-dw/2-.09,b:door.t*door.E.l+dw/2+.09,y:+(ov.dv||{}).y>.3?doorSill(b,door):-1e9})}for(const q of OPS)holes.push({e:q.e,a:q.u0,b:q.u1,y:q.y0});
  houseExtras(b,fgb,door,holes,win,winC);
  if(fgb.p.length)geos.push(gbMesh(fgb).geometry);
  /* u země jsou stěny tmavší (vlhko, stín) */
  for(const g of geos){const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++)if(p.getY(i)<b.gmin-.2&&Math.abs(n.getY(i))<.3)c.setXYZ(i,c.getX(i)*.8,c.getY(i)*.79,c.getZ(i)*.79)}
  return {geos,win,winC,door,glz}}
/* cedulky s číslem popisným */
const plateCache=new Map();
function plateTex(t){if(plateCache.has(t))return plateCache.get(t);const c=document.createElement('canvas');c.width=256;c.height=112;const x=c.getContext('2d');
  x.fillStyle='#b3122e';x.beginPath();x.roundRect?x.roundRect(4,4,248,104,10):x.rect(4,4,248,104);x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.stroke();
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 64px Arial';x.fillText(t,128,60);const tx=new THREE.CanvasTexture(c);plateCache.set(t,tx);return tx}
const houseNum=b=>b.adr?b.adr.split(',')[0].replace(/^č\. ?(p|ev)\. ?/,''):'';
let houseGroup=new THREE.Group(),selGroup=new THREE.Group();scene.add(houseGroup,selGroup);
const winMat=PO(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,map:GFX.tex('win')}),-2);
const winGlow=PO(new THREE.MeshBasicMaterial({map:GLOW,color:0xffb45c,transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false}),-5);
function houseMesh(list){const geos=[],win=[],winC=[],glz=[],g=new THREE.Group();
  for(const b of list){const pj=PAM.je(b);if(pj)g.add(PAM.stavba(b));const r=pj?{geos:[],win:[],winC:[],glz:[],door:b.adr?Object.assign(doorOf(b),{drawn:true}):null}:houseParts(b);geos.push(...r.geos);win.push(...r.win);winC.push(...r.winC);glz.push(...r.glz);b.door=r.door;
    if(b.adr&&r.door){const d=r.door,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:plateTex(houseNum(b))}));sp.scale.set(.75,.33,1);
      const s=d.E.l>2.4?(d.t*d.E.l>1.3?-1:1):0;const DN=b.ov.dv&&b.ov.dv.none&&+b.ov.dv.o>1.5?+b.ov.dv.o-1.15:.15;   /* vchod v přístavku: číslo na něm */sp.position.set(d.cp[0]+d.E.nx*DN+d.E.dx*s*1.05,2.3+doorSill(b,d),d.cp[1]+d.E.nz*DN+d.E.dz*s*1.05);g.add(sp)}}
  if(geos.length){const m=new THREE.Mesh(merged(geos),MAT.house);m.userData.houses=true;m.castShadow=m.receiveShadow=true;g.add(m)}
  if(win.length){const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(win,3));wg.setAttribute('color',new THREE.Float32BufferAttribute(winC,3));
    /* záclony a závěsy (4 podoby) + u rozsvícených oken v přízemí světlo na sněhu */
    const U=[],lp=[],lu=[],q=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];for(let k=0;k<win.length/18;k++){const o=k*18,v=Math.floor(hashT(k*7+Math.round(win[o])*13)*4);for(const[a,b2]of q)U.push((v+.02+a*.96)/4,b2);
      if(GFX.editor||winC[o]<.6)continue;const ax=win[o],ay=win[o+1],az=win[o+2],dx=win[o+3]-ax,dz=win[o+5]-az,l=Math.hypot(dx,dz);if(l<.3)continue;const mx=ax+dx/2,mz=az+dz/2;let nx=dz/l,nz=-dx/l;
      const hs=near(mx+nx*.6,mz+nz*.6);let ins=false;for(const b of hs)if(inPoly(mx+nx*.4,mz+nz*.4,b.p)){ins=true;break}if(ins){nx=-nx;nz=-nz}
      const gh=groundH(mx+nx,mz+nz);if(ay-gh>2.3||ay<gh)continue;const w=l*.9+.7,C=[[-w,.12],[w,.12],[w*1.35,3.4],[-w*1.35,3.4]].map(([a,d])=>{const x=mx+dx/l*a+nx*d,z=mz+dz/l*a+nz*d;return[x,groundH(x,z)+.07,z]});
      for(const[i,u,vv]of[[0,0,.42],[1,1,.42],[2,1,1],[0,0,.42],[2,1,1],[3,0,1]]){lp.push(...C[i]);lu.push(u,vv)}}
    wg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.add(new THREE.Mesh(wg,winMat));
    if(lp.length){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2));const lm=new THREE.Mesh(lg,winGlow);lm.renderOrder=6;g.add(lm)}}
  if(glz.length){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glz,3));gg.computeVertexNormals();const gm=new THREE.Mesh(gg,GLASS_MAT);gm.renderOrder=2;g.add(gm)}
  return g}
function disposeG(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
/* sel = dům, který se právě upravuje (kreslí se zvlášť, aby se rychle přestavoval) */
let SELB=null;
function buildHouses(sel){SELB=sel||null;scene.remove(houseGroup);disposeG(houseGroup);houseGroup=new THREE.Group();scene.add(houseGroup);
  /* po čtvercích 80 m, ať se nekreslí domy mimo záběr */
  const cells=new Map();for(const b of B)if(b!==SELB){const k=Math.floor(b.x0/80)+','+Math.floor(b.z0/80);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(b)}for(const l of cells.values())houseGroup.add(houseMesh(l));buildSel()}
function buildSel(){scene.remove(selGroup);disposeG(selGroup);selGroup=SELB?houseMesh([SELB]):new THREE.Group();scene.add(selGroup)}

/* přístupové cestičky k domům */
let pathGroup=new THREE.Group();scene.add(pathGroup);
function housePath(b){const c=UPR.cesty[b.id];if(c){if(c.del)return null;return {p:c.p,w:c.w||1.5,own:true}}
  if(!b.v||!b.door||b.door.road>=22)return null;const[nx,nz]=GR.n[b.door.node];return {p:[[nx,nz],[b.door.x,b.door.z]],w:1.5}}
/* viditelná část cestičky: od dveří jen k první silnici, chodníku nebo vjezdu; když by vedla velkou oklikou, vezme se přímá spojnice, nebo se nekreslí */
function cestaVid(b){const h=housePath(b);if(GFX.editor||!h||h.p.length<2)return h;if(!CG4)cestGrid();
  const VJ=PAM.vjezdy(),plo=(x,z)=>{let m=9;for(const s of CG4.get(Math.floor(x/CGC)+','+Math.floor(z/CGC))||[]){if(s[5]>1)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);m=Math.min(m,Math.hypot(x-q[0],z-q[1])-s[4])}for(const v of VJ){if(Math.abs(v.p[0][0]-x)>40||Math.abs(v.p[0][1]-z)>40)continue;for(let i=1;i<v.p.length;i++){const q=closestOnSeg(x,z,v.p[i-1][0],v.p[i-1][1],v.p[i][0],v.p[i][1]);m=Math.min(m,Math.hypot(x-q[0],z-q[1])-v.w/2)}}return m};
  let P=h.p.map(q=>[q[0],q[1]]);const d=b.door?[b.door.x,b.door.z]:P[P.length-1];if(Math.hypot(P[0][0]-d[0],P[0][1]-d[1])<Math.hypot(P[P.length-1][0]-d[0],P[P.length-1][1]-d[1]))P.reverse();P.reverse();   /* od dveří */
  if(plo(P[0][0],P[0][1])<.15)return null;
  const out=[P[0]];let L=0,hit=false;for(let i=1;i<P.length&&!hit;i++){const a=P[i-1],e=P[i],l=Math.hypot(e[0]-a[0],e[1]-a[1]);for(let k=.2;k<l;k+=.2){const x=a[0]+(e[0]-a[0])*k/l,z=a[1]+(e[1]-a[1])*k/l;if(plo(x,z)<-.25){out.push([x,z]);L+=k;hit=true;break}}if(!hit){out.push(e);L+=l}}
  if(L>7){/* není o hodně kratší přímá cesta? */
    const F=(typeof OBJEFF!=='undefined'&&OBJEFF||[]).filter(o=>o.p?o.p.some(q=>Math.abs(q[0]-d[0])<45&&Math.abs(q[1]-d[1])<45):Math.abs(o.x-d[0])<25&&Math.abs(o.z-d[1])<25),X=(p,q,a,e)=>{const c=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return c(p,q,a)*c(p,q,e)<0&&c(a,e,p)*c(a,e,q)<0};let bs=null,bl=L/1.5-1;
    for(let i=0;i<48;i++){const g=i*Math.PI/24,ux=Math.sin(g),uz=Math.cos(g);if(b.door&&b.door.E&&ux*b.door.E.nx+uz*b.door.E.nz<-.1)continue;for(let k=.6;k<bl;k+=.3){const x=d[0]+ux*k,z=d[1]+uz*k;if(insideAny(x,z,.5))break;if(plo(x,z)<-.25){const e=[x,z];if(!F.some(o=>o.p?o.k==='plot'&&o.p.some((q,j)=>j&&X(d,e,o.p[j-1],q)):o.k!=='branka'&&o.k!=='stani'&&(()=>{const q=closestOnSeg(+o.x,+o.z,d[0],d[1],x,z);return Math.hypot(q[0]-o.x,q[1]-o.z)<1.3})())){bs=e;bl=k}break}}}
    if(bs)return{p:[bs,d],w:h.w};
    let r=99;for(let i=0;i<48;i++)for(let k=1;k<Math.min(r,30);k+=.5)if(plo(d[0]+Math.sin(i*Math.PI/24)*k,d[1]+Math.cos(i*Math.PI/24)*k)<0){r=k;break}if(L>16&&L>r*2.2+4)return null}
  if(L<.7)return null;return{p:out.reverse(),w:h.w,own:h.own}}
function buildPaths(){scene.remove(pathGroup);disposeG(pathGroup);pathGroup=new THREE.Group();scene.add(pathGroup);
  const segs=[];for(const b of B){const p=cestaVid(b);if(p&&p.p.length>1)segs.push(p)}
  pathGroup.add(roadMesh(segs,s=>s.w+.3,2,MAT.pave,2));buildBanks(segs)}
/* odhrnutý sníh podél silnic: nízký val, přerušený u křižovatek, chodníků a cest k domům (jen vzhled, chodí se skrz) */
function buildBanks(paths){const all=[],GD=new Map(),C=8,seg=(a,b,hw,id)=>{const s=[a[0],a[1],b[0],b[1],hw,id];for(let i=Math.floor((Math.min(a[0],b[0])-hw-2)/C);i<=Math.floor((Math.max(a[0],b[0])+hw+2)/C);i++)for(let j=Math.floor((Math.min(a[1],b[1])-hw-2)/C);j<=Math.floor((Math.max(a[1],b[1])+hw+2)/C);j++){const k=i+','+j;if(!GD.has(k))GD.set(k,[]);GD.get(k).push(s)}};
  M.r.forEach((r,id)=>{for(let i=1;i<r.p.length;i++)seg(r.p[i-1],r.p[i],Math.max(1.6,r.w)/2,id)});paths.forEach((r,k)=>{for(let i=1;i<r.p.length;i++)seg(r.p[i-1],r.p[i],r.w/2,-1-k)});for(const r of M.rail||[])for(let i=1;i<r.p.length;i++)seg(r.p[i-1],r.p[i],3,-9999);
  const free=(x,z,id)=>{let m=1;for(const s of GD.get(Math.floor(x/C)+','+Math.floor(z/C))||[]){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]),d=Math.hypot(x-q[0],z-q[1])-s[4];if(s[5]===id){if(d<.1)m=0;continue}if(d<1.3)m=Math.min(m,Math.max(0,(d-.35)/.95))}return m};
  const P=[],U=[],I=[],DR=['residential','unclassified','tertiary','secondary','primary','living_street','service'];
  M.r.forEach((r,id)=>{if(!DR.includes(r.t))return;const H=r.t==='primary'?.4:r.t==='service'?.2:.29,hw=Math.max(1.6,r.w)/2,W=r.t==='primary'?1.25:.95;for(const sd of[-1,1]){let prev=-1,acc=0;for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],l=Math.hypot(bx-ax,bz-az);if(l<.05)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,n=Math.max(1,Math.round(l/(GFX.q===2?1.7:2.6)));
      for(let k=i>1?1:0;k<=n;k++){const t=k/n,cx=ax+(bx-ax)*t,cz=az+(bz-az)*t,at=o=>[cx-uz*sd*(hw+o),cz+ux*sd*(hw+o)],[qx,qz]=at(.35);let f=Math.min(free(qx,qz,id),free(...at(W+.1),id));const v=.5+.28*Math.sin((acc+l*t)*.83+id*2+sd)+.22*Math.sin((acc+l*t)*2.1+id+sd*2);
        if(f>0&&(insideAny(qx,qz,.5)||inWater(qx,qz)||Math.abs(roadH(cx,cz)-gy(qx,qz))>.5))f=0;const h=H*f*(.55+.65*v);
        if(h<.03){prev=-1;continue}const o=P.length/3;for(const[of,q]of[[-.12,-.02],[.08,.55],[.3+.12*v,1],[.62,.62],[W+.1*v,-.05]]){const[x,z]=at(of);P.push(x,gy(x,z)+h*q+(q<0?0:.02),z);U.push(x/3,z/3)}
        if(prev>=0)for(let j=0;j<4;j++){const a=prev+j,b=a+1,c=o+j,d=c+1;sd<0?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}prev=o}acc+=l}}});
  if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,MAT.snow);m.receiveShadow=true;pathGroup.add(m)}

 /* lampy: buildLamps() */
/* ===================== STROMY: skutečné polohy a výšky z ČÚZK (jehličnany, holé listnáče) ===================== */
let TREEGEO=null,lodT=0;
const TREEGRID=new Map();let treeGroup=new THREE.Group();scene.add(treeGroup);
const treeKey=t=>t[0]+','+t[1];
const hashT=i=>((i*2654435761)>>>0)%1000/1000;
function buildTrees(){scene.remove(treeGroup);treeGroup=new THREE.Group();scene.add(treeGroup);TREEGRID.clear();
 const gone=new Set(UPR.st),T=M.trees||[],con=[],dec=[],mv=UPR.tm||{};
 T.forEach((t0,i)=>{if(gone.has(treeKey(t0)))return;const m=mv[treeKey(t0)],t1=Array.isArray(m)?[+m[0],+m[1],t0[2]]:t0,f=stromFix(t1[0],t1[1],t0[2]);if(!f)return;const t=f[0]===t1[0]&&f[1]===t1[1]?t1:[f[0],f[1],t0[2]];((t0[3]===undefined?hashT(i)<.45:!t0[3])?con:dec).push([t,i,t0]);const k=Math.floor(t[0]/8)+','+Math.floor(t[1]/8);if(!TREEGRID.has(k))TREEGRID.set(k,[]);TREEGRID.get(k).push(t)});
 /* po čtvercích 64 m (nekreslí se mimo záběr); blízko podrobný strom, dál zjednodušený (treeLod) */
 const d=new THREE.Object3D(),tc=new THREE.Color(),TG=treeGeos();
 [con,dec.filter(c=>GFX.druh(c[0][2])===1),dec.filter(c=>GFX.druh(c[0][2])===2)].forEach((L,kind)=>{const cells=new Map();for(const c of L){const k=Math.floor(c[0][0]/64)+','+Math.floor(c[0][1]/64);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(c)}
   for(const l of cells.values()){const bb=new THREE.Box3(),pair=TG[kind].map(src=>{const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.setIndex(src.index);const m=new THREE.InstancedMesh(g,GFX.mat.z,l.length);m.customDepthMaterial=GFX.depZ;m.raycast=function(r,h){const s=g.boundingSphere;if(!src.boundingSphere)src.computeBoundingSphere();g.boundingSphere=src.boundingSphere;THREE.InstancedMesh.prototype.raycast.call(this,r,h);g.boundingSphere=s};   /* výběr stromu v editoru */m.userData.trees=l.map(c=>c[2]);m.castShadow=true;return m});
     l.forEach(([[x,z,h],ti],i)=>{const s=kind?Math.max(.6,h/4.6):Math.max(.5,h/7.6),gh=(PODJ.length&&tunAt(x,z,5.5)?gyNas(x,z):groundH(x,z))-(kind?.2:.3),a=kind?s:s*(.85+hashT(ti+7)*.3),b=kind?s:s*(.85+hashT(ti+3)*.3);d.scale.set(a,s,b);d.rotation.set(0,hashT(ti+11)*6.28,0);d.position.set(x,gh,z);d.updateMatrix();GFX.odstin(tc,hashT(ti+5),kind);
       for(const m of pair){m.setMatrixAt(i,d.matrix);m.setColorAt(i,tc)}bb.expandByPoint(_v.set(x-3*a,gh,z-3*b));bb.expandByPoint(_v.set(x+3*a,gh+8*s,z+3*b))});
     pair[1].instanceMatrix=pair[0].instanceMatrix;pair[1].instanceColor=pair[0].instanceColor;const sp=bb.getBoundingSphere(new THREE.Sphere());for(const m of pair){m.geometry.boundingSphere=sp;treeGroup.add(m)}treeGroup.userData.lod=treeGroup.userData.lod||[];treeGroup.userData.lod.push({c:sp.center,r:sp.radius,m:pair})}});
 treeLod(camera.position)}
function treeLod(p){const L=treeGroup.userData.lod;if(!L)return;const D=GFX.q===2?52:GFX.q===1?26:8;for(const c of L){const n=Math.hypot(c.c.x-p.x,c.c.y-p.y,c.c.z-p.z)-c.r<D-20;c.m[0].visible=n;c.m[1].visible=!n;c.m[0].castShadow=n;c.m[1].castShadow=false}}
if(groundMesh)groundMesh.onBeforeRender=(r,s,c)=>{const t=performance.now();if(t-lodT>300){lodT=t;treeLod(c.position)}};
function treeBlock(pos,r){const gx=Math.floor(pos.x/8),gz=Math.floor(pos.z/8);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=TREEGRID.get((gx+a)+','+(gz+c));if(!l)continue;
    for(const t of l){const dx=pos.x-t[0],dz=pos.z-t[1],d=Math.hypot(dx,dz),m=r+.35;if(d<m&&d>1e-4){PO_K=2;pos.x=t[0]+dx/d*m;pos.z=t[1]+dz/d*m}}}}

/* ===================== AUTO (kombi, bez značky) ===================== */
const CAR_COL=[0xeceded,0xeceded,0xb4b8bb,0xb4b8bb,0x767b80,0x54585d,0x3a3e43,0x17191b,0x17191b,0x1c2f52,0x3a5f86,0x8e1b1f,0xb3231f,0x5e2a22,0x2e4a38,0xa89f8c];
/* typ auta (0–1 → malý hatchback, liftback, kombi, SUV, dodávka) podle četnosti; modely: modely.js */
const carTyp=r=>r<.24?'hatch':r<.34?'starsi':r<.54?'lift':r<.62?'sedan':r<.82?'kombi':r<.92?'suv':r<.97?'mpv':'van';
function makeCar(col,parked,seed){return MODELY.car(col!==undefined?col:CAR_COL[Math.floor(Math.random()*CAR_COL.length)],parked,carTyp(seed===undefined?Math.random():hash(seed*17+5)))}

/* ===================== PLOTY A VLASTNÍ OBJEKTY ===================== */
const OBJ_KINDS={
  plot:{n:'Plot',line:true,st:'latky',h:1.2,c:'#8a6a4a'},
  kvadr:{n:'Kvádr',w:2,h:2,d:2,c:'#b9b2a6'},valec:{n:'Válec',w:1,h:2,c:'#9aa0a8'},
  strom_j:{n:'Jehličnatý strom',h:9},strom_l:{n:'Listnatý strom',h:8},ker:{n:'Keř',s:1.5},
  lavicka:{n:'Lavička',c:'#7a5233'},snehulak:{n:'Sněhulák',s:1},auto:{n:'Zaparkované auto',c:'#2b2f36'},
  popelnice:{n:'Popelnice',c:'#202020'},lampa:{n:'Lampa'},kriz:{n:'Kříž',h:3,c:'#d8d4cc'},drevo:{n:'Hranice dřeva',w:2.5,h:1.2},
  branka:{n:'Branka / vrata',w:1.2,h:1.3,c:'#7a5a3a'},kaplicka:{n:'Kaplička',c:'#efe8dc'},
  stani:{n:'Letní stání (přístřešek)',w:3.4,d:5.6,h:2.3,c:'#6b4a32'},schody:{n:'Schody',line:true,stairs:true,w:1.2,c:'#b9b4aa'},model:{n:'Vlastní model (.obj)',s:3,c:'#c8c8c8'}};
const FENCE_ST={latky:'Laťkový (dřevěný)',prkna:'Prkenný',pletivo:'Pletivo',zed:'Zděný / zeď',zivy:'Živý plot',kov:'Kovový (tyče)'};
const objOpt=(o,k)=>o[k]!==undefined&&o[k]!==''?o[k]:OBJ_KINDS[o.k][k];
/* jednoduchý načítač OBJ (v / f) */
const objCache=new Map();
function parseOBJ(txt){const v=[],P=[];for(const ln of txt.split('\n')){const t=ln.trim().split(/\s+/);
  if(t[0]==='v')v.push([+t[1],+t[2],+t[3]]);else if(t[0]==='f'){const ix=t.slice(1).map(s=>{const i=parseInt(s.split('/')[0],10);return i<0?v.length+i:i-1});
    for(let k=1;k+1<ix.length;k++)for(const q of[ix[0],ix[k],ix[k+1]]){const p=v[q];if(p)P.push(p[0],p[1],p[2]);else P.push(0,0,0)}}}
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i+=3)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],P[i+a]);mx[a]=Math.max(mx[a],P[i+a])}
  const sc=1/Math.max(1e-6,mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]),cx=(mn[0]+mx[0])/2,cz=(mn[2]+mx[2])/2;
  for(let i=0;i<P.length;i+=3){P[i]=(P[i]-cx)*sc;P[i+1]=(P[i+1]-mn[1])*sc;P[i+2]=(P[i+2]-cz)*sc}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
function fenceMesh(o,gb,glass){const p=o.p,st=o.st||'latky',h=+objOpt(o,'h')-0,col=new THREE.Color(o.c||({zed:'#b9b2a6',zivy:'#2f4a2f',pletivo:'#50555c',kov:'#33363b'}[st]||OBJ_KINDS.plot.c)),snow=SN(col);
  /* pod = výška podezdívky (m), pc její barva; pil = barva zděných sloupků (po ~roz m) */
  const pod=Math.max(0,+o.pod||0);if(pod||o.pil){const pc=new THREE.Color(o.pc||'#a39c90');
    for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],l=Math.hypot(bx-ax,bz-az);if(l<.05)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,ry=Math.atan2(ux,uz),n=Math.max(1,Math.round(l/(+o.roz||3)));
      if(pod){const ha=groundH(ax,az),hb=groundH(bx,bz),m=Math.max(1,Math.ceil(l/4));for(let j=0;j<m;j++){const q=t=>[ax+(bx-ax)*t,az+(bz-az)*t],A=q(j/m),B=q((j+1)/m),nx=uz*.13,nz=-ux*.13,ya=groundH(A[0],A[1]),yb=groundH(B[0],B[1]),W=(P,y,s)=>[P[0]+s*nx,y,P[1]+s*nz];
          gbQuad(gb,W(A,ya-.4,1),W(B,yb-.4,1),W(B,yb+pod,1),W(A,ya+pod,1),pc);gbQuad(gb,W(B,yb-.4,-1),W(A,ya-.4,-1),W(A,ya+pod,-1),W(B,yb+pod,-1),pc);gbQuad(gb,W(A,ya+pod,1),W(B,yb+pod,1),W(B,yb+pod,-1),W(A,ya+pod,-1),snow);
          for(const[P,y]of[[A,ya],[B,yb]]){gbQuad(gb,W(P,y-.4,1),W(P,y+pod,1),W(P,y+pod,-1),W(P,y-.4,-1),pc);gbQuad(gb,W(P,y-.4,-1),W(P,y+pod,-1),W(P,y+pod,1),W(P,y-.4,1),pc)}}}
      if(o.pil){const cc=new THREE.Color(o.pil);for(let k=0;k<=n;k++){if(k===0&&i>1)continue;const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,y=groundH(x,z);gbPrim(gb,'box',x,y+(h+.12)/2-.1,z,.36,h+.32,.36,ry,0,cc);gbPrim(gb,'box',x,y+h+.1,z,.44,.08,.44,ry,0,snow)}}}}
  for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],l=Math.hypot(bx-ax,bz-az);if(l<.05)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,ry=Math.atan2(ux,uz);
    const H=(x,z)=>groundH(x,z)+pod,ha=H(ax,az),hb=H(bx,bz),pitch=-Math.atan2(hb-ha,l),mx=(ax+bx)/2,mz=(az+bz)/2,hm=(ha+hb)/2;
    if(st==='zivy'){/* nerovný povrch: vršek i boky po ~0,45 m, sníh jen nahoře */
      const n=Math.max(2,Math.ceil(l/.3)),W=+o.w||.8,hs=(a,b)=>{const q=Math.sin((ax+ux*l*a/n)*12.9898+(az+uz*l*a/n)*78.233+b*37.719)*43758.5453;return q-Math.floor(q)},ring=[];
      for(let j=0;j<=n;j++){const x=ax+(bx-ax)*j/n,z=az+(bz-az)*j/n,y=groundH(x,z),q=(s,yy)=>[x+uz*s,y+yy,z-ux*s],k=(b,d)=>(hs(j,b)-.5)*d,tp=h+k(1,.1);ring.push([q(W*.42+k(2,.1),-.3),q(W*.52+k(3,.14),h*.45),q(W*.42+k(4,.14),tp-.12),q(k(5,.1),tp+.05),q(-W*.42+k(6,.14),tp-.12),q(-W*.52+k(7,.14),h*.45),q(-W*.42+k(8,.1),-.3)])}
      for(let j=0;j<n;j++)for(let m=0;m<6;m++){const A=ring[j][m],B=ring[j+1][m],C=ring[j+1][m+1],D=ring[j][m+1],top=m===2||m===3,c=top&&!LETO?new THREE.Color(snow):col.clone().multiplyScalar(.75*[.8,.95,1.05,1.05,.95,.8][m]*(.93+hs(j+m*.37,9+m)*.14));gbQuad(gb,A,B,C,D,top&&hs(j,20+m)<.22?col:c)}
      for(const[r,f]of[[ring[0],0],[ring[n],1]])for(let m=1;m<6;m++)f?gbTri(gb,r[0],r[m+1],r[m],col):gbTri(gb,r[0],r[m],r[m+1],col);
      /* listí po povrchu */{const Z=gb.z||(gb.z=GFX.Zel()),R=GFX.rng(Math.round(Math.abs(ax*31+az*17))+5),kr=GFX.q===2?.3:.45,m=Math.max(2,Math.round(l/kr)),v=Math.max(2,Math.round(h/(kr*1.05))),cs=[col,col.clone().multiplyScalar(1.18),col.clone().multiplyScalar(.86)];
       for(let j=0;j<m;j++){const f=(j+.5)/m,x=ax+(bx-ax)*f,z=az+(bz-az)*f,y=groundH(x,z);for(const sd of[-1,1])for(let b=0;b<v;b++)GFX.listek(Z,R,x+uz*sd*W*.5+ux*(R()-.5)*kr,y+h*(b+.35+R()*.4)/v,z-ux*sd*W*.5+uz*(R()-.5)*kr,uz*sd,.25,-ux*sd,kr*1.75,cs,0);for(let b=0;b<2;b++)GFX.listek(Z,R,x+uz*(R()-.5)*W*.9,y+h+.03,z-ux*(R()-.5)*W*.9,0,1,0,kr*1.75,cs,1)}
       for(const[x,z,e]of[[ax,az,-1],[bx,bz,1]])for(let b=0;b<v*2;b++)GFX.listek(Z,R,x+uz*(R()-.5)*W*.8,groundH(x,z)+h*(b+.5)/v/2,z-ux*(R()-.5)*W*.8,ux*e,.25,uz*e,kr*1.75,cs,0)}
      continue}
    if(st==='zed'||st==='zivy'){const t=st==='zed'?.3:.8,nx=uz*t/2,nz=-ux*t/2,c=col;
      const A=[ax+nx,ha-.3,az+nz],Bv=[bx+nx,hb-.3,bz+nz],C=[bx+nx,hb+h,bz+nz],D=[ax+nx,ha+h,az+nz],A2=[ax-nx,ha-.3,az-nz],B2=[bx-nx,hb-.3,bz-nz],C2=[bx-nx,hb+h,bz-nz],D2=[ax-nx,ha+h,az-nz];
      gbQuad(gb,A,Bv,C,D,c);gbQuad(gb,B2,A2,D2,C2,c);gbQuad(gb,D,C,C2,D2,c);gbQuad(gb,A2,A,D,D2,c);gbQuad(gb,Bv,B2,C2,C,c);
      const s=[ax,ha+h+.04,az],e=[bx,hb+h+.04,bz],sx=nx*1.15,sz=nz*1.15;gbQuad(gb,[s[0]+sx,s[1],s[2]+sz],[e[0]+sx,e[1],e[2]+sz],[e[0]-sx,e[1],e[2]-sz],[s[0]-sx,s[1],s[2]-sz],snow);continue}
    /* plot po polích mezi sloupky: každé pole jde se svahem (dřív byl celý úsek jedna rovná deska a sloupky zvlášť) */
    const drat=st==='pletivo',kovo=drat||st==='kov',ram=drat&&o.c&&o.c!=='#59635c',N=Math.max(1,Math.ceil(l/(drat?2.5:2.2))),T=kovo?.055:.1,Y=[];for(let k=0;k<=N;k++)Y.push(H(ax+(bx-ax)*k/N,az+(bz-az)*k/N));
    const zimni=!LETO;
    for(let k=0;k<=N;k++){if(k===0&&i>1)continue;const f=k/N,x=ax+(bx-ax)*f,z=az+(bz-az)*f;gbPrim(gb,'box',x,Y[k]+(h+.06)/2-.08,z,T,h+.22,T,ry,0,col);
      if(zimni)gbPrim(gb,'box',x,Y[k]+h+.09,z,T+.03,.045,T+.03,ry,0,snow);else if(!kovo)gbPrim(gb,'box',x,Y[k]+h+.075,z,T+.03,.025,T+.03,ry,0,col)}
    const sv=col.clone().multiplyScalar(.8),dr=new THREE.Color(0x8b9298);
    for(let k=0;k<N;k++){const x0=ax+(bx-ax)*k/N,z0=az+(bz-az)*k/N,x1=ax+(bx-ax)*(k+1)/N,z1=az+(bz-az)*(k+1)/N,L=l/N,y0=Y[k],y1=Y[k+1],cx=(x0+x1)/2,cz=(z0+z1)/2,cy=(y0+y1)/2,pt=-Math.atan2(y1-y0,L),LL=Math.hypot(L,y1-y0),
        bar=(y,wx,wy,c,off)=>gbPrim(gb,'box',cx+uz*(off||0),cy+y,cz-ux*(off||0),wx,wy,LL,ry,pt,c),lat=(t,off)=>[x0+(x1-x0)*t+uz*(off||0),y0+(y1-y0)*t,z0+(z1-z0)*t-ux*(off||0)];
      if(drat){glass.p.push([x0,y0+.05,z0],[x1,y1+.05,z1],[x1,y1+h-.03,z1],[x0,y0+h-.03,z0],L,h-.08);
        if(ram){bar(h-.03,.035,.035,col);bar(.06,.035,.035,col)}else{bar(h-.03,.012,.012,dr);bar(h*.5,.008,.008,dr)}continue}
      if(st==='kov'){for(const y of[.12,h-.1])bar(y,.03,.04,col);const n=Math.max(1,Math.floor(L/.13));for(let j=0;j<n;j++){const q=lat((j+.5)/n);gbPrim(gb,'box',q[0],q[1]+h*.52,q[2],.018,h*.9,.018,ry,0,col)}if(zimni)bar(h-.07,.04,.03,snow);continue}
      if(st==='prkna'){for(let j=0;j<5;j++){const v=(h-.12)/5;bar(.12+v*(j+.5),.025,v-.03,j%2?col:sv.clone().lerp(col,.6),.055)}if(zimni)bar(h+.01,.05,.03,snow,.055);continue}
      /* laťky: dvě vodorovné lišty, na nich latě se seříznutou špičkou */
      for(const y of[.24*h,.78*h])bar(y,.04,.07,sv,.055);const n=Math.max(1,Math.round(L/.145));
      for(let j=0;j<n;j++){const q=lat((j+.5)/n,.086),r=hash(Math.round((q[0]*31+q[2]*17)*10)),c=col.clone().multiplyScalar(.9+r*.18),t=h*.97+(r-.5)*.02,w=.043,d=.011,P=(u,v,yy)=>[q[0]+ux*u+uz*v,q[1]+yy,q[2]+uz*u-ux*v];
        for(const e of[1,-1]){gbQuad(gb,P(-w,e*d,.05),P(w,e*d,.05),P(w,e*d,t-.05),P(-w,e*d,t-.05),c);gbTri(gb,P(-w,e*d,t-.05),P(w,e*d,t-.05),P(0,e*d,t),c);gbQuad(gb,P(e*w,-d,.05),P(e*w,d,.05),P(e*w,d,t-.05),P(e*w,-d,t-.05),c)}
        gbQuad(gb,P(-w,d,t-.05),P(0,d,t),P(0,-d,t),P(-w,-d,t-.05),zimni?snow:c);gbQuad(gb,P(w,d,t-.05),P(0,d,t),P(0,-d,t),P(w,-d,t-.05),zimni?snow:c)}}}}
/* řada nízkých jehličnanů u sebe = túje (sloupky z listí), ne smrky */
let TUJ=null;function jeTuje(o,h){if(h>7.2||!MOJE(o))return false;if(!TUJ||TUJ.o!==OBJEFF){TUJ={o:OBJEFF,m:new Map()};for(const q of OBJEFF||UPR.o)if(q.k==='strom_j'&&MOJE(q)&&(+objOpt(q,'h')||9)<=7.2){const k=Math.floor(q.x/3)+','+Math.floor(q.z/3);if(!TUJ.m.has(k))TUJ.m.set(k,[]);TUJ.m.get(k).push(q)}}
  const i=Math.floor(o.x/3),j=Math.floor(o.z/3);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of TUJ.m.get((i+a)+','+(j+b))||[])if(q.id!==o.id&&Math.hypot(q.x-o.x,q.z-o.z)<2.3)return true;return false}
const treeGeos=()=>TREEGEO||(TREEGEO=GFX.stromy());
/* odstín samostatného stromu se zapíše do barev */
function zelOds(m,x,z,kind){const c=GFX.odstin(new THREE.Color(),hash(Math.round(x*31+z*17)),kind),A=m.geometry.attributes.color;for(let i=0;i<A.count;i++)A.setXYZ(i,A.getX(i)*c.r,A.getY(i)*c.g,A.getZ(i)*c.b)}
function objMesh(o){const g=new THREE.Group(),gb=GB(),glass={p:[]},glz=[],k=o.k,c=o.c||OBJ_KINDS[k].c||'#cccccc',x=o.x,z=o.z;g.userData.oid=o.id;
  if(OBJ_KINDS[k].line){if(k==='schody')stairsMesh(o,gb,glz);else fenceMesh(o,gb,glass);
    if(gb.z&&gb.z.p.length)g.add(GFX.zelMesh(gb.z));
    if(glz.length){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glz,3));gg.computeVertexNormals();g.add(new THREE.Mesh(gg,GLASS_MAT))}
    if(glass.p.length){const P=[],U=[];for(let i=0;i<glass.p.length;i+=6){const[a,b,cc,d,l,h]=glass.p.slice(i,i+6);P.push(...a,...b,...cc,...a,...cc,...d);U.push(0,0,l*2,0,l*2,h*2,0,0,l*2,h*2,0,h*2)}
      const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));mg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));mg.computeVertexNormals();g.add(new THREE.Mesh(mg,MAT.mesh))}
    if(gb.p.length)g.add(gbMesh(gb,MAT.vc));return GFX.shadow(g)}
  const s=+objOpt(o,'s')||1,h=+objOpt(o,'h')||1,w=+objOpt(o,'w')||1,d=+objOpt(o,'d')||w;
  const L=GB();   /* místní souřadnice, celé se pak posune a otočí */
  if(k==='kvadr'){gbPrim(L,'box',0,h/2,0,w,h,d,0,0,c);gbPrim(L,'box',0,h+.04,0,w+.04,.08,d+.04,0,0,SN(c))}
  else if(k==='valec'){gbPrim(L,'cyl',0,h/2,0,w,h,w,0,0,c);gbPrim(L,'cyl',0,h+.04,0,w+.03,.08,w+.03,0,0,SN(c))}
  else if(k==='strom_j'&&jeTuje(o,h)){const Z=GFX.Zel(),q=hash(Math.round(x*31+z*17)),w=Math.min(.85,h*.2);GFX.sloup(Z,0,-.05,0,h,v=>w*Math.min(1,.55+v*2.4)*(1-v*v*.82),[[0x4a6b38,0x3f5f31,0x567a42],[0x5a7540,0x4c6638,0x68844a]][q<.7?0:1],q);g.add(GFX.zelMesh(Z))}
  else if(k==='strom_j'){const q=h/7.6;const m=new THREE.Mesh(treeGeos()[0][0].clone(),GFX.mat.z);m.customDepthMaterial=GFX.depZ;zelOds(m,x,z,0);m.scale.set(q,q,q);g.add(m)}
  else if(k==='strom_l'){const m=new THREE.Mesh(treeGeos()[GFX.druh(h)][0].clone(),GFX.mat.z);m.customDepthMaterial=GFX.depZ;zelOds(m,x,z,1);const q=h/4.6;m.scale.set(q,q,q);g.add(m)}
  else if(k==='ker'){const Z=GFX.Zel(),q=hash(Math.round(x*31+z*17));GFX.ker(Z,0,0,0,1.25*s,q,o.c&&o.c!==OBJ_KINDS.ker.c?[o.c]:null,.95*s*(.85+q*.35));g.add(GFX.zelMesh(Z))}
  else if(k==='lavicka'){for(const zz of[-.12,.12])gbPrim(L,'box',0,.45,zz,1.6,.04,.12,0,0,c);gbPrim(L,'box',0,.75,-.2,1.6,.25,.04,0,-.15,c);
    for(const xx of[-.7,.7]){gbPrim(L,'box',xx,.22,0,.06,.45,.4,0,0,0x2e333b);gbPrim(L,'box',xx,.6,-.2,.06,.4,.05,0,0,0x2e333b)}gbPrim(L,'box',0,.49,0,1.55,.04,.3,0,0,SN(0x8a6238))}
  else if(k==='snehulak'){gbPrim(L,'sph',0,.4*s,0,.8*s,.8*s,.8*s,0,0,0xf6f8fb);gbPrim(L,'sph',0,.98*s,0,.58*s,.58*s,.58*s,0,0,0xf6f8fb);gbPrim(L,'sph',0,1.42*s,0,.4*s,.4*s,.4*s,0,0,0xf6f8fb);
    gbPrim(L,'cone',0,1.43*s,.24*s,.07*s,.25*s,.07*s,0,Math.PI/2,0xe07a1f);gbPrim(L,'cyl',0,1.72*s,0,.3*s,.3*s,.3*s,0,0,0x7a4a2a);
    for(const xx of[-.07,.07])gbPrim(L,'sph',xx*s,1.5*s,.18*s,.05*s,.05*s,.05*s,0,0,0x111111)}
  else if(k==='auto'){const car=makeCar(new THREE.Color(c).getHex(),true,Math.abs(Math.round(x*3+z*7)));g.add(car)}
  else if(k==='popelnice')g.add(MODELY.bin(new THREE.Color(c).getHex()));
  else if(k==='lampa'){g.add(new THREE.Mesh(lampGeo(),GFX.mat.m));const hm=new THREE.Mesh(new THREE.BoxGeometry(.2,.03,.5),new THREE.MeshBasicMaterial({color:0xffe9bd}));hm.position.set(0,5.29,1.02);g.add(hm);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xffc98a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(2.6,2.6,1);sp.position.set(0,5.25,1.02);g.add(sp)}
  else if(k==='kriz'){gbPrim(L,'box',0,.3,0,.7,.6,.7,0,0,0x9a958c);gbPrim(L,'box',0,.6+h/2,0,.14,h,.14,0,0,c);gbPrim(L,'box',0,.6+h*.72,0,1,.13,.14,0,0,c)}
  else if(k==='drevo'){gbPrim(L,'box',0,h/2,0,w,h,.9,0,0,0x7b5a3c);for(let i=0;i<Math.floor(w/.25);i++)for(let j=0;j<Math.floor(h/.25);j++)gbPrim(L,'cyl6',-w/2+.12+i*.25,.12+j*.25,.46,.2,.02,.2,0,Math.PI/2,0xc9a273);
    gbPrim(L,'box',0,h+.2,0,w+.3,.06,1.2,0,.15,0x4a4a4a);gbPrim(L,'box',0,h+.25,0,w+.3,.05,1.2,0,.15,SN(0x5a5a5a))}
  else if(k==='branka'){const kv=!!o.kv,T=kv?.07:.12;for(const xx of[-w/2-T/2,w/2+T/2])gbPrim(L,'box',xx,(h+.12)/2-.05,0,T,h+.22,T,0,0,c);
    /* křídlo: rám se svislou výplní; X0 = závěs, směr (ax,az) */
    const kr=(X0,ax,az,lv)=>{const a=Math.atan2(ax,az),m=Math.max(3,Math.round(lv/(kv?.12:.15))),B=(t,y,wx,wy,wl)=>gbPrim(L,'box',X0+ax*t,y,az*t,wx,wy,wl,a,0,c);
      for(const y of kv?[.1,h-.04]:[.25*h,.8*h])B(lv/2,y,kv?.03:.04,kv?.035:.08,lv);if(kv){for(const t of[.015,lv-.015])B(t,h*.5+.03,.03,h-.12,.035)}
      for(let i=0;i<m;i++){const t=(i+.5)*lv/m;gbPrim(L,'box',X0+ax*t+(kv?0:az*.03),h*.52,az*t-(kv?0:ax*.03),kv?.016:.022,h*.88,kv?.016:.085,a,0,c)}B(lv-.07,h*.6,.09,.03,.03)};
    /* ot = otevřená, nad 2,6 m dvoukřídlá; jinak zavřená */
    if(+o.ot){const lv=w>2.6?w/2:w,sd=GFX.editor?Math.sign(+o.ot):brankaSm(o,w,lv);if(sd)for(const e of w>2.6?[-1,1]:[-1])kr(e*(w/2-.03),0,sd,lv-.04)}
    else if(w>2.6){kr(-w/2+.02,1,0,w/2-.03);kr(w/2-.02,-1,0,w/2-.03)}else kr(-w/2+.02,1,0,w-.04)}
  else if(k==='kaplicka'){gbPrim(L,'box',0,1.4,0,2,2.8,2,0,0,c);gbPrim(L,'box',0,3.2,0,2.4,.1,2.4,0,0,0x6b4a3a);gbPrim(L,'cone',0,3.9,0,2.9,1.4,2.9,Math.PI/4,0,SN(c));
    gbPrim(L,'box',0,1.1,1.01,.9,1.6,.05,0,0,0x3a2a1e);gbPrim(L,'box',0,4.85,0,.06,.6,.06,0,0,0x2b2b2b);gbPrim(L,'box',0,4.95,0,.3,.06,.06,0,0,0x2b2b2b)}
  else if(k==='stani')carportMesh(o,L,g);
  else if(k==='model'){const md=UPR.mod[o.m];if(md){let geo=objCache.get(o.m);if(!geo){geo=parseOBJ(md.d);objCache.set(o.m,geo)}const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));m.scale.setScalar(s);g.add(m)}}
  if(L.p.length)g.add(gbMesh(L,MAT.vc));GFX.shadow(g);
  g.position.set(x,groundH(x,z)+(+o.y||0),z);g.rotation.y=(+o.rot||0)*Math.PI/180;return g}   /* o.y = výška nad zemí (editace tahem) */
/* kolizní tvar objektu */
function objCollide(o){const k=o.k;
  if(k==='schody'){stairsReg(o);return}
  if(OBJ_KINDS[k].line){const h=+objOpt(o,'h')||1.2;for(let i=1;i<o.p.length;i++)addWallSeg(o.p[i-1][0],o.p[i-1][1],o.p[i][0],o.p[i][1],o.st==='zivy'?.4:.15,h);return}
  const a=(+o.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),R=(lx,lz)=>[o.x+lx*ca+lz*sa,o.z-lx*sa+lz*ca];
  const rect=(w,d)=>{const P=[R(-w/2,-d/2),R(w/2,-d/2),R(w/2,d/2),R(-w/2,d/2)];for(let i=0;i<4;i++)addWallSeg(P[i][0],P[i][1],P[(i+1)%4][0],P[(i+1)%4][1],.05)};
  const w=+objOpt(o,'w')||1,s=+objOpt(o,'s')||1;
  if(k==='kvadr')rect(w,+objOpt(o,'d')||w);else if(k==='auto')rect(1.9,4.9);else if(k==='drevo')rect(w,.9);else if(k==='kaplicka')rect(2,2);else if(k==='stani'&&STANI_PR.has(o.id)){const d=+objOpt(o,'d')||5.6,W=+objOpt(o,'w')||3.4;for(const i of[-1,1])for(const j of[-1,1]){const p=R(i*(W/2-.1),j*(d/2-.1));addCirc(p[0],p[1],.1)}}
  else if(k==='stani')rect(+objOpt(o,'w')||3.4,+objOpt(o,'d')||5.6);
  else if(k==='branka'&&+o.ot){}   /* otevřená branka nepřekáží */
  else if(k==='branka'){const P=[R(-w/2,0),R(w/2,0)];addWallSeg(P[0][0],P[0][1],P[1][0],P[1][1],.1,+objOpt(o,'h')||1.2,1)}
  else addCirc(o.x,o.z,{valec:w/2,strom_j:.4,strom_l:.35,ker:.6*s,lavicka:.6,snehulak:.45*s,popelnice:.45,lampa:.15,kriz:.4,model:.4*s}[k]||.4)}
/* ===================== ÚKLID CEST (jen ve hře, v editoru zůstává všechno na svém místě) =====================
   Stromy, keře, dřevo, přístřešky a lampy, které stojí na silnici, chodníku nebo cestičce ke dveřím (i na cestách nakreslených v editoru), se odsunou k nejbližšímu volnému místu; když žádné není, vynechají se.
   Objekty z editoru (id om…) se nikdy nehýbou. */
const MOJE=o=>/(^|_)(foto|kat)_/.test(o.id||'');
let CG4=null;const CGC=5;
/* vjezdy ke garážím: od každých vrat u země k nejbližší silnici (ne přes domy, zdi a věci z editoru); kde už je vjezd nakreslený ručně, nic se nepřidá */
let AVJ=null;function vjezdyAuto(){if(AVJ)return AVJ;AVJ=[];if(GFX.editor)return AVJ;const out=[],U=[],Z=[];for(const o of UPR.o){const cizi=!MOJE(o);if(o.p){if(o.k==='plot'&&(cizi||o.st==='zed'))for(let i=1;i<o.p.length;i++)Z.push([o.p[i-1][0],o.p[i-1][1],o.p[i][0],o.p[i][1]])}else if(cizi||o.k==='kvadr'||o.k==='stani')U.push([+o.x,+o.z,o.k==='stani'?0:1.6])}
  const c=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]),X=(p,q,s)=>{const a=[s[0],s[1]],e=[s[2],s[3]];return c(p,q,a)*c(p,q,e)<0&&c(a,e,p)*c(a,e,q)<0};
  const volno=(a,e,z,hw)=>{const l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.2)return true;const nx=-(e[1]-a[1])/l,nz=(e[0]-a[0])/l;for(let k=z;k<=l;k+=.4)for(const o of[-hw,0,hw]){const x=a[0]+(e[0]-a[0])*k/l+nx*o,y=a[1]+(e[1]-a[1])*k/l+nz*o;if(insideAny(x,y,.05)||inWater(x,y,.3)||PAM.dlazba(x,y))return false}
    for(const s of Z)if(Math.abs(s[0]-a[0])<60&&Math.abs(s[1]-a[1])<60&&X(a,e,s))return false;for(const u of U)if(u[2]&&Math.abs(u[0]-a[0])<40&&Math.abs(u[1]-a[1])<40){const q=closestOnSeg(u[0],u[1],a[0],a[1],e[0],e[1]);if(Math.hypot(q[0]-u[0],q[1]-u[1])<hw+.3)return false}return true};
  const RU=PAM.vjezdy(),rucne=(x,z)=>RU.some(v=>{for(let i=1;i<v.p.length;i++){const q=closestOnSeg(x,z,v.p[i-1][0],v.p[i-1][1],v.p[i][0],v.p[i][1]);if(Math.hypot(q[0]-x,q[1]-z)<v.w/2+1.6)return true}return false});
  /* nejbližší bod silnice */const sil=(x,z,R)=>{let b=null,bd=R;const n=Math.ceil(R/RDC);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const s of RDG.get((Math.floor(x/RDC)+i)+','+(Math.floor(z/RDC)+j))||[]){if(FOOT.includes(s.r.t)||s.bg)continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),X=s.ax+s.ux*t,Z=s.az+s.uz*t,d=Math.hypot(X-x,Z-z)-s.hw;if(d<bd){bd=d;const L=Math.hypot(X-x,Z-z)||1;b=[x+(X-x)/L*Math.max(0,d+.5),z+(Z-z)/L*Math.max(0,d+.5),d]}}return b};
  for(const b of B){if(PAM.je(b)||!b.ov||!b.ov.wo)continue;for(const e in b.ov.wo){if(+e>=b.p.length)continue;const E=edgeOf(b,+e),L=(b.ov.wo[e]||[]).filter(w=>w.k==='v'&&+w.w>=1.9&&w.y-w.h/2<.9).sort((p,q)=>p.x-q.x);const G=[];for(const w of L){const l=G[G.length-1];if(l&&w.x-w.w/2-l[1]<1.6)l[1]=w.x+w.w/2;else G.push([w.x-w.w/2,w.x+w.w/2])}
    for(const g of G){const m=(g[0]+g[1])/2,w=Math.min(8,g[1]-g[0]+.5),P=[E.ax+E.dx*m+E.nx*.12,E.az+E.dz*m+E.nz*.12],at=k=>[P[0]+E.nx*k,P[1]+E.nz*k],q2=at(2);if(insideAny(q2[0],q2[1],.1)||cestaK(P[0],P[1],0)<.4||rucne(q2[0],q2[1])||PAM.dlazba(q2[0],q2[1]))continue;
      let best=null,bl=34;for(let k=1;k<=24;k+=.5){const a=at(k);if(!volno(P,a,.9,Math.min(1.3,w/2)))break;if(cestaK(a[0],a[1],0)<-.4){if(k<bl){best=[P,a];bl=k}break}if(k<2.5)continue;const r=sil(a[0],a[1],16);if(!r||r[2]<.3)continue;const dx=r[0]-a[0],dz=r[1]-a[1],l=Math.hypot(dx,dz)||1,cs=(dx*E.nx+dz*E.nz)/l,cena=k+l+(1-cs)*5;if(cena<bl&&cs>-.35&&volno(a,[r[0],r[1]],.4,1.2)){best=[P,a,[r[0],r[1]]];bl=cena}}
      if(!best)continue;const h=hash(b.i*3+Math.round(m)),T=h<.38?['dlazba',0xc8c2b8]:h<.55?['dlazba',0xcba894]:h<.8?['beton',0xc2beb4]:h<.9?['asf',0xffffff]:['sterk',0xc2bcb2];
      /* oblouk místo ostrého rohu */if(best.length===3){const[a,o,e]=best,la=Math.hypot(o[0]-a[0],o[1]-a[1]),le=Math.hypot(e[0]-o[0],e[1]-o[1]),r=Math.min(3.5,la*.7,le*.7),p1=[o[0]+(a[0]-o[0])*r/la,o[1]+(a[1]-o[1])*r/la],p2=[o[0]+(e[0]-o[0])*r/le,o[1]+(e[1]-o[1])*r/le],A=[a];for(let i=0;i<=5;i++){const t=i/5;A.push([(1-t)*(1-t)*p1[0]+2*t*(1-t)*o[0]+t*t*p2[0],(1-t)*(1-t)*p1[1]+2*t*(1-t)*o[1]+t*t*p2[1]])}A.push(e);best=A}
      out.push({w,p:best,t:T,b:b.id})}}}
  AVJ=out;CG4=null;return AVJ}
function cestGrid(){if(!AVJ)vjezdyAuto();CG4=new Map();const add=(P,hw,t)=>{for(let i=1;i<P.length;i++){const q=[P[i-1][0],P[i-1][1],P[i][0],P[i][1],hw,t],R=hw+3;for(let gx=Math.floor((Math.min(q[0],q[2])-R)/CGC);gx<=Math.floor((Math.max(q[0],q[2])+R)/CGC);gx++)for(let gz=Math.floor((Math.min(q[1],q[3])-R)/CGC);gz<=Math.floor((Math.max(q[1],q[3])+R)/CGC);gz++){const k=gx+','+gz;if(!CG4.has(k))CG4.set(k,[]);CG4.get(k).push(q)}}};
  for(const r of M.r)add(r.p,Math.max(FOOT.includes(r.t)?1.2:1.6,r.w||3)/2,FOOT.includes(r.t)?1:0);if(!GFX.editor){CHP=null;for(const r of M.r)if(r.t==='footway'){const p=chodVid(r);if(p!==r.p)add(p,Math.max(1.5,r.w||2)/2,1)}CHP=null}for(const b of B){const p=housePath(b);if(p&&p.p.length>1)add(p.p,(p.w||1.5)/2,2)}if(!GFX.editor)for(const v of PAM.vjezdy())add(v.p,v.w/2,2)}
/* vzdálenost od kraje nejbližší cesty (záporná = na cestě), 3 = nic poblíž; t = 0 jen silnice, 1 i chodníky, 2 i cestičky ke dveřím */
function cestaK(x,z,t){if(!CG4)cestGrid();let m=3;for(const s of CG4.get(Math.floor(x/CGC)+','+Math.floor(z/CGC))||[]){if(s[5]>t)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]),d=Math.hypot(x-q[0],z-q[1])-s[4];if(d<m)m=d}return m}
/* vede přímka přes silnici? (věci se neodsouvají na druhou stranu ulice) */
function presCestu(x,z,X,Z){if(!CG4)cestGrid();const S=new Set([...(CG4.get(Math.floor(x/CGC)+','+Math.floor(z/CGC))||[]),...(CG4.get(Math.floor(X/CGC)+','+Math.floor(Z/CGC))||[])]),c=(ax,az,bx,bz,px,pz)=>(bx-ax)*(pz-az)-(bz-az)*(px-ax);
  for(const s of S)if(!s[5]&&c(x,z,X,Z,s[0],s[1])*c(x,z,X,Z,s[2],s[3])<0&&c(s[0],s[1],s[2],s[3],x,z)*c(s[0],s[1],s[2],s[3],X,Z)<0)return true;return false}
/* volné místo pro bod (strom, keř, lampa) s odstupem o od cest: [x,z] nebo null */
function volnyBod(x,z,o,t,max){if(cestaK(x,z,t)>=o)return[x,z];for(let d=.4;d<=(max||4);d+=.4){let b=null,bk=-9;for(let i=0;i<16;i++){const a=i*.3927,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d,k=cestaK(X,Z,t);if(k>=o&&k>bk&&!presCestu(x,z,X,Z)&&!insideAny(X,Z,.55)&&!inWater(X,Z,.3)){bk=k;b=[X,Z]}}if(b)return b}return null}
/* strom: kmen mimo každou cestu a koruna ať nesahá do silnice (vyšší strom = větší odstup); když to nejde, stačí kmen vedle cesty */
function volnyStrom(x,z,h){const a=Math.max(.9,Math.min(2.2,(h||6)*.2)),ok=(X,Z)=>cestaK(X,Z,2)>=.55&&cestaK(X,Z,0)>=a;if(ok(x,z))return[x,z];for(let d=.4;d<=4.4;d+=.4)for(let i=0;i<16;i++){const q=i*.3927,X=x+Math.sin(q)*d,Z=z+Math.cos(q)*d;if(ok(X,Z)&&!presCestu(x,z,X,Z)&&!insideAny(X,Z,.7)&&!inWater(X,Z,.3))return[X,Z]}return volnyBod(x,z,.55,2,4)}
/* lampa nesmí stát ve vodě, ve svahu u potoka ani ve výjezdu (PAM.bezLamp): posun na druhou stranu silnice, jinak zmizí */
function lampaOk(p){const zle=(x,z)=>{if(inWater(x,z,.7)||PAM.bezLamp&&PAM.bezLamp(x,z))return true;const g=groundH(x,z);for(const s of RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC))||[]){if(FOOT.includes(s.r.t)||s.r.t==='path'||s.r.t==='track')continue;const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),qx=s.ax+s.ux*t,qz=s.az+s.uz*t,d=Math.hypot(x-qx,z-qz);if(d<s.hw+3&&groundH(qx,qz)-g>.75)return true}return false};
  if(!zle(p[0],p[1]))return p;let b=null,bd=9;for(const s of RDG.get(Math.floor(p[0]/RDC)+','+Math.floor(p[1]/RDC))||[]){if(FOOT.includes(s.r.t))continue;const t=clamp((p[0]-s.ax)*s.ux+(p[1]-s.az)*s.uz,0,s.l),x=s.ax+s.ux*t,z=s.az+s.uz*t,d=Math.hypot(p[0]-x,p[1]-z);if(d<bd&&d>.05){bd=d;b=[x,z,s]}}
  if(!b)return null;const s=b[2],k=(p[0]-b[0])*-s.uz+(p[1]-b[1])*s.ux>0?-1:1;for(const o of[0,3,-3,6,-6,10,-10])for(const f of[k,-k]){const x=b[0]+s.ux*o-s.uz*f*(s.hw+.9),z=b[1]+s.uz*o+s.ux*f*(s.hw+.9),q=volnyBod(x,z,.15,1,2);if(q&&!zle(q[0],q[1])&&!insideAny(q[0],q[1],.6))return q}return null}
const stromFix=(x,z,h)=>PAM.skala(x,z)||PAM.volno(x,z,h)?null:GFX.editor?[x,z]:volnyStrom(x,z,h);
/* větší věci: všechny body půdorysu musí být mimo cesty */
function volnyObj(x,z,w,d,rot,t,max){const c=Math.cos(rot),s=Math.sin(rot),pts=[],nx=Math.max(1,Math.ceil(w/.8)),nz=Math.max(1,Math.ceil(d/.8));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const u=(i/nx-.5)*w,v=(j/nz-.5)*d;pts.push([u*c+v*s,-u*s+v*c])}
  const ok=(X,Z,h)=>pts.every(p=>cestaK(X+p[0],Z+p[1],t)>=.01&&(!h||!insideAny(X+p[0],Z+p[1],.05)));if(ok(x,z))return[x,z];for(let q=.4;q<=max;q+=.4)for(let i=0;i<20;i++){const a=i*.31416,X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;if(!presCestu(x,z,X,Z)&&ok(X,Z,true))return[X,Z]}return null}
const BODY={ker:[.5,2],lampa:[.2,1],kriz:[.5,1],snehulak:[.4,1],popelnice:[.3,1]},VELKE=['stani','drevo','kvadr','valec','lavicka','kaplicka','model'];
function uklidObj(L){const st=[],posun=new Map();   /* přístřešky první: co je pod nimi, jde s nimi */
  const roz=o=>o.k==='lavicka'?[2.3,1.3]:[+objOpt(o,'w')||(o.k==='stani'?3.4:1),+objOpt(o,'d')||(o.k==='stani'?5.6:o.k==='drevo'?.9:+objOpt(o,'w')||1)];
  for(const o of L)if(o.k==='stani'&&MOJE(o)){const[w,d]=roz(o),q=volnyObj(+o.x,+o.z,w,d,(+o.rot||0)*Math.PI/180,1,11)||volnyObj(+o.x,+o.z,w,d,(+o.rot||0)*Math.PI/180,0,7);st.push([o,w,d,q]);posun.set(o,q)}
  const out=[];for(const o of L){if(o.p||!MOJE(o)){out.push(o);continue}const x=+o.x,z=+o.z;let q=[x,z];
    if(o.k==='stani')q=posun.get(o);
    else if(o.k==='strom_j'||o.k==='strom_l')q=volnyStrom(x,z,+objOpt(o,'h')||6);
    else if(BODY[o.k]){const[a,t]=BODY[o.k];q=volnyBod(x,z,a,t,4)}
    else if(VELKE.includes(o.k)){const S=st.find(([s,w,d])=>{const a=(+s.rot||0)*Math.PI/180,dx=x-s.x,dz=z-s.z,u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a);return Math.abs(u)<w/2+.2&&Math.abs(v)<d/2+.2});
      if(S)q=S[3]&&[x+S[3][0]-S[0].x,z+S[3][1]-S[0].z];else{const[w,d]=roz(o);q=volnyObj(x,z,w,d,(+o.rot||0)*Math.PI/180,o.k==='lavicka'||o.k==='drevo'?2:1,6)}}
    if(q)out.push(q[0]===x&&q[1]===z?o:{...o,x:q[0],z:q[1]})}
  return out}
/* na kterou stranu se otevírá branka: do dvora, nikdy do cesty (0 = křídlo by zasahovalo na obě strany → nekreslí se) */
function brankaSm(o,w,lv){const a=(+o.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),R=(u,v)=>[+o.x+u*c+v*s,+o.z-u*s+v*c],K=sd=>{let m=3;for(const e of w>2.6?[-1,1]:[-1])for(let i=1;i<=4;i++){const p=R(e*(w/2-.03),sd*lv*i/4);m=Math.min(m,cestaK(p[0],p[1],0));if(insideAny(p[0],p[1],.03))m=Math.min(m,-1)}return m};
  const k1=K(1),k2=K(-1);if(Math.max(k1,k2)<.05)return 0;if(Math.abs(k1-k2)>.12&&Math.min(k1,k2)<2.9)return k1>k2?1:-1;
  /* obě strany volné: od nejbližší silnice pryč */let bd=30,sg=0;for(const r of M.r){if(FOOT.includes(r.t))continue;for(let i=1;i<r.p.length;i++){const A=r.p[i-1],E=r.p[i];if(Math.min(A[0],E[0])>o.x+30||Math.max(A[0],E[0])<o.x-30||Math.min(A[1],E[1])>o.z+30||Math.max(A[1],E[1])<o.z-30)continue;const q=closestOnSeg(+o.x,+o.z,A[0],A[1],E[0],E[1]),d=Math.hypot(q[0]-o.x,q[1]-o.z);if(d<bd){bd=d;const v=(q[0]-o.x)*s+(q[1]-o.z)*c;sg=v>0?-1:1}}}return sg||Math.sign(+o.ot)||1}
let objGroup=new THREE.Group();scene.add(objGroup);const objMeshes=new Map();
const OSMFENCES=(M.f||[]).map((f,i)=>({id:'osm'+i,k:'plot',st:f.t==='fence'?'pletivo':'zed',h:f.t==='retaining_wall'?.8:1.5,p:f.p,osm:true}));
/* ve hře: plot, který vede přes chodník, silnici nebo cestičku ke dveřím, se tam přeruší (u pěších cest otevřená branka); v editoru zůstává celý, ať se dá upravovat */
let OBJEFF=null;const STANI_PR=new Set();   /* přístřešky nad cestičkou: dá se pod nimi projít, překážejí jen rohové sloupky */
/* plot z editoru ponechaný ve výchozím vzhledu dostane vzhled plotu, který tam je podle fotek (jen vzhled, místo zůstává) */
function vzhledPlotu(L){const F=[],V=[];for(const[a,p]of(window.PLOTY_VZHLED||{})[window.STRANA]||[]){const q={};['st','c','h','pod','pc','pil','roz','w'].forEach((k,i)=>{if(a[i])q[k]=a[i]});V.push({...q,k:'plot',id:'foto_v',p})}
  for(const o of V.concat(L))if(o.k==='plot'&&o.p&&MOJE(o)&&o.c&&o.c!=='#59635c'&&o.st!=='zivy')for(let i=1;i<o.p.length;i++){const a=o.p[i-1],b=o.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.3)F.push([a[0],a[1],b[0],b[1],(b[0]-a[0])/l,(b[1]-a[1])/l,o])}
  /* šedé pletivo = hranice pozemku bez fotky; kde vede podél plotu z fotky (do 7 m, stejná strana ulice), převezme jeho vzhled */
  const out=[];for(const o of L){const sed=o.c==='#59635c'&&o.st==='pletivo',DO=sed?7:2.6;if(o.k!=='plot'||!o.p||!sed&&(MOJE(o)||o.osm||o.c||o.h||(o.st||'latky')!=='latky')){out.push(o);continue}
    let predch=null;
    for(let i=1;i<o.p.length;i++){const a=o.p[i-1],b=o.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=Math.max(1,Math.round(l/.5)),K=[];
      for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/n,z=a[1]+(b[1]-a[1])*(k+.5)/n;let m=DO,f=null;for(const s of F){if(Math.abs(ux*s[4]+uz*s[5])<.85||Math.min(s[0],s[2])>x+m||Math.max(s[0],s[2])<x-m||Math.min(s[1],s[3])>z+m||Math.max(s[1],s[3])<z-m)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]),d=Math.hypot(x-q[0],z-q[1]);if(d<m&&(s[6].st!=='nic'||sed&&d<1.5)&&!(sed&&presCestu(x,z,q[0],q[1]))){m=d;f=s[6]}}K.push(f)}
      /* mezery převezmou vzhled nejbližšího známého kusu (do 25 m) */const K0=K.slice();if(!sed)for(let k=0;k<n;k++)if(!K0[k])for(let q=1;q<=50&&!K[k];q++)K[k]=K0[k-q]||K0[k+q]||null;if(sed);else if(K0.some(Boolean))predch=K[n-1];else if(predch)K.fill(predch,0,Math.min(n,50));
      let s0=0;for(let k=1;k<=n;k++)if(k===n||K[k]!==K[s0]){const f=K[s0],P=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n];if(!f||f.st!=='nic')out.push({...o,...(f?{st:f.st,c:f.c,h:f.h,pod:f.pod,pc:f.pc,pil:f.pil,roz:f.roz}:{}),id:o.id+'~u'+i+(s0?'_'+s0:''),p:[P(s0),P(k)]});s0=k}}}
  return out}
function objsEff(){let all=osmFences().concat(UPR.o);if(GFX.editor)return all;all=all.concat(PAM.objekty());CG4=null;all=uklidObj(vzhledPlotu(PAM.ploty(all)));const C=6,GD=new Map(),add=(P,hw,ped)=>{for(let i=1;i<P.length;i++){const s=[P[i-1][0],P[i-1][1],P[i][0],P[i][1],hw,ped],R=hw+.1;for(let gx=Math.floor((Math.min(s[0],s[2])-R)/C);gx<=Math.floor((Math.max(s[0],s[2])+R)/C);gx++)for(let gz=Math.floor((Math.min(s[1],s[3])-R)/C);gz<=Math.floor((Math.max(s[1],s[3])+R)/C);gz++){const k=gx+','+gz;if(!GD.has(k))GD.set(k,[]);GD.get(k).push(s)}}};
  for(const r of M.r)if(r.t!=='steps')add(r.p,Math.max(.85,(r.w||3)/2-(FOOT.includes(r.t)?.1:.5)),FOOT.includes(r.t));for(const b of B){const p=housePath(b);if(p&&p.p.length>1)add(p.p,.8,true)}for(const v of vjezdyAuto())add(v.p,v.w/2+.1,true);
  const UG=new Map();for(const o of all)if(o.k==='plot'&&o.p&&!MOJE(o)&&!o.osm)for(let i=1;i<o.p.length;i++){const s=[o.p[i-1][0],o.p[i-1][1],o.p[i][0],o.p[i][1]],l=Math.hypot(s[2]-s[0],s[3]-s[1]);if(l<.1)continue;s.push((s[2]-s[0])/l,(s[3]-s[1])/l);for(let gx=Math.floor((Math.min(s[0],s[2])-1.6)/C);gx<=Math.floor((Math.max(s[0],s[2])+1.6)/C);gx++)for(let gz=Math.floor((Math.min(s[1],s[3])-1.6)/C);gz<=Math.floor((Math.max(s[1],s[3])+1.6)/C);gz++){const k=gx+','+gz;if(!UG.has(k))UG.set(k,[]);UG.get(k).push(s)}}
  /* v = 2 silnice (nebo souběh s plotem z editoru), 1 pěší cesta */
  const at=(x,z,ux,uz,mj)=>{let v=0;for(const s of GD.get(Math.floor(x/C)+','+Math.floor(z/C))||[]){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<s[4]){if(!s[5])return 2;v=1}}
    if(mj){if(cestaK(x,z,0)<.12)return 2;for(const s of UG.get(Math.floor(x/C)+','+Math.floor(z/C))||[]){if(Math.abs(ux*s[4]+uz*s[5])<.85)continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<1.5)return 3}}return v},gt=UPR.o.filter(o=>o.k==='branka'),out=[];
  STANI_PR.clear();for(const o of all)if(o.k==='stani'){const w=(+objOpt(o,'w')||3.4)/2,d=(+objOpt(o,'d')||5.6)/2,q=(+o.rot||0)*Math.PI/180;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const lx=w*i/4,lz=d*j/4;if(at(o.x+lx*Math.cos(q)+lz*Math.sin(q),o.z-lx*Math.sin(q)+lz*Math.cos(q)))STANI_PR.add(o.id)}}
  for(const o of all){if(o.k!=='plot'||!o.p||o.p.length<2){out.push(o);continue}
    const parts=[],mj=MOJE(o)||!!o.osm;let cur=null,any=false,gap=null;const gaps=[],push=p=>{const l=cur[cur.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>.02)cur.push(p)};
    for(let i=1;i<o.p.length;i++){const[ax,az]=o.p[i-1],[bx,bz]=o.p[i],l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/.12)),ux=l?(bx-ax)/l:0,uz=l?(bz-az)/l:0;
      for(let j=i===1?0:1;j<=n;j++){const x=ax+(bx-ax)*j/n,z=az+(bz-az)*j/n,v=at(x,z,ux,uz,mj),p=[x,z];
        if(v){any=true;if(cur){push(p);parts.push(cur);cur=null;gap={a:p,v}}if(gap){gap.b=p;gap.v=Math.max(gap.v,v)}}
        else{if(!cur){cur=[];if(gap){gap.b=p;gaps.push(gap);gap=null}cur.push(p)}else if(j===n)push(p);cur.last=p}}}
    if(cur)parts.push(cur);if(!any){out.push(o);continue}
    parts.forEach((p,k)=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(l>.35)out.push({...o,id:o.id+(k?'~'+k:''),p})});
    if(o.st!=='zivy'&&o.st!=='zed'&&!o.osm)gaps.forEach((g,k)=>{const w=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),x=(g.a[0]+g.b[0])/2,z=(g.a[1]+g.b[1])/2;if(g.v!==1||w<1.2||w>2.6||gt.some(q=>Math.hypot(q.x-x,q.z-z)<1.2))return;
      out.push({id:o.id+'~b'+k,k:'branka',x,z,rot:-Math.atan2(g.b[1]-g.a[1],g.b[0]-g.a[0])*180/Math.PI,w:Math.round((w-.2)*100)/100,h:Math.min(1.6,+objOpt(o,'h')||1.2),c:o.c||'#50555c',ot:1,...(['pletivo','kov'].includes(o.st)?{kv:1}:{})})})}
  return out}
function buildObjects(){scene.remove(objGroup);disposeG(objGroup);objGroup=new THREE.Group();scene.add(objGroup);objMeshes.clear();
  OBJEFF=objsEff();for(const o of OBJEFF){const m=objMesh(o);objGroup.add(m);objMeshes.set(o.id,m)}}
function updateObject(o){const old=objMeshes.get(o.id);if(old){objGroup.remove(old);disposeG(old)}if(UPR.o.includes(o)){const m=objMesh(o);objGroup.add(m);objMeshes.set(o.id,m)}else objMeshes.delete(o.id)}
function buildCollision(){WALLG.clear();CIRC=new Map();STG.clear();const HP=[];for(const b of B){const p=housePath(b);if(p)for(let i=1;i<p.p.length;i++)HP.push([p.p[i-1],p.p[i]])}
  for(const s of TUNW)addWallSeg(s[0],s[1],s[2],s[3],.1,0);
  for(const s of BRIDGEWALLS)if(!HP.some(([a,b])=>{const mx=(s[0]+s[2])/2,mz=(s[1]+s[3])/2,q=closestOnSeg(mx,mz,a[0],a[1],b[0],b[1]);return Math.hypot(q[0]-mx,q[1]-mz)<1.4}))addWallSeg(s[0],s[1],s[2],s[3],.15);for(const o of GFX.editor||!OBJEFF?osmFences().concat(UPR.o):OBJEFF){KOL_O=o;objCollide(o)}KOL_O=null;PAM.kolize()}

/* ===================== ZÁBRADLÍ, BALKONY, SCHODY, LETNÍ STÁNÍ ===================== */
const ZAB={nerez:'Nerez (vodorovné tyče)',tyc:'Kovové tyčky',latky:'Dřevěné laťky',plne:'Plné',sklo:'Sklo'};
const ZAB_C={nerez:'#c9cdd2',tyc:'#2b2f36',latky:'#7a5233',plne:'#d8d4cc',sklo:'#c9cdd2'};
/* zábradlí po lomené čáře pts=[[x,y,z]…] (y = spodek zábradlí), h výška, t typ; sklo jde do glz */
function railing(gb,glz,pts,h,t,col){t=ZAB[t]?t:'nerez';h=+h||1;const C=new THREE.Color(col||ZAB_C[t]);
  for(let i=1;i<pts.length;i++){const A=pts[i-1],Bp=pts[i],dx=Bp[0]-A[0],dy=Bp[1]-A[1],dz=Bp[2]-A[2],l=Math.hypot(dx,dz);if(l<.05)continue;
    const ry=Math.atan2(dx,dz),pitch=-Math.atan2(dy,l),L=Math.hypot(l,dy),at=f=>[A[0]+dx*f,A[1]+dy*f,A[2]+dz*f],M=at(.5);
    const posts=Math.max(1,Math.ceil(l/1.3));
    for(let k=0;k<=posts;k++){if(k===0&&i>1)continue;const p=at(k/posts);gbPrim(gb,'box',p[0],p[1]+h/2,p[2],.05,h,.05,ry,0,C)}
    const bar=(y,s)=>gbPrim(gb,'box',M[0],M[1]+y,M[2],s,s,L,ry,pitch,C);
    bar(h,.06);
    if(t==='nerez'){for(const f of[.25,.5,.75])bar(h*f,.025)}
    else if(t==='tyc'||t==='latky'){bar(.08,.04);const st=t==='tyc'?.12:.15,n=Math.floor(l/st);for(let k=0;k<n;k++){const p=at((k+.5)/n);gbPrim(gb,'box',p[0],p[1]+h/2,p[2],t==='tyc'?.025:.09,h-.1,.025,ry,0,C)}}
    else if(t==='plne'){const n=Math.max(1,Math.ceil(l/.5));for(let k=0;k<n;k++){const p=at((k+.5)/n);gbPrim(gb,'box',p[0],p[1]+h/2,p[2],.06,h,l/n+.01,ry,0,C)}}
    else if(t==='sklo'){const a0=[A[0],A[1]+.06,A[2]],b0=[Bp[0],Bp[1]+.06,Bp[2]],b1=[Bp[0],Bp[1]+h-.04,Bp[2]],a1=[A[0],A[1]+h-.04,A[2]];glz.push(...a0,...b0,...b1,...a0,...b1,...a1)}}}
/* balkon na stěně: ov.bl = {stěna: [{x střed od kraje, y výška podlahy nad terénem, w šířka, d hloubka, c barva desky, zt/zh/zc zábradlí, pd podpěry n/s/k}]} */
const BAL_POD={n:'Žádné',s:'Sloupy',k:'Konzoly'};
function wallBalcony(gb,glz,b,E,q){const w=Math.max(.5,+q.w||3),d=Math.max(.3,+q.d||1.2),x=clamp(q.x!==undefined&&q.x!==''?+q.x:E.l/2,0,E.l),T=.18,Y=opBase(b,E,x)+(q.y!==undefined&&q.y!==''?+q.y:3),ry=Math.atan2(E.nx,E.nz);
  const W=(u,y,dd)=>[E.ax+E.dx*u+E.nx*dd,y,E.az+E.dz*u+E.nz*dd],c=new THREE.Color(q.c||'#d8d4cc');
  const m=W(x,Y-T/2,d/2);gbPrim(gb,'box',m[0],m[1],m[2],w,T,d,ry,0,c);const s=W(x,Y+.02,d/2);gbPrim(gb,'box',s[0],s[1],s[2],w-.08,.04,d-.08,ry,0,SN(c));
  const rt=q.zt||'nerez';if(rt!=='zadne')railing(gb,glz,[W(x-w/2+.04,Y,.04),W(x-w/2+.04,Y,d-.04),W(x+w/2-.04,Y,d-.04),W(x+w/2-.04,Y,.04)],+q.zh||1,rt,q.zc);
  if(q.pd==='s'){for(const sx of[-1,1]){const p=W(x+sx*(w/2-.12),0,d-.12),g=gyC(p[0],p[2])-.2,hh=Y-T-g;if(hh>.2)gbPrim(gb,'box',p[0],g+hh/2,p[2],.14,hh,.14,ry,0,c)}}
  else if(q.pd==='k'){for(const sx of[-1,1]){const p=W(x+sx*(w/2-.2),Y-T-.3,d*.38);gbPrim(gb,'box',p[0],p[1],p[2],.1,.12,d*.85,ry,-Math.atan2(.6,d*.8),c)}}}
/* schody: o.th = tloušťka (m) – schody a podesta jsou zespodu volné, bez o.th plné až k zemi; o.p = [[x,z,výška nad prvním bodem]…]; mezi body ramena (stupně), v zalomení podesty; po schodech se chodí (groundH) */
function stairsPts(o){const p=o.p||[];if(p.length<2)return[];const base=gyC(+p[0][0],+p[0][1]);return p.map(q=>[+q[0],+q[1],base+(+q[2]||0)])}
const ZAB_STR={n:'Bez zábradlí',l:'Vlevo',p:'Vpravo',o:'Obě strany'};
function stairsMesh(o,gb,glz){const P=stairsPts(o),w=Math.max(.5,+objOpt(o,'w')||1.2),hw=w/2,c=new THREE.Color(o.c||OBJ_KINDS.schody.c),cd=c.clone().multiplyScalar(.88),snow=SN(c);
  for(let i=1;i<P.length;i++){const[ax,az,ya]=P[i-1],[bx,bz,yb]=P[i],l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,ry=Math.atan2(ux,uz),dh=yb-ya,flat=Math.abs(dh)<.05;
    const n=flat?1:Math.max(1,Math.round(Math.abs(dh)/.17)),sl=l/n;
    for(let k=0;k<n;k++){const f=(k+.5)/n,x=ax+(bx-ax)*f,z=az+(bz-az)*f,top=flat?ya:ya+dh*(dh>0?k+1:k)/n;
      const g=Math.max(Math.min(gyC(x+uz*hw,z-ux*hw),gyC(x-uz*hw,z+ux*hw),gyC(x,z))-.3,+o.th?top-(flat?+o.th*.7:+o.th):-1e9),hh=Math.max(.05,top-g);
      gbPrim(gb,'box',x,g+hh/2,z,w,hh,sl+.005,ry,0,k%2?c:cd);gbPrim(gb,'box',x,top+.015,z,w-.06,.03,sl*.7,ry,0,snow)}
    const zr=o.zr||'n';if(zr!=='n'){const sides=zr==='o'?[1,-1]:zr==='l'?[1]:[-1];
      for(const s of sides){const nx=uz*s*(hw-.05),nz=-ux*s*(hw-.05);railing(gb,glz,[[ax+nx,ya,az+nz],[bx+nx,yb,bz+nz]],+o.zh||1,o.zt||'tyc',o.zc)}}}
  for(let i=1;i<P.length-1;i++){const[x,z,y]=P[i],a=P[i-1],ry=Math.atan2(x-a[0],z-a[1]),g=Math.max(Math.min(gyC(x,z),gyC(x+hw,z+hw),gyC(x-hw,z-hw))-.3,+o.th?y-+o.th*.7:-1e9),hh=Math.max(.05,y-g);
    gbPrim(gb,'box',x,g+hh/2,z,w,hh,w,ry,0,c);gbPrim(gb,'box',x,y+.015,z,w-.06,.03,w-.06,ry,0,snow)}}
/* schody pro chůzi: mřížka úseků (rampa) a podest */
const STW=8;
function stairsReg(o){const P=stairsPts(o),hw=Math.max(.5,+objOpt(o,'w')||1.2)/2;
  const put=(s,x0,z0,x1,z1)=>{for(let gx=Math.floor((Math.min(x0,x1)-2)/STW);gx<=Math.floor((Math.max(x0,x1)+2)/STW);gx++)for(let gz=Math.floor((Math.min(z0,z1)-2)/STW);gz<=Math.floor((Math.max(z0,z1)+2)/STW);gz++){const k=gx+','+gz;if(!STG.has(k))STG.set(k,[]);STG.get(k).push(s)}};
  for(let i=1;i<P.length;i++){const[ax,az,ya]=P[i-1],[bx,bz,yb]=P[i],l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;put({t:0,ax,az,ux:(bx-ax)/l,uz:(bz-az)/l,l,hw,ya,yb},ax,az,bx,bz)}
  for(let i=1;i<P.length-1;i++){const[x,z,y]=P[i];put({t:1,x,z,r:hw*1.05,y},x,z,x,z)}
  /* zábradlí = překážka */
  const zr=o.zr||'n';if(zr!=='n')for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;const ux=(bx-ax)/l,uz=(bz-az)/l;
    for(const s of zr==='o'?[1,-1]:zr==='l'?[1]:[-1]){const nx=uz*s*(hw-.05),nz=-ux*s*(hw-.05);addWallSeg(ax+nx,az+nz,bx+nx,bz+nz,.05,0)}}}
function stairsH(x,z){const l=STG.get(Math.floor(x/STW)+','+Math.floor(z/STW));if(!l)return -1e9;let m=-1e9;
  for(const s of l){if(s.t){if(Math.abs(x-s.x)<s.r&&Math.abs(z-s.z)<s.r&&s.y>m)m=s.y;continue}
    const dx=x-s.ax,dz=z-s.az,t=dx*s.ux+dz*s.uz;if(t<-.05||t>s.l+.05)continue;if(Math.abs(-dx*s.uz+dz*s.ux)>s.hw)continue;const y=s.ya+(s.yb-s.ya)*clamp(t/s.l,0,1);if(y>m)m=y}return m}
/* letní stání (přístřešek pro auto): w šířka, d délka, h výška, st střecha p/u/s, n sloupů na straně, c sloupy, cr střecha, auto 1/0, ac barva auta */
const STANI_ST={u:'Pultová',s:'Sedlová',p:'Plochá'};
function carportMesh(o,L,g){const w=+objOpt(o,'w')||3.4,d=+objOpt(o,'d')||5.6,h=+objOpt(o,'h')||2.3,n=clamp(Math.round(+o.n||3),2,6),st=STANI_ST[o.st]?o.st:'u',c=new THREE.Color(o.c||OBJ_KINDS.stani.c),cr=new THREE.Color(o.cr||'#3a3d42'),hx=w/2-.08,rise=.45;
  const hAt=zz=>st==='u'?h+(zz+d/2)/d*rise:h;
  for(const sx of[-1,1])for(let i=0;i<n;i++){const zz=-d/2+.1+i*(d-.2)/(n-1),ph=hAt(zz);gbPrim(L,'box',sx*hx,ph/2,zz,.12,ph,.12,0,0,c)}
  const pit=st==='u'?-Math.atan2(rise,d):0,ym=(hAt(-d/2)+hAt(d/2))/2;
  for(const sx of[-1,1])gbPrim(L,'box',sx*hx,ym+.08,0,.12,.16,Math.hypot(d+.2,st==='u'?rise*(d+.2)/d:0),0,pit,c);
  if(st==='p'){gbPrim(L,'box',0,h+.22,0,w+.4,.1,d+.4,0,0,cr);gbPrim(L,'box',0,h+.29,0,w+.3,.04,d+.3,0,0,SN(cr))}
  else if(st==='u'){const ln=Math.hypot(d+.4,rise*(d+.4)/d);gbPrim(L,'box',0,ym+.22,0,w+.4,.1,ln,0,pit,cr);gbPrim(L,'box',0,ym+.29,0,w+.3,.04,ln-.1,0,pit,SN(cr))}
  else{const hw=(w+.4)/2,r=w*.22,ln=Math.hypot(hw,r);for(const sx of[-1,1])gbPrim(L,'box',sx*hw/2,h+.2+r/2,0,ln,.1,d+.4,0,0,cr,-sx*Math.atan2(r,hw));
    gbPrim(L,'box',0,h+.2+r,0,.12,.14,d+.2,0,0,c);for(const zz of[-d/2,d/2])gbPrim(L,'box',0,h+.12,zz,w,.14,.12,0,0,c)}
  if(o.auto!==0&&o.auto!=='0'){const car=makeCar(new THREE.Color(o.ac||'#2b2f36').getHex(),true);g.add(car)}}

/* ===================== MÍSTA U DOMU: pes, popelnice, kolo (ov.pp = vlastní místa z editoru, souřadnice před posunem domu) ===================== */
function houseSpotsW(b){const d=doorOf(b),E=d.E,ux=(E.bx-E.ax)/(E.l||1),uz=(E.bz-E.az)/(E.l||1),[cx,cz]=d.cp;
  const ok=(x,z,p)=>!insideAny(x,z,p)&&!inWater(x,z,.6);const at=(s,off,out)=>[cx+ux*s*off+E.nx*out,cz+uz*s*off+E.nz*out];let bin=null,dog=null,side=1;
  for(const s of[1,-1]){for(const off of[1.8,2.5,1.4]){const p=at(s,off,.75);if(ok(p[0],p[1],.35)){bin=p;side=s;break}}if(bin)break}
  for(const off of[2.2,3,1.6]){const p=at(-side,off,1.8);if(ok(p[0],p[1],.4)){dog=p;break}}
  if(!dog){const p=[d.x+E.nx*1.2,d.z+E.nz*1.2];if(ok(p[0],p[1],.4))dog=p}
  let bike=null,bface=Math.atan2(ux,uz);const far=(p,q)=>!q||Math.hypot(p[0]-q[0],p[1]-q[1])>1.2;
  for(const s of[side,-side]){for(const off of[3.4,4.2,2.8,5]){const p=at(s,off,1);if(ok(p[0],p[1],.55)&&far(p,bin)&&far(p,dog)){bike=p;break}}if(bike)break}
  const o={door:[d.x,d.z],bin,dog,bike,bface,face:Math.atan2(E.nx,E.nz)};
  const pp=b.ov.pp;if(pp)for(const k of['bin','dog','bike'])if(Array.isArray(pp[k]))o[k]=b.tf(+pp[k][0],+pp[k][1]);
  return o}

/* ===================== LAMPY (UPR.lm = {index: [x,z] posun | {del:1} smazaná}) ===================== */
let lampGroup=new THREE.Group();scene.add(lampGroup);
function lampsEff(){return (M.lamps||[]).map((p,i)=>{const o=UPR.lm&&UPR.lm[i];if(o&&o.del)return null;const l=Array.isArray(o)?[+o[0],+o[1],i]:[p[0],p[1],i];if(GFX.editor||Array.isArray(o)&&!JZ)return l;const f=volnyBod(l[0],l[1],.15,1,3),e=f&&lampaOk(f);return e&&[e[0],e[1],i]}).filter(Boolean)}
let LAMPG=null;const lampGeo=()=>LAMPG||(LAMPG=GFX.lamp());
/* záře kolem svítidel: jedno vykreslení pro všechny lampy, vždy otočené ke kameře */
const lampGlow=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:GLOW},d:{value:.0115}},vertexShader:'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);p.xyz-=normalize(p.xyz)*.35;p.xy+=position.xy*3.;f=length(p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform sampler2D t;uniform float d;varying vec2 u;varying float f;void main(){float a=texture2D(t,u).r*texture2D(t,u).a;gl_FragColor=vec4(vec3(1.,.78,.5)*a*.72*max(.25,exp(-d*d*f*f)),1.);}'});
function buildLamps(){scene.remove(lampGroup);disposeG(lampGroup);lampGroup=new THREE.Group();scene.add(lampGroup);LAMPG=null;const L=lampsEff(),n=L.length;GFX.lampPos=[];if(!n)return;const dummy=new THREE.Object3D();
  const pole=new THREE.InstancedMesh(lampGeo(),GFX.mat.m,n);pole.castShadow=true;
  const head=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.03,.5),new THREE.MeshBasicMaterial({color:0xffeec8}),n),glow=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),lampGlow,n);glow.renderOrder=8;
  const pick=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5,0.5,5.6,6),new THREE.MeshBasicMaterial(),n);pick.visible=false;   /* jen pro výběr myší v editoru */
  const PP=[],PU=[],PI=[];
  L.forEach(([x,z],i)=>{const gh=groundH(x,z);
    /* výložník míří k nejbližší silnici */let bd=1e9,rx=0,rz=1;for(const r of M.r){if(FOOT.includes(r.t))continue;for(let k=1;k<r.p.length;k++){const q=closestOnSeg(x,z,r.p[k-1][0],r.p[k-1][1],r.p[k][0],r.p[k][1]),dd=Math.hypot(q[0]-x,q[1]-z);if(dd<bd){bd=dd;rx=q[0]-x;rz=q[1]-z}}}if(bd<.05){rx=0;rz=1}const l=Math.hypot(rx,rz)||1;rx/=l;rz/=l;
    dummy.rotation.set(0,Math.atan2(rx,rz),0);dummy.position.set(x,gh,z);dummy.updateMatrix();pole.setMatrixAt(i,dummy.matrix);dummy.position.y=gh+2.5;dummy.updateMatrix();pick.setMatrixAt(i,dummy.matrix);
    const hx=x+rx*1.02,hz=z+rz*1.02;dummy.position.set(hx,gh+5.285,hz);dummy.updateMatrix();head.setMatrixAt(i,dummy.matrix);glow.setMatrixAt(i,dummy.matrix);GFX.lampPos.push([hx,gh+5.2,hz]);
    /* světlo na zemi kopíruje terén */const o=PP.length/3,S=6,R=7;for(let a=0;a<=S;a++)for(let b=0;b<=S;b++){const X=hx+(a/S*2-1)*R,Z=hz+(b/S*2-1)*R;PP.push(X,groundH(X,Z)+.08,Z);PU.push(a/S,b/S)}for(let a=0;a<S;a++)for(let b=0;b<S;b++){const p=o+a*(S+1)+b,q=p+1,r=p+S+1,t=r+1;PI.push(p,q,r,q,t,r)}});
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(PP,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(PU,2));pg.setIndex(PI);
  const pool=new THREE.Mesh(pg,PO(new THREE.MeshBasicMaterial({map:GLOW,color:0xffa850,transparent:true,opacity:GFX.pl&&GFX.pl.length>1?.2:.5,blending:THREE.AdditiveBlending,depthWrite:false}),-5));pool.renderOrder=6;
  pick.userData.lamps=pole.userData.lamps=head.userData.lamps=L.map(l=>l[2]);for(const m of[pole,head,glow])m.frustumCulled=false;
  lampGroup.add(pole,head,pool,glow,pick)}
const osmFences=()=>OSMFENCES.filter(f=>!UPR.fd.includes(f.id));

/* ===================== SESTAVENÍ SVĚTA ===================== */
function buildWorld(){CG4=null;buildRoads();makeB();buildHouses(SELB&&B.find(b=>b.id===SELB.id));buildTrees();buildLamps();buildObjects();if(!GFX.editor)chodniky();buildPaths();buildCollision()}
M.trees=M.trees.concat(PAM.stromy());
if(JZ)buildRoads();else{buildWorld();for(const s of[PAM.skaly(),PAM.areal()])if(s)scene.add(s)}
