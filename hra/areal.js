/* AREÁL POD ČERTOVÝMI SKALAMI: penzion (č. p. 466, dřív motorest), čerpací stanice, altán, zahrádka a parkoviště.
   Načítá se po pamatky.js a před svet.js, doplňuje PAM. Tvar podle fotek uživatele (26. 12. 2026), panoramatu mapy.cz (6/2023),
   cestamipromen.cz a ortofota ČÚZK; půdorysy z OSM, výšky odhad z fotek. Nápisy jsou obecné, bez log. Souřadnice = Jízda, v obchůzce posun PAM.posun(). */
(()=>{const O=PAM,{face,posun}=O._,col=c=>new THREE.Color(c),PEN=116523040,KRI=9974661,PUM=116523081,STR=764158796,ALT=116523470,MOJ=new Set([PEN,KRI,PUM,STR,ALT]);
const jeK=O.jeK;O.je=b=>jeK(b)||MOJ.has(b.id)&&!!posun();
O.volna=b=>(b.id===STR||b.id===ALT)&&!!posun();   /* přístřešek a altán: průchozí, kolizi mají jen sloupy */
/* místní soustava: počátek, u a v v metrech */
const osa=(ox,oz,ux,uz,vx,vz,Y)=>{const p=posun();ox+=p[0];oz+=p[1];return{Y,W:(u,v,y)=>[ox+ux*u+vx*v,Y+y,oz+uz*u+vz*v],D:(u,v,y)=>[ux*u+vx*v,y||0,uz*u+vz*v],P:(u,v)=>[ox+ux*u+vx*v,oz+uz*u+vz*v],ry:Math.atan2(ux,uz)}};
const PX=(Y)=>osa(-208.1,-874.1,-.471,.8821,.8821,.471,Y),SH=Y=>osa(-244.2,-795,-.5454,.8382,-.8407,-.5415,Y);
/* sada kreslicích pomůcek nad jednou soustavou */
function dilna(F){const{W,D,ry}=F,gz=GB(),gr=GB(),gs=GB(),T=[],SK=col(JZ?0x33444c:0xffc470),BI=col(0xf2f2ee),TMS=col(0x23282c);
  const S={gz,gr,gs,T,box:(G,u,v,y,su,sv,sy,c)=>{const w=W(u,v,y);gbPrim(G,'box',w[0],w[1],w[2],sv,sy,su,ry,0,c)},
   q:(G,P,n,c)=>face(G,P.map(p=>W(p[0],p[1],p[2])),D(n[0],n[1],n[2]),c),
   zed:(a,b,y0,y1,n,c)=>S.q(gz,[[a[0],a[1],y0],[b[0],b[1],y0],[b[0],b[1],y1],[a[0],a[1],y1]],[n[0],n[1],0],c),
   /* okno / dveře: u,v střed v ploše, n ven (jen osy), šířka, výška, spodek; kr = počet křídel, zs = zasvítí */
   okno:(u,v,n,w,h,y,o)=>{o=o||{};const t=[n[1]?1:0,n[0]?1:0],at=(s,d)=>[u+t[0]*s+n[0]*d,v+t[1]*s+n[1]*d],b=(G,s,yy,sw,sh,d,sd,c)=>{const p=at(s,d);S.box(G,p[0],p[1],yy,t[0]?sw:sd,t[0]?sd:sw,sh,c)},c=o.c||BI,f=o.f||.07,k=o.kr||1;
     const A=at(-w/2,.03),B=at(w/2,.03);S.q(o.tma?gr:gs,[[A[0],A[1],y],[B[0],B[1],y],[B[0],B[1],y+h],[A[0],A[1],y+h]],[n[0],n[1],0],o.tma?TMS:o.sk||SK);
     for(let i=0;i<=k;i++)b(gr,-w/2+w*i/k,y+h/2,i&&i<k?f*1.3:f,h,.05,.06,c);b(gr,0,y+f/2,w,f,.05,.06,c);b(gr,0,y+h-f/2,w,f,.05,.06,c);
     if(o.pl)for(const[s0,s1,y0,y1]of o.pl)b(gr,(s0+s1)/2,(y0+y1)/2,s1-s0,y1-y0,.05,.05,c);
     if(o.par!==0)b(gr,0,y-.04,w+.12,.06,.09,.18,o.pc||col(0xb9bbbd))},
   text:(s,u,v,n,y,w,h,c,o)=>{o=o||{};const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(32,Math.round(1024*h/w));const x=cv.getContext('2d');if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,1024,cv.height)}x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';let fs=cv.height*(o.k||.8);x.font=(o.b||'bold')+' '+fs+'px Arial,sans-serif';const m=x.measureText(s).width;if(m>990){fs*=990/m;x.font=(o.b||'bold')+' '+fs+'px Arial,sans-serif'}x.fillText(s,512,cv.height*.53);
     const t=new THREE.CanvasTexture(cv);t.anisotropy=8;const M=new THREE.Mesh(new THREE.PlaneGeometry(w,h),o.sv?new THREE.MeshBasicMaterial({map:t}):new THREE.MeshLambertMaterial({map:t,transparent:!o.bg,alphaTest:o.bg?0:.05,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));const p=W(u+n[0]*(o.d||.03),v+n[1]*(o.d||.03),y),d=D(n[0],n[1]);M.position.set(...p);M.rotation.y=Math.atan2(d[0],d[2]);T.push(M)},
   /* tyč mezi dvěma body */tyc:(a,b,s,c,G)=>{const A=W(...a),B=W(...b),dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);gbPrim(G||gr,'box',(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,s,s,L,Math.atan2(dx,dz),-Math.asin(dy/L),c)},
   hotovo:()=>{const g=new THREE.Group(),add=(G,m,h)=>{if(!G.p.length)return;const M=gbMesh(G,m);M.castShadow=M.receiveShadow=true;if(h)M.userData.houses=true;g.add(M)};add(gz,MAT.house,1);add(gr,MAT.vc);if(gs.p.length)g.add(gbMesh(gs,JZ?new THREE.MeshPhongMaterial({vertexColors:true,specular:0x8fa3b0,shininess:90,side:THREE.DoubleSide}):new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));for(const m of T)g.add(m);return g}};return S}

O._.dilna=dilna;   /* pomůcky i pro ulice.js */
/* ===================== PENZION ===================== */
function penzion(b){const p0=PX(0).P(18,-5.5),Y=gy(p0[0],p0[1])-.15,F=PX(Y),S=dilna(F),{gz,gr,box,q,zed,okno,text,tyc}=S,D=3;
  const BI=col(0xf0eee8),SE=col(0xd3d3d2),SO=col(0x7b7e82),CE=col(0x953a31),CE2=col(0x7d2f28),DR=col(0xb06f38),DRT=col(0x8d5527),KOV=col(0x9aa1a7),SCH=col(0xb8b2a8),OK2=col(0x7a2f26);
  const LU=44.1,LV=13.6,vm=LV/2,SK=.72,E0=5.25,ro=v=>E0+(Math.min(v,LV-v)+.8)*SK,HR=ro(vm),PO=1.2,U0=25.5,U1=42.2,HD=8;
  const NW=[0,-1],SEn=[0,1],NEn=[-1,0],SW=[1,0];
  /* stěny: šedý sokl, nad ním bílá */
  for(const[v,n]of[[0,NW],[LV,SEn]]){zed([0,v],[LU,v],PO,ro(0)-.05,n,BI);q(gz,[[U0,v,ro(0)-.05],[U1,v,ro(0)-.05],[U1,v,HD],[U0,v,HD]],[n[0],n[1],0],SE);zed([-.0,v+n[1]*.05],[LU,v+n[1]*.05],-D,PO,n,SO);q(gz,[[0,v,PO],[LU,v,PO],[LU,v+n[1]*.05,PO],[0,v+n[1]*.05,PO]],[0,0,1],SO)}
  for(const[u,n]of[[0,NEn],[LU,SW]]){zed([u,0],[u,LV],PO,ro(0)-.05,n,BI);q(gz,[[u,0,ro(0)-.05],[u,LV,ro(0)-.05],[u,vm,HR-.1]],[n[0],0,0],BI);zed([u+n[0]*.05,-.05],[u+n[0]*.05,LV+.05],-D,PO,n,SO);q(gz,[[u,0,PO],[u,LV,PO],[u+n[0]*.05,LV,PO],[u+n[0]*.05,0,PO]],[0,0,1],SO)}
  /* hlavní střecha s vikýři po obou stranách; na štítech dřevěná prkna */
  const ZA=-.9,ZB=LU+.9;for(const s of[0,1]){const V=v=>s?LV-v:v,n=[0,s?1:-1];
    for(const[a,c,v0]of[[ZA,U0,-.8],[U0,U1,0],[U1,ZB,-.8]])q(gz,[[a,V(v0),ro(v0)],[c,V(v0),ro(v0)],[c,V(vm),HR],[a,V(vm),HR]],[0,n[1]*.5,1],CE);
    for(const[a,c]of[[ZA,U0],[U1,ZB]]){q(gr,[[a,V(-.8),E0-.22],[c,V(-.8),E0-.22],[c,V(-.8),E0+.02],[a,V(-.8),E0+.02]],[0,n[1],0],DR);q(gr,[[a,V(-.8),E0-.2],[c,V(-.8),E0-.2],[c,V(0),E0-.2],[a,V(0),E0-.2]],[0,0,-1],DRT);box(gr,(a+c)/2,V(-.9),E0+.02,c-a,.14,.12,OK2)}
    /* vikýř */const yv=v=>HD+.12+(v+.7)*.33,ve=vm-.05;q(gz,[[U0-.35,V(-.7),yv(-.7)],[U1+.35,V(-.7),yv(-.7)],[U1+.35,V(ve),yv(ve)],[U0-.35,V(ve),yv(ve)]],[0,n[1]*.3,1],CE);
    q(gr,[[U0-.35,V(-.7),HD-.12],[U1+.35,V(-.7),HD-.12],[U1+.35,V(-.7),HD+.14],[U0-.35,V(-.7),HD+.14]],[0,n[1],0],DR);q(gr,[[U0-.35,V(-.7),HD-.1],[U1+.35,V(-.7),HD-.1],[U1+.35,V(0),HD-.1],[U0-.35,V(0),HD-.1]],[0,0,-1],DRT);box(gr,(U0+U1)/2,V(-.8),HD+.14,U1-U0+.7,.14,.12,OK2);
    for(const[u,nu]of[[U0,-1],[U1,1]]){q(gz,[[u,V(0),ro(0)-.1],[u,V(0),yv(0)],[u,V(vm),yv(vm)],[u,V(vm),HR-.1]],[nu,0,0],SE);q(gr,[[u+nu*.35,V(-.7),yv(-.7)-.24],[u+nu*.35,V(-.7),yv(-.7)],[u+nu*.35,V(ve),yv(ve)],[u+nu*.35,V(ve),yv(ve)-.24]],[nu,0,0],CE2)}
    /* štítová prkna */for(const[u,nu]of[[ZA,-1],[ZB,1]]){q(gr,[[u,V(-.8),ro(-.8)-.42],[u,V(-.8),ro(-.8)],[u,V(vm),HR],[u,V(vm),HR-.42]],[nu,0,0],DR);const w=u-nu*.9;q(gr,[[u,V(-.8),ro(-.8)-.2],[u,V(vm),HR-.2],[w,V(vm),HR-.2],[w,V(-.8),ro(-.8)-.2]],[0,0,-1],DRT)}
    /* svody */for(const u of[.25,U0-.3,LU-.3])box(gr,u,V(-.1),E0/2-1.2,.1,.1,E0+2.2,OK2)}
  box(gr,LU/2,vm,HR+.04,LU+1.8,.28,.12,CE2);
  for(const u of[6,15,29,38])box(gr,u,vm+(u%2?1.2:-1),HR-.2,.3,.3,1,OK2);
  /* ---- prosklený štít restaurace (tvar písmene A) ---- */
  const UC=18.05,AH=11.1,AK=1.386,VF=-4.8,VO=-5.9,d1=7.25,ay=d=>AH-AK*Math.abs(d),IN=.62,iy=d=>AH-IN-AK*Math.abs(d),id=y=>(AH-IN-y)/AK;
  for(const s of[-1,1]){q(gz,[[UC,VO,AH],[UC,vm,AH],[UC+s*d1,vm,ay(d1)],[UC+s*d1,VO,ay(d1)]],[s,0,.7],CE);q(gr,[[UC,VO,AH],[UC+s*d1,VO,ay(d1)],[UC+s*(d1-.1),VO,ay(d1)-IN],[UC,VO,AH-IN*1.3]],[0,-1,0],DR);
    q(gr,[[UC,VO,AH-.3],[UC+s*d1,VO,ay(d1)-.3],[UC+s*d1,0,ay(d1)-.3],[UC,0,AH-.3]],[-s,0,-.7],DRT);q(gr,[[UC+s*d1,VO,ay(d1)],[UC+s*d1,VO,ay(d1)-.32],[UC+s*d1,0,ay(d1)-.32],[UC+s*d1,0,ay(d1)]],[s,0,0],DR);box(gr,UC+s*(d1+.06),(VO)/2,ay(d1)-.02,.14,-VO,.12,OK2);
    zed([UC+s*6.05,VF],[UC+s*6.05,0],-D,2.6,[s,0],SO)}
  box(gr,UC,(VO+vm)/2,AH+.03,.3,vm-VO,.12,CE2);
  zed([UC-6.05,VF],[UC+6.05,VF],-D,1.85,NW,SO);const st=(y0,y1,c,G,v)=>q(G,[[UC-id(y0),v,y0],[UC+id(y0),v,y0],[UC+id(y1),v,y1],[UC-id(y1),v,y1]],[0,-1,0],c);st(1.85,2.4,BI,gz,VF-.02);q(gz,[[UC-id(6.8),VF-.02,6.8],[UC+id(6.8),VF-.02,6.8],[UC,VF-.02,AH-IN]],[0,-1,0],BI);
  st(2.4,6.8,JZ?col(0x26343b):col(0xffb457),S.gs,VF-.03);const RA=col(0x2b2320);
  for(const y of[2.42,4.75,6.78]){const w=id(y);tyc([UC-w,VF-.06,y],[UC+w,VF-.06,y],.09,RA)}for(const d of[-5.4,-3.85,-2.31,-.77,.77,2.31,3.85,5.4]){const t=Math.min(6.8,iy(d));if(t>2.5)tyc([UC+d,VF-.06,2.4],[UC+d,VF-.06,t],.08,RA)}for(const s of[-1,1])tyc([UC+s*id(2.4),VF-.05,2.4],[UC+s*id(6.8),VF-.05,6.8],.1,RA);
  text('ČERTOVY SKÁLY',UC,VF-.03,NW,7.75,2.6,.42,'#3a3634');text('penzion',UC,VF-.03,NW,8.25,1.2,.34,'#3a3634',{b:'italic'});
  /* ---- čelo do silnice: okna, dveře, schodiště ---- */
  for(const u of[1.5,3,4.5,5.9])okno(u,0,NW,.75,.8,3.5);for(const u of[4.6,6.7,8.8,10.9]){const v=2.3,y=ro(v)+.05,a=Math.atan(SK),w=F.W(u,v,y),d=F.D(0,-1);gbPrim(gr,'box',w[0],w[1],w[2],.85,.07,1.25,Math.atan2(d[0],d[2]),a,col(0xd8dadb));gbPrim(S.gs,'box',w[0],w[1]+.03,w[2],.66,.07,1.03,Math.atan2(d[0],d[2]),a,JZ?col(0x9fb6c4):col(0xffd08a))}
  const vik=(v,n)=>{okno(28,v,n,2.7,1.45,6,{kr:2});for(const u of[31.7,34.6,37.4,40.3])okno(u,v,n,1.25,1.45,6);for(const u of[34.6,37.4,40.3])okno(u,v,n,1.25,1.4,2.95);okno(28,v,n,2.6,1.3,2.95,{kr:3})};vik(0,NW);vik(LV,SEn);okno(31.7,LV,SEn,1.25,1.4,2.95);
  for(const u of[2.6,28.4,35,38,41])okno(u,-.05,NW,1.1,.75,.25);for(const u of[28,31.5,35,38.5,41.5])okno(u,LV+.05,SEn,1.1,1.2,-.6);
  const TRI=[];for(const[u,dw]of[[8.6,2],[31.4,2]]){okno(u,0,NW,dw,2.35,1.85,{kr:2,par:0,c:col(0xe9eaea)});box(gr,u,-.75,4.55,2.6,1.4,.1,col(0x6b7077));box(gz,u,-.9,.4,2.8,1.8,2.85,SCH);
    for(let i=0;i<9;i++){const v=-1.8-.31*(i+.5),y=1.82-.2*(i+1);box(gz,u,v,y-1,2.5,.31,2,SCH)}for(const s of[-1,1]){const x=u+s*1.28;tyc([x,-.1,2.85],[x,-1.8,2.85],.05,KOV);tyc([x,-1.8,2.85],[x,-4.6,1.05],.05,KOV);for(let i=0;i<13;i++){const v=-.1-i*.375,t=v>-1.8?2.85:2.85+(v+1.8)*.643;tyc([x,v,t-.95],[x,v,t],.025,KOV)}tyc([x,-.1,1.95],[x,-1.8,1.95],.03,KOV);tyc([x,-1.8,1.95],[x,-4.6,.15],.03,KOV)}TRI.push([u-1.35,u+1.35])}
  /* ---- štít k parkovišti (nápis) ---- */
  for(const v of[3.1,6.7,10.2])okno(LU,v,SW,1.5,1.45,6);for(const v of[3.7,6.4,9.1])okno(LU,v,SW,1.4,1.4,2.95);text('PENZION',LU,4.2,SW,5.2,4,.78,'#33353a');text('ČERTOVY SKÁLY',LU,8.7,SW,5.1,4.2,.5,'#33353a');
  {const d=doorOf(b),s=doorSill(b,d)-Y,A=F.P(LU,0),B2=F.P(LU,LV),v=((d.cp[0]-A[0])*(B2[0]-A[0])+(d.cp[1]-A[1])*(B2[1]-A[1]))/LV;okno(LU+.05,v,SW,1.7,2.15,s,{kr:2,par:0});box(gr,LU+.55,v,s+2.6,1.1,3,.14,DR);box(gr,LU+.55,v,s+2.72,1.2,3.1,.1,col(0x3b3e42))}
  /* ---- štít k zahrádce ---- */
  okno(0,8.6,NEn,1.7,1.5,6,{kr:2});okno(0,5.4,NEn,1,1.7,6);for(const v of[2.2,5,8,11])okno(0,v,NEn,.75,1,3.3);text('PENZION ČERTOVY SKÁLY',0,6.4,NEn,5.25,5.4,.5,'#33353a');okno(-.05,3.4,NEn,1.5,2.15,-1.05,{kr:2,par:0});box(gr,-.6,3.4,1.35,1.2,2.4,.14,DR);for(const v of[7,10.4])okno(-.05,v,NEn,1.7,1.5,-.5,{kr:2});
  /* ---- zadní křídlo ---- */
  {const a=12,c=24.1,v1=23.4,uc=UC,he=5.35,hr=9.9,k=(hr-he)/6.65;for(const[u,n]of[[a,NEn],[c,SW]]){zed([u,LV],[u,v1],PO,he+.45,n,BI);zed([u+n[0]*.05,LV],[u+n[0]*.05,v1],-D,PO,n,SO)}zed([a,v1],[c,v1],PO,he+.4,SEn,BI);q(gz,[[a,v1,he+.4],[c,v1,he+.4],[uc,v1,hr-.1]],[0,1,0],BI);zed([a,v1+.05],[c,v1+.05],-D,PO,SEn,SO);
    for(const s of[-1,1]){q(gz,[[uc,vm,hr],[uc,v1+.8,hr],[uc+s*6.65,v1+.8,he],[uc+s*6.65,vm,he]],[s*.6,0,1],CE);q(gr,[[uc,v1+.8,hr],[uc+s*6.65,v1+.8,he],[uc+s*6.65,v1+.8,he-.35],[uc,v1+.8,hr-.4]],[0,1,0],DR);q(gr,[[uc+s*6.65,LV,he],[uc+s*6.65,v1+.8,he],[uc+s*6.65,v1+.8,he-.22],[uc+s*6.65,LV,he-.22]],[s,0,0],DR);box(gr,uc+s*6.73,(LV+v1+.8)/2+.4,he,.14,v1-LV,.12,OK2)}box(gr,uc,(vm+v1)/2+.4,hr+.03,.28,v1-vm+.8,.12,CE2);
    for(const v of[16.2,20])for(const[u,n]of[[a,NEn],[c,SW]]){okno(u,v,n,1.4,1.3,2.95);okno(u+n[0]*.05,v,n,1.3,1.1,-.5)}for(const u of[14.4,18,21.7]){okno(u,v1,SEn,1.4,1.3,2.95);okno(u,v1+.05,SEn,1.3,1.1,-.5)}okno(uc,v1,SEn,1.3,1.2,6.2);
    box(gz,21.6,15.6,9.4,1.1,1.1,3.4,col(0xb7a183));box(gr,21.6,15.6,11.15,1.35,1.35,.14,col(0x6d6a66));box(gr,16,16.4,9.6,.45,.45,2.4,KOV)}
  O.pen={F,TRI};return S.hotovo()}

/* ===================== ČERPACÍ STANICE ===================== */
function obchod(b){const c=SH(0).P(6,3.5),Y=gy(c[0],c[1])+.12,F=SH(Y),S=dilna(F),{gz,gr,box,q,zed,okno,tyc}=S,D=2,LU=12.65,LV=7.02,ZD=col(0x74777a),SO=col(0xa8442b),SP=col(0xd59a84),ST=col(0x7a4636),LE=col(0xa03c2a),PD=col(0x5a4a40),K=[[0,0],[LU,0],[LU,LV],[0,LV]],N=[[0,-1],[1,0],[0,1],[-1,0]],HE=3,O1=1.15,YE=2.85,O2=.3,YM=3.55,HR=6.7,vm=LV/2;
  for(let i=0;i<4;i++){const a=K[i],d=K[(i+1)%4],n=N[i];zed(a,d,.55,3.36,n,ZD);const o=[n[0]*.05,n[1]*.05];{const t=[Math.sign(d[0]-a[0])*.05,Math.sign(d[1]-a[1])*.05];zed([a[0]+o[0]-t[0],a[1]+o[1]-t[1]],[d[0]+o[0]+t[0],d[1]+o[1]+t[1]],-D,.55,n,SO)};q(gz,[[a[0],a[1],.55],[d[0],d[1],.55],[d[0]+o[0],d[1]+o[1],.55],[a[0]+o[0],a[1]+o[1],.55]],[0,0,1],SO);
    /* spárování obkladu */for(const y of[.18,.36])tyc([a[0]+n[0]*.055,a[1]+n[1]*.055,y],[d[0]+n[0]*.055,d[1]+n[1]*.055,y],.012,SP)}
  /* střecha: obvodová stříška s mírnějším sklonem, nad ní sedlo se štíty */
  const R=(o,y)=>[[-o,-o,y],[LU+o,-o,y],[LU+o,LV+o,y],[-o,LV+o,y]],A=R(O1,YE),B2=R(-O2,YM);for(let i=0;i<4;i++){const j=(i+1)%4,n=N[i];q(gz,[A[i],A[j],B2[j],B2[i]],[n[0]*.4,n[1]*.4,1],ST);const m=[...A[i]],k=[...A[j]];q(gr,[m,k,[k[0],k[1],YE-.16],[m[0],m[1],YE-.16]],[n[0],n[1],0],LE);tyc([m[0]+n[0]*.08,m[1]+n[1]*.08,YE],[k[0]+n[0]*.08,k[1]+n[1]*.08,YE],.13,LE)}
  q(gr,R(O1,YE-.14),[0,0,-1],PD);const e=.15,vs=O2-.02;for(const s of[0,1]){const V=v=>s?LV-v:v;q(gz,[[O2-e-.35,V(vs),YM-.02],[LU-O2+e+.35,V(vs),YM-.02],[LU-O2+e+.35,vm,HR],[O2-e-.35,vm,HR]],[0,s?.8:-.8,1],ST);for(const[u,n]of[[O2-e-.35,-1],[LU-O2+e+.35,1]])q(gr,[[u,V(vs),YM-.02],[u,vm,HR],[u,vm,HR-.24],[u,V(vs),YM-.24]],[n,0,0],LE)}
  for(const[u,n]of[[O2,-1],[LU-O2,1]]){q(gz,[[u,O2,YM],[u,LV-O2,YM],[u,vm,HR-.12]],[n,0,0],ZD);tyc([u+n*.04,O2,YM+.12],[u+n*.04,LV-O2,YM+.12],.2,LE);okno(u,vm,[n,0],.75,1.15,4.25,{tma:n>0,par:0})}tyc([-.2,vm,HR+.03],[LU+.2,vm,HR+.03],.14,LE);tyc([1.2,vm,HR],[1.2,vm,HR+1.6],.03,col(0x8a8f94));tyc([LU-1,vm,HR],[LU-1,vm,HR+1.6],.03,col(0x8a8f94));
  /* zadní stěna (k potoku): šest oken podle fotky */const pc=col(0x8d5442);for(const[u,w,k]of[[11.15,.85,1],[8.5,.75,1],[6.15,1.9,2],[3.65,1.5,2],[1.95,.4,1],[.6,.35,1]])okno(u,0,[0,-1],w,1.2,1.5,{kr:k,pc});
  /* štít k penzionu: dveře a klimatizace */okno(-.05,2.7,[-1,0],.95,2.1,.05,{par:0,sk:col(0xf0f0ec)});for(const v of[1.6,4.4]){box(gr,-.25,v,2.25,.35,.85,.6,col(0xe4e5e2));box(gr,-.44,v-.1,2.25,.02,.5,.5,col(0x3a3e42))}
  /* štít k silnici od Lidečka: dvoje bílé dveře WC */for(const v of[1,2.9])okno(LU+.05,v,[1,0],.9,2.05,.05,{par:0,sk:col(0xf0f0ec)});
  /* vchod a výlohy pod přístřeškem */okno(10.4,LV,[0,1],2.6,1.9,.65,{kr:3});okno(6.9,LV+.05,[0,1],2,2.35,.05,{kr:2,par:0});okno(3.4,LV,[0,1],2.6,1.9,.65,{kr:3});S.text('OBCHOD  •  KÁVA',6.9,LV,[0,1],2.72,3.2,.32,'#ffffff',{bg:'#b3271e',d:.09});
  box(gr,5.2,LV+.55,.5,1,.7,1,col(0x4d5358));box(gr,9.2,LV+.4,.45,.5,.5,.85,col(0xb3271e));
  /* venkovní posezení u jižního štítu: ohrádka z panelů a laťek, stoly s lavicemi, složený slunečník */
  {const HN=col(0x5b3a26),PN=col(0xdfe3e4),U=LU+1.6;for(const[a,d]of[[[U,LV+1.2],[U+3.6,LV+1.2]],[[U+3.6,LV+1.2],[U+3.6,2.4]]]){const n=4;for(let i=0;i<n;i++){const f=(i+.5)/n,l=Math.hypot(d[0]-a[0],d[1]-a[1])/n;box(gr,a[0]+(d[0]-a[0])*f,a[1]+(d[1]-a[1])*f,.35,a[1]===d[1]?l-.06:.06,a[1]===d[1]?.06:l-.06,.75,PN)}}
    for(let i=0;i<17;i++){box(gr,U+i*.21,1.1,.42,.12,.04,.85,HN)}tyc([U,1.14,.65],[U+3.6,1.14,.65],.06,HN);
    for(const[u,v]of[[U+1,2.6],[U+2.7,5],[U+.95,6.8]]){box(gr,u,v,.72,1.7,.75,.06,HN);for(const s of[-1,1]){box(gr,u,v+s*.68,.42,1.7,.26,.05,HN);box(gr,u+s*.6,v,.36,.08,1.4,.08,HN);box(gr,u+s*.6,v,.36,.1,.1,.72,HN)}}
    const sl=(u,v)=>{const w=F.W(u,v,0),CR=col(0xc02a22);gbPrim(gr,'cyl',w[0],w[1]+1.3,w[2],2*(.03),2.6,2*(.03),0,0,col(0xc9cdd0));gbPrim(gr,'cyl',w[0],w[1]+1.9,w[2],2*(.14),1.5,2*(.14),0,0,CR);gbPrim(gr,'cyl',w[0],w[1]+2.7,w[2],2*(.07),.25,2*(.07),0,0,CR)};sl(U+2.5,3)}
  return S.hotovo()}
/* přístřešek nad stojany */
const CA=[-257,-788.2],CB=[-268,-795.5],CD=[-252.2,-795.7];   /* rohy z OSM */
const KA=Y=>{const l=Math.hypot(CB[0]-CA[0],CB[1]-CA[1]),ux=(CB[0]-CA[0])/l,uz=(CB[1]-CA[1])/l;return osa(CA[0],CA[1],ux,uz,-uz,ux,Y)};   /* u = k silnici, v = k penzionu */
const SLO=[[4.3,1.7],[4.3,7.2],[10,1.7],[10,7.2]];
function strecha(b){const c=KA(0).P(7,4.4),Y=gy(c[0],c[1])+.05,F=KA(Y),S=dilna(F),{gz,gr,box,q,text,tyc}=S,U0=-.5,U1=13.7,V0=-.3,V1=9.3,H0=4.35,H1=5.35,BI=col(0xf4f4f2),RD=col(0xc8281f),SE=col(0x5c6268),LM=col(0xdfe1e0),LM2=col(0xc6c9c8),um=(U0+U1)/2,vm=(V0+V1)/2;
  const ok=[[[U0,V0],[U1,V0],[0,-1]],[[U1,V0],[U1,V1],[1,0]],[[U1,V1],[U0,V1],[0,1]],[[U0,V1],[U0,V0],[-1,0]]];
  for(const[a,d,n]of ok){const p=(y0,y1,c,e)=>q(gr,[[a[0]+n[0]*e,a[1]+n[1]*e,y0],[d[0]+n[0]*e,d[1]+n[1]*e,y0],[d[0]+n[0]*e,d[1]+n[1]*e,y1],[a[0]+n[0]*e,a[1]+n[1]*e,y1]],[n[0],n[1],0],c);p(H0,H1,BI,0);p(H0+.1,H0+.48,RD,.012);p(H0+.58,H0+.68,RD,.012)}
  q(gz,[[U0,V0,H1-.02],[U1,V0,H1-.02],[U1,V1,H1-.02],[U0,V1,H1-.02]],[0,0,1],col(0x8d9194));q(gr,[[U0,V0,H0],[U1,V0,H0],[U1,V1,H0],[U0,V1,H0]],[0,0,-1],LM);for(let v=V0+.3;v<V1;v+=.5)box(gr,um,v,H0-.01,U1-U0-.1,.05,.03,LM2);
  for(const[u,v]of[[2.6,2.8],[2.6,6.2],[7.2,2.8],[7.2,6.2],[11.6,2.8],[11.6,6.2]])box(S.gs,u,v,H0-.04,.9,.5,.05,JZ?col(0xf3f5f2):col(0xfff3d6));
  text('ČERPACÍ STANICE',11,V1,[0,1],H0+.62,4.6,.72,'#c8281f',{bg:'#f4f4f2',d:.03});text('ČERPACÍ STANICE',11,V0,[0,-1],H0+.62,4.6,.72,'#c8281f',{bg:'#f4f4f2',d:.03});text('ČERPACÍ STANICE',U1,vm,[1,0],H0+.62,4.6,.72,'#c8281f',{bg:'#f4f4f2',d:.03});
  for(const[u,v]of SLO)box(gr,u,v,H0/2-.4,.38,.38,H0+.8,SE);
  /* ostrůvky se stojany */for(const u of[4.3,10]){box(gz,u,4.45,.02,1.15,7,.3,col(0xa9a8a3));for(const v of[3.5,5.4]){box(gr,u,v,1.05,.62,1.05,1.8,col(0xdadcdc));box(gr,u,v,.4,.66,1.09,.42,RD);box(gr,u,v,1.99,.7,1.13,.12,col(0x3b4045));for(const s of[-1,1]){box(gr,u+s*.33,v,1.55,.03,.7,.42,col(0x20262b));box(S.gs,u+s*.35,v+.02,1.6,.02,.5,.14,JZ?col(0xb8d08a):col(0xd6f0a0));for(const k of[-.32,-.1,.12,.34]){box(gr,u+s*.36,v+k,1,.07,.07,.34,col(0x1d2023));tyc([u+s*.36,v+k,.85],[u+s*.42,v+k,.45],.025,col(0x1d2023))}}}box(gr,u,1.05,.55,.45,.45,.9,col(0x4d5358))}
  return S.hotovo()}
/* cenový totem, cihlová zídka, sloupy a túje u silnice */
const TOT=[-282.2,-779.6],ZID=[[-276.6,-790.2],[-281.4,-782.4]],TUJ=[[-271.6,-800.8,5.6,1],[-270.2,-802.9,4.3,.95],[-273.6,-797.4,2.4,1.1]];
function totem(g){const a=posun(),x=TOT[0]+a[0],z=TOT[1]+a[1],F=osa(TOT[0],TOT[1],-.5454,.8382,.8382,.5454,gy(x,z)),S=dilna(F),{gz,gr,box,text}=S,SE=col(0x5d6165),SE2=col(0x43474b),RD='#c8281f';   /* u = podél silnice k Lidečku */
  box(gz,0,0,.0,1.0,2.2,.5,col(0x9b958a));box(gr,0,0,2.45,.42,1.62,4.5,SE);box(gr,0,0,5.5,.46,1.68,1.6,col(0xf2f2f0));for(const y of[.95,1.95,2.65,3.15,3.62,4.09,4.56])for(const s of[-1,1])box(gr,s*.215,0,y,.012,1.62,.02,SE2);
  for(const s of[-1,1]){const n=[s,0],e=s*.235;text('ČERPACÍ',e,0,n,5.75,1.35,.34,RD,{bg:'#f2f2f0',d:.01});text('STANICE',e,0,n,5.42,1.35,.34,RD,{bg:'#f2f2f0',d:.01});box(gr,e,0,5.02,.02,1.4,.28,col(0xc8281f));
    [['Diesel','30.20'],['Natural 95','36.20'],['Diesel +','30.90'],['LPG','']].forEach(([m,c],i)=>{const y=4.33-i*.47,k=s;text(m,s*.215,-k*.38,n,y,.74,.3,'#e8eaec',{bg:'#4a4e52',d:.012,k:.6,b:'normal'});text(c||' ',s*.215,k*.4,n,y,.66,.34,'#eef4ff',{bg:'#1d2a55',d:.012,sv:1,k:.8})});text('WC  •  OBCHOD  •  KÁVA',s*.215,0,n,2.42,1.45,.3,'#e8eaec',{bg:'#4a4e52',d:.012,k:.55})}
  g.add(S.hotovo());const G=GB(),R2=GB(),l=Math.hypot(ZID[1][0]-ZID[0][0],ZID[1][1]-ZID[0][1]),ux=(ZID[1][0]-ZID[0][0])/l,uz=(ZID[1][1]-ZID[0][1])/l,ry=Math.atan2(ux,uz),n=Math.round(l/2.4),SV=col(0xd9d3c4),SP=col(0x8f897c);
  for(let i=0;i<n;i++){const f=(i+.5)/n*l,X=ZID[0][0]+a[0]+ux*f,Z=ZID[0][1]+a[1]+uz*f,y=gy(X,Z);gbPrim(G,'box',X,y+.65,Z,.28,1.9,l/n,ry,0,SV);gbPrim(R2,'box',X,y+1.63,Z,.36,.07,l/n,ry,0,col(0x8b8478));for(let k=0;k<13;k++)for(const s of[-1,1])gbPrim(R2,'box',X+uz*s*.142,y+.05+k*.12,Z-ux*s*.142,.006,.012,l/n,ry,0,SP)}
  /* túje: úzké sloupy ze zelených vrstev */
  const rn=GFX.rng(9);for(const[tx,tz,h,r]of TUJ){const X=tx+a[0],Z=tz+a[1],y=gy(X,Z),m=26;for(let i=0;i<m;i++){const f=i/m,rr=r*Math.pow(Math.sin(Math.PI*Math.min(1,.18+f*.82)),.8),c=col(LETO?0x3f6a2c:0x3a5a34).offsetHSL(0,0,(rn()-.5)*.06);for(let k=0;k<5;k++){const an=rn()*6.28,q=rr*.45*rn();gbPrim(R2,'cone',X+Math.sin(an)*q,y+.35+f*h,Z+Math.cos(an)*q,2*(rr*.62),h*.16,2*(rr*.62),an,(rn()-.5)*.3,!LETO&&rn()<.3?col(0xe6edf5):c)}}}
  for(const[Q,m]of[[G,MAT.house],[R2,MAT.vc]]){const M=gbMesh(Q,m);M.castShadow=M.receiveShadow=true;g.add(M)}}

/* ===================== ALTÁN, KIOSEK, ZAHRÁDKA ===================== */
const AL=[-188.3,-895.4],AR=8.4,STO=[],SLU=[];   /* střed a poloměr z ortofota */
const POL={T:[[-211.5,-888.7],[-207.5,-895.6],[-204.2,-893.5],[-200,-886],[-194,-880],[-191.2,-875],[-194.2,-868.6],[-196.9,-867.1],[-208.9,-873.5],[-215,-877],[-219.5,-871.5],[-224.6,-872.2],[-220.5,-877.8]],
 P:[[-283.5,-768.6],[-280.6,-776.6],[-266.6,-797.2],[-268.3,-803.8],[-255.4,-824],[-250.6,-833],[-257.2,-843.6],[-251.4,-847.4],[-238.4,-838.6],[-230,-834.6],[-217,-827.7],[-215.5,-825.6],[-217.6,-817],[-221.2,-806],[-229,-796],[-239.6,-783.2],[-255.8,-773.4],[-268,-770]],
 D:[[-217,-828.9],[-215.5,-825.6],[-208,-826.4],[-200.5,-833],[-197.6,-841],[-205.5,-845.3],[-208.6,-844.4]],
 S:[[-226.8,-898.6],[-234.5,-903.4],[-242.8,-909.5],[-248.4,-918],[-249,-929],[-246.8,-941.5],[-242.4,-941],[-237,-928.4],[-228.6,-917.6],[-220.6,-906.8]],
 L:[[-217,-827.7],[-230,-834.6],[-238.4,-838.6],[-241.5,-843.5],[-227.6,-871.4],[-219.5,-871.5],[-215,-877],[-208.9,-873.5],[-205.5,-872],[-215,-850]],
 Z:[[-239.5,-903.2],[-255.2,-903.4],[-270.2,-880],[-257,-868.4]]};   /* T terasa, P + D parkoviště, S parkoviště přes silnici, Z záhon, L trávník před penzionem */
function altan(b){const a=posun(),X=AL[0]+a[0],Z=AL[1]+a[1],Y=gy(X,Z)+.08,F=osa(AL[0],AL[1],1,0,0,1,Y),S=dilna(F),{gz,gr,box,q,tyc}=S,DR=col(0x5a3f2c),DT=col(0x6e4f38),ST=col(0x7c4a34),RZ=col(0x8a4a30),P=(r,i,y)=>[Math.cos((i+.5)*Math.PI/4)*r,Math.sin((i+.5)*Math.PI/4)*r,y];
  for(let i=0;i<8;i++){const m=(i+1)*Math.PI/4,n=[Math.cos(m),Math.sin(m)];q(gz,[P(AR+.9,i,2.25),P(AR+.9,i+1,2.25),P(4.9,i+1,4.05),P(4.9,i,4.05)],[n[0]*.4,n[1]*.4,1],ST);q(gr,[P(AR+.9,i,2.05),P(AR+.9,i+1,2.05),P(AR+.9,i+1,2.27),P(AR+.9,i,2.27)],[n[0],n[1],0],DR);
    for(const r of[AR,5.1]){const p=P(r,i,0);tyc([p[0],p[1],-.6],[p[0],p[1],r===AR?2.5:4],.17,DR)}tyc(P(AR,i,2.42),P(AR,i+1,2.42),.14,DR);tyc(P(5,i,3.95),P(5,i+1,3.95),.14,DR);
    /* nedokrytý střed: jen krov */tyc(P(4.9,i,4.05),[0,0,5.9],.09,RZ);tyc(P(3.3,i,4.67),P(3.3,i+1,4.67),.06,RZ);tyc(P(1.7,i,5.27),P(1.7,i+1,5.27),.06,RZ);
    /* zábradlí s laťkami, dva vchody */if(i!==3&&i!==5){const A=P(AR,i,0),B=P(AR,i+1,0);tyc([A[0],A[1],1],[B[0],B[1],1],.09,DT);tyc([A[0],A[1],.35],[B[0],B[1],.35],.07,DT);for(let k=1;k<24;k++){const f=k/24;box(gr,A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,.62,.06,.06,.8,DT)}}
    if(i%2){const p=P(6.7,i+.5,0);box(gr,p[0],p[1],.74,1.5,.8,.06,DT);for(const s of[-1,1])box(gr,p[0],p[1]+s*.7,.44,1.5,.28,.05,DT);box(gr,p[0],p[1],.36,.12,1.2,.7,DT)}}
  const FL=[];for(let i=0;i<8;i++)FL.push(P(AR+.2,i,.0));for(let i=0;i<8;i++)q(gr,[FL[i],FL[(i+1)%8],[0,0,0]],[0,0,1],LETO?col(0xa59a88):col(0xb9bcc0));
  const g=new THREE.Group();g.add(S.hotovo());zahradka(g);return g}
function zahradka(g){const a=posun(),G=GB(),DR=col(0x6a4a33),ST=col(0x7c4a34),TB=col(0x2f3236),ZI=col(0x55524e),FI=col(0x4a2733),rn=GFX.rng(5);
  /* dřevěný kiosek u chodníku */{const X=-212.8+a[0],Z=-892.8+a[1],y=gy(X,Z),r=Math.atan2(-.471,.8821);const B=(u,v,yy,su,sv,sy,c,rz)=>{const w=[X+Math.sin(r)*u+Math.cos(r)*v,Z+Math.cos(r)*u-Math.sin(r)*v];gbPrim(G,'box',w[0],y+yy,w[1],sv,sy,su,r,0,c,rz||0)};for(let k=0;k<6;k++)for(const s of[-1,1]){B(0,s*1.2,.25+k*.24,3.2,.05,.2,DR);B(s*1.6,0,.25+k*.24,.05,2.4,.2,DR)}for(const s of[-1,1])for(const t of[-1,1])B(s*1.58,t*1.18,1.15,.12,.12,2.4,DR);for(const t of[-1,1])B(0,t*.8,2.6,3.9,1.75,.07,LETO?ST:col(SN(0x7c4a34)),-t*.32)}
  /* kovové stolky, židle a složené slunečníky */STO.length=SLU.length=0;const L=[[-209.8,-884.4],[-206.2,-888.6],[-203.2,-884.4],[-206.4,-880.6],[-202.6,-879.8],[-199.2,-881.6],[-198.6,-876.8],[-195.4,-878],[-195,-873.4],[-211.6,-880.6],[-207.8,-877],[-203.6,-875.4]];
  for(const[x,z]of L){const X=x+a[0],Z=z+a[1],y=gy(X,Z)+.05;STO.push([X,Z]);gbPrim(G,'cyl',X,y+.72,Z,2*(.42),.04,2*(.42),0,0,TB);gbPrim(G,'cyl',X,y+.36,Z,2*(.04),.72,2*(.04),0,0,ZI);gbPrim(G,'cyl',X,y+.02,Z,2*(.24),.03,2*(.24),0,0,ZI);const r0=rn()*6;for(let i=0;i<4;i++){const an=r0+i*1.57+(rn()-.5)*.3,cx=X+Math.sin(an)*.82,cz=Z+Math.cos(an)*.82,sx=Math.sin(an),cz2=Math.cos(an);gbPrim(G,'box',cx,y+.45,cz,.42,.035,.42,an,0,TB);gbPrim(G,'box',cx+sx*.2,y+.7,cz+cz2*.2,.42,.42,.03,an,0,TB);for(const s of[-1,1])for(const t of[-1,1])gbPrim(G,'box',cx+cz2*s*.18+sx*t*.18,y+.22,cz-sx*s*.18+cz2*t*.18,.025,.45,.025,an,0,ZI)}}
  for(const[x,z]of[[-208,-886.4],[-204.6,-882.4],[-200.8,-879],[-196.8,-875.6],[-209.6,-878.6]]){const X=x+a[0],Z=z+a[1],y=gy(X,Z);SLU.push([X,Z]);gbPrim(G,'cyl',X,y+1.4,Z,2*(.03),2.8,2*(.03),0,0,ZI);gbPrim(G,'cyl',X,y+1.95,Z,2*(.15),1.6,2*(.15),0,0,FI);gbPrim(G,'cone',X,y+2.85,Z,2*(.12),.35,2*(.12),0,0,FI);gbPrim(G,'cyl',X,y+.06,Z,2*(.3),.1,2*(.3),0,0,ZI)}
  const m=gbMesh(G,MAT.vc);m.castShadow=m.receiveShadow=true;g.add(m)}

/* ===================== ZPEVNĚNÉ PLOCHY ===================== */
const vP=(k,x,z)=>{const p=posun();return p&&inPoly(x-p[0],z-p[1],POL[k])};
O.dlazba=(x,z)=>{const p=posun();if(!p)return false;const X=x-p[0],Z=z-p[1];if(X<-285||X>-178||Z<-942||Z>-766)return false;for(const k of['T','P','D','S','Z'])if(inPoly(X,Z,POL[k]))return true;return Math.hypot(X-AL[0],Z-AL[1])<AR+.6};
/* ořez mnohoúhelníku čtvercem */
function orez(P,x0,z0,x1,z1){for(const[a,s,c]of[[0,1,x0],[0,-1,-x1],[1,1,z0],[1,-1,-z1]]){const R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=p[a]*s-c,dq=q[a]*s-c;if(dp>=0)R.push(p);if(dp>=0!==dq>=0){const t=dp/(dp-dq);R.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}P=R;if(P.length<3)return null}return P}
const smp=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),h=(a,b)=>hashT(a*7919+b*104729),u=x-i,v=z-j;return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
function plochy(){const a=posun(),g=new THREE.Group(),tex=(f)=>{const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},zr=(x,n,l0,l1,r)=>{for(let i=0;i<n;i++){const k=l0+Math.floor(Math.random()*(l1-l0));x.fillStyle=`rgba(${k},${k},${k},.5)`;x.fillRect(Math.random()*256,Math.random()*256,r,r)}};
  const asf=tex(x=>{x.fillStyle='#d2d2d2';x.fillRect(0,0,256,256);zr(x,5200,150,255,2);x.strokeStyle='rgba(90,90,90,.55)';x.lineWidth=1.1;for(let i=0;i<3;i++){x.beginPath();let px=Math.random()*256,py=Math.random()*256;x.moveTo(px,py);for(let k=0;k<9;k++){px+=(Math.random()-.4)*34;py+=(Math.random()-.5)*34;x.lineTo(px,py)}x.stroke()}}),
   dla=tex(x=>{x.fillStyle='#8f8b84';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const k=205+Math.random()*45|0;x.fillStyle=`rgb(${k},${k-3},${k-9})`;x.fillRect(i*64+(j%2)*32+1.5,j*32+1.5,61,29)}zr(x,1600,170,250,2)}),
   tra=tex(x=>{x.fillStyle='#cfcfcf';x.fillRect(0,0,256,256);zr(x,7000,120,255,3)}),
   hli=tex(x=>{x.fillStyle='#b9b2a8';x.fillRect(0,0,256,256);zr(x,4200,110,240,4);x.fillStyle='rgba(60,50,40,.28)';for(let i=0;i<256;i+=32)x.fillRect(0,i,256,10)});
  const S=2.5,mk=(k,t,c0,c1,m,sn,lf,po)=>{const V=[],N=[],C=[],U=[];let P=POL[k];{let s=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];s+=p[0]*q[1]-q[0]*p[1]}if(s<0)P=P.slice().reverse()}const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),z0=Math.min(...P.map(p=>p[1])),z1=Math.max(...P.map(p=>p[1]));
    for(let i=Math.floor(x0/S);i*S<x1;i++)for(let j=Math.floor(z0/S);j*S<z1;j++){for(const[sx,sz]of[[0,0]]){const Q=orez(P,i*S,j*S,(i+1)*S,(j+1)*S);if(!Q)continue;const w=Q.map(p=>{const X=p[0]+a[0],Z=p[1]+a[1];return[X,groundH(X,Z)+lf,Z]});for(let q=2;q<w.length;q++)for(const e of[w[0],w[q],w[q-1]]){V.push(...e);N.push(0,1,0);U.push(e[0]/m,e[2]/m);const f=smp(e[0]*.16,e[2]*.16)*.6+smp(e[0]*.5+9,e[2]*.5)*.4,c=col(c0).lerp(col(c1),f);if(!LETO){const s=Math.min(1,Math.max(0,(smp(e[0]*.22+40,e[2]*.22)*.65+smp(e[0]*.7,e[2]*.7+30)*.35-sn)*5));c.lerp(col(0xe4ebf4),s)}C.push(c.r,c.g,c.b)}}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    const M=new THREE.Mesh(G,new THREE.MeshPhongMaterial({map:t,vertexColors:true,specular:0x101214,shininess:12,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:po||-7,polygonOffsetUnits:po||-7}));M.receiveShadow=true;g.add(M)};
  if(LETO)mk('L',tra,0x7fa24e,0x5f8a3c,3,.5,.02,-1.5);mk('P',asf,0x8b8c8e,0x6c6e71,3,.5,.085);mk('D',asf,0x8b8c8e,0x6c6e71,3,.42,.085);mk('S',asf,0x9a968f,0x7d7b77,3,.4,.05);mk('T',dla,0xd3c9b6,0xb9ae9b,1.6,.5,.05);if(LETO)mk('Z',hli,0x7d5b42,0x674833,4,.5,.04);
  /* ostrůvek s keři mezi vjezdem a parkovištěm má obrubník */
  totem(g);return g}
O.areal=()=>posun()&&M.b.some(b=>b.id===PEN)?plochy():null;

/* průjezdy: jízdní pruh mezi ostrůvky a objezd za obchodem s odstupem (OSM je vede skrz stojany a posezení) */
const ce=O.cesty;O.cesty=()=>{ce();const p=posun();if(!p)return;const zm=(id,x,z,N)=>{const r=M.r.find(q=>q.id===id);if(!r)return;const i=r.p.findIndex(q=>Math.hypot(q[0]-p[0]-x,q[1]-p[1]-z)<1.5);if(i>=0)r.p=[...r.p.slice(0,i),...N.map(q=>[+(q[0]+p[0]).toFixed(1),+(q[1]+p[1]).toFixed(1)]),...r.p.slice(i+1)]};
  zm(363084039,-257.6,-794.4,[[-265.1,-788.8],[-256.3,-802.1]]);zm(532241139,-257.5,-777.9,[[-256.4,-775.7]]);zm(532241139,-241.9,-787.2,[[-240.6,-785.4]])};
/* ---------- co kam patří ---------- */
const kos=O.kostel;O.stavba=b=>jeK(b)?kos(b):b.id===PEN?penzion(b):b.id===PUM?obchod(b):b.id===STR?strecha(b):b.id===ALT?altan(b):new THREE.Group();   /* křídlo KRI je součást penzionu */
/* stromy z mapy ať nestojí na parkovišti ani v altánu; velký smrk před penzionem */
const vo=O.volno;O.volno=(x,z,h,i)=>vo(x,z,h,i)||O.dlazba(x,z);
const sr=O.stromy;O.stromy=()=>{const L=sr();if(posun()&&M.b.some(b=>b.id===PEN)){const p=posun(),f=PX(0).P(35.5,-9.5);L.push([+f[0].toFixed(1),+f[1].toFixed(1),13,0]);for(const[x,z,h,k]of[[-219.8,-884.6,5,1],[-216.2,-890.2,5,1],[-246.8,-830.4,4,1]])L.push([x+p[0],z+p[1],h,k])}return L};
/* zaparkovaná auta a keře (ve hře, v editoru se neukazují, aby se neukládaly) */
O.objekty=()=>{if(GFX.editor||!posun()||!M.b.some(b=>b.id===PEN))return[];const p=posun(),A=[],au=(x,z,r,c)=>A.push({id:'areal_foto_auto'+A.length,k:'auto',x:x+p[0],z:z+p[1],rot:r,c}),ke=(x,z,h)=>A.push({id:'areal_foto_ker'+A.length,k:'ker',x:x+p[0],z:z+p[1],rot:0,h});
  const J=-61.9;[[-258.8,-812.6,'#54585d'],[-256.9,-815.6,'#b4b8bb'],[-253.1,-821.6,'#2e4a38'],[-251.2,-824.6,'#a89f8c']].forEach(q=>au(q[0]+2.2,q[1]+1.2,J+180,q[2]));
  [[-233.4,-831.4,'#b3501f'],[-230.6,-829.9,'#1c2f52'],[-236.2,-832.9,'#17191b'],[-219.2,-823.9,'#3a3e43']].forEach(q=>au(q[0]+1.6,q[1]+3,-28,q[2]));au(-238.6,-925,24,'#eceded');au(-245.9,-790.7,-33,'#b3231f');
  for(const[x,z,h]of[[-248.6,-831.8,1.4],[-246,-828.6,1.3],[-244.6,-832.4,1.2],[-269.6,-796.4,1.2],[-227.6,-868.4,1],[-231.4,-861.2,1],[-234.2,-855.8,1]])ke(x,z,h);return A};
/* kolize */
const ko=O.kolize;O.kolize=()=>{ko();if(!posun()||!M.b.some(b=>b.id===PEN))return;const p=posun(),seg=(a,b,h)=>addWallSeg(a[0],a[1],b[0],b[1],.15,h||0),K=KA(0);
  for(const[u,v]of SLO){const q=K.P(u,v);addCirc(q[0],q[1],.35)}for(const u of[4.3,10])seg(K.P(u,3.1),K.P(u,5.8));
  addCirc(TOT[0]+p[0],TOT[1]+p[1],.95);seg([ZID[0][0]+p[0],ZID[0][1]+p[1]],[ZID[1][0]+p[0],ZID[1][1]+p[1]]);for(const t of TUJ)addCirc(t[0]+p[0],t[1]+p[1],.6);
  for(let i=0;i<8;i++){const f=k=>[AL[0]+p[0]+Math.cos((k+.5)*Math.PI/4)*AR,AL[1]+p[1]+Math.sin((k+.5)*Math.PI/4)*AR];if(i!==3&&i!==5)seg(f(i),f(i+1));else addCirc(...f(i),.2);addCirc(AL[0]+p[0]+Math.cos((i+.5)*Math.PI/4)*5.1,AL[1]+p[1]+Math.sin((i+.5)*Math.PI/4)*5.1,.2)}
  for(const s of STO)addCirc(s[0],s[1],.5);for(const s of SLU)addCirc(s[0],s[1],.2);
  const X=PX(0);for(const[a,b]of[[7.25,9.95],[30.05,32.75]]){seg(X.P(a,0),X.P(a,-4.6));seg(X.P(b,0),X.P(b,-4.6));seg(X.P(a,-4.6),X.P(b,-4.6))}   /* dveře se neotvírají, schody jsou jen na pohled */
  const Q=SH(0),U=12.65;seg(Q.P(U+1.6,8.2),Q.P(U+5.2,8.2));seg(Q.P(U+5.2,8.2),Q.P(U+5.2,2.4));seg(Q.P(U+1.6,1.1),Q.P(U+5.2,1.1));
  const k=[-212.8+p[0],-892.8+p[1]];addCirc(k[0],k[1],1.7)};
})();
