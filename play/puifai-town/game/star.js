/* ===== จอจับภาพ Legendary: กล้องตามตัวลูกค้าที่ได้ของระดับ Legendary 10 วินาที ===== */
const LEGT=10,LC={e:null,id:0,t:0,q:[],gone:0,last:0,on:0,demo:0,x:null,a:null,y:null};
function legCam(e,id,demo){if(!demo)S.st.leg++;if(LC.e===e){LC.id=id;LC.t=LEGT;return legFill()}if(LC.e){if(LC.q.length<3)LC.q.push([e,id]);return}legOpen(e,id,demo)}
function legOpen(e,id,demo){Object.assign(LC,{e,id,t:LEGT,gone:0,last:performance.now(),demo:demo?1:0,x:null,a:null,y:null});legFill();snd(784,988,1175,1568)}
function legFill(){const e=LC.e,b=$('leg');$('legn').textContent=(LC.demo?'ตัวอย่าง: ':'')+(e.reg!=null?RG[e.reg].n:CT[e.ty].n);$('legp').textContent=PL[LC.id][0];const c=$('legi');c.dataset.i='p'+LC.id;icon(c);
 if(!b.on){b.on=1;$('legx').onclick=ev=>{ev.stopPropagation();legNext()};
  /* แตะจอเล็ก: พากล้องหลักไปหาลูกค้าคนนั้น */$('legb').onclick=()=>{const w=LC.e;if(!w||!cus.includes(w))return;const p=G2(w.x,w.y);cam.p=1;cam.x=p[0];cam.y=p[1];clampCam();pick1(w)}}}
function legNext(){LC.e=null;let n;while(n=LC.q.shift())if(cus.includes(n[0]))return legOpen(n[0],n[1]);LC.on=0;$('leg').hidden=true;document.body.classList.remove('legon')}
/* เรียกทุกเฟรม นับเวลาจริง ไม่เร็วขึ้นตามปุ่มเร่งเวลา และหยุดนับตอนเปิดหน้าคีบเองหรือถ่ายรูป */
function legTick(){if(!LC.e)return;const n=performance.now(),d=Math.min(.5,(n-LC.last)/1000),b=$('leg'),hid=!$('mini').hidden||!$('mk').hidden||!!photo;LC.last=n;LC.on=hid?0:1;b.hidden=hid;document.body.classList.toggle('legon',!hid);if(hid)return;b.classList.toggle('sh',!$('sheet').hidden);
 LC.t-=d;$('legt').style.width=cl(LC.t/LEGT*100,0,100)+'%';if(!cus.includes(LC.e)&&(LC.gone+=d)>1.5)LC.t=0;if(LC.t<=0)return legNext();if(!V3)leg2D()}
/* กระดาษสีเล็ก ๆ ช่วงแรก */
function legConf(c,W,H){const a=LEGT-LC.t;if(a>4.5||calm.matches)return;c.globalAlpha=cl((4.5-a)*1.5,0,1);for(let i=0;i<22;i++){const s=(i*.618)%1,y=((a*(.32+s*.25)+i*.137)%1.150-.1)*H,x=((i*.381+Math.sin(a*2+i)*.03)%1)*W,r=W*.014;c.save();c.translate(x,y);c.rotate(a*3+i);c.fillStyle=BC[i%5];c.fillRect(-r,-r*.6,r*2,r*1.2);c.restore()}c.globalAlpha=1}
/* โหมด 2D: วาดตัวลูกค้ากับของที่ได้ */
function leg2D(){const v=$('legc'),c=v.getContext('2d'),W=v.width,H=v.height,e=LC.e,T=TH[S.theme];c.setTransform(1,0,0,1,0,0);c.fillStyle=T.w;c.fillRect(0,0,W,H);c.fillStyle=T.f;c.fillRect(0,H*.7,W,H);const s=H/82;c.setTransform(s,0,0,s,W/2,H*.86);person(c,0,0,e.look,e.dir||0,e.ph||0,{walk:e.walk,yay:e.yay});ps(c,LC.id,24,0,.9);c.setTransform(1,0,0,1,0,0);legConf(c,W,H)}
function legDemo(){const L=cus.filter(e=>e.y<S.N&&e!==LC.e),I=PL.map((_,i)=>i).filter(i=>PL[i][4]==4&&!PL[i][10]);if(!L.length)return toast('ต้องมีลูกค้าอยู่ในร้านก่อนนะ');hide();legCam(pick(L),pick(I),1)}
