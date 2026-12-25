// Trang làm bài. Câu hỏi nằm ở du-lieu/khoi6.js … khoi9.js, kết quả gửi thầy cô bằng tin nhắn có mã.
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LIM=20*60,KEY='luyen-vioedu-thcs',L4='ABCD';
// ---- công thức
const HAT='<svg viewBox="0 0 10 4" preserveAspectRatio="none" aria-hidden="true"><path d="M.5 3.6 5 .6 9.5 3.6" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>',
RAD='<svg viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 3 10.5 7 19.5 12 0" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>';
const close=(s,i,o,c)=>{let d=0;for(let j=i;j<s.length;j++){if(s[j]===o)d++;else if(s[j]===c&&--d===0)return j}return s.length};
function tex(s){let r='',i=0;const br=()=>{const e=close(s,i,'{','}'),t=s.slice(i+1,e);i=e+1;return t};
 while(i<s.length){
  if(s.startsWith('\\frac',i)){i+=5;const a=tex(br()),b=tex(br());r+=`<span class="f"><span>${a}</span><span>${b}</span></span>`}
  else if(s.startsWith('\\sqrt',i)){i+=5;r+=`<span class="q">${RAD}<span>${tex(br())}</span></span>`}
  else if(s.startsWith('\\cases',i)){i+=6;const a=tex(br()),b=tex(br());r+=`<span class="cs"><span><span>${a}</span><span>${b}</span></span></span>`}
  else if(s.startsWith('\\hat',i)){i+=4;r+=`<span class="h">${HAT}${tex(br())}</span>`}
  else if(s[i]==='^'){i++;r+=`<sup>${tex(br())}</sup>`}
  else if('([|'.includes(s[i])){const o=s[i],c={'(':')','[':']','|':'|'}[o],e=o==='|'?s.indexOf('|',i+1):close(s,i,o,c),t=s.slice(i+1,e),h=tex(t),big=t.includes('frac');i=e+1;
   r+=o==='|'?`<span class="g b"><span>${h}</span></span>`:`<span class="g${big?' t':''}"><i>${o}</i><span>${h}</span><i>${c}</i></span>`}
  else r+=esc(s[i++])}
 return r}
const rich=s=>s.split(/(\$[^$]+\$|\*\*.+?\*\*)/).map(t=>t[0]==='$'&&t.length>2?(t.includes('cases')?[t.slice(1,-1)]:t.slice(1,-1).split(' = ')).map((u,i,A)=>`<span class="nw">${tex(u)}${i<A.length-1?' =':''}</span>`).join(' '):t.startsWith('**')?`<b>${esc(t.slice(2,-2))}</b>`:esc(t)).join('');

function pic(id){const P=id==='v2'?{A:[50,25],C:[152,110.5],B:[33,179],a:[320,360],b:[0,30],c:[140,210],ta:[92,46,'40°'],tb:[92,172,'30°'],tc:[112,116],lc:[160,116]}:{A:[134,25],C:[91.6,98.5],B:[121,179],a:[240,360],b:[0,110],c:[-70,60],ta:[160,58,'120°'],tb:[148,156,'110°'],tc:[120,104],lc:[70,104]};
 const arc=([x,y],r,[p,q])=>{const f=d=>[x+r*Math.cos(d*Math.PI/180),y-r*Math.sin(d*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');return `<path d="M${f(p)}A${r} ${r} 0 ${q-p>180?1:0} 0 ${f(q)}"/>`};
 const T=(x,y,t,k='')=>`<text x="${x}" y="${y}" ${k}>${t}</text>`;
 return `<svg class="pic" viewBox="0 0 320 210" role="img" aria-label="Ax song song By, C nằm giữa, góc A ${P.ta[2]}, góc B ${P.tb[2]}"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M${P.A}H290M${P.B}H290M${P.A}L${P.C}L${P.B}"/>${arc(P.A,24,P.a)}${arc(P.B,26,P.b)}${arc(P.C,20,P.c)}</g><g fill="currentColor" font-size="17">${T(P.A[0]-14,18,'A')}${T(P.B[0]-14,200,'B')}${T(...P.lc,'C')}${T(297,30,'x','font-style="italic"')}${T(297,184,'y','font-style="italic"')}${T(...P.ta)}${T(...P.tb)}${T(...P.tc,'?')}</g></svg>`}

const hinh=f=>f?f[0]==='<'?f:pic(f):'';
const YES='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#0b8a53"/><path d="M5.5 10.5 9 14l6-7.5" fill="none" stroke="#fff" stroke-width="2.4"/></svg>',NO='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#cc1f3d"/><path d="M6 6l8 8M14 6l-8 8" stroke="#fff" stroke-width="2.4"/></svg>';

const full=on=>{try{const p=on?document.documentElement.requestFullscreen?.():document.fullscreenElement&&document.exitFullscreen?.();p?.catch?.(()=>{})}catch{}};
// ---- dữ liệu của người làm (chỉ trên máy này)
let db={n:'',lop:'',g:7,h:{},seen:{},bad:{},tp:{}};try{Object.assign(db,JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{db.run=S.v==='play'?S:null;try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}};
let S={v:'home'},tick=0,onlyBad=true,lock=0;
// ---- ngân hàng câu: [mã, chủ điểm, dạng, đề, đáp án, phương án sai | 0, lời giải, hình]
const NH=()=>window.NGAN_HANG||{},idx={};
const tai=g=>NH()[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=`du-lieu/khoi${g}.js?v=1`;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
const cau=(g,id)=>(idx[g]??=new Map(NH()[g].cau.map(c=>[c[0],c]))).get(id);
const tron=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const goi=c=>[c[0],c[5]?tron([0,1,2,3]):0]; // kèm thứ tự phương án
function boc(g,k,n){ // n câu của chủ điểm k: ưu tiên câu chưa gặp, mỗi dạng một câu
 const cu=new Set(db.seen[g]||[]),P=tron(NH()[g].cau.filter(c=>c[1]===k)).sort((a,b)=>cu.has(a[0])-cu.has(b[0])),r=[],d=new Map();
 for(let v=0;r.length<n&&v<20;v++)for(const c of P){if(r.length>=n)break;if(!r.includes(c)&&(d.get(c[2])||0)<=v){d.set(c[2],(d.get(c[2])||0)+1);r.push(c)}}
 return r}
const nho=(g,cs)=>{const l=(db.seen[g]||[]).filter(i=>!cs.some(c=>c[0]===i)).concat(cs.map(c=>c[0]));db.seen[g]=l.slice(-Math.round(NH()[g].cau.length*.6))};
function deThi(g){const {chuDiem:T,en}=NH()[g],lay=(a,b)=>tron(T.slice(a,b).flatMap((t,i)=>boc(g,a+i,t[1])));const cs=[...lay(0,en),...lay(en,T.length)];nho(g,cs);return cs.map(goi)}
const norm=v=>String(v??'').trim().replace(/[−–]/g,'-').replace(/\s|°/g,'').replace(',','.');
const Q=k=>{const c=cau(S.g,S.q[k][0]),p=S.q[k][1],o=c[5]?[c[4],...c[5]]:0;return {id:c[0],k:c[1],st:c[3],o:p?p.map(i=>o[i]):0,a:p?p.indexOf(0):c[4],s:c[6],f:c[7]}};
const has=k=>S.a[k]!=null&&S.a[k]!=='';
const ok=k=>{const q=Q(k);if(!has(k))return false;return q.o?S.a[k]===q.a:norm(S.a[k])!==''&&Math.abs(Number(norm(S.a[k]))-Number(q.a))<1e-9};
const show=q=>q.o?`${L4[q.a]}. ${rich(q.o[q.a])}`:q.a.replace('-','−').replace('.',q.k<NH()[S.g].en?',':'.');
const mmss=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,words=s=>`${Math.floor(s/60)} phút ${s%60} giây`;
const used=()=>Math.min(LIM,Math.round((Date.now()-S.t0)/1000));

function view(v){S.v=v;for(const i of['home','play','res'])$(i).hidden=i!==v;clearInterval(tick);scrollTo(0,0)}
const bao=(t,x)=>{$('msg').textContent=t;$('msg').className=x?'err':'note'};
async function home(){view('home');save();const g=db.g;bao('');
 $('nm').value=db.n;$('lp').value=db.lop;don($('gui1'),!!(db.h[g]||[]).length);$('tabs').innerHTML=[6,7,8,9].map(k=>`<button data-g="${k}" aria-pressed="${k===g}">Khối ${k}</button>`).join('');
 $('bt').textContent=`Đề thi thử khối ${g}`;truc(g);
 $('go').disabled=true;$('tp').textContent='Đang tải câu hỏi…';
 try{await tai(g)}catch{$('tp').textContent='Chưa tải được câu hỏi. Em kiểm tra mạng rồi tải lại trang.';return}
 if(db.g!==g||S.v!=='home')return;$('go').disabled=false;
 const bad=(db.bad[g]||[]).filter(i=>cau(g,i)),tp=db.tp[g]||{};
 $('tp').innerHTML=(bad.length?`<div class="t"><span><b>Ôn lại câu đã sai</b> (${bad.length} câu)</span><i style="visibility:hidden"></i><b></b><button class="go" data-k="bad">Ôn</button></div>`:'')+NH()[g].chuDiem.map(([t],k)=>{const [c,n]=tp[k]||[0,0];return `<div class="t"><span>${esc(t)}</span><i style="--w:${n?c/n*100:0}%"></i><b>${n?Math.round(c/n*100)+'%':''}</b><button data-k="${k}" aria-label="Ôn ${esc(t)}">Ôn</button></div>`}).join('')}
function truc(g){const h=db.h[g]||[],b=h.slice().sort((a,b)=>b.s-a.s||a.t-b.t)[0],l=h[h.length-1],P=b?b.s===l.s?[[b.s,h.length>1?'Cao nhất, gần nhất':'Lần đầu']]:[[l.s,'Gần nhất'],[b.s,'Cao nhất']]:[];
 $('axis').innerHTML='<div class="ln"></div>'+[0,5,10,15,20,25,30].map(n=>`<div class="tk" style="left:${n/.3}%"><b>${n}</b>${n===15?'<small>điểm sàn xét giải</small>':''}</div>`).join('')+P.map(([s,t],i)=>`<div class="pt ${s>24?'r':s<4?'l':''}" style="left:${s/.3}%"><b ${P.length>1&&P[1][0]-P[0][0]<9&&!i?'style="bottom:49px"':''}>${t}: ${s}</b></div>`).join('')+(P.length?'':'<div style="position:absolute;top:8px;left:0">Thi xong, điểm của em sẽ hiện trên trục số này.</div>');
 $('axis').setAttribute('aria-label',P.map(p=>p.join(' ')).join(', ')||'Chưa có điểm')}
function start(m,q,ten){S={v:'play',m,g:db.g,q,ten,i:0,a:[],ck:[],out:0,t0:Date.now(),id:(Date.now().toString(36)+Math.random().toString(36).slice(2,8)).slice(0,18)};if(m==='real')full(true);play()}
function play(){view('play');$('dlg').open&&$('dlg').close();lock=0;
 const re=S.m==='real',n=db.n.trim();$('play').className=re?'real':'';$('name').textContent=n||'Thí sinh';$('av').textContent=(n.split(/\s+/).pop()||String(S.g))[0].toUpperCase();$('sub').textContent=S.ten;
 $('clk').hidden=!re;live();
 if(re){clock();if(S.v==='play')tick=setInterval(clock,250)}
 if(S.v==='play')ask()}
function clock(){const r=Math.max(0,LIM-Math.floor((Date.now()-S.t0)/1000));$('clk').textContent=mmss(r);$('clk').className=r<=120?'lo':'';live();if(r===0)finish(true)}
function live(){const n=S.ck.filter(Boolean).length,g=S.q.filter((_,k)=>S.ck[k]&&ok(k)).length,h=`<span role="img" aria-label="${g} câu đúng">${YES}${g}</span><span role="img" aria-label="${n-g} câu sai">${NO}${n-g}</span>${S.m==='real'?`<span class="ti">${used()}s</span>`:''}`;if($('live').dataset.h!==h)$('live').innerHTML=$('live').dataset.h=h}
function ask(){const k=S.i,q=Q(k),re=S.m==='real',done=S.ck[k],g=done&&ok(k);
 $('meta').textContent=`Câu hỏi: ${k+1}/${S.q.length}`;
 $('stem').innerHTML=rich(q.st);$('fig').innerHTML=hinh(q.f);
 $('opts').hidden=!q.o;$('fill').hidden=!!q.o;
 if(q.o){const L=Math.max(...q.o.map(o=>o.replace(/\\frac|\\sqrt|[${}\\^]/g,'').length));$('opts').className=L>30?'long xl':L>11?'long':'';
  $('opts').innerHTML=q.o.map((o,j)=>{const me=S.a[k]===j;return `<button data-j="${j}" aria-pressed="${me}" class="${done?(me&&!g?'no':j===q.a&&(!re||me)?'ok':''):me?'on':''}" ${done?'disabled':''}><b>${L4[j]}.</b><span>${rich(o)}</span></button>`}).join('')}
 else{$('num').value=S.a[k]??'';$('num').disabled=$('sign').disabled=!!done;$('num').className=done?(g?'ok':'no'):'';if(!done&&matchMedia('(pointer:fine)').matches)$('num').focus({preventScroll:true})}
 $('say').innerHTML=!done?'':re?(g?'<b class="y">Đúng</b>':'<b class="x">Sai</b>'):`${g?'<b class="y">Đúng rồi.</b>':`<b class="x">Chưa đúng.</b> Đáp án: <b>${show(q)}</b>.`} ${rich(q.s)}`;
 $('next').hidden=!!q.o&&!done||re&&!!q.o;$('next').textContent=!done||re?'Trả lời':k===S.q.length-1?'Xem kết quả':'Câu tiếp theo';
 $('quit').textContent=re?'Thoát':'Dừng';save()}
function box(t,p,y,f){$('dt').textContent=t;$('dp').textContent=p;$('dy').textContent=y;$('dn').hidden=y==='Quay lại làm bài';$('dy').onclick=()=>{$('dlg').close();f()};$('dlg').showModal()}
const theo=()=>{const T=NH()[S.g].chuDiem.map(()=>[0,0]);S.q.forEach((_,k)=>{const t=T[Q(k).k];t[1]++;if(ok(k))t[0]++});return T};
function finish(late){const t=used(),T=theo(),s=T.reduce((a,x)=>a+x[0],0);S.t=t;S.s=s;S.late=late;full(false);
 const tp=db.tp[S.g]??={};T.forEach(([c,n],k)=>{if(n){const o=tp[k]||[0,0];let a=o[0]+c,b=o[1]+n;if(b>40){a=Math.round(a*40/b);b=40}tp[k]=[a,b]}});
 if(S.m==='real'){(db.h[S.g]??=[]).push({s,t,d:Date.now(),r:S.out,c:T.map(x=>x[0])});db.h[S.g]=db.h[S.g].slice(-30);
  S.q.forEach((x,k)=>{if(!has(k))sai(x[0],true)});}
 onlyBad=s<S.q.length;result();}
const sai=(id,x)=>{const l=(db.bad[S.g]||[]).filter(i=>i!==id);if(x)l.push(id);db.bad[S.g]=l.slice(-100)};
function result(){$('dlg').open&&$('dlg').close();view('res');save();const N=S.q.length,s=S.s,ex=S.m==='real';
 $('sc').textContent=s;$('of').textContent='trên '+N;don($('gui2'),ex);
 $('rh').textContent=s===N?'Đúng hết tất cả các câu':ex?(s>=20?'Bài làm chắc tay':s>=15?'Đã qua điểm sàn':'Chưa tới điểm sàn'):'Xong lượt ôn luyện';
 $('rp').textContent=ex?`${S.ten}, làm trong ${words(S.t)}${S.late?' (hết giờ)':''}. `+(s>=15?'Điểm sàn xét giải ở vòng trường là 15.':`Cần thêm ${15-s} câu đúng nữa để đạt 15, điểm sàn xét giải ở vòng trường.`)+(S.out?` Em đã rời màn hình thi ${S.out} lần; ở phòng thi thật, bài có thể bị dừng ngay từ lần đầu.`:''):`${S.ten}. ${s===N?'':'Câu nào còn sai thì đọc lời giải rồi luyện lại lần nữa.'}`;
 $('again').hidden=s===N;$('redo').textContent=ex?'Thi đề khác':'Ôn lượt khác';
 $('tps').innerHTML=theo().map(([c,n],k)=>n?`<div class="${c<n?'bad':''}"><span>${esc(NH()[S.g].chuDiem[k][0])}</span><i style="--w:${c/n*100}%"></i><b>${c}/${n}</b></div>`:'').join('');list()}
function list(){$('fw').setAttribute('aria-pressed',onlyBad);$('fa').setAttribute('aria-pressed',!onlyBad);
 $('ls').innerHTML=S.q.map((_,k)=>{const g=ok(k);if(onlyBad&&g)return'';const q=Q(k),a=S.a[k];return `<div class="it"><p class="st"><b>Câu ${k+1}.</b> ${rich(q.st)}</p>${hinh(q.f)}<p>${g?'Em làm đúng: ':!has(k)?'<span class="x">Em bỏ trống.</span> Đáp án: ':`<span class="x">Em ${q.o?'chọn: '+L4[a]+'. '+rich(q.o[a]):'nhập: '+esc(a)}.</span> Đáp án: `}<b>${show(q)}</b></p><p>${rich(q.s)}</p></div>`}).join('')||'<p>Không có câu sai nào.</p>'}
// ---- âm thanh: hai nốt chuông khi đúng, đúng liên tiếp thì cao dần (tối đa 5 bậc)
let ac;
function chime(up){if(db.mute)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
 const f=523.25*2**([0,2,4,7,9][Math.min(up,4)]/12),t=ac.currentTime+.02;
 [[f,0,.35],[f*1.5,.1,.6]].forEach(([h,d,l])=>[[1,.22],[2,.07],[3,.025]].forEach(([m,v])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=h*m;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d+l/m**.5);o.connect(g).connect(ac.destination);o.start(t+d);o.stop(t+d+l+.05)}))}catch{}}
const streak=()=>{let n=0;for(let k=S.i;k>=0&&S.ck[k]&&ok(k);k--)n++;return n};
function sndUI(){const on=!db.mute;$('snd').setAttribute('aria-label',$('snd').title=on?'Tắt âm thanh':'Bật âm thanh');
 $('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${on?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`}
$('snd').onclick=()=>{db.mute=!db.mute;save();sndUI();if(!db.mute)chime(0)};sndUI();

// ---- làm bài: trả lời là chốt, không quay lại câu trước
const step=()=>{S.i===S.q.length-1?finish(false):(S.i++,ask())};
function commit(){const k=S.i;if(lock||S.ck[k])return;if(!has(k)||!Q(k).o&&!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(norm(S.a[k]))){$('say').textContent='Em nhập đáp số bằng số trước nhé.';return}
 S.ck[k]=true;sai(S.q[k][0],!ok(k));ask();live();if(ok(k))chime(streak()-1);if(S.m!=='real')return $('next').focus();
 lock=1;const t0=S.t0;setTimeout(()=>{if(S.v!=='play'||S.t0!==t0)return;lock=0;step()},700)}
const next=()=>{if(lock)return;S.ck[S.i]?step():commit()};
const thi=()=>{start('real',deThi(db.g),`Đề thi thử khối ${db.g}`)};
function on(k){const g=db.g;let cs,t;if(k==='bad'){cs=(db.bad[g]||[]).slice(-20).map(i=>cau(g,i)).filter(Boolean);t='Ôn lại câu đã sai';if(!cs.length)return home()}else{cs=boc(g,+k,10);nho(g,cs);t=NH()[g].chuDiem[k][0]}start('prac',tron(cs).map(goi),t);S.k=k;save()}
$('nm').oninput=()=>{db.n=$('nm').value;save()};
$('lp').oninput=()=>{db.lop=$('lp').value;save()};
// ---- gửi kết quả: tin nhắn đọc được, kèm mã để trang giáo viên lập bảng điểm (5 lượt gần nhất)
const don=(d,x)=>{d.hidden=!x;d.children[1].textContent='';d.children[2].hidden=true};
const crc=s=>{let c=-1;for(const x of new TextEncoder().encode(s)){c^=x;for(let k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1}return ((c^-1)>>>0).toString(36)};
function tinNhan(g){const h=db.h[g].filter(x=>x.c).slice(-5),n=db.n.trim().replace(/\s+/g,' '),l=db.lop.trim().replace(/^lớp\s*/i,''),b=h.map(x=>x.s),
 p=JSON.stringify([n,l,h.map(x=>[Math.round(x.d/1000),x.s,x.t,x.r||0,x.c.join('')])]),
 m=btoa(String.fromCharCode(...new TextEncoder().encode(p))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return `Kết quả luyện VioEdu khối ${g}\n${n}, lớp ${l}\nGần nhất ${b[b.length-1]}/30, cao nhất ${Math.max(...db.h[g].map(x=>x.s))}/30, đã thi ${db.h[g].length} lần\nVIO${g}.${crc('vio'+g+p)}.${m}`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-gui]');if(!b)return;const p=b.nextElementSibling,ta=p.nextElementSibling;p.className='note';
 if(db.n.trim().length<2||!db.lop.trim()){if(S.v!=='home')home();bao('Em nhập họ tên và lớp rồi bấm “Gửi kết quả cho thầy cô”.',1);$(db.n.trim().length<2?'nm':'lp').focus();return}
 bao('');const t=tinNhan(S.v==='res'?S.g:db.g);
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t});p.textContent='Đã mở bảng chia sẻ. Em chọn Zalo của thầy cô.';return}catch(x){if(x.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(t);p.textContent='Đã sao chép. Em mở Zalo của thầy cô, dán vào rồi gửi.'}catch{ta.hidden=false;ta.value=t;ta.select();p.textContent='Em chép cả đoạn dưới đây rồi gửi cho thầy cô.'}});
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){db.g=+b.dataset.g;home()}};
$('go').onclick=thi;$('tp').onclick=e=>{const b=e.target.closest('button');if(b)on(b.dataset.k)};
$('opts').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!lock){S.a[S.i]=+b.dataset.j;commit()}};
$('num').oninput=()=>{S.a[S.i]=$('num').value;save()};$('num').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();next()}};
$('sign').onclick=()=>{const v=$('num').value.trim();$('num').value=/^[-−]/.test(v)?v.slice(1):'−'+v;$('num').oninput();$('num').focus()};
$('next').onclick=next;$('dn').onclick=()=>$('dlg').close();
$('quit').onclick=()=>{if(S.m==='real')return box('Thoát khỏi bài thi?','Bài đang làm sẽ không được lưu.','Thoát',()=>{full(false);home()});
 const n=S.ck.filter(Boolean).length;if(!n)return home();S.q=S.q.slice(0,n);S.a=S.a.slice(0,n);finish(false)};
$('again').onclick=()=>{const q=S.q.filter((_,k)=>!ok(k)).map(x=>goi(cau(S.g,x[0])));db.g=S.g;start('prac',q,'Luyện lại câu sai')};
$('redo').onclick=()=>{db.g=S.g;S.m==='real'?thi():S.k==null?home():on(S.k)};$('back').onclick=home;
$('fw').onclick=()=>{onlyBad=true;list()};$('fa').onclick=()=>{onlyBad=false;list()};
document.addEventListener('keydown',e=>{if(S.v!=='play'||$('dlg').open||e.target.id==='num'||e.ctrlKey||e.metaKey||e.altKey)return;const j='abcd'.indexOf(e.key.toLowerCase()),b=j>=0&&e.key.length===1&&!$('opts').hidden&&$('opts').children[j];if(b)b.click()});
const left=()=>{if(S.v!=='play'||S.m!=='real'||Date.now()-S.t0<1500)return;S.out=(S.out||0)+1;save();if($('dlg').open)$('dlg').close();box('Em vừa rời màn hình thi',`Lần thứ ${S.out}. Ở phòng thi thật, hệ thống có thể báo vi phạm và dừng bài ngay, chỉ tính điểm đến lúc đó. Đồng hồ vẫn đang chạy.`,'Quay lại làm bài',()=>full(true))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)left()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&!document.hidden)left()});
// ---- mở trang: làm tiếp bài dở nếu có
(async()=>{const r=db.run;
 if(r?.v==='play')try{await tai(r.g);if(r.q.every(x=>cau(r.g,x[0]))){S=r;if(r.m==='real'&&r.ck[r.i]){if(r.i===r.q.length-1){view('play');finish(false)}else{r.i++;play()}}else play()}}catch{}
 if(S.v==='home')home()})();
})();
