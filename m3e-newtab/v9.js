// editable, sortable menus
const GROUPS={gapps:'Google',aitools:'AI',social:'Mạng xã hội'};
Object.assign(EN,{'Lưu':'Save','Khôi phục mặc định':'Restore default','Địa chỉ không hợp lệ.':'Invalid address.'});
S.apps??={};const ok=u=>/^https?:\/\//i.test(u);let from;
function draw(k,p,still,adding){
 const a=S.apps[k]=(S.apps[k]??LIB.find(g=>g[0]==GROUPS[k])[1].map(x=>({...x}))).filter(x=>ok(x.u)),put=()=>{save();draw(k,p,true)};
 const tiles=a.map((x,i)=>el('div',{className:'tile',draggable:true,_:i},
  el('a',{href:x.u,draggable:false},icon(x.u,32),el('span',{textContent:x.n})),el('button',{type:'button',className:'x',textContent:'×',title:T('Bỏ ghim'),onclick:()=>{a.splice(i,1);put()}})));
 p.replaceChildren(el('div',{className:'apps'+(still?' still':'')},...tiles,el('button',{type:'button',className:'add',onclick:()=>draw(k,p,true,!adding)},ms('add'),el('span',{textContent:T('Thêm')}))));
 if(!adding)return;const n=el('input',{placeholder:T('Tên')}),u=el('input',{placeholder:T('Địa chỉ trang web')});
 p.append(el('form',{className:'addf',onsubmit:e=>{e.preventDefault();let v=u.value.trim();if(!v)return;if(!ok(v))v='https://'+v;try{const h=new URL(v).hostname;a.push({n:n.value.trim()||h,u:v});put()}catch{alert(T('Địa chỉ không hợp lệ.'))}}},n,u,
  el('button',{className:'primary',textContent:T('Lưu')}),el('button',{type:'button',textContent:T('Huỷ'),onclick:()=>draw(k,p,true)})));u.focus()}
for(const k in GROUPS)$('pop-'+k).addEventListener('toggle',e=>{if(e.newState=='open')draw(k,$('pop-'+k))});
// cache colours and weather so the next tab paints at once
const a9=apply;apply=()=>{a9();try{const r=document.documentElement;localStorage.m3eBoot=JSON.stringify({c:r.className,s:r.getAttribute('style')||''})}catch{}};
const key=()=>S.city+'|'+S.unit,w9=showW;showW=()=>{w9();if(W)try{localStorage.m3eW=JSON.stringify({k:W.k,w:W})}catch{}};
try{const c=JSON.parse(localStorage.m3eW);if(!W&&c.k==key()){W=c.w;showW()}}catch{}
mq.onchange=apply;apply();
// reveal once icon font is ready
const reveal=()=>setTimeout(()=>document.body.classList.remove('booting'));
Promise.race([Promise.resolve(window.iconCss).then(()=>document.fonts?.load('24px "Material Symbols Rounded"')),new Promise(r=>setTimeout(r,900))]).then(reveal,reveal);
