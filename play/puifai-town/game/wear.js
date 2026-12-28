
/* ===== แต่งตัว: เจ้าของร้านเลือกตัวละคร ทรงผม ชุด และใส่หมวก/แว่นที่คีบได้ ลูกค้าก็ใส่ของที่คีบได้เดินในร้าน ===== */
/* ลำดับนี้อยู่ในเซฟ ต่อท้ายเท่านั้น */const MEAR=['cotton','bear','cat','bunny','leaf','tuft','lion','giraffe','kitty','pig','elephant','goat','cow','panda','koala'],HUMAN=[0,8,6,9,10];
const MCOL=[...LOOKC,'#ffe0c7','#c98d5f','#8f5f42'],MHC=['#ffffff','#3b2a33','#8a5a3c','#f2b33d','#ff8fb8','#8c6be0','#25b3a8','#e8452f'],MCL=['#ff7a5c',...CLO,'#ffc93c','#3b1d45'];
const HAIR=['ไม่มี','ฟูปุย','บ๊อบ','ยาว','หางม้า','มวยคู่','ตั้งชี้','หยิก'],FIT=['เรียบ','ผ้ากันเปื้อน','ฮู้ด','ลายขวาง','สูทโบว์','ลายจุด','เสื้อดาว'];
/* เลขแบบหมวก -> ลำดับใน PL (หมวกที่เพิ่มทีหลังไม่ได้อยู่ติดกัน) */const HTI=PL.map((p,i)=>[p,i]).filter(a=>a[0][10]=='hat').sort((a,b)=>a[0][8]-b[0][8]).map(a=>a[1]),GT0=PL.findIndex(p=>p[10]=='gls'),HTN=PL.filter(p=>p[10]=='hat').length,GTN=PL.filter(p=>p[10]=='gls').length,isWear=i=>PL[i]&&(PL[i][10]=='hat'||PL[i][10]=='gls');
const ME0=()=>({ear:0,c:8,h:1,hc:0,f:1,cl:0,hat:-1,gl:-1});
const lookOf=q=>({ear:MEAR[q.ear],col:MCOL[q.c],hair:q.h,hc:MHC[q.hc],fit:q.f,cl:MCL[q.cl],hat:q.hat<0?null:q.hat,eye:q.gl<0?null:q.gl,me:1}),meLook=()=>lookOf(S.me);
/* อ่านจากเซฟ: ใส่ได้เฉพาะชิ้นที่มีในตู้เสื้อผ้า */
function parseMe(s,d){const q=d.me||{},I=(v,f,b)=>Number.isInteger(v)&&v>=0&&v<b?v:f;s.wr=[...new Set((Array.isArray(d.wr)?d.wr:[]).filter(isWear))];const z=ME0();s.me={ear:I(q.ear,z.ear,MEAR.length),c:I(q.c,z.c,MCOL.length),h:I(q.h,z.h,HAIR.length),hc:I(q.hc,z.hc,MHC.length),f:I(q.f,z.f,FIT.length),cl:I(q.cl,z.cl,MCL.length),hat:q.hat>=0&&q.hat<HTN&&s.wr.includes(HTI[q.hat])?q.hat:-1,gl:s.wr.includes(GT0+q.gl)&&q.gl<GTN?q.gl:-1};{const o=OLDE[MEAR[s.me.ear]];if(o)s.me.ear=MEAR.indexOf(o)}s.mk=d.me?(d.mk?1:0):1}

/* ---- ทรงผม ---- */
function hairB(c,L,back){const f=L.hc,h=L.hair;if(h==3){rr(c,-16,-34,32,22,9,f)}if(h==4&&!back){ell(c,-16,-31,5,8,f);ell(c,-12.500,-35,2,2.400,'#ff5f7f')}if(h==5)for(const d of[-1,1]){ell(c,d*11,-40,5.600,5.600,f);ell(c,d*8.600,-37,2.200,1.800,'#ff5f7f')}}
function hairF(c,L,back){const f=L.hc,h=L.hair,ht=L.hat!=null;if(h==1){for(const q of ht?[[-12,-32,5],[12,-32,5],[-14,-27,4],[14,-27,3.600]]:[[-10,-33,6],[-5,-39,7],[4,-40,8],[11,-34,6]])ell(c,q[0],q[1],q[2],q[2]*.85,f);if(back)for(const q of[[-8,-30,6],[0,-31,7],[8,-30,6]])ell(c,q[0],q[1],q[2],q[2]*.85,f);return}
 if(h==7){for(let i=0;i<(ht?0:7);i++)ell(c,-12+i*4,-37-Math.sin((i+.5)/7*Math.PI)*5,4.200,4,f);for(const d of[-1,1])for(let j=0;j<3;j++)ell(c,d*(13.300+(j%2)),-33+j*4.500,3.200,3.200,f);if(back)for(let j=0;j<9;j++)ell(c,-8+(j%3)*8,-35+(j/3|0)*5,5,4,f);return}
 if(h==6){if(!ht)poly(c,f,[-13,-31],[-15.500,-40],[-9.500,-38],[-8,-47],[-2.500,-40.500],[2,-49],[5,-40.500],[11,-46],[11,-37],[15.500,-38],[13,-30]);c.beginPath();c.moveTo(-14.300,-25);c.quadraticCurveTo(-14,-40,0,-40.500);c.quadraticCurveTo(14,-40,14.300,-25);c.lineTo(11.500,-30);c.lineTo(back?6:9,-32);c.lineTo(back?2:4,back?-26:-30.500);c.lineTo(0,-33);c.lineTo(-5,back?-26:-30.500);c.lineTo(-9,-32);c.closePath();c.fillStyle=f;c.fill();return}
 /* บ๊อบ ยาว หางม้า มวยคู่ ใช้หน้าม้าร่วมกัน */const lo=h==2?-19:h==3?-14:-25;c.beginPath();c.moveTo(-14.800,lo);c.bezierCurveTo(-16.200,-32,-13,-41.500,0,-41.500);c.bezierCurveTo(13,-41.500,16.200,-32,14.800,lo);if(back){c.quadraticCurveTo(0,lo+(h==2||h==3?4:-1),-14.800,lo)}else{c.lineTo(12.400,lo);c.quadraticCurveTo(13.200,-29,9,-31.500);c.quadraticCurveTo(3,-29.500,-1,-32.500);c.quadraticCurveTo(-5,-29.500,-9,-30.500);c.quadraticCurveTo(-11.500,-28,-11.300,lo)}c.closePath();c.fillStyle=f;c.fill();if(back&&h==4){ell(c,0,-24,4.600,9,f);ell(c,0,-33,2.600,2,'#ff5f7f')}c.beginPath();c.arc(0,-29,10,Math.PI*1.200,Math.PI*1.550);c.strokeStyle='#ffffff55';c.lineWidth=1.800;c.lineCap='round';c.stroke()}

/* ---- ชุด (วาดในกรอบตัว) ---- */
function outfit(c,L,back){const f=L.fit,w='#ffffff',k='#3b1d45';if(f==1){if(!back)rr(c,-5,-14,12,12,3,w);else{line(c,w,2,[-7,-16],[5,-7]);line(c,w,2,[7,-16],[-5,-7]);ell(c,-3,-6,3,1.800,w);ell(c,3,-6,3,1.800,w)}}
 if(f==2){ell(c,0,-15.500,15,3.400,'#00000022');if(back)ell(c,0,-13,8,5,'#00000022');else{line(c,w,1.200,[-1,-14],[-1.500,-8.500]);line(c,w,1.200,[5,-14],[5.500,-8.500]);rr(c,-4,-7,11,5,2,'#00000022')}}
 if(f==3)for(const y of[-13,-8.600,-4.200])c.fillStyle='#ffffffcc',c.fillRect(-16,y,32,1.900);
 if(f==4&&!back){poly(c,w,[-3,-17],[7,-17],[2,-6]);poly(c,'#ff5f7f',[2,-14],[-2.600,-16.500],[-2.600,-11.500]);poly(c,'#ff5f7f',[2,-14],[6.600,-16.500],[6.600,-11.500]);ell(c,2,-14,1.200,1.200,w);ell(c,2,-4.500,.9,.9,'#ffd84d')}
 if(f==5)for(let i=0;i<14;i++)ell(c,-13+(i%5)*6+(i/5|0)%2*3,-12.500+(i/5|0)*4.200,1.250,1.250,w);
 if(f==6)starP(c,back?0:1,-8,5.500,'#ffe15a')}

/* ---- หมวก: จุดอ้างอิงคือหัวคนใน person() ---- */
function drawHat(c,v,back){const I='#3b1d45',dome=(f,x,t,b=-32)=>{c.beginPath();c.moveTo(-x,b);c.bezierCurveTo(-x,t-2,x,t-2,x,b);c.closePath();c.fillStyle=f;c.fill()};
 if(v==0){dome('#ff7a9c',13.500,-46);for(const x of[-7,0,7])line(c,'#ffffff44',1.300,[x,-35],[x*.7,-43]);rr(c,-14.500,-35.500,29,5.500,2.700,'#fff3d6');ell(c,0,-46.500,4.300,4.300,'#fff3d6')}
 if(v==1){dome('#2f7fd0',13.200,-44.500);poly(c,'#ffffff33',[-2,-32],[-1.500,-42],[3,-42],[5,-32]);if(!back){rr(c,2,-34.500,18,4,2,'#1d5a9c');starP(c,4,-37.500,3,'#ffe15a')}else rr(c,-4,-34.500,8,2.500,1.200,'#1d5a9c');ell(c,0,-43.300,1.500,1.200,'#1d5a9c')}
 if(v==2){ell(c,0,-32.500,20,5,'#d9a441');ell(c,0,-33.200,20,4.600,'#f2c868');dome('#f7d98a',11,-46,-33);c.beginPath();c.ellipse(0,-34.500,11,2.600,0,0,Math.PI);c.lineTo(-10.500,-38);c.quadraticCurveTo(0,-34.500,10.500,-38);c.closePath();c.fillStyle='#e8452f';c.fill();ell(c,-9,-36,2.600,2.600,'#fff');ell(c,-9,-36,1.100,1.100,'#ffc93c')}
 if(v==3){dome('#5fbf5a',14.200,-44);for(const d of[-1,1]){ell(c,d*7,-44,4.700,4.700,'#5fbf5a');if(!back){ell(c,d*7,-44.400,3,3,'#fff');ell(c,d*7+.6,-44.200,1.500,1.900,I)}}if(!back){c.beginPath();c.arc(0,-39.500,4,.25,Math.PI-.25);c.strokeStyle='#2f7a3a';c.lineWidth=1.300;c.stroke();for(const d of[-1,1])ell(c,d*8,-36,1.900,1.200,'#ff9fae')}}
 if(v==4){for(const q of[[-7,-45,6],[7,-45,6],[0,-48,7.500],[-3,-43,6],[4,-43,6]])ell(c,q[0],q[1],q[2],q[2]*.92,'#fff');rr(c,-11.500,-40,23,8.500,2,'#fff');rr(c,-11.500,-34,23,2.500,1,'#ffb3c1');for(const x of[-5,0,5])line(c,'#d9d2e6',.9,[x,-40],[x,-45])}
 if(v==5){poly(c,'#8c6be0',[-9,-34],[9,-34],[0,-56]);poly(c,'#ffe15a',[-7,-38.800],[-5,-43.700],[5.900,-41.500],[7.800,-37]);poly(c,'#ff8fc0',[-3.300,-48],[-1.900,-51.400],[2.200,-50.600],[3.700,-47]);ell(c,0,-34,9,2.200,'#6d4cc4');for(const [i,q] of[[0,-56],[-2.200,-54],[2.200,-54]].entries())ell(c,q[0],q[1],2.300,2.300,['#fff','#8ff0d0','#ffc93c'][i])}
 if(v==6){ell(c,0,-32.500,19,4.800,'#2c2a6b');c.beginPath();c.moveTo(-11,-34);c.quadraticCurveTo(-5,-50,5,-57);c.quadraticCurveTo(12,-60,14,-54);c.quadraticCurveTo(8,-54,11,-34);c.quadraticCurveTo(0,-31,-11,-34);c.fillStyle='#4a46a8';c.fill();c.beginPath();c.moveTo(-10,-37);c.quadraticCurveTo(0,-33.500,10.600,-37);c.lineTo(11,-34);c.quadraticCurveTo(0,-31,-11,-34);c.fillStyle='#ffc93c';c.fill();starP(c,0,-42,3,'#ffe15a');starP(c,6,-48,2,'#ffe15a');ell(c,14,-53,2,2,'#ffe15a')}
 if(v==8){c.beginPath();c.moveTo(-12,-34);c.quadraticCurveTo(-11,-52,2,-53);c.quadraticCurveTo(16,-53,18,-41);c.quadraticCurveTo(13,-46,9,-44);c.quadraticCurveTo(12,-39,12,-34);c.closePath();c.fillStyle='#e23b34';c.fill();line(c,'#ffffff33',1.500,[-6,-37],[-3,-48]);rr(c,-14.500,-36,29,6,3,'#fffdf8');ell(c,18,-40,4,4,'#fffdf8')}
 if(v==7){poly(c,'#f2a71e',[-12,-34],[-14,-47],[-7,-41],[0,-51],[7,-41],[14,-47],[12,-34]);poly(c,'#ffd84d',[-10,-35],[-11.500,-43],[-6,-38.500],[0,-47],[6,-38.500],[11.500,-43],[10,-35]);for(const q of[[-14,-47,'#ff6f8f'],[0,-51.500,'#7df3ff'],[14,-47,'#ff6f8f']])ell(c,q[0],q[1],2.300,2.300,q[2]);ell(c,0,-39,2.200,2.600,'#e8452f');for(let i=0;i<6;i++)ell(c,-11.500+i*4.600,-33,3.200,2.700,'#fff')}}

/* ---- แว่น: วาดบนตา (-1.5,-25) และ (8.5,-25) ---- */
function drawEye(c,v,item){const A=[-1.500,8.500],y=-25,fr=['#d99a10','#2b1236','#e0508a','#1d1a33','#2f9fd8','#f2a71e','#8c6be0'][v];if(!item){line(c,fr,1.200,[-6,y-.5],[-13.600,y-2]);line(c,fr,1.200,[12.500,y-.5],[13.600,y-1])}line(c,fr,1.500,[2,y-.6],[5,y-.6]);
 const heart=(x,r,f)=>{c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.900,y-r*.3,x-r*.9,y-r*1.500,x,y-r*.45);c.bezierCurveTo(x+r*.9,y-r*1.500,x+r*1.900,y-r*.3,x,y+r);c.closePath();c.fillStyle=f;c.fill()};
 if(v==4){rr(c,-7,y-5,21,10,5,fr);rr(c,-5.300,y-3.500,17.600,7,3.500,'#c8f6ff');if(!item)for(const x of A)ell(c,x,y,1.500,2.100,'#3b1d45');line(c,'#fff',1.300,[-3.500,y-2],[-1,y-2.500]);return}
 for(const [i,x] of A.entries()){if(v==0){ell(c,x,y,4.700,4.700,'#ffffff55');c.beginPath();c.arc(x,y,4.700,0,TAU);c.strokeStyle=fr;c.lineWidth=1.400;c.stroke()}
  if(v==1){c.beginPath();c.roundRect(x-4.800,y-4,9.600,7.800,2);c.fillStyle='#ffffff44';c.fill();c.strokeStyle=fr;c.lineWidth=1.900;c.stroke()}
  if(v==2){heart(x,5.300,fr);heart(x,4,'#ff8fc0');ell(c,x-1.600,y-1.800,1.200,.9,'#ffffffcc')}
  if(v==3){rr(c,x-4.900,y-3.900,9.800,7.800,3.200,fr);line(c,'#ffffff88',1.200,[x-2.800,y+1],[x-.4,y-2.400])}
  if(v==5){starP(c,x,y,6.600,fr,.55);starP(c,x,y,5,'#ffe15a',.55);ell(c,x-1,y-1.200,.9,.8,'#fff')}
  if(v==6){rr(c,x-5,y-4.200,10,8.400,2.600,'#fff');['#ff6f8f','#ffb04b','#ffe15a','#6cc24a','#5fb8ff'].forEach((f,j)=>rr(c,x-4.300,y-3.500+j*1.420,8.600,1.450,.3,f));line(c,'#ffffffcc',1.100,[x-2.600,y+2],[x+.6,y-2.600])}}}
/* ของรางวัลในตู้ */
function wearPrize(c,k,v){c.save();if(k=='_hat'){c.translate(0,24.500);c.scale(.8,.8);drawHat(c,v,0)}else{c.translate(-4.200,21.500);c.scale(1.220,1.220);drawEye(c,v,1);line(c,'#00000033',1,[-6.500,-25],[-7.500,-21]);line(c,'#00000033',1,[13.500,-25],[14.500,-21])}c.restore()}
/* ป้ายยักษ์บนหลังคาตู้ */
function topper(c,p,d,t){c.save();c.translate(p[0],p[1]);if(d.cat=='gls'){ell(c,0,2,16,4,'#00000022');c.translate(-4.300,37);c.scale(1.250,1.250);drawEye(c,2,1)}else{c.rotate(Math.sin(t*1.600)*.05);c.translate(0,33);drawHat(c,6,0)}c.restore()}

/* ---- ลูกค้าใส่ของที่คีบได้ ขาประจำจำไว้ใส่มาอีกครั้งหน้า ---- */
function putOn(e,i){const h=PL[i][10]=='hat',v=PL[i][8];e.look={...e.look,[h?'hat':'eye']:v};e.hold=null;e.wn=h?1:2;if(e.reg!=null)S.reg[e.reg][h?'h':'e']=v+1;e.sat+=4}
const wearTxt=L=>[L.hat!=null?PL[HTI[L.hat]][0]:'',L.eye!=null?PL[GT0+L.eye][0]:''].filter(Boolean).join(', ');

/* ---- เจ้าของร้านเดินไปเล่นตู้เอง: ปิดหน้าคีบแล้วเดินกลับเคาน์เตอร์ ---- */
let boss=null,lastW=null;
function bossOut(m,win,hold){const o=desk();if(!o||!S.obj.includes(m))return;const f=front(m);if(f[0]>=S.N||f[1]>=S.N)return;boss={x:f[0]+.5,y:f[1]+.5,look:meLook(),dir:m.r?0:1,ph:0,sp:3.200,t:win?1.900:.9,yay:win?1.500:0,hold:hold??null,wait:1}}
function tickBoss(dt){const b=boss;if(!b)return;b.ph+=dt;b.look=meLook();b.walk=false;if(b.yay>0)b.yay-=dt;if(b.wait){if((b.t-=dt)>0)return;b.wait=0;const o=desk();if(!o||!goDesk(b,o)){boss=null;return}}if(!desk()||step(b,dt))boss=null}
$('mx').addEventListener('click',()=>{const g=G;$('mwear').hidden=true;if(g&&!g.test&&g.m&&g.pl){bossOut(g.m,g.won,g.held1);g.pl=0}});
function wearWin(i){S.wr.push(i);lastW=i;$('mwear').hidden=false;$('mwear').textContent=`ใส่ ${PL[i][0]} เลย`}
$('mwear').onclick=()=>{if(lastW==null)return;const i=lastW;S.me[PL[i][10]=='hat'?'hat':'gl']=PL[i][8];$('mwear').hidden=true;avatar();say('ใส่แล้ว! ดูตัวเองได้ที่เคาน์เตอร์หรือรูปโปรไฟล์');snd(659,880);save()};

/* ---- หน้าสร้างตัวละครและตู้เสื้อผ้า ---- */
let mkTab='ear',mkT=0;const MT5=[['ear','ตัวละคร'],['h','ทรงผม'],['f','ชุด'],['hat','หมวก'],['gl','แว่น']];
function openMk(first){hide();pick1(null);$('mk').hidden=false;mkHair=first?0:1;mkTab=first||typeof first!='string'?'ear':first;$('mkt').textContent=first?'Puifai Town: สร้างตัวละครของคุณ':'แต่งตัว';$('mkx').hidden=!!first;$('mknw').hidden=!first;$('mkn').value=S.pf.n;$('mkok').textContent=first?'เริ่มเกม':'เสร็จแล้ว';mkFill();tutTick()}
/* สัตว์เริ่มแบบไม่มีผม จะได้เห็นหูและเขาชัด จนกว่าจะเลือกทรงผมเอง */
let mkHair=0;const hairFor=i=>mkHair?S.me.h:i?0:1;
function mkFill(){const q=S.me,first=!S.mk,T=MT5.filter(t=>!first||(t[0]!='hat'&&t[0]!='gl')),sw=(k,L,ix)=>`<div class="mks" role="group" aria-label="สี">${ix.map(i=>`<button data-m="${k}:${i}" class="${q[k]==i?'on':''}" aria-pressed="${q[k]==i}" aria-label="สี ${i+1}" style="background:${L[i]}"></button>`).join('')}</div>`;
 let n=0,N=[],col='',note='';if(mkTab=='ear'){const e=MEAR[q.ear];if(VAR[e])col=sw('c',VAR[e].map(x=>`linear-gradient(135deg,${x[0]} 52%,${x[1]} 52%)`),VAR[e].map((_,i)=>i));else col=sw('c',MCOL,e=='cotton'?[...new Set([...HUMAN,q.c])]:MCOL.map((_,i)=>i))}
 if(mkTab=='h'){N=HAIR;if(q.h)col=sw('hc',MHC,MHC.map((_,i)=>i))}if(mkTab=='f'){N=FIT;col=sw('cl',MCL,MCL.map((_,i)=>i))}
 const w=mkTab=='hat'||mkTab=='gl',b0=i=>mkTab=='hat'?HTI[i]:GT0+i,cn=mkTab=='hat'?HTN:GTN,mk=MT.findIndex(d=>d.cat==(mkTab=='hat'?'hat':'gls'));let grid;
 if(w){const has=i=>S.wr.includes(b0(i));n=Array.from({length:cn},(_,i)=>i).filter(has).length;grid=[-1,...Array(cn).keys()].map(i=>i<0||has(i)?`<button data-m="${mkTab}:${i}" class="${q[mkTab]==i?'on':''}" aria-pressed="${q[mkTab]==i}"><canvas width="120" height="120" data-w="${i}"></canvas><span>${i<0?'ไม่ใส่':PL[b0(i)][0]}</span></button>`:`<div class="lk"><canvas width="120" height="120" data-i="q${b0(i)}"></canvas><span>ยังไม่มี</span></div>`).join('');const o=mach().find(m=>m.k==mk);note=`<div class="mkg"><span>มี ${n}/${cn} แบบ คีบเองจาก${MT[mk].n}</span><button class="buy" data-go="${o?1:0}">${o?'ไปคีบ':S.lv<MT[mk].lv?'เลเวล '+MT[mk].lv:'ไปซื้อตู้'}</button></div>`}
 else if(mkTab=='ear')grid=ROST.map(z=>{const i=MEAR.indexOf(z.e),ok=S.lv>=z.lv||q.ear==i;return ok?`<button data-m="ear:${i}" class="${q.ear==i?'on':''}" aria-pressed="${q.ear==i}"><canvas width="120" height="120" data-w="${i}"></canvas><span>${z.n}</span></button>`:`<div class="lk"><canvas width="120" height="120" data-w="${i}" data-lk="1"></canvas><span>${z.n}<br>ปลดล็อกเลเวล ${z.lv}</span></div>`}).join('')+SOON.map(n=>`<div class="lk"><b class="qm">?</b><span>${n}<br>เร็วๆ นี้</span></div>`).join('');
 else grid=N.map((t,i)=>`<button data-m="${mkTab}:${i}" class="${q[mkTab]==i?'on':''}" aria-pressed="${q[mkTab]==i}"><canvas width="120" height="120" data-w="${i}"></canvas><span>${t}</span></button>`).join('');
 $('mktb').innerHTML=T.map(t=>`<button data-t="${t[0]}" class="${t[0]==mkTab?'on':''}" aria-pressed="${t[0]==mkTab}">${t[1]}</button>`).join('');const g=$('mkg'),y=g.scrollTop;g.innerHTML=note+col+`<div class="mkgr">${grid}</div>`+(first&&mkTab=='ear'?'<small>หมวกและแว่นคีบได้จากตู้ในร้าน เปลี่ยนชุดทีหลังได้ที่รูปโปรไฟล์</small>':'');g.scrollTop=y;
 g.querySelectorAll('canvas[data-w]').forEach(v=>{const c=v.getContext('2d'),i=+v.dataset.w,L=lookOf({...q,[mkTab]:i,...(mkTab=='ear'?{h:hairFor(i)}:{})}),z=w?1.950:2.200;c.translate(60,117);c.scale(z,z);person(c,0,0,L,0,1,{ns:1});if(v.dataset.lk){c.globalCompositeOperation='source-in';c.setTransform(1,0,0,1,0,0);c.fillStyle='#aaa3b3';c.fillRect(0,0,999,999)}});g.querySelectorAll('canvas[data-i]').forEach(v=>{const c=v.getContext('2d'),i=+v.dataset.i.slice(1);plush(c,i,60,100,3);c.globalCompositeOperation='source-in';c.setTransform(1,0,0,1,0,0);c.fillStyle='#b9b3c0';c.fillRect(0,0,999,999)});
 $('mkw').textContent=w?wearTxt(meLook())||'ยังไม่ได้ใส่อะไร':''}
function mkDraw(dt){mkT+=dt;const v=$('mkc'),c=v.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,v.width,v.height);c.setTransform(2,0,0,2,0,0);ell(c,110,188,92,18,'#ffffffb0');ell(c,110,185,74,13,'#ffe3ec');const tw=mkT%7,bk=tw>5.200&&tw<6.400;c.save();c.translate(110,184);c.scale(3.6,3.6);person(c,0,0,meLook(),bk?3:tw>3.500&&tw<5.200?1:0,mkT,{});c.restore()}
function mkClose(){$('mk').hidden=true;if(!S.mk){S.mk=1;S.pf.n=$('mkn').value.trim().slice(0,20);snd(523,659,784,1047)}avatar();save();hud()}
$('mktb').onclick=e=>{const b=e.target.closest('[data-t]');if(b){mkTab=b.dataset.t;$('mkg').scrollTop=0;mkFill();const n=$('mktb').querySelector(`[data-t="${mkTab}"]`);n&&n.focus()}};
$('mkg').onclick=e=>{const g=e.target.closest('[data-go]');if(g){const k=mkTab=='hat'?'hat':'gls',o=mach().find(m=>MT[m.k].cat==k);mkClose();if(o){if(S.tries<1||cnt(o)<1)return show('mach',o);return openMini(o)}PG.shop='m';return show('shop')}const b=e.target.closest('[data-m]');if(!b)return;const [k,i]=b.dataset.m.split(':');if(k=='h')mkHair=1;if(k=='ear'){S.me.h=hairFor(+i);if(!+i&&!HUMAN.includes(S.me.c))S.me.c=8}S.me[k]=+i;snd(620);mkFill();const n=$('mkg').querySelector(`[data-m="${k}:${i}"]`);n&&n.focus({preventScroll:true})};
$('mkr').onclick=()=>{const q=S.me,r=n=>R()*n|0;const A=ROST.filter(z=>S.lv>=z.lv);Object.assign(q,{ear:MEAR.indexOf(A[r(A.length)].e),c:r(MCOL.length),h:r(HAIR.length),hc:r(MHC.length),f:r(FIT.length),cl:r(MCL.length)});mkHair=1;if(!q.ear)q.c=HUMAN[r(5)];snd(500,700);mkFill()};
$('mkok').onclick=$('mkx').onclick=mkClose;
$('mk').addEventListener('keydown',e=>{e.stopPropagation();if(e.key=='Escape'&&S.mk)mkClose()});
