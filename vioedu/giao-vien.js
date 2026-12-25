// Trang giáo viên: nhận tin nhắn kết quả, bảng điểm từng lớp, xuất Excel.
(()=>{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let D=null,L=null,HS=[],DB={lop:{}};try{DB=JSON.parse(localStorage.getItem('vioedu-gv'))||DB}catch{}
const luu=()=>{try{localStorage.setItem('vioedu-gv',JSON.stringify(DB))}catch{throw Error('Trình duyệt không cho lưu dữ liệu. Bạn thử Chrome hoặc Edge, không dùng chế độ ẩn danh.')}};
// Bảng điểm nằm ngay trên trình duyệt này, không có máy chủ.
const api=async(viec,d={})=>{const l=DB.lop[d.id];
 if(viec==='dangnhap')return {quantri:true,lop:Object.entries(DB.lop).map(([id,l])=>({id,ten:l.ten,khoi:l.khoi,hs:new Set(l.kq.map(k=>k.n.toLowerCase())).size,luot:l.kq.length})).sort((a,b)=>a.khoi-b.khoi||a.ten.localeCompare(b.ten,'vi',{numeric:true}))};
 if(viec==='bangdiem')return l;
 if(viec==='xoalop')delete DB.lop[d.id];
 if(viec==='suaten'){const tu=d.tu.toLowerCase();if(!d.den)l.kq=l.kq.filter(k=>k.n.toLowerCase()!==tu);else for(const k of l.kq)if(k.n.toLowerCase()===tu)k.n=d.den.normalize('NFC');const s=new Set;l.kq=l.kq.filter(k=>{const i=k.n.toLowerCase()+k.t;return !s.has(i)&&s.add(i)})}
 luu();return {}};
const crc=s=>{let c=-1;for(const x of new TextEncoder().encode(s)){c^=x;for(let k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1}return ((c^-1)>>>0).toString(36)};
function nhan(text){let em=new Set,moi=0,hong=0,cuoi='';
 for(const [,g,ck,m] of text.matchAll(/VIO([6-9])\.([a-z0-9]+)\.([A-Za-z0-9_-]+)/g))try{
  const p=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(m.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));if(crc('vio'+g+p)!==ck)throw 0;
  const [n,l,h]=JSON.parse(p),ten=String(l).toUpperCase().replace(/\s*([\/.])\s*/g,'$1').replace(/^LỚP\s*/,'').replace(/\s+/g,' ').trim().slice(0,12),id=g+'|'+ten,n1=String(n).normalize('NFC').slice(0,40),L1=DB.lop[id]??={ten,khoi:+g,kq:[]};em.add(id+n1.toLowerCase());cuoi=id;
  for(const [t,d,s,r,c] of h){const k={n:n1,t:new Date(t*1000).toISOString(),d:+d,g:+s,r:+r,c:[...String(c)].map(Number)};if(k.c.reduce((a,b)=>a+b,0)!==k.d||k.d>30)throw 0;if(!L1.kq.some(x=>x.t===k.t&&x.n.toLowerCase()===n1.toLowerCase())){L1.kq.push(k);moi++}}
  L1.kq.sort((a,b)=>a.t<b.t?-1:1)}catch{hong++}
 for(const i in DB.lop)if(!DB.lop[i].kq.length)delete DB.lop[i];
 luu();return {em:em.size,moi,hong,cuoi}}
const tg=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,ngay=t=>{const d=new Date(t),z=x=>String(x).padStart(2,'0');return `${z(d.getDate())}/${z(d.getMonth()+1)} ${z(d.getHours())}:${z(d.getMinutes())}`};
const tai=g=>window.NGAN_HANG?.[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=`du-lieu/khoi${g}.js?v=1`;s.onload=ok;s.onerror=no;document.head.append(s)});
async function vao(){D=await api('dangnhap');$('clsb').hidden=!D.lop.length;
 $('cls').innerHTML=D.lop.map(l=>`<button data-id="${esc(l.id)}" aria-pressed="${L?.id===l.id}"><b>${esc(l.ten)}</b><span>${l.hs} học sinh, ${l.luot} lượt thi</span></button>`).join('');
 if(!L&&D.lop.length===1)await mo(D.lop[0].id)}
$('login').firstElementChild.onsubmit=async e=>{e.preventDefault();const p=$('le');p.className='err';try{const r=nhan($('k').value);if(!r.em)return p.textContent=r.hong?'Mã kết quả bị thiếu hoặc bị sửa. Bạn nhờ học sinh gửi lại cả tin nhắn.':'Không thấy mã kết quả. Bạn dán cả tin nhắn, gồm dòng bắt đầu bằng VIO.';
 p.className='note';p.textContent=`Đã nhận kết quả của ${r.em} học sinh, thêm ${r.moi} lượt thi mới.`+(r.hong?` Có ${r.hong} mã bị thiếu hoặc bị sửa, cần nhờ học sinh gửi lại.`:'');$('k').value='';await vao();if(DB.lop[r.cuoi])await mo(r.cuoi)}catch(x){p.textContent=x.message}};
const cho=new URL('./',location.href).href;$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(cho);$('cp').textContent='Đã sao chép'}catch{alertBox('Đường dẫn trang luyện thi',cho)}};
$('cls').onclick=e=>{const b=e.target.closest('button');if(b)mo(b.dataset.id)};
async function mo(id){try{const l=D.lop.find(x=>x.id===id),r=await api('bangdiem',{id});await tai(r.khoi).catch(()=>{});L={...l,...r,id};
 for(const b of $('cls').children)b.setAttribute?.('aria-pressed',b.dataset.id===id);bang()}catch(x){alertBox('Chưa mở được lớp',x.message)}}
function bang(){const g=new Map;for(const k of L.kq){const n=k.n.toLowerCase();(g.get(n)||g.set(n,{n:k.n,k:[]}).get(n)).k.push(k)}
 HS=[...g.values()].map(h=>{const b=h.k.slice().sort((x,y)=>y.d-x.d||x.g-y.g)[0],l=h.k[h.k.length-1];return {...h,b,l,tb:h.k.reduce((a,x)=>a+x.d,0)/h.k.length}}).sort((a,b)=>b.b.d-a.b.d||a.b.g-b.b.g);
 $('one').hidden=false;$('ot').textContent=`Lớp ${L.ten}, khối ${L.khoi}`;$('del').hidden=!D.quantri;
 $('tb').innerHTML=HS.map((h,i)=>`<tr data-i="${i}" tabindex="0"><td>${i+1}</td><td>${esc(h.n)}</td><td class="${h.b.d<15?'no':''}"><b>${h.b.d}</b></td><td>${tg(h.b.g)}</td><td>${h.l.d}</td><td>${h.tb.toFixed(1).replace('.',',')}</td><td>${h.k.length}</td><td>${ngay(h.l.t)}</td></tr>`).join('');
 const d=HS.filter(h=>h.b.d>=15).length;$('em').textContent=HS.length?`${d}/${HS.length} học sinh đã đạt từ 15 điểm trở lên. Điểm dưới 15 (điểm sàn) in màu đỏ. Bấm vào một dòng để xem chi tiết hoặc sửa tên.`:'';
 $('tpb').hidden=!HS.length;$('tpc').innerHTML=chude(L.kq)}
function chude(kq){const T=window.NGAN_HANG?.[L.khoi]?.chuDiem;if(!T)return'';return T.map(([t,n],i)=>{const c=kq.reduce((a,k)=>a+(k.c[i]||0),0),p=kq.length?Math.round(c/(n*kq.length)*100):0;return `<div class="tr ${p<50?'bad':''}"><span>${esc(t)}</span><i style="--w:${p}%"></i><b>${p}%</b></div>`}).join('')}
let nut=null;
function alertBox(t,h,y,f){$('dt').textContent=t;$('dp').innerHTML=typeof h==='string'?`<p>${esc(h)}</p>`:h.html;$('dy').hidden=!y;$('dy').textContent=y||'';nut=f;$('dlg').open||$('dlg').showModal()}
$('dn').onclick=()=>$('dlg').close();$('dy').onclick=async()=>{const f=nut;try{await f();$('dlg').close()}catch(x){let p=$('dp').querySelector('.err');if(!p){p=document.createElement('p');p.className='err';$('dp').append(p)}p.textContent=x.message}};
const lai=async()=>{const id=L.id;await vao();await mo(id)};
const xem=h=>alertBox(h.n,{html:`<div class="tb"><table><thead><tr><th>Lượt</th><th>Ngày giờ</th><th>Điểm</th><th>Thời gian</th><th>Rời màn hình</th></tr></thead><tbody>${h.k.map((k,i)=>`<tr style="cursor:auto"><td>${i+1}</td><td>${ngay(k.t)}</td><td><b>${k.d}</b></td><td>${tg(k.g)}</td><td>${k.r||0} lần</td></tr>`).join('')}</tbody></table></div><h3 style="margin:18px 0 6px">Tỉ lệ đúng theo chủ điểm</h3><div id="tpo">${chude(h.k)}</div><label style="display:grid;gap:4px;font-weight:600;margin-top:16px">Sửa họ tên (trùng tên bạn khác thì gộp lượt thi, để trống thì xóa) <input id="st" class="fld" maxlength="40" value="${esc(h.n)}"></label>`},'Lưu tên',async()=>{const den=$('st').value.trim();if(den===h.n)return;if(!den&&!$('st').dataset.x){$('st').dataset.x=1;throw Error(`Bấm “Lưu tên” lần nữa để xóa ${h.n} và ${h.k.length} lượt thi. Không khôi phục được.`)}await api('suaten',{id:L.id,tu:h.n,den});await lai()});
$('tb').onclick=e=>{const r=e.target.closest('tr');if(r)xem(HS[r.dataset.i])};$('tb').onkeydown=e=>{if(e.key==='Enter')e.target.click()};
$('del').onclick=()=>alertBox(`Xóa lớp ${L.ten}?`,`Xóa cả ${L.kq.length} lượt thi của lớp. Không khôi phục được. Bạn nên xuất Excel trước.`,'Xóa lớp',async()=>{await api('xoalop',{id:L.id});L=null;$('one').hidden=true;await vao()});
// ---- xuất .xlsx (file zip không nén, không cần thư viện)
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
function zip(fs){const E=new TextEncoder,o=[],cd=[];let p=0;const u=(v,n)=>Array.from({length:n},(_,i)=>v>>>8*i&255);
 for(const [n,s] of fs){const N=E.encode(n),b=E.encode(s);let c=-1;for(const x of b)c=crcT[(c^x)&255]^c>>>8;c=(c^-1)>>>0;const h=[...u(20,2),0,8,0,0,0,0,0x21,0,...u(c,4),...u(b.length,4),...u(b.length,4),...u(N.length,2),0,0];
  o.push(new Uint8Array([0x50,0x4b,3,4,...h]),N,b);cd.push(new Uint8Array([0x50,0x4b,1,2,20,0,...h,0,0,0,0,0,0,0,0,0,0,...u(p,4)]),N);p+=30+N.length+b.length}
 const z=cd.reduce((a,x)=>a+x.length,0);return new Blob([...o,...cd,new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u(fs.length,2),...u(fs.length,2),...u(z,4),...u(p,4),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const cot=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(39+i);
const trang=(rows,w)=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x,i)=>`<col min="${i+1}" max="${i+1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>typeof v==='number'?`<c r="${cot(j)}${i+1}"><v>${v}</v></c>`:`<c r="${cot(j)}${i+1}" t="inlineStr"${i?'':' s="1"'}><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
$('xls').onclick=()=>{const T=(window.NGAN_HANG?.[L.khoi]?.chuDiem||[]),x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/';
 const a=[['STT','Họ và tên','Cao nhất','Thời gian (phút:giây)','Gần nhất','Trung bình','Số lần thi','Lần cuối'],...HS.map((h,i)=>[i+1,h.n,h.b.d,tg(h.b.g),h.l.d,Math.round(h.tb*10)/10,h.k.length,ngay(h.l.t)])];
 const b=[['Ngày giờ','Họ và tên','Điểm','Thời gian (phút:giây)','Số lần rời màn hình',...T.map(t=>`${t[0]} (${t[1]} câu)`)],...L.kq.map(k=>[ngay(k.t),k.n,k.d,tg(k.g),k.r||0,...T.map((_,i)=>k.c[i]||0)])];
 const f=zip([['[Content_Types].xml',`${x}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
 ['_rels/.rels',`${x}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',`${x}<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets><sheet name="Tổng hợp" sheetId="1" r:id="rId1"/><sheet name="Từng lượt thi" sheetId="2" r:id="rId2"/></sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',`${x}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${ns}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
 ['xl/styles.xml',`${x}<styleSheet xmlns="${ns}spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Times New Roman"/></font><font><b/><sz val="12"/><name val="Times New Roman"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
 ['xl/worksheets/sheet1.xml',trang(a,[6,28,10,22,10,12,12,18])],['xl/worksheets/sheet2.xml',trang(b,[18,28,8,22,22,...T.map(()=>24)])]]);
 const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download=`Diem luyen VioEdu lop ${L.ten.replace(/[^\p{L}\p{N}]+/gu,'-')}.xlsx`;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),9000)};
vao();
})();
