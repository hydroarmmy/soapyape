/* ===== สถานะเกมและตัวช่วย ===== */
const $=i=>document.getElementById(i),R=Math.random,pick=a=>a[R()*a.length|0],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),fm=n=>Math.round(n).toLocaleString('en-US'),sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const day0=()=>({rev:0,plush:0,wage:0,fix:0,vend:0,vcost:0,sold:0,inv:0,oth:0,cus:0,play:0,win:0,tok:0,ret:0,mt:MT.map(()=>0)});
const newM=(k,x,y,c={})=>({t:'m',k,x,y,r:0,c,plan:{...c},w:1,th:3,cond:100,tok:0,p:0,s:0,cc:0,q:0,rev:0,plays:0,wins:0,dr:0,dp:0,dw:0,pop:50,dg:0,di:0});
const newX=(k,x,y)=>({t:'x',k,x,y,r:0,tok:XT[k].cap,s:0,c:0,n:0});
const newV=(k,x,y)=>({t:'v',k,x,y,r:0,st:0,pr:1,rev:0,sold:0,ds:0});
function hireable(lv=1){const st={};for(const k of['spd','wrk','acc','svc'])st[k]=cl(2+(R()*6|0)+(lv/3|0),1,10);const w=70+(st.spd+st.wrk+st.acc+st.svc)*4;return{n:pick(NAMES),...st,perk:R()*5|0,sta:100,hap:75,wage:w,lv:1,role:0,zone:0,shift:0,col:pick(LOOKC),ear:pick(folk(lv))}}
const fresh=()=>({v:2,name:'ร้านคีบปุยฝ้าย',coin:1500,pool:200,lv:1,xp:0,rate:45,sat:60,ret:30,stay:0,N:12,theme:0,themes:[0],wl:0,mu:{g:'rand',v:50},open:true,auto:true,mute:false,cur:0,sh:{},avgp:0,ord:[],tr:null,tp:null,tut:0,rs:{k:-1,s:0,p:0,t:0,d:[]},me:ME0(),wr:[],mk:0,pf:{n:'',img:''},best:null,day:1,clock:0,d:day0(),hist:[],inv:{0:6,1:6,2:4},won:{},own:{},sets:[],dirt:[],q:0,reg:RG.map(()=>({v:0,w:0,g:0,h:0,e:0})),ev:-1,br:[0,0,0],tries:5,st:{cus:0,tok:0,play:0,win:0,profit:0,fix:0,col:0,sold:0,ord:0,trade:0,tut0:0,leg:0},tro:[],at:Date.now(),
 staff:[{...hireable(),n:'จี๊ด',role:0,spd:5,wrk:5,acc:5,svc:6,wage:120,col:'#ffe15a',ear:'leaf'}],cand:[0,1,2].map(()=>hireable()),
 obj:[newM(0,3,0,{0:4,1:3}),newM(0,7,0,{2:4,0:3}),newX(0,0,7),{t:'c',x:0,y:3,r:1},{t:'d',k:0,x:0,y:0,r:0},{t:'d',k:0,x:11,y:0,r:0}]});
let S=null,dirty=1,spd=1,cus=[],crew=[],fx=[],T0=0,held=null,ghost=null;
const mach=()=>S.obj.filter(o=>o.t=='m'),xch=()=>S.obj.filter(o=>o.t=='x'),vend=()=>S.obj.filter(o=>o.t=='v'),decs=k=>S.obj.filter(o=>o.t=='d'&&(!k||DC[o.k].k==k));
const size=o=>o.t=='m'?MT[o.k].w:o.t=='d'?DC[o.k].w+(DC[o.k].k=='room'?(o.lv||1)-1:0):2,cap=m=>Math.round(MT[m.k].cap*(1+.2*(m.cc||0))),xcap=o=>Math.round(XT[o.k].cap*(1+.5*(o.c||0))),cnt=m=>m.k==4?(m.c.g||0):sum(m.c),mlv=m=>1+Math.floor(((m.p||0)+(m.s||0)+(m.cc||0)+(m.q||0))/4);
const upk={p:'p',s:'s',c:'cc',q:'q'},ucost=(m,k)=>Math.round(MT[m.k].cost*.3*(m[upk[k]]+1)/10)*10,xucost=(o,k)=>Math.round(XT[o.k].cost*.5*(o[k]+1)/10)*10,mcost=k=>Math.round(MT[k].cost*(1+.06*Math.max(0,mach().filter(m=>m.k==k).length-(k?0:2)))/10)*10;
const toys=m=>{if(m.tl&&m.ck===m.cv)return m.tl;const a=[];for(const i in m.c)if(i!='g')for(let j=0;j<m.c[i];j++)a.push(+i);m.ck=m.cv;return m.tl=a},touch=m=>{m.cv=(m.cv||0)+1;dirty=1};
/* ของที่โชว์ในช่องของตู้ช่องแบ่ง: เลือกให้หลากหลายเมื่อมีมากกว่าจำนวนช่อง */
const slotL=m=>{const L=toys(m),n=MT[m.k].slot[0]*MT[m.k].slot[1];return L.length<=n?L:Array.from({length:n},(_,i)=>L[Math.floor((i*4%n)*L.length/n)])};
const fits=(m,i)=>{const d=MT[m.k],p=PL[i];if(d.cats)return d.cats.includes(p[10]);if(d.cat||p[10])return d.cat===p[10];return !d.gacha&&d.sz.includes(p[5])&&(p[4]==5||p[4]>=(d.rmin||0))};
const need=()=>Math.round(40*S.lv**1.7),evNow=()=>{const c=Math.floor((S.day-1)/10),d=(S.day-1)%10;return{i:c%4,on:d>=4,id:c,left:10-d,wait:4-d}},evOn=()=>{const e=evNow();return e.on&&S.ev==e.id};
const plv=i=>{const p=PL[i],d=p[10]&&MT.find(m=>m.cat==p[10]);return p[10]?(d?d.lv+[0,0,0,1,2][p[4]]:99):RAR[p[4]][2]};
/* ตู้ที่วิจัยเสร็จแล้ว หรือไม่ต้องวิจัย และหมวดของที่มีตู้ใส่ได้แล้ว */
const LP=MT.map((_,i)=>i).filter(i=>MT[i].rs).sort((a,b)=>MT[a].lv-MT[b].lv),ready=i=>!MT[i].rs||S.rs.d.includes(i),catOk=c=>MT.some((d,i)=>(d.cat==c||(d.cats||[]).includes(c))&&ready(i));
const canBuy=i=>{const p=PL[i];if(p[10])return catOk(p[10])&&p[10]!='toy'&&p[10]!='btoy'&&S.lv>=plv(i);return p[4]<5?S.lv>=RAR[p[4]][2]:(evOn()&&evNow().i==p[9])||S.lv>=5},pcost=i=>PL[i][4]==5&&!(evOn()&&evNow().i==PL[i][9])?PL[i][6]*2:PL[i][6];
const winR=m=>Math.max(.04,WIN[m.w].r+.01*m.p+(MT[m.k].wb||0)),maxStaff=()=>2+(S.lv>>1)+(S.rate>=40?1:0)+(S.rate>=80?1:0),clean=()=>cl(100-S.dirt.length*900/(S.N*S.N),0,100),beauty=()=>decs().reduce((a,d)=>a+DC[d.k].b+(d.d!=null?2+PL[d.d][4]*3:0),0)+(S.wl?WL.b:0),variety=()=>cl(new Set(mach().map(m=>m.k)).size*13+new Set(mach().flatMap(m=>Object.keys(m.c))).size*5,0,100);
/* ของตกแต่งทำให้ลูกค้าอยากอยู่นาน: คืนตัวคูณ 1 ถึง 2.4 ใช้กับเวลารอคิว จำนวนตาที่เล่น และการแวะชมร้าน */
const cozy=()=>beauty()+decs().reduce((a,d)=>a+(DC[d.k].cf||0)*6,0)+new Set(vend().filter(v=>v.st>0).map(v=>v.k)).size*6,stayF=()=>1+1.4*(1-Math.exp(-cozy()/70));
const okM=()=>{const m=mach();return m.length?m.filter(z=>!z.broken&&cnt(z)>0).length/m.length*100:0},rateT=()=>cl(S.sat*.55+clean()*.15+variety()*.12+okM()*.08+Math.min(100,beauty()*1.6)*.1,0,100);
function spend(n,k){if(S.coin<n)return false;S.coin-=n;if(k)S.d[k]+=n;dirty=1;return true}
function float(o,t,f='#fff'){fx.push({x:o.x+size(o)/2,y:o.y+size(o)/2,z:(o.t=='m'?MT[o.k].h:56)+10,t,f,a:0})}
function addXp(n){S.xp+=n;while(S.xp>=need()){S.xp-=need();S.lv++;const g=S.lv*250;S.coin+=g;S.d.oth+=g;snd(523,659,784,1047);toast(`ร้านเลเวล ${S.lv}! +${fm(g)} Coins`+(UNL[S.lv]?` ปลดล็อก ${UNL[S.lv]}`:''),1);const nw=ROST.find(r=>r.lv==S.lv);if(nw)toast(`เพื่อนใหม่ "${nw.n}" มาแล้ว! แวะมาเที่ยวร้านและเลือกเป็นตัวละครของคุณได้`,1);dirty=1}}

/* ===== กริดและเส้นทาง ===== */
let OC=null;const door=()=>S.N>>1;
function occ(skip){const N=S.N,g=new Uint8Array(N*N);for(const o of S.obj){if(o===skip||(o.t=='d'&&DC[o.k].k=='pile'))continue;const w=size(o);for(let i=0;i<w;i++)for(let j=0;j<w;j++)g[o.x+i+(o.y+j)*N]=1}return g}
const grid=()=>OC||(OC=occ()),regrid=()=>{OC=null;order=null};let order=null;
function front(o,k=0,ch=0){const w=size(o),m=((w-1)>>1)+ch;return o.r?[o.x+w+k,o.y+m]:[o.x+m,o.y+w+k]}
function flood(a,g){const N=S.N,f=new Int16Array(N*N).fill(-1),q=[a[0]+a[1]*N];f[q[0]]=q[0];for(let h=0;h<q.length;h++){const c=q[h],x=c%N,y=c/N|0;if(x>0&&f[c-1]<0&&!g[c-1]){f[c-1]=c;q.push(c-1)}if(y>0&&f[c-N]<0&&!g[c-N]){f[c-N]=c;q.push(c-N)}if(x<N-1&&f[c+1]<0&&!g[c+1]){f[c+1]=c;q.push(c+1)}if(y<N-1&&f[c+N]<0&&!g[c+N]){f[c+N]=c;q.push(c+N)}}return f}
function go(e,t){const N=S.N,a=[cl(Math.floor(e.x),0,N-1),cl(Math.floor(e.y),0,N-1)];if(t[0]<0||t[1]<0||t[0]>=N||t[1]>=N)return false;const f=flood(a,grid()),s=a[0]+a[1]*N;let c=t[0]+t[1]*N;if(f[c]<0)return false;const p=[];while(c!=s){p.unshift([c%N+.5,(c/N|0)+.5]);c=f[c]}
 const o=[];p.forEach((q,i)=>{const n=p[i+1],l=o[o.length-1]||[e.x,e.y];if(n&&((n[0]==q[0]&&q[0]==l[0])||(n[1]==q[1]&&q[1]==l[1])))return;o.push(q)});if(!o.length)o.push([t[0]+.5,t[1]+.5]);e.path=o;return true}
function valid(o,skip){const N=S.N,D=door(),w=size(o);if(o.x<0||o.y<0||o.x+w>N||o.y+w>N)return false;const rug=o.t=='d'&&DC[o.k].k=='pile';if(!rug&&o.y+w>N-2&&o.x<=D&&o.x+w>D-1)return false;
 for(const q of S.obj){if(q===skip)continue;if(rug!=(q.t=='d'&&DC[q.k].k=='pile'))continue;const v=size(q);if(o.x<q.x+v&&q.x<o.x+w&&o.y<q.y+v&&q.y<o.y+w)return false}
 const g=occ(skip);if(!rug)for(let i=0;i<w;i++)for(let j=0;j<w;j++)g[o.x+i+(o.y+j)*N]=1;const f=flood([D,N-1],g);for(const m of[...S.obj.filter(q=>q!==skip&&(q.t!='d'&&q.t!='c')),...(o.t!='d'&&o.t!='c'?[o]:[])]){const t=front(m);if(t[0]>=N||t[1]>=N||f[t[0]+t[1]*N]<0)return false}if(o.t=='d'&&DC[o.k].k=='room'){let k=0;for(let i=1;i<w;i++)for(const c of[[o.x+w,o.y+i],[o.x+i,o.y+w]])if(c[0]<N&&c[1]<N&&f[c[0]+c[1]*N]>=0)k++;if(!k)return false}return true}
function step(e,dt){if(!e.path||!e.path.length)return true;const p=e.path[0],dx=p[0]-e.x,dy=p[1]-e.y,d=Math.hypot(dx,dy),s=e.sp*dt;if(Math.abs(dx)>Math.abs(dy))e.dir=dx>0?0:2;else if(d>.01)e.dir=dy>0?1:3;if(d<=s){e.x=p[0];e.y=p[1];e.path.shift()}else{e.x+=dx/d*s;e.y+=dy/d*s}e.walk=true;return false}
function roam(e){for(let i=0;i<8;i++){const x=R()*S.N|0,y=R()*S.N|0;if(!grid()[x+y*S.N]&&go(e,[x,y]))return}}

/* ===== ลูกค้า ===== */
let spawnT=1;
/* ของที่ชอบ: สุ่มจากตุ๊กตา หรือของรางวัลหมวดที่ร้านมีตู้อยู่ */
function favPick(){const C=[...new Set(mach().map(m=>MT[m.k].cat).filter(Boolean))];if(C.length&&R()<.45){const k=pick(C),L=PL.map((_,i)=>i).filter(i=>PL[i][10]==k);return pick(L)}return R()*18|0}
/* เปิดกล่องสุ่ม: 3 แบบปกติ และตัวลับ 6% */
function openBox(id){const base=PL.findIndex(p=>p[10]=='toy')+(PL[id][8]?4:0);return R()<.06?base+3:base+(R()*3|0)}
function spawn(ty,od){const N=S.N,l=R()<.5,y=N+3.6+R()*2,x=l?-20:N+22;let reg=null;if(!ty){let L=Object.keys(CT).filter(k=>S.lv>=(CT[k].lv||1)&&S.rate>=(CT[k].rt||0)),t=L.reduce((a,k)=>a+CT[k].p,0)*R();ty=L.find(k=>(t-=CT[k].p)<0)||'casual'}
 if(ty=='regular'){const f=RG.map((_,i)=>i).filter(i=>!cus.some(e=>e.reg===i));if(!f.length)ty='casual';else reg=od?od.r:pick(f)}
 if(reg!=null&&!od)od=S.ord.find(o=>o.r===reg);
 const c=CT[ty],K=mkLook();K.acc=c.acc;K.gl=c.gl||K.gl;if(ty=='student')K.s=.84;if(reg!=null)Object.assign(K,{col:RG[reg].col,cl:RG[reg].cl,ear:RG[reg].ear,s:1,...(S.reg[reg].h?{hat:S.reg[reg].h-1}:{}),...(S.reg[reg].e?{eye:S.reg[reg].e-1}:{})});
 const e={id:Math.random(),x,y,look:K,ty,reg,ph:R()*9,dir:0,sp:2.7+R()*.9,st:'in',mon:Math.round(c.m[0]+R()*(c.m[1]-c.m[0])),tok:0,sat:58,plays:0,loss:0,got:[],vis:0,ate:[],fd:Math.round(ty=='rich'?300:40+R()*130),fav:od?od.id:reg!=null?RG[reg].f:favPick(),w:0};if(od){e.ord=od;const t=Math.min(...mach().filter(m=>fits(m,od.id)).map(m=>MT[m.k].tok),60);e.mon=Math.max(e.mon,t*9)}else giveDup(e);
 if(R()<.18&&ty=='casual'){e.st='gone';e.path=[[l?N+22:-20,y]]}else e.path=[[door()+.1,y],[door()+.1,N+.6],[door()+.5,N-.5]];cus.push(e);return e}
function unq(e){const m=e.m;if(!m)return;const i=m.ql?m.ql.indexOf(e):-1;if(i>=0){m.ql.splice(i,1);if(i==0&&m.t=='m'){m.an=0;m.got=null}m.ql.forEach((z,k)=>{if(z.st=='queue')qgo(z,m,k)})}e.m=null}
function qgo(e,m,k){const n=m.t=='x'?1+m.n:1;let ok=false;if(k<n)ok=go(e,front(m,0,k-(n>1?1:0)))||go(e,front(m));else for(let j=k-n+1;j>0&&!ok;j--)ok=go(e,front(m,j));return ok||go(e,front(m))}
function join(e,m){if(m.t=='m'&&MT[m.k].spin)return spinJoin(e,m);m.ql=m.ql||[];unq(e);e.m=m;m.ql.push(e);e.st='queue';e.w=0;if(!qgo(e,m,m.ql.length-1)){unq(e);return false}return true}
function choose(e){let b=null,bv=-9;const pat=1+Math.min(2,decs('bench').length*.35);for(const m of mach()){const d=MT[m.k],ql=(m.ql||[]).length;if(m===held||m.broken||cnt(m)<1||d.tok>e.tok+e.mon||(d.spin?!freeSides(m).length:ql>=2+pat))continue;const L=toys(m);if(e.ord&&!L.includes(e.ord.id))continue;let v=R()*2.4+(hot(m)?3.2:0)-(d.spin?-.35:1.1)*ql+m.pop/90+(d.gacha?-.2:0);const ra=L.length?L.reduce((a,i)=>a+Math.min(4,PL[i][4]==5?3:PL[i][4]),0)/L.length:0;v+=ra*(e.ty=='collector'?1.2:.3);if(L.includes(e.fav))v+=1.5;if(d.cat){if(e.ty=='collector'&&(d.cat=='box'||d.cat=='fig'||d.cat=='card'))v+=1.2;if(e.ty=='student'&&(d.cat=='key'||d.cat=='snack'||d.cat=='card'))v+=.8;if(d.ball&&(e.ty=='student'||e.ty=='collector'))v+=.7;if(e.ty=='rich'&&(d.cat=='elec'||d.cat=='giant'))v+=1;if(d.cat=='snack'&&!(e.fed>1))v+=.4}if(e.ty=='student'||e.ty=='casual')v-=d.tok/14;if(e.ty=='rich')v+=d.tok/14;if(m===e.lastM)v-=1;if(v>bv){bv=v;b=m}}return b}
function decide(e){const m=choose(e);if(!m){if(!e.plays)e.sat-=e.waited?0:8;return false}e.want=m;const c=MT[m.k].tok;if(e.tok>=c)return join(e,m);const X=xch().filter(x=>x!==held).sort((a,b)=>((a.ql||[]).length-a.n)-((b.ql||[]).length-b.n))[0];if(!X)return false;return join(e,X)}
function bub(e,k,d=2){e.bub=k;e.bt=d}
function leave(e){unq(e);e.st='out';const D=door(),N=S.N,x=R()<.5?-20:N+22,y=N+3.8+R()*2,out=[[D+.1,N+.6],[D+.1,y],[x,y]];if(go(e,[D,N-1]))e.path.push(...out);else e.path=out;if(e.done)return;e.done=1;if(e.in!=null)S.stay+=((T0-e.in)-S.stay)*(S.stay?.06:1);
 e.tok=0;if(clean()<60)e.sat-=8;e.sat+=Math.min(6,beauty()*.08)+decs('drink').length*1.5+crew.filter(c=>c.s.role==0&&!c.off).reduce((a,c)=>a+c.s.svc*.25,0);e.sat*=1+.1*Math.min(3,crew.filter(c=>c.s.perk==3&&!c.off).length);if(!hasHot())e.sat-=2;e.sat=cl(e.sat,0,100);S.sat+=(e.sat-S.sat)*.05;S.ret+=((e.sat>62?100:0)-S.ret)*.05;if(e.sat>62)S.d.ret++;bub(e,e.sat>62?'heart':e.sat<42?'sad':null,3);e.sad=e.sat<42;if(R()<.16)litter(e);
 if(e.reg!=null){const r=S.reg[e.reg];r.v++;if(r.v==4){toast(`${RG[e.reg].n} กลายเป็นขาประจำแล้ว! มีภารกิจพิเศษในเมนูภารกิจ`,1)}}}
/* หิวหรือกระหาย: ยิ่งอยู่นานยิ่งอยากกิน กินแล้วอารมณ์ดีและมีแรงเล่นต่อ */
function snack(e){if(e.ate.length>=1+Math.round(stayF())||e.in==null)return false;const L=vend().filter(v=>v!==held&&v.st>0&&!e.ate.includes(v.k)&&VT[v.k].price[v.pr]<=e.fd&&(v.ql||[]).length<2);if(!L.length)return false;const v=pick(L);if(R()>(.12+.5*Math.min(1,(T0-e.in)/60))/(1+(e.fed||0)*.6)*[1.25,1,.65][v.pr])return false;return join(e,v)}
function vendSale(e,o){const d=VT[o.k],p=d.price[o.pr];if(o.st<1)return;o.st--;e.fd-=p;S.coin+=p;S.d.vend+=p;S.d.vcost+=d.unit;S.d.sold++;S.st.sold++;o.rev+=p;o.sold++;o.ds++;e.ate.push(o.k);e.sat+=d.sat+[2,0,-3][o.pr];if(R()<.55)e.mon+=10;e.waited=0;bub(e,'food'+o.k,3);float(o,'+'+p,'#ffe15a');if(R()<.1)litter(e);dirty=1}
function stockV(o,q){const d=VT[o.k],n=Math.min(d.cap-o.st,Math.floor(S.coin/d.unit));if(n<1){if(!q)toast(o.st>=d.cap?'สินค้าเต็มตู้แล้ว':'Coins ไม่พอเติมสินค้า');return 0}spend(n*d.unit,'inv');o.st+=n;float(o,`เติม ${n} ชิ้น −${fm(n*d.unit)}`);if(!q)snd(440,554);return n}
/* แวะชมของตกแต่งก่อนกลับ ถูกใจแล้วอาจควักเงินเล่นต่อ */
function enjoy(e){const f=stayF();if(f<1.02||e.vis>=1+Math.round((f-1)*2)||R()>.25+(f-1)*.5)return false;const N=S.N,L=decs().filter(d=>d!==held),d=pick(L);if(!d)return false;const w=size(d),g=grid(),rug=DC[d.k].k=='pile';let C=[];if(rug)C=[[d.x,d.y],[d.x+1,d.y+1]];else for(let i=0;i<w;i++)C.push([d.x+i,d.y+w],[d.x+w,d.y+i],[d.x-1,d.y+i],[d.x+i,d.y-1]);C=C.filter(c=>c[0]>=0&&c[1]>=0&&c[0]<N&&c[1]<N&&!g[c[0]+c[1]*N]);if(!C.length)return false;const c=pick(C);unq(e);if(!go(e,c))return false;e.vis++;e.dec=d;e.st='enjoy';e.w=2.5+R()*2.5*f;return true}
function litter(e){const x=Math.floor(e.x),y=Math.floor(e.y);if(x>=0&&y>=0&&x<S.N&&y<S.N&&S.dirt.length<40&&!S.dirt.some(d=>d[0]==x&&d[1]==y))S.dirt.push([x,y,R()*3|0])}
function begin(e,m){const d=MT[m.k];e.st='play';e.t=0;e.tok-=d.tok;m.tok+=d.tok;const v=d.tok*RATE;S.d.rev+=v;S.d.mt[m.k]+=v;m.rev+=v;m.dr+=v;m.plays++;m.dp++;S.d.play++;S.st.play++;e.plays++;m.an=1;m.dur=(d.gacha?2.2:5.2)*.91**m.s;
 let r=winR(m)+e.loss*.03+(e.ty=='lucky'?.15:0);e.win=d.gacha||R()<r;const L=toys(m);m.got=null;if(!d.gacha&&L.length){m.got=L.includes(e.fav)&&R()<(e.ord?.9:.5)?e.fav:pick(L);m.gi=R();m.slip=.58+R()*.25;m.w1=e.win;if(d.slot){const Q=slotL(m);m.sc=Math.max(0,Q.indexOf(m.got));m.got=Q[m.sc]}if(d.drag){/* ลากสะสม: คนต่อไปลากต่อจากที่ค้างไว้ได้ */if(!(m.di>0&&m.c[m.di-1]>0)){m.di=m.got+1;m.dg=0}m.got=m.di-1;m.g0=m.dg;m.g1=Math.min(1,m.dg+(winR(m)+(e.ty=='lucky'?.06:0))*(.55+R()*.9));if(m.g1>.97)m.g1=1;e.win=m.w1=m.g1>=1}}
 m.cond=Math.max(0,m.cond-(1.1-.16*m.q));addXp(d.tok/5)}
/* ฉลองเมื่อมีคนคีบได้: ไฟกะพริบตามเวลาจริง (ไม่เร็วขึ้นตามปุ่มเร่งเวลา) คนใกล้ๆ ร้อง Yah! ไฟยิ่งมี ยิ่งได้ความพอใจ */
let party=0,conf=[],yayS=0;const YAY=1.6,yaying=e=>e.yay>0&&e.yay<=YAY,lights=()=>decs('bulb').length+(S.wl?4:0);
/* คนที่กำลังกดตู้ แลกเหรียญ หรือซื้อของ ไม่ต้องหยุดมาดีใจ รวมถึงคนที่คีบได้เอง */
const busy=c=>['play','splay','swap','buy','trade'].includes(c.st)||!!c.arm;
function cheer(e,m,rare){const now=performance.now(),big=rare>=4,L=Math.min(8,lights());party=Math.max(party,now+(big?7000:4000));const cx=m.x+size(m)/2,cy=m.y+size(m)/2;conf.push({x:cx,y:cy,z:MT[m.k].h,a:0,n:big?34:16,s:R()*99});conf=conf.slice(-5);
 [...cus,...crew].filter(c=>c!==e&&!(c.yay>-5)&&!busy(c)&&!['gone','in'].includes(c.st)&&c.y<S.N&&!c.rest&&!c.sit).map(c=>[Math.hypot(c.x-cx,c.y-cy),c]).filter(q=>q[0]<(big?20:11)).sort((a,b)=>a[0]-b[0]).slice(0,big?14:7).forEach(([,c])=>{c.yay=YAY+R()*.6;if(!c.s)c.sat+=.5+L*.25});e.sat+=L*.5;m.pop=Math.min(100,m.pop+L*.15);
 if(now>yayS){yayS=now+4000;snd(...(big?[523,659,784,1047,1319]:[659,784,1047]))}}
function finish(e,m){const d=MT[m.k];m.an=0;if(d.drag&&m.g1!=null){m.dg=e.win?0:m.g1;if(e.win)m.di=0}m.got2=m.got;const id=m.got;m.got=null;m.pop=cl(m.pop+(e.win?1.5:-.35),5,100);
 if(d.gacha){m.c.g--;S.d.plush+=GA;m.wins++;m.dw++;S.d.win++;e.sat+=9;e.got.push(-1);bub(e,'heart',1.5);touch(m)}
 else if(e.win&&id!=null&&m.c[id]>0){m.c[id]--;if(!m.c[id])delete m.c[id];touch(m);m.wins++;m.dw++;S.d.win++;S.st.win++;S.d.plush+=PL[id][6];if(!S.won[id])toast(`บันทึกใหม่ในสมุด: ${PL[id][0]}`);S.won[id]=(S.won[id]||0)+1;let gi=id;if(isPack(id)){gi=openPack(id);if(!S.won[gi])toast(`${PL[id][10]=='ball'?'แกะลูกบอล':'เปิดกล่องสุ่ม'}เจอ ${PL[gi][0]} ครั้งแรก!`,1);S.won[gi]=(S.won[gi]||0)+1;if(PL[gi][4]==4){e.sat+=20;float(m,'ได้ตัวลับ!','#ffe15a')}}if(PL[id][10]=='snack')e.fed=(e.fed||0)+1;if(PL[id][5]==3)e.sat+=8;e.got.push(gi);e.hold=gi;if(d.ball){e.hold=id;e.egg=gi;e.eggT=1.6}if(isWear(gi))putOn(e,gi);cheer(e,m,PL[gi][4]);if(PL[gi][4]==4){S.best={id:gi,day:S.day,own:0};if(!d.ball)legCam(e,gi)}if(e.ord&&id==e.ord.id)orderDone(e);e.loss=0;e.sat+=20+PL[id][4]*3+(id==e.fav?12:0);if(e.reg!=null&&id==e.fav)S.reg[e.reg].w++;bub(e,'heart',2)}
 else if(d.drag){e.sat+=.6+m.dg*2;float(m,`ลากมาแล้ว ${Math.round(m.dg*100)}%`,'#ffe15a')}
 else if(d.ball){e.loss++;e.sat+=.9;if(R()<.3)bub(e,'note',1.2);if(R()<.06)litter(e)}
 else{e.loss++;e.sat+=.6*m.p-3.6;if(R()<.4)bub(e,'sad',1.3);if(R()<.07)litter(e)}
 if(m.cond<32&&R()<.12){m.broken=true;m.pop=Math.max(5,m.pop-8);dirty=1}}
function tickC(e,dt){tickEgg(e,dt);e.ph+=dt;e.walk=false;if(e.bt>0&&(e.bt-=dt)<=0)e.bub=null;const N=S.N;
 if(e.st=='gone'||e.st=='out'){if(step(e,dt))e.dead=1;return}
 if(e.st=='in'){if(step(e,dt)){S.d.cus++;S.st.cus++;e.in=T0;if(e.dup&&desk()&&desk()!==held&&goDesk(e,desk())){e.st='trade';e.t=0;return}e.st='look';e.w=.5+R()*.6;dirty=1}return}
 if(e.st=='look'){step(e,dt);if((e.w-=dt)<0){if(snack(e)||decide(e))return;if((e.waited=(e.waited||0)+1)>5||e.plays){if(!e.plays)e.sat-=14;if(!enjoy(e))leave(e);return}e.sat-=2;bub(e,'dots',2);e.w=1.6;if(e.waited%2)roam(e)}return}
 if(tickSpin(e,dt))return;
 if(e.st=='trade')return tickTrade(e,dt);
 if(e.st=='enjoy'){if(step(e,dt)){const d=e.dec,w=size(d);if(!e.bub)bub(e,'note',e.w);e.dir=e.x>d.x+w?2:e.y>d.y+w?3:e.x<d.x?0:1;if((e.w-=dt)<0){e.bub=null;e.sat+=2+Math.min(5,DC[d.k].b*.25);if(R()<.6)e.mon+=e.ty=='rich'?30:10;e.waited=0;e.st='look';e.w=.2}}return}
 const m=e.m;if(!m||!S.obj.includes(m)||m===held||(m.broken&&m.t=='m')){if(m&&m.broken)e.sat-=6;unq(e);e.st='look';e.w=.6;return}
 const k=m.ql.indexOf(e),n=m.t=='x'?1+m.n:1;
 if(e.st=='queue'){const at=step(e,dt);if(k>=n){e.w+=dt;const pat=9*stayF()*(1+Math.min(4,decs('bench').length)*.15);if(at)e.dir=m.r?2:3;if(e.w>pat){e.sat-=9;bub(e,'sad',1.5);unq(e);e.lastM=m;e.st='look';e.w=.3;e.waited=(e.waited||0)+1}return}
  if(!at)return;e.dir=m.r?2:3;if(m.t=='x'){e.st='swap';e.t=0;return}if(m.t=='v'){e.st='buy';e.t=0;return}
  if(e.tok<MT[m.k].tok||cnt(m)<1){unq(e);e.st='look';e.w=.2;return}begin(e,m);return}
 if(e.st=='buy'){if((e.t+=dt)>1.3){vendSale(e,m);unq(e);e.st='look';e.w=1}return}
 if(e.st=='swap'){e.t+=dt*(1+.35*m.s);if(e.t>1.1){const c=e.want?MT[e.want.k].tok:5,op=[50,20,10,5].filter(v=>v<=e.mon&&v<=m.tok&&v+e.tok>=c),v=op[R()<.6?0:Math.min(1,op.length-1)];if(!v){if(m.tok<c){e.sat-=12;bub(e,'nocoin',2.5);e.noX=(e.noX||0)+1;if(e.noX>1){unq(e);leave(e);return}e.t=-2.5;return}unq(e);leave(e);return}
   m.tok-=v;e.tok+=v;e.mon-=v;S.coin+=v*RATE;S.d.tok+=v;S.st.tok+=v;float(m,'+'+fm(v*RATE),'#ffe15a');dirty=1;const w=e.want;unq(e);if(w&&S.obj.includes(w)&&!w.broken&&(w.ql||[]).length<3&&join(e,w))return;e.st='look';e.w=.2}return}
 if(e.st=='play'){const d=MT[m.k];e.dir=m.r?2:3;e.t+=dt;m.an=Math.max(0,1-e.t/m.dur);if(e.t>=m.dur){finish(e,m);if(hot(m))e.sat+=1.2;const more=e.tok>=d.tok||e.mon>=d.tok,want=!!e.ord||e.plays<14*stayF()&&R()<cl((e.win?.45:.78+(d.drag?m.dg*.25:0))+(stayF()-1)*.16,0,.95);if(!more||!want){if(!snack(e)&&!enjoy(e))leave(e);return}
   if(e.tok>=d.tok&&cnt(m)>0&&!m.broken&&R()<.7&&m.ql.length<3){begin(e,m);return}e.lastM=m;unq(e);e.st='look';e.w=.3}}}

/* ===== งานดูแลร้าน (ใช้ทั้งผู้เล่นและพนักงาน) ===== */
function collect(m,q){if(m.tok<1)return;const v=m.tok;m.tok=0;S.pool+=v;float(m,`+${fm(v)} เหรียญเล่น`,'#8ff0d0');if(!q){S.st.col++;snd(880,1175)}dirty=1}
function refill(o,q){const v=Math.min(S.pool,xcap(o)-o.tok);if(v<1){if(!q)toast(o.tok>=xcap(o)?'ตู้แลกเหรียญเต็มแล้ว':'เหรียญเล่นในคลังหมด เก็บจากตู้คีบหรือซื้อเพิ่มที่คลัง');return}S.pool-=v;o.tok+=v;float(o,`เติม ${fm(v)}`,'#8ff0d0');if(!q)snd(700,900);dirty=1}
const fixCost=m=>Math.max(10,Math.round((100-m.cond)*MT[m.k].cost*.00025+(m.broken?MT[m.k].cost*.02:0)));
function fix(m,q){const c=fixCost(m);if(!spend(c,'fix')){if(!q)toast('Coins ไม่พอซ่อม');return}m.broken=false;m.cond=100;S.st.fix++;float(m,'ซ่อมแล้ว −'+fm(c));if(!q)snd(330,392,523)}
function buyP(i,n){const c=pcost(i)*n;if(S.coin<c)return false;S.coin-=c;S.d.inv+=c;S.inv[i]=(S.inv[i]||0)+n;dirty=1;return true}
function take(i,auto){if(S.inv[i]>0){S.inv[i]--;return true}if(auto&&canBuy(i)&&S.coin>=pcost(i)){S.coin-=pcost(i);S.d.inv+=pcost(i);return true}return false}
function restock(m,q){let n=0;const room=()=>cap(m)-cnt(m);if(MT[m.k].gacha){n=Math.min(room(),Math.floor(S.coin/GA));if(n>0){spend(n*GA,'inv');m.c.g=(m.c.g||0)+n}}
 else{for(const i in m.plan)while((m.c[i]||0)<m.plan[i]&&room()>0&&take(+i,S.auto)){m.c[i]=(m.c[i]||0)+1;n++}
  if(room()>0&&!sum(m.plan))for(const i in S.inv)while(room()>0&&fits(m,i)&&S.inv[i]>0){S.inv[i]--;m.c[i]=(m.c[i]||0)+1;n++}
  if(!cnt(m)&&n<1){const f=PL.map((_,i)=>i).filter(i=>fits(m,i)&&canBuy(i)).sort((a,b)=>pcost(a)-pcost(b)).slice(0,3),mx=Math.ceil(cap(m)*.6);while(f.length&&n<mx&&take(f[n%f.length],true)){const i=f[n%f.length];m.c[i]=(m.c[i]||0)+1;n++}}}
 if(n){touch(m);float(m,`เติม ${n} ตัว`,'#fff');if(!q)snd(440,554)}else if(!q)toast(room()?'ไม่มีตุ๊กตาที่ใส่ได้ ซื้อเพิ่มที่คลัง':'ตู้เต็มแล้ว');return n}
function mbub(o){if(o.t=='x')return o.tok<15?'coin':null;if(o.t=='v')return o.st<1?'empty':null;if(o.t!='m')return null;return o.broken?'fix':cnt(o)<1?'empty':o.tok>=MT[o.k].tok*6?'coin':null}

/* ===== พนักงาน ===== */
/* แคชเชียร์: เก็บใส่ถุงทีละตู้ (เริ่มจากตู้ใกล้สุด) ถุงเต็มหรือตู้แลกใกล้หมดก็เดินเอาไปใส่ตู้แลก ที่เหลือฝากเคาน์เตอร์ */
const bagCap=s=>60+s.wrk*10,desk=()=>S.obj.find(o=>o.t=='c'),near=(e,o)=>Math.hypot(o.x+size(o)/2-e.x,o.y+size(o)/2-e.y);
const dropBag=s=>{if(s.bag>0){S.pool+=s.bag;dirty=1}s.bag=0};
/* เดินไปยืนข้างเคาน์เตอร์ช่องที่ใกล้ที่สุด */
function goDesk(e,o){const C=[],N=S.N,g=grid();for(let i=0;i<2;i++)C.push([o.x+2,o.y+i],[o.x+i,o.y+2],[o.x-1,o.y+i],[o.x+i,o.y-1]);return C.filter(c=>c[0]>=0&&c[1]>=0&&c[0]<N&&c[1]<N&&!g[c[0]+c[1]*N]).sort((a,b)=>Math.hypot(a[0]-e.x,a[1]-e.y)-Math.hypot(b[0]-e.x,b[1]-e.y)).some(c=>go(e,c))}
function cashJob(e,free){const s=e.s,bag=s.bag||0,low=xch().filter(o=>o!==held&&o.tok<xcap(o)*.5).sort((a,b)=>a.tok-b.tok)[0],M=mach().filter(m=>free(m)&&m.tok>=MT[m.k].tok*(bag?1:3)).sort((a,b)=>near(e,a)-near(e,b));
 if(bag&&(bag>=bagCap(s)||!M.length||(low&&low.tok<40&&bag>=30)))return xch().filter(o=>o!==held&&o.tok<xcap(o)).sort((a,b)=>a.tok/xcap(a)-b.tok/xcap(b))[0]||desk();
 if(!bag&&low&&S.pool>15&&free(low)&&(low.tok<60||!M.length))return desk();return M[0]}
function cashDo(e,o){const s=e.s,bag=s.bag||0;if(o.t=='m'){const v=Math.min(o.tok,bagCap(s)-bag);if(v>0){o.tok-=v;s.bag=bag+v;float(o,`+${fm(v)}`,'#8ff0d0')}}
 else if(o.t=='x'){const v=Math.min(bag,xcap(o)-o.tok);if(v>0){o.tok+=v;s.bag=bag-v;float(o,`ใส่ตู้แลก ${fm(v)}`,'#8ff0d0')}}
 else if(bag){float(o,`ฝากคลัง ${fm(bag)}`,'#8ff0d0');dropBag(s)}else{const v=Math.min(S.pool,bagCap(s));S.pool-=v;s.bag=v;float(o,`เบิก ${fm(v)}`,'#ffe15a')}dirty=1}
const SHIFT=['ทั้งวัน','ครึ่งวันเช้า','ครึ่งวันบ่าย'],ZONE=['ทั้งร้าน','ฝั่งซ้าย','ฝั่งขวา'];
const sLook=s=>({col:s.col,cl:ROLE[s.role][2],ear:s.ear,ov:1,acc:s.role==4?'bow':null,s:.98});
function mkCrew(){const old=crew;crew=S.staff.map((s,i)=>{const o=old.find(c=>c.s===s);if(o)return o;return{s,x:door()+.5+(i%3-1),y:S.N-1.5,look:sLook(s),ph:i*2,dir:1,sp:2.6,idle:1}})}
const inZ=(s,o)=>!s.zone||(s.zone==1?o.y>=o.x:o.x>=o.y);
/* ห้องพัก: จองที่นั่งว่าง เดินเข้าทางด้านที่เปิด แล้วนั่งพักจนหายเหนื่อย */
const seatXY=(o,i)=>{const u=(.44+i*.55)*2,v=.96;return o.r?[o.x+v,o.y+u]:[o.x+u,o.y+v]},rseats=()=>decs('room').reduce((a,o)=>a+RM[(o.lv||1)-1].seats,0),hasF=f=>decs('room').some(o=>(o.fu||[]).includes(f));
function inRoom(e){const o=e.room,w=o&&size(o);return !!o&&o!==held&&e.x>=o.x&&e.y>=o.y&&e.x<=o.x+w&&e.y<=o.y+w}
function roomDoor(e,o){const w=size(o),N=S.N,g=grid(),C=[];for(let i=w-1;i>0;i--)C.push([o.x+w,o.y+i],[o.x+i,o.y+w]);return C.filter(c=>c[0]<N&&c[1]<N&&!g[c[0]+c[1]*N]).sort((a,b)=>Math.hypot(a[0]+.5-e.x,a[1]+.5-e.y)-Math.hypot(b[0]+.5-e.x,b[1]+.5-e.y))}
function goRest(e){for(const o of decs('room').filter(o=>o!==held).sort((a,b)=>near(e,a)-near(e,b))){const n=RM[(o.lv||1)-1].seats;for(let i=0;i<n;i++)if(!crew.some(c=>c!==e&&c.room===o&&c.seat===i)){for(const d of roomDoor(e,o))if(go(e,d)){e.room=o;e.seat=i;e.sit=0;e.door=d;const w=size(o),q=seatXY(o,i);e.path.push(o.r?[o.x+w*.5,q[1]]:[q[0],o.y+w*.5],q);return true}break}}return false}
function getUp(e){const o=e.room;if((o.fu||[]).includes('coffee')&&e.sit&&!e.off)e.buf=45;if(!e.sit&&!inRoom(e)){e.room=null;e.rp=0;e.path=null;return}const w=size(o),d=roomDoor(e,o)[0];if(!d)return eject(e);e.path=[o.r?[o.x+w*.5,e.y]:[e.x,o.y+w*.5],[d[0]+.5,d[1]+.5]];e.sit=0;e.act=null;e.out=1}
/* ห้องถูกย้ายหรือขาย: พาคนออกมายืนช่องว่างที่ใกล้ที่สุด */
function eject(e){const o=e.room;e.room=null;e.sit=e.out=0;e.rp=0;e.act=null;e.path=null;const N=S.N,g=grid();let b=null,bd=1e9;for(let i=0;i<N*N;i++)if(!g[i]){const d=Math.hypot(i%N+.5-e.x,(i/N|0)+.5-e.y);if(d<bd){bd=d;b=i}}if(b!=null&&o){e.x=b%N+.5;e.y=(b/N|0)+.5}}
function findJob(e){const s=e.s,free=o=>!crew.some(c=>c!==e&&c.job===o)&&o!==held&&inZ(s,o);
 if(s.role==0)return cashJob(e,free);
 if(s.role==1)return mach().filter(m=>free(m)&&(m.broken||m.cond<50)&&S.coin>=fixCost(m)).sort((a,b)=>!!b.broken-!!a.broken||a.cond-b.cond)[0];
 if(s.role==2){const v=vend().find(o=>free(o)&&o.st<=3&&S.coin>=VT[o.k].unit*4);if(v)return v}
 if(s.role==2)return mach().filter(m=>free(m)&&cnt(m)<=m.th&&(m.nr||0)<T0).sort((a,b)=>cnt(a)-cnt(b))[0];
 if(s.role==3){const L=S.dirt.filter(free0=>!crew.some(c=>c!==e&&c.job===free0)&&inZ(s,{x:free0[0],y:free0[1]}));return L.sort((a,b)=>Math.hypot(a[0]-e.x,a[1]-e.y)-Math.hypot(b[0]-e.x,b[1]-e.y))[0]}}
/* ฝึกพนักงาน: tn = เวลาเรียนทั้งหมด (วินาที) tp = เรียนไปแล้ว ระหว่างเรียนทำงานตามปกติ เต็มแล้วจึงได้ความสามารถ */
const studyT=s=>12+s.lv*3,study=s=>s.tn>0,studyP=s=>cl(s.tp/s.tn*100,0,100);
function learned(s,e){s.tn=s.tp=0;s.lv=Math.min(10,s.lv+1);s.wage+=14;for(const q of['spd','wrk','acc','svc'])s[q]=Math.min(10,s[q]+1);s.hap=Math.min(100,s.hap+10);toast(`${s.n} เรียนจบแล้ว! เลเวล ${s.lv} ความสามารถเพิ่มทุกด้าน`,1);snd(523,659,784,1047);if(e){e.yay=1.4;fx.push({x:e.x,y:e.y,z:70,t:'ความสามารถ +1',f:'#ffe15a',a:0})}dirty=1}
function tickS(e,dt){const s=e.s;e.look=sLook(s);e.ph+=dt;e.walk=false;if(e.bt>0&&(e.bt-=dt)<=0)e.bub=null;
 const h=S.clock/DAY;e.off=(s.shift==1&&h>.5)||(s.shift==2&&h<.5);const boss=crew.reduce((a,c)=>c.s.role==4&&!c.off&&!c.rest?Math.max(a,.12+c.s.svc*.015):a,0),ef=(e.buf>0?1.2:1)*(1+boss)*(.7+s.hap/250)*(s.sta<25?.65:1);e.sp=(1.9+s.spd*.2)*ef*(s.perk==0?1.2:1);
 if(e.buf>0&&!e.room)e.buf-=dt;
 if(study(s)){if((s.tp+=dt)>=s.tn)learned(s,e)}
 if(e.out){if(step(e,dt)){e.out=0;e.room=null;e.rp=0;e.idle=0}return}
 if(e.room&&!e.rest&&!e.off)return getUp(e);
 if((e.rest||e.off)&&!(s.bag>0)){e.box=0;if(!e.rp){e.rp=1;e.job=null;e.arm=0;e.rt=2;if(!goRest(e))go(e,[0,S.N-1])||roam(e)}
  if(step(e,dt)){if(e.room){const o=e.room,F=o.fu||[];if(!e.sit){e.sit=1;e.x=seatXY(o,e.seat)[0];e.y=seatXY(o,e.seat)[1]}s.sta=Math.min(100,s.sta+dt*3*(1+.15*((o.lv||1)-1))*(F.includes('bean')?1.4:1));if(F.includes('tv'))s.hap=Math.min(100,s.hap+dt*.25);e.act=s.sta<50?'nap':F.includes('coffee')&&s.sta<72?'coffee':F.includes('tv')?'tv':F.includes('coffee')?'coffee':'sit';bub(e,{nap:'zz',tv:'note'}[e.act]||null,.5);if(e.off&&s.sta>=100&&crew.some(c=>c.rest&&!c.room))return getUp(e)}
   else{s.sta=Math.min(100,s.sta+dt*1.1);bub(e,'zz',.5);e.dir=1;if((e.rt-=dt)<0){e.rt=2;if(s.sta<100)goRest(e)}}}
  if(s.sta>75)e.rest=0;return}e.rp=0;
 if(e.job){const o=e.job,D=Array.isArray(o);if(D?!S.dirt.includes(o):(!S.obj.includes(o)||o===held)){e.job=null;e.arm=0;return}if(step(e,dt)){if(!D)e.dir=o.t=='c'?(e.x>o.x+2?2:e.y>o.y+2?3:e.x<o.x?0:1):o.r?2:3;e.arm=1;e.t+=dt*ef;const need=(3.4-s.wrk*.22)*(s.role==0||o.t=='c'?.55:1)*(s.role==2&&s.perk==1?.85:1)*(s.role==1&&s.perk==2?.75:1);if(e.t>need){e.arm=0;e.job=null;e.idle=.3;s.sta=Math.max(0,s.sta-(s.perk==4?1.5:2.2));if(s.sta<20)s.hap=Math.max(5,s.hap-1);
   if(R()>.9+s.acc*.01){e.idle=1.2;bub(e,'dots',1.2);return}if(D)S.dirt=S.dirt.filter(z=>z!==o);else if(s.role==0)cashDo(e,o);else if(o.t=='c')e.box=3;else if(o.t=='v'){stockV(o,1);e.box--}else if(s.role==1)fix(o,1);else{e.box--;if(!restock(o,1))o.nr=T0+12}if(s.sta<14)e.rest=1}}return}
 const mv=step(e,dt);e.idle-=dt;if(e.idle<0){let j=findJob(e);if(j){if(s.role==2&&!(e.box>0)&&desk()&&desk()!==held&&goDesk(e,desk()))j=desk();else if(s.role==2&&!(e.box>0))e.box=1;const D=Array.isArray(j);if(j.t=='c'?goDesk(e,j):go(e,D?[j[0],j[1]]:front(j))){e.job=j;e.t=0;return}if(s.role==0&&j.t=='c')dropBag(s)}e.idle=1;if(mv&&R()<.35)roam(e)}s.sta=Math.min(100,s.sta+dt*.12)}

/* ===== เวลา วันใหม่ และออฟไลน์ ===== */
let ratT=0,warnT=20;
function sim(dt){T0+=dt;const M=mach().length;
 if(S.open&&(spawnT-=dt)<0){const ad=decs('sign').length;spawnT=cl(5.4/(.55+S.rate/90+Math.min(ad,6)*.08+S.lv*.05+(evOn()?.25:0)+(hasHot()?.15:0)+S.ret/400),.5,9)*(.6+R()*.8);if(cus.filter(e=>e.st!='gone'&&e.st!='out').length<3+M*2&&cus.length<70)spawn()}
 tickOrders();tickLab(dt);cus.forEach(e=>tickC(e,dt));cus=cus.filter(e=>!e.dead);crew.forEach(e=>tickS(e,dt));fx=fx.filter(f=>(f.a+=dt)<1.5);conf=conf.filter(f=>(f.a+=dt)<1.7);for(const e of[...cus,...crew])if(e.yay>-5){if(e.yay>0&&busy(e))e.yay=0;e.yay-=dt}
 if((ratT-=dt)<0){ratT=1;if(xch().some(x=>(x.ql||[]).length>4+x.n*2)&&T0>warnT){warnT=T0+60;toast('คิวแลกเหรียญยาวมาก ลองซื้อตู้แลกเพิ่มหรืออัปเกรดช่องรับเงิน',1)}S.rate+=(rateT()-S.rate)*.03}
 S.clock+=dt;if(S.clock>=DAY){S.clock=0;endDay()}}
const profit=d=>d.rev+d.vend-d.vcost-d.plush-d.wage-d.fix;
function endDay(){const w=S.staff.reduce((a,s)=>a+Math.round(s.wage*(s.shift?.6:1)),0);S.d.wage=w;const paid=S.coin>=w;S.coin=Math.max(0,S.coin-w);S.staff.forEach(s=>s.hap=cl(s.hap+(paid?4:-20)+(decs('room').length?2:0)-(s.sta<30?5:0),5,100));if(!paid)toast('เงินไม่พอจ่ายเงินเดือน พนักงานไม่ค่อยพอใจ',1);
 const b=[0,1,2,3].reduce((a,i)=>a+(i!=S.cur&&owned(i)&&(i||S.sh[0])?shInc(i):0),0);if(b){S.coin+=b;S.d.oth+=b}
 const p=profit(S.d);S.avgp=S.avgp?(S.avgp+p)/2:p;S.st.profit+=Math.max(0,p);S.hist.push({day:S.day,rate:Math.round(S.rate),...S.d});S.hist=S.hist.slice(-30);rkDay();toast(`จบวันที่ ${S.day} กำไรสุทธิ ${fm(p)} Coins`,1);const e0=evNow();S.day++;S.d=day0();S.tries=5;mach().forEach(m=>m.dr=m.dp=m.dw=0);vend().forEach(v=>v.ds=0);S.cand=[0,1,2].map(()=>hireable(S.lv));dayOrders();if((S.day-1)%7==0)toast(`กระแสสัปดาห์นี้: ${catN(trend().k)}กำลังฮิต!`,1);else if(trLeft()==2)toast(`ได้ยินมาว่าสัปดาห์หน้า ${catN(trend().n)}จะมา`,1);const e=evNow();if(e.on&&!e0.on)toast(`อีเวนต์ ${EV[e.i].n} เริ่มแล้ว เข้าร่วมได้ที่เมนูภารกิจ`,1);dirty=1}
let offR=null;
function away(ms){for(const s of S.staff)if(study(s)&&(s.tp+=ms/1000)>=s.tn)learned(s);const s=Math.min(ms/1000,28800),L=S.hist.slice(-3);if(s<120||!L.length||!S.open)return;const f=s/DAY*.1,av=k=>L.reduce((a,d)=>a+d[k],0)/L.length*f,o={h:s/3600,cus:av('cus'),play:av('play'),rev:av('rev')+av('vend')-av('vcost'),win:0,plush:0,wage:av('wage'),fix:av('fix')};let n=Math.round(av('win'));
 for(const m of mach())while(n>0&&cnt(m)>1){const t=toys(m);if(!t.length)break;const i=pick(t);m.c[i]--;if(!m.c[i])delete m.c[i];touch(m);o.win++;o.plush+=PL[i][6];S.won[i]=(S.won[i]||0)+1;n--;if(R()<.3)break}
 S.coin+=Math.max(0,Math.round(o.rev-o.wage-o.fix));offR=o}

/* ===== บันทึก ===== */
const KEY='puifai-claw-v2',TMP=['ql','an','got','got2','gi','slip','w1','sc','g0','g1','dur','tl','ck','cv','nr'];
const clean1=()=>({...S,at:Date.now(),obj:S.obj.map(o=>{const q={...o};TMP.forEach(k=>delete q[k]);return q})});
function save(){try{localStorage.setItem(KEY,JSON.stringify(clean1()))}catch(e){}}
const load=d=>{const s=parse(d);if(!s)return false;S=s;return true};
function parse(d,sub){try{if(!d||d.v!=2||!Array.isArray(d.obj))return null;const n=(v,q,a=0,b=1e15)=>typeof v=='number'&&isFinite(v)?cl(v,a,b):q,I=(v,q,a,b)=>Math.round(n(v,q,a,b)),f=fresh(),s={...f,name:String(d.name||f.name).slice(0,24),open:d.open!==false,auto:d.auto!==false,mute:!!d.mute};
 for(const [k,a,b] of[['coin',0],['pool',0],['xp',0],['rate',0,100],['sat',0,100],['ret',0,100],['stay',0,9999],['clock',0,DAY],['at',0,Date.now()]])s[k]=n(d[k],f[k],a,b);for(const [k,a,b] of[['lv',1,999],['N',12,30],['theme',0,3],['wl',0,1],['day',1,1e6],['q',0,999],['tries',0,5],['ev',-1,1e6]])s[k]=I(d[k],f[k],a,b);
 const bag=(o,g)=>{const r={};for(const i in o||{})if((PL[i]||(g&&i=='g'))&&o[i]>0)r[i]=I(o[i],0,0,1e5);return r},rec=(o,b)=>{const r={...b};for(const k in b)if(k=='mt')r.mt=MT.map((_,i)=>n(o&&o.mt&&o.mt[i],0));else r[k]=n(o&&o[k],b[k],-1e15);return r};
 s.mu={g:['off',...Object.keys(MG)].includes(d.mu&&d.mu.g)?d.mu.g:'rand',v:I(d.mu&&d.mu.v,50,0,100)};if(s.mu.g!='off'&&!songs(s.mu.g).length)s.mu.g='rand';s.inv=bag(d.inv);s.won=bag(d.won);s.own=bag(d.own);s.sets=(d.sets||[]).filter(i=>i>=0&&i<SETS.length);s.themes=[0,1,2,3].filter(i=>!i||(d.themes||[]).includes(i));s.dirt=(d.dirt||[]).slice(0,40).map(z=>[I(z[0],0,0,s.N-1),I(z[1],0,0,s.N-1),I(z[2],0,0,2)]);s.d=rec(d.d,day0());s.hist=(d.hist||[]).slice(-30).map(h=>rec(h,{day:1,rate:50,...day0()}));s.st=rec(d.st,f.st);s.tro=(Array.isArray(d.tro)?d.tro:[]).filter(t=>Array.isArray(t)&&t[0]>0&&'smb'.includes(t[1])&&[1,2,3].includes(t[2])).slice(-60).map(t=>[I(t[0],0,0,1e5),t[1],t[2]]);s.reg=RG.map((_,i)=>{const q=rec((d.reg||[])[i],{v:0,w:0,g:0,h:0,e:0});q.h=I(q.h,0,0,HTN);q.e=I(q.e,0,0,GTN);return q});parseMe(s,d);s.br=BR.map((_,i)=>I((d.br||[])[i],0,0,5));
 const man=a=>(a||[]).slice(0,20).map(p=>{const h=hireable();for(const k of['spd','wrk','acc','svc'])h[k]=I(p[k],5,1,10);return Object.assign(h,{n:String(p.n).slice(0,20),perk:I(p.perk,0,0,4),sta:n(p.sta,100,0,100),hap:n(p.hap,75,0,100),wage:I(p.wage,120,0,1e5),lv:I(p.lv,1,1,10),bag:I(p.bag,0,0,1e4),tn:n(p.tn,0,0,120),tp:n(p.tp,0,0,120),role:I(p.role,0,0,4),zone:I(p.zone,0,0,2),shift:I(p.shift,0,0,2),col:LOOKC.includes(p.col)||p.col=='#ffe15a'?p.col:LOOKC[0],ear:VAR[OLDE[p.ear]||p.ear]||p.ear=='bunny'?OLDE[p.ear]||p.ear:'kitty'})});s.staff=man(d.staff);s.cand=man(d.cand);
 s.obj=d.obj.filter(o=>o&&'mxdcv'.includes(o.t)).map(o=>{const x=I(o.x,0,0,s.N-1),y=I(o.y,0,0,s.N-1),r=o.r?1:0;if(o.t=='m'){const k=I(o.k,0,0,MT.length-1),m=newM(k,x,y);for(const q in m)if(typeof m[q]=='number'&&!'xyk'.includes(q))m[q]=n(o[q],m[q]);for(const q of['p','s','cc','q'])m[q]=I(o[q],0,0,5);m.w=I(o.w,1,0,2);m.r=r;m.broken=!!o.broken;m.c=bag(o.c,1);m.plan=bag(o.plan);return m}if(o.t=='x'){const z=newX(I(o.k,0,0,1),x,y);z.r=r;for(const q of['s','c','n'])z[q]=I(o[q],0,0,q=='n'?2:4);z.tok=I(o.tok,0,0,1e4);return z}if(o.t=='v'||(o.t=='d'&&o.k==6)){const v=newV(o.t=='v'?I(o.k,0,0,2):0,x,y);v.r=r;if(o.t=='v')for(const q of['st','rev','sold','ds'])v[q]=I(o[q],0,0,1e12);v.pr=I(o.pr,1,0,2);return v}if(o.t=='d')return{t:'d',k:I(o.k,0,0,DC.length-1),x,y,r,...(PL[o.d]?{d:o.d}:{}),...(DC[I(o.k,0,0,DC.length-1)].k=='room'?{lv:I(o.lv,1,1,3),fu:[...new Set((o.fu||[]).filter(f=>RF[f]))].slice(0,4)}:{})};return{t:'c',x,y,r}});if(!sub){s.avgp=n(d.avgp,0,-1e9,1e9);s.cur=I(d.cur,0,0,3);if(s.cur&&!s.br[s.cur-1])s.cur=0;s.sh={};for(let i=0;i<4;i++){const h=d.sh&&d.sh[i];if(!h||i==s.cur||(i&&!s.br[i-1]))continue;const q=parse({...d,...h},1);if(q){s.sh[i]={};for(const k of SF2)s.sh[i][k]=k=='avgp'?n(h.avgp,0,-1e9,1e9):q[k]}}if(s.cur&&!s.sh[0])s.cur=0;
  s.tut=I(d.tut,99,0,99);{/* เซฟเดิมวิจัยได้ตู้เดียว และตู้ที่มีอยู่แล้วในทุกสาขานับว่าวิจัยแล้ว */const q=d.rs||{},old=!Array.isArray(q.d),D=new Set(old?(q.s>=5?[13]:[]):q.d.filter(i=>LP.includes(i)));for(const L of[s.obj,...Object.values(s.sh).map(h=>h.obj)])for(const o of L)if(o.t=='m'&&MT[o.k].rs)D.add(o.k);const k=old?(q.s>0&&q.s<5?13:-1):I(q.k,-1,-1,MT.length-1),on=LP.includes(k)&&!D.has(k),st=I(q.s,0,0,4);s.rs=on&&st?{k,s:st,p:n(q.p,0,0,999),t:I(q.t,0,0,MT[k].rs.need-1),d:[...D]}:{k:-1,s:0,p:0,t:0,d:[...D]}}s.tp=PL[d.tp]?d.tp:null;s.ord=(Array.isArray(d.ord)?d.ord:[]).filter(o=>o&&PL[o.id]&&RG[o.r]).slice(0,2).map(o=>({r:o.r,id:o.id,due:I(o.due,s.day+1,0,1e6),x:I(o.x,0,0,OTX.length-1),nx:0}));const ks=['plush','gacha',...CK];s.tr=d.tr&&ks.includes(d.tr.k)&&ks.includes(d.tr.n)?{w:I(d.tr.w,0,0,1e6),k:d.tr.k,n:d.tr.n}:null;const im=d.pf&&d.pf.img;s.pf={n:String(d.pf&&d.pf.n||'').slice(0,20),img:/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{1,60000}$/.test(im||'')?im:''};s.best=d.best&&PL[d.best.id]?{id:d.best.id,day:I(d.best.day,1,1,1e6),own:d.best.own?1:0}:null}return s}catch(e){return null}}
/* เควสต์ */
const QS=[['แตะตู้ที่มีรูปเหรียญเพื่อเก็บ',()=>S.st.col,2,300],['มีตู้คีบ 3 เครื่อง',()=>mach().length,3,400],['มีลูกค้าเข้าใช้บริการ 20 คน',()=>S.st.cus,20,500],['ขายเหรียญเล่นได้ 300 เหรียญ',()=>S.st.tok,300,600],['วางของตกแต่ง 4 ชิ้น',()=>decs().length,4,500],['จ้างพนักงาน 2 คน',()=>S.staff.length,2,800],['ขายน้ำหรืออาหารจากตู้อัตโนมัติ 10 ชิ้น',()=>S.st.sold,10,1000],['อัปเกรดตู้ใดก็ได้ 2 ครั้ง',()=>Math.max(0,...mach().map(m=>m.p+m.s+m.cc+m.q)),2,1000],['ขยายร้านเป็น 16×16',()=>S.N,16,1500],['มีตุ๊กตาในตู้และคลังรวม 6 ชนิด',()=>new Set([...Object.keys(S.inv).filter(i=>S.inv[i]>0),...mach().flatMap(m=>Object.keys(m.c))]).size,6,1500],['ทำกำไรสะสม 5,000 Coins',()=>S.st.profit,5000,2000],['มี Standard Claw 2 เครื่อง',()=>mach().filter(m=>m.k==1).length,2,2500],['โชว์ตุ๊กตาในชั้นโชว์ 1 ตัว',()=>decs('shelf').filter(d=>d.d!=null).length,1,2000],['สมุดสะสมครบ 10 แบบ',()=>Object.keys(S.won).length,10,4000],['Rating ถึง 70%',()=>S.rate,70,5000],['ขยายร้านเป็น 20×20',()=>S.N,20,8000],['มี Big Claw 2 เครื่อง',()=>mach().filter(m=>m.k==2).length,2,10000],['Rating ถึง 80%',()=>S.rate,80,12000],['มี ตู้คีบจานบิน',()=>mach().filter(m=>m.k==3).length,1,20000],BRON?['เปิดสาขาใหม่ 1 แห่ง',()=>S.br.filter(x=>x).length,1,40000]:['วิจัยตู้ปริศนาสำเร็จ 4 แบบ',()=>S.rs.d.length,4,40000],['ขยายร้านเป็น 30×30',()=>S.N,30,80000],['มี Grand Legend Claw',()=>mach().filter(m=>m.k==5).length,1,100000]];
const quest=()=>{if(S.q<QS.length)return QS[S.q];const n=(S.q-QS.length+1)*1000;return[`รับลูกค้าสะสม ${fm(n)} คน`,()=>S.st.cus,n,n*20]};
