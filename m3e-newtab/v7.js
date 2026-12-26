Object.assign(EN,{'Dùng phông hệ thống':'Use system font','Xác nhận đặt lại':'Confirm reset','Trang tab mới theo phong cách Material 3 Expressive.':'A Material 3 Expressive new tab.'});
DEF.sysFont=false;S.sysFont??=false;Object.assign(DEF,{glass:true,iconOnly:true,src:'device',parallax:false});
if(!(S.ver>=7)){Object.assign(S,{ver:7,glass:true,iconOnly:true,src:'device',mono:true});save()}
TABS['Nền & hiệu ứng']=TABS['Nền & hiệu ứng'].filter(x=>x[0]!='parallax');
TABS['Màu & chữ'].push(['sysFont','Dùng phông hệ thống','check']);
// adaptive icons
const img_=icon;icon=(u,z=32)=>{const h=new URL(u).hostname.replace(/^www\./,'');
 if(!S.mono){const i=img_(u,z);i.classList.add('raw');return i}
 const p=GLYPH[h],s=el('span',{className:'ai'});s.style.setProperty('--z',z+'px');
 if(p){const g=el('i');g.style.setProperty('--g',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${p}"/></svg>`)}")`);s.append(g)}else s.textContent=h.replace(/^(chat|web|app)\./,'')[0].toUpperCase();return s};
font=()=>{if(!FONTS.includes(S.font))S.font=FONTS[0];document.body.style.fontFamily=S.sysFont?'system-ui,sans-serif':`"${S.font}",sans-serif`};
// popups follow their button
document.body.append($('btn-bm'));$('btn-bm').dataset.tip='Bookmarks';
for(const p of document.querySelectorAll('.pop'))p.addEventListener('beforetoggle',e=>{if(e.newState!='open')return;const r=$('btn-'+p.id.slice(4)).getBoundingClientRect();p.style.top=r.bottom+8+'px';p.style.left=Math.max(12,Math.min(r.left,innerWidth-Math.min(340,innerWidth-24)-12))+'px'});
// aurora
const bg_=background;background=()=>{bg_();const a=S.bg=='blur';$('bg').classList.toggle('aurora',a);if(a){$('bg').style.filter='';$('bg').replaceChildren(el('i'),el('i'),el('i'),el('i'))}};
// settings
const sheet7=sheet;sheet=m=>{sheet7(m);if(m!='set')return;const b=$('body');
 for(const i of b.querySelectorAll('input[type=range]')){const w=el('div',{className:'sl'+(i.closest('.hue')?' rainbow':'')}),set=()=>w.style.setProperty('--v',(i.value-i.min)/(i.max-i.min));i.replaceWith(w);w.append(el('i'),el('i'),i);i.addEventListener('input',set);set()}
 const last=b.lastElementChild;
 if(tab!='About'){last.lastElementChild.remove();last.classList.add('full')}
 else{const io=el('div',{className:'row'});const t=el('div');t.append(...TABS.Chung.map(()=>''));tab='About';
  io.append(btn('Xuất cài đặt',()=>el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'})),download:'m3e-newtab-settings.json'}).click()),
  btn('Nhập cài đặt',()=>file('.json',async f=>{try{const d=JSON.parse(await f.text());if(!Array.isArray(d.links)||!Array.isArray(d.todos))throw 0;d.links=d.links.filter(l=>/^https?:\/\//i.test(l.u));localStorage.m3e=JSON.stringify(d);location.reload()}catch{$('stitle').textContent='JSON ✕'}})));
  let sure=false;const r=btn('Đặt lại mọi tuỳ chỉnh',()=>{if(!sure){sure=true;r.textContent=T('Xác nhận đặt lại');return}for(const k in DEF)if(!['links','todos'].includes(k))S[k]=DEF[k];save();location.reload()});r.className='danger';
  b.append(io,el('div',{className:'row full'},r))}
 const f=[...b.querySelectorAll('.row')].find(r=>r.firstChild.textContent.startsWith(T('Phông chữ')));
 if(f){const list=f.querySelector('.group'),d=el('details',{className:'combo'},el('summary',{},el('span',{textContent:S.font}),el('span',{className:'ms',textContent:'expand_more'})),list);if(S.sysFont)d.classList.add('off');f.append(d);for(const c of b.querySelectorAll('input[type=checkbox]'))c.addEventListener('change',()=>d.classList.toggle('off',S.sysFont))}};
// custom tooltip in the top layer
const tip=el('div',{id:'tip',popover:'manual'});document.body.append(tip);
const hide=()=>tip.matches(':popover-open')&&tip.hidePopover();
addEventListener('pointerover',e=>{const t=e.target.closest('[data-tip],[title]');if(!t)return hide();if(t.title){t.dataset.tip=t.title;t.removeAttribute('title')}
 if(t.matches('.link a')&&!S.iconOnly)return hide();tip.textContent=t.dataset.tip;hide();tip.showPopover();const r=t.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(8,Math.min(r.left+r.width/2-w/2,innerWidth-w-8))+'px';tip.style.top=(r.top>h+12?r.top-h-8:r.bottom+8)+'px'});
addEventListener('pointerdown',hide);
document.documentElement.style.setProperty('--c9',poly('cookie9'));
apply();background();links();engines();
// snackbar instead of native alert
window.alert=m=>{const s=el('div',{id:'snack',popover:'manual',textContent:m});document.body.append(s);s.showPopover();setTimeout(()=>s.remove(),3000)};
