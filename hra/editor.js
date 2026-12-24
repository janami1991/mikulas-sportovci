/* Editor mapy Lidečka (jen pro správce): budovy (barvy, střechy, střešní okna a vikýře, okna, dveře, poloha), silnice a cesty, ploty a objekty.
   Rozdělané změny drží v prohlížeči, tlačítko Uložit změny je zapíše do databáze (kolekce mapa) a hra je načte všude. */
'use strict';
let day=true;setDay(true,0.0035);camera.far=1200;camera.updateProjectionMatrix();
const r1=v=>Math.round(v*10)/10;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const GZ={on:false,sel:null,pts:[],arrows:[]};   /* editace tahem – viz níže */
const ED={lamp:null,tab:'dum',part:null,placeRo:null,moveH:false,b:null,wall:null,road:null,obj:null,tree:null,line:null,draw:null,place:null,vi:-1};

/* ===================== KAMERA (otáčení kolem bodu) ===================== */
const orbit={x:M.start[0],z:M.start[1]+60,yaw:.6,pitch:.75,dist:90};
function camUpd(){const y=groundH(orbit.x,orbit.z),cp=Math.cos(orbit.pitch);
  camera.position.set(orbit.x+Math.sin(orbit.yaw)*cp*orbit.dist,y+Math.sin(orbit.pitch)*orbit.dist,orbit.z+Math.cos(orbit.yaw)*cp*orbit.dist);camera.lookAt(orbit.x,y,orbit.z)}
function flyTo(x,z,dist){orbit.x=x;orbit.z=z;if(dist)orbit.dist=dist}

/* ===================== UNDO + UKLÁDÁNÍ ===================== */
const undo=[];
function snap(){undo.push(JSON.stringify(UPR));if(undo.length>60)undo.shift()}
/* koncept (neuložené změny) se průběžně drží v prohlížeči; „Uložit změny“ ho zapíše do databáze a hra ho pak načte všude */
const EDDB=window.EDDB||{pub:null,save:null};
const canon=u=>JSON.stringify(Object.assign({},u,{t:0}));
let savedC=canon(normUpr(EDDB.pub?JSON.parse(JSON.stringify(EDDB.pub)):null)),saving=false;
const isDirty=()=>canon(UPR)!==savedC;
function status(){const d=isDirty(),st=$('status'),bs=$('bSave');
  st.classList.toggle('dirty',d);st.textContent=saving?'Ukládám…':d?'Neuložené změny – zatím jen v tomto prohlížeči. Ulož je tlačítkem Uložit změny.':'Vše uloženo'+(EDDB.info&&EDDB.info.t?' · '+new Date(EDDB.info.t).toLocaleString('cs-CZ')+(EDDB.info.by?' ('+EDDB.info.by+')':''):'')+'.';
  bs.disabled=!d||saving;bs.textContent=saving?'Ukládám…':d?'Uložit změny':'Uloženo'}
let saveT=0;
function changed(){status();clearTimeout(saveT);saveT=setTimeout(()=>{if(!saveUpr())toast('Koncept se nevešel do prohlížeče – ulož změny do databáze.',3500);status()},250)}
async function saveAll(){if(saving||!isDirty())return;if(!EDDB.save){toast('Databáze není dostupná');return}
  saving=true;status();UPR.t=Date.now();const json=JSON.stringify(UPR);
  try{await EDDB.save(json,UPR.t);savedC=canon(UPR);EDDB.info={t:UPR.t,by:EDDB.me&&EDDB.me.jmeno};try{localStorage.setItem(UPR_KEY,json)}catch(e){}toast('Uloženo – hra teď všude načte tyto úpravy',2600)}
  catch(e){console.error(e);toast(/permission|insufficient/i.test(String(e&&(e.code||e.message)))?'Databáze uložení odmítla (chybí pravidlo pro mapu, nebo nejsi správce).':'Uložení se nepovedlo – zkus to znovu.',4000)}
  saving=false;status()}
function onLeave(e){if(isDirty()){saveUpr();e.preventDefault();e.returnValue=''}}addEventListener('beforeunload',onLeave);
function doUndo(){if(!undo.length){toast('Není co vrátit');return}const u=JSON.parse(undo.pop());for(const k of Object.keys(UPR))delete UPR[k];Object.assign(UPR,normUpr(u));
  const id=ED.b&&ED.b.id;ED.line=null;ED.part=null;ED.obj=null;ED.tree=null;ED.road=null;buildWorld();ED.b=id?B.find(b=>b.id===id)||null:null;buildHouses(ED.b);changed();render();toast('Vráceno')}

/* ===================== POMOCNÉ 3D: zvýraznění, body ===================== */
const over=new THREE.Group();scene.add(over);
const lineMat=c=>new THREE.LineBasicMaterial({color:c,depthTest:false,transparent:true});
function poly3(pts,y0,close,col){const P=[];for(const[x,z]of pts)P.push(x,(typeof y0==='function'?y0(x,z):y0)+.15,z);if(close&&pts.length)P.push(P[0],P[1],P[2]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const l=new THREE.Line(g,lineMat(col));l.renderOrder=20;return l}
const hGeo=new THREE.SphereGeometry(1,10,8),hMat=new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}),hSel=new THREE.MeshBasicMaterial({color:0xffc400,depthTest:false}),hMid=new THREE.MeshBasicMaterial({color:0x8a8f99,depthTest:false,transparent:true,opacity:.85});
let handles=[];
function overlay(){over.clear();handles=[];
  if(ED.b){const b=ED.b;over.add(poly3(b.p,b.top,true,0xffc400),poly3(b.p,(x,z)=>gyC(x,z)-.1,true,0xffc400));
    if(ED.wall!==null&&ED.wall<b.p.length){const E=edgeOf(b,ED.wall);const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute([E.ax,b.gmin,E.az,E.bx,b.gmin,E.bz,E.bx,b.top,E.bz,E.ax,b.top,E.az],3));g.setIndex([0,1,2,0,2,3]);
      const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.22,side:THREE.DoubleSide,depthTest:false}));m.renderOrder=19;over.add(m)}
    const pr=partRect();if(pr){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pr.flat().concat(pr[0]),3));const l=new THREE.Line(g,lineMat(0x4fc3f7));l.renderOrder=22;over.add(l)}}
  if(ED.obj&&!OBJ_KINDS[ED.obj.k].line){const m=objMeshes.get(ED.obj.id);if(m){const bh=new THREE.BoxHelper(m,0xffc400);bh.material.depthTest=false;bh.renderOrder=20;over.add(bh)}}
  if(ED.b&&ED.tab==='dum'&&(OPEN.has('zivot')||GZ.on)){const b=ED.b,sp=houseSpotsW(b);
    for(const[k,f,c,t]of[['dog',pes,0x8a5a2b,'Pes'],['bin',popel,0x111111,'Popelnice'],['bike',kolo,0x1e88e5,'Kolo']]){if(!f(b)||!sp[k])continue;const[x,z]=sp[k],y=gyC(x,z);
      const m=new THREE.Mesh(hGeo,new THREE.MeshBasicMaterial({color:c,depthTest:false}));m.position.set(x,y+.45,z);m.scale.setScalar(.3);m.renderOrder=21;over.add(m);const l=fpLabel(t);l.position.set(x,y+1.25,z);over.add(l)}}
  if(ED.lamp!==null&&ED.tab==='obj'){const[x,z]=lampPos(ED.lamp);over.add(poly3([[x-.8,z-.8],[x+.8,z-.8],[x+.8,z+.8],[x-.8,z+.8]],groundH(x,z),true,0xffc400))}
  if(ED.tree){const[x,z,h]=treePos(ED.tree);over.add(poly3([[x-1.5,z-1.5],[x+1.5,z-1.5],[x+1.5,z+1.5],[x-1.5,z+1.5]],groundH(x,z),true,0xffc400))}
  if(ED.line){const P=ED.line.pts,cl=!!ED.line.closed,hy=cl?(x,z)=>ED.b?ED.b.gmin+.05:gyC(x,z):roadH;over.add(poly3(P,hy,cl,0xffc400));
    P.forEach(([x,z],i)=>{const m=new THREE.Mesh(hGeo,i===ED.vi?hSel:hMat);m.position.set(x,hy(x,z)+.3,z);m.userData.h={i};m.renderOrder=21;over.add(m);handles.push(m)});
    for(let i=1;i<=P.length;i++){if(i===P.length&&!cl)break;const q=P[i%P.length],x=(P[i-1][0]+q[0])/2,z=(P[i-1][1]+q[1])/2,m=new THREE.Mesh(hGeo,hMid);m.position.set(x,hy(x,z)+.3,z);m.userData.h={mid:i};m.renderOrder=21;over.add(m);handles.push(m);
      if(cl){const L=Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]),sp=fpLabel(L.toFixed(2)+' m');sp.position.set(x,hy(x,z)+1.2,z);over.add(sp)}}}
  if(ED.b&&ED.tab==='dum'){const b=ED.b,n=b.p.length,pos=[];for(const i of divCorners(b)){const[x,z]=b.p[i],t=b.y0+Math.max(wallEnds(b,i)[1],wallEnds(b,(i+1)%n)[0]);pos.push(x,gyC(x,z)-.1,z,x,t+.05,z)}
    if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const l=new THREE.LineSegments(g,lineMat(0xff8a00));l.renderOrder=23;over.add(l)}}
  if(ED.grid&&ED.b&&((ED.line&&ED.line.fp)||(ED.draw&&ED.draw.fp))){const b=ED.b,a=ED.fpAng||0,ux=Math.cos(a),uz=Math.sin(a),y=b.gmin+.03,pos=[];let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const[x,z]of b.p){const u=x*ux+z*uz,v=-x*uz+z*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    u0=Math.floor(u0/.5)*.5-6;u1=Math.ceil(u1/.5)*.5+6;v0=Math.floor(v0/.5)*.5-6;v1=Math.ceil(v1/.5)*.5+6;const P2=(u,v)=>[u*ux-v*uz,y,u*uz+v*ux];
    for(let u=u0;u<=u1+1e-6;u+=.5)pos.push(...P2(u,v0),...P2(u,v1));for(let v=v0;v<=v1+1e-6;v+=.5)pos.push(...P2(u0,v),...P2(u1,v));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const m=new THREE.LineBasicMaterial({color:0x8a9099,transparent:true,opacity:.45,depthTest:false});const l=new THREE.LineSegments(g,m);l.renderOrder=18;over.add(l)}
  if(FPG.length&&ED.b){const y=ED.b.gmin+.06,pos=[];for(const[A,Bq]of FPG)pos.push(A[0],y,A[1],Bq[0],y,Bq[1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const l=new THREE.LineSegments(g,lineMat(0x4fc3f7));l.renderOrder=24;over.add(l)}
  if(GZ.on)gzOverlay();
  if(ED.draw&&ED.draw.pts.length)over.add(poly3(ED.draw.pts.concat(ED.draw.hover?[ED.draw.hover]:[]),roadH,false,0x4fc3f7))}
function scaleHandles(){if(GZ.on)gzScale();const s=Math.max(.25,camera.position.distanceTo(new THREE.Vector3(orbit.x,groundH(orbit.x,orbit.z),orbit.z))*.009);for(const h of handles){if(h.userData.gz)continue;h.scale.setScalar(h.userData.h&&h.userData.h.mid?s*.7:s)}}

/* ===================== VÝBĚR MYŠÍ ===================== */
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function setRay(e){const r=canvas.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,camera)}
function pickGround(e){setRay(e);const h=ray.intersectObject(groundMesh,false)[0];return h?[r1(h.point.x),r1(h.point.z)]:null}
function pickList(e,list){setRay(e);return ray.intersectObjects(list,true)[0]||null}
function houseAt(x,z){let best=null,bd=1.2;for(const b of near(x,z)){const q=distToBuilding(b,x,z);if(q.inside)return b;if(q.d<bd){bd=q.d;best=b}}return best}
function houseMeshes(){const l=[];for(const g of[houseGroup,selGroup])g.traverse(o=>{if(o.userData.houses)l.push(o)});return l}
function nearestRoad(x,z){let best=null,bd=1e9;for(const r of M.r){for(let i=1;i<r.p.length;i++){const q=closestOnSeg(x,z,r.p[i-1][0],r.p[i-1][1],r.p[i][0],r.p[i][1]),d=Math.hypot(x-q[0],z-q[1])-Math.max(1.6,r.w)/2;if(d<bd){bd=d;best=r}}}return bd<2.5?best:null}

function click(e){
  if(ED.draw){let p=pickGround(e);if(p&&ED.draw.fp)p=fpSnap(p,ED.draw.pts.concat([p]),ED.draw.pts.length,false,e.altKey);if(p){ED.draw.pts.push(p);overlay();hint()}return}
  if(ED.place){const p=pickGround(e);if(!p)return;snap();const k=ED.place,o={id:'o'+Date.now().toString(36)+Math.floor(Math.random()*99),k,x:p[0],z:p[1],rot:0};
    if(k==='model')o.m=ED.placeModel;UPR.o.push(o);updateObject(o);buildCollision();changed();ED.obj=o;ED.place=null;render();return}
  if(ED.tab==='dum'){
    if(ED.placeRo&&ED.b){const hit=pickList(e,houseMeshes().filter(m=>selGroup.children.includes(m)));if(!hit){toast('Klikni na střechu vybraného domu');return}
      const b=ED.b,o=ov(b),l=b.itf(hit.point.x,hit.point.z);snap();o.ro=o.ro||[];const el={k:ED.placeRo,x:r2(l[0]-b.c0[0]),z:r2(l[1]-b.c0[1])};
      roofElFix(b,el);if(el.k!=='o'){/* vikýř: kliknutý bod = střed, předek je níž po svahu */const F=roofElFrame(b,el),d=elOpt(el,'d')/2,q=b.itf(F.x+F.f[0]*d,F.z+F.f[1]*d);el.x=r2(q[0]-b.c0[0]);el.z=r2(q[1]-b.c0[1])}
      o.ro.push(el);ED.part={t:'ro',i:o.ro.length-1};ED.placeRo=null;refreshHouse();render();return}
    const hit=pickList(e,houseMeshes());if(hit){const b=houseAt(hit.point.x,hit.point.z);if(b){const w=distToBuilding(b,hit.point.x,hit.point.z).e;
      /* klik na střechu (plocha s normálou nahoru nad stěnami) → sekce Střecha, jinak stěna */
      let low=1e9;for(let i=0;i<b.p.length;i++)low=Math.min(low,b.y0+Math.min(...wallEnds(b,i)));
      const roof=hit.face&&Math.abs(hit.face.normal.y)>.35&&hit.point.y>low-.15;
      if(roof){if(b!==ED.b)selectHouse(b,null);ED.wall=null;ED.line=null;openSec('strecha');ED.scrollTo='strecha';
        if(b._RS){const j=b._RS.findIndex(P=>{const u=(hit.point.x-P.cx)*P.ux+(hit.point.z-P.cz)*P.uz,v=(hit.point.x-P.cx)*P.vx+(hit.point.z-P.cz)*P.vz;return u>=P.u0&&u<=P.u1&&v>=P.v0&&v<=P.v1});if(j>=0){ED.rp=j;openSec('sr_dily')}}
        ED.part=null;if(pickPart(e,null))openSec('sr_okna');render();return}
      openSec('stena');ED.scrollTo='stena';
      if(b===ED.b){ED.wall=w;const pp=pickPart(e,w);if(pp)openSec({win:'st_okna',op:'st_otv',bl:'st_bal',door:'dvere'}[pp.t]||'stena');ED.line=null;render();return}selectHouse(b,w);return}}
    return}
  if(ED.tab==='cesty'){const p=pickGround(e);if(!p)return;const r=nearestRoad(p[0],p[1]);if(r)selectRoad(r);else{ED.road=null;ED.line=null;render()}return}
  if(ED.tab==='obj'){const hit=pickList(e,[objGroup,treeGroup,groundMesh]);ED.obj=null;ED.tree=null;ED.lamp=null;ED.line=null;
    if(hit&&hit.object!==groundMesh){let o=hit.object;while(o&&!o.userData.oid&&o.parent)o=o.parent;
      if(o&&o.userData.oid){const ob=UPR.o.find(q=>q.id===o.userData.oid)||OSMFENCES.find(q=>q.id===o.userData.oid);selectObj(ob);return}
      if(hit.object.userData.trees&&hit.instanceId!==undefined){ED.tree=hit.object.userData.trees[hit.instanceId];render();return}}
    render()}}

/* ===================== OVLÁDÁNÍ KAMERY A TAŽENÍ ===================== */
const ptrs=new Map();let drag=null,downAt=null,pinch=null;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture&&(()=>{try{canvas.setPointerCapture(e.pointerId)}catch(_){}})();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dist:orbit.dist,mx:(a.x+b.x)/2,my:(a.y+b.y)/2};drag=null;return}
  downAt={x:e.clientX,y:e.clientY,t:performance.now()};
  if(e.button===0&&!e.shiftKey){
    if(GZ.on&&gzDown(e))return;
    if(ED.line&&handles.length){const h=pickList(e,handles);if(h){const d=h.object.userData.h;snap();ED.line.ensure&&ED.line.ensure();
      if(d.mid){const P=ED.line.pts,q=P[d.mid%P.length],a=P[d.mid-1],x=r1((a[0]+q[0])/2),z=r1((a[1]+q[1])/2);P.splice(d.mid,0,a.length>2?[x,z,r2(((+a[2]||0)+(+q[2]||0))/2)]:[x,z]);ED.vi=d.mid}else ED.vi=d.i;
      drag={type:'v'};overlay();return}}
    if(ED.tab==='dum'&&ED.b&&!ED.placeRo){
      if(ED.part&&partDistance(e)<.35){snap();const q=partInfo();if(q&&q.F){ED.dragY=q.F.y;if(q.el)roofElFix(ED.b,q.el);const p=rayFlat(e,q.F.y);ED.dragOff=p?[q.F.x-p[0],q.F.z-p[1]]:[0,0]}drag={type:'part'};return}
      if(ED.moveH){const h=pickList(e,houseMeshes().filter(m=>selGroup.children.includes(m)));if(h){const g=pickGround(e);if(g){snap();const o=ov(ED.b);drag={type:'h',g0:g,mx:+o.mx||0,mz:+o.mz||0};return}}}}
    if(ED.tab==='obj'&&!ED.draw&&!ED.place){
      /* stisk na objektu ho vybere a hned jde táhnout (plot se posune celý) */
      const hit=pickList(e,[objGroup]);let o=hit&&hit.object;while(o&&!o.userData.oid&&o.parent)o=o.parent;
      const ob=o&&o.userData.oid&&UPR.o.find(q=>q.id===o.userData.oid);
      if(ob){const g=pickGround(e);if(ED.obj!==ob)selectObj(ob);snap();
        drag=OBJ_KINDS[ob.k].line?{type:'f',g0:g,p0:ob.p.map(q=>q.slice())}:{type:'o',dx:ob.x-(g?g[0]:ob.x),dz:ob.z-(g?g[1]:ob.z)};drag.moved=false;return}
      const osm=o&&o.userData.oid&&OSMFENCES.find(q=>q.id===o.userData.oid);
      if(osm){ED.obj=osm;ED.tree=null;ED.lamp=null;ED.line=null;drag={type:'fo',osm,g0:pickGround(e)};render();return}
      const h2=pickList(e,[treeGroup,lampGroup]);
      if(h2&&h2.instanceId!==undefined&&h2.object.userData.trees){const t=h2.object.userData.trees[h2.instanceId],g=pickGround(e),tp=treePos(t);ED.tree=t;ED.obj=null;ED.lamp=null;ED.line=null;snap();
        drag={type:'tr',dx:tp[0]-(g?g[0]:tp[0]),dz:tp[1]-(g?g[1]:tp[1]),moved:false};render();return}
      if(h2&&h2.instanceId!==undefined&&h2.object.userData.lamps){const i=h2.object.userData.lamps[h2.instanceId],g=pickGround(e),lp=lampPos(i);ED.lamp=i;ED.obj=null;ED.tree=null;ED.line=null;snap();
        drag={type:'lm',dx:lp[0]-(g?g[0]:lp[0]),dz:lp[1]-(g?g[1]:lp[1]),moved:false};render();return}}}
  drag={type:e.button===2||e.shiftKey?'pan':'rot',x:e.clientX,y:e.clientY}});
canvas.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);
  if(ED.draw){let g=pickGround(e);if(g&&ED.draw.fp)g=fpSnap(g,ED.draw.pts.concat([g]),ED.draw.pts.length,false,e.altKey);ED.draw.hover=g;overlay()}
  if(!p)return;
  if(pinch&&ptrs.size===2){p.x=e.clientX;p.y=e.clientY;const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);orbit.dist=clamp(pinch.dist*pinch.d/Math.max(20,d),8,600);
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;pan(mx-pinch.mx,my-pinch.my);pinch.mx=mx;pinch.my=my;return}
  p.x=e.clientX;p.y=e.clientY;if(!drag)return;
  if(drag.type==='v'){let g=pickGround(e);if(g&&ED.line.fp)g=fpSnap(g,ED.line.pts,ED.vi,true,e.altKey);if(g){const old=ED.line.pts[ED.vi];ED.line.pts[ED.vi]=old&&old.length>2?[g[0],g[1],old[2]]:g;ED.line.live();overlay()}return}
  if(drag.type==='tr'){const g=pickGround(e);if(g){drag.moved=true;UPR.tm[treeKey(ED.tree)]=[r1(g[0]+drag.dx),r1(g[1]+drag.dz)];treeLive()}return}
  if(drag.type==='lm'){const g=pickGround(e);if(g){drag.moved=true;UPR.lm[ED.lamp]=[r1(g[0]+drag.dx),r1(g[1]+drag.dz)];lampLive()}return}
  if(drag.type==='fo'){const g=pickGround(e);if(g&&drag.g0&&Math.hypot(g[0]-drag.g0[0],g[1]-drag.g0[1])>.2){const c=osmToOwn(drag.osm);selectObj(c);drag={type:'f',g0:drag.g0,p0:c.p.map(q=>q.slice()),moved:true}}return}
  if(drag.type==='o'){const g=pickGround(e);if(g){drag.moved=true;ED.obj.x=r1(g[0]+drag.dx);ED.obj.z=r1(g[1]+drag.dz);const m=objMeshes.get(ED.obj.id);m.position.set(ED.obj.x,groundH(ED.obj.x,ED.obj.z)+(+ED.obj.y||0),ED.obj.z);overlay()}return}
  if(drag.type==='f'){const g=pickGround(e);if(g&&drag.g0){drag.moved=true;const dx=g[0]-drag.g0[0],dz=g[1]-drag.g0[1];ED.obj.p.forEach((q,i)=>{q[0]=r1(drag.p0[i][0]+dx);q[1]=r1(drag.p0[i][1]+dz)});
    if(!drag.q){drag.q=1;requestAnimationFrame(()=>{drag&&(drag.q=0);updateObject(ED.obj);overlay()})}}return}
  if(drag.type==='gz'){drag.moved=true;gzMove(e);return}
  if(drag.type==='part'){drag.moved=true;if(!drag.q){drag.q=1;const ev={clientX:e.clientX,clientY:e.clientY};requestAnimationFrame(()=>{if(drag){drag.q=0;dragPart(ev)}})}return}
  if(drag.type==='h'){const g=pickGround(e);if(g){drag.moved=true;const o=ov(ED.b);o.mx=r1(drag.mx+g[0]-drag.g0[0]);o.mz=r1(drag.mz+g[1]-drag.g0[1]);
    if(!drag.q){drag.q=1;requestAnimationFrame(()=>{if(drag)drag.q=0;ED.b.ov=o;applyB(ED.b);buildSel();overlay()})}}return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  if(drag.type==='rot'){orbit.yaw-=dx*.006;orbit.pitch=clamp(orbit.pitch+dy*.005,.08,1.5)}else pan(dx,dy)});
function pan(dx,dy){const k=orbit.dist*.0016,s=Math.sin(orbit.yaw),c=Math.cos(orbit.yaw);orbit.x+=(-dx*c-dy*s)*k;orbit.z+=(dx*s-dy*c)*k;
  const bx=M.box;orbit.x=clamp(orbit.x,bx[0]-150,bx[2]+150);orbit.z=clamp(orbit.z,bx[1]-150,bx[3]+150)}
function endPtr(e){const wasPinch=!!pinch;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
  if(drag&&drag.type==='gz'){gzUp(drag.moved)}
  else if(drag&&drag.type==='v'){FPG=[];ED.line.done();changed();render()}
  else if(drag&&(drag.type==='tr'||drag.type==='lm')){if(drag.moved){if(drag.type==='tr')buildTrees();else buildLamps();changed()}else undo.pop();render()}
  else if(drag&&drag.type==='fo'){render()}
  else if(drag&&(drag.type==='o'||drag.type==='f')){if(drag.moved){updateObject(ED.obj);buildCollision();changed()}else undo.pop();render()}
  else if(drag&&drag.type==='part'){if(drag.moved){dragPart(e);refreshHouse();renderPanel()}else{undo.pop();if(e.type==='pointerup')click(e)}}
  else if(drag&&drag.type==='h'){if(drag.moved){refreshHouse(true);renderPanel()}else{undo.pop();if(e.type==='pointerup')click(e)}}
  else if(downAt&&!wasPinch&&e.type==='pointerup'&&Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)<6&&performance.now()-downAt.t<600&&e.button===0)click(e);
  drag=null;downAt=null}
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('wheel',e=>{e.preventDefault();orbit.dist=clamp(orbit.dist*Math.exp(e.deltaY*.0012),8,600)},{passive:false});
canvas.addEventListener('dblclick',()=>{if(ED.draw)finishDraw()});
const keys=new Set();
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();doUndo();return}
  if(k==='escape'&&GZ.sel){GZ.sel=null;render();return}
  if(k==='escape'){ED.draw=null;ED.place=null;ED.placeRo=null;ED.moveH=false;render();return}
  if(k==='enter'&&ED.draw){finishDraw();return}
  if(k==='delete'||k==='backspace'){if(ED.line&&ED.vi>=0)delVertex();else if(ED.tab==='dum'&&ED.part)delPart();else if(ED.obj&&!ED.obj.osm)delObj();else if(ED.lamp!==null&&ED.tab==='obj')delLamp();return}
  keys.add(k)});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));

/* ===================== DŮM ===================== */
function ov(b){return UPR.b[b.id]||(UPR.b[b.id]={})}
function cleanOv(id){const o=UPR.b[id];if(o){for(const k of Object.keys(o))if(o[k]===undefined||o[k]==='')delete o[k];for(const k of['wc','tw','ch','wh','bl','gs','pp','op'])if(o[k]&&typeof o[k]==='object'&&!Object.keys(o[k]).length)delete o[k];if(o.ok&&!Object.keys(o.ok).length)delete o.ok;
  if(o.wo&&!Object.keys(o.wo).length)delete o.wo;if(o.ro&&!o.ro.length)delete o.ro;if(!Object.keys(o).length)delete UPR.b[id]}}
function selectHouse(b,wall){if(ED.b!==b){ED.b=b;ED.part=null;ED.moveH=false;buildHouses(b)}ED.wall=wall===undefined?null:wall;ED.line=null;ED.vi=-1;render()}
/* po změně vlastností vybraného domu; full = přestavět i ostatní (poloha domu ovlivní kolize a cestičky) */
function refreshHouse(full){const b=ED.b;cleanOv(b.id);b.ov=UPR.b[b.id]||{};applyB(b);
  if(full){const id=b.id;makeB();ED.b=B.find(q=>q.id===id);buildHouses(ED.b)}else buildSel();buildPaths();changed();overlay()}
function setHouse(k,v){snap();const o=ov(ED.b);if(v===null||v===undefined||v==='')delete o[k];else o[k]=v;refreshHouse(['mx','mz','mr'].includes(k));renderPanel()}
const r2=v=>Math.round(v*100)/100;
/* vybraná část domu: okno {t:'win',w:stěna,i}, dveře {t:'door'}, prvek střechy {t:'ro',i} */
function partInfo(){const b=ED.b,p=ED.part;if(!b||!p)return null;
  if(p.t==='win'){const l=b.ov.wo&&b.ov.wo[p.w];const w=l&&l[p.i];if(!w)return null;return {w,E:edgeOf(b,p.w)}}
  if(p.t==='door'){if(!b.door||!b.door.drawn)return null;return {d:b.door}}
  if(p.t==='op'){const l=b.ov.op&&b.ov.op[p.w];const q=l&&l[p.i];if(!q)return null;return {op:q,E:edgeOf(b,p.w)}}
  if(p.t==='bl'){const l=b.ov.bl&&b.ov.bl[p.w];const q=l&&l[p.i];if(!q)return null;return {bl:q,E:edgeOf(b,p.w)}}
  if(p.t==='ro'){const el=(b.ov.ro||[])[p.i];if(!el)return null;return {el,F:roofElFrame(b,el)}}return null}
function partRect(){const q=partInfo();if(!q)return null;const b=ED.b;
  if(q.w){const{w,E}=q,cx=E.ax+E.dx*w.x+E.nx*.12,cz=E.az+E.dz*w.x+E.nz*.12,Y=b.y0+(+w.y),hw=(+w.w)/2+.12,hh=(+w.h)/2+.12;
    return [[cx-E.dx*hw,Y-hh,cz-E.dz*hw],[cx+E.dx*hw,Y-hh,cz+E.dz*hw],[cx+E.dx*hw,Y+hh,cz+E.dz*hw],[cx-E.dx*hw,Y+hh,cz-E.dz*hw]]}
  if(q.op){const{op,E}=q,cx=E.ax+E.dx*(+op.x||0)+E.nx*.12,cz=E.az+E.dz*(+op.x||0)+E.nz*.12,y0=opBase(b,E,+op.x||0)+(+op.y||0)-.08,y1=opBase(b,E,+op.x||0)+(+op.y||0)+(+op.h||2)+.08,hw=(+op.w||2)/2+.08;
    return [[cx-E.dx*hw,y0,cz-E.dz*hw],[cx+E.dx*hw,y0,cz+E.dz*hw],[cx+E.dx*hw,y1,cz+E.dz*hw],[cx-E.dx*hw,y1,cz-E.dz*hw]]}
  if(q.bl){const{bl,E}=q,x=bl.x!==undefined?+bl.x:E.l/2,Y=opBase(b,E,x)+(bl.y!==undefined?+bl.y:3)+.05,hw=(+bl.w||3)/2,d=+bl.d||1.2,W=(u,dd)=>[E.ax+E.dx*u+E.nx*dd,Y,E.az+E.dz*u+E.nz*dd];
    return [W(x-hw,0),W(x+hw,0),W(x+hw,d),W(x-hw,d)]}
  if(q.d){const d=q.d,E=d.E,dv=b.ov.dv||{},hw=(+dv.w||1)/2+.12,dh=(+dv.h||2.12)+.15,gh=doorSill(b,d),cx=d.cp[0]+E.nx*.12,cz=d.cp[1]+E.nz*.12;
    return [[cx-E.dx*hw,gh,cz-E.dz*hw],[cx+E.dx*hw,gh,cz+E.dz*hw],[cx+E.dx*hw,gh+dh,cz+E.dz*hw],[cx-E.dx*hw,gh+dh,cz-E.dz*hw]]}
  const{el,F}=q,w=elOpt(el,'w')/2+.2,d=elOpt(el,'d'),y=F.y+(el.k==='o'?.25:elOpt(el,'h')+.4),fa0=el.k==='o'?-d/2-.2:-d,fa1=el.k==='o'?d/2+.2:.4,P=(sa,fa)=>[F.x+F.s[0]*sa+F.f[0]*fa,y,F.z+F.s[1]*sa+F.f[1]*fa];
  return [P(-w,fa0),P(w,fa0),P(w,fa1),P(-w,fa1)]}
/* spodní hrana okna nad terénem u stěny (m) */
function winSill(b,E,w){return Math.round((b.y0+(+w.y)-(+w.h)/2-opBase(b,E,+w.x))*100)/100}
/* nejvyšší místo na stěně v daném místě (ve štítu sedlové/pultové střechy výš než stěna) – výška nad patou domu */
function gableTop(b,E,x){const R=b._R||roofInfo(b);if(!R||R.st==='v'||R.st==='p')return b.h;if(Math.abs(E.dx*R.ux+E.dz*R.uz)>.35)return b.h;
  const px=E.ax+E.dx*x,pz=E.az+E.dz*x,v=(px-R.cx)*R.vx+(pz-R.cz)*R.vz,hw=(R.v1-R.v0)/2;
  const g=R.st==='u'?R.rh*clamp((v-R.v0)/(R.v1-R.v0),0,1):R.rh*clamp(1-Math.abs(v-R.vm)/hw,0,1);return b.h+Math.max(0,g-.25)}
/* bod na stěně / střeše pod myší (pro tažení oken, dveří a prvků střechy) */
const _pl=new THREE.Plane(),_pv=new THREE.Vector3();
function rayWall(e,E){setRay(e);_pl.setFromNormalAndCoplanarPoint(_pv.set(E.nx,0,E.nz),new THREE.Vector3(E.ax,0,E.az));const v=ray.ray.intersectPlane(_pl,new THREE.Vector3());
  return v?{along:(v.x-E.ax)*E.dx+(v.z-E.az)*E.dz,y:v.y}:null}
function rayFlat(e,y){setRay(e);_pl.set(_pv.set(0,1,0),-y);const v=ray.ray.intersectPlane(_pl,new THREE.Vector3());return v?[v.x,v.z]:null}
function partDistance(e){const q=partInfo();if(!q)return 1e9;const b=ED.b;
  if(q.w){const r=rayWall(e,q.E);return r?Math.max(Math.abs(r.along-q.w.x)-q.w.w/2,Math.abs(r.y-b.y0-q.w.y)-q.w.h/2,0):1e9}
  if(q.op){const r=rayWall(e,q.E),w=+q.op.w||2,h=+q.op.h||2;return r?Math.max(Math.abs(r.along-(+q.op.x||0))-w/2,Math.abs(r.y-opBase(b,q.E,+q.op.x||0)-(+q.op.y||0)-h/2)-h/2,0):1e9}
  if(q.bl){const x=q.bl.x!==undefined?+q.bl.x:q.E.l/2,Y=opBase(b,q.E,x)+(q.bl.y!==undefined?+q.bl.y:3),p=rayFlat(e,Y);if(!p)return 1e9;const E=q.E,u=(p[0]-E.ax)*E.dx+(p[1]-E.az)*E.dz,dd=(p[0]-E.ax)*E.nx+(p[1]-E.az)*E.nz;
    return Math.max(Math.abs(u-x)-(+q.bl.w||3)/2,dd<0?-dd:dd-(+q.bl.d||1.2),0)}
  if(q.d){const r=rayWall(e,q.d.E);const dv=b.ov.dv||{};return r?Math.max(Math.abs(r.along-q.d.t*q.d.E.l)-(+dv.w||1)/2,0):1e9}
  const p=rayFlat(e,q.F.y),c=roCenter(q);return p?Math.max(0,Math.hypot(p[0]-c[0],p[1]-c[1])-Math.max(elOpt(q.el,'w'),elOpt(q.el,'d'))/2):1e9}
function roCenter(q){const k=q.el.k==='o'?0:elOpt(q.el,'d')/2;return [q.F.x-q.F.f[0]*k,q.F.z-q.F.f[1]*k]}
function dragPart(e){const q=partInfo();if(!q)return;const b=ED.b,o=ov(b);
  if(q.w){const r=rayWall(e,q.E);if(!r)return;q.w.x=r2(clamp(r.along,q.w.w/2,q.E.l-q.w.w/2));q.w.y=r2(clamp(r.y-b.y0,q.w.h/2,Math.max(q.w.h/2,gableTop(b,q.E,q.w.x)-q.w.h/2)))}
  else if(q.op){const r=rayWall(e,q.E);if(!r)return;const w=+q.op.w||2,h=+q.op.h||2;q.op.x=r2(clamp(r.along,w/2,q.E.l-w/2));q.op.y=r2(clamp(r.y-opBase(b,q.E,q.op.x)-h/2,0,Math.max(0,gableTop(b,q.E,q.op.x)+b.y0-opBase(b,q.E,q.op.x)-h)))}
  else if(q.bl){const x0=q.bl.x!==undefined?+q.bl.x:q.E.l/2,p=rayFlat(e,opBase(b,q.E,x0)+(q.bl.y!==undefined?+q.bl.y:3));if(!p)return;const E=q.E,w=+q.bl.w||3;q.bl.x=r2(clamp((p[0]-E.ax)*E.dx+(p[1]-E.az)*E.dz,w/2,Math.max(w/2,E.l-w/2)))}
  else if(q.d){const r=rayWall(e,q.d.E);if(!r)return;o.dv=o.dv||{e:q.d.e,t:q.d.t};o.dv.e=q.d.e;o.dv.t=r2(clamp(r.along/q.d.E.l,0,1))}
  else{const p=rayFlat(e,ED.dragY!==undefined?ED.dragY:q.F.y);if(!p)return;const ox=q.el.x,oz=q.el.z,l=b.itf(p[0]+ED.dragOff[0],p[1]+ED.dragOff[1]);q.el.x=r2(l[0]-b.c0[0]);q.el.z=r2(l[1]-b.c0[1]);
    /* prvek musí zůstat na střeše (střed i předek uvnitř obrysu domu) */
    const F=roofElFrame(b,q.el),c=roCenter({el:q.el,F});if(!inPoly(c[0],c[1],b.p)||!inPoly(F.x-F.f[0]*.05,F.z-F.f[1]*.05,b.p)){q.el.x=ox;q.el.z=oz}}
  b.ov=o;applyB(b);buildSel();overlay()}
/* klik na vybraný dům: najde okno, dveře nebo prvek střechy pod myší */
/* automatická okna stěny → vlastní (první úprava je převezme) */
function ensureWo(b,i){const q=ov(b);q.wo=q.wo||{};if(!q.wo[i]){const E=edgeOf(b,i);q.wo[i]=wallWins(b,i,E,b.door&&b.door.drawn?b.door:null).map(w=>({x:r2(w.x),y:r2(w.y),w:r2(w.w),h:r2(w.h)}));if(q.ok){delete q.ok[i];if(!Object.keys(q.ok).length)delete q.ok}}b.ov=q;return q.wo[i]}
/* dělicí čáry = rohy, kde na sebe navazují dvě stěny ve stejné přímce */
function divCorners(b){const P=b.p,n=P.length,S2=new Set();for(let i=0;i<n;i++){const a=P[(i-1+n)%n],c=P[i],d=P[(i+1)%n],x1=c[0]-a[0],z1=c[1]-a[1],x2=d[0]-c[0],z2=d[1]-c[1],l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2);
  if(l1<.05||l2<.05)continue;const dx=d[0]-a[0],dz=d[1]-a[1],L=Math.hypot(dx,dz);if(x1*x2+z1*z2>0&&Math.abs(dx*(c[1]-a[1])-dz*(c[0]-a[0]))/L<.06)S2.add(i)}return S2}
function pickPart(e,wall){const b=ED.b,save=ED.part;let best=null,bd=.35;
  const tryP=p=>{ED.part=p;const d=partDistance(e);if(d<bd){bd=d;best=p}};
  (b.ov.ro||[]).forEach((el,i)=>tryP({t:'ro',i}));
  if(wall!==null&&b.ov.wo&&b.ov.wo[wall])b.ov.wo[wall].forEach((w,i)=>tryP({t:'win',w:wall,i}));
  else if(wall!==null){const E=edgeOf(b,wall);wallWins(b,wall,E,b.door&&b.door.drawn?b.door:null).forEach((w,i)=>{const r=rayWall(e,E);if(!r)return;const d=Math.max(Math.abs(r.along-w.x)-w.w/2,Math.abs(r.y-b.y0-w.y)-w.h/2,0);if(d<bd){bd=d;best={t:'win',w:wall,i,auto:1}}})}
  if(wall!==null&&b.ov.op&&b.ov.op[wall])b.ov.op[wall].forEach((q,i)=>tryP({t:'op',w:wall,i}));
  if(wall!==null&&b.ov.bl&&b.ov.bl[wall])b.ov.bl[wall].forEach((q,i)=>tryP({t:'bl',w:wall,i}));
  if(b.door&&b.door.drawn&&b.door.e===wall)tryP({t:'door'});
  if(best&&best.auto){snap();ensureWo(b,wall);delete best.auto;refreshHouse()}
  ED.part=best;return best}
function findHouses(q){q=q.trim().toLowerCase().replace(/^č\.?\s*(p|ev)\.?\s*/,'');if(!q)return[];
  return B.filter(b=>b.adr&&b.adr.toLowerCase().split(',').some(a=>{const t=a.trim();return t.endsWith(' '+q)||t===q})).slice(0,20)}
/* ===================== SBALOVACÍ SEKCE PANELU =====================
   Každá sekce je <details>; otevřené sekce si editor pamatuje (localStorage editor-otevreno). Klik na stěnu otevře „Vybraná stěna“, klik na střechu „Střecha“. */
const OPEN=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('editor-otevreno')||'null');return Array.isArray(a)?a:['najit']}catch(e){return ['najit']}})());
function saveOpen(){try{localStorage.setItem('editor-otevreno',JSON.stringify([...OPEN]))}catch(e){}}
function S(k,title,html){return `<details class="sec" data-k="${k}"${OPEN.has(k)?' open':''}><summary>${title}</summary><div class="sb">${html}</div></details>`}
function openSec(...k){for(const x of k)OPEN.add(x);saveOpen()}
$('body').addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS'||!d.dataset.k)return;if(d.open)OPEN.add(d.dataset.k);else OPEN.delete(d.dataset.k);saveOpen()},true);
const hexOf=c=>'#'+(c.isColor?c:new THREE.Color(c)).getHexString();
function panelDum(){const b=ED.b;
  const najit=`<div class="row"><input type="text" id="fNum" placeholder="číslo popisné, např. 123" value="${esc(ED.q||'')}"><button class="btn pri" id="fGo" type="button">Najít</button></div>
  <div class="list" id="fRes"></div><div class="note">Nebo klikni na dům ve 3D. Klik na stěnu otevře úpravy stěny, klik na střechu úpravy střechy.</div>`;
  if(!b){let h=S('najit','Najít dům',najit);const del=Object.keys(UPR.b).filter(id=>UPR.b[id].del);
    if(del.length)h+=S('smazane','Smazané domy',del.map(id=>{const b0=M.b.find(q=>q.id==id);return `<div class="row"><label>${esc(b0&&b0.adr||'dům '+id)}</label><button class="btn sm" data-undel="${id}" type="button">Obnovit</button></div>`}).join(''));return h}
  const o=b.ov,dv=o.dv||{},E=ED.wall!==null&&ED.wall<b.p.length?edgeOf(b,ED.wall):null,door=b.door,drawn=door&&door.drawn,R=b._R,n=b.p.length;
  const col=(id,lab,val,def)=>`<div class="row"><label>${lab}</label><input type="color" id="${id}" value="${val}"><button class="btn sm" data-def="${id}" type="button" ${def?'':'disabled'}>výchozí</button></div>`;
  const num=(id,lab,val,step,min,max,ph)=>`<div class="row"><label>${lab}</label><input type="number" id="${id}" step="${step}" min="${min}" max="${max}" value="${val===undefined||val===null?'':val}" ${ph?`placeholder="${ph}"`:''}></div>`;
  const sel=(id,lab,opts,val)=>`<div class="row"><label>${lab}</label><select id="${id}">${opts.map(([v,nm])=>`<option value="${v}" ${String(val)===String(v)?'selected':''}>${nm}</option>`).join('')}</select></div>`;
  const litSel=(id,v)=>sel(id,'Svítí',[['','podle domu'],['1','ano'],['0','ne']],v===undefined?'':v);
  const zabSel=(id,v,none)=>sel(id,'Zábradlí',(none?[['zadne','žádné']]:[]).concat(Object.entries(ZAB)),v||'nerez');
  const P=ED.part;
  let h=`<div class="hd"><div><b>${esc(b.adr||'Budova bez čísla')}</b><div class="note" style="margin:2px 0 0">Typ: ${esc(b.t)}${b.pod?' · podlaží: '+b.pod:''} · plocha ${Math.round(b.a)} m²</div></div><button class="btn sm" id="bClose" type="button">Zavřít</button></div>`;
  h+=S('najit','Najít jiný dům',najit);
  /* ---- DŮM ---- */
  h+=S('dum','Dům – poloha a půdorys',`<div class="grp"><h3>Poloha budovy</h3>
    ${num('nMx','Posun východ–západ (m)',o.mx||0,.1,-200,200)}${num('nMz','Posun sever–jih (m)',o.mz||0,.1,-200,200)}
    <div class="row"><label>Otočení</label><input type="range" id="rMr" min="-180" max="180" step="1" value="${+o.mr||0}"><span>${+o.mr||0}°</span></div>
    <div class="btns"><button class="btn ${ED.moveH?'pri':''}" id="bMoveH" type="button">${ED.moveH?'Přesouvání zapnuto – táhni budovu':'Přesunout tažením'}</button>${o.mx||o.mz||o.mr?'<button class="btn" id="bMoveRes" type="button">Původní poloha</button>':''}</div></div>
    ${fpPanel(b,o)}
    <div class="btns" style="margin-top:10px"><button class="btn" id="bReset" type="button">Zrušit úpravy budovy</button><button class="btn warn" id="bDel" type="button">Smazat budovu</button></div>`);
  /* ---- STĚNY CELÉHO DOMU ---- */
  h+=S('steny','Stěny celého domu',`${col('cWall','Barva stěn',hexOf(wallColor(b)),o.cs)}${num('nH','Výška stěn (m)',b.h,.1,2,40)}
    <div class="grp"><h3>Okna (celý dům)</h3>
    <div class="row"><label>Velikost (automatická okna)</label><input type="range" id="rWin" min="0.6" max="1.6" step="0.05" value="${o.ov||1}"></div>
    <div class="row"><label>Svítí</label><input type="range" id="rLit" min="0" max="1" step="0.05" value="${o.sv!==undefined?o.sv:.58}"></div>
    ${col('cFrame','Barva rámů',o.rm||'#dedbd2',o.rm)}${sel('sWp','Příčky (výchozí)',Object.entries(WIN_P),o.wp||'k')}</div>`);
  /* ---- DETAILY DOMU ---- */
  {const an=(id,lab,k)=>sel(id,lab,[['','Automaticky'],['1','Ano'],['0','Ne']],o[k]!==undefined?String(o[k]):'');
    h+=S('detaily','Sokl, okapy, komín, stříška',`<div class="grp"><h3>Sokl</h3>${num('dSo','Výška soklu (m, 0 = bez)',o.dso!==undefined?o.dso:'',.05,0,5,'auto')}${col('dSc','Barva soklu',hexOf(new THREE.Color(detOpt(b,'dsc'))),o.dsc)}</div>
    <div class="grp"><h3>Okapy a svody</h3>${an('dOk','Okapy a svody','dok')}${col('dOc','Barva okapů',hexOf(new THREE.Color(detOpt(b,'doc'))),o.doc)}</div>
    <div class="grp"><h3>Komín</h3>${sel('dKo','Počet komínů',[['','Automaticky'],['0','Bez komínu'],['1','1'],['2','2'],['3','3']],o.dko!==undefined?String(o.dko):'')}${col('dKc','Barva komínu',hexOf(new THREE.Color(detOpt(b,'dkc'))),o.dkc)}
    <div class="row"><label>Poloha podél hřebene</label><input type="range" id="dKp" min="-1" max="1" step="0.05" value="${detOpt(b,'dkp')}"></div></div>
    <div class="grp"><h3>Dveře a okna</h3>${an('dSt','Stříška nad dveřmi','dst')}${an('dSa','Orámování oken','dsa')}${col('dSb','Barva orámování',o.dsb||'#ffffff',o.dsb)}</div>`)}
  /* ---- VYBRANÁ STĚNA ---- */
  let ws='';
  if(E){const i=ED.wall,j=(i-1+n)%n,cust=o.wo&&o.wo[i],tw=(o.tw&&o.tw[i])||'',wc=o.wc&&o.wc[i];
    ws+=`<div class="info">Stěna ${i+1} z ${n} · délka ${E.l.toFixed(1)} m · z rohu ${j+1} do rohu ${i+1}</div>`;
    ws+=S('st_barva','Barva',col('cWallI','Barva této stěny',wc||hexOf(wallColor(b)),wc));
    const we=wallEnds(b,i),dc=divCorners(b);
    ws+=S('st_vyska','Výška',`<div class="note">Výška jen této stěny nad patou domu. Kde se liší od sousední stěny, vznikne schod. Jen část stěny: rozděl ji dělicí čárou (sekce níže).</div>
      ${num('chA','Na začátku (m)',we[0].toFixed(2),.05,.5,40)}${num('chB','Na konci (m)',we[1].toFixed(2),.05,.5,40)}${num('chW','Celá stěna (m)','',.05,.5,40,'obě strany')}
      <div class="btns">${o.wh&&o.wh[i]?'<button class="btn" id="chDef" type="button">Výchozí výška stěny</button>':''}${hasCH(b)?'<button class="btn" id="chAll" type="button">Všechny stěny na výšku domu</button>':''}</div>
      <div class="note">Naklonění střechy podle výšek stěn zapneš v Střecha → Tvar.</div>`);
    ws+=S('st_del','Dělicí čáry',`<div class="note">Dělicí čára rozdělí stěnu na dvě samostatné části ve stejné přímce – každá má vlastní výšku, barvu, okna, průhlednost a balkony. V 3D je vidět oranžově.</div>
      <div class="btns"><button class="btn" id="dlAdd" type="button">+ Dělicí čára (v půlce stěny)</button></div>
      ${dc.has(j)?`<div class="row"><label>Čára na začátku – délka této části (m)</label><input type="number" id="dlA" step="0.05" min="0.2" value="${E.l.toFixed(2)}"></div><div class="btns"><button class="btn warn" id="dlDelA" type="button">Smazat čáru na začátku</button></div>`:''}
      ${dc.has(i)?`<div class="row"><label>Čára na konci – délka této části (m)</label><input type="number" id="dlB" step="0.05" min="0.2" value="${E.l.toFixed(2)}"></div><div class="btns"><button class="btn warn" id="dlDelB" type="button">Smazat čáru na konci</button></div>`:''}
      ${dc.has(j)||dc.has(i)?'<div class="note">Čáru posuneš i v Editaci tahem (oranžový bod na čáře) nebo v Půdorysu → Upravit stěny.</div>':''}`);
    ws+=S('st_pruh','Průhlednost',`${sel('sTw','Celá stěna',[['','plná'],['s','sklo (průhledná)'],['n','bez stěny (neviditelná)']],tw)}<div class="note">Průhledný jen kus stěny: v sekci Otvory a průchody přidej otvor a zvol typ „Průhledný“.</div>`);
    const wl=cust||wallWins(b,i,E,drawn?door:null);
    let wh='';{wh+=`${cust?'':'<div class="note">Okna jsou zatím rozmístěná automaticky. Klikni na okno (v seznamu nebo ve 3D) a uprav ho.</div>'}<div class="list">${wl.map((w,k)=>`<button type="button" data-selwin="${k}" aria-pressed="${P&&P.t==='win'&&P.w===i&&P.i===k}">${w.k==='v'?'Vrata':'Okno'} ${k+1} · ${(+w.w).toFixed(1)}×${(+w.h).toFixed(1)} m</button>`).join('')}</div>
      <div class="btns"><button class="btn" id="wAdd" type="button">+ Okno</button><button class="btn" id="wAddV" type="button">+ Sekční vrata</button>${gableTop(b,E,E.l/2)>b.h+.6?'<button class="btn" id="wAddG" type="button">+ Okno do štítu</button>':''}${cust?'<button class="btn" id="wAuto" type="button">Vrátit automatická okna</button>':''}</div>`;
      if(P&&P.t==='win'&&P.w===i&&cust[P.i]){const w=cust[P.i];
        wh+=`<div class="info">${w.k==='v'?'Vrata':'Okno'} ${P.i+1} – táhni po stěně myší.</div>
        ${sel('wK','Typ',[['o','Okno'],['v','Sekční vrata']],w.k||'o')}${w.k==='v'?'':sel('wP','Příčky',[['','podle domu'],...Object.entries(WIN_P)],w.p||'')}
        <div class="row"><label>Od kraje stěny (m)</label><input type="range" id="wX" min="0" max="${E.l.toFixed(2)}" step="0.05" value="${w.x}"><input type="number" id="wXn" step="0.05" value="${w.x}"></div>
        ${num('wY','Spodní hrana nad zemí (m)',winSill(b,E,w).toFixed(2),.05,0,40)}${num('wW','Šířka (m)',w.w,.05,.3,8)}${num('wH','Výška (m)',w.h,.05,.3,6)}
        ${col('wC',w.k==='v'?'Barva vrat':'Barva rámu',w.c||(w.k==='v'?'#d6d6d2':o.rm||'#dedbd2'),w.c)}${w.k==='v'?'':litSel('wS',w.s)}
        <div class="btns"><button class="btn" id="wDup" type="button">Duplikovat</button><button class="btn warn" id="wDel" type="button">Smazat</button></div>`}}
    ws+=S('st_okna','Okna a sekční vrata',wh);
    ws+=S('st_dvere','Dveře',`<div class="btns"><button class="btn" id="bDoorHere" type="button" ${drawn&&door.e===i?'disabled':''}>${drawn&&door.e===i?'Dveře jsou na této stěně':'Dát dveře na tuto stěnu'}</button></div><div class="note">Velikost a barva dveří: sekce Dveře níže.</div>`);
    {const ops=(o.op&&o.op[i])||[];let oh=`<div class="note">Zapuštěný výklenek, průchod skrz zeď, nebo průhledný kus stěny (jen vzhled, postavy neprojdou). Okno nebo dveře v otvoru se zapustí s ním.</div>
      ${ops.length?`<div class="list">${ops.map((q,k)=>`<button type="button" data-selop="${k}" aria-pressed="${P&&P.t==='op'&&P.w===i&&P.i===k}">Otvor ${k+1} · ${(OP_T[q.t]||OP_T.z).split(' ')[0]} · ${(+q.w||2).toFixed(1)}×${(+q.h||2).toFixed(1)} m</button>`).join('')}</div>`:''}
      <div class="btns"><button class="btn" id="opAdd" type="button">+ Otvor</button>${ops.length>1?'<button class="btn warn" id="opClr" type="button">Smazat všechny otvory na stěně</button>':''}</div>`;
      if(P&&P.t==='op'&&P.w===i&&ops[P.i]){const q=ops[P.i],t=OP_T[q.t]?q.t:'z';
        oh+=`<div class="info">Otvor ${P.i+1} – táhni ho po stěně myší.</div>${sel('opT','Typ',Object.entries(OP_T),t)}
        ${num('opX','Střed od kraje stěny (m)',+q.x||0,.05,0,200)}${num('opY','Spodní hrana nad zemí (m)',+q.y||0,.05,0,40)}${num('opW','Šířka (m)',+q.w||2,.05,.2,30)}${num('opH','Výška (m)',+q.h||2,.05,.2,20)}
        ${t==='z'||t==='p'?num('opZ',t==='p'?'Hloubka průchodu (m)':'Hloubka zapuštění (m)',q.z!==undefined?q.z:(t==='p'?'':.3),.05,.02,80,t==='p'?'skrz dům':''):''}
        ${t==='z'?col('opC','Barva plochy uvnitř',q.c||'#33302c',q.c):''}${t==='z'||t==='p'?col('opJ','Barva ostění',hexOf(q.j?new THREE.Color(q.j):wallColor(b).clone().multiplyScalar(.82)),q.j):''}
        <div class="btns"><button class="btn" id="opDup" type="button">Duplikovat</button><button class="btn warn" id="opDel" type="button">Smazat otvor</button></div>`}
      ws+=S('st_otv','Otvory a průchody',oh)}
    {const bl=(o.bl&&o.bl[i])||[];let bh=`${bl.length?`<div class="list">${bl.map((q,k)=>`<button type="button" data-selbl="${k}" aria-pressed="${P&&P.t==='bl'&&P.w===i&&P.i===k}">Balkon ${k+1} · ${(+q.w||3).toFixed(1)}×${(+q.d||1.2).toFixed(1)} m</button>`).join('')}</div>`:'<div class="note">Balkon (deska se zábradlím) na této stěně – jen vzhled.</div>'}
      <div class="btns"><button class="btn" id="blAdd" type="button">+ Balkon</button></div>`;
      if(P&&P.t==='bl'&&P.w===i&&bl[P.i]){const q=bl[P.i];
        bh+=`<div class="info">Balkon ${P.i+1} – táhni ho po stěně myší.</div>
        ${num('blX','Střed od kraje stěny (m)',q.x!==undefined?q.x:r2(E.l/2),.05,0,200)}${num('blY','Výška podlahy nad zemí (m)',q.y!==undefined?q.y:3,.05,0,40)}${num('blW','Šířka (m)',+q.w||3,.05,.5,30)}${num('blD','Hloubka (m)',+q.d||1.2,.05,.3,6)}
        ${col('blC','Barva desky',q.c||'#d8d4cc',q.c)}${zabSel('blZt',q.zt,true)}${num('blZh','Výška zábradlí (m)',+q.zh||1,.05,.3,2)}${col('blZc','Barva zábradlí',q.zc||ZAB_C[q.zt]||ZAB_C.nerez,q.zc)}
        ${sel('blPd','Podpěry',Object.entries(BAL_POD),q.pd||'n')}
        <div class="btns"><button class="btn" id="blDup" type="button">Duplikovat</button><button class="btn warn" id="blDel" type="button">Smazat balkon</button></div>`}
      ws+=S('st_bal','Balkony',bh)}}
  else ws='<div class="note">Klikni na stěnu domu ve 3D. Kliknutím na okno, otvor, balkon nebo dveře je vybereš.</div>';
  h+=S('stena',E?`Vybraná stěna ${ED.wall+1}`:'Vybraná stěna',ws);
  /* ---- STŘECHA ---- */
  {let rs='';const parts=!!b._RS,rp=R&&!parts?R:null;
    rs+=S('sr_barva','Barva',col('cRoof','Barva střechy',hexOf(roofColor(b)),o.cr)+col('cSof','Podbití (spodní strana přesahu)',o.cp||hexOf(roofColor(b).clone().multiplyScalar(.6)),o.cp));
    let sk='';if(rp&&rp.st!=='p'){const hw=rp.st==='u'?(rp.v1-rp.v0):(rp.v1-rp.v0)/2;sk=num('nSk','Sklon (°)',Math.round(Math.atan2(rp.rh,hw)*1800/Math.PI)/10,.5,3,75)}
    rs+=S('sr_tvar','Tvar',`${parts?'<div class="note">Střecha je složená z dílů – tvar každého dílu nastavíš v sekci Díly střechy.</div>':''}
      ${sel('sRoof','Střecha',[['a','Automaticky'],['s','Sedlová'],['v','Valbová'],['u','Pultová'],['p','Plochá']],o.st||'a')}
      ${sel('sRidge',o.st==='u'?'Směr spádu':'Natočení hřebene',[[0,'0°'],[1,'90°'],[2,'180°'],[3,'270°']],+o.ot||0)}
      ${num('nR','Výška střechy (m)',b.r!==undefined?b.r:'',.1,0,12,'auto')}${sk}
      ${hasCH(b)?`<div class="row"><label>Naklonit střechu podle výšek stěn</label><input type="checkbox" id="rTilt" ${+o.rt?'checked':''}></div>`:''}`);
    rs+=S('sr_pres','Přesahy',`${num('oS','Přesah u štítu (m)',o.os!==undefined?o.os:.45,.05,0,3)}${num('oO','Přesah u okapu (m)',o.oo!==undefined?o.oo:.45,.05,0,3)}<div class="note">Platí pro celou střechu i pro díly (díl může mít vlastní).</div>`);
    rs+=S('sr_poz','Pozice',parts?'<div class="note">U střechy z dílů se poloha nastavuje u každého dílu (sekce Díly střechy, nebo Editace tahem).</div>':`
      ${num('rOx','Posun východ–západ (m)',+o.rox||0,.05,-30,30)}${num('rOz','Posun sever–jih (m)',+o.roz||0,.05,-30,30)}${num('rOy','Posun okapu nahoru/dolů (m)',+o.roy||0,.05,-10,10)}
      <div class="row"><label>Jemné natočení</label><input type="range" id="rRa" min="-45" max="45" step="1" value="${+o.ra||0}"><span>${+o.ra||0}°</span></div>
      <div class="note">Tažením: tlačítko Editace tahem nahoře → bod nad hřebenem posouvá celou střechu (X, Y, Z), bod na hřebeni mění výšku hřebene.</div>
      ${o.rox||o.roz||o.roy||o.ra?'<div class="btns"><button class="btn" id="rPosDef" type="button">Původní pozice</button></div>':''}`);
    let gh='';
    if(rp&&(rp.st==='s'||rp.st==='u')){const wallOf=e=>{for(let i=0;i<n;i++)if(gableEnd(b,rp,edgeOf(b,i))===e)return i;return -1};
      gh+='<div class="note">Štít je zarovnaný se stěnou pod ním. Můžeš ho posunout dovnitř (lodžie) a dát před něj balkon.</div>';
      for(const e of[0,1]){const g=(o.gs&&o.gs[e])||{},wi=wallOf(e);
        gh+=`<div class="grp"><h3>Štít ${e+1}${wi>=0?' – nad stěnou '+(wi+1):''}</h3>${num('gsR'+e,'Posun dovnitř (m)',+g.r||0,.05,0,10)}
        <div class="row"><label>Balkon před štítem</label><input type="checkbox" id="gsB${e}" ${+g.bal?'checked':''}></div>
        ${+g.bal?num('gsBd'+e,'Přesah desky před stěnu (m)',g.bd!==undefined?g.bd:.25,.05,0,3)+col('gsC'+e,'Barva desky',g.c||'#d8d4cc',g.c)+zabSel('gsZt'+e,g.zt,true)+num('gsZh'+e,'Výška zábradlí (m)',+g.zh||1,.05,.3,2)+col('gsZc'+e,'Barva zábradlí',g.zc||ZAB_C[g.zt]||ZAB_C.nerez,g.zc):''}</div>`}}
    else gh='<div class="note">Štíty má sedlová a pultová střecha (bez dílů).</div>';
    rs+=S('sr_stit','Štíty a balkon pod štítem',gh);
    let ro=`<div class="btns">${Object.entries(ROOF_EL).map(([k,d])=>`<button class="btn ${ED.placeRo===k?'pri':''}" data-addro="${k}" type="button">+ ${d.n}</button>`).join('')}</div>
      ${(o.ro||[]).length?`<div class="list">${o.ro.map((el,i)=>`<button type="button" data-selro="${i}" aria-pressed="${P&&P.t==='ro'&&P.i===i}">${ROOF_EL[el.k].n} ${i+1}</button>`).join('')}</div>`:'<div class="note">Vyber druh a klikni na střechu domu.</div>'}`;
    if(P&&P.t==='ro'&&o.ro&&o.ro[P.i]){const el=o.ro[P.i],dorm=el.k!=='o';
      ro+=`<div class="info">${ROOF_EL[el.k].n} ${P.i+1} – táhni ho po střeše myší.</div>
      ${(()=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of b.p){const l=b.itf(p[0],p[1]);x0=Math.min(x0,l[0]-b.c0[0]);x1=Math.max(x1,l[0]-b.c0[0]);z0=Math.min(z0,l[1]-b.c0[1]);z1=Math.max(z1,l[1]-b.c0[1])}
        const sl=(id,lab,v,a,c)=>`<div class="row"><label>${lab}</label><input type="range" id="${id}r" min="${(a-1).toFixed(1)}" max="${(c+1).toFixed(1)}" step="0.05" value="${v}"><input type="number" id="${id}" step="0.05" value="${v}" style="width:70px"></div>`;
        return sl('eX','Poloha X (m)',+el.x,x0,x1)+sl('eZ','Poloha Z (m)',+el.z,z0,z1)+'<div class="note">Výšku určuje střecha (prvek na ní leží); u vikýře nastavíš výšku čela.</div>'})()}
      ${num('eW','Šířka (m)',elOpt(el,'w'),.1,.3,12)}${num('eD',dorm?'Hloubka (m)':'Délka (m)',elOpt(el,'d'),.1,.3,12)}${dorm?num('eH','Výška čela (m)',elOpt(el,'h'),.1,.4,6):''}
      <div class="btns"><button class="btn" id="eFlip" type="button">Na druhou stranu střechy (otočit o 180°)</button></div>
      <div class="row"><label>Otočení</label><input type="range" id="eRot" min="-180" max="180" step="1" value="${+el.rot||0}"><span>${+el.rot||0}°</span></div>
      ${dorm?col('eC','Barva stěn',el.c||hexOf(wallColor(b)),el.c)+col('eCr','Barva střechy',el.cr||hexOf(roofColor(b)),el.cr):''}
      ${dorm?(()=>{const L=dormerWins(el),cw=Array.isArray(el.wo),k=P.dw,W=elOpt(el,'w'),H=elOpt(el,'h')+(el.k==='vs'?W*.4:0);
        let h2=`<div class="grp"><h3>Okna v čele vikýře</h3>${cw?'':'<div class="note">Zatím jedno automatické okno. Klikni na něj nebo přidej další.</div>'}
        ${L.length?`<div class="list">${L.map((q,j)=>`<button type="button" data-seldw="${j}" aria-pressed="${k===j}">Okno ${j+1} · ${q.w.toFixed(1)}×${q.h.toFixed(1)} m</button>`).join('')}</div>`:'<div class="note">Čelo je bez oken.</div>'}
        <div class="btns"><button class="btn" id="dwAdd" type="button">+ Okno</button>${cw?'<button class="btn" id="dwAuto" type="button">Automatické okno</button>':''}</div>`;
        if(k!==undefined&&L[k]){const q=L[k];h2+=`<div class="info">Okno ${k+1} v čele vikýře (čelo ${W.toFixed(1)} m široké).</div>
          <div class="row"><label>Od levého kraje čela (m)</label><input type="range" id="dwXr" min="0" max="${W.toFixed(2)}" step="0.05" value="${q.x}"><input type="number" id="dwX" step="0.05" value="${r2(q.x)}" style="width:70px"></div>
          <div class="row"><label>Spodní hrana nad střechou (m)</label><input type="range" id="dwYr" min="0" max="${Math.max(.5,H).toFixed(2)}" step="0.05" value="${q.y}"><input type="number" id="dwY" step="0.05" value="${r2(q.y)}" style="width:70px"></div>
          ${num('dwW','Šířka (m)',r2(q.w),.05,.2,12)}${num('dwH','Výška (m)',r2(q.h),.05,.2,6)}${sel('dwP','Příčky',Object.entries(WIN_P),q.p||'s')}
          ${col('dwC','Barva rámu',q.c||el.rm||o.rm||'#dedbd2',q.c)}${litSel('dwS',q.s)}
          <div class="btns"><button class="btn" id="dwDup" type="button">Duplikovat</button><button class="btn warn" id="dwDel" type="button">Smazat okno</button></div>`}
        return h2+'</div>'})():''}
      ${col('eRm',dorm?'Barva rámů (výchozí)':'Barva rámu',el.rm||(dorm?o.rm||'#dedbd2':'#3b3f46'),el.rm)+litSel('eSv',el.sv)}
      <div class="btns"><button class="btn" id="eDup" type="button">Duplikovat</button><button class="btn warn" id="eDel" type="button">Smazat</button></div>`}
    rs+=S('sr_okna','Střešní okna a vikýře',ro);
    rs+=S('sr_dily','Díly střechy (L, T, U)',rpPanel(b,o));
    h+=S('strecha','Střecha',rs)}
  /* ---- DVEŘE ---- */
  {let dh='';
    if(drawn){dh+=`<div class="row"><label>Poloha na stěně ${door.e+1}</label><input type="range" id="rDoor" min="0" max="1" step="0.01" value="${door.t.toFixed(2)}"></div>
      ${num('dW','Šířka (m)',+dv.w||1,.05,.6,5)}${num('dH','Výška (m)',+dv.h||2.12,.05,1.5,4.5)}
      ${col('cDoor','Barva dveří',dv.c||'#5a3a24',dv.c)}${col('cDoorF','Barva zárubně',dv.f||'#d9d4c8',dv.f)}
      <div class="btns"><button class="btn ${P&&P.t==='door'?'pri':''}" id="bDoorSel" type="button">Táhnout myší</button><button class="btn" id="bDoorNone" type="button">Bez dveří</button>${o.dv?'<button class="btn" id="bDoorAuto" type="button">Dveře automaticky</button>':''}</div>`}
    else dh+=`<div class="note">${o.dv&&o.dv.none?'Budova je bez dveří.':'Budova nemá dveře.'} Vyber stěnu a dej je tam.</div>${o.dv?'<div class="btns"><button class="btn" id="bDoorAuto" type="button">Dveře automaticky</button></div>':''}`;
    h+=S('dvere','Dveře',dh)}
  /* ---- OBYVATELÉ, PES, POPELNICE, KOLO ---- */
  {let zh='';
    if(b.adr){const ob=obyv(b),cust=!!o.ob,on2=(id,lab,v)=>`<div class="row"><label>${lab}</label><input type="number" id="${id}" min="0" max="9" step="1" value="${v}"></div>`;
      zh+=`<div class="grp"><h3>Obyvatelé</h3><div class="note">Vyjdou před dům, když je u něj družina. ${cust?'Nastaveno ručně.':'Zatím náhodně (výchozí).'}</div>
      ${on2('obM','Muži',ob.m)}${on2('obZ','Ženy',ob.z)}${on2('obK','Kluci',ob.k)}${on2('obH','Holky',ob.h)}
      <div class="btns"><button class="btn" id="obRnd" type="button">Náhodně</button><button class="btn" id="obNone" type="button">Nikdo</button>${cust?'<button class="btn" id="obDef" type="button">Výchozí</button>':''}</div></div>`}
    const yn=(id,lab,on,cust)=>`<div class="row"><label>${lab}${cust?'':' <small>(výchozí)</small>'}</label><span class="btns" style="margin:0"><button class="btn ${on?'pri':''}" id="${id}1" type="button">Ano</button><button class="btn ${on?'':'pri'}" id="${id}0" type="button">Ne</button>${cust?`<button class="btn" id="${id}D" type="button">Výchozí</button>`:''}</span></div>`;
    zh+=`<div class="grp"><h3>Pes, popelnice, kolo</h3><div class="note">Pes u domu napadá družinu (čert ho zažene 3 ranami, ostatní 4). Popelnici může čert zvednout a hodit. Na kolo může nasednout kdokoliv.</div>
      ${yn('pes','Pes',pes(b),o.pes!==undefined)}${yn('pop','Popelnice',popel(b),o.pop!==undefined)}${yn('kolo','Kolo',kolo(b),o.kolo!==undefined)}
      <div class="note">Místa jsou v 3D vidět jako barevné body (pes hnědý, popelnice černá, kolo modré). Přesuneš je v Editaci tahem.</div>
      ${o.pp?'<div class="btns"><button class="btn" id="ppDef" type="button">Výchozí místa</button></div>':''}</div>`;
    h+=S('zivot','Obyvatelé, pes, popelnice, kolo',zh)}
  /* ---- PŘÍSTUPOVÁ CESTA ---- */
  h+=S('cesta','Přístupová cesta',`<div class="note">${UPR.cesty[b.id]?(UPR.cesty[b.id].del?'Bez cesty.':'Vlastní cesta.'):'Automatická (od silnice ke dveřím).'}</div>
   <div class="btns"><button class="btn" id="pEdit" type="button">Upravit body</button><button class="btn" id="pDraw" type="button">Nakreslit novou</button>
   <button class="btn" id="pNone" type="button">Bez cesty</button><button class="btn" id="pAuto" type="button">Automatická</button></div>
   ${UPR.cesty[b.id]&&!UPR.cesty[b.id].del?`<div class="row"><label>Šířka (m)</label><input type="number" id="pW" step="0.1" min="0.6" max="6" value="${UPR.cesty[b.id].w||1.5}"></div>`:''}`);
  return h}
/* nové ovládací prvky panelu domu (navazuje na bindDum) */
function bindDum2(b){const on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)},o=()=>ov(b);
  const edit=(f,full)=>{snap();f(o());refreshHouse(full);renderPanel()};
  const setK=(obj,k,v)=>{if(v===null||v===undefined||v===''||(typeof v==='number'&&isNaN(v)))delete obj[k];else obj[k]=v};
  const i=ED.wall,n=b.p.length;
  /* barva vybrané stěny, výška rohů, průhlednost */
  on('cWallI','change',e=>edit(q=>{q.wc=q.wc||{};q.wc[i]=e.target.value}));
  const setWH=(a,c)=>{const q=o(),cur=wallEnds(b,i);q.wh=q.wh||{};q.wh[i]=[r2(a===null?cur[0]:a),r2(c===null?cur[1]:c)]};
  on('chA','change',e=>{const v=+e.target.value;if(!(v>=.5))return;edit(()=>setWH(v,null))});
  on('chB','change',e=>{const v=+e.target.value;if(!(v>=.5))return;edit(()=>setWH(null,v))});
  on('chW','change',e=>{const v=+e.target.value;if(!(v>=.5))return;edit(()=>setWH(v,v))});
  on('chDef','click',()=>edit(q=>{if(q.wh){delete q.wh[i];if(!Object.keys(q.wh).length)delete q.wh}}));
  on('chAll','click',()=>edit(q=>{delete q.wh;delete q.ch}));
  on('rTilt','change',e=>setHouse('rt',e.target.checked?1:null));
  /* poloha prvku střechy posuvníkem / číslem (posuvník živě, změna se uloží při puštění) */
  for(const k of['x','z']){const id=k==='x'?'eX':'eZ',el=()=>{const q=o().ro[ED.part.i];roofElFix(b,q);return q};
    on(id+'r','input',e=>{const v=+e.target.value;el()[k]=r2(v);b.ov=o();applyB(b);buildSel();overlay();const n=$(id);if(n)n.value=v});
    on(id+'r','pointerdown',()=>snap());on(id+'r','change',()=>{refreshHouse();renderPanel()});
    on(id,'change',e=>{const v=+e.target.value;if(e.target.value===''||isNaN(v))return;edit(()=>{el()[k]=r2(v)})})}
  /* dělicí čáry */
  const fpSet=P=>{snap();fpApply(b,fpSnapshot(b),P);refreshHouse(true);renderPanel()};
  on('dlAdd','click',()=>{const P=b.p.map(q=>q.slice()),a=P[(i-1+n)%n],c=P[i];P.splice(i,0,[(a[0]+c[0])/2,(a[1]+c[1])/2]);fpSet(P);ED.wall=i;render();toast('Stěna rozdělena – vybraná je první část')});
  const moveDiv=(k,L)=>{const P=b.p.map(q=>q.slice()),E=edgeOf(b,i);if(k===i){const A=P[(i-1+n)%n],nx=P[(i+1)%n],max=Math.hypot(nx[0]-A[0],nx[1]-A[1])-.2;L=clamp(L,.2,max);P[i]=[A[0]+E.dx*L,A[1]+E.dz*L]}
    else{const Bp=P[i],pv=P[(k-1+n)%n],max=Math.hypot(Bp[0]-pv[0],Bp[1]-pv[1])-.2;L=clamp(L,.2,max);P[k]=[Bp[0]-E.dx*L,Bp[1]-E.dz*L]}fpSet(P)};
  on('dlA','change',e=>{const L=+e.target.value;if(L>0)moveDiv((i-1+n)%n,L)});
  on('dlB','change',e=>{const L=+e.target.value;if(L>0)moveDiv(i,L)});
  const delDiv=k=>{const P=b.p.map(q=>q.slice());P.splice(k,1);if(k<i)ED.wall=(i-1+P.length)%P.length;else ED.wall=Math.min(i,P.length-1);fpSet(P);render()};
  on('dlDelA','click',()=>delDiv((i-1+n)%n));on('dlDelB','click',()=>delDiv(i));
  on('sTw','change',e=>edit(q=>{q.tw=q.tw||{};if(e.target.value)q.tw[i]=e.target.value;else delete q.tw[i];if(!Object.keys(q.tw).length)delete q.tw}));
  /* okna: typ, příčky, vrata */
  on('sWp','change',e=>setHouse('wp',e.target.value==='k'?null:e.target.value));
  const curW=()=>o().wo[ED.part.w][ED.part.i];
  on('wK','change',e=>edit(()=>{const w=curW(),E=edgeOf(b,ED.part.w);if(e.target.value==='v'){w.k='v';if(w.w<2)w.w=2.5;if(w.h<1.9)w.h=2.2;w.y=r2(opBase(b,E,w.x)-b.y0+w.h/2+.02);delete w.p}else delete w.k}));
  on('wP','change',e=>edit(()=>setK(curW(),'p',e.target.value)));
  on('wAddV','click',()=>edit(q=>{const E=edgeOf(b,i),l=ensureWo(b,i),w={x:r2(E.l/2),w:2.5,h:2.2,k:'v'};w.y=r2(opBase(b,E,w.x)-b.y0+w.h/2+.02);l.push(w);ED.part={t:'win',w:i,i:l.length-1}}));
  /* otvor: typ */
  on('opT','change',e=>edit(()=>{const q=o().op[ED.part.w][ED.part.i];if(e.target.value==='z')delete q.t;else q.t=e.target.value;if(q.t==='p')delete q.z}));
  /* balkony na stěně */
  const curB=()=>o().bl[ED.part.w][ED.part.i];
  on('blAdd','click',()=>edit(q=>{const E=edgeOf(b,i);q.bl=q.bl||{};const l=q.bl[i]=q.bl[i]||[];l.push({x:r2(E.l/2),y:r2(Math.min(3,Math.max(1,b.h-.2))),w:r2(Math.min(3,E.l-.4)),d:1.2});ED.part={t:'bl',w:i,i:l.length-1}}));
  document.querySelectorAll('[data-selbl]').forEach(el=>el.onclick=()=>{ED.part={t:'bl',w:ED.wall,i:+el.dataset.selbl};render()});
  for(const[id,k,mn]of[['blX','x',0],['blY','y',0],['blW','w',.5],['blD','d',.3],['blZh','zh',.3]])on(id,'change',e=>{const v=+e.target.value;if(e.target.value===''||!(v>=mn))return;edit(()=>{curB()[k]=r2(v)})});
  on('blC','change',e=>edit(()=>{curB().c=e.target.value}));on('blZc','change',e=>edit(()=>{curB().zc=e.target.value}));
  on('blZt','change',e=>edit(()=>{curB().zt=e.target.value}));on('blPd','change',e=>edit(()=>{const q=curB();if(e.target.value==='n')delete q.pd;else q.pd=e.target.value}));
  on('blDup','click',()=>edit(q=>{const l=q.bl[ED.part.w],c={...curB()};c.x=r2((+c.x||0)+(+c.w||3)+.4);l.push(c);ED.part={t:'bl',w:ED.part.w,i:l.length-1}}));
  on('blDel','click',delPart);
  /* střecha */
  for(const[id,k]of[['dOk','dok'],['dKo','dko'],['dSt','dst'],['dSa','dsa'],['dSo','dso'],['dKp','dkp']])on(id,'change',e=>setHouse(k,e.target.value===''?null:+e.target.value));for(const[id,k]of[['dSc','dsc'],['dOc','doc'],['dKc','dkc'],['dSb','dsb']])on(id,'change',e=>setHouse(k,e.target.value));
  on('cSof','change',e=>setHouse('cp',e.target.value));
  on('nSk','change',e=>{const a=+e.target.value,R=b._R;if(!(a>0)||!R)return;const hw=R.st==='u'?(R.v1-R.v0):(R.v1-R.v0)/2;setHouse('r',r2(Math.tan(a*Math.PI/180)*hw))});
  on('oS','change',e=>setHouse('os',e.target.value===''||+e.target.value===.45?null:Math.max(0,+e.target.value)));
  on('oO','change',e=>setHouse('oo',e.target.value===''||+e.target.value===.45?null:Math.max(0,+e.target.value)));
  on('rOx','change',e=>setHouse('rox',+e.target.value||null));on('rOz','change',e=>setHouse('roz',+e.target.value||null));on('rOy','change',e=>setHouse('roy',+e.target.value||null));
  on('rRa','input',e=>{const q=o();q.ra=+e.target.value;b.ov=q;applyB(b);buildSel();overlay();e.target.nextElementSibling.textContent=q.ra+'°'});
  on('rRa','change',e=>setHouse('ra',+e.target.value||null));
  on('rPosDef','click',()=>edit(q=>{delete q.rox;delete q.roz;delete q.roy;delete q.ra}));
  for(const e of[0,1]){const G=()=>{const q=o();q.gs=q.gs||{};return q.gs[e]=q.gs[e]||{}},clean=()=>{const q=o();if(q.gs){for(const k of[0,1])if(q.gs[k]&&!Object.keys(q.gs[k]).length)delete q.gs[k];if(!Object.keys(q.gs).length)delete q.gs}};
    const gset=(k,v)=>edit(()=>{const g=G();if(v===null||v===''||(typeof v==='number'&&isNaN(v)))delete g[k];else g[k]=v;clean()});
    on('gsR'+e,'change',ev=>gset('r',+ev.target.value>0?r2(+ev.target.value):null));
    on('gsB'+e,'change',ev=>gset('bal',ev.target.checked?1:null));
    on('gsBd'+e,'change',ev=>gset('bd',ev.target.value===''?null:r2(Math.max(0,+ev.target.value))));
    on('gsC'+e,'change',ev=>gset('c',ev.target.value));on('gsZc'+e,'change',ev=>gset('zc',ev.target.value));
    on('gsZt'+e,'change',ev=>gset('zt',ev.target.value==='nerez'?null:ev.target.value));on('gsZh'+e,'change',ev=>gset('zh',+ev.target.value>0?r2(+ev.target.value):null))}
  /* výchozí barvy nových prvků */
  document.querySelectorAll('[data-def]').forEach(el=>{const id=el.dataset.def;
    const m={cWallI:q=>{if(q.wc){delete q.wc[i];if(!Object.keys(q.wc).length)delete q.wc}},cSof:q=>{delete q.cp},blC:()=>{delete curB().c},blZc:()=>{delete curB().zc},dwC:q=>{const el=q.ro&&q.ro[ED.part.i];if(el&&el.wo&&el.wo[ED.part.dw])delete el.wo[ED.part.dw].c}}[id]
      ||(/^gs(C|Zc)[01]$/.test(id)?q=>{const e=+id.slice(-1),k=id.startsWith('gsC')?'c':'zc';if(q.gs&&q.gs[e])delete q.gs[e][k]}:null);
    if(m)el.onclick=()=>edit(m)});
  /* místa pro psa, popelnici, kolo */
  on('ppDef','click',()=>edit(q=>{delete q.pp}))}
function bindDum(){const b=ED.b,on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)};
  const go=()=>{ED.q=$('fNum').value;const res=findHouses(ED.q);$('fRes').innerHTML=res.length?res.map(b=>`<button type="button" data-hid="${b.id}">${esc(b.adr)}</button>`).join(''):'<div class="note">Nenalezeno.</div>';
    if(res.length===1)pickHouse(res[0])};
  on('fGo','click',go);on('fNum','keydown',e=>{if(e.key==='Enter')go()});
  $('fRes').addEventListener('click',e=>{const id=e.target.dataset.hid;if(id)pickHouse(B.find(b=>b.id==id))});
  document.querySelectorAll('[data-undel]').forEach(el=>el.onclick=()=>{snap();delete UPR.b[el.dataset.undel].del;cleanOv(el.dataset.undel);makeB();buildHouses(null);buildPaths();changed();render()});
  if(!b)return;const o=()=>ov(b);
  /* úprava a překreslení domu; hold = panel se nepřekresluje (posuvníky) */
  const edit=(f,full)=>{snap();f(o());refreshHouse(full);renderPanel()};
  const setK=(obj,k,v)=>{if(v===null||v===undefined||v===''||(typeof v==='number'&&isNaN(v)))delete obj[k];else obj[k]=v};
  on('cWall','change',e=>setHouse('cs',e.target.value));on('cRoof','change',e=>setHouse('cr',e.target.value));on('cFrame','change',e=>setHouse('rm',e.target.value));
  document.querySelectorAll('[data-def]').forEach(el=>el.onclick=()=>{const id=el.dataset.def,m={cWall:'cs',cRoof:'cr',cFrame:'rm',dSc:'dsc',dOc:'doc',dKc:'dkc',dSb:'dsb'}[id];
    if(id==='opC'||id==='opJ'){const p=ED.part;if(p&&p.t==='op'){snap();const q=ov(b).op[p.w][p.i];delete q[id==='opC'?'c':'j'];refreshHouse();renderPanel()}return}
    if(m)return setHouse(m,null);
    if(id==='cDoor')return setDoor({c:undefined});if(id==='cDoorF')return setDoor({f:undefined});
    if(id==='wC')return edit(q=>delete q.wo[ED.part.w][ED.part.i].c);
    const ek={eC:'c',eCr:'cr',eRm:'rm'}[id];if(ek)edit(q=>delete q.ro[ED.part.i][ek])});
  on('sRoof','change',e=>setHouse('st',e.target.value==='a'?null:e.target.value));on('sRidge','change',e=>setHouse('ot',+e.target.value||null));
  on('nH','change',e=>setHouse('h',+e.target.value>=2?+e.target.value:null));on('nR','change',e=>setHouse('r',e.target.value===''?null:+e.target.value));
  on('rWin','change',e=>setHouse('ov',+e.target.value===1?null:+e.target.value));on('rLit','change',e=>setHouse('sv',+e.target.value));
  /* poloha budovy */
  on('nMx','change',e=>setHouse('mx',+e.target.value||null));on('nMz','change',e=>setHouse('mz',+e.target.value||null));
  on('rMr','input',e=>{const q=o();q.mr=+e.target.value;b.ov=q;applyB(b);buildSel();overlay();e.target.nextElementSibling.textContent=q.mr+'°'});
  on('rMr','change',e=>setHouse('mr',+e.target.value||null));
  fpBind(b);rpBind(b);
  on('bMoveH','click',()=>{ED.moveH=!ED.moveH;ED.part=null;renderPanel();toast(ED.moveH?'Táhni budovu myší':'Přesouvání vypnuto')});
  on('bMoveRes','click',()=>edit(q=>{delete q.mx;delete q.mz;delete q.mr},true));
  /* střešní okna a vikýře */
  document.querySelectorAll('[data-addro]').forEach(el=>el.onclick=()=>{const k=el.dataset.addro;ED.placeRo=ED.placeRo===k?null:k;ED.moveH=false;render()});
  document.querySelectorAll('[data-selro]').forEach(el=>el.onclick=()=>{ED.part={t:'ro',i:+el.dataset.selro};render()});
  const curEl=()=>o().ro[ED.part.i];
  const eNum=(id,k,min)=>on(id,'change',e=>edit(()=>setK(curEl(),k,+e.target.value>=min?+e.target.value:null)));
  eNum('eW','w',.3);eNum('eD','d',.3);eNum('eH','h',.4);
  on('eRot','input',e=>{curEl().rot=+e.target.value;applyB(b);buildSel();overlay();e.target.nextElementSibling.textContent=e.target.value+'°'});
  on('eRot','change',e=>edit(()=>setK(curEl(),'rot',+e.target.value||null)));
  on('eC','change',e=>edit(()=>curEl().c=e.target.value));on('eCr','change',e=>edit(()=>curEl().cr=e.target.value));on('eRm','change',e=>edit(()=>curEl().rm=e.target.value));
  on('eSv','change',e=>edit(()=>setK(curEl(),'sv',e.target.value===''?null:+e.target.value)));
  /* okna v čele vikýře: první úprava převezme automatické okno do seznamu el.wo */
  const dwList=()=>{const q=curEl();if(!Array.isArray(q.wo)){q.wo=dormerWins(q).map(w=>({x:r2(w.x),y:r2(w.y),w:r2(w.w),h:r2(w.h),...(w.p?{p:w.p}:{})}));for(const k of['on','ow','oh','oy','op'])delete q[k]}return q.wo};
  const dwCur=()=>dwList()[ED.part.dw];
  document.querySelectorAll('[data-seldw]').forEach(x=>x.onclick=()=>{const j=+x.dataset.seldw;if(!Array.isArray(curEl().wo))edit(()=>dwList());ED.part={...ED.part,dw:j};render()});
  on('dwAdd','click',()=>edit(()=>{const q=curEl(),L=dwList(),W=elOpt(q,'w');L.push({x:r2(W/2),y:.3,w:.7,h:.8});ED.part={...ED.part,dw:L.length-1}}));
  on('dwAuto','click',()=>edit(()=>{delete curEl().wo;delete ED.part.dw}));
  on('dwDup','click',()=>edit(()=>{const L=dwList(),c={...dwCur()};c.x=r2(c.x+c.w+.2);L.push(c);ED.part={...ED.part,dw:L.length-1}}));
  on('dwDel','click',()=>edit(()=>{dwList().splice(ED.part.dw,1);delete ED.part.dw}));
  for(const[id,k]of[['dwX','x'],['dwY','y']]){on(id+'r','pointerdown',()=>snap());
    on(id+'r','input',e=>{const v=+e.target.value;dwCur()[k]=r2(v);b.ov=o();applyB(b);buildSel();overlay();const n=$(id);if(n)n.value=v});on(id+'r','change',()=>{refreshHouse();renderPanel()});
    on(id,'change',e=>{const v=+e.target.value;if(e.target.value===''||isNaN(v))return;edit(()=>{dwCur()[k]=r2(v)})})}
  for(const[id,k]of[['dwW','w'],['dwH','h']])on(id,'change',e=>{const v=+e.target.value;if(!(v>0))return;edit(()=>{dwCur()[k]=r2(v)})});
  on('dwP','change',e=>edit(()=>{const q=dwCur();if(e.target.value==='s')delete q.p;else q.p=e.target.value}));
  on('dwC','change',e=>edit(()=>{dwCur().c=e.target.value}));on('dwS','change',e=>edit(()=>{const q=dwCur();if(e.target.value==='')delete q.s;else q.s=+e.target.value}));
  on('eFlip','click',()=>edit(()=>{const q=curEl();roofElFix(b,q);q.fa=r1(((+q.fa+180)%360+360)%360)}));
  on('eDup','click',()=>edit(q=>{const c=JSON.parse(JSON.stringify(curEl()));c.x=r2(c.x+1.5);q.ro.push(c);ED.part={t:'ro',i:q.ro.length-1}}));
  on('eDel','click',delPart);
  /* okna na vybrané stěně */
  on('wAuto','click',()=>edit(q=>{if(q.wo){delete q.wo[ED.wall];if(!Object.keys(q.wo).length)delete q.wo}ED.part=null}));
  document.querySelectorAll('[data-selwin]').forEach(el=>el.onclick=()=>{const k=+el.dataset.selwin;if(!(b.ov.wo&&b.ov.wo[ED.wall]))edit(()=>{ensureWo(b,ED.wall)});ED.part={t:'win',w:ED.wall,i:k};render()});
  on('wAddG','click',()=>edit(q=>{const E=edgeOf(b,ED.wall),l=ensureWo(b,ED.wall),gt=gableTop(b,E,E.l/2);l.push({x:r2(E.l/2),y:r2(b.h+(gt-b.h)*.45),w:.8,h:.7});ED.part={t:'win',w:ED.wall,i:l.length-1}}));
  on('wAdd','click',()=>edit(q=>{const E=edgeOf(b,ED.wall),l=ensureWo(b,ED.wall);l.push({x:r2(E.l/2),y:r2(Math.min(1.9,b.h/2)),w:1.1,h:1.2});ED.part={t:'win',w:ED.wall,i:l.length-1}}));
  document.querySelectorAll('[data-selop]').forEach(el=>el.onclick=()=>{ED.part={t:'op',w:ED.wall,i:+el.dataset.selop};render()});
  on('opAdd','click',()=>edit(q=>{const E=edgeOf(b,ED.wall);q.op=q.op||{};const l=q.op[ED.wall]=q.op[ED.wall]||[],w=r2(Math.min(2.6,E.l*.6));
    /* nový otvor na volné místo (ne přes existující) */let x=E.l/2;for(let k=0;k<20&&l.some(o=>Math.abs((+o.x||0)-x)<((+o.w||2)+w)/2);k++)x+=(k%2?-1:1)*(k+1)*(w+.4)/2;if(x<w/2||x>E.l-w/2)x=E.l/2;
    l.push({x:r2(x),y:0,w,h:r2(Math.min(2.4,b.h*.8))});ED.part={t:'op',w:ED.wall,i:l.length-1}}));
  const curO=()=>o().op[ED.part.w][ED.part.i];
  for(const[id,k,mn]of[['opX','x',0],['opY','y',0],['opW','w',.2],['opH','h',.2],['opZ','z',.02]])on(id,'change',e=>edit(()=>{const v=+e.target.value;if(e.target.value!==''&&v>=mn)curO()[k]=r2(v)}));
  on('opC','change',e=>edit(()=>{curO().c=e.target.value}));on('opJ','change',e=>edit(()=>{curO().j=e.target.value}));
  on('opDup','click',()=>edit(q=>{const l=q.op[ED.part.w],c=Object.assign({},curO());c.x=r2((+c.x||0)+(+c.w||2)+.4);l.push(c);ED.part={t:'op',w:ED.part.w,i:l.length-1}}));
  on('opDel','click',delPart);
  on('opClr','click',()=>edit(q=>{delete q.op[ED.wall];if(!Object.keys(q.op).length)delete q.op;ED.part=null}));
  const curW=()=>o().wo[ED.part.w][ED.part.i];
  on('wX','input',e=>{curW().x=+e.target.value;$('wXn').value=e.target.value;applyB(b);buildSel();overlay()});
  on('wX','change',e=>{const v=+e.target.value;edit(()=>curW().x=v)});on('wXn','change',e=>edit(()=>curW().x=r2(+e.target.value||0)));
  const wNum=(id,k,min)=>on(id,'change',e=>edit(()=>{if(+e.target.value>=min)curW()[k]=+e.target.value}));
  wNum('wW','w',.3);
  /* spodní hrana okna se měří od terénu u stěny pod oknem; při změně výšky okna zůstává spodní hrana na místě */
  on('wY','change',e=>{const v=e.target.value;if(v===''||+v<0)return;edit(()=>{const w=curW(),E=edgeOf(b,ED.part.w);w.y=r2(+v+w.h/2+opBase(b,E,w.x)-b.y0)})});
  on('wH','change',e=>{const v=+e.target.value;if(!(v>=.3))return;edit(()=>{const w=curW(),bot=w.y-w.h/2;w.h=v;w.y=r2(bot+v/2)})});
  on('wC','change',e=>edit(()=>curW().c=e.target.value));on('wS','change',e=>edit(()=>setK(curW(),'s',e.target.value===''?null:+e.target.value)));
  on('wDup','click',()=>edit(q=>{const l=q.wo[ED.part.w],c=Object.assign({},curW());c.x=r2(c.x+c.w+.4);l.push(c);ED.part={t:'win',w:ED.part.w,i:l.length-1}}));
  on('wDel','click',delPart);
  /* dveře */
  on('bDoorHere','click',()=>setDoor({e:ED.wall,t:.5,none:undefined}));on('rDoor','change',e=>setDoor({t:+e.target.value}));
  on('dW','change',e=>setDoor({w:+e.target.value>0&&+e.target.value!==1?+e.target.value:undefined}));on('dH','change',e=>setDoor({h:+e.target.value>0&&+e.target.value!==2.12?+e.target.value:undefined}));
  on('cDoor','change',e=>setDoor({c:e.target.value}));on('cDoorF','change',e=>setDoor({f:e.target.value}));
  on('bDoorSel','click',()=>{ED.part=ED.part&&ED.part.t==='door'?null:{t:'door'};if(ED.part)ED.wall=b.door.e;render()});
  on('bDoorNone','click',()=>{snap();o().dv={none:1};ED.part=null;refreshHouse();renderPanel()});
  on('bDoorAuto','click',()=>{snap();delete o().dv;ED.part=null;refreshHouse();renderPanel()});
  /* obyvatelé (jen data, dům se nepřekresluje) */
  const setOb=v=>{snap();const q=o();if(v)q.ob=v;else delete q.ob;cleanOv(b.id);b.ov=UPR.b[b.id]||{};changed();renderPanel()};
  const curOb=()=>({m:+$('obM').value||0,z:+$('obZ').value||0,k:+$('obK').value||0,h:+$('obH').value||0});
  ['obM','obZ','obK','obH'].forEach(id=>on(id,'change',()=>{const v=curOb();for(const k in v)v[k]=clamp(Math.round(v[k]),0,9);setOb(v)}));
  on('obRnd','click',()=>{const r=n=>Math.floor(Math.random()*n),ad=1+r(3),dt=r(4),v={m:0,z:0,h:0,k:0};
    if(ad===1)Math.random()<.45?v.m=1:v.z=1;else{v.m=1;v.z=1;if(ad>2)Math.random()<.5?v.m++:v.z++}for(let i=0;i<dt;i++)Math.random()<.5?v.h++:v.k++;setOb(v)});
  on('obNone','click',()=>setOb({m:0,z:0,h:0,k:0}));on('obDef','click',()=>setOb(null));
  /* pes a popelnice (jen data) */
  for(const k of['pes','pop','kolo']){const setK=v=>{snap();const q=o();if(v===null)delete q[k];else q[k]=v;cleanOv(b.id);b.ov=UPR.b[b.id]||{};changed();renderPanel()};
    on(k+'1','click',()=>setK(1));on(k+'0','click',()=>setK(0));on(k+'D','click',()=>setK(null))}
  /* přístupová cesta */
  on('pEdit','click',()=>{const p=housePath(b);if(!p&&!UPR.cesty[b.id]){toast('Dům nemá cestu – nakresli novou');return}snap();
    if(!UPR.cesty[b.id]||UPR.cesty[b.id].del)UPR.cesty[b.id]={p:(p?p.p:[[b.door.x,b.door.z],[b.door.x+3,b.door.z]]).map(q=>[r1(q[0]),r1(q[1])]),w:p?p.w:1.5};
    editLine(UPR.cesty[b.id].p,()=>buildPaths(),()=>{buildPaths();changed()});changed();render()});
  on('pDraw','click',()=>startDraw('cesta k domu',pts=>{snap();UPR.cesty[b.id]={p:pts,w:1.5};buildPaths();changed()}));
  on('pNone','click',()=>{snap();UPR.cesty[b.id]={del:true};ED.line=null;buildPaths();changed();render()});
  on('pAuto','click',()=>{snap();delete UPR.cesty[b.id];ED.line=null;buildPaths();changed();render()});
  on('pW','change',e=>{snap();UPR.cesty[b.id].w=clamp(+e.target.value||1.5,.6,6);buildPaths();changed()});
  on('bReset','click',()=>{snap();const moved=o().mx||o().mz||o().mr;delete UPR.b[b.id];ED.part=null;refreshHouse(!!moved);renderPanel()});
  on('bDel','click',()=>{snap();ov(b).del=true;ED.b=null;ED.wall=null;ED.part=null;makeB();buildHouses(null);buildPaths();changed();render();toast('Budova smazána (obnovíš ji v záložce Budova)')});
  on('bClose','click',()=>{ED.b=null;ED.wall=null;ED.line=null;ED.part=null;ED.moveH=false;ED.placeRo=null;buildHouses(null);render()});
  bindDum2(b)}
function delPart(){const p=ED.part,b=ED.b;if(!p||!b)return;snap();const q=ov(b);
  if(p.t==='ro')q.ro.splice(p.i,1);else if(p.t==='win')q.wo[p.w].splice(p.i,1);else if(p.t==='op'){q.op[p.w].splice(p.i,1);if(!q.op[p.w].length)delete q.op[p.w];if(!Object.keys(q.op).length)delete q.op}else if(p.t==='bl'){q.bl[p.w].splice(p.i,1);if(!q.bl[p.w].length)delete q.bl[p.w];if(!Object.keys(q.bl).length)delete q.bl}else if(p.t==='door')q.dv={none:1};
  ED.part=null;refreshHouse();renderPanel();overlay()}
function pickHouse(b){if(!b)return;selectHouse(b,null);flyTo(b.cx,b.cz,Math.max(28,Math.hypot(b.x1-b.x0,b.z1-b.z0)*2.2))}
function setDoor(ch){snap();if(ch.t!==undefined)ch.t=r2(ch.t);const b=ED.b,o=ov(b),d=b.door;const cur=o.dv||{e:d?d.e:(ED.wall||0),t:d?d.t:.5};Object.assign(cur,ch);for(const k in cur)if(cur[k]===undefined)delete cur[k];o.dv=cur;refreshHouse();renderPanel()}

/* ===================== CESTY ===================== */
/* úprava lomené čáry (silnice, cesta k domu, plot): live = během tažení, done = po puštění */
function editLine(pts,live,done){ED.line={pts,live:()=>{if(!ED.line._q){ED.line._q=1;requestAnimationFrame(()=>{if(ED.line){ED.line._q=0;live()}})}},done};ED.vi=-1;overlay()}
function delVertex(){const P=ED.line.pts,mn=ED.line.closed?3:2;if(P.length<=mn){toast(ED.line.closed?'Dům musí mít aspoň 3 rohy':'Čára musí mít aspoň 2 body');return}snap();ED.line.ensure&&ED.line.ensure();P.splice(ED.vi,1);ED.vi=-1;ED.line.done();changed();render()}
function afterRoads(full){buildRoads();if(full){makeB();buildHouses(ED.b?B.find(b=>b.id===ED.b.id):null);if(ED.b)ED.b=SELB;buildPaths();buildTrees();buildCollision()}}
function selectRoad(r){ED.road=r.id;const isNew=String(r.id)[0]==='n';
  const pts=isNew?UPR.nr.find(q=>q.id===r.id).p:(UPR.r[r.id]&&UPR.r[r.id].p)||r.p.map(q=>[q[0],q[1]]);
  editLine(pts,()=>buildRoads(),()=>{afterRoads(true);changed()});
  /* první úprava založí záznam v úpravách */
  ED.line.ensure=()=>{if(!isNew){const o=UPR.r[r.id]||(UPR.r[r.id]={});if(!o.p)o.p=pts}};render()}
function curRoad(){return M.r.find(r=>r.id===ED.road)}
function panelCesty(){const r=curRoad();let h=`<div class="sec"><h2>Silnice a cesty</h2><div class="note">Klikni na silnici nebo cestu. Bílé body táhni myší, šedým bodem uprostřed přidáš nový bod. Vybraný bod smažeš klávesou Delete.</div>
  <div class="row"><label>Nová</label><select id="nrT">${Object.entries(ROAD_TYPES).map(([k,n])=>`<option value="${k}" ${k==='service'?'selected':''}>${n}</option>`).join('')}</select><button class="btn pri" id="nrGo" type="button">Kreslit</button></div></div>`;
  if(r){const orig=String(r.id)[0]!=='n',mod=orig&&UPR.r[r.id];
    h+=`<div class="sec"><h2>${esc(r.n||ROAD_TYPES[r.t]||r.t)}</h2>${orig?'':'<div class="info">Vlastní (nakreslená) cesta</div>'}
    <div class="row"><label>Typ</label><select id="rT">${Object.entries(ROAD_TYPES).map(([k,n])=>`<option value="${k}" ${k===r.t?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="row"><label>Šířka (m)</label><input type="number" id="rW" step="0.1" min="0.8" max="14" value="${r.w}"></div>
    <div class="btns">${ED.vi>=0?'<button class="btn" id="rDv" type="button">Smazat vybraný bod</button>':''}<button class="btn warn" id="rDel" type="button">Smazat cestu</button>${mod?'<button class="btn" id="rRes" type="button">Obnovit původní</button>':''}</div>
    <div class="note">Změny silnic se ve hře projeví i v chůzi družiny a v jízdě aut.</div></div>`}
  const del=Object.keys(UPR.r).filter(id=>UPR.r[id].del);if(del.length)h+=`<div class="sec"><h2>Smazané silnice</h2>${del.map(id=>{const r0=M.r0.find(q=>q.id==id);return `<div class="row"><label>${esc(r0&&(r0.n||ROAD_TYPES[r0.t])||id)}</label><button class="btn sm" data-unr="${id}" type="button">Obnovit</button></div>`}).join('')}</div>`;
  return h}
function bindCesty(){const r=curRoad(),on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)};
  on('nrGo','click',()=>{const t=$('nrT').value;startDraw(ROAD_TYPES[t],pts=>{snap();const n={id:'n'+Date.now().toString(36),p:pts,t,w:{primary:9,secondary:8,tertiary:7,residential:6,unclassified:5,service:4,living_street:5,track:3,footway:2,path:1.5,steps:2}[t]||4,n:''};
    UPR.nr.push(n);afterRoads(true);changed();selectRoad(M.r.find(q=>q.id===n.id))})});
  document.querySelectorAll('[data-unr]').forEach(el=>el.onclick=()=>{snap();delete UPR.r[el.dataset.unr];afterRoads(true);changed();render()});
  if(!r)return;
  const setR=(k,v)=>{snap();ED.line&&ED.line.ensure&&ED.line.ensure();const rec=String(r.id)[0]==='n'?UPR.nr.find(q=>q.id===r.id):(UPR.r[r.id]||(UPR.r[r.id]={}));rec[k]=v;afterRoads(true);changed();render()};
  on('rT','change',e=>setR('t',e.target.value));on('rW','change',e=>setR('w',clamp(+e.target.value||3,.8,14)));
  on('rDv','click',delVertex);
  on('rDel','click',()=>{snap();if(String(r.id)[0]==='n')UPR.nr=UPR.nr.filter(q=>q.id!==r.id);else UPR.r[r.id]={del:true};ED.road=null;ED.line=null;afterRoads(true);changed();render()});
  on('rRes','click',()=>{snap();delete UPR.r[r.id];afterRoads(true);changed();selectRoad(M.r.find(q=>q.id===r.id))})}

/* ===================== PŮDORYS DOMU (stěny) =====================
   Rohy domu se táhnou myší (jako body cesty), šedý bod uprostřed stěny přidá roh, Delete smaže vybraný roh.
   Uloží se jako ov.p (souřadnice před posunem/otočením) + ov.pc (pevný střed). Okna a dveře se po změně
   přiřadí ke stěně, která je jim nejblíž (podle polohy ve světě), takže zůstanou na svém místě. */
/* ===================== EDITACE TAHEM (osy X Y Z) =====================
   Tlačítko „Editace tahem“ ukáže body: rohy domu (X/Z), výšku stěn (Y), hřeben střechy (Y), okna (podél stěny / Y),
   dveře (podél stěny), střešní okna a vikýře (X/Z), objekt (X/Y/Z). Klik na bod = šipky os, tažením šipky se bod hýbe jen tím směrem.
   X = východ (červená), Y = nahoru (zelená), Z = jih (modrá), S = podél stěny (žlutá). */
const GZC={x:0xe53935,y:0x43a047,z:0x1e88e5,s:0xfdd835,u:0xff9800,v:0xab47bc},GZN={x:'X',y:'Y',z:'Z',s:'podél stěny',u:'podél hřebene',v:'napříč'};
const gzGeo=new THREE.SphereGeometry(1,12,10),gzMat=new THREE.MeshBasicMaterial({color:0x00e5ff,depthTest:false}),gzMatS=new THREE.MeshBasicMaterial({color:0xff4081,depthTest:false});
function gzPoints(){const L=[];
  if(ED.tab==='dum'&&ED.b){const b=ED.b,o=b.ov||{};
    {const dc=divCorners(b);b.p.forEach(([x,z],i)=>{if(dc.has(i))L.push({k:'dl',i,E:edgeOf(b,i),pos:[x,b.top+.4,z],ax:['s'],t:'Dělicí čára'});else L.push({k:'c',i,pos:[x,b.gmin+.05,z],ax:['x','z'],t:'Roh '+(i+1)})})}
    L.push({k:'h',pos:[b.cx,b.top,b.cz],ax:['y'],t:'Výška stěn'});
    const R=b._R||roofInfo(b);
    if(b._RS)b._RS.forEach((P,j)=>{const dir={u:new THREE.Vector3(P.ux,0,P.uz),v:new THREE.Vector3(P.vx,0,P.vz)},nm='Díl střechy '+(j+1);
      L.push({k:'rpC',j,pos:[P.cx,P.y+P.rh+plY(P.pl,P.cx,P.cz)+1.1,P.cz],ax:['x','y','z'],t:nm+' – poloha'});
      L.push({k:'rpR',j,pos:[P.cx,P.y+P.rh,P.cz],ax:['y'],t:nm+' – výška hřebene'});
      L.push({k:'rpL',j,dir,pos:[P.cx+P.ux*(P.u1-P.og),P.y+.1,P.cz+P.uz*(P.u1-P.og)],ax:['u'],t:nm+' – délka'});
      L.push({k:'rpW',j,dir,pos:[P.cx+P.vx*(P.v1-P.oe),P.y+.1,P.cz+P.vz*(P.v1-P.oe)],ax:['v'],t:nm+' – šířka'})});
    else if(R){const m=[R.cx+R.vm*R.vx,R.cz+R.vm*R.vz];L.push({k:'r',pos:[m[0],R.y+R.rh,m[1]],ax:['y'],t:'Výška střechy'})}
    if(o.wo)for(const k of Object.keys(o.wo)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);o.wo[k].forEach((w,j)=>L.push({k:'w',e:i,j,E,pos:[E.ax+E.dx*w.x+E.nx*.15,b.y0+(+w.y),E.az+E.dz*w.x+E.nz*.15],ax:['s','y'],t:'Okno'}))}
    if(o.op)for(const k of Object.keys(o.op)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);o.op[k].forEach((q,j)=>L.push({k:'op',e:i,j,E,pos:[E.ax+E.dx*(+q.x||0)+E.nx*.15,opBase(b,E,+q.x||0)+(+q.y||0)+(+q.h||2)/2,E.az+E.dz*(+q.x||0)+E.nz*.15],ax:['s','y'],t:'Otvor'}))}
    if(b.door&&b.door.drawn){const d=b.door;L.push({k:'d',E:d.E,pos:[d.cp[0]+d.E.nx*.15,doorSill(b,d)+1.05,d.cp[1]+d.E.nz*.15],ax:['s'],t:'Dveře'})}
    (o.ro||[]).forEach((el,j)=>{const F=roofElFrame(b,el);if(F)L.push({k:'ro',j,pos:[F.x,F.y+.3,F.z],ax:['x','z'],t:'Prvek střechy'})});
    if(R&&!b._RS){const m=[R.cx+R.vm*R.vx,R.cz+R.vm*R.vz],e0=[R.cx+R.v0*R.vx,R.cz+R.v0*R.vz];
      L.push({k:'rf',pos:[m[0],R.y+R.rh+plY(R.pl,m[0],m[1])+1.1,m[1]],ax:['x','y','z'],t:'Střecha – poloha'})}
    if(o.bl)for(const k of Object.keys(o.bl)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);o.bl[k].forEach((q,j)=>{const x=q.x!==undefined?+q.x:E.l/2,d=+q.d||1.2;
      L.push({k:'bl',e:i,j,E,pos:[E.ax+E.dx*x+E.nx*d,opBase(b,E,x)+(q.y!==undefined?+q.y:3)+.3,E.az+E.dz*x+E.nz*d],ax:['s','y'],t:'Balkon'})})}
    {const sp=houseSpotsW(b);for(const[k,f,t]of[['dog',pes,'Pes'],['bin',popel,'Popelnice'],['bike',kolo,'Kolo']])if(f(b)&&sp[k])L.push({k:'pp',i:k,pos:[sp[k][0],gyC(sp[k][0],sp[k][1])+.45,sp[k][1]],ax:['x','z'],t})}}
  if(ED.tab==='obj'&&ED.obj&&!OBJ_KINDS[ED.obj.k].line){const ob=ED.obj;L.push({k:'o',pos:[ob.x,groundH(ob.x,ob.z)+(+ob.y||0)+.2,ob.z],ax:['x','y','z'],t:'Objekt'})}
  if(ED.tab==='obj'&&ED.obj&&ED.obj.k==='schody')stairsPts(ED.obj).forEach((q,i)=>L.push({k:'sp',i,pos:[q[0],q[2]+.35,q[1]],ax:['x','y','z'],t:'Schody – bod '+(i+1)}));
  if(ED.tab==='obj'&&ED.lamp!==null){const q=lampPos(ED.lamp);L.push({k:'lm',pos:[q[0],groundH(q[0],q[1])+5.4,q[1]],ax:['x','z'],t:'Lampa'})}
  if(ED.tab==='obj'&&ED.tree){const q=treePos(ED.tree);L.push({k:'tr',pos:[q[0],groundH(q[0],q[1])+1,q[1]],ax:['x','z'],t:'Strom'})}
  return L}
function gzAxisDir(a,q){if(q.dir&&q.dir[a])return q.dir[a].clone();if(a==='x')return new THREE.Vector3(1,0,0);if(a==='y')return new THREE.Vector3(0,1,0);if(a==='z')return new THREE.Vector3(0,0,1);return new THREE.Vector3(q.E.dx,0,q.E.dz)}
function gzOverlay(){GZ.pts=gzPoints();GZ.arrows=[];
  if(GZ.sel){const q=GZ.pts.find(p=>p.k===GZ.sel.k&&p.i===GZ.sel.i&&p.j===GZ.sel.j&&p.e===GZ.sel.e);if(q)GZ.sel=q;else GZ.sel=null}
  GZ.pts.forEach(q=>{const m=new THREE.Mesh(gzGeo,q===GZ.sel?gzMatS:gzMat);m.position.set(...q.pos);m.userData.gz=q;m.renderOrder=24;over.add(m);handles.push(m)});
  if(GZ.sel){const q=GZ.sel,o=new THREE.Vector3(...q.pos);
    for(const a of q.ax){const d=gzAxisDir(a,q);for(const sg of[1,-1]){const ar=new THREE.ArrowHelper(d.clone().multiplyScalar(sg),o,2.2,GZC[a],.6,.35);
      ar.traverse(c=>{if(c.material){c.material=c.material.clone();c.material.depthTest=false}c.renderOrder=25;c.userData.gza=a});ar.userData.gza=a;over.add(ar);GZ.arrows.push(ar)}}}
  gzScale()}
function gzScale(){const s=Math.max(.2,camera.position.distanceTo(new THREE.Vector3(orbit.x,groundH(orbit.x,orbit.z),orbit.z))*.007);
  for(const h of handles)if(h.userData.gz)h.scale.setScalar(s*.55);for(const a of GZ.arrows)a.scale.setScalar(s*3)}
/* bod na ose nejblíž paprsku myši */
function gzAlong(e,o,d){setRay(e);const O=ray.ray.origin,D=ray.ray.direction,w=o.clone().sub(O),a=d.dot(d),b=d.dot(D),c=D.dot(D),dd=d.dot(w),ee=D.dot(w),den=a*c-b*b;
  if(Math.abs(den)<1e-6)return 0;return (b*ee-c*dd)/den}
function gzDown(e){
  if(GZ.sel&&GZ.arrows.length){const a=gzPickAxis(e);{
      if(a){const q=GZ.sel,o=new THREE.Vector3(...q.pos),d=gzAxisDir(a,q);snap();drag={type:'gz',a,o,d,t0:gzAlong(e,o,d),st:gzStart(q),moved:false};return true}}}
  const hp=pickList(e,handles.filter(m=>m.userData.gz));if(hp){GZ.sel=hp.object.userData.gz;overlay();hint();return true}
  return false}
/* která šipka je pod myší (na obrazovce do 14 px od úsečky šipky) */
function gzPickAxis(e){const q=GZ.sel,o=new THREE.Vector3(...q.pos),r=canvas.getBoundingClientRect(),mx=e.clientX,my=e.clientY,L=2.2*(GZ.arrows[0]?GZ.arrows[0].scale.x:1);
  const sp=v=>{const p=v.clone().project(camera);return [r.left+(p.x+1)/2*r.width,r.top+(1-p.y)/2*r.height]};let best=null,bd=14;
  for(const a of q.ax){const d=gzAxisDir(a,q);for(const sg of[1,-1]){const A=sp(o),Bq=sp(o.clone().addScaledVector(d,sg*L)),dx=Bq[0]-A[0],dy=Bq[1]-A[1],l2=dx*dx+dy*dy||1,t=clamp(((mx-A[0])*dx+(my-A[1])*dy)/l2,.15,1),
    dist=Math.hypot(A[0]+dx*t-mx,A[1]+dy*t-my);if(dist<bd){bd=dist;best=a}}}return best}
/* výchozí stav před tažením */
function gzStart(q){const b=ED.b,o=b?ov(b):null;
  if(q.k==='c'||q.k==='dl')return {S:fpSnapshot(b),P:b.p.map(p=>p.slice())};
  if(q.k==='h')return {h:b.h};if(q.k==='r')return {r:(b._R||roofInfo(b)).rh};
  if(q.k==='w'){const w=o.wo[q.e][q.j];return {x:+w.x,y:+w.y}}
  if(q.k==='d'){const d=b.door;return {t:d.t,l:d.E.l,e:d.e}}
  if(q.k==='op'){const p=o.op[q.e][q.j];return {x:+p.x||0,y:+p.y||0}}
  if(q.k==='ro'){const el=o.ro[q.j];roofElFix(b,el);return {x:+el.x,z:+el.z}}
  if(q.k==='o'){const ob=ED.obj;return {x:ob.x,y:+ob.y||0,z:ob.z}}
  if(q.k==='rf')return {x:+o.rox||0,z:+o.roz||0,y:+o.roy||0};if(q.k==='ry')return {y:+o.roy||0};
  if(q.k==='pp'){const sp=houseSpotsW(b);return {p:sp[q.i].slice()}}
  if(q.k==='bl'){const p=o.bl[q.e][q.j];return {x:p.x!==undefined?+p.x:q.E.l/2,y:p.y!==undefined?+p.y:3}}
  if(q.k==='sp'){const p=ED.obj.p[q.i];return {x:+p[0],z:+p[1],y:+p[2]||0}}
  if(q.k==='lm'){const L=lampPos(ED.lamp);return {x:+L[0],z:+L[1]}}
  if(q.k==='tr'){const t=treePos(ED.tree);return {x:+t[0],z:+t[1]}}
  if(q.k&&q.k.startsWith('rp')){const p=o.rp[q.j],P=b._RS[q.j];return {p:{...p},P:{cx:P.cx,cz:P.cz,rh:P.rh,y:+p.y||0,l:(P.u1-P.u0)-2*P.og,w:(P.v1-P.v0)-2*P.oe}}}}
function gzMove(e){const g=drag,q=GZ.sel;if(!q)return;const dt=gzAlong(e,g.o,g.d)-g.t0,r2=v=>Math.round(v*100)/100,b=ED.b,o=b?ov(b):null,st=g.st;
  if(q.k==='dl'){const P=st.P.map(p=>p.slice()),n=P.length,a=st.P[(q.i-1+n)%n],c=st.P[(q.i+1)%n],E=q.E,L=Math.hypot(c[0]-a[0],c[1]-a[1]),t0=(st.P[q.i][0]-a[0])*E.dx+(st.P[q.i][1]-a[1])*E.dz,t=clamp(t0+dt,.2,L-.2);
    P[q.i]=[a[0]+E.dx*t,a[1]+E.dz*t];fpApply(b,st.S,P);gzLive(false);return}
  if(q.k==='c'){const P=st.P.map(p=>p.slice());if(g.a==='x')P[q.i][0]=st.P[q.i][0]+dt;else P[q.i][1]=st.P[q.i][1]+dt;fpApply(b,st.S,P);gzLive(false);return}
  if(q.k==='h'){o.h=r2(Math.max(2,st.h+dt));gzLive(false);return}
  if(q.k==='r'){o.r=r2(Math.max(.8,st.r+dt));gzLive(false);return}
  if(q.k==='w'){const w=o.wo[q.e][q.j],E=edgeOf(b,q.e);if(g.a==='s')w.x=r2(clamp(st.x+dt,w.w/2,E.l-w.w/2));else w.y=r2(clamp(st.y+dt,w.h/2,Math.max(w.h/2,gableTop(b,E,w.x)-w.h/2)));gzLive(false);return}
  if(q.k==='op'){const p=o.op[q.e][q.j],E=edgeOf(b,q.e),w=+p.w||2,h=+p.h||2;if(g.a==='s')p.x=r2(clamp(st.x+dt,w/2,E.l-w/2));else p.y=r2(clamp(st.y+dt,0,Math.max(0,gableTop(b,E,p.x)+b.y0-opBase(b,E,p.x)-h)));gzLive();return}
  if(q.k==='d'){o.dv=o.dv||{e:st.e,t:st.t};o.dv.e=st.e;o.dv.t=r2(clamp(st.t+dt/st.l,0,1));gzLive(false);return}
  if(q.k==='ro'){const el=o.ro[q.j];if(g.a==='x')el.x=r2(st.x+dt);else el.z=r2(st.z+dt);gzLive(false);return}
  if(q.k==='rpC'&&g.a==='y'){o.rp[q.j].y=r2(st.P.y+dt);gzLive();return}
  if(q.k==='rpC'){const p=o.rp[q.j],wx=st.P.cx+(g.a==='x'?dt:0),wz=st.P.cz+(g.a==='z'?dt:0),l=b.itf(wx,wz);p.x=r2(l[0]-b.c0[0]);p.z=r2(l[1]-b.c0[1]);gzLive();return}
  if(q.k==='rpR'){o.rp[q.j].r=r2(Math.max(.3,st.P.rh+dt));gzLive();return}
  if(q.k==='rpL'||q.k==='rpW'){const p=o.rp[q.j],key=q.k==='rpL'?'l':'w',ax=q.k==='rpL'?'u':'v',d=q.dir[ax],old=st.P[key],nw=Math.max(1,old+dt);p[key]=r2(nw);
    /* druhý konec zůstane na místě: střed se posune o polovinu změny */
    const wx=st.P.cx+d.x*(nw-old)/2,wz=st.P.cz+d.z*(nw-old)/2,l=b.itf(wx,wz);p.x=r2(l[0]-b.c0[0]);p.z=r2(l[1]-b.c0[1]);gzLive();return}
  if(q.k==='rf'){if(g.a==='x')o.rox=r2(st.x+dt);else if(g.a==='z')o.roz=r2(st.z+dt);else o.roy=r2(st.y+dt);gzLive();return}
  if(q.k==='ry'){o.roy=r2(st.y+dt);gzLive();return}
  if(q.k==='pp'){const x=st.p[0]+(g.a==='x'?dt:0),z=st.p[1]+(g.a==='z'?dt:0),l=b.itf(x,z);o.pp=o.pp||{};o.pp[q.i]=[r2(l[0]),r2(l[1])];gzLive();return}
  if(q.k==='bl'){const p=o.bl[q.e][q.j],E=edgeOf(b,q.e),w=+p.w||3;if(g.a==='s')p.x=r2(clamp(st.x+dt,w/2,Math.max(w/2,E.l-w/2)));else p.y=r2(Math.max(0,st.y+dt));gzLive();return}
  if(q.k==='sp'){const p=ED.obj.p[q.i];if(g.a==='x')p[0]=r2(st.x+dt);else if(g.a==='z')p[1]=r2(st.z+dt);else p[2]=r2(st.y+dt);objLive();return}
  if(q.k==='lm'){UPR.lm[ED.lamp]=[r2(st.x+(g.a==='x'?dt:0)),r2(st.z+(g.a==='z'?dt:0))];lampLive();return}
  if(q.k==='tr'){UPR.tm[treeKey(ED.tree)]=[r2(st.x+(g.a==='x'?dt:0)),r2(st.z+(g.a==='z'?dt:0))];treeLive();return}
  if(q.k==='o'){const ob=ED.obj;if(g.a==='x')ob.x=r2(st.x+dt);else if(g.a==='z')ob.z=r2(st.z+dt);else ob.y=r2(Math.max(0,st.y+dt));
    const m=objMeshes.get(ob.id);if(m)m.position.set(ob.x,groundH(ob.x,ob.z)+(+ob.y||0),ob.z);overlay()}}
function gzLive(){if(!drag.q){drag.q=1;requestAnimationFrame(()=>{if(drag)drag.q=0;const b=ED.b;if(!b)return;b.ov=ov(b);applyB(b);buildSel();overlay()})}}
function gzUp(moved){if(!moved){undo.pop();return}
  if(GZ.sel&&(GZ.sel.k==='o'||GZ.sel.k==='sp')){updateObject(ED.obj);buildCollision();changed();render();return}
  if(GZ.sel&&(GZ.sel.k==='lm'||GZ.sel.k==='tr')){if(GZ.sel.k==='lm')buildLamps();else buildTrees();changed();render();return}
  if(ED.b)refreshHouse(GZ.sel&&GZ.sel.k==='c');renderPanel()}
/* živé překreslení během tažení (jednou za snímek) */
const liveQ={};function liveOnce(k,f){if(liveQ[k])return;liveQ[k]=1;requestAnimationFrame(()=>{liveQ[k]=0;f();overlay()})}
const objLive=()=>liveOnce('o',()=>{if(ED.obj)updateObject(ED.obj)}),lampLive=()=>liveOnce('l',buildLamps),treeLive=()=>liveOnce('t',buildTrees);
function treePos(t){const m=UPR.tm[treeKey(t)];return Array.isArray(m)?[+m[0],+m[1],t[2]]:t}
function lampPos(i){const o=UPR.lm[i];return Array.isArray(o)?[+o[0],+o[1]]:M.lamps[i]}
function gzToggle(){GZ.on=!GZ.on;GZ.sel=null;$('bGz').classList.toggle('pri',GZ.on);render();toast(GZ.on?'Editace tahem: klikni na bod, pak táhni šipku osy':'Editace tahem vypnuta')}

/* ===================== DÍLY STŘECHY (střechy do L, T, U) =====================
   ov.rp = seznam obdélníkových dílů, každý se svou střechou; „Podle půdorysu“ rozloží půdorys na obdélníky (mřížka rohů ve směru nejdelší stěny). */
const RP_ST=[['s','Sedlová'],['v','Valbová'],['u','Pultová'],['p','Plochá']];
function rpAuto(b){const P=b.p;let bl=0,ang=0;for(let i=0;i<P.length;i++){const a=P[(i-1+P.length)%P.length],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>bl){bl=l;ang=Math.atan2(c[1]-a[1],c[0]-a[0])}}
  const ux=Math.cos(ang),uz=Math.sin(ang),vx=-uz,vz=ux,cx=b.cx,cz=b.cz,UV=P.map(([x,z])=>[(x-cx)*ux+(z-cz)*uz,(x-cx)*vx+(z-cz)*vz]);
  const snapV=a=>{a=a.slice().sort((p,q)=>p-q);const o=[];for(const v of a)if(!o.length||v-o[o.length-1]>.6)o.push(v);return o};
  const Us=snapV(UV.map(p=>p[0])),Vs=snapV(UV.map(p=>p[1]));
  const inside=(u,v)=>{let c=false;for(let i=0,j=UV.length-1;i<UV.length;j=i++){const[a1,b1]=UV[i],[a2,b2]=UV[j];if((b1>v)!==(b2>v)&&u<(a2-a1)*(v-b1)/(b2-b1)+a1)c=!c}return c};
  const nu=Us.length-1,nv=Vs.length-1,cell=[];for(let i=0;i<nu;i++){cell.push([]);for(let j=0;j<nv;j++)cell[i].push(inside((Us[i]+Us[i+1])/2,(Vs[j]+Vs[j+1])/2))}
  const used=cell.map(r=>r.map(()=>false)),rects=[];
  for(;;){let best=null;
    for(let i0=0;i0<nu;i0++)for(let j0=0;j0<nv;j0++){if(!cell[i0][j0]||used[i0][j0])continue;
      for(let i1=i0;i1<nu&&cell[i1][j0];i1++)for(let j1=j0;j1<nv;j1++){let ok=true;for(let i=i0;i<=i1&&ok;i++)if(!cell[i][j1])ok=false;if(!ok)break;
        let fresh=0;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(!used[i][j])fresh+=(Us[i+1]-Us[i])*(Vs[j+1]-Vs[j]);
        if(!best||fresh>best.f)best={i0,i1,j0,j1,f:fresh}}}
    if(!best||best.f<4||rects.length>=6)break;for(let i=best.i0;i<=best.i1;i++)for(let j=best.j0;j<=best.j1;j++)used[i][j]=true;rects.push(best)}
  if(!rects.length)return null;const mr=(+(b.ov.mr)||0);
  return rects.map(r=>{const u0=Us[r.i0],u1=Us[r.i1+1],v0=Vs[r.j0],v1=Vs[r.j1+1],L=u1-u0,W=v1-v0,mu=(u0+u1)/2,mv=(v0+v1)/2,wx=cx+mu*ux+mv*vx,wz=cz+mu*uz+mv*vz,l=b.itf(wx,wz);
    const along=L>=W,deg=ang*180/Math.PI+(along?0:90)-mr;
    return {x:Math.round((l[0]-b.c0[0])*100)/100,z:Math.round((l[1]-b.c0[1])*100)/100,a:Math.round(deg*10)/10,l:Math.round((along?L:W)*100)/100,w:Math.round((along?W:L)*100)/100,st:'s'}})}
function rpPanel(b,o){const L=o.rp||[],sel=ED.rp;
  let h=`<div class="grp"><div class="note">${L.length?'Střecha je složená z dílů (obdélníků), každý má svůj hřeben. Táhnout je jde v Editaci tahem.':'Pro střechu do L, T nebo U: rozlož půdorys na díly, nebo přidej díl ručně. Bez dílů se střecha dělá jako dosud z celého půdorysu.'}</div>
  <div class="btns"><button class="btn" id="rpAuto" type="button">Podle půdorysu</button><button class="btn" id="rpAdd" type="button">+ Díl střechy</button>${L.length?'<button class="btn" id="rpClr" type="button">Zrušit díly</button>':''}</div>`;
  if(L.length){h+=`<div class="list">${L.map((q,i)=>`<button type="button" data-rpsel="${i}" aria-pressed="${sel===i}">Díl ${i+1} · ${(RP_ST.find(x=>x[0]===(q.st||'s'))||RP_ST[0])[1]}</button>`).join('')}</div>`;
    const q=L[sel];if(q){const n=(id,lab,v,st,mn,mx)=>`<div class="row"><label>${lab}</label><input type="number" id="${id}" step="${st}" min="${mn}" max="${mx}" value="${v}"></div>`,P=b._RS&&b._RS[sel];
      h+=`<div class="row"><label>Typ</label><select id="rpSt">${RP_ST.map(([k,t])=>`<option value="${k}" ${(q.st||'s')===k?'selected':''}>${t}</option>`).join('')}</select></div>
      ${n('rpA','Natočení hřebene (°)',+q.a||0,1,-360,360)}${n('rpL','Délka (m)',+q.l||6,.05,1,80)}${n('rpW','Šířka (m)',+q.w||5,.05,1,40)}
      ${n('rpR','Výška střechy (m)',q.r!==undefined?q.r:(P?Math.round(P.rh*100)/100:''),.05,.3,12)}${n('rpY','Posun okapu (m)',+q.y||0,.05,-6,6)}
      <div class="btns"><button class="btn" id="rpRot" type="button">Otočit o 90°</button><button class="btn" id="rpDup" type="button">Duplikovat</button><button class="btn warn" id="rpDel" type="button">Smazat díl</button></div>`}}
  return h+'</div>'}
function rpBind(b){const on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)},o=ov(b);
  const set=(f,full)=>{snap();const oo=ov(b);f(oo);refreshHouse(full);renderPanel()};
  on('rpAuto','click',()=>{const L=rpAuto(b);if(!L){toast('Půdorys nejde rozložit');return}set(oo=>{oo.rp=L});ED.rp=0;renderPanel();toast(L.length===1?'Jeden obdélník – střecha z jednoho dílu':'Střecha z '+L.length+' dílů')});
  on('rpAdd','click',()=>{set(oo=>{oo.rp=oo.rp||[];oo.rp.push({x:0,z:0,a:0,l:Math.min(8,b.x1-b.x0),w:4,st:'s'});ED.rp=oo.rp.length-1})});
  on('rpClr','click',()=>{set(oo=>{delete oo.rp});ED.rp=null;renderPanel()});
  document.querySelectorAll('[data-rpsel]').forEach(el=>el.onclick=()=>{ED.rp=+el.dataset.rpsel;renderPanel()});
  const q=o.rp&&o.rp[ED.rp];if(!q)return;const i=ED.rp;
  on('rpSt','change',e=>set(oo=>{oo.rp[i].st=e.target.value}));
  for(const[id,k]of[['rpA','a'],['rpL','l'],['rpW','w'],['rpR','r'],['rpY','y']])on(id,'change',e=>{const v=e.target.value;set(oo=>{if(v==='')delete oo.rp[i][k];else oo.rp[i][k]=+v})});
  on('rpRot','click',()=>set(oo=>{oo.rp[i].a=((+oo.rp[i].a||0)+90)%360}));
  on('rpDup','click',()=>set(oo=>{const c={...oo.rp[i],x:(+oo.rp[i].x||0)+1,z:(+oo.rp[i].z||0)+1};oo.rp.push(c);ED.rp=oo.rp.length-1}));
  on('rpDel','click',()=>set(oo=>{oo.rp.splice(i,1);if(!oo.rp.length)delete oo.rp;ED.rp=null}))}

/* ===================== POSLEDNÍ BARVY =====================
   Pod každým výběrem barvy v panelu je 5 naposledy použitých barev – klik = použít (jako by se barva vybrala). */
const RECENT_K='editor-barvy';
function recentCols(){try{return JSON.parse(localStorage.getItem(RECENT_K)||'[]')}catch(e){return []}}
function pushRecent(c){c=String(c).toLowerCase();if(!/^#[0-9a-f]{6}$/.test(c))return;const a=[c,...recentCols().filter(x=>x!==c)].slice(0,5);try{localStorage.setItem(RECENT_K,JSON.stringify(a))}catch(e){}}
function addSwatches(){const cols=recentCols();
  for(const inp of document.querySelectorAll('#body input[type=color]')){let box=inp.parentElement.querySelector('.recent[data-for="'+inp.id+'"]');
    if(!box){box=document.createElement('span');box.className='recent';box.dataset.for=inp.id;inp.after(box)}
    const key=cols.join(',');if(box.dataset.k===key)continue;box.dataset.k=key;
    box.innerHTML=cols.map(c=>`<button type="button" class="sw" title="${c}" data-c="${c}" style="background:${c}"></button>`).join('')}}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.type==='color'){pushRecent(t.value);setTimeout(addSwatches,0)}},true);
document.addEventListener('click',e=>{const sw=e.target.closest&&e.target.closest('.recent .sw');if(!sw)return;const inp=document.getElementById(sw.parentElement.dataset.for);if(!inp)return;
  inp.value=sw.dataset.c;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))});
new MutationObserver(()=>addSwatches()).observe(document.getElementById('body'),{childList:true});
(()=>{const st=document.createElement('style');st.textContent='.recent{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}.recent .sw{width:20px;height:20px;min-height:0;padding:0;border-radius:4px;border:1px solid #888;cursor:pointer}.recent .sw:hover{outline:2px solid #fff}';document.head.appendChild(st)})();
function fpLabel(t){const c=document.createElement('canvas');c.width=192;c.height=48;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.72)';x.fillRect(0,0,192,48);
  x.fillStyle='#ffd54f';x.font='bold 28px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,96,25);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));sp.scale.set(2.4,.6,1);sp.renderOrder=23;return sp}
/* stav před úpravou: okna a dveře jako body ve světě */
function fpSnapshot(b){const o=b.ov||{},S={P:b.p.map(q=>q.slice()),wins:[],def:{},door:null};
  if(o.wo)for(const k of Object.keys(o.wo)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);S.def[i]=true;
    for(const w of o.wo[k])S.wins.push({w:{...w},X:E.ax+E.dx*w.x,Z:E.az+E.dz*w.x})}
  S.ops=[];if(o.op)for(const k of Object.keys(o.op)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);for(const q of o.op[k])S.ops.push({q:{...q},X:E.ax+E.dx*(+q.x||0),Z:E.az+E.dz*(+q.x||0)})}
  if(o.dv&&o.dv.e!==undefined&&o.dv.e<b.p.length){const E=edgeOf(b,o.dv.e),t=+o.dv.t||.5;S.door={X:E.ax+(E.bx-E.ax)*t,Z:E.az+(E.bz-E.az)*t}}
  S.ch=[];if(o.ch)for(const k of Object.keys(o.ch))if(+k<b.p.length)S.ch.push({X:b.p[+k][0],Z:b.p[+k][1],v:o.ch[k]});
  S.wc=o.wc?{...o.wc}:null;S.tw=o.tw?{...o.tw}:null;
  S.whs=null;if(o.wh){S.whs={};const n=b.p.length;for(const k of Object.keys(o.wh))if(+k<n)S.whs[k]=wallEnds(b,+k)}
  S.bls=[];if(o.bl)for(const k of Object.keys(o.bl)){const i=+k;if(i>=b.p.length)continue;const E=edgeOf(b,i);for(const q of o.bl[k]){const x=q.x!==undefined?+q.x:E.l/2;S.bls.push({q:{...q},X:E.ax+E.dx*x,Z:E.az+E.dz*x})}}
  return S}
function fpNearest(P,X,Z){let bi=0,bd=1e9,bt=0;const n=P.length;
  for(let i=0;i<n;i++){const a=P[(i-1+n)%n],c=P[i],dx=c[0]-a[0],dz=c[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((X-a[0])*dx+(Z-a[1])*dz)/l2,0,1),d=Math.hypot(a[0]+dx*t-X,a[1]+dz*t-Z);
    if(d<bd){bd=d;bi=i;bt=t}}return {i:bi,t:bt,l:Math.hypot(P[bi][0]-P[(bi-1+n)%n][0],P[bi][1]-P[(bi-1+n)%n][1])}}
/* nový půdorys (body ve světě) → ov.p, okna a dveře přesunout na nejbližší stěny */
function fpApply(b,S,pts){const o=ov(b),P=pts.map(q=>[r2(q[0]),r2(q[1])]);
  /* ve směru hodinových ručiček/proti – nevadí; jen bez opakovaných bodů */
  if(!Array.isArray(o.pc))o.pc=b.c0.slice();
  b.ov=o;const itf=(x,z)=>{const mx=+o.mx||0,mz=+o.mz||0,a=(+o.mr||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),dx=x-o.pc[0]-mx,dz=z-o.pc[1]-mz;return [o.pc[0]+dx*ca+dz*sa,o.pc[1]-dx*sa+dz*ca]};
  o.p=P.map(([x,z])=>itf(x,z).map(v=>Math.round(v*100)/100));
  if(S.wins.length||Object.keys(S.def).length){const wo={};
    for(let i=0;i<P.length;i++){const n=P.length,a=P[(i-1+n)%n],c=P[i],m=fpNearest(S.P,(a[0]+c[0])/2,(a[1]+c[1])/2);if(S.def[m.i])wo[i]=[]}
    for(const q of S.wins){const m=fpNearest(P,q.X,q.Z);(wo[m.i]||(wo[m.i]=[])).push({...q.w,x:r1(clamp(m.t*m.l,q.w.w/2,Math.max(q.w.w/2,m.l-q.w.w/2)))})}
    o.wo=wo}
  if(S.ops&&S.ops.length){const op={};for(const s of S.ops){const m=fpNearest(P,s.X,s.Z),w=+s.q.w||2;(op[m.i]||(op[m.i]=[])).push({...s.q,x:r1(clamp(m.t*m.l,w/2,Math.max(w/2,m.l-w/2)))})}o.op=op}
  if(S.door&&o.dv){const m=fpNearest(P,S.door.X,S.door.Z);o.dv.e=m.i;o.dv.t=Math.round(m.t*100)/100}
  if(S.ch&&S.ch.length){const ch={};P.forEach(([x,z],i)=>{let best=null,bd=1.5;for(const c of S.ch){const d=Math.hypot(c.X-x,c.Z-z);if(d<bd){bd=d;best=c}}if(best)ch[i]=best.v});if(Object.keys(ch).length)o.ch=ch;else delete o.ch}
  for(const k of['wc','tw'])if(S[k]){const m2={},n=P.length;for(let i=0;i<n;i++){const a=P[(i-1+n)%n],c=P[i],m=fpNearest(S.P,(a[0]+c[0])/2,(a[1]+c[1])/2);if(S[k][m.i]!==undefined)m2[i]=S[k][m.i]}if(Object.keys(m2).length)o[k]=m2;else delete o[k]}
  if(S.whs){const wh={},n=P.length,m0=S.P.length;for(let i=0;i<n;i++){const a=P[(i-1+n)%n],c=P[i],m=fpNearest(S.P,(a[0]+c[0])/2,(a[1]+c[1])/2),h=S.whs[m.i];if(!h)continue;
      const A=S.P[(m.i-1+m0)%m0],Bq=S.P[m.i],L=Math.hypot(Bq[0]-A[0],Bq[1]-A[1])||1,tt=p=>clamp(((p[0]-A[0])*(Bq[0]-A[0])+(p[1]-A[1])*(Bq[1]-A[1]))/(L*L),0,1);
      wh[i]=[r2(h[0]+(h[1]-h[0])*tt(a)),r2(h[0]+(h[1]-h[0])*tt(c))]}if(Object.keys(wh).length)o.wh=wh;else delete o.wh}
  if(S.bls&&S.bls.length){const bl={};for(const s2 of S.bls){const m=fpNearest(P,s2.X,s2.Z),w=+s2.q.w||3;(bl[m.i]||(bl[m.i]=[])).push({...s2.q,x:r1(clamp(m.t*m.l,w/2,Math.max(w/2,m.l-w/2)))})}o.bl=bl}
  applyB(b)}
function fpEdit(b){if(ED.line&&ED.line.closed){fpDone();return}const S=fpSnapshot(b),id=b.id,cur=()=>ED.b&&ED.b.id===id?ED.b:b;ED.part=null;ED.moveH=false;ED.wall=null;
  editLine(b.p.map(q=>q.slice()),()=>{fpApply(cur(),S,ED.line.pts);buildSel();overlay()},()=>{fpApply(cur(),S,ED.line.pts);refreshHouse(true);renderPanel()});ED.line.fp=1;ED.fpAng=fpAxis(b.p);
  ED.line.closed=true;ED.line.house=b.id;render();toast('Táhni rohy domu · šedý bod přidá roh · Delete smaže roh')}
function fpDone(){ED.line=null;ED.vi=-1;FPG=[];render()}
/* přichytávání rohů půdorysu: mřížka 0,5 m (ED.grid) v osách domu, úhly po 45° k sousední stěně, zarovnání s ostatními rohy; Alt = bez přichytávání */
let FPG=[];
function fpAxis(P){let best=0,a=0;for(let i=0;i<P.length;i++){const p=P[(i-1+P.length)%P.length],q=P[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>best){best=l;a=Math.atan2(q[1]-p[1],q[0]-p[0])}}return a}
function fpSnap(g,P,i,closed,alt){FPG=[];if(alt||!g)return g;
  const n=P.length,ang=ED.fpAng||0,ux=Math.cos(ang),uz=Math.sin(ang),U=p=>p[0]*ux+p[1]*uz,V=p=>-p[0]*uz+p[1]*ux,fromUV=(u,v)=>[u*ux-v*uz,u*uz+v*ux],tol=.3;
  let u=U(g),v=V(g);if(ED.grid){u=Math.round(u/.5)*.5;v=Math.round(v/.5)*.5}
  let ray=null;const nb=[];if(i>0||closed)nb.push([(i-1+n)%n,(i-2+n)%n]);if(i<n-1||closed)nb.push([(i+1)%n,(i+2)%n]);
  for(const[a,c]of nb){if(a===i||c===i||!P[a]||!P[c])continue;const A=P[a],C=P[c],rx=A[0]-C[0],rz=A[1]-C[1];if(Math.hypot(rx,rz)<.1)continue;
    const p=fromUV(u,v),dx=p[0]-A[0],dz=p[1]-A[1];if(Math.hypot(dx,dz)<.3)continue;
    const base=Math.atan2(rz,rx);let d=Math.atan2(dz,dx)-base;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const st=Math.PI/4,k=Math.round(d/st);
    if(Math.abs(d-k*st)<.07){const a2=base+k*st,ex=Math.cos(a2),ez=Math.sin(a2),t=dx*ex+dz*ez,q=[A[0]+ex*t,A[1]+ez*t];u=U(q);v=V(q);ray={A,ex,ez,t};break}}
  let au=null,av=null;for(let k=0;k<n;k++){if(k===i||!P[k])continue;const q=P[k];if(!au&&Math.abs(U(q)-u)<tol)au=q;if(!av&&Math.abs(V(q)-v)<tol)av=q}
  if(ray){const{A,ex,ez}=ray;let done=false;
    for(const[q,isU]of[[au,true],[av,false]]){if(!q)continue;const den=isU?ex*ux+ez*uz:-ex*uz+ez*ux;if(Math.abs(den)<.2)continue;const t=((isU?U(q):V(q))-(isU?U(A):V(A)))/den,pt=[A[0]+ex*t,A[1]+ez*t];u=U(pt);v=V(pt);FPG.push([q,pt]);done=true;break}
    const p=fromUV(u,v);FPG.push([A,[p[0]+ex*2,p[1]+ez*2]])}
  else{if(au){u=U(au);FPG.push([au,fromUV(u,v)])}if(av){v=V(av);FPG.push([av,fromUV(u,v)])}}
  return fromUV(u,v)}
function fpTop(b){orbit.x=b.cx;orbit.z=b.cz;orbit.pitch=1.5;orbit.dist=Math.max(18,Math.hypot(b.x1-b.x0,b.z1-b.z0)*2.2)}
function fpPanel(b,o){const P=b.p,n=P.length,ed=ED.line&&ED.line.closed;
  let h=`<div class="grp"><h3>Půdorys (stěny)</h3><div class="note">${ed?'Táhni rohy myší. Šedý bod uprostřed stěny přidá roh, vybraný roh smažeš klávesou Delete. Délku stěny můžeš zapsat i číslem.':'Tvar domu podle mapy můžeš upravit: táhnout rohy, přidávat je, nebo nakreslit půdorys znovu.'}${o.p?' <b>Půdorys je upravený.</b>':''}</div>
  <div class="btns"><button class="btn ${ed?'pri':''}" id="fpEd" type="button">${ed?'Hotovo':'Upravit stěny'}</button><button class="btn" id="fpDraw" type="button">Nakreslit znovu</button><button class="btn" id="fpTop" type="button">Pohled shora</button>
  <button class="btn ${ED.grid?'pri':''}" id="fpGrid" type="button">Mřížka 0,5 m</button>${n===4?'<button class="btn" id="fpRect" type="button">Srovnat do obdélníku</button>':''}${o.p?'<button class="btn" id="fpOrig" type="button">Původní půdorys</button>':''}</div>`;
  if(ed){h+='<div class="list">';for(let i=0;i<n;i++){const a=P[(i-1+n)%n],c=P[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]);h+=`<div class="row"><label>Stěna ${i+1}</label><input type="number" id="fpL${i}" step="0.05" min="0.5" max="200" value="${L.toFixed(2)}"><span>m</span></div>`}h+='</div>'}
  return h+'</div>'}
function fpBind(b){const on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)};
  on('fpEd','click',()=>fpEdit(b));
  on('fpTop','click',()=>fpTop(b));
  on('fpGrid','click',()=>{ED.grid=!ED.grid;render()});
  on('fpDraw','click',()=>{const S=fpSnapshot(b);ED.line=null;fpTop(b);ED.fpAng=fpAxis(b.p);setTimeout(()=>{if(ED.draw)ED.draw.fp=1},0);startDraw('půdorys domu (rohy po obvodu)',pts=>{if(pts.length<3){toast('Půdorys potřebuje aspoň 3 rohy');return}snap();fpApply(b,S,pts);refreshHouse(true);renderPanel()})});
  on('fpOrig','click',()=>{const S=fpSnapshot(b),o=ov(b);snap();delete o.p;delete o.pc;b.ov=o;applyB(b);const P=b.p.map(q=>q.slice());fpApply(b,S,P);delete o.p;delete o.pc;ED.line=null;refreshHouse(true);renderPanel()});
  on('fpRect','click',()=>{const P=b.p,S=fpSnapshot(b);let bi=1,bl=0;for(let i=0;i<4;i++){const a=P[(i+3)%4],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>bl){bl=l;bi=i}}
    const a=P[(bi+3)%4],c=P[bi],ux=(c[0]-a[0])/bl,uz=(c[1]-a[1])/bl,vx=-uz,vz=ux;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const q of P){const u=q[0]*ux+q[1]*uz,v=q[0]*vx+q[1]*vz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const pt=(u,v)=>[u*ux+v*vx,u*uz+v*vz];snap();fpApply(b,S,[pt(u0,v0),pt(u1,v0),pt(u1,v1),pt(u0,v1)]);ED.line=null;refreshHouse(true);renderPanel();toast('Půdorys srovnán do obdélníku')});
  if(ED.line&&ED.line.closed)for(let i=0;i<b.p.length;i++)on('fpL'+i,'change',e=>{const L=+e.target.value;if(!(L>0.3))return;const P=ED.line.pts,n=P.length,a=P[(i-1+n)%n],c=P[i],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;
    snap();ED.line.ensure&&ED.line.ensure();P[i]=[Math.round((a[0]+(c[0]-a[0])/l*L)*100)/100,Math.round((a[1]+(c[1]-a[1])/l*L)*100)/100];ED.line.done();overlay()})}

/* ===================== KRESLENÍ NOVÉ ČÁRY ===================== */
function startDraw(what,done){ED.draw={what,pts:[],done};ED.line=null;ED.place=null;render()}
function finishDraw(){const d=ED.draw;if(!d)return;ED.draw=null;FPG=[];if(d.pts.length>=2)d.done(d.pts.slice());else toast('Potřeba aspoň 2 body');render()}

/* ===================== OBJEKTY ===================== */
function selectObj(o){ED.obj=o;ED.tree=null;ED.line=null;if(o&&OBJ_KINDS[o.k].line&&!o.osm)editLine(o.p,()=>updateObject(o),()=>{updateObject(o);buildCollision();changed()});render()}
function setObj(k,v){snap();const o=ED.obj;if(v===null||v===''||v===undefined)delete o[k];else o[k]=v;updateObject(o);buildCollision();changed();overlay();renderPanel()}
/* plot z mapy → vlastní plot (původní se skryje: UPR.fd) */
function osmToOwn(osm){snap();const c={id:'o'+Date.now().toString(36)+Math.floor(Math.random()*99),k:'plot',st:osm.st,h:osm.h,p:osm.p.map(q=>[q[0],q[1]])};UPR.o.push(c);if(!UPR.fd.includes(osm.id))UPR.fd.push(osm.id);buildObjects();buildCollision();changed();return c}
function delLamp(){if(ED.lamp===null)return;snap();UPR.lm[ED.lamp]={del:1};ED.lamp=null;buildLamps();changed();render()}
function delObj(){snap();UPR.o=UPR.o.filter(q=>q!==ED.obj);updateObject(ED.obj);buildCollision();ED.obj=null;ED.line=null;changed();render()}
function panelObj(){let h=`<div class="sec"><h2>Vložit</h2><div class="pal">${Object.entries(OBJ_KINDS).filter(([k])=>k!=='model').map(([k,d])=>`<button type="button" data-k="${k}" aria-pressed="${ED.place===k}">${d.n}</button>`).join('')}</div>
  <div class="note">Vyber objekt a klikni do mapy. Plot a schody kreslíš body (dvojklik nebo Enter = hotovo). Lampy, stromy a ploty z mapy posuneš tažením.</div>
  <div class="row"><label>Vlastní 3D model (.obj)</label><input type="file" id="fObj" accept=".obj" style="width:150px"></div>
  ${Object.keys(UPR.mod).length?`<div class="list">${Object.entries(UPR.mod).map(([id,m])=>`<button type="button" data-mod="${id}">Vložit: ${esc(m.n)}</button>`).join('')}</div>`:''}</div>`;
  const o=ED.obj;
  if(o){const K=OBJ_KINDS[o.k],num=(k,lab,step,min,max)=>`<div class="row"><label>${lab}</label><input type="number" data-ok="${k}" step="${step}" min="${min}" max="${max}" value="${objOpt(o,k)}"></div>`;
    h+=`<div class="sec"><h2>${esc(K.n)}${o.osm?' (z OpenStreetMap)':''}</h2>`;
    if(o.osm)h+='<div class="note">Plot nebo zeď z mapy. Tažením ho posuneš, nebo ho převezmi a uprav body, druh a výšku (stane se z něj vlastní plot).</div><div class="btns"><button class="btn" id="oOsm" type="button">Upravit tento plot</button><button class="btn warn" id="oOsmDel" type="button">Smazat</button></div>';
    else if(o.k==='schody'){const pts=o.p||[];
      h+=`${num('w','Šířka (m)',.05,.5,6)}<div class="note">Body táhni myší, šedým bodem přidáš zalomení, Delete smaže bod. Výška bodu = nad terénem prvního bodu (táhnout jde i v Editaci tahem, šipka Y).</div>
      <div class="list">${pts.map((q,i)=>`<div class="row"><label>Bod ${i+1}${i===0?' (začátek)':i===pts.length-1?' (cíl)':' (podesta)'} – výška (m)</label><input type="number" data-sh="${i}" step="0.05" value="${+q[2]||0}"></div>`).join('')}</div>
      <div class="row"><label>Zábradlí</label><select id="oZr">${Object.entries(ZAB_STR).map(([k,t])=>`<option value="${k}" ${(o.zr||'n')===k?'selected':''}>${t}</option>`).join('')}</select></div>
      ${(o.zr||'n')!=='n'?`<div class="row"><label>Druh zábradlí</label><select id="oZt">${Object.entries(ZAB).map(([k,t])=>`<option value="${k}" ${(o.zt||'tyc')===k?'selected':''}>${t}</option>`).join('')}</select></div>
        <div class="row"><label>Výška zábradlí (m)</label><input type="number" id="oZh" step="0.05" min=".3" max="2" value="${+o.zh||1}"></div>
        <div class="row"><label>Barva zábradlí</label><input type="color" id="oZc" value="${o.zc||ZAB_C[o.zt||'tyc']}"></div>`:''}`}
    else{if(K.line)h+=`<div class="row"><label>Druh</label><select id="oSt">${Object.entries(FENCE_ST).map(([k,n])=>`<option value="${k}" ${(o.st||'latky')===k?'selected':''}>${n}</option>`).join('')}</select></div>`+num('h','Výška (m)',.1,.3,4)+'<div class="note">Body táhni, šedým bodem přidáš nový, Delete smaže vybraný. Tažením za plot posuneš celý plot.</div>';
      else{h+=`<div class="row"><label>Otočení</label><input type="range" id="oRot" min="0" max="359" step="1" value="${o.rot||0}"></div>`;
        if(o.k==='stani')h+=`<div class="row"><label>Střecha</label><select id="oSst">${Object.entries(STANI_ST).map(([k,t])=>`<option value="${k}" ${(o.st||'u')===k?'selected':''}>${t}</option>`).join('')}</select></div>
          <div class="row"><label>Sloupů na každé straně</label><input type="number" id="oN" step="1" min="2" max="6" value="${clamp(Math.round(+o.n||3),2,6)}"></div>
          <div class="row"><label>Barva střechy</label><input type="color" id="oCr" value="${o.cr||'#3a3d42'}"></div>
          <div class="row"><label>Auto pod stáním</label><span class="btns" style="margin:0"><button class="btn ${o.auto!==0?'pri':''}" id="oAuto1" type="button">Ano</button><button class="btn ${o.auto===0?'pri':''}" id="oAuto0" type="button">Ne</button></span></div>
          ${o.auto!==0?`<div class="row"><label>Barva auta</label><input type="color" id="oAc" value="${o.ac||'#2b2f36'}"></div>`:''}`;
        if('w' in K)h+=num('w','Šířka (m)',.1,.2,30);if('d' in K)h+=num('d','Hloubka (m)',.1,.2,30);if('h' in K)h+=num('h','Výška (m)',.1,.2,30);if('s' in K)h+=num('s','Velikost',.1,.2,20);
        h+=`<div class="row"><label>Poloha X / Z (m)</label><input type="number" id="oX" step="0.1" value="${o.x}" style="width:70px"><input type="number" id="oZ" step="0.1" value="${o.z}" style="width:70px"></div>
        <div class="note">Objekt posuneš tažením myší (chyť ho a táhni).</div>`}
      if('c' in K)h+=`<div class="row"><label>Barva</label><input type="color" id="oC" value="${o.c||K.c||'#cccccc'}"></div>`;
      if(!K.line&&o.k==='plot'){}
      h+=`<div class="btns">${ED.line&&ED.vi>=0?'<button class="btn" id="oDv" type="button">Smazat vybraný bod</button>':''}${K.line?'':'<button class="btn" id="oDup" type="button">Duplikovat</button>'}<button class="btn warn" id="oDel" type="button">Smazat</button></div>`}
    h+='</div>'}
  if(ED.tree){const tp=treePos(ED.tree),mv=!!UPR.tm[treeKey(ED.tree)];h+=`<div class="sec"><h2>Strom z mapy</h2><div class="info">Výška podle výškového modelu: ${ED.tree[2]} m</div>
    <div class="row"><label>Poloha X / Z (m)</label><input type="number" id="tX" step="0.1" value="${r1(tp[0])}" style="width:70px"><input type="number" id="tZ" step="0.1" value="${r1(tp[1])}" style="width:70px"></div>
    <div class="note">Strom posuneš tažením myší.</div><div class="btns">${mv?'<button class="btn" id="tOrig" type="button">Původní poloha</button>':''}<button class="btn warn" id="tDel" type="button">Smazat strom</button></div></div>`}
  if(ED.lamp!==null){const lp=lampPos(ED.lamp);h+=`<div class="sec"><h2>Lampa z mapy</h2>
    <div class="row"><label>Poloha X / Z (m)</label><input type="number" id="lX" step="0.1" value="${r1(lp[0])}" style="width:70px"><input type="number" id="lZ" step="0.1" value="${r1(lp[1])}" style="width:70px"></div>
    <div class="note">Lampu posuneš tažením myší.</div><div class="btns">${Array.isArray(UPR.lm[ED.lamp])?'<button class="btn" id="lOrig" type="button">Původní poloha</button>':''}<button class="btn warn" id="lDel" type="button">Smazat lampu</button></div></div>`}
  {const nl=Object.values(UPR.lm).filter(q=>q&&q.del).length,nf=UPR.fd.length;if(nl||nf)h+=`<div class="sec">${nl?`<div class="row"><label>Smazané lampy: ${nl}</label><button class="btn sm" id="lRes" type="button">Obnovit</button></div>`:''}${nf?`<div class="row"><label>Upravené/smazané ploty z mapy: ${nf}</label><button class="btn sm" id="fRes2" type="button">Obnovit původní</button></div>`:''}</div>`}
  if(UPR.st.length)h+=`<div class="sec"><div class="row"><label>Smazané stromy: ${UPR.st.length}</label><button class="btn sm" id="tRes" type="button">Obnovit všechny</button></div></div>`;
  return h}
function bindObj(){const on=(id,ev,f)=>{const el=$(id);if(el)el.addEventListener(ev,f)};
  document.querySelectorAll('.pal [data-k]').forEach(el=>el.onclick=()=>{const k=el.dataset.k;ED.obj=null;ED.tree=null;ED.line=null;
    if(k==='schody')startDraw('schody – klikej od začátku k cíli, každý další bod = zalomení',pts=>{snap();const o={id:'o'+Date.now().toString(36),k,p:pts.map(q=>[q[0],q[1],0])};UPR.o.push(o);updateObject(o);buildCollision();changed();selectObj(o);toast('Nastav výšky bodů (v panelu nebo v Editaci tahem)',3500)});
    else if(OBJ_KINDS[k].line)startDraw('plot',pts=>{snap();const o={id:'o'+Date.now().toString(36),k,p:pts,st:'latky'};UPR.o.push(o);updateObject(o);buildCollision();changed();selectObj(o)});
    else{ED.place=ED.place===k?null:k;ED.draw=null;render()}});
  document.querySelectorAll('[data-mod]').forEach(el=>el.onclick=()=>{ED.place='model';ED.placeModel=el.dataset.mod;render()});
  on('fObj','change',e=>{const f=e.target.files[0];if(!f)return;if(f.size>2e6){toast('Model je moc velký (max. 2 MB)');return}
    const rd=new FileReader();rd.onload=()=>{const txt=rd.result.split('\n').filter(l=>/^(v|f)\s/.test(l)).join('\n');try{parseOBJ(txt)}catch(err){toast('Soubor se nepodařilo přečíst');return}
      snap();const id='m'+Date.now().toString(36);UPR.mod[id]={n:f.name.replace(/\.obj$/i,''),d:txt};changed();ED.place='model';ED.placeModel=id;render();toast('Model načten – klikni do mapy')};rd.readAsText(f)});
  const o=ED.obj;
  if(o&&!o.osm){document.querySelectorAll('[data-ok]').forEach(el=>el.onchange=()=>setObj(el.dataset.ok,+el.value>0?+el.value:null));
    on('oSt','change',e=>setObj('st',e.target.value));on('oC','change',e=>setObj('c',e.target.value));
    on('oSst','change',e=>setObj('st',e.target.value));on('oN','change',e=>setObj('n',clamp(Math.round(+e.target.value||3),2,6)));on('oCr','change',e=>setObj('cr',e.target.value));
    on('oAuto1','click',()=>setObj('auto',null));on('oAuto0','click',()=>setObj('auto',0));on('oAc','change',e=>setObj('ac',e.target.value));
    document.querySelectorAll('[data-sh]').forEach(el=>el.onchange=()=>{const v=+el.value;if(el.value===''||isNaN(v))return;snap();o.p[+el.dataset.sh][2]=r2(v);updateObject(o);buildCollision();changed();overlay();renderPanel()});
    on('oZr','change',e=>setObj('zr',e.target.value==='n'?null:e.target.value));on('oZt','change',e=>setObj('zt',e.target.value));on('oZh','change',e=>setObj('zh',+e.target.value>0?r2(+e.target.value):null));on('oZc','change',e=>setObj('zc',e.target.value));
    on('oRot','input',e=>{o.rot=+e.target.value;const m=objMeshes.get(o.id);if(m)m.rotation.y=o.rot*Math.PI/180;overlay()});
    on('oRot','change',e=>{snap();o.rot=+e.target.value;buildCollision();changed()});
    on('oDv','click',delVertex);on('oDel','click',delObj);
    on('oX','change',e=>setObj('x',r1(+e.target.value)));on('oZ','change',e=>setObj('z',r1(+e.target.value)));
    on('oDup','click',()=>{snap();const c=JSON.parse(JSON.stringify(o));c.id='o'+Date.now().toString(36);c.x=r1(c.x+2);c.z=r1(c.z+2);UPR.o.push(c);updateObject(c);buildCollision();changed();selectObj(c)})}
  on('tDel','click',()=>{snap();UPR.st.push(treeKey(ED.tree));delete UPR.tm[treeKey(ED.tree)];ED.tree=null;buildTrees();changed();render()});
  const tSet=(x,z)=>{snap();UPR.tm[treeKey(ED.tree)]=[r1(x),r1(z)];buildTrees();changed();render()};
  on('tX','change',e=>tSet(+e.target.value,treePos(ED.tree)[1]));on('tZ','change',e=>tSet(treePos(ED.tree)[0],+e.target.value));
  on('tOrig','click',()=>{snap();delete UPR.tm[treeKey(ED.tree)];buildTrees();changed();render()});
  const lSet=(x,z)=>{snap();UPR.lm[ED.lamp]=[r1(x),r1(z)];buildLamps();changed();render()};
  on('lX','change',e=>lSet(+e.target.value,lampPos(ED.lamp)[1]));on('lZ','change',e=>lSet(lampPos(ED.lamp)[0],+e.target.value));
  on('lOrig','click',()=>{snap();delete UPR.lm[ED.lamp];buildLamps();changed();render()});on('lDel','click',delLamp);
  on('lRes','click',()=>{snap();for(const k of Object.keys(UPR.lm))if(UPR.lm[k]&&UPR.lm[k].del)delete UPR.lm[k];buildLamps();changed();render()});
  on('fRes2','click',()=>{if(!confirm('Vrátit všechny ploty z mapy do původního stavu? Převzaté kopie zůstanou jako vlastní ploty – smaž je zvlášť.'))return;snap();UPR.fd=[];buildObjects();buildCollision();changed();render()});
  on('oOsm','click',()=>{const c=osmToOwn(ED.obj);selectObj(c);toast('Plot převzat – teď ho můžeš upravit')});
  on('oOsmDel','click',()=>{snap();UPR.fd.push(ED.obj.id);ED.obj=null;buildObjects();buildCollision();changed();render()});
  on('tRes','click',()=>{snap();UPR.st=[];buildTrees();changed();render()})}

/* ===================== SOUBOR ===================== */
function panelSoubor(){const nb=Object.keys(UPR.b).length,no=UPR.o.length,nr=Object.keys(UPR.r).length+UPR.nr.length,nc=Object.keys(UPR.cesty).length;
  return `<div class="sec"><h2>Přehled úprav</h2><div class="info">Domy: ${nb} · silnice: ${nr} · cesty k domům: ${nc} · objekty: ${no} · smazané stromy: ${UPR.st.length}</div>
  <div class="note">Rozdělané změny se průběžně drží v tomto prohlížeči. Hra je uvidí až po <b>Uložit změny</b> (vpravo nahoře) – pak se načtou na každém počítači i mobilu.</div>
  <div class="btns"><button class="btn pri" id="sSave" type="button">Uložit změny</button><button class="btn" id="sDiscard" type="button">Zahodit neuložené změny</button></div></div>
  <div class="sec"><h2>Záloha do souboru</h2><div class="btns"><button class="btn" id="sDown" type="button">Stáhnout zálohu (${STRANA_N})</button></div>
  <div class="note">Záložní kopie úprav. Načtením ze souboru se úpravy jen otevřou v editoru – do hry je dostaneš tlačítkem Uložit změny.</div>
  <div class="row"><label>Načíst ze souboru</label><input type="file" id="sUp" accept=".js,.json" style="width:150px"></div></div>
  <div class="sec"><h2>Vše zrušit</h2><div class="btns"><button class="btn warn" id="sClear" type="button">Smazat všechny úpravy</button></div><div class="note">Jde vrátit tlačítkem ↶ Zpět, dokud editor nezavřeš.</div></div>
  <div class="sec"><h2>Ovládání</h2><div class="note">Levé tlačítko + tažení: otáčení · pravé tlačítko nebo Shift + tažení: posun · kolečko: přiblížení · Ctrl+Z: zpět · Esc: zrušit kreslení. Na dotykovém displeji: jeden prst otáčí, dva prsty posun a přiblížení.</div></div>`}
function bindSoubor(){$('sSave').onclick=saveAll;$('sDiscard').onclick=()=>{if(!isDirty()){toast('Nic neuloženého není');return}if(!confirm('Zahodit všechny neuložené změny a vrátit uložený stav?'))return;
    try{localStorage.removeItem(UPR_KEY)}catch(e){}removeEventListener('beforeunload',onLeave);location.reload()};
  $('sDown').onclick=()=>{saveUpr();const blob=new Blob(['/* Úpravy mapy z editoru (Mikulášská obchůzka Lidečko) */\nwindow.UPRAVY='+JSON.stringify(UPR)+';\n'],{type:'text/javascript'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=window.STRANA&&STRANA!=='polnak'?'upravy_'+STRANA+'.js':'upravy.js';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
  $('sUp').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let t=rd.result.trim();const i=t.indexOf('{');t=t.slice(i).replace(/;\s*$/,'');
    let u;try{u=JSON.parse(t)}catch(err){toast('Soubor se nepodařilo přečíst');return}snap();for(const k of Object.keys(UPR))delete UPR[k];Object.assign(UPR,normUpr(u));
    ED.b=null;ED.line=null;ED.obj=null;buildWorld();changed();render();toast('Úpravy načteny')};rd.readAsText(f)};
  $('sClear').onclick=()=>{if(!confirm('Opravdu smazat všechny úpravy mapy?'))return;snap();for(const k of Object.keys(UPR))delete UPR[k];Object.assign(UPR,normUpr({}));ED.b=null;ED.line=null;ED.obj=null;buildWorld();changed();render()}}

/* ===================== PANEL ===================== */
function hint(){const h=$('hint');let t='';
  if(ED.draw)t=`Kreslíš: ${ED.draw.what} – klikej body (${ED.draw.pts.length}). Hotovo: dvojklik / Enter · Zrušit: Esc <button class="btn sm" id="hOk" type="button">Hotovo</button> <button class="btn sm" id="hNo" type="button">Zrušit</button>`;
  else if(ED.placeRo)t=`Klikni na střechu vybraného domu, kam dát: ${esc(ROOF_EL[ED.placeRo].n)} · Esc zruší`;
  else if(ED.moveH&&ED.b)t='Táhni budovu myší na nové místo · Esc ukončí';
  else if(GZ.on)t=GZ.sel?`${GZ.sel.t}: táhni šipku – ${GZ.sel.ax.map(a=>GZN[a]).join(' / ')} · jiný bod: klikni na něj`:(ED.b||ED.obj?'Editace tahem: klikni na bod (rohy, výška, hřeben, okna, dveře, objekt)':'Editace tahem: vyber dům nebo objekt');
  else if(ED.place)t=`Klikni do mapy, kam dát: ${esc(OBJ_KINDS[ED.place].n)} · Esc zruší`;
  h.innerHTML=t;h.classList.toggle('hide',!t);const ok=$('hOk'),no=$('hNo');if(ok)ok.onclick=finishDraw;if(no)no.onclick=()=>{ED.draw=null;render()}}
function renderPanel(){const t=ED.tab,bd=$('body'),st=bd.scrollTop;bd.innerHTML=t==='dum'?panelDum():t==='cesty'?panelCesty():t==='obj'?panelObj():panelSoubor();
  (t==='dum'?bindDum:t==='cesty'?bindCesty:t==='obj'?bindObj:bindSoubor)();bd.scrollTop=st;
  if(ED.scrollTo){const d=bd.querySelector(`[data-k="${ED.scrollTo}"]`);ED.scrollTo=null;if(d)d.scrollIntoView({block:'start'})}}
function render(){renderPanel();overlay();hint()}
$('tabs').addEventListener('click',e=>{const t=e.target.dataset.t;if(!t)return;ED.tab=t;ED.placeRo=null;ED.moveH=false;ED.part=null;ED.line=null;ED.draw=null;ED.place=null;ED.vi=-1;
  if(t!=='obj'){ED.obj=null;ED.tree=null;ED.lamp=null}if(t!=='cesty')ED.road=null;
  if(t==='dum'&&ED.b){}else if(t!=='dum'&&ED.b){ED.b=null;ED.wall=null;buildHouses(null)}
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));render()});
$('toggle').onclick=()=>$('panel').classList.toggle('min');
$('bFold').onclick=()=>{OPEN.clear();saveOpen();renderPanel()};
$('bUndo').onclick=doUndo;$('bSave').onclick=saveAll;
$('bGz').onclick=gzToggle;
$('bDay').onclick=()=>{day=!day;setDay(day,day?0.0035:0.006);$('bDay').textContent=day?'Noc':'Den'};
if(isTouch&&innerWidth<700)$('panel').classList.add('min');

/* ===================== SMYČKA ===================== */
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  const sp=orbit.dist*.9*dt;if(keys.has('w'))pan(0,sp/(orbit.dist*.0016));if(keys.has('s'))pan(0,-sp/(orbit.dist*.0016));if(keys.has('a'))pan(sp/(orbit.dist*.0016),0);if(keys.has('d'))pan(-sp/(orbit.dist*.0016),0);
  camUpd();scaleHandles();renderer.render(scene,camera)}
$('loading').remove();render();status();if(EDDB.draft)toast('Načten neuložený koncept z tohoto prohlížeče',3500);requestAnimationFrame(loop);
window.__ed={ED,orbit,UPR,saveAll,isDirty,pickHouse,findHouses,selectRoad,click,render,renderPanel,refreshHouse,OPEN,GZ,gzPoints,selectObj,ov};
