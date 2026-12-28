/* Hra Jízda – opravy aut: na cestě oprava stojí body (CENA.cesta), v autoopravně (garaze.js) skoro nic. Kdo body nemá, dojede do garáže, nebo si vezme jiné auto.
   Rozbité auto do garáže pomalu dojede vždycky. Hasičské auto se opravuje jen na své stanici (mise.js). */
const SERVIS=(()=>{const O={},HY=Math.hypot,CENA=O.CENA={cesta:10,garaz:2},GAR=ZASAH.GAR,rn=(a,b)=>a+Math.random()*(b-a);let nav=null,t=0,T=null,tT=0,sf=0,hot=0;const Z=GAR.map(()=>MISE.znak());
const jde=v=>v&&v.druh!=='letadlo'&&v.druh!=='kolo'&&v.druh!=='hasici',nejbl=v=>GAR.reduce((a,g)=>!a||HY(g.x-v.x,g.z-v.z)<HY(a.x-v.x,a.z-v.z)?g:a,null);
const minus=n=>{const d=document.createElement('div');d.className='minus';d.innerHTML=ik('hvezda',22)+'<b>−'+n+'</b>';document.body.appendChild(d);setTimeout(()=>d.remove(),1300)};
const jiskry=v=>{for(let i=0;i<34;i++)JZH.PRC.add(v.x+rn(-1.4,1.4),v.y+rn(.4,1.9),v.z+rn(-1.4,1.4),rn(-2,2),rn(1,4),rn(-2,2),rn(.7,1.3),.26,.08,1,[[1,.8,.2],[.3,.8,1],[1,1,1]][i%3],3)};
/* oprava za body kdekoli */
O.naCeste=v=>{if(MISE.body()>=CENA.cesta){if(!NEHODY.oprav(v))return false;MISE.pridej(-CENA.cesta);minus(CENA.cesta);obr(['auto','klic','ok'],1600);jiskry(v);nav=null;return true}naved(v);return false};
/* bez bodů: ukázat cestu do nejbližší garáže */
function naved(v){nav=v;tT=0;obr(['auto','vpravo','garaz'],2600)}
O.zniceno=v=>{if(v!==P.vuz)return;if(MISE.body()>=CENA.cesta)obr(['auto',isTouch?'klic':'#R',isTouch?null:'klic','hvezda','=−'+CENA.cesta],3400);else naved(v)};
O.nav=()=>nav;
O.upd=dt=>{const v=P.vuz,ok=jde(v),sk=ok&&v.sk&&v.sk.c>.05;if(nav&&(nav!==v||!v.sk))nav=null;hot-=dt;
  /* v garáži nebo těsně před vraty: chvíli stát */let g=null;if(ok)for(const q of GAR){const[a,b]=q.F.I(v.x,v.z);if(b>-.8&&b<q.W+.8&&a>-6.5&&a<q.L+1)g=q}O.tu=g;
  if(g&&v.sk&&v.sk.c>.005&&Math.abs(v.v)<1.4){if(t===0)obr(['garaz','klic','auto'],1500);t+=dt;if(Math.random()<dt*22)JZH.PRC.add(v.x+rn(-1.2,1.2),v.y+rn(.4,1.3),v.z+rn(-1.2,1.2),rn(-2.4,2.4),rn(.5,3),rn(-2.4,2.4),.5,.05,.02,1,[1,.8,.3],9);
    if(t>1.7){t=0;const c=Math.min(CENA.garaz,MISE.body());if(NEHODY.oprav(v)){v.spin=0;if(c){MISE.pridej(-c);minus(c)}obr(['auto','klic','ok'],2200,'#1d7a34');jiskry(v);nav=null;hot=4}}}else t=0;
  /* obrázek nad garáží: zblízka vždy, zdálky jen když je auto rozbité nebo se tam jede */GAR.forEach((q,i)=>{const d=HY(q.x-P.x,q.z-P.z),vid=!g&&(d<130&&d>9&&!P.vuz||d<260&&d>9&&ok||nav&&q===nejbl(v));if(vid)MISE.ukaz(Z[i],'garaz',q.x+q.o[0]*1.5,groundH(q.x+q.o[0]*3,q.z+q.o[1]*3)+(sk||nav?6.2:7.4),q.z+q.o[1]*1.5,sk||nav?2.4:1.5);else Z[i].visible=false});
  /* navigace do garáže */if(nav&&!g){const q=nejbl(v),cx=q.x+q.o[0]*6,cz=q.z+q.o[1]*6;tT-=dt;if(tT<0){tT=2.5;T=ZASAH.trasa(v.x,v.z,cx,cz)}let X=cx,Y=cz,i0=0;if(T&&T.length>1&&HY(cx-v.x,cz-v.z)>32){let bd=1e9;for(let i=0;i<T.length;i++){const d=HY(T[i][0]-v.x,T[i][1]-v.z);if(d<bd){bd=d;i0=i}}let i=i0,l=0;while(i<T.length-1&&l<16+Math.abs(v.v)*.9){l+=HY(T[i+1][0]-T[i][0],T[i+1][1]-T[i][1]);i++}if(i<T.length-1){X=T[i][0];Y=T[i][1]}}
    const f=v.face-Math.atan2(X-v.x,Y-v.z);sf+=Math.atan2(Math.sin(f-sf),Math.cos(f-sf))*Math.min(1,dt*7);const ob=document.getElementById('obr');MISE.sipka.style.display=ob&&ob.classList.contains('on')?'none':'block';MISE.sipka.firstChild.style.transform=`rotate(${(sf*180/Math.PI).toFixed(0)}deg)`}else T=null};
O.mapa=(x,q,W,dp)=>{const v=P.vuz;if(nav&&T&&T.length>1){x.beginPath();let i0=0,bd=1e9;for(let i=0;i<T.length;i++){const d=HY(T[i][0]-v.x,T[i][1]-v.z);if(d<bd){bd=d;i0=i}}for(let i=i0;i<T.length;i+=2){const p=q(T[i][0],T[i][1]);i===i0?x.moveTo(...p):x.lineTo(...p)}const n=nejbl(v);x.lineTo(...q(n.x,n.z));x.lineCap=x.lineJoin='round';x.lineWidth=(W?9:5)*dp;x.strokeStyle='#fff';x.stroke();x.lineWidth=(W?6:3)*dp;x.strokeStyle='#1f7bff';x.stroke()}
  for(const g of GAR){let p=q(g.x,g.z);const r=(W?14:12)*dp,moje=nav&&g===nejbl(v);if(W){const d=HY(p[0]-W/2,p[1]-W/2),e=W/2-r-2;if(d>e){if(!moje)continue;p=[W/2+(p[0]-W/2)/d*e,W/2+(p[1]-W/2)/d*e]}}const o=MISE.obrazek('garaz');x.beginPath();x.arc(p[0],p[1],r,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2.2*dp;x.strokeStyle=moje?'#1f7bff':'#e08a2a';x.stroke();if(o.im)x.drawImage(o.im,p[0]-r*.74,p[1]-r*.74,r*1.48,r*1.48)}};
return O})();
