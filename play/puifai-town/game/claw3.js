/* ===== หัวคีมและกรรไกร 6 ระดับ ตาม Claw Power 0-5 ===== ใช้ร่วมกันทั้งในร้าน หน้าคีบเอง และรูปในเมนู */
if(C3)(()=>{const {T3,PI,felt,shiny,glow,ball,tube,cyl,bx,rb,tor,slab,starS,fuse}=C3,G3=()=>new T3.Group(),K={},memo=(k,f)=>K[k]??=f(),RB=['#ff6f8f','#ffb03b','#ffe15a','#5fd68a','#6fb8ff'];
const star=(r,m,s,x,y,z,d=.03)=>{const o=slab(r,m,starS(s),d,.01);o.position.set(x,y,z);return o};
const crown=(r,y,s)=>{const g=shiny('#ffd23f',{metalness:.3});cyl(r,g,.1*s,.09*s,.05*s,0,y,0,16);for(let i=0;i<5;i++){const a=i*PI*.4;const c=cyl(r,g,.002,.028*s,.08*s,Math.sin(a)*.085*s,y+.06*s,Math.cos(a)*.085*s,6);ball(r,glow(RB[i],.6),Math.sin(a)*.085*s,y+.105*s,Math.cos(a)*.085*s,.018*s)}};
/* หัวคีม จุดศูนย์กลางอยู่ที่ 0 */
const headP=p=>{const r=G3(),d=CLW[p],b=p==3?felt(d.c):shiny(d.c,p>3?{metalness:.35,roughness:.25}:{}),k=1+p*.035;ball(r,b,0,0,0,.17*k,(p==2?.1:.125)*k,.17*k);
 if(p<3)cyl(r,b,.1,.13,.1,0,.1,0);tor(r,shiny(d.r),.155*k,p>1?.03:.022,0,-.02,0).rotation.x=PI/2;
 if(p==1)for(let i=0;i<6;i++){const a=i*PI/3;ball(r,shiny('#fff'),Math.sin(a)*.12,.075,Math.cos(a)*.12,.024)}
 if(p==2){cyl(r,shiny('#dbe6f7'),.14,.14,.05,0,.1,0,6);cyl(r,b,.07,.09,.09,0,.15,0,6);for(let i=0;i<6;i++){const a=i*PI/3;ball(r,shiny('#ffe15a'),Math.sin(a)*.165,.03,Math.cos(a)*.165,.026)}}
 if(p==3){for(const x of[-1,1]){const e=cyl(r,b,.004,.075,.13,x*.1,.14,0,4);e.rotation.set(0,PI/4,0);const q=cyl(r,felt('#fff0f6'),.003,.04,.075,x*.1,.135,.032,4);q.rotation.y=PI/4;ball(r,shiny('#3b1d45'),x*.06,.02,.165,.018)}ball(r,shiny('#ff5f8f'),0,-.012,.178,.014,.01,.01);cyl(r,b,.05,.07,.08,0,.13,0)}
 if(p==4){cyl(r,b,.06,.13,.12,0,.12,0);star(r,shiny('#fff6d0'),.075,0,.03,.165);star(r,shiny('#fff6d0'),.075,0,.03,-.165);for(let i=0;i<8;i++){const a=i*PI/4;ball(r,glow('#ff5f7f',.4),Math.sin(a)*.182,-.02,Math.cos(a)*.182,.02)}}
 if(p==5){cyl(r,b,.06,.13,.1,0,.11,0);crown(r,.17,1.25);for(const x of[-1,1])for(let i=0;i<3;i++){const w=ball(r,felt('#fff'),x*(.24+i*.05),.03+i*.045,0,.095-i*.012,.032,.03);w.rotation.z=x*(.25+i*.28)}star(r,glow('#ffe15a',.5),.06,0,.01,.18)}return r};
/* ขาคีมหนึ่งขา หันไปทาง +z ปลายอยู่ที่ y=-.42 */
const finP=(p,i)=>{const r=G3(),d=CLW[p],m=shiny(p==5?RB[i%5]:d.a,p==2||p>3?{metalness:.4,roughness:.25}:{}),w=[.028,.032,.04,.04,.034,.032][p],B=[[0,0,.05],[0,-.1,.2+p*.008],[0,-.25,.25+p*.01],[0,-.42,.1]];
 if(p==2){for(const [a,b] of[[B[0],B[1]],[B[1],B[2]],[B[2],B[3]]])tube(r,m,[a,[0,(a[1]+b[1])/2,(a[2]+b[2])/2],b],w);for(const q of[B[1],B[2]]){const c=cyl(r,shiny('#ffe15a'),.052,.052,.07,...q,12);c.rotation.z=PI/2}}else tube(r,m,B,w);
 if(p==0)ball(r,shiny('#ff8fb0'),0,-.42,.1,.035);
 if(p==1){ball(r,shiny('#ff9f5a'),0,-.415,.1,.058,.05,.05);for(const y of[-.33,-.29]){const o=tor(r,shiny('#ff9f5a'),.036,.014,0,y,.2+(y+.33)*.6);o.rotation.x=PI/2-.6}}
 if(p==2){const o=rb(r,shiny('#e8452f'),.1,.06,.07,0,-.42,.1,.02);o.rotation.x=.5}
 if(p==3){ball(r,felt('#fff'),0,-.41,.1,.082,.068,.075);ball(r,felt('#ff8fb0'),0,-.415,.045,.034,.03,.02);for(const x of[-.045,0,.045])ball(r,felt('#ff8fb0'),x,-.372+(x?0:.012),.045,.015,.015,.012)}
 if(p==4){ball(r,glow('#ff3f6a',.35),0,-.42,.1,.05);tor(r,m,.046,.014,0,-.385,.125).rotation.x=PI/2-.6;ball(r,m,0,-.1,.21,.048)}
 if(p==5){ball(r,glow('#fffbe0',.9),0,-.42,.1,.045);ball(r,glow(RB[i%5],.4),0,-.25,.255,.045);star(r,glow('#ffe15a',.5),.045,0,-.12,.245,.02)}return r};
const nF=p=>p<4?3:p<5?4:5,bend=o=>-o*.55+.12;
/* ใบกรรไกรหนึ่งข้าง จุดหมุนอยู่ที่ 0 ปลายชี้ไป -z  sd = -1/1 */
const blaP=(p,sd)=>{const r=G3(),d=CLW[p],m=shiny(p==5?(sd>0?'#c9a8ff':'#8fe3ff'):p?d.a:'#dfe3ee',{metalness:p==4?.45:.3,roughness:.25}),b=p==3?felt(d.c):shiny(d.c),L=.44+p*.014,q=new T3.Shape();q.moveTo(-.055*sd,-.06);q.lineTo(.02*sd,-.06);q.quadraticCurveTo(.03*sd,L*.5,-.004*sd,L);q.quadraticCurveTo(-(.085+p*.008)*sd,L*.55,-.055*sd,-.06);const o=slab(r,m,q,.022,.006);o.rotation.x=-PI/2;o.position.y=sd*.017;
 if(p==2)for(let i=0;i<5;i++)ball(r,shiny('#e8452f'),-.012*sd,sd*.017,-.1-i*.06,.014);
 const h=(x0,z0,x1,z1)=>tube(r,b,[[x0*sd,-sd*.017,z0],[(x0*.4+x1*.6)*sd,-sd*.017,(z0+z1)/2],[x1*sd,-sd*.017,z1]],.028+p*.002);sd=-sd;const H9=-sd*.017;h(0,.02,.075,.2);
 if(p==3){const t=tor(r,b,.075,.032,.1*sd,H9,.28,14);t.rotation.x=PI/2;for(const x of[-.05,.05])ball(r,b,.1*sd+x,H9,.37,.032)}else if(p==5){const s=slab(r,glow(RB[sd>0?0:4],.25),starS(.13),.03,.01);s.rotation.x=-PI/2;s.position.set(.105*sd,H9,.3)}else{const t=tor(r,b,.08,.028+p*.002,.1*sd,H9,.28,16);t.rotation.x=PI/2}
 return r};
const hubP=p=>{const r=G3(),d=CLW[p];cyl(r,shiny(d.r),.045+p*.004,.045+p*.004,.09,0,0,0,p==2?6:16);cyl(r,shiny(d.c),.05,.06,.12,0,.1,0);if(p==3)for(const x of[-1,1])ball(r,felt(d.c),x*.055,.17,0,.035);if(p==4)star(r,glow('#ffe15a',.4),.09,0,.12,.07);if(p==5){crown(r,.19,1);ball(r,glow('#fff',.5),0,.05,0,.05)}return r};
const cut=o=>.03+o*.42;
/* รวมเป็นชิ้นเดียวสำหรับในร้านและไอคอน */
const whole=(p,sc,o)=>{const g=G3();if(sc){g.add(hubP(p));for(const s of[-1,1]){const b=blaP(p,s);b.rotation.y=-s*cut(o);g.add(b)}}else{g.add(headP(p));for(let i=0;i<nF(p);i++){const a=G3(),q=finP(p,i);a.rotation.y=i*PI*2/nF(p)+PI;q.rotation.x=bend(o);a.add(q);g.add(a)}}return g};
const T=p=>cl(p|0,0,5);
Object.assign(C3,{nF,bend,cut,clawHead:p=>memo('h'+T(p),()=>fuse(headP(T(p)))),clawFin:(p,i)=>memo('f'+T(p)+(p==5?i:''),()=>fuse(finP(T(p),i))),cutHub:p=>memo('u'+T(p),()=>fuse(hubP(T(p)))),cutBla:(p,s)=>memo('b'+T(p)+s,()=>fuse(blaP(T(p),s))),
 clawAll:(p,sc,o)=>memo(['a',T(p),sc,o].join(),()=>{const g=G3(),w=whole(T(p),sc,o);w.scale.setScalar(sc?.62:.54);g.add(w);return fuse(g)}),clawPic:(p,sc)=>whole(T(p),sc,sc?.8:.45)})})();
