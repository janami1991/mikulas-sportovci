/* Mikulášská obchůzka – PŘELÉZÁNÍ PLOTŮ a cesta k domu kolem plotů.
   Načítá se po hra.js (sdílí jeho proměnné). Plot = každý přelézatelný úsek kolize (s[5] = výška; ploty, zdi, živé ploty, branky).
   – hráč: X / tlačítko „Přelézt“ u plotu (do ~1 m) = přehoupne se na druhou stranu (~1 s)
   – postavy počítače (družina, napalovači): když se zarazí o plot a cíl je za ním, přelezou samy; branky otevřou (projdou)
   – Mikuláš počítače: k domu i od domu jde cestou kolem plotů a domů (mřížka 0,5 m), branky použije
   Více hráčů: hráč posílá {t:'lez',d,h}, ostatní vidí oblouk; přelézání postav počítače posílá hostitel událostí ['lz',typ,index,d,h]. */
'use strict';
const LZ={d:1,reach:1.1};

/* nejbližší přelézatelný plot do vzdálenosti r */
function lzFence(x,z,r){let best=null,bd=r;const gx=Math.floor(x/WC),gz=Math.floor(z/WC);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const wl=WALLG.get((gx+a)+','+(gz+c));if(!wl)continue;
    for(const s of wl){if(!s[5])continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]),d=Math.hypot(x-q[0],z-q[1])-s[4];if(d<bd){bd=d;best={s,q}}}}
  return best}
/* kam se postava dostane přes plot s (z bodu x,z); null = nejde (za plotem je dům / další překážka) */
function lzTarget(x,z,s,dirx,dirz){const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);let nx=x-q[0],nz=z-q[1],d=Math.hypot(nx,nz);
  const L=Math.hypot(s[2]-s[0],s[3]-s[1])||1,px=-(s[3]-s[1])/L,pz=(s[2]-s[0])/L;
  if(d<1e-3){const sg=(dirx||0)*px+(dirz||0)*pz>=0?-1:1;nx=px*sg;nz=pz*sg}else{nx/=d;nz/=d}
  /* přes plot = opačný směr normály */
  for(const m of[.5+s[4],.9+s[4],1.4+s[4]]){const p={x:q[0]-nx*m,z:q[1]-nz*m};if(insideAny(p.x,p.z,.3)||inWater(p.x,p.z,.5))continue;
    const o={x:p.x,z:p.z};pushOut(o,.4);if(Math.hypot(o.x-p.x,o.z-p.z)<.15)return {ax:q[0]+nx*(.45+s[4]),az:q[1]+nz*(.45+s[4]),bx:p.x,bz:p.z,h:Math.min(3,s[5])}}
  return null}
function lzStart(e,c){e.climb={...c,t:0,d:LZ.d*(.7+c.h*.25)};e.face=Math.atan2(c.bx-c.ax,c.bz-c.az);e.attack=0;e.spd=0}
/* krok přelézání (vrací true, dokud leze) – poloha po přímce, výšku dělá lzVis */
function lzStep(e,dt){const c=e.climb;if(!c)return false;if(e.dpf||e.gone>0||(e.nap&&napBusy(e))){e.climb=null;return false}
  c.t+=dt;const u=Math.min(1,c.t/c.d);e.pos.x=c.ax+(c.bx-c.ax)*u;e.pos.z=c.az+(c.bz-c.az)*u;e.spd=0;
  if(u>=1){e.climb=null;e.climbV=null;pushOut(e.pos,.45)}else e.climbV={u,h:c.h};return true}

/* hráč: X / tlačítko */
function lzKey(){const P=player;if(state!=='play'||!P||P.climb||P.dpf||P.gone>0||P.ride||P.vlek||P.lyzeT>0)return;
  if(P.nap&&napBusy(P))return;
  if(P.ski){toast('S lyžemi plot nepřelezeš – zuj je (L)',1300);return}
  if(P.carry){toast(isKidO(P.carry)?'Nejdřív hoď napalovače':'Nejdřív hoď popelnici',900);return}
  const f=lzFence(P.pos.x,P.pos.z,LZ.reach);if(!f){toast('Žádný plot poblíž',900);return}
  const c=lzTarget(P.pos.x,P.pos.z,f.s,Math.sin(P.face),Math.cos(P.face));if(!c){toast('Tady za plotem není místo',1000);return}
  if(P.bike)offBike();lzStart(P,c);NET.send({t:'lez',d:q2(P.climb.d),h:q2(c.h),ax:q2(c.ax),az:q2(c.az),bx:q2(c.bx),bz:q2(c.bz)})}
/* postava počítače se zarazila o plot (PO_F) a chce za něj (tx,tz) → přeleze */
function lzAuto(e,tx,tz,kind,idx){const s=PO_F;if(!s||e.climb)return false;
  const side=(x,z)=>Math.sign((s[2]-s[0])*(z-s[1])-(s[3]-s[1])*(x-s[0]));if(side(e.pos.x,e.pos.z)===side(tx,tz))return false;
  const c=lzTarget(e.pos.x,e.pos.z,s,tx-e.pos.x,tz-e.pos.z);if(!c)return false;lzStart(e,c);
  if(idx>=0)NET.ev(['lz',kind,idx,q2(e.climb.d),q2(c.h)]);return true}
function lzMsg(m,e){if(!e||e.isPlayer)return;e.climbV={u:0,h:m.h,d:m.d,t:0,remote:1}}
function lzEv(ev){const o=ev[1]?kids[ev[2]]:ents[ev[2]];if(!o||o.isPlayer)return;o.climbV={u:0,h:ev[4],d:ev[3],t:0,remote:1}}

/* vzhled: oblouk přes plot, ruce nahoru, střídání nohou (po placeEnt / umístění napalovače) */
function lzVis(dt){for(const o of ents.concat(kids)){const v=o.climbV;if(!v)continue;
    if(v.remote){v.t+=dt;v.u=Math.min(1,v.t/v.d);if(v.u>=1){o.climbV=null;continue}}else if(!o.climb){o.climbV=null;continue}
    const m=o.mesh,u=m.userData,a=Math.sin(Math.PI*v.u);m.position.y+=(v.h+.1)*a;
    if(u.legL){u.legL.rotation.x=-1.2*a;u.legR.rotation.x=-.3*a;if(u.shinL){u.shinL.rotation.x=1.4*a;u.shinR.rotation.x=.9*a}}if(u.armL&&!u.attack){u.armL.rotation.x=-2.6*(1-v.u*.6);u.armR.rotation.x=-2.4*(1-v.u*.6)}}
  const P=player;if(!P)return;const f=state==='play'&&!P.climb&&!P.ski&&!P.vlek&&!P.ride&&!P.dpf&&lzFence(P.pos.x,P.pos.z,LZ.reach);
  const h=$('lezHint');if(h){h.classList.toggle('hide',!f||isTouch);h.textContent='X: přelézt plot'}
  const tb=$('tLez');if(tb)tb.classList.toggle('hide',!f||!isTouch)}

/* ---------- cesta kolem plotů a domů (Mikuláš počítače: poslední/první kus mezi cestou a dveřmi) ---------- */
function lzBlocked(x,z){if(insideAny(x,z,.35))return true;const gx=Math.floor(x/WC),gz=Math.floor(z/WC);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const wl=WALLG.get((gx+a)+','+(gz+c));if(!wl)continue;
    for(const s of wl){if(s[6])continue;const q=closestOnSeg(x,z,s[0],s[1],s[2],s[3]);if(Math.hypot(x-q[0],z-q[1])<.8+s[4])return true}}return false}
function lzLos(ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.3);for(let i=1;i<n;i++){const u=i/n;if(lzBlocked(ax+(bx-ax)*u,az+(bz-az)*u))return false}return true}
/* body cesty z A do B (bez A, s B); null = rovně nejde a obejít to nešlo */
function lzPath(ax,az,bx,bz){if(lzLos(ax,az,bx,bz))return [[bx,bz]];
  const C=.5,pad=14,x0=Math.min(ax,bx)-pad,z0=Math.min(az,bz)-pad,W=Math.ceil((Math.max(ax,bx)+pad-x0)/C),H=Math.ceil((Math.max(az,bz)+pad-z0)/C);if(W*H>90000)return null;
  const blk=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)blk[j*W+i]=lzBlocked(x0+(i+.5)*C,z0+(j+.5)*C)?1:0;
  const ci=(x,z)=>[clamp(Math.floor((x-x0)/C),0,W-1),clamp(Math.floor((z-z0)/C),0,H-1)],[si,sj]=ci(ax,az),[ti,tj]=ci(bx,bz),S=sj*W+si,T=tj*W+ti;blk[S]=0;blk[T]=0;
  const g=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),open=[S];g[S]=0;const hh=k=>Math.hypot(k%W-ti,Math.floor(k/W)-tj);
  const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];let it=0;
  while(open.length&&it++<60000){let bi=0;for(let k=1;k<open.length;k++)if(g[open[k]]+hh(open[k])<g[open[bi]]+hh(open[bi]))bi=k;const c=open[bi];open[bi]=open[open.length-1];open.pop();if(c===T)break;
    const i=c%W,j=Math.floor(c/W);for(const[di,dj,l]of D){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=W||nj>=H)continue;const n=nj*W+ni;if(blk[n])continue;if(di&&dj&&(blk[j*W+ni]||blk[nj*W+i]))continue;
      const t=g[c]+l;if(t<g[n]){if(g[n]>=1e9)open.push(n);g[n]=t;from[n]=c}}}
  if(from[T]<0)return null;const cells=[];for(let c=T;c!==-1;c=from[c])cells.push([x0+(c%W+.5)*C,z0+(Math.floor(c/W)+.5)*C]);cells.reverse();cells[cells.length-1]=[bx,bz];
  /* vyhlazení: jen body, kam není vidět rovně */
  const out=[];let cur=[ax,az],k=0;while(k<cells.length-1){let far=k+1;for(let m=cells.length-1;m>k+1;m--)if(lzLos(cur[0],cur[1],cells[m][0],cells[m][1])){far=m;break}out.push(cells[far]);cur=cells[far];k=far}
  if(!out.length||out[out.length-1][0]!==bx||out[out.length-1][1]!==bz)out.push([bx,bz]);return out}
/* celá trasa družiny k domu: od vůdce k síti cest (kolem plotů), po cestách (chodníky mají přednost), od cesty ke dveřím (kolem plotů) */
function lzRoute(L,p,door){if(!p.length)return lzPath(L.pos.x,L.pos.z,door.x,door.z)||[[door.x,door.z]];
  const a=lzPath(L.pos.x,L.pos.z,p[0][0],p[0][1])||[p[0]],e=p[p.length-1],b=lzPath(e[0],e[1],door.x,door.z)||[[door.x,door.z]];
  return a.concat(p.slice(1),b)}
window.__lz=LZ;
