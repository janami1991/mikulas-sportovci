/* Svět Lidečka pro hru i editor: terén, potoky s mosty, silnice, domy, stromy, ploty, vlastní objekty a úpravy z editoru.
   Data: © přispěvatelé OpenStreetMap (ODbL), ČÚZK (CC BY 4.0) – viz polnak.js / stred.js. Grafika: three.js r128 (MIT). */
'use strict';
const M = window.MAPA;
const $ = id => document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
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
function gyBase(x,z){const h=gyRaw(x,z)-H0;if(!RPS.length)return h;const pt=PODJ.length?podjTarget(x,z):Infinity;const s=railNear(x,z,RP_R);
  let e=h;if(s&&!s.br){const c=s.d<=2.3?0:(s.d-2.3)/1.5;e=Math.min(Math.max(h,s.h-c),s.h+c)}
  return Math.min(e,pt)}   /* podjezd prořízne i násep trati (cesta nevyleze na násep) */   /* u trati násep / zářez */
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
function podjTarget(x,z){let best=Infinity;for(const q of PODJ){const E=q.R+q.hw+q.dep+2;if(Math.abs(x-q.x)>E||Math.abs(z-q.z)>E)continue;const P=q.r.p;
    let bd=1e9,bs=0;for(let i=1;i<P.length;i++){const c=closestOnSeg(x,z,P[i-1][0],P[i-1][1],P[i][0],P[i][1]),d=Math.hypot(x-c[0],z-c[1]);if(d<bd){bd=d;bs=q.cum[i-1]+(q.cum[i]-q.cum[i-1])*c[2]}}
    const out=bs<q.sA-6?q.sA-6-bs:bs>q.sB+6?bs-(q.sB+6):0;let tc=q.bot+POD_RAMP*out;
    if(bs>q.lA&&bs<q.lB)tc=Math.min(tc,q.hA+(q.hB-q.hA)*(bs-q.lA)/(q.lB-q.lA));const target=tc+Math.max(0,bd-q.hw);if(target<best)best=target}return best}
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
function carve(x,z){const l=WG.get(wKey(x,z));if(!l)return 0;let best=0;
  for(const s of l){const q=closestOnSeg(x,z,s.ax,s.az,s.bx,s.bz),dd=Math.hypot(x-q[0],z-q[1]);if(dd>=s.R)continue;
    const c=dd<=s.hw?s.deep:s.deep*(1-smooth((dd-s.hw)/s.bank));if(c>best)best=c}return best}
function gyC(x,z){return gy(x,z)-carve(x,z)}
/* výška pro postavy a auta: na silnici/mostě nad korytem zůstává původní terén */
const RSEG=new Map(),RGC=10;
function onRoad(x,z){const l=RSEG.get(Math.floor(x/RGC)+','+Math.floor(z/RGC));if(!l)return false;
  for(const s of l){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<s[4])return true}return false}
let BRIDGES=[];
/* výška vozovky: na mostě rovně mezi oběma konci */
function roadH(x,z){for(const b of BRIDGES){if(Math.abs(x-b.px)>b.half+b.hw||Math.abs(z-b.pz)>b.half+b.hw)continue;const u=(x-b.px)*b.ux+(z-b.pz)*b.uz,v=-(x-b.px)*b.uz+(z-b.pz)*b.ux;
  if(Math.abs(u)<=b.half&&Math.abs(v)<=b.hw)return b.hA+(b.hB-b.hA)*(u+b.half)/(2*b.half)}return gy(x,z)}
const STG=new Map();   /* schody z editoru (stairsReg) – postavy po nich chodí */
function groundH(x,z){const c=carve(x,z),h=c<0.02?gy(x,z):onRoad(x,z)?roadH(x,z):gy(x,z)-c;if(STG.size){const s=stairsH(x,z);if(s>h)return s}return h}
/* voda: koryto potoka (hladina + kousek břehu), most/silnice nad ním se nepočítá */
function inWater(x,z,pad){const l=WG.get(wKey(x,z));if(!l)return false;pad=pad===undefined?.5:pad;
  for(const s of l){const q=closestOnSeg(x,z,s.ax,s.az,s.bx,s.bz);if(Math.hypot(x-q[0],z-q[1])<s.hw+pad)return !onRoad(x,z)}return false}

/* ===================== SILNICE (s úpravami) ===================== */
M.r0=M.r;
const ROAD_TYPES={primary:'Hlavní silnice',secondary:'Silnice II. třídy',tertiary:'Silnice III. třídy',residential:'Místní komunikace',unclassified:'Silnička',service:'Příjezdová cesta',living_street:'Obytná zóna',track:'Polní cesta',footway:'Chodník',path:'Pěšina',steps:'Schody'};
function roadsEff(){const out=[];
  for(const r of M.r0){const o=UPR.r[r.id];if(o&&o.del)continue;out.push(o?{...r,...o,id:r.id}:r)}
  for(const r of UPR.nr)if(!r.del)out.push(r);return out}
M.r=roadsEff();
/* vyhlazené cesty: výška podél cest se vyhladí (Gauss σ 5 m, napříč cesty z dalších cest v okolí), terén pod cestou se na ni srovná
   (rovně v šířce cesty, do 3 m od kraje plynule přechází do terénu). Mosty silnic řeší roadH. Počítá se při načtení (úpravy cest v editoru se projeví po obnovení). */
(()=>{const S=[];for(const r of M.r){if(r.br||r.t==='steps'||!r.p||r.p.length<2)continue;const P=r.p,hw=(r.w||3)/2;
    for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/2));
      for(let j=(i===1?0:1);j<=n;j++){const t=j/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;S.push({x,z,r,hw,d:gyBase(x,z),j})}}}
  if(!S.length)return;const SG=new Map(),C=8;S.forEach((s,i)=>{const k=Math.floor(s.x/C)+','+Math.floor(s.z/C);if(!SG.has(k))SG.set(k,[]);SG.get(k).push(i)});
  const sig=5,R=12;for(const s of S){let a=0,b=0;for(let gx=Math.floor((s.x-R)/C);gx<=Math.floor((s.x+R)/C);gx++)for(let gz=Math.floor((s.z-R)/C);gz<=Math.floor((s.z+R)/C);gz++){const l=SG.get(gx+','+gz);if(l)for(const i of l){const t=S[i],dd=(t.x-s.x)**2+(t.z-s.z)**2;if(dd>R*R)continue;if(t.r!==s.r&&Math.abs(t.d-s.d)>.8)continue;const w=Math.exp(-dd/(2*sig*sig));a+=w*t.d;b+=w}}s.h=a/b}
  for(let i=1;i<S.length;i++){const A=S[i-1],B=S[i];if(A.r!==B.r)continue;const l=Math.hypot(B.x-A.x,B.z-A.z);if(l<.01)continue;const M2=A.hw+3.2;
    const sg={ax:A.x,az:A.z,ux:(B.x-A.x)/l,uz:(B.z-A.z)/l,l,ha:A.h,hb:B.h,hw:A.hw};RDS.push(sg);
    for(let gx=Math.floor((Math.min(A.x,B.x)-M2)/RDC);gx<=Math.floor((Math.max(A.x,B.x)+M2)/RDC);gx++)for(let gz=Math.floor((Math.min(A.z,B.z)-M2)/RDC);gz<=Math.floor((Math.max(A.z,B.z)+M2)/RDC);gz++){
      const k=gx+','+gz;if(!RDG.has(k))RDG.set(k,[]);RDG.get(k).push(sg)}}})();
function roadAdj(x,z,h){const l=RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC));if(!l)return h;let best=null,bk=1e9;
  for(const s of l){const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),d=Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t),k=d-s.hw;if(k<bk){bk=k;best=[s,t]}}
  if(!best||bk>=3)return h;const[s,t]=best,hs=s.ha+(s.hb-s.ha)*t/s.l;if(bk<=0)return hs;const f=smooth(bk/3);return hs+(h-hs)*f}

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
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=grid.get((gx+a)+','+(gz+c));if(l)for(const b of l)out.add(b)}return out}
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
function addWallSeg(ax,az,bx,bz,t,h,gate){const s=[ax,az,bx,bz,t||.1,h||0,gate?1:0];
  for(let gx=Math.floor((Math.min(ax,bx)-1)/WC);gx<=Math.floor((Math.max(ax,bx)+1)/WC);gx++)for(let gz=Math.floor((Math.min(az,bz)-1)/WC);gz<=Math.floor((Math.max(az,bz)+1)/WC);gz++){
    const k=gx+','+gz;if(!WALLG.has(k))WALLG.set(k,[]);WALLG.get(k).push(s)}}
function addCirc(x,z,r){const k=Math.floor(x/WC)+','+Math.floor(z/WC);if(!CIRC.has(k))CIRC.set(k,[]);CIRC.get(k).push([x,z,r])}
let PO_F=null,PO_GATE=false;   /* PO_F = plot, o který se postava naposledy zarazila; PO_GATE = branky propustí (postavy počítače je otevřou) */
function pushOut(pos,r){PO_F=null;
  for(let it=0;it<2;it++)for(const b of near(pos.x,pos.z)){
    if(pos.x<b.x0-r||pos.x>b.x1+r||pos.z<b.z0-r||pos.z>b.z1+r)continue;
    const q=distToBuilding(b,pos.x,pos.z);
    if(q.inside){const dx=q.cp[0]-pos.x,dz=q.cp[1]-pos.z,l=Math.hypot(dx,dz)||1;pos.x=q.cp[0]+dx/l*r;pos.z=q.cp[1]+dz/l*r}
    else if(q.d<r){const dx=pos.x-q.cp[0],dz=pos.z-q.cp[1],l=q.d||1;pos.x=q.cp[0]+dx/l*r;pos.z=q.cp[1]+dz/l*r}}
  const gx=Math.floor(pos.x/WC),gz=Math.floor(pos.z/WC);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const k=(gx+a)+','+(gz+c);
    const wl=WALLG.get(k);if(wl)for(const s of wl){if(PO_GATE&&s[6])continue;const q=closestOnSeg(pos.x,pos.z,s[0],s[1],s[2],s[3]);let dx=pos.x-q[0],dz=pos.z-q[1];const d=Math.hypot(dx,dz),m=r+s[4];
      if(d<m){if(d<1e-4){const l=Math.hypot(s[2]-s[0],s[3]-s[1])||1;dx=-(s[3]-s[1])/l;dz=(s[2]-s[0])/l}else{dx/=d;dz/=d}pos.x=q[0]+dx*m;pos.z=q[1]+dz*m;if(s[5])PO_F=s}}
    const cl=CIRC.get(k);if(cl)for(const o of cl){const dx=pos.x-o[0],dz=pos.z-o[1],d=Math.hypot(dx,dz),m=r+o[2];if(d<m&&d>1e-4){pos.x=o[0]+dx/d*m;pos.z=o[1]+dz/d*m}}}
  treeBlock(pos,r);
  const bx=M.box;pos.x=clamp(pos.x,bx[0]+2,bx[2]-2);pos.z=clamp(pos.z,bx[1]+2,bx[3]-2);
}

/* ===================== SCÉNA ===================== */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isTouch?1.5:2));
const scene=new THREE.Scene();
const SKY=0x0d1830;
scene.background=new THREE.Color(SKY);
scene.fog=new THREE.FogExp2(SKY,0.0115);
const camera=new THREE.PerspectiveCamera(62,1,0.3,300);
const hemi=new THREE.HemisphereLight(0x9fb4e8,0x2a3550,0.5);scene.add(hemi);
const moon=new THREE.DirectionalLight(0xbfd0ff,0.42);moon.position.set(-60,120,-40);scene.add(moon);
const lantern=new THREE.PointLight(0xffc36b,1.3,20,1.6);scene.add(lantern);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
/* denní světlo (editor) */
function setDay(on,fog){scene.background.set(on?0xbcd2ea:SKY);scene.fog.color.set(on?0xbcd2ea:SKY);scene.fog.density=fog!==undefined?fog:(on?0.004:0.0115);
  hemi.intensity=on?1.0:.5;hemi.color.set(on?0xffffff:0x9fb4e8);hemi.groundColor.set(on?0x8a8f99:0x2a3550);moon.intensity=on?.7:.42;moon.color.set(on?0xffffff:0xbfd0ff);lantern.intensity=on?0:1.3}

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
{const bx=M.box,S=TER?TER.s:10,X0=TER?TER.x0:bx[0],Z0=TER?TER.z0:bx[1],SUB=5;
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
     for(let b=0;b<=sb;b++)for(let a=0;a<=sb;a++){const x=X0+(i+a/sb)*S,z=Z0+(j+b/sb)*S,c=carve(x,z);pos.push(x,gy(x,z)-c,z);bank.set(pos.length/3-1,Math.min(1,c/1.2))}
     for(let b=0;b<sb;b++)for(let a=0;a<sb;a++){const p=base+b*n+a,q=p+1,r=p+n,t=r+1;idx.push(p,r,q,q,r,t)}}
   else{const a=(j-j0)*nx+(i-i0),b=a+1,c=a+nx,d=c+1;idx.push(a,c,b,b,c,d)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 /* břehy potoků: tmavší (hlína a kamení pod sněhem) */
 const col=new Float32Array(pos.length),c0=new THREE.Color(0xdfe6ef),c1=new THREE.Color(0x7d776e),t=new THREE.Color();
 for(let i=0;i<pos.length/3;i++){const k=bank.get(i)||0;t.copy(c0).lerp(c1,k*.75);col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));
 groundMesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));scene.add(groundMesh)}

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
/* prošlapaný sníh s vyjetými kolejemi, kde je vidět asfalt */
/* hlavní silnice: protažená, převážně tmavý asfalt, sníh jen u krajnic a v pruzích */
function roadTexP(){const W=512,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let r=11;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
  x.fillStyle='#3e4249';x.fillRect(0,0,W,H);
  for(let i=0;i<220;i++){const g=50+R()*25|0;x.fillStyle=`rgba(${g},${g+3},${g+8},${.25+R()*.35})`;x.beginPath();x.ellipse(R()*W,R()*H,8+R()*36,2+R()*5,0,0,7);x.fill()}
  for(const[y0,y1]of[[0,.12],[.88,1]]){for(let i=0;i<90;i++){x.fillStyle=`rgba(225,232,240,${.35+R()*.5})`;const yy=(y0+(y1-y0)*R())*H;x.beginPath();x.ellipse(R()*W,yy,10+R()*40,2+R()*5,0,0,7);x.fill()}}
  for(let i=0;i<26;i++){x.fillStyle=`rgba(215,222,232,${.15+R()*.3})`;x.beginPath();x.ellipse(R()*W,(.45+R()*.1)*H,15+R()*50,1.5+R()*3,0,0,7);x.fill()}
  for(let i=0;i<160;i++){x.fillStyle=`rgba(255,255,255,${R()*.35})`;x.fillRect(R()*W,R()*H,1+R()*3,1+R()*2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function roadTex(){const W=512,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let r=5;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
  x.fillStyle='#c4ccd7';x.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){x.fillStyle=`rgba(${120+R()*40|0},${125+R()*40|0},${135+R()*40|0},${.15+R()*.25})`;x.beginPath();x.ellipse(R()*W,R()*H,10+R()*40,2+R()*6,0,0,7);x.fill()}
  for(const yc of[.3,.7]){for(let i=0;i<70;i++){const px=R()*W,len=20+R()*60,w=6+R()*7;x.fillStyle=R()<.7?'#4b4f57':'#5d616a';x.globalAlpha=.55+R()*.45;
      x.beginPath();x.ellipse(px,yc*H+(R()-.5)*6,len,w,0,0,7);x.fill()}}
  x.globalAlpha=1;for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${R()*.5})`;x.fillRect(R()*W,R()*H,2+R()*4,1+R()*2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
/* dlažba se sněhem ve spárách */
function paveTex(){const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');let r=9;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
  x.fillStyle='#e9eef4';x.fillRect(0,0,S,S);const n=8,sz=S/n;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const off=(j%2)*sz/2,g=120+R()*50|0;x.fillStyle=`rgb(${g+8},${g+2},${g-6})`;
    x.fillRect((i*sz+off)%S+2,j*sz+2,sz-4,sz-4);if(off)x.fillRect((i*sz+off)%S-S+2,j*sz+2,sz-4,sz-4);
    if(R()<.35){x.fillStyle='rgba(240,244,250,.75)';x.fillRect(i*sz+R()*sz*.5,j*sz+R()*sz*.5,sz*.5,sz*.4)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
/* drátěné pletivo */
function meshTex(){const S=64,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.strokeStyle='rgba(70,76,84,1)';x.lineWidth=2;
  x.beginPath();x.moveTo(0,0);x.lineTo(S,S);x.moveTo(S,0);x.lineTo(0,S);x.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const ROADTEX=roadTex(),PAVETEX=paveTex(),MESHTEX=meshTex();
const PO=(m,f)=>Object.assign(m,{polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
const MAT={pave:PO(new THREE.MeshLambertMaterial({map:PAVETEX}),-2),track:PO(new THREE.MeshLambertMaterial({map:ROADTEX,color:0xe6e2da}),-2),road:PO(new THREE.MeshLambertMaterial({map:ROADTEX}),-3),roadP:PO(new THREE.MeshLambertMaterial({map:roadTexP()}),-3),
  vc:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),mesh:new THREE.MeshLambertMaterial({map:MESHTEX,transparent:true,alphaTest:.3,side:THREE.DoubleSide})};
/* voda a koleje se nemění */
scene.add(new THREE.Mesh(ribbons(M.w,0,()=>0x3d5a78,r=>r.w+0.5,6,(x,z,r)=>gy(x,z)-(r.d||1.5)),PO(new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x060c18}),-1)));
/* železnice: štěrkové lože (se svahy), dřevěné pražce po 0,6 m a dvě kolejnice (rozchod 1,435 m) */
function ballastTex(){const W=256,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let r=11;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
  x.fillStyle='#77746e';x.fillRect(0,0,W,H);
  for(let i=0;i<2600;i++){const g=90+R()*90|0;x.fillStyle=`rgb(${g},${g-4|0},${g-10|0})`;x.beginPath();x.ellipse(R()*W,R()*H,1+R()*2.6,1+R()*2,R()*3,0,7);x.fill()}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(40,36,32,${.3+R()*.4})`;x.fillRect(R()*W,R()*H,1+R()*2,1+R()*2)}
  for(let i=0;i<90;i++){x.fillStyle=`rgba(245,248,252,${.35+R()*.45})`;x.beginPath();x.ellipse(R()*W,(R()<.5?R()*.18:1-R()*.18)*H,4+R()*14,2+R()*5,0,0,7);x.fill()}   /* sníh hlavně po krajích */
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
{const RL=M.rail||[];
  scene.add(new THREE.Mesh(ribbons(RL,0.04,()=>0xb9b6b0,()=>4.4,4,railLv),PO(new THREE.MeshLambertMaterial({vertexColors:true,map:ballastTex()}),-3)));     /* svahy lože */
  scene.add(new THREE.Mesh(ribbons(RL,0.16,()=>0xffffff,()=>3.0,3,railLv),PO(new THREE.MeshLambertMaterial({map:ballastTex()}),-4)));                       /* koruna lože */
  const segs=[],sl=[];
  for(const r of RL){const p=r.p;let acc=.3;for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;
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
  for(const s of RPS){if(s.br&&(!run.length||run[run.length-1].w===s.w&&Math.hypot(run[run.length-1].bx-s.ax,run[run.length-1].bz-s.az)<.1))run.push(s);else{flush();if(s.br)run.push(s)}}flush();
  if(gb.p.length)scene.add(gbMesh(gb))}
{const P=M.poly.concat([M.poly[0]]);scene.add(new THREE.Mesh(ribbons([{p:P}],0.2,()=>0xd1495b,()=>0.7),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.55})))}

/* silnice + mosty (přestavitelné z editoru) */
const FOOT=['footway','path','steps'];
let roadGroup=new THREE.Group();scene.add(roadGroup);let BRIDGEWALLS=[];
function buildRoads(){M.r=roadsEff();scene.remove(roadGroup);roadGroup.traverse(o=>{if(o.geometry)o.geometry.dispose()});roadGroup=new THREE.Group();scene.add(roadGroup);
  const R=M.r;
  /* mosty: kde cesta kříží potok */
  const gb=GB(),seen=new Set();BRIDGEWALLS=[];BRIDGES=[];
  for(const r of R){const foot=FOOT.includes(r.t)||r.t==='track',rw=Math.max(1.6,r.w);
    for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i];const ex=bx-ax,ez=bz-az,el=Math.hypot(ex,ez);if(el<.1)continue;const ux=ex/el,uz=ez/el;
      for(const s of WS){const fx=s.bx-s.ax,fz=s.bz-s.az,den=ex*fz-ez*fx;if(Math.abs(den)<1e-6)continue;
        const t=((s.ax-ax)*fz-(s.az-az)*fx)/den,u=((s.ax-ax)*ez-(s.az-az)*ex)/den;if(t<0||t>1||u<0||u>1)continue;
        const px=ax+ex*t,pz=az+ez*t,key=Math.round(px)+','+Math.round(pz);if(seen.has(key))continue;seen.add(key);
        const fl=Math.hypot(fx,fz)||1,sinA=Math.abs(ux*fz/fl-uz*fx/fl),half=Math.min(14,(s.hw+s.bank*.85)/Math.max(sinA,.4)+.4);
        const A=[px-ux*half,pz-uz*half],Bp=[px+ux*half,pz+uz*half],hA=gy(A[0],A[1]),hB=gy(Bp[0],Bp[1]),ry=Math.atan2(ux,uz),pitch=-Math.atan2(hB-hA,half*2);
        BRIDGES.push({px,pz,ux,uz,half,hw:rw/2+.4,hA,hB});const ym=(hA+hB)/2,deck=foot?0x6b4a32:0x8b9098,rail=foot?0x5a3d28:0x30353d,ww=rw+.5;
        gbPrim(gb,'box',px,ym-.33,pz,ww,.6,half*2,ry,pitch,deck);
        for(const sd of[-1,1]){const ox=uz*sd*(ww/2-.08),oz=-ux*sd*(ww/2-.08);
          if(foot){gbPrim(gb,'box',px+ox,ym+.95,pz+oz,.1,.1,half*2,ry,pitch,rail);gbPrim(gb,'box',px+ox,ym+.5,pz+oz,.06,.06,half*2,ry,pitch,rail);
            for(let k=0;k<=Math.ceil(half);k++){const f=-half+k*(half*2/Math.ceil(half));gbPrim(gb,'box',px+ox+ux*f,ym+.48+(hB-hA)/(2*half)*f,pz+oz+uz*f,.1,1,.1,ry,0,rail)}}
          else{gbPrim(gb,'box',px+ox,ym+.35,pz+oz,.25,.7,half*2,ry,pitch,0x9aa0a8);gbPrim(gb,'box',px+ox,ym+.73,pz+oz,.3,.06,half*2,ry,pitch,0xeef2f7);
            gbPrim(gb,'box',px+ox,ym+.95,pz+oz,.07,.07,half*2,ry,pitch,rail)}
          BRIDGEWALLS.push([A[0]+ox,A[1]+oz,Bp[0]+ox,Bp[1]+oz])}}}}
  roadGroup.add(new THREE.Mesh(ribbons(R.filter(r=>FOOT.includes(r.t)),0.05,()=>0xffffff,r=>Math.max(1.6,r.w),2.2,roadH),MAT.pave));
  roadGroup.add(new THREE.Mesh(ribbons(R.filter(r=>r.t==='track'),0.04,()=>0xffffff,r=>r.w,8,roadH),MAT.track));
  roadGroup.add(new THREE.Mesh(ribbons(R.filter(r=>!FOOT.includes(r.t)&&r.t!=='track'&&r.t!=='primary'),0.06,()=>0xffffff,r=>r.w,10,roadH),MAT.road));
  roadGroup.add(new THREE.Mesh(ribbons(R.filter(r=>r.t==='primary'),0.065,()=>0xffffff,r=>r.w,10,roadH),MAT.roadP));
  /* mřížka úseků silnic (pro výšku na mostech) */
  RSEG.clear();for(const r of R)for(let i=1;i<r.p.length;i++){const[ax,az]=r.p[i-1],[bx,bz]=r.p[i],s=[ax,az,bx,bz,Math.max(1.6,r.w)/2+.25];
    for(let gx=Math.floor((Math.min(ax,bx)-s[4])/RGC);gx<=Math.floor((Math.max(ax,bx)+s[4])/RGC);gx++)for(let gz=Math.floor((Math.min(az,bz)-s[4])/RGC);gz<=Math.floor((Math.max(az,bz)+s[4])/RGC);gz++){
      const k=gx+','+gz;if(!RSEG.has(k))RSEG.set(k,[]);RSEG.get(k).push(s)}}
  if(gb.p.length)roadGroup.add(gbMesh(gb,MAT.vc));
  rebuildGR()}

/* ===================== GRAF CEST (chůze, trasy) ===================== */
const GR={n:[],adj:[],key:new Map()};
function gNode(x,z){const k=Math.round(x*2)+','+Math.round(z*2);let id=GR.key.get(k);if(id===undefined){id=GR.n.length;GR.key.set(k,id);GR.n.push([x,z]);GR.adj.push([])}return id}
function rebuildGR(){GR.n.length=0;GR.adj.length=0;GR.key.clear();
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
  const x=cx+E.nx*1.4,z=cz+E.nz*1.4,ni=nearestNode(x,z),[nx,nz]=GR.n[ni]||[x,z];
  return {x,z,node:ni,road:Math.hypot(nx-cx,nz-cz),e,t,cp:[cx,cz],E}}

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
function roofColor(b){return b.ov.cr?new THREE.Color(b.ov.cr):b.rc?new THREE.Color('#'+b.rc).lerp(SNOW,.3):SNOW.clone()}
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
    return {st,ux,uz,vx:-uz,vz:ux,u0,u1,v0,v1,vm:0,k,rh,y:b.top+(+q.y||0),cx,cz,part:true,og:os,oe:oo,pl}})}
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
  let t=1-Math.abs(v-R.vm)/hh;if(R.st==='v'&&R.k>0)t=Math.min(t,Math.min(u-R.u0,R.u1-u)/R.k);return R.y+d+R.rh*clamp(t,0,1)}
/* štít nad stěnou: 0 = na začátku hřebene, 1 = na konci; jinak null */
function gableEnd(b,R,E){if(!R||R.part||!(R.st==='s'||R.st==='u'))return null;if(Math.abs(E.dx*R.ux+E.dz*R.uz)>.35)return null;
  const mx=(E.ax+E.bx)/2,mz=(E.az+E.bz)/2,u=(mx-R.cx)*R.ux+(mz-R.cz)*R.uz;if(Math.abs(u-(R.u0+R.og))<1.2)return 0;if(Math.abs(u-(R.u1-R.og))<1.2)return 1;return null}
function roofYb(b,x,z){const R=b._R!==undefined?b._R:(b._R=roofInfo(b));
  if(b._RS){let m=null;for(const P of b._RS){const u=(x-P.cx)*P.ux+(z-P.cz)*P.uz,v=(x-P.cx)*P.vx+(z-P.cz)*P.vz;if(u<P.u0||u>P.u1||v<P.v0||v>P.v1)continue;const y=roofY(P,x,z);if(m===null||y>m)m=y}return m===null?b.top:m}
  const y=roofY(R,x,z);return y===null?b.top:y}
function gableRec(R,e){const g=R&&R.gs&&R.gs[e];if(!g)return 0;return clamp(+g.r||0,0,Math.max(0,(R.u1-R.u0)/2-R.og-1))}
/* prvky na střeše: střešní okno, vikýř pultový, vikýř sedlový (poloha vůči původnímu středu domu) */
const ROOF_EL={o:{n:'Střešní okno',w:.8,d:1.1},vp:{n:'Vikýř pultový',w:2.2,h:1.4,d:3},vs:{n:'Vikýř sedlový',w:2.2,h:1.3,d:3}};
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
  const h=elOpt(el,'h'),wc=el.c?new THREE.Color(el.c):wall,rc=el.cr?new THREE.Color(el.cr):roofC,fc=new THREE.Color(el.rm||frame);
  const yF=rY(0,0),yB=rY(0,-d),eave=yF+h,w2=w/2,o=.25,sed=el.k==='vs',gh=sed?w*.4:0,tB=sed?eave:eave+d*.12;
  for(const sd of[-1,1]){const sa=sd*w2;gbQuad(gb,P(sa,0,rY(sa,0)-.25),P(sa,-d,rY(sa,-d)-.25),P(sa,-d,tB),P(sa,0,eave),wc)}
  gbQuad(gb,P(-w2,0,rY(-w2,0)-.25),P(w2,0,rY(w2,0)-.25),P(w2,0,eave),P(-w2,0,eave),wc);
  gbQuad(gb,P(-w2,-d,yB-.25),P(w2,-d,yB-.25),P(w2,-d,tB),P(-w2,-d,tB),wc);
  if(sed){gbTri(gb,P(-w2,0,eave),P(w2,0,eave),P(0,0,eave+gh),wc);gbTri(gb,P(-w2,-d,eave),P(w2,-d,eave),P(0,-d,eave+gh),wc);
    const eL=eave-o*gh/w2,rg=eave+gh+.05;
    for(const sd of[-1,1])gbQuad(gb,P(sd*(w2+o),o,eL),P(0,o,rg),P(0,-d,rg),P(sd*(w2+o),-d,eL),rc)}
  else gbQuad(gb,P(-w2-o,o,eave+.03-o*.12),P(w2+o,o,eave+.03-o*.12),P(w2+o,-d,tB+.05),P(-w2-o,-d,tB+.05),rc);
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
/* otvory (ov.op) jako seznam s polohou na stěně: {e, u0,u1 (od kraje), y0,y1 (absolutní výška), z hloubka zapuštění, t typ, c, j}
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
      L.push({e:i,E,t,u0,u1,y0:Math.max(b.gmin-.35,y0),y1:Math.min(top,y0+h),z:clamp(z,.02,t==='p'?80:3),c:q.c,j:q.j})}}return L.filter(o=>o.y1>o.y0+.05)}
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
      const q=(A,B,C,D,c)=>{pos.push(...A,...B,...C,...A,...C,...D);cc(c,6,col)};
      if(o.t==='z')q(W(o.u0,o.y0,z),W(o.u1,o.y0,z),W(o.u1,o.y1,z),W(o.u0,o.y1,z),pc);      /* zadní plocha (průchod ji nemá) */
      q(W(o.u0,o.y0,0),W(o.u0,o.y0,z),W(o.u0,o.y1,z),W(o.u0,o.y1,0),jl);                 /* ostění vlevo */
      q(W(o.u1,o.y0,z),W(o.u1,o.y0,0),W(o.u1,o.y1,0),W(o.u1,o.y1,z),jd);                 /* ostění vpravo */
      q(W(o.u0,o.y1,0),W(o.u0,o.y1,z),W(o.u1,o.y1,z),W(o.u1,o.y1,0),jd);                 /* nadpraží */
      q(W(o.u0,o.y0,z),W(o.u0,o.y0,0),W(o.u1,o.y0,0),W(o.u1,o.y0,z),jl)}}               /* práh */
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();out.push(g)}
  if(see)cap(()=>b.y0+.03,wall.clone().multiplyScalar(.45));   /* podlaha, když je do domu vidět */
  return out}
const GLASS_MAT=new THREE.MeshLambertMaterial({color:0xa9c7dd,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});
/* příčky oken */
const WIN_P={k:'Kříž (výchozí)',n:'Bez příček',s:'Svislá',h:'Vodorovná',3:'Tři díly',ns:'Nadsvětlík',nss:'Nadsvětlík + svislá'};
/* střecha jednoho obdélníku: horní plocha, podbití (spodní plocha), čelo, štíty v rovině stěn (posunuté dovnitř = lodžie) a balkon před štítem */
function roofGeo(b,R,gb,glz,wall,roofC){const{u0,u1,v0,v1,vm,k,rh,y,ux,uz,vx,vz}=R,og=R.og,oe=R.oe,T=.14,ov=b.ov;
  const P=(u,v,yy)=>{const x=R.cx+u*ux+v*vx,z=R.cz+u*uz+v*vz;return [x,yy+plY(R.pl,x,z),z]},dn=p=>[p[0],p[1]-T,p[2]];
  const sof=ov.cp?new THREE.Color(ov.cp):roofC.clone().multiplyScalar(.6),fas=sof.clone().multiplyScalar(.85);
  const uw0=u0+og,uw1=u1-og,vw0=v0+oe,vw1=v1-oe,hh=(v1-v0)/2;
  const rec=[gableRec(R,0),gableRec(R,1)];
  const edge=(p,q)=>gbQuad(gb,p,q,dn(q),dn(p),fas);
  if(R.st==='u'){const yv=v=>y+rh*(v-v0)/(v1-v0),A=P(u0,v0,y),Bq=P(u1,v0,y),C=P(u1,v1,y+rh),D=P(u0,v1,y+rh);
    gbQuad(gb,A,Bq,C,D,roofC);gbQuad(gb,dn(A),dn(Bq),dn(C),dn(D),sof);edge(A,Bq);edge(Bq,C);edge(C,D);edge(D,A);
    for(const e of[0,1]){const ug=e?uw1-rec[1]:uw0+rec[0];gbQuad(gb,P(ug,vw0,y),P(ug,vw1,y),P(ug,vw1,yv(vw1)-T),P(ug,vw0,yv(vw0)-T),wall)}
    gbQuad(gb,P(uw0+rec[0],vw1,y),P(uw1-rec[1],vw1,y),P(uw1-rec[1],vw1,yv(vw1)-T),P(uw0+rec[0],vw1,yv(vw1)-T),wall)}
  else{const A=P(u0,v0,y),Bq=P(u1,v0,y),Cq=P(u1,v1,y),D=P(u0,v1,y),R0=P(u0+k,vm,y+rh),R1=P(u1-k,vm,y+rh);
    gbQuad(gb,A,Bq,R1,R0,roofC);gbQuad(gb,D,Cq,R1,R0,roofC);gbQuad(gb,dn(A),dn(Bq),dn(R1),dn(R0),sof);gbQuad(gb,dn(D),dn(Cq),dn(R1),dn(R0),sof);
    edge(A,Bq);edge(D,Cq);
    if(R.st==='v'){gbTri(gb,A,R0,D,roofC);gbTri(gb,Bq,Cq,R1,roofC);gbTri(gb,dn(A),dn(R0),dn(D),sof);gbTri(gb,dn(Bq),dn(Cq),dn(R1),sof);edge(A,D);edge(Bq,Cq)}
    else{edge(A,R0);edge(R0,D);edge(Bq,R1);edge(R1,Cq);
      const ys=v=>y+rh*(1-Math.abs(v-vm)/hh)-T;
      for(const e of[0,1]){const ug=e?uw1-rec[1]:uw0+rec[0],p1=P(ug,vw0,y),p2=P(ug,vw0,ys(vw0)),p3=P(ug,vm,ys(vm)),p4=P(ug,vw1,ys(vw1)),p5=P(ug,vw1,y);
        gbTri(gb,p1,p2,p3,wall);gbTri(gb,p1,p3,p4,wall);gbTri(gb,p1,p4,p5,wall)}}}
  /* balkon před štítem (deska a zábradlí) */
  if(R.gs&&!R.part&&R.st!=='v')for(const e of[0,1]){const g=R.gs[e];if(!g||!+g.bal)continue;const sg=e?-1:1,uw=e?uw1:uw0,bd=g.bd!==undefined&&g.bd!==''?Math.max(0,+g.bd):.25,uo=uw-sg*bd,ui=uw+sg*rec[e],TT=.2,c=new THREE.Color(g.c||'#d8d4cc');
    const a=P(uo,vw0,y+.03),bb=P(ui,vw0,y+.03),cq=P(ui,vw1,y+.03),d=P(uo,vw1,y+.03),dd=p=>[p[0],p[1]-TT,p[2]];
    gbQuad(gb,a,bb,cq,d,c);gbQuad(gb,dd(a),dd(bb),dd(cq),dd(d),c);gbQuad(gb,a,d,dd(d),dd(a),c);gbQuad(gb,a,bb,dd(bb),dd(a),c);gbQuad(gb,d,cq,dd(cq),dd(d),c);
    /* zábradlí jen tam, kde nad ním je střecha dost vysoko */
    if((g.zt||'nerez')!=='zadne'){const ii=sg*.04,need=(+g.zh||1)+.15+T;let va=vw0+.04,vb=vw1-.04;
      if(R.st==='u'){if(rh>0)va=Math.max(va,v0+need/rh*(v1-v0))}else{const lim=rh>need?hh*(1-need/rh):0;va=Math.max(va,vm-lim);vb=Math.min(vb,vm+lim)}
      if(vb-va>.3)railing(gb,glz,[P(ui,va,y+.03),P(uo+ii,va,y+.03),P(uo+ii,vb,y+.03),P(ui,vb,y+.03)],+g.zh||1,g.zt||'nerez',g.zc)}}}
/* spodek střechy nad bodem (null = není pod střechou) */
function roofUnder(b,x,z){const L=b._RS||(b._R?[b._R]:[]);let m=null;for(const P of L){const u=(x-P.cx)*P.ux+(z-P.cz)*P.uz,v=(x-P.cx)*P.vx+(z-P.cz)*P.vz;if(u<P.u0||u>P.u1||v<P.v0||v>P.v1)continue;const y=roofY(P,x,z)-.14;if(m===null||y>m)m=y}return m}
/* stěna pod štítem (štít kreslí střecha) nebo vysoká stěna pultové střechy → bez dorovnání */
function underGable(b,E){const L=b._RS||(b._R?[b._R]:[]),mx=(E.ax+E.bx)/2,mz=(E.az+E.bz)/2;
  for(const P of L){if(P.st==='v')continue;const u=(mx-P.cx)*P.ux+(mz-P.cz)*P.uz,v=(mx-P.cx)*P.vx+(mz-P.cz)*P.vz;if(v<P.v0-.5||v>P.v1+.5||u<P.u0-.5||u>P.u1+.5)continue;
    const along=Math.abs(E.dx*P.ux+E.dz*P.uz);if(along<.35&&(Math.abs(u-(P.u0+P.og))<1.5||Math.abs(u-(P.u1-P.og))<1.5))return true;
    if(P.st==='u'&&along>.9&&Math.abs(v-(P.v1-P.oe))<1.5)return true}return false}
/* dorovnání stěny až ke střeše, když je stěna nižší než střecha nad ní (snížená stěna nezůstane otevřená) */
function wallInfill(b,gb){const ov=b.ov,tw=ov.tw||{},wc=ov.wc||{},n=b.p.length;if(!b._R&&!b._RS)return;
  for(let i=0;i<n;i++){if(tw[i])continue;const E=edgeOf(b,i);if(underGable(b,E))continue;const c=wc[i]?new THREE.Color(wc[i]):wallColor(b),k=Math.max(1,Math.ceil(E.l/.5));let prev=null;
    for(let j=0;j<=k;j++){const u=E.l*j/k,x=E.ax+E.dx*u,z=E.az+E.dz*u,t=wallTopAt(b,i,u),r=roofUnder(b,x-E.nx*.02,z-E.nz*.02),cur={x,z,t,r:r===null?t:Math.max(t,r)};
      if(prev&&(prev.r>prev.t+.01||cur.r>cur.t+.01))gbQuad(gb,[prev.x,prev.t,prev.z],[cur.x,cur.t,cur.z],[cur.x,cur.r,cur.z],[prev.x,prev.r,prev.z],c);prev=cur}}}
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
  const frame=ov.rm||'#dedbd2',fgb=GB();
  /* dveře */
  let door=null;
  if(doorDrawn(b)||b.adr){door=doorOf(b);door.drawn=doorDrawn(b)}
  if(door&&door.drawn){const d=door,E=d.E,dv=ov.dv||{},dc=new THREE.Color(dv.c||'#5a3a24'),fr=new THREE.Color(dv.f||'#d9d4c8');
    const dr=opAt(OPS,d.e,d.t*E.l,gyC(d.cp[0],d.cp[1])+1),dz0=dr&&dr.t==='z'?-dr.z:0,cx=d.cp[0]+E.nx*(.04+dz0),cz=d.cp[1]+E.nz*(.04+dz0),gh=gyC(d.cp[0],d.cp[1]),dw=+dv.w||1,dh=+dv.h||2.12,ry=Math.atan2(E.nx,E.nz);
    gbPrim(fgb,'box',cx,gh+(dh+.2)/2-.06,cz,dw+.16,dh+.2,.06,ry,0,fr);gbPrim(fgb,'box',cx+E.nx*.03,gh+dh/2,cz+E.nz*.03,dw,dh,.06,ry,0,dc);
    const kx=cx+E.nx*.1+E.dx*(dw/2-.15),kz=cz+E.nz*.1+E.dz*(dw/2-.15);gbPrim(fgb,'box',kx,gh+Math.min(1,dh*.47),kz,.08,.08,.06,ry,0,0xc9a227);   /* klika */
    gbPrim(fgb,'box',d.cp[0]+E.nx*.45,gh+.05,d.cp[1]+E.nz*.45,dw+.6,.3,.8,ry,0,0xb7b3ab)}                                                         /* schod */
  /* okna s rámy, sekční vrata */
  const lit=ov.sv!==undefined&&ov.sv!==''?+ov.sv:.58,wp=ov.wp||'k';
  for(let i=0;i<b.p.length;i++){const E=edgeOf(b,i),ry=Math.atan2(E.nx,E.nz),ge=gableEnd(b,R0,E),grec=ge===null?0:gableRec(R0,ge);
    wallWins(b,i,E,door&&door.drawn?door:null).forEach((w,k)=>{const hw=w.w/2,hh=w.h/2,fc=new THREE.Color(w.c||frame);
      const rc=opAt(OPS,i,w.x,b.y0+w.y),high=w.y-hh>=b.h-.05,off=rc?(rc.t==='z'?.07-rc.z:.07):(high&&grec?.07-grec:.07),cx=E.ax+E.dx*w.x+E.nx*off,cz=E.az+E.dz*w.x+E.nz*off,Y=w.y+b.y0;   /* okno ve štítu posunutém dovnitř je s ním */
      const at=(s,dy,dd)=>[cx+E.dx*s+E.nx*dd,Y+dy,cz+E.dz*s+E.nz*dd];
      if(w.k==='v'){const pc=new THREE.Color(w.c||'#d6d6d2');                                                   /* sekční vrata: lamely, madlo */
        gbPrim(fgb,'box',cx-E.nx*.03,Y+.04,cz-E.nz*.03,hw*2+.14,hh*2+.08,.06,ry,0,pc.clone().multiplyScalar(.78));
        gbPrim(fgb,'box',cx+E.nx*.01,Y,cz+E.nz*.01,hw*2,hh*2,.04,ry,0,pc);
        const nl=Math.max(2,Math.round(hh*2/.5));for(let j=1;j<nl;j++){const p=at(0,-hh+j*hh*2/nl,.035);gbPrim(fgb,'box',p[0],p[1],p[2],hw*2-.04,.025,.012,ry,0,pc.clone().multiplyScalar(.7))}
        const m=at(0,-hh+.4,.05);gbPrim(fgb,'box',m[0],m[1],m[2],.3,.04,.03,ry,0,0x555555);return}
      const isLit=w.s!==undefined&&w.s!==''?!!+w.s:hash(b.i*7+i*3+k+Math.round(w.y*11))<lit;
      pushQuad(win,winC,[cx-E.dx*hw,Y-hh,cz-E.dz*hw],[cx+E.dx*hw,Y-hh,cz+E.dz*hw],[cx+E.dx*hw,Y+hh,cz+E.dz*hw],[cx-E.dx*hw,Y+hh,cz-E.dz*hw],isLit?LIT:DARK);
      gbPrim(fgb,'box',cx-E.nx*.03,Y,cz-E.nz*.03,hw*2+.16,hh*2+.16,.06,ry,0,fc);
      const pr=WIN_P[w.p]?w.p:wp,Vb=(s,y0,y1)=>{const p=at(s,(y0+y1)/2,.02);gbPrim(fgb,'box',p[0],p[1],p[2],.05,y1-y0,.03,ry,0,fc)},Hb=y=>{const p=at(0,y,.02);gbPrim(fgb,'box',p[0],p[1],p[2],hw*2,.05,.03,ry,0,fc)};
      if(pr==='k'){Vb(0,-hh,hh);Hb(hh*.25)}else if(pr==='s')Vb(0,-hh,hh);else if(pr==='h')Hb(0);else if(pr==='3'){Vb(-hw/3,-hh,hh);Vb(hw/3,-hh,hh)}
      else if(pr==='ns')Hb(hh*.45);else if(pr==='nss'){Hb(hh*.45);Vb(0,-hh,hh*.45)}
      if(!rc)gbPrim(fgb,'box',cx+E.nx*.1,Y-hh-.06,cz+E.nz*.1,hw*2+.25,.07,.2,ry,0,0xf2f6fb)})           /* parapet se sněhem */
    /* balkony na stěně */
    const bl=ov.bl&&ov.bl[i];if(Array.isArray(bl))for(const q of bl)wallBalcony(fgb,glz,b,E,q)}
  /* střešní okna a vikýře */
  (ov.ro||[]).forEach((el,k)=>{if(ROOF_EL[el.k])roofElement(b,el,fgb,win,winC,wall,roofC,frame,b.i*13+k*7)});
  if(fgb.p.length)geos.push(gbMesh(fgb).geometry);
  return {geos,win,winC,door,glz}}
/* cedulky s číslem popisným */
const plateCache=new Map();
function plateTex(t){if(plateCache.has(t))return plateCache.get(t);const c=document.createElement('canvas');c.width=256;c.height=112;const x=c.getContext('2d');
  x.fillStyle='#b3122e';x.beginPath();x.roundRect?x.roundRect(4,4,248,104,10):x.rect(4,4,248,104);x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.stroke();
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 64px Arial';x.fillText(t,128,60);const tx=new THREE.CanvasTexture(c);plateCache.set(t,tx);return tx}
const houseNum=b=>b.adr?b.adr.split(',')[0].replace(/^č\. ?(p|ev)\. ?/,''):'';
let houseGroup=new THREE.Group(),selGroup=new THREE.Group();scene.add(houseGroup,selGroup);
const winMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
function houseMesh(list){const geos=[],win=[],winC=[],glz=[],g=new THREE.Group();
  for(const b of list){const r=houseParts(b);geos.push(...r.geos);win.push(...r.win);winC.push(...r.winC);glz.push(...r.glz);b.door=r.door;
    if(b.adr&&r.door){const d=r.door,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:plateTex(houseNum(b))}));sp.scale.set(.75,.33,1);
      const s=d.E.l>2.4?(d.t*d.E.l>1.3?-1:1):0;sp.position.set(d.cp[0]+d.E.nx*.15+d.E.dx*s*1.05,2.3+gyC(d.cp[0],d.cp[1]),d.cp[1]+d.E.nz*.15+d.E.dz*s*1.05);g.add(sp)}}
  if(geos.length){const m=new THREE.Mesh(merged(geos),MAT.vc);m.userData.houses=true;g.add(m)}
  if(win.length){const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(win,3));wg.setAttribute('color',new THREE.Float32BufferAttribute(winC,3));g.add(new THREE.Mesh(wg,winMat))}
  if(glz.length){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glz,3));gg.computeVertexNormals();const gm=new THREE.Mesh(gg,GLASS_MAT);gm.renderOrder=2;g.add(gm)}
  return g}
function disposeG(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
/* sel = dům, který se právě upravuje (kreslí se zvlášť, aby se rychle přestavoval) */
let SELB=null;
function buildHouses(sel){SELB=sel||null;scene.remove(houseGroup);disposeG(houseGroup);houseGroup=houseMesh(B.filter(b=>b!==SELB));scene.add(houseGroup);buildSel()}
function buildSel(){scene.remove(selGroup);disposeG(selGroup);selGroup=SELB?houseMesh([SELB]):new THREE.Group();scene.add(selGroup)}

/* přístupové cestičky k domům */
let pathGroup=new THREE.Group();scene.add(pathGroup);
function housePath(b){const c=UPR.cesty[b.id];if(c){if(c.del)return null;return {p:c.p,w:c.w||1.5,own:true}}
  if(!b.v||!b.door||b.door.road>=22)return null;const[nx,nz]=GR.n[b.door.node];return {p:[[nx,nz],[b.door.x,b.door.z]],w:1.5}}
function buildPaths(){scene.remove(pathGroup);disposeG(pathGroup);pathGroup=new THREE.Group();scene.add(pathGroup);
  const segs=[];for(const b of B){const p=housePath(b);if(p&&p.p.length>1)segs.push(p)}
  pathGroup.add(new THREE.Mesh(ribbons(segs,0.05,()=>0xffffff,s=>s.w,2),MAT.pave))}

 /* lampy: buildLamps() */
/* ===================== STROMY: skutečné polohy a výšky z ČÚZK (jehličnany, holé listnáče) ===================== */
const TREEGRID=new Map();let treeGroup=new THREE.Group();scene.add(treeGroup);
const treeKey=t=>t[0]+','+t[1];
const DECGEO=(()=>{const parts=[];const cyl=(r0,r1,l,x,y,z,rx,rz)=>{const g=new THREE.CylinderGeometry(r1,r0,l,5);g.translate(0,l/2,0);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return g.index?g.toNonIndexed():g};
 parts.push(cyl(.18,.12,2.6,0,0,0,0,0));
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;parts.push(cyl(.09,.03,2.2,0,2.1+i%2*.4,0,Math.sin(a)*.75,Math.cos(a)*.75))}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.3;parts.push(cyl(.04,.015,1.4,Math.cos(a)*.9,3.4+(i%3)*.3,Math.sin(a)*.9,Math.sin(a)*1.1,Math.cos(a)*1.1))}
 let n=0;parts.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3);let o=0;parts.forEach(g=>{pos.set(g.attributes.position.array,o*3);o+=g.attributes.position.count});
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));dg.computeVertexNormals();return dg})();
const hashT=i=>((i*2654435761)>>>0)%1000/1000;
function buildTrees(){scene.remove(treeGroup);treeGroup=new THREE.Group();scene.add(treeGroup);TREEGRID.clear();
 const gone=new Set(UPR.st),T=M.trees||[],con=[],dec=[],mv=UPR.tm||{};
 T.forEach((t0,i)=>{if(gone.has(treeKey(t0)))return;const m=mv[treeKey(t0)],t=Array.isArray(m)?[+m[0],+m[1],t0[2]]:t0;(hashT(i)<.45?con:dec).push([t,i,t0]);const k=Math.floor(t[0]/8)+','+Math.floor(t[1]/8);if(!TREEGRID.has(k))TREEGRID.set(k,[]);TREEGRID.get(k).push(t)});
 const d=new THREE.Object3D();
 const tr=new THREE.InstancedMesh(new THREE.ConeGeometry(2.2,6,8),new THREE.MeshLambertMaterial({color:0x29523a}),con.length);
 const sn=new THREE.InstancedMesh(new THREE.ConeGeometry(1.25,2.4,8),new THREE.MeshLambertMaterial({color:0xf2f6fb}),con.length);
 const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.22,.3,1.6,5),new THREE.MeshLambertMaterial({color:0x4b3527}),con.length);
 con.forEach(([[x,z,h],ti],i)=>{const s=Math.max(.5,h/7.6),gh=groundH(x,z)-.3;d.scale.set(s*(.85+hashT(ti+7)*.3),s,s*(.85+hashT(ti+3)*.3));d.rotation.set(0,0,0);d.position.set(x,(.8+3)*s+gh,z);d.updateMatrix();tr.setMatrixAt(i,d.matrix);
   d.position.set(x,(.8+5.3)*s+gh,z);d.updateMatrix();sn.setMatrixAt(i,d.matrix);d.position.set(x,.8*s+gh,z);d.updateMatrix();tk.setMatrixAt(i,d.matrix)});
 const dm=new THREE.InstancedMesh(DECGEO,new THREE.MeshLambertMaterial({color:0x4a3f38}),dec.length);
 dec.forEach(([[x,z,h],ti],i)=>{const s=Math.max(.6,h/4.6);d.scale.set(s,s,s);d.rotation.set(0,hashT(ti+11)*6.28,0);d.position.set(x,groundH(x,z)-.3,z);d.updateMatrix();dm.setMatrixAt(i,d.matrix)});
 for(const m of[tr,sn,tk])m.userData.trees=con.map(c=>c[2]);dm.userData.trees=dec.map(c=>c[2]);
 treeGroup.add(tr,sn,tk,dm)}
function treeBlock(pos,r){const gx=Math.floor(pos.x/8),gz=Math.floor(pos.z/8);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=TREEGRID.get((gx+a)+','+(gz+c));if(!l)continue;
    for(const t of l){const dx=pos.x-t[0],dz=pos.z-t[1],d=Math.hypot(dx,dz),m=r+.35;if(d<m&&d>1e-4){pos.x=t[0]+dx/d*m;pos.z=t[1]+dz/d*m}}}}

/* ===================== AUTO (kombi, bez značky) ===================== */
const CAR_COL=[0x2b2f36,0xc9ccd1,0x1f2a44,0xf0f0f0,0x5a0f18,0x3b4a3f];
function makeCar(col,parked){const g=new THREE.Group();col=col!==undefined?col:CAR_COL[Math.floor(Math.random()*CAR_COL.length)];
  const paint=new THREE.MeshStandardMaterial({color:col,metalness:.6,roughness:.35}),glass=new THREE.MeshStandardMaterial({color:0x141c28,metalness:.8,roughness:.15}),blk=stdM(0x111111),snowM=stdM(0xf3f6fb,{roughness:1});
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  add(new THREE.BoxGeometry(1.84,.6,4.85),paint,0,.6,0);
  const hood=add(new THREE.BoxGeometry(1.8,.12,1.2),paint,0,.94,1.75);hood.rotation.x=.08;
  add(new THREE.BoxGeometry(1.64,.5,2.95),glass,0,1.15,-.4);
  add(new THREE.BoxGeometry(1.66,.07,2.9),paint,0,1.43,-.42);
  add(new THREE.BoxGeometry(1.5,.06,2.6),snowM,0,1.49,-.45);
  for(const x of[-.7,.7])add(new THREE.BoxGeometry(.04,.06,2.5),stdM(0x9aa0a6,{metalness:.8}),x,1.53,-.4);
  add(new THREE.BoxGeometry(1.5,.18,.05),blk,0,.66,2.43);
  const wheels=[];for(const x of[-.88,.88])for(const z of[-1.55,1.5]){const w=add(new THREE.CylinderGeometry(.34,.34,.25,14),blk,x,.34,z);w.rotation.z=Math.PI/2;wheels.push(w)}
  const hl=new THREE.MeshBasicMaterial({color:parked?0x8a8a80:0xfdfbf0}),tl=new THREE.MeshBasicMaterial({color:parked?0x6a1a1a:0xff2a2a});
  for(const x of[-.66,.66]){add(new THREE.BoxGeometry(.38,.1,.05),hl,x,.72,2.44);add(new THREE.BoxGeometry(.42,.08,.05),tl,x,.8,-2.44);
    if(!parked){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xfff3d0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.6,1.6,1);sp.position.set(x,.72,2.55);g.add(sp)}}
  if(!parked){const pg=new THREE.PlaneGeometry(5,11);pg.rotateX(-Math.PI/2);const pool=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({map:GLOW,color:0xfff0c8,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));pool.position.set(0,.06,8);g.add(pool)}
  else add(new THREE.BoxGeometry(1.7,.08,4.2),snowM,0,.95,.4);
  g.userData.wheels=wheels;return g}

/* ===================== PLOTY A VLASTNÍ OBJEKTY ===================== */
const OBJ_KINDS={
  plot:{n:'Plot',line:true,st:'latky',h:1.2,c:'#8a6a4a'},
  kvadr:{n:'Kvádr',w:2,h:2,d:2,c:'#b9b2a6'},valec:{n:'Válec',w:1,h:2,c:'#9aa0a8'},
  strom_j:{n:'Jehličnatý strom',h:9},strom_l:{n:'Listnatý strom',h:8},ker:{n:'Keř',s:1.5},
  lavicka:{n:'Lavička',c:'#7a5233'},snehulak:{n:'Sněhulák',s:1},auto:{n:'Zaparkované auto',c:'#2b2f36'},
  popelnice:{n:'Popelnice',c:'#202020'},lampa:{n:'Lampa'},kriz:{n:'Kříž',h:3,c:'#d8d4cc'},drevo:{n:'Hranice dřeva',w:2.5,h:1.2},
  branka:{n:'Branka / vrata',w:1.2,h:1.3,c:'#7a5a3a'},kaplicka:{n:'Kaplička',c:'#efe8dc'},
  stani:{n:'Letní stání (přístřešek)',w:3.4,d:5.6,h:2.3,c:'#6b4a32'},schody:{n:'Schody',line:true,stairs:true,w:1.2,c:'#b9b4aa'},model:{n:'Vlastní model (.obj)',s:3,c:'#c8c8c8'}};
const FENCE_ST={latky:'Laťkový (dřevěný)',prkna:'Prkenný',pletivo:'Pletivo',zed:'Zděný / zeď',zivy:'Živý plot'};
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
function fenceMesh(o,gb,glass){const p=o.p,st=o.st||'latky',h=+objOpt(o,'h'),col=new THREE.Color(o.c||({zed:'#b9b2a6',zivy:'#2f4a2f',pletivo:'#50555c'}[st]||OBJ_KINDS.plot.c)),snow=0xf2f6fb;
  for(let i=1;i<p.length;i++){const[ax,az]=p[i-1],[bx,bz]=p[i],l=Math.hypot(bx-ax,bz-az);if(l<.05)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,ry=Math.atan2(ux,uz);
    const H=(x,z)=>groundH(x,z),ha=H(ax,az),hb=H(bx,bz),pitch=-Math.atan2(hb-ha,l),mx=(ax+bx)/2,mz=(az+bz)/2,hm=(ha+hb)/2;
    if(st==='zed'||st==='zivy'){const t=st==='zed'?.3:.8,nx=uz*t/2,nz=-ux*t/2,c=col;
      const A=[ax+nx,ha-.3,az+nz],Bv=[bx+nx,hb-.3,bz+nz],C=[bx+nx,hb+h,bz+nz],D=[ax+nx,ha+h,az+nz],A2=[ax-nx,ha-.3,az-nz],B2=[bx-nx,hb-.3,bz-nz],C2=[bx-nx,hb+h,bz-nz],D2=[ax-nx,ha+h,az-nz];
      gbQuad(gb,A,Bv,C,D,c);gbQuad(gb,B2,A2,D2,C2,c);gbQuad(gb,D,C,C2,D2,c);gbQuad(gb,A2,A,D,D2,c);gbQuad(gb,Bv,B2,C2,C,c);
      const s=[ax,ha+h+.04,az],e=[bx,hb+h+.04,bz],sx=nx*1.15,sz=nz*1.15;gbQuad(gb,[s[0]+sx,s[1],s[2]+sz],[e[0]+sx,e[1],e[2]+sz],[e[0]-sx,e[1],e[2]-sz],[s[0]-sx,s[1],s[2]-sz],snow);continue}
    const posts=Math.max(1,Math.ceil(l/2.2));
    for(let k=0;k<=posts;k++){if(k===0&&i>1)continue;const f=k/posts,x=ax+(bx-ax)*f,z=az+(bz-az)*f,y=H(x,z);gbPrim(gb,'box',x,y+(h+.1)/2-.05,z,.11,h+.1,.11,ry,0,st==='pletivo'?0x50555c:col);
      gbPrim(gb,'box',x,y+h+.08,z,.14,.05,.14,ry,0,snow)}
    if(st==='pletivo'){const nx=uz*.01,nz=-ux*.01;glass.p.push([ax+nx,ha+.05,az+nz],[bx+nx,hb+.05,bz+nz],[bx+nx,hb+h-.05,bz+nz],[ax+nx,ha+h-.05,az+nz],l,h);
      gbPrim(gb,'box',mx,hm+h-.03,mz,.04,.04,l,ry,pitch,0x50555c);continue}
    if(st==='prkna'){for(let k=0;k<4;k++){const y=.15+k*(h-.2)/4+(h-.2)/8;gbPrim(gb,'box',mx+uz*.06,hm+y,mz-ux*.06,.03,(h-.2)/4-.04,l,ry,pitch,col)}
      gbPrim(gb,'box',mx+uz*.06,hm+h-.02,mz-ux*.06,.05,.04,l,ry,pitch,snow);continue}
    /* laťky */
    for(const y of[.25*h,.78*h])gbPrim(gb,'box',mx+uz*.07,hm+y,mz-ux*.07,.04,.08,l,ry,pitch,col.clone().multiplyScalar(.8));
    const n=Math.floor(l/.17);for(let k=0;k<n;k++){const f=(k+.5)/n,x=ax+(bx-ax)*f+uz*.1,z=az+(bz-az)*f-ux*.1,y=H(x,z);
      gbPrim(gb,'box',x,y+h*.5,z,.08,h*.92,.025,ry,0,col);gbPrim(gb,'box',x,y+h*.95,z,.09,.04,.04,ry,0,snow)}}}
function objMesh(o){const g=new THREE.Group(),gb=GB(),glass={p:[]},glz=[],k=o.k,c=o.c||OBJ_KINDS[k].c||'#cccccc',x=o.x,z=o.z;g.userData.oid=o.id;
  if(OBJ_KINDS[k].line){if(k==='schody')stairsMesh(o,gb,glz);else fenceMesh(o,gb,glass);
    if(glz.length){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glz,3));gg.computeVertexNormals();g.add(new THREE.Mesh(gg,GLASS_MAT))}
    if(glass.p.length){const P=[],U=[];for(let i=0;i<glass.p.length;i+=6){const[a,b,cc,d,l,h]=glass.p.slice(i,i+6);P.push(...a,...b,...cc,...a,...cc,...d);U.push(0,0,l*3,0,l*3,h*3,0,0,l*3,h*3,0,h*3)}
      const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));mg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));mg.computeVertexNormals();g.add(new THREE.Mesh(mg,MAT.mesh))}
    if(gb.p.length)g.add(gbMesh(gb,MAT.vc));return g}
  const s=+objOpt(o,'s')||1,h=+objOpt(o,'h')||1,w=+objOpt(o,'w')||1,d=+objOpt(o,'d')||w;
  const L=GB();   /* místní souřadnice, celé se pak posune a otočí */
  if(k==='kvadr'){gbPrim(L,'box',0,h/2,0,w,h,d,0,0,c);gbPrim(L,'box',0,h+.04,0,w+.04,.08,d+.04,0,0,0xf2f6fb)}
  else if(k==='valec'){gbPrim(L,'cyl',0,h/2,0,w,h,w,0,0,c);gbPrim(L,'cyl',0,h+.04,0,w+.03,.08,w+.03,0,0,0xf2f6fb)}
  else if(k==='strom_j'){const q=h/7.6;gbPrim(L,'cyl6',0,.8*q,0,.5*q,1.6*q,.5*q,0,0,0x4b3527);gbPrim(L,'cone',0,3.8*q,0,4.4*q,6*q,4.4*q,0,0,0x29523a);gbPrim(L,'cone',0,6.1*q,0,2.5*q,2.4*q,2.5*q,0,0,0xf2f6fb)}
  else if(k==='strom_l'){const m=new THREE.Mesh(DECGEO,new THREE.MeshLambertMaterial({color:0x4a3f38}));const q=h/4.6;m.scale.set(q,q,q);g.add(m)}
  else if(k==='ker'){gbPrim(L,'sph',0,.45*s,0,1.3*s,.9*s,1.3*s,0,0,0x2f4a2f);gbPrim(L,'sph',0,.7*s,0,1.1*s,.5*s,1.1*s,0,0,0xf2f6fb)}
  else if(k==='lavicka'){for(const zz of[-.12,.12])gbPrim(L,'box',0,.45,zz,1.6,.04,.12,0,0,c);gbPrim(L,'box',0,.75,-.2,1.6,.25,.04,0,-.15,c);
    for(const xx of[-.7,.7]){gbPrim(L,'box',xx,.22,0,.06,.45,.4,0,0,0x2e333b);gbPrim(L,'box',xx,.6,-.2,.06,.4,.05,0,0,0x2e333b)}gbPrim(L,'box',0,.49,0,1.55,.04,.3,0,0,0xf2f6fb)}
  else if(k==='snehulak'){gbPrim(L,'sph',0,.4*s,0,.8*s,.8*s,.8*s,0,0,0xf6f8fb);gbPrim(L,'sph',0,.98*s,0,.58*s,.58*s,.58*s,0,0,0xf6f8fb);gbPrim(L,'sph',0,1.42*s,0,.4*s,.4*s,.4*s,0,0,0xf6f8fb);
    gbPrim(L,'cone',0,1.43*s,.24*s,.07*s,.25*s,.07*s,0,Math.PI/2,0xe07a1f);gbPrim(L,'cyl',0,1.72*s,0,.3*s,.3*s,.3*s,0,0,0x7a4a2a);
    for(const xx of[-.07,.07])gbPrim(L,'sph',xx*s,1.5*s,.18*s,.05*s,.05*s,.05*s,0,0,0x111111)}
  else if(k==='auto'){const car=makeCar(new THREE.Color(c).getHex(),true);g.add(car)}
  else if(k==='popelnice'){/* klasická plastová 120 l */gbPrim(L,'box',0,.5,0,.5,.9,.58,0,0,c);gbPrim(L,'box',0,.97,.02,.54,.05,.66,0,0,c);gbPrim(L,'box',0,.9,.31,.5,.08,.04,0,0,c);gbPrim(L,'cyl',0,.98,-.32,.04,.46,.04,0,0,0x151515,Math.PI/2);for(const xx of[-.21,.21])gbPrim(L,'cyl',xx,.1,-.27,.2,.06,.2,0,0,0x0c0c0c,Math.PI/2)}
  else if(k==='lampa'){gbPrim(L,'cyl6',0,2.5,0,.14,5,.14,0,0,0x2b2f38);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xffd08a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(3,3,1);sp.position.y=5.05;g.add(sp);
    const hm=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),new THREE.MeshBasicMaterial({color:0xffe2a8}));hm.position.y=5.05;g.add(hm)}
  else if(k==='kriz'){gbPrim(L,'box',0,.3,0,.7,.6,.7,0,0,0x9a958c);gbPrim(L,'box',0,.6+h/2,0,.14,h,.14,0,0,c);gbPrim(L,'box',0,.6+h*.72,0,1,.13,.14,0,0,c)}
  else if(k==='drevo'){gbPrim(L,'box',0,h/2,0,w,h,.9,0,0,0x7b5a3c);for(let i=0;i<Math.floor(w/.25);i++)for(let j=0;j<Math.floor(h/.25);j++)gbPrim(L,'cyl6',-w/2+.12+i*.25,.12+j*.25,.46,.2,.02,.2,0,Math.PI/2,0xc9a273);
    gbPrim(L,'box',0,h+.2,0,w+.3,.06,1.2,0,.15,0x4a4a4a);gbPrim(L,'box',0,h+.25,0,w+.3,.05,1.2,0,.15,0xf2f6fb)}
  else if(k==='branka'){for(const xx of[-w/2-.07,w/2+.07])gbPrim(L,'box',xx,(h+.2)/2,0,.14,h+.2,.14,0,0,c);
    const n=Math.max(3,Math.floor(w/.16));for(let i=0;i<n;i++)gbPrim(L,'box',-w/2+(i+.5)*w/n,h*.52,0,.08,h*.88,.03,0,0,c);for(const y of[.25*h,.8*h])gbPrim(L,'box',0,y,-.03,w,.08,.04,0,0,c)}
  else if(k==='kaplicka'){gbPrim(L,'box',0,1.4,0,2,2.8,2,0,0,c);gbPrim(L,'box',0,3.2,0,2.4,.1,2.4,0,0,0x6b4a3a);gbPrim(L,'cone',0,3.9,0,2.9,1.4,2.9,Math.PI/4,0,0xf2f6fb);
    gbPrim(L,'box',0,1.1,1.01,.9,1.6,.05,0,0,0x3a2a1e);gbPrim(L,'box',0,4.85,0,.06,.6,.06,0,0,0x2b2b2b);gbPrim(L,'box',0,4.95,0,.3,.06,.06,0,0,0x2b2b2b)}
  else if(k==='stani')carportMesh(o,L,g);
  else if(k==='model'){const md=UPR.mod[o.m];if(md){let geo=objCache.get(o.m);if(!geo){geo=parseOBJ(md.d);objCache.set(o.m,geo)}const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));m.scale.setScalar(s);g.add(m)}}
  if(L.p.length)g.add(gbMesh(L,MAT.vc));
  g.position.set(x,groundH(x,z)+(+o.y||0),z);g.rotation.y=(+o.rot||0)*Math.PI/180;return g}   /* o.y = výška nad zemí (editace tahem) */
/* kolizní tvar objektu */
function objCollide(o){const k=o.k;
  if(k==='schody'){stairsReg(o);return}
  if(OBJ_KINDS[k].line){const h=+objOpt(o,'h')||1.2;for(let i=1;i<o.p.length;i++)addWallSeg(o.p[i-1][0],o.p[i-1][1],o.p[i][0],o.p[i][1],o.st==='zivy'?.4:.15,h);return}
  const a=(+o.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),R=(lx,lz)=>[o.x+lx*ca+lz*sa,o.z-lx*sa+lz*ca];
  const rect=(w,d)=>{const P=[R(-w/2,-d/2),R(w/2,-d/2),R(w/2,d/2),R(-w/2,d/2)];for(let i=0;i<4;i++)addWallSeg(P[i][0],P[i][1],P[(i+1)%4][0],P[(i+1)%4][1],.05)};
  const w=+objOpt(o,'w')||1,s=+objOpt(o,'s')||1;
  if(k==='kvadr')rect(w,+objOpt(o,'d')||w);else if(k==='auto')rect(1.9,4.9);else if(k==='drevo')rect(w,.9);else if(k==='kaplicka')rect(2,2);else if(k==='stani')rect(+objOpt(o,'w')||3.4,+objOpt(o,'d')||5.6);
  else if(k==='branka'){const P=[R(-w/2,0),R(w/2,0)];addWallSeg(P[0][0],P[0][1],P[1][0],P[1][1],.1,+objOpt(o,'h')||1.2,1)}
  else addCirc(o.x,o.z,{valec:w/2,strom_j:.4,strom_l:.35,ker:.6*s,lavicka:.6,snehulak:.45*s,popelnice:.45,lampa:.15,kriz:.4,model:.4*s}[k]||.4)}
let objGroup=new THREE.Group();scene.add(objGroup);const objMeshes=new Map();
const OSMFENCES=(M.f||[]).map((f,i)=>({id:'osm'+i,k:'plot',st:f.t==='fence'?'pletivo':'zed',h:f.t==='retaining_wall'?.8:1.5,p:f.p,osm:true}));
function buildObjects(){scene.remove(objGroup);disposeG(objGroup);objGroup=new THREE.Group();scene.add(objGroup);objMeshes.clear();
  for(const o of osmFences().concat(UPR.o)){const m=objMesh(o);objGroup.add(m);objMeshes.set(o.id,m)}}
function updateObject(o){const old=objMeshes.get(o.id);if(old){objGroup.remove(old);disposeG(old)}if(UPR.o.includes(o)){const m=objMesh(o);objGroup.add(m);objMeshes.set(o.id,m)}else objMeshes.delete(o.id)}
function buildCollision(){WALLG.clear();CIRC=new Map();STG.clear();for(const s of BRIDGEWALLS)addWallSeg(s[0],s[1],s[2],s[3],.15);for(const o of osmFences().concat(UPR.o))objCollide(o)}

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
  const m=W(x,Y-T/2,d/2);gbPrim(gb,'box',m[0],m[1],m[2],w,T,d,ry,0,c);const s=W(x,Y+.02,d/2);gbPrim(gb,'box',s[0],s[1],s[2],w-.08,.04,d-.08,ry,0,0xf2f6fb);
  const rt=q.zt||'nerez';if(rt!=='zadne')railing(gb,glz,[W(x-w/2+.04,Y,.04),W(x-w/2+.04,Y,d-.04),W(x+w/2-.04,Y,d-.04),W(x+w/2-.04,Y,.04)],+q.zh||1,rt,q.zc);
  if(q.pd==='s'){for(const sx of[-1,1]){const p=W(x+sx*(w/2-.12),0,d-.12),g=gyC(p[0],p[2])-.2,hh=Y-T-g;if(hh>.2)gbPrim(gb,'box',p[0],g+hh/2,p[2],.14,hh,.14,ry,0,c)}}
  else if(q.pd==='k'){for(const sx of[-1,1]){const p=W(x+sx*(w/2-.2),Y-T-.3,d*.38);gbPrim(gb,'box',p[0],p[1],p[2],.1,.12,d*.85,ry,-Math.atan2(.6,d*.8),c)}}}
/* schody: o.p = [[x,z,výška nad prvním bodem]…]; mezi body ramena (stupně), v zalomení podesty; po schodech se chodí (groundH) */
function stairsPts(o){const p=o.p||[];if(p.length<2)return[];const base=gyC(+p[0][0],+p[0][1]);return p.map(q=>[+q[0],+q[1],base+(+q[2]||0)])}
const ZAB_STR={n:'Bez zábradlí',l:'Vlevo',p:'Vpravo',o:'Obě strany'};
function stairsMesh(o,gb,glz){const P=stairsPts(o),w=Math.max(.5,+objOpt(o,'w')||1.2),hw=w/2,c=new THREE.Color(o.c||OBJ_KINDS.schody.c),cd=c.clone().multiplyScalar(.88),snow=0xf2f6fb;
  for(let i=1;i<P.length;i++){const[ax,az,ya]=P[i-1],[bx,bz,yb]=P[i],l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;const ux=(bx-ax)/l,uz=(bz-az)/l,ry=Math.atan2(ux,uz),dh=yb-ya,flat=Math.abs(dh)<.05;
    const n=flat?1:Math.max(1,Math.round(Math.abs(dh)/.17)),sl=l/n;
    for(let k=0;k<n;k++){const f=(k+.5)/n,x=ax+(bx-ax)*f,z=az+(bz-az)*f,top=flat?ya:ya+dh*(dh>0?k+1:k)/n;
      const g=Math.min(gyC(x+uz*hw,z-ux*hw),gyC(x-uz*hw,z+ux*hw),gyC(x,z))-.3,hh=Math.max(.05,top-g);
      gbPrim(gb,'box',x,g+hh/2,z,w,hh,sl+.005,ry,0,k%2?c:cd);gbPrim(gb,'box',x,top+.015,z,w-.06,.03,sl*.7,ry,0,snow)}
    const zr=o.zr||'n';if(zr!=='n'){const sides=zr==='o'?[1,-1]:zr==='l'?[1]:[-1];
      for(const s of sides){const nx=uz*s*(hw-.05),nz=-ux*s*(hw-.05);railing(gb,glz,[[ax+nx,ya,az+nz],[bx+nx,yb,bz+nz]],+o.zh||1,o.zt||'tyc',o.zc)}}}
  for(let i=1;i<P.length-1;i++){const[x,z,y]=P[i],a=P[i-1],ry=Math.atan2(x-a[0],z-a[1]),g=Math.min(gyC(x,z),gyC(x+hw,z+hw),gyC(x-hw,z-hw))-.3,hh=Math.max(.05,y-g);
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
  if(st==='p'){gbPrim(L,'box',0,h+.22,0,w+.4,.1,d+.4,0,0,cr);gbPrim(L,'box',0,h+.29,0,w+.3,.04,d+.3,0,0,0xf2f6fb)}
  else if(st==='u'){const ln=Math.hypot(d+.4,rise*(d+.4)/d);gbPrim(L,'box',0,ym+.22,0,w+.4,.1,ln,0,pit,cr);gbPrim(L,'box',0,ym+.29,0,w+.3,.04,ln-.1,0,pit,0xf2f6fb)}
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
function lampsEff(){return (M.lamps||[]).map((p,i)=>{const o=UPR.lm&&UPR.lm[i];if(o&&o.del)return null;return Array.isArray(o)?[+o[0],+o[1],i]:[p[0],p[1],i]}).filter(Boolean)}
function buildLamps(){scene.remove(lampGroup);disposeG(lampGroup);lampGroup=new THREE.Group();scene.add(lampGroup);const L=lampsEff(),n=L.length;if(!n)return;const dummy=new THREE.Object3D();
  const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07,0.09,5,6),new THREE.MeshLambertMaterial({color:0x2b2f38}),n);
  const head=new THREE.InstancedMesh(new THREE.SphereGeometry(0.28,8,6),new THREE.MeshBasicMaterial({color:0xffe2a8}),n);
  const pick=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5,0.5,5.6,6),new THREE.MeshBasicMaterial(),n);pick.visible=false;   /* jen pro výběr myší v editoru */
  const pg=new THREE.PlaneGeometry(13,13);pg.rotateX(-Math.PI/2);
  const pool=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:GLOW,color:0xffb347,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}),n);
  L.forEach(([x,z],i)=>{const gh=groundH(x,z);dummy.position.set(x,2.5+gh,z);dummy.updateMatrix();pole.setMatrixAt(i,dummy.matrix);pick.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x,5.05+gh,z);dummy.updateMatrix();head.setMatrixAt(i,dummy.matrix);
    dummy.position.set(x,0.08+gh,z);dummy.updateMatrix();pool.setMatrixAt(i,dummy.matrix);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xffd08a,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(3,3,1);s.position.set(x,5.05+gh,z);lampGroup.add(s)});
  pick.userData.lamps=pole.userData.lamps=head.userData.lamps=L.map(l=>l[2]);
  lampGroup.add(pole,head,pool,pick)}
const osmFences=()=>OSMFENCES.filter(f=>!UPR.fd.includes(f.id));

/* ===================== SESTAVENÍ SVĚTA ===================== */
function buildWorld(){buildRoads();makeB();buildHouses(SELB&&B.find(b=>b.id===SELB.id));buildPaths();buildTrees();buildLamps();buildObjects();buildCollision()}
buildWorld();
