/* ===== ระบบเสริม: ออเดอร์ กระแส มุมแลกของ สาขา ===== */
/* กระแสประจำสัปดาห์ */
const mcat=d=>d.cat||(d.gacha?'gacha':'plush'),catN=k=>k=='plush'?'ตุ๊กตา':k=='gacha'?'กาชาปอง':CAT[k];
function pickTrend(no){const L=[...new Set(MT.filter((d,i)=>d.lv<=S.lv&&ready(i)).map(mcat))].filter(k=>k!=no);return pick(L)||'plush'}
function trend(){const w=Math.floor((S.day-1)/7);if(!S.tr||S.tr.w!==w){const k=S.tr&&S.tr.w===w-1&&S.tr.n?S.tr.n:pickTrend(S.tr&&S.tr.k);S.tr={w,k,n:pickTrend(k)}}return S.tr}
const trLeft=()=>7-(S.day-1)%7,hot=m=>mcat(MT[m.k])==trend().k,hasHot=()=>mach().some(m=>hot(m)&&cnt(m)>0);
/* ออเดอร์จากลูกค้าประจำ */
const OTX=['วันเกิดลูกใกล้มาแล้ว อยากได้{x}ให้เขา','หลานสอบผ่าน อยากให้{x}เป็นรางวัล','ตามหา{x}มานาน ช่วยหน่อยนะ','อยากได้{x}ไปวางบนโต๊ะทำงาน','สัญญากับเพื่อนไว้ว่าจะเอา{x}ไปฝาก','ฝันเห็น{x}ทั้งคืนเลย ต้องคีบให้ได้'];
const otext=o=>OTX[o.x].replace('{x}',PL[o.id][0]),opay=o=>200+PL[o.id][7]*3,ohas=o=>mach().some(m=>m.c[o.id]>0);
function newOrder(){if(S.ord.length>1)return;const L=PL.map((_,i)=>i).filter(i=>PL[i][10]!='giant'&&canBuy(i)&&!S.ord.some(o=>o.id==i)&&mach().some(m=>fits(m,i))),r=RG.map((_,i)=>i).filter(i=>!S.ord.some(o=>o.r==i));if(!L.length||!r.length)return;const id=pick(L),o={r:pick(r),id,due:S.day+(PL[id][6]>150?2:1),x:R()*OTX.length|0,nx:0};S.ord.push(o);toast(`${RG[o.r].n}: "${otext(o)}"`,1);dirty=1}
function dayOrders(){for(const o of S.ord.filter(o=>o.due<S.day)){S.sat=Math.max(0,S.sat-4);toast(`${RG[o.r].n} ไม่ได้${PL[o.id][0]}ทันเวลา เสียดายจัง`,1)}S.ord=S.ord.filter(o=>o.due>=S.day);if(S.day>=2&&(!S.ord.length||R()<.5))newOrder()}
function tickOrders(){if(!S.open)return;for(const o of S.ord)if(T0>o.nx&&!cus.some(e=>e.reg===o.r)){o.nx=T0+50;spawn('regular',o)}}
function orderDone(e){const o=e.ord,p=opay(o);S.ord=S.ord.filter(q=>q!==o);e.ord=null;S.coin+=p;S.d.oth+=p;S.reg[o.r].v++;S.st.ord++;S.sat=Math.min(100,S.sat+4);e.sat=100;party=Math.max(party,performance.now()+7000);addXp(20);snd(523,659,784,1047,1319);toast(`${RG[o.r].n} ได้${PL[o.id][0]}แล้ว! ขอบคุณด้วยเงิน ${fm(p)} Coins`,1);dirty=1}
/* มุมแลกของซ้ำ: ของซ้ำ 3 ชิ้นแลกชิ้นใหญ่ 1 ชิ้นที่เคาน์เตอร์ ของที่รับมาเข้าคลังร้าน */
const tradeOK=i=>PL[i][7]>=150,dupPool=()=>Object.keys(S.won).map(Number).filter(i=>PL[i][4]<2&&!['toy','btoy','snack','box','ball','hat','gls'].includes(PL[i][10]));
function giveDup(e){const L=dupPool();if(S.tp!=null&&S.inv[S.tp]>0&&L.length&&!e.ord&&R()<.14&&!cus.some(c=>c.dup))e.dup=[pick(L),pick(L),pick(L)]}
function tickTrade(e,dt){if(!step(e,dt))return;const o=desk();if(!o){e.st='look';e.w=.3;return}e.dir=e.x>o.x+2?2:e.y>o.y+2?3:e.x<o.x?0:1;if((e.t+=dt)<2)return;if(S.tp!=null&&S.inv[S.tp]>0){S.inv[S.tp]--;e.dup.forEach(i=>S.inv[i]=(S.inv[i]||0)+1);e.hold=S.tp;e.sat+=16;S.st.trade++;bub(e,'heart',2.5);float(o,'แลกแล้ว!','#ffe15a');dirty=1}else{e.sat-=2;bub(e,'sad',1.5)}e.dup=null;e.st='look';e.w=1}
const SHORT=['ร้านหลัก','ห้าง','สถานีรถไฟ','ริมทะเล'];
/* สาขา: แต่ละสาขามีผังร้านและพนักงานของตัวเอง ใช้เงิน คลัง และเลเวลร่วมกัน */
const SF2=['N','obj','dirt','theme','wl','staff','rate','sat','ret','stay','avgp'],shopN=i=>i?BR[i-1].n:'ร้านหลัก',owned=i=>!i||!!BRON&&S.br[i-1]>0;
const stripO=L=>L.map(o=>{const q={...o};TMP.forEach(k=>delete q[k]);return q});
function shInc(i){const h=S.sh[i],l=i?S.br[i-1]:1,b=i?BR[i-1].day*(1+.4*(l-1)):0;return Math.round(Math.max(b,(h&&h.avgp||0)*.7))}
function goShop(i){if(i==S.cur||!owned(i))return;crew.forEach(e=>dropBag(e.s));for(const e of cus){S.pool+=e.tok||0}const h={};for(const k of SF2)h[k]=k=='obj'?stripO(S.obj):S[k];S.sh[S.cur]=h;let n=S.sh[i];if(!n){const f=fresh();n={};for(const k of SF2)n[k]=f[k];n.staff=[{...hireable(S.lv),role:0}]}delete S.sh[i];for(const k of SF2)S[k]=n[k];S.cur=i;reset();save();toast(`ตอนนี้อยู่ที่${shopN(i)}`,1);dirty=1}
