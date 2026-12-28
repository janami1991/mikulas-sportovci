/* Hra Jízda – povolání hasič (pro děti, skoro bez textů, řeč obrázků z ikony.js):
   1. na hasičské stanici se svítící helma → potvrzení obrázkem → panáček se převlékne za hasiče, 2. nasedne do cisterny a čeká na výjezd,
   3. požár domu / hořící nehoda / auto v příkopu (šipka nad autem a modrá trasa vedou na místo), 4. zpátky na stanici: auto se opraví a připíšou se body, pak zase chvíli klid.
   Body: 1–3 hvězdy podle rychlosti (10 za hvězdu) + 10 za návrat; pamatuje si je prohlížeč. Načítá se po zasah.js a před jizda.js. */
'use strict';
const MISE=(()=>{const O={},HY=Math.hypot,rn=(a,b)=>a+Math.random()*(b-a),C=ZASAH.CAS,Z=ZASAH.POZ,GX=ZASAH.GX,gar=ZASAH.gar,PI=Math.PI;
/* ---------- body ---------- */
let body=0;try{body=+localStorage.getItem('jizda-body')||0;localStorage.removeItem('jizda-konto')}catch(e){}
O.body=()=>body;O.pridej=n=>{body+=n;try{localStorage.setItem('jizda-body',body)}catch(e){}return body};
/* ---------- stav: prace = je hasič, faze = klid | vyjezd | zpet ---------- */
let prace=false,faze='klid',m=null,V=[],L=[],R=null,tm=12,T=null,tT=0,pocet=0;O.m=()=>m;O.lano=()=>R;O.vraky=()=>V;O.prace=()=>prace;O.faze=()=>faze;O.cas=t=>{if(t!==undefined)tm=t;return tm};
const vAute=()=>P.vuz&&P.vuz===C.v,HR=[8.5];
const hvezd=()=>{const q=clamp(1-Math.max(0,m.t-20)/m.lim,0,1);return q>.45?3:q>.1?2:1},HV=n=>[0,1,2].map(i=>i<n?'hvezda':'hvezda0');
const cil=()=>{if(m){if(m.a&&Z.a===m.a)return{x:m.a.x,z:m.a.z,y:m.a.top+(m.a.auto?2.4:m.a.rh+3),i:m.a.auto?'autohori':'dumhori'};if(m.v)return{x:m.v.x,z:m.v.z,y:m.v.y+3.4,i:'lano'};return null}
  if(prace&&faze==='zpet'){const g=gar(HR[0]);return{x:g[0],z:g[1],y:groundH(g[0],g[1])+5.5,i:'stanice'}}return null};O.cil=cil;
/* ---------- obrázky ve světě a na mapě ---------- */
const TX={},obrazek=n=>{if(TX[n])return TX[n];const c=document.createElement('canvas');c.width=c.height=192;const t=new THREE.CanvasTexture(c),q=TX[n]={t,im:null},im=new Image();im.onload=()=>{q.im=im;const x=c.getContext('2d');x.clearRect(0,0,192,192);x.beginPath();x.arc(96,96,86,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=12;x.strokeStyle='#e2362b';x.stroke();x.drawImage(im,34,34,124,124);t.needsUpdate=true};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124" viewBox="0 0 48 48">${IK[n]}</svg>`);return q};
const znak=()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false}));s.renderOrder=20;s.visible=false;scene.add(s);return s},Z1=znak(),Z2=znak();
const ukaz=(s,i,x,y,z,v)=>{const o=obrazek(i);if(s.material.map!==o.t){s.material.map=o.t;s.material.needsUpdate=true}const d=HY(camera.position.x-x,camera.position.y-y,camera.position.z-z),k=Math.max(v,d*.062);s.position.set(x,y+Math.sin(performance.now()/330)*.18+k*.3,z);s.scale.set(k,k,1);s.visible=true};
/* velká šipka pod okénkem ukazuje, kam jet (jako navigace) */
const SIP=(()=>{const d=document.createElement('div');d.id='sipka';d.innerHTML=ik('nahoruY',64);document.body.appendChild(d);return d})();let sf=0;
/* místo na stanici, kde se člověk převlékne */
const SAT=(()=>{const u=[GX.o[1],-GX.o[0]];for(const d of[4.5,6.5,9])for(const l of[-6,6,-8,8,-4,4,-11,11]){const g=gar(d),x=g[0]+u[0]*l,z=g[1]+u[1]*l,q={x,z};pushOut(q,1);if(HY(q.x-x,q.z-z)<.02&&!insideAny(x,z,1.2)&&!PROVOZ.voz(x,z))return[x,z]}return gar(6)})();O.satna=SAT;
const KRUH=(()=>{const g=new THREE.RingGeometry(1.15,1.5,40);g.rotateX(-PI/2);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffc928,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));o.position.set(SAT[0],groundH(SAT[0],SAT[1])+.06,SAT[1]);o.renderOrder=2;scene.add(o);return o})();
/* ---------- karta: chceš být hasič? ---------- */
const KA=(()=>{const d=document.createElement('div');d.id='prace';d.className='hide';d.innerHTML='<div class="kr"><div class="ob"></div><div class="tl"><button type="button" class="ano" aria-label="Ano"></button><button type="button" class="neb" aria-label="Ne"></button></div></div>';document.body.appendChild(d);const[a,n]=d.querySelectorAll('button');a.innerHTML=ik('ok',84);n.innerHTML=ik('ne',84);
  for(const[b,v]of[[a,true],[n,false]])b.addEventListener('click',e=>{e.preventDefault();O.volba(v)});return d})();let karta=false,pryc=false;
O.karta=()=>karta;const otevri=()=>{if(karta||pryc)return;karta=true;KA.querySelector('.ob').innerHTML=prace?ik('hasic',120)+ik('vpravoY',44)+ik('civil',104):ik('hasic',150)+ik('cisterna',132);KA.classList.remove('hide');JZH.dotNul()};
O.volba=v=>{if(!karta)return;karta=false;pryc=true;KA.classList.add('hide');if(v)zamestnej(!prace)};
function tresky(n,c){for(let i=0;i<n;i++){const a=rn(0,6.28),r=rn(.5,3);JZH.PRC.add(P.x+Math.sin(a)*.3,P.y+rn(.3,1.9),P.z+Math.cos(a)*.3,Math.sin(a)*r,rn(1,4),Math.cos(a)*r,rn(.7,1.3),.28,.08,1,c||[[1,.8,.2],[1,.35,.2],[1,1,1]][i%3],4)}}
function zamestnej(z){prace=z;JZH.oblec(z);tresky(46);if(z){faze='klid';tm=rn(12,18);obr(vAute()?['hasic','ok']:['hasic','vpravo','cisterna'],3400)}else{if(m)O.zrus();faze='klid';obr(['civil','ok'],2200);if(!P.vuz&&HY(C.v.x-GX.x,C.v.z-GX.z)>25)Z2.visible=false}}
O.zamestnej=zamestnej;
/* ---------- místo nehody: kraj silnice a volný příkop vedle ---------- */
function misto(){const E=ZASAH.hrany;for(let k=0;k<260;k++){const e=E[Math.floor(Math.random()*E.length)],s=rn(14,e.L-14),d=Math.random()<.5?1:-1,p=PROVOZ.at(e,s,d),r=HY(p[0]-P.x,p[1]-P.z);if(r<(k>160?140:230)||r>(k>160?1500:950))continue;const ux=p[2],uz=p[3],nx=-uz,nz=ux;   /* n = vpravo od směru jízdy */
    const o=e.w/2+rn(4.4,7),x=p[0]+nx*o,z=p[1]+nz*o;let ok=Math.abs(groundH(x,z)-groundH(p[0],p[1]))<2.6&&!insideAny(x,z,3.2)&&SVET.les(Math.floor((x-SVET.X0)/10),Math.floor((z-SVET.Z0)/10))<4;
    /* cesta z příkopu na silnici musí být volná i pro táhnutí kousek dopředu */for(let i=0;i<=9&&ok;i++)for(const f of[-3,0,3,7]){const a=p[0]+nx*(o*i/9)+ux*f,b=p[1]+nz*(o*i/9)+uz*f,q={x:a,z:b};pushOut(q,1.1);if(HY(q.x-a,q.z-b)>.02||inWater(a,b,1)||i>6&&PROVOZ.voz(a,b)){ok=false;break}}
    if(!ok||VOZY.some(v=>HY(v.x-p[0],v.z-p[1])<16))continue;const t=ZASAH.trasa(C.v.x,C.v.z,p[0],p[1]);if(!t||t.L>2600)continue;return{e,x,z,p,ux,uz,nx,nz,L:t.L}}return null}
const TYP=['hatch','kombi','sedan','lift','suv','starsi'];
function vrak(x,z,f,rany){const v=new Vuz('auto',PROVOZ.model('auto',CAR_COL[Math.floor(Math.random()*CAR_COL.length)],TYP[Math.floor(Math.random()*TYP.length)]),x,z,f);v.vrak=true;v.spi=true;const s=Math.sin(v.face),c=Math.cos(v.face);for(const[a,b,sila]of rany){v.zasT=0;/* a = vpředu(1)/vzadu(-1), b = bok */NEHODY.zasah(v,v.x+s*v.d.len/2*a+c*b,v.z+c*v.d.len/2*a-s*b,-s*a,-c*a,sila,'auto')}V.push(v);return v}
function clovek(x,z,k){const q={x,z};pushOut(q,.35);const g=PROVOZ.postava(k);g.position.set(q.x,groundH(q.x,q.z),q.z);scene.add(g);L.push(g)}
/* ---------- nový výjezd ---------- */
const POP={dum:['maj','dumhori'],auto:['maj','autohori'],nehoda:['maj','autohori','prikop'],vypros:['maj','prikop']};
O.nova=typ=>{if(m)return m;let a=Z.a;const hotovo=q=>{m=q;faze='vyjezd';tT=0;obr(POP[m.typ],3600,'#b3201a');return m};
  if(a&&!a.auto||!a&&typ==='dum'){a=a||ZASAH.zapal();if(!a)return null;const t=ZASAH.trasa(C.v.x,C.v.z,a.x,a.z),l=t?t.L:600;return hotovo({typ:'dum',a,lim:70+l/8,t:0})}
  if(a&&a.auto){const t=ZASAH.trasa(C.v.x,C.v.z,a.x,a.z);return hotovo({typ:'auto',a,lim:70+(t?t.L:600)/8,t:0})}
  const w=misto();if(!w)return null;const f0=Math.atan2(w.ux,w.uz);uklid(true);
  if(typ==='nehoda'){/* jedno auto u kraje silnice hoří, druhé skončilo v příkopu */const o=Math.max(.6,w.e.w/2-1.15),x=w.p[0]+w.nx*o-w.ux*7,z=w.p[1]+w.nz*o-w.uz*7,h=vrak(x,z,f0+rn(-.25,.35),[[1,rn(-.4,.4),rn(11,14)]]),v=vrak(w.x,w.z,f0+rn(.5,1.1),[[1,rn(-.5,.5),rn(8,12)],[-1,rn(-.5,.5),rn(5,8)]]);
    clovek(x-w.ux*9+w.nx*2.2,z-w.uz*9+w.nz*2.2,'m');clovek(x-w.ux*10+w.nx*3.2,z-w.uz*10+w.nz*3.2,'z');return hotovo({typ,a:ZASAH.vznit(h,.4,true),v,h,lim:130+w.L/8,t:0})}
  const v=vrak(w.x,w.z,f0+(Math.random()<.5?1:-1)*rn(.5,1.2)+(Math.random()<.25?PI:0),[[1,rn(-.5,.5),rn(4,8)]]);clovek(w.p[0]+w.nx*(w.e.w/2+1)-w.ux*5,w.p[1]+w.nz*(w.e.w/2+1)-w.uz*5,Math.random()<.5?'m':'z');return hotovo({typ:'vypros',v,lim:95+w.L/8,t:0})};
function uklid(hned){R=null;lanoKresli();for(const v of V.slice()){if(P.vuz===v)continue;if(hned||HY(v.x-P.x,v.z-P.z)>70&&!ZASAH.zaber(v.x,v.z)||HY(v.x-P.x,v.z-P.z)>420){if(Z.a&&Z.a.auto===v)continue;PROVOZ.zrus(v);V.splice(V.indexOf(v),1)}}if(!V.length||hned){for(const g of L)scene.remove(g);L.length=0}}
/* hotovo: hvězdy a domů na stanici */
function splneno(){const n=hvezd();pocet++;O.pridej(n*10);obr([...HV(n),'=+'+n*10],4200,'#1d7a34');tresky(40);m=null;T=null;R=null;tT=0;faze='zpet'}
O.zrus=()=>{if(!m)return;m=null;T=null;R=null;lanoKresli();faze='klid';tm=rn(25,40)};
/* oheň skončil: ok = uhašený, a.hr = hasil hráč; vrací true, když už k tomu dal vzkaz */
O.oheN=(a,ok)=>{if(m&&m.a===a){if(ok&&a.hr){if(m.v){m.a=null;tT=0;obr(['uhaseno','ok','lano','prikop'],3800,'#1d7a34');return true}splneno();return true}if(m.v&&V.includes(m.v)){m.a=null;return true}O.zrus();return false}
  if(ok&&a.hr){O.pridej(10);obr(['uhaseno','hvezda','=+10'],3000,'#1d7a34');return true}return false};
/* návrat na stanici: oprava a body */
let tz=0;function stanice(dt){tz-=dt;if(tz>0||!vAute()||m)return;tz=.3;const v=C.v,g=gar(HR[0]);if(HY(v.x-g[0],v.z-g[1])>9&&HY(v.x-GX.x,v.z-GX.z)>7||Math.abs(v.v)>3.2)return;const zp=faze==='zpet',zn=NEHODY.oprav(v);if(!zp&&!zn)return;v.vF=false;
  if(zp){faze='klid';tm=rn(40,75);T=null;O.pridej(10);v.u.maj.set(false);obr(['stanice',zn?'klic':null,'ok','hvezda','=+10'],4200,'#1d7a34')}else obr(['cisterna','klic','ok'],2600,'#1d7a34');for(let i=0;i<40;i++)JZH.PRC.add(v.x+rn(-2,2),v.y+rn(1,3.4),v.z+rn(-2,2),rn(-2,2),rn(1,4),rn(-2,2),rn(.8,1.5),.3,.1,1,[[1,.8,.2],[.3,.8,1],[1,1,1]][i%3],3)}
/* ---------- lano ---------- */
const konce=v=>{const s=Math.sin(v.face),c=Math.cos(v.face),l=v.d.len/2-.05;return[[v.x+s*l,v.z+c*l,1],[v.x-s*l,v.z-c*l,-1]]};
const nejb=(v,w)=>{let b=null;for(const a of konce(v))for(const q of konce(w)){const d=HY(a[0]-q[0],a[1]-q[1]);if(!b||d<b[0])b=[d,a[2],q[2]]}return b};
const dosah=()=>{if(!vAute()||!m||!m.v||m.a&&Z.a===m.a)return null;const b=nejb(C.v,m.v);return b[0]<11?b:null};
/* F (tlačítko) u auta v příkopu = zapnout nebo odepnout lano */
O.akce=()=>{if(!vAute())return false;if(R){R=null;lanoKresli();return true}const b=dosah();if(!b)return false;if(Math.abs(C.v.v)>3){obr(['stop'],1200);return true}R={v:m.v,a:b[1],b:b[2],l:clamp(b[0],3.2,9)};C.v.vF=false;obr(['lano','ok','pomalu'],2600);return true};
O.popis=()=>R||dosah()?'lano':null;
let LM=null;function lanoKresli(){if(!R){if(LM)LM.visible=false;return}if(!LM){const g=new THREE.CylinderGeometry(.045,.045,1,6);g.rotateX(PI/2);LM=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xe8b71c}));LM.frustumCulled=false;scene.add(LM)}
  const A=konce(C.v)[R.a>0?0:1],B=konce(R.v)[R.b>0?0:1],ya=C.v.y+.75,yb=R.v.y+.45,l=HY(B[0]-A[0],yb-ya,B[1]-A[1])||1;LM.visible=true;LM.position.set((A[0]+B[0])/2,(ya+yb)/2,(A[1]+B[1])/2);LM.rotation.set(-Math.atan2(yb-ya,HY(B[0]-A[0],B[1]-A[1])),Math.atan2(B[0]-A[0],B[1]-A[1]),0,'YXZ');LM.scale.set(1,1,l)}
function tah(dt){if(!R)return;const v=C.v,w=R.v;if(!VOZY.includes(w)||!vAute()){R=null;lanoKresli();return}const A=konce(v)[R.a>0?0:1],B=konce(w)[R.b>0?0:1],dx=A[0]-B[0],dz=A[1]-B[1],d=HY(dx,dz);
  if(d>R.l+6){R=null;lanoKresli();obr(['lano','ne','pomalu'],2600);return}
  if(d>R.l){/* vrak jde za hákem jako vlečka, hasičské auto to brzdí */const k=(d-R.l)/d,hx=B[0]+dx*k,hz=B[1]+dz*k,cx=hx-w.x,cz=hz-w.z,l=HY(cx,cz)||1,h=w.d.len/2;let q={x:hx-cx/l*h,z:hz-cz/l*h};const x0=q.x,z0=q.z;pushOut(q,.8);const f=Math.atan2(cx,cz)+(R.b>0?0:PI);w.face+=Math.atan2(Math.sin(f-w.face),Math.cos(f-w.face))*Math.min(1,dt*14);w.x=q.x;w.z=q.z;w.vx=w.vz=w.v=0;w.usad();const od=PROVOZ.voz(w.x,w.z)?.5:1.5,br=Math.max(0,1-od*dt);v.vx*=br;v.vz*=br;
    if(HY(q.x-x0,q.z-z0)>.05){v.vx*=.9;v.vz*=.9}if(Math.random()<dt*14&&!PROVOZ.voz(w.x,w.z))JZH.PRC.add(w.x+rn(-.8,.8),w.y+.2,w.z+rn(-.8,.8),rn(-.4,.4),.6,rn(-.4,.4),1.4,.4,1.9,.28,LETO?[.5,.42,.3]:[.93,.95,1])}
  lanoKresli();if(m&&m.v===w&&PROVOZ.voz(w.x,w.z)&&konce(w).every(p=>PROVOZ.voz(p[0],p[1])||HY(p[0]-w.x,p[1]-w.z)<w.d.len*.2)){R=null;lanoKresli();splneno()}}
/* ---------- okénko nahoře (jen obrázky a metry) ---------- */
const box=(()=>{const d=document.createElement('div');d.id='vyjezd';document.body.appendChild(d);return d})();let hT=0,hH='';
function okno(dt){hT-=dt;if(hT>0)return;hT=.2;let h='';if(prace&&(vAute()||m||faze==='zpet')&&!(P.vuz&&!vAute())){const c=cil(),v=C.v,d=c?HY(c.x-v.x,c.z-v.z):0,km=T&&T.L>d?T.L:d,D=c?'='+(d<45?'✓':km<950?Math.round(km/10)*10+' m':(km/1000).toFixed(1).replace('.',',')+' km'):null;
    h=m?obrL([...POP[m.typ].slice(1),D],34)+'<span class="hv">'+obrL(HV(hvezd()),24)+'</span>':faze==='zpet'?obrL(['stanice',D],36):obrL(['hasic','hvezda','='+body],30)}
  const tr=m?'v':faze==='zpet'?'z':'';if(h!==hH||box.className!==tr){hH=h;box.innerHTML=h;box.className=tr;box.style.display=h?'flex':'none'}}
/* rada dole: co zmáčknout */
O.rada=()=>{if(!vAute())return'';if(R)return obrL(['pomalu',isTouch?'plyn':'#W'],38);if(!m)return'';if(m.a&&Z.a===m.a)return HY(m.a.x-C.v.x,m.a.z-C.v.z)<44+m.a.R?obrL(isTouch?['prst','voda']:['mysP','ohen','mys','voda'],38):'';if(m.v)return dosah()?obrL([isTouch?'prst':'#F','lano'],38):HY(m.v.x-C.v.x,m.v.z-C.v.z)<45?obrL(['cisterna','vpravo','prikop'],38):'';return''};
/* ---------- mapa: trasa a cíl ---------- */
O.mapa=(x,q,W,dp)=>{const kresli=(n,px,pz,r)=>{let p=q(px,pz);if(W){const d=HY(p[0]-W/2,p[1]-W/2),e=W/2-r-2;if(d>e)p=[W/2+(p[0]-W/2)/d*e,W/2+(p[1]-W/2)/d*e]}const o=obrazek(n);x.beginPath();x.arc(p[0],p[1],r,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2.5*dp;x.strokeStyle='#e2362b';x.stroke();if(o.im)x.drawImage(o.im,p[0]-r*.74,p[1]-r*.74,r*1.48,r*1.48)};
  const c=cil();if(c&&prace&&T&&T.length>1&&(vAute()||!W)){x.beginPath();let i0=0,bd=1e9;for(let i=0;i<T.length;i++){const d=HY(T[i][0]-C.v.x,T[i][1]-C.v.z);if(d<bd){bd=d;i0=i}}for(let i=i0;i<T.length;i+=2){const p=q(T[i][0],T[i][1]);i===i0?x.moveTo(...p):x.lineTo(...p)}x.lineTo(...q(c.x,c.z));x.lineCap=x.lineJoin='round';x.lineWidth=(W?9:5)*dp;x.strokeStyle='#fff';x.stroke();x.lineWidth=(W?6:3)*dp;x.strokeStyle='#1f7bff';x.stroke()}
  if(!prace&&(!W||HY(SAT[0]-P.x,SAT[1]-P.z)<700))kresli('helma',SAT[0],SAT[1],(W?17:13)*dp);if(c&&prace)kresli(c.i,c.x,c.z,(W?20:14)*dp)};
/* ---------- každý snímek ---------- */
const VEN=7.6;let vy=0,tu=0;O.upd=dt=>{const je=C.st==='hrac',v=C.v;okno(dt);tah(dt);tu-=dt;if(tu<0){tu=1;if(!m)uklid(false)}
  /* šatna */const ds=HY(SAT[0]-P.x,SAT[1]-P.z),pes=!P.vuz&&!P.pad;if(pryc&&(pes?ds>4.5:!vAute()||HY(v.x-GX.x,v.z-GX.z)>50))pryc=false;if(pes&&ds<1.7||!prace&&vAute()&&HY(v.x-GX.x,v.z-GX.z)<45&&Math.abs(v.v)<6)otevri();if(karta)JZH.stuj=.25;
  KRUH.visible=prace?pes&&ds<45&&!m:ds<160;if(KRUH.visible){KRUH.scale.setScalar(1+.08*Math.sin(performance.now()/260));if(!karta&&ds>(prace?4.5:1))ukaz(Z2,prace?'civil':'helma',SAT[0],groundH(SAT[0],SAT[1])+2.1,SAT[1],1.5);else Z2.visible=false}else Z2.visible=false;
  /* cisterna hasičovi sama vyjede před vrata */if(prace&&!P.vuz&&C.st==='doma'){const d=(v.x-GX.x)*GX.o[0]+(v.z-GX.z)*GX.o[1],n=gar(d+4.4);if(d<VEN&&HY(P.x-n[0],P.z-n[1])>2.6){vy=Math.min(2.6,vy+dt*1.5,Math.sqrt(2*1.3*(VEN-d))+.08);const p=gar(d+vy*dt);v.x=p[0];v.z=p[1];v.face=GX.f;v.v=vy;v.usad();v.kresli(dt)}else{vy=0;v.v=0;v.vx=v.vz=0}}
  /* znak nad cílem, pěšímu hasiči nad cisternou */const c=prace?cil():null;if(prace&&pes&&!vAute()&&HY(v.x-P.x,v.z-P.z)>1)ukaz(Z1,'cisterna',v.x,v.y+4.2,v.z,1.6);else if(c&&vAute())ukaz(Z1,c.i,c.x,c.y,c.z,2.2);else Z1.visible=false;
  /* šipka */if(c&&vAute()&&HY(c.x-v.x,c.z-v.z)>30){let X=c.x,Zz=c.z;if(T&&T.length>1){let i0=0,bd=1e9;for(let i=0;i<T.length;i++){const d=HY(T[i][0]-v.x,T[i][1]-v.z);if(d<bd){bd=d;i0=i}}let i=i0,l=0;while(i<T.length-1&&l<16+Math.abs(v.v)*.9){l+=HY(T[i+1][0]-T[i][0],T[i+1][1]-T[i][1]);i++}if(i<T.length-1){X=T[i][0];Zz=T[i][1]}}const f=v.face-Math.atan2(X-v.x,Zz-v.z);sf+=Math.atan2(Math.sin(f-sf),Math.cos(f-sf))*Math.min(1,dt*7);SIP.style.display='block';SIP.firstChild.style.transform=`rotate(${(sf*180/PI).toFixed(0)}deg)`}else SIP.style.display='none';
  const t=performance.now()/1000;L.forEach((g,i)=>{const u=g.userData;if(HY(g.position.x-P.x,g.position.z-P.z)>170)return;g.rotation.y=Math.atan2(P.x-g.position.x,P.z-g.position.z);const mav=m&&i===0&&HY(g.position.x-P.x,g.position.z-P.z)<120;u.armR.rotation.x=mav?-2.75+Math.sin(t*7)*.35:0;u.armR.rotation.z=mav?.25*Math.sin(t*7):0;if(MODELY.pose)MODELY.pose(g,null)});
  stanice(dt);if(prace&&vAute()&&faze==='klid'&&!m){tm-=dt;if(tm<0){tm=8;const r=Math.random();O.nova(pocet===0?'dum':r<.38?'dum':r<.7?'nehoda':'vypros')}}
  if(!je&&m)O.zrus();if(!je&&faze==='zpet')faze='klid';
  if(m){m.t+=dt;if(m.v&&!VOZY.includes(m.v)||!m.v&&m.a&&Z.a!==m.a){O.zrus();return}}
  if(m||faze==='zpet'){tT-=dt;if(tT<0){tT=1.5;const c=cil();T=c&&vAute()?ZASAH.trasa(v.x,v.z,c.x,c.z):null}}};
return O})();
