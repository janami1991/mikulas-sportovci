/* Hra Jízda – jízdní a letové vlastnosti.
   Auta: výkon motoru, odpor vzduchu a valení, sklon (do kopce pomaleji, z kopce rychleji), přilnavost podle povrchu, smyk, pérování.
   Letadlo: vztlak podle úhlu náběhu, odpor, tah vrtule, pád při malé rychlosti, rozjezd a dojezd po louce. */
'use strict';
const VOZY=[];   /* všechna vozidla, do kterých se dá nastoupit */
const GRAV=9.81;
/* druhy: m hmotnost kg, P výkon W, F největší tažná síla N, br brzdná síla (násobek g), L rozvor, st největší zatočení, W/len rozměry, cx odpor vzduchu, rv obtížnost terénu (1 = silniční) */
const DRUH={
  auto:{n:'Osobní auto',m:1350,P:80e3,F:5200,br:.95,L:2.75,st:.6,W:1.8,len:4.6,cx:.75,rv:1,vz:-7,cam:[6.2,2.3],kap:[.36,1.2,.2]},
  dodavka:{n:'Dodávka',m:2100,P:90e3,F:6500,br:.85,L:3,st:.58,W:1.95,len:4.9,cx:1.2,rv:1,vz:-6,cam:[7,2.8],kap:[.42,1.6,.9]},
  autobus:{n:'Autobus',m:11500,P:185e3,F:38e3,br:.62,L:6.9,st:.72,W:2.5,len:11.6,cx:4.4,rv:1.15,vz:-4,cam:[13.5,4.4],kap:[.6,2.35,5.1]},
  nakladak:{n:'Nákladní auto',m:9500,P:170e3,F:36e3,br:.62,L:5.5,st:.65,W:2.5,len:9.6,cx:4.6,rv:1.1,vz:-4,cam:[12,4.4],kap:[.6,2.5,4.0]},
  tatra:{n:'Tatra',m:11800,P:210e3,F:78e3,br:.6,L:4.5,st:.66,W:2.45,len:7.7,cx:4.8,rv:.45,vz:-4,cam:[11.5,4.2],kap:[.6,2.45,2.7]},
  bagr:{n:'Bagr',m:14500,P:95e3,F:75e3,br:.55,L:2.9,st:.62,W:2.5,len:5.2,cx:5,rv:.45,vz:-3,vmax:33/3.6,cam:[10.5,4.6],kap:[-.68,3.0,.75]},
  traktor:{n:'Traktor',m:3600,P:55e3,F:36e3,br:.6,L:2.1,st:.75,W:1.9,len:3.9,cx:3,rv:.35,vz:-3,vmax:42/3.6,cam:[7.5,3],kap:[0,2.05,-.5]},
  kolo:{n:'Kolo',m:85,P:330,F:170,br:.6,L:1.05,st:.75,W:.5,len:1.7,cx:.55,rv:1.5,vz:-1.2,vmax:60/3.6,cam:[4.6,1.9],kap:[0,1.6,.1]},
  hasici:{n:'Hasičská Tatra',m:11200,P:250e3,F:80e3,br:.66,L:3.7,st:.7,W:2.4,len:6.55,cx:4.6,rv:.5,vz:-4,cam:[11,4.2],kap:[.6,2.4,2.1]},
  policie:{n:'Policejní auto',m:1550,P:215e3,F:9000,br:1,L:2.75,st:.62,W:1.8,len:4.6,cx:.7,rv:.8,vz:-8,cam:[6.2,2.3],kap:[.36,1.2,.2]},
  letadlo:{n:'Čmelák',m:1500,W:2,len:6,cam:[13.5,4.2],kap:[0,2.72,.45]}};
/* povrch pod kolem: [přilnavost, valivý odpor, hrbolatost] */
const ZIM=!LETO;
function povrch(x,z){const l=RDG.get(Math.floor(x/RDC)+','+Math.floor(z/RDC));let b=null;if(l)for(const s of l){const t=clamp((x-s.ax)*s.ux+(z-s.az)*s.uz,0,s.l),d=Math.hypot(x-s.ax-s.ux*t,z-s.az-s.uz*t)-s.hw;if(d<.35){const k=s.r.t==='track'?2:s.r.t==='path'?3:FOOT.includes(s.r.t)?1:0;if(b===null||k<b)b=k}}
  if(b===0)return ZIM?[.5,.018,0]:[.92,.013,0];if(b===1)return ZIM?[.48,.02,0]:[.85,.015,.01];if(b===2)return ZIM?[.4,.045,.03]:[.62,.035,.03];if(b===3)return ZIM?[.38,.06,.03]:[.55,.05,.03];
  return ZIM?[.33,.11,.035]:[.55,.085,.04]}
let VID=0;
class Vuz{constructor(druh,mesh,x,z,face,o){this.id=++VID;this.druh=druh;this.d=DRUH[druh];this.mesh=mesh;this.x=x;this.z=z;this.y=groundH(x,z);this.face=face;this.vx=this.vz=this.vy=0;this.v=0;this.st=0;this.pit=this.rol=0;this.pv=this.rv=0;this.rot=0;this.spi=true;this.air=false;this.bob=0;this.bv=0;this.naklad=0;this.ovl={g:0,b:0,s:0,h:0};Object.assign(this,o||{});this.u=mesh.userData;scene.add(mesh);
    if(this.u.wheels){this.wz=this.u.wheels.map(w=>w.position.z);const f=Math.max(...this.wz);this.pred=this.wz.map(z=>z>f-.6);for(const w of this.u.wheels)w.rotation.order='YXZ'}mesh.rotation.order='YXZ';this.usad();VOZY.push(this)}
  get hm(){return this.d.m+this.naklad*1400}
  usad(){const T=this.sklon();this.y=T.y;this.pit=T.p;this.rol=T.r;this.kresli()}
  /* výška a sklon podle terénu pod koly */
  sklon(){const s=Math.sin(this.face),c=Math.cos(this.face),L=this.d.L/2,W=this.d.W*.42,H=(f,r)=>groundH(this.x+s*f-c*r,this.z+c*f+s*r),a=H(L,-W),b=H(L,W),e=H(-L,-W),g=H(-L,W);return{y:(a+b+e+g)/4,p:Math.atan2((a+b-e-g)/2,2*L),r:Math.atan2((b+g-a-e)/2,2*W)}}
  fyz(dt){const d=this.d,q=this.ovl;if(this.spi&&!q.g&&!q.b&&!this.ridic&&Math.abs(this.v)<.02)return;this.spi=false;
    const s=Math.sin(this.face),c=Math.cos(this.face),T=this.sklon(),pv=povrch(this.x,this.z),mu=pv[0],m=this.hm;
    /* rychlost dopředu a do strany */let v=this.vx*s+this.vz*c,w=-this.vx*c+this.vz*s;
    const h0=q.h&&this.druh!=='kolo'&&!this.air?1:0;this.hb=h0?1:Math.max(0,(this.hb||0)-dt*2.6);
    /* řízení: kola se natočí tak, aby plný volant využil celou přilnavost (v rychlosti stačí malé natočení) */const lim=this.bok(mu,v),va=Math.abs(v),mx=Math.min(d.st,Math.atan(d.L*lim*1.12/Math.max(1,va*va))),ts=q.s*mx,rs=dt*Math.max(.16,mx)*(q.s?(ts*this.st<0?10:d.L>3.5?3.6:6):8);this.st+=clamp(ts-this.st,-rs,rs);
    if(!this.air){
      let F=0;const zpet=q.g<0,brz=q.b||(q.g>0&&v<-.4)||(q.g<0&&v>.6),gas=!brz?q.g:0;
      const vk=this.sk?NEHODY.vykon(this):1;if(gas>0)F=Math.min(d.F,d.P*.86/Math.max(1.2,Math.abs(v)))*gas*vk;else if(gas<0)F=v>d.vz?-Math.min(d.F*.7,d.P*.5/Math.max(1,Math.abs(v))):0;if(!vk)F=0;if(d.vmax&&v>d.vmax&&F>0)F=0;
      F=clamp(F,-mu*m*GRAV*.8,mu*m*GRAV*.8);
      let a=F/m-GRAV*Math.sin(T.p);const od=pv[1]*d.rv*GRAV+.6*d.cx*v*v/m+(gas===0&&this.druh!=='kolo'?.22+Math.min(.9,Math.abs(v)*.02):0)+(d.vmax&&v>d.vmax?1.2:0);v+=a*dt;
      let bz=od;if(brz)bz+=Math.min(d.br,mu)*GRAV*Math.max(q.b,brz?1:0);if(q.h)bz+=mu*GRAV*(this.druh==='kolo'?.55:.34);if(!this.ridic||gas===0&&!brz&&Math.abs(v)<.35)bz+=mu*GRAV*.7;v=Math.abs(v)<=bz*dt?0:v-Math.sign(v)*bz*dt;
      /* zatáčení: nejvýš tolik, kolik dovolí přilnavost (jinak auto vyjíždí ven) */let om=v/d.L*Math.tan(this.st+(this.kl?(this.kl[1]+this.kl[3])*.12:0));const om0=Math.min(Math.abs(om),lim/Math.max(1,Math.abs(v)));om=Math.sign(om)*om0;if(q.h&&this.druh==='kolo'&&Math.abs(v)>4)om*=1.55;
      /* ruční brzda: zablokovaná zadní kola, záď vyjede ven a auto se stáčí za volantem; po puštění se smyk srovná */if(h0&&v>2.5){const k=(d.L>3.5?.5:1)*Math.min(1,v/7);om=q.s*k*(1.15+Math.min(1.25,v*.055))}if(this.hb>0){this.hy=(this.hy||0)+((h0?om:0)-(this.hy||0))*Math.min(1,dt*(h0?7:5));om=h0?this.hy:om+this.hy*this.hb}else this.hy=0;this.face-=om*dt;
      /* setrvačnost do strany: pneumatiky ji ruší jen omezeně (smyk) */const s2=Math.sin(this.face),c2=Math.cos(this.face),X=s*v-c*w,Z=c*v+s*w;v=X*s2+Z*c2;w=-X*c2+Z*s2;const zab=this.druh==='kolo'?(q.h?.55:1.75):Math.max(1.75,lim/(mu*GRAV)*1.25)*(1-this.hb)+.62*this.hb,g=zab*mu*GRAV*dt;this.smyk=Math.max(0,Math.abs(w)-g);const w0=Math.abs(w);w=Math.abs(w)<=g?0:w-Math.sign(w)*g;/* výjezd ze smyku na plyn: část boční rychlosti se převede dopředu */if(this.hb>0&&!h0&&gas>0&&v>-1)v+=(w0-Math.abs(w))*.5;if(d.L>4&&!this.smyk)w-=GRAV*Math.sin(T.r)*0;
      this.vx=s2*v-c2*w;this.vz=c2*v+s2*w;this.om=om;this.ax=(v-this.v)/dt;
      /* pískání pneumatik (zvuk): smyk do strany, zablokovaná kola, zatáčka na hraně */{const sk=mu<.8?0:Math.max(clamp((Math.abs(w)-1.2)/4,0,1),h0&&Math.abs(v)>3?.75:0,brz&&Math.abs(v)>9?clamp(Math.max(q.b,1)*.45,0,.6):0,Math.abs(v)>11&&om0>lim/Math.max(1,Math.abs(v))*.93?clamp((Math.abs(v)-11)/16,.12,.55):0);this.skr=(this.skr||0)+(sk-(this.skr||0))*Math.min(1,dt*(sk>(this.skr||0)?14:7))}}
    /* roztočení po nárazu */if(this.spin){this.face+=this.spin*dt;this.spin*=Math.exp(-dt*(this.air?.4:2.6));if(Math.abs(this.spin)<.02)this.spin=0}
    NEHODY.pred(this,dt);this.v=v;this.x+=this.vx*dt;this.z+=this.vz*dt;
    /* výška: po zemi, z hrany skočí */const G=this.sklon(),vg=(G.y-(this.yg===undefined?G.y:this.yg))/dt;this.yg=G.y;
    if(this.air){this.vy-=GRAV*1.7*dt;this.y+=this.vy*dt;this.pit+=(this.vy*.03-this.pit)*dt*.6;if(this.y<=G.y){this.y=G.y;this.air=false;this.bv-=Math.min(2.4,Math.max(0,vg-this.vy))*.35}}
    else{/* drží se země: přes hřebínky a hrboly neskáče, spadne jen z opravdové hrany (přes 45 cm) */const pad=this.y-G.y;if(pad>.45&&Math.abs(this.v)>3){this.air=true;this.vy=Math.min(0,Math.max(-2,this.vy));this.y+=this.vy*dt}else{this.vy=clamp(vg,-14,14);this.y=G.y}}
    if(!this.air){const k=Math.min(1,dt*(d.L>3.5?7:11));this.pit+=(G.p-this.pit)*k;this.rol+=(G.r-this.rol)*k}
    /* pérování: předklon při brzdění, náklon v zatáčce, hrboly */const mk=Math.min(1,1500/m+.35),tp=clamp(-(this.ax||0)*.011,-.05,.05)*mk,tr=clamp((this.om||0)*this.v*.0075,-.07,.07)*mk;this.pv+=((tp-(this.sp||0))*70-this.pv*9)*dt;this.sp=(this.sp||0)+this.pv*dt;this.rv+=((tr-(this.sr||0))*60-this.rv*8)*dt;this.sr=(this.sr||0)+this.rv*dt;
    this.dr=(this.dr||0)+Math.abs(this.v)*dt;const hb=pv[2]*Math.min(1,Math.abs(this.v)/9)*(Math.sin(this.dr*2.1)+Math.sin(this.dr*3.7+1));this.bv+=((hb-this.bob)*120-this.bv*11)*dt;this.bob=clamp(this.bob+this.bv*dt,-.1,.07);
    this.naraz(dt);this.kresli(dt)}
  /* překážky: domy, zdi, ploty, stromy, sloupy a jiná vozidla */
  naraz(dt){const d=this.d,s=Math.sin(this.face),c=Math.cos(this.face),r=d.W/2-.02,n=Math.max(1,Math.round((d.len-d.W)/(d.W*.7))),h=(d.len-d.W)/2;let hx=0,hz=0,kx=0,kz=0,kw=0,sl=false;
    if(!this.air||this.y<groundH(this.x,this.z)+1.5)for(let i=0;i<=n;i++){const o=-h+2*h*i/n,p={x:this.x+s*o,z:this.z+c*o},x=p.x,z=p.z;pushOut(p,r);const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz);if(l>.002){if(PO_K===2)sl=true;this.x+=dx;this.z+=dz;hx+=dx/l;hz+=dz/l;kx+=(p.x-dx/l*r)*l;kz+=(p.z-dz/l*r)*l;kw+=l;const t=(dx*c-dz*s)/Math.max(1,l)*o;this.face+=clamp(t*.12/Math.max(1,h),-.03,.03)}}
    for(const q of VOZY){if(q===this||q.vlece===this)continue;const D=(d.len+q.d.len)/2+.5;if(Math.abs(q.x-this.x)>D||Math.abs(q.z-this.z)>D||Math.abs(q.y-this.y)>3)continue;const s2=Math.sin(q.face),c2=Math.cos(q.face),h2=(q.d.len-q.d.W)/2,n2=Math.max(1,Math.round(h2*2/(q.d.W*.7)));let mx=0;
      for(let i=0;i<=n;i++)for(let j=0;j<=n2;j++){const o=-h+2*h*i/n,o2=-h2+2*h2*j/n2,dx=this.x+s*o-q.x-s2*o2,dz=this.z+c*o-q.z-c2*o2,R=r+q.d.W/2,l=Math.hypot(dx,dz);if(l>=R||l<1e-3)continue;const vo=!q.npc||q.havar,k=q.hm/(q.hm+this.hm),e=R-l,nx=dx/l,nz=dz/l;this.x+=nx*e*k;this.z+=nz*e*k;if(vo){q.x-=nx*e*(1-k);q.z-=nz*e*(1-k)}
        const rv=(this.vx-q.vx)*nx+(this.vz-q.vz)*nz;if(rv<0){const px=q.x+s2*o2+nx*q.d.W/2,pz=q.z+c2*o2+nz*q.d.W/2;if(q.npc&&!q.havar&&rv<-2.4&&!Vuz.lehky(this)&&!Vuz.lehky(q))q.havar=.01;
          const vo=!q.npc||q.havar,J=-1.1*rv/(1/this.hm+1/q.hm);this.uder(px,pz,nx,nz,J);if(vo){q.uder(px,pz,-nx,-nz,J);q.spi=false;q.bv-=Math.min(.6,-rv*.05)}else q.stuj=2.5;
          if(rv<-1.8&&-rv>mx){mx=-rv;const mm=this.hm+q.hm;NEHODY.zasah(this,px,pz,nx,nz,-rv*1.5*q.hm/mm,'auto');NEHODY.zasah(q,px,pz,-nx,-nz,-rv*1.5*this.hm/mm,'auto')}if(rv<-3)this.bum=Math.max(this.bum||0,-rv)}}}
    const l=Math.hypot(hx,hz);if(l>.01){hx/=l;hz/=l;const px=kx/kw,pz=kz/kw,vn=this.vx*hx+this.vz*hz;if(vn<0){const e=vn<-2.5&&this.druh!=='kolo'?.07:.02;
        if(this.druh==='letadlo'){this.vx-=hx*vn*1.18;this.vz-=hz*vn*1.18}else{this.uder(px,pz,hx,hz,-(1+e)*vn*this.hm);/* co po nárazu ještě míří do zdi, to se zastaví */const w=this.vx*hx+this.vz*hz;if(w<0){this.vx-=hx*w;this.vz-=hz*w}}
        /* tření o překážku */const tx=-hz,tz=hx,vt=this.vx*tx+this.vz*tz,f=Math.min(Math.abs(vt),-vn*.32);this.vx-=tx*Math.sign(vt)*f;this.vz-=tz*Math.sign(vt)*f;if(vn<-3)this.bum=Math.max(this.bum||0,-vn);NEHODY.zasah(this,px,pz,hx,hz,-vn,sl?'sloup':'zed')}}}
  /* úder silou J (kg·m/s) ve směru nx,nz v místě px,pz: posune a roztočí */
  uder(px,pz,nx,nz,J){const m=this.hm,d=this.d,I=m*(d.len*d.len+d.W*d.W)/12*1.25,a=(pz-this.z)*nx-(px-this.x)*nz,k=1/(1+a*a*m/I);this.vx+=nx*J*k/m;this.vz+=nz*J*k/m;this.spin=clamp((this.spin||0)+J*k*a/I*.8,-5,5)}
  /* vlečka za traktorem: táhne se za závěsem, při couvání se láme */
  vlecka(dt){const S=Math.sin(this.face),C=Math.cos(this.face),hx=this.x-S*1.5,hz=this.z-C*1.5;let t=this.vlk;if(!t){t=this.vlk=this.u.trailerM;this.mesh.remove(t);scene.add(t);t.rotation.order='YXZ'}
    if(dt&&this.vo){let r=Math.atan2(hx-this.vo[0],hz-this.vo[1])-this.face;r=Math.atan2(Math.sin(r),Math.cos(r));this.vf=this.face+clamp(r,-1.05,1.05)}else this.vf=this.face;
    const s=Math.sin(this.vf),c=Math.cos(this.vf),x=hx-s*2.85,z=hz-c*2.85,a=groundH(x+s*1.4,z+c*1.4),b=groundH(x-s*1.4,z-c*1.4),l=groundH(x+c*.9,z-s*.9),q=groundH(x-c*.9,z+s*.9);this.vo=[x,z];t.position.set(x,(a+b)/2+(onRoad(x,z)?.05:0),z);t.rotation.set(-Math.atan2(a-b,2.8),this.vf,Math.atan2(l-q,1.8));t.visible=this.mesh.visible;if(dt)for(const w of this.u.twheels)w.rotation.x+=this.v*dt/.42}
  /* největší boční zrychlení: ve vyšší rychlosti schválně víc než ve skutečnosti, ať auto poslouchá */
  bok(mu,v){const d=this.d;let t=clamp((Math.abs(v)-12)/16,0,1);t=t*t*(3-2*t);return mu*GRAV*(d.L>3.5?1.02+.35*t:this.druh==='kolo'?1:1.42+.75*t)}
  static lehky(v){return v.druh==='kolo'}
  kresli(dt){const m=this.mesh,na=onRoad(this.x,this.z)?.05:0;this.na=dt&&this.na!==undefined?this.na+(na-this.na)*Math.min(1,dt*12):na;   /* vozovka je 5 cm nad zemí */m.position.set(this.x,this.y+(this.bob||0)+this.na,this.z);m.rotation.set(-this.pit+(this.sp||0),this.face,-(this.rol+(this.sr||0)));if(this.druh==='kolo'){const n=clamp((this.om||0)*this.v/GRAV,-.6,.6);m.rotation.z=n*.9}
    if(this.u.trailerM)this.vlecka(dt);const W=this.u.wheels;if(W){if(dt)this.rot+=this.v*dt/(this.u.r||.33);for(let i=0;i<W.length;i++)W[i].rotation.set(this.rot,this.pred[i]?-this.st:0,this.kl?this.kl[i]:0)}}
}
/* zatočení: q.s +1 = doprava (−x ve směru jízdy) → face klesá */
/* ===================== LETADLO ===================== */
class Letadlo extends Vuz{constructor(x,z,face){super('letadlo',JMOD.cmelak(),x,z,face);this.v3=new THREE.Vector3();this.q=new THREE.Quaternion();this.om=new THREE.Vector3();this.plyn=0;this.klapky=0;this.kl=0;this.latka=600;this.zem=true;this.th=.178;this.ot=0;this.ovl={p:0,r:0,y:0,b:0};this.postav(x,z,face)}
  postav(x,z,face){this.x=x;this.z=z;this.y=groundH(x,z);this.face=face;this.v3.set(0,0,0);this.zem=true;this.plyn=0;this.th=.178;this.hav=0;const e=this.sk();this.rol2=e.r;this.q.setFromEuler(new THREE.Euler(-(this.th+e.p),face,-e.r,'YXZ'));this.kresli()}
  sk(){const s=Math.sin(this.face),c=Math.cos(this.face),H=(f,r)=>groundH(this.x+s*f-c*r,this.z+c*f+s*r);return{p:Math.atan2(H(1.2,0)-H(-3,0),4.2),r:Math.atan2(H(0,1.6)-H(0,-1.6),3.2)}}
  usad(){}
  get hm(){return 1180+this.latka*.6}
  get rych(){return this.v3.length()}
  fyz(dt){const o=this.ovl,V=this.v3,m=this.hm;if(!this.ridic){o.p=o.r=o.y=0;this.plyn=Math.max(0,this.plyn-dt)}this.ot+=((this.plyn>.02||this.ridic?.22+.78*this.plyn:0)-this.ot)*dt*(this.ot<.2?.7:1.6);if(!this.ridic&&this.zem&&V.length()<.05&&this.ot<.01){this.kresli(dt);return}
    this.kl+=(this.klapky-this.kl)*Math.min(1,dt*.9);const f=_f.set(0,0,1).applyQuaternion(this.q),up=_u.set(0,1,0).applyQuaternion(this.q),R=_r.set(-1,0,0).applyQuaternion(this.q),v=V.length(),vf=V.dot(f),vu=V.dot(up),vr=V.dot(R),rho=1.17,S=23.8;
    const al=v>2?Math.atan2(-vu,Math.max(.1,vf)):0,be=v>2?Math.atan2(vr,Math.max(.1,vf)):0,qd=.5*rho*v*v,st=.27+this.kl*.0;let CL=.34+4.5*al+this.kl*.5;const pad=clamp((Math.abs(al)-st)/.12,0,1);CL=CL*(1-pad)+pad*(al>0?.75:-.6);CL=clamp(CL,-1.1,1.75+this.kl*.35);const CD=.05+.062*CL*CL+this.kl*.045+pad*.22+Math.abs(be)*.25;this.pad=pad>.35&&!this.zem;
    const F=_F.set(0,-GRAV*m,0),h=this.y-groundH(this.x,this.z);if(v>1){const vd=_a.copy(V).divideScalar(v),li=_b.crossVectors(vd,R).negate();li.crossVectors(R,vd).normalize();if(li.dot(up)<0)li.negate();const ge=h<5?1-.25*(1-h/5):1;F.addScaledVector(li,qd*S*CL).addScaledVector(vd,-qd*S*(.05+(CD-.05)*ge)).addScaledVector(R,-qd*S*be*.9)}
    const T=this.ot>.23?Math.min(5400*(1-v/160),152e3/Math.max(v,8))*Math.pow(clamp((this.ot-.22)/.78,0,1),1.25):0;F.addScaledVector(f,T);
    const eff=clamp(qd/520,0,1.25);
    if(this.zem){/* na zemi: osa trupu podle terénu a výškovky */const e=this.sk(),s=Math.sin(this.face),c=Math.cos(this.face);let vz=V.x*s+V.z*c,vs=-V.x*c+V.z*s;const pv=povrch(this.x,this.z);let a=(F.x*s+F.z*c)/m*Math.cos(e.p)-GRAV*Math.sin(e.p);const N=Math.max(0,1-Math.max(0,F.y/m+GRAV)/GRAV);vz+=a*dt;const tr=(.035+pv[1]*.35)*GRAV*N+(o.b?.32*GRAV*N:0)+(this.plyn<.02&&v<.6?.4:0);vz=Math.abs(vz)<=tr*dt?0:vz-Math.sign(vz)*tr*dt;vs*=Math.exp(-dt*9*N-dt);
      this.face-=(o.y*Math.min(1.1,Math.abs(vz)*.32)*(vz<0?-1:1)*(1-.55*clamp(vz/25,0,1))+o.r*.12*clamp(vz/20,0,1))*dt;const cil=vz<11?.178:clamp(.178-(vz-11)*.02-o.p*.0,.0,.178)+Math.max(0,o.p)*.16*eff-Math.max(0,-o.p)*.05;this.th+=clamp(cil-this.th,-dt*.32,dt*.32);this.th=clamp(this.th,-.02,.2);
      const s2=Math.sin(this.face),c2=Math.cos(this.face);V.set(s2*vz-c2*vs,0,c2*vz+s2*vs);this.x+=V.x*dt;this.z+=V.z*dt;const g=groundH(this.x,this.z),yg=clamp((g-this.y)/dt,-Math.abs(vz)*.2-.1,Math.abs(vz)*.2+.1);V.y=yg;const L=qd*S*CL*Math.cos(e.p)+T*Math.sin(this.th+e.p);this.y=g;this.vy=yg;
      this.rol2+=(e.r-this.rol2)*Math.min(1,dt*8);this.q.setFromEuler(_E.set(-(this.th+e.p),this.face,-this.rol2,'YXZ'));this.om.set(0,0,0);
      if(L>m*GRAV*1.0&&vz>18||yg<-5.5&&vz>20){this.zem=false;V.y=Math.max(yg,.1);this.y+=.02}
      this.vx=V.x;this.vz=V.z;this.naraz(dt);V.x=this.vx;V.z=this.vz}
    else{V.addScaledVector(F,dt/m);
      /* kormidla: rychlost otáčení; bez páky drží letadlo přímý let */const E=_E.setFromQuaternion(this.q,'YXZ'),rol=E.z,cr=Math.cos(rol);const n=clamp(1/Math.max(.45,Math.abs(cr)),1,1.7)*(cr<0?-1:1),at=clamp((n*m*GRAV/Math.max(60,qd*S)-.34-this.kl*.5)/4.5,-.06,.22);
      const kp=1-Math.min(1,Math.abs(o.p)*3);let wp=o.p*.72*eff+(at-al)*(.5+1.7*kp)*eff-V.y*.045*kp*eff*(Math.abs(rol)<1.2?1:0);if(wp>0)wp*=clamp((.225-al)/.07,0,1);wp-=pad*.6;if(h<8&&cr>.5){/* u země pomůže srovnat klesání */const sk=this.sk(),vr2=V.y-(V.x*Math.sin(this.face)+V.z*Math.cos(this.face))*Math.tan(sk.p);wp+=clamp((-1.4-vr2)*.16,0,.55)*(1-Math.max(0,h)/8)*eff*clamp((.24-al)/.05,0,1)}let wr=o.r*1.3*eff*clamp((1.2-rol*Math.sign(o.r))/.45,0,1)-clamp(rol,-1,1)*.5*eff*(1-Math.min(1,Math.abs(o.r)*3));wr+=pad*Math.sin(performance.now()/700)*.25;let wy=o.y*.38*eff+be*1.7*eff;
      const k=Math.min(1,dt*4.5);this.om.x+=(wp-this.om.x)*k;this.om.y+=(wy-this.om.y)*k;this.om.z+=(wr-this.om.z)*k;
      _q.setFromAxisAngle(_v.set(1,0,0),-this.om.x*dt);this.q.multiply(_q);_q.setFromAxisAngle(_v.set(0,1,0),-this.om.y*dt);this.q.multiply(_q);_q.setFromAxisAngle(_v.set(0,0,1),this.om.z*dt);this.q.multiply(_q);this.q.normalize();
      this.x+=V.x*dt;this.y+=V.y*dt;this.z+=V.z*dt;this.vx=V.x;this.vz=V.z;const E2=_E.setFromQuaternion(this.q,'YXZ');this.face=E2.y;
      const g=groundH(this.x,this.z);if(this.y<=g){const e=this.sk(),vn=V.y-(V.x*Math.sin(this.face)+V.z*Math.cos(this.face))*Math.tan(e.p),pt=-E2.x-e.p,rl=-E2.z-e.r;this.y=g;if(vn<-6.2||pt<-.2||Math.abs(rl)>.5||!mirny(this))this.havarie(vn<-6.2?'Tvrdé přistání':'Náraz do země');else{this.zem=true;this.th=clamp(pt,0,.2);this.rol2=-E2.z;this.bv=vn;V.y=0}}
      else this.srazka(f,R)}
    if(this.x<SVET.X0+130||this.x>SVET.X1-130||this.z<SVET.Z0+130||this.z>SVET.Z1-130)this.kraj=true;this.v=this.rych;this.kresli(dt)}
  srazka(f,R){for(const[a,b]of[[3,0],[0,0],[-5,0],[.3,-5.5],[.3,5.5]]){const x=this.x+f.x*a+R.x*b,y=this.y+f.y*a+R.y*b+(b?1.4:1.5),z=this.z+f.z*a+R.z*b,g=groundH(x,z);if(y<g-.3)return this.havarie('Náraz do země');if(y-g>32)continue;
      for(const q of near(x,z))if(y<q.top+2.2&&x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3&&inPoly(x,z,q.p))return this.havarie('Náraz do domu');
      const gx=Math.floor(x/8),gz=Math.floor(z/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of TREEGRID.get((gx+i)+','+(gz+j))||[]){const d=Math.hypot(t[0]-x,t[1]-z);if(d<1.7&&y<g+t[2]*.92)return this.havarie('Náraz do stromu')}}}
  havarie(t){if(this.hav)return;this.hav=.01;this.havT=t;this.v3.multiplyScalar(.15);this.plyn=0;this.ot=0}
  kresli(dt){const m=this.mesh,u=this.u;m.position.set(this.x,this.y,this.z);if(this.q)m.quaternion.copy(this.q);if(!u.vrtule||!this.ovl)return;const o=this.ovl;if(dt){this.rv2=(this.rv2||0)+this.ot*dt*70;u.vrtule.rotation.z=this.rv2;u.vrtule.visible=this.ot<.45;u.disk.visible=this.ot>.12;if(this.zem){this.rot+=this.rych*dt/.42;for(const w of u.wheels)w.rotation.x=this.rot}}
    const k=(a,b)=>a+(b-a)*.25;u.vysk.rotation.x=k(u.vysk.rotation.x,(o.p||0)*.35);u.smer.rotation.y=k(u.smer.rotation.y,(o.y||0)*.4);u.klapL.rotation.x=k(u.klapL.rotation.x,-(this.kl||0)*.5-(o.r||0)*-.3);u.klapR.rotation.x=k(u.klapR.rotation.x,-(this.kl||0)*.5+(o.r||0)*-.3)}
}
const _f=new THREE.Vector3(),_u=new THREE.Vector3(),_r=new THREE.Vector3(),_F=new THREE.Vector3(),_a=new THREE.Vector3(),_b=new THREE.Vector3(),_E=new THREE.Euler();
/* dá se na tomto místě přistát? (ne do domu a stromů) */
function mirny(p){if(insideAny(p.x,p.z,2))return false;const gx=Math.floor(p.x/8),gz=Math.floor(p.z/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of TREEGRID.get((gx+i)+','+(gz+j))||[])if(Math.hypot(t[0]-p.x,t[1]-p.z)<2)return false;return true}
