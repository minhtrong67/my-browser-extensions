Object.assign(EN,{'Hiển thị':'Layout','Mạng xã hội':'Social','Kiểu đồng hồ số':'Digital style','Xếp chồng':'Stacked','Một hàng':'Inline','Thanh mảnh':'Thin','Khung đồng hồ số':'Digital frame','Theo hình':'Shape','Viên thuốc':'Pill','Không khung':'None','Cỡ đồng hồ':'Clock size','Lối tắt chỉ hiện logo':'Icon-only shortcuts','Nút mạng xã hội':'Social button','Thời tiết':'Weather','Nút thư viện':'Library button'});
for(const[k,v]of Object.entries({dstyle:'stack',dshape:'shape',csize:280,iconOnly:false,social:true,weatherOn:true,libBtn:true})){DEF[k]=v;S[k]??=v}
TABS['Đồng hồ'].push(['dstyle','Kiểu đồng hồ số',{stack:'Xếp chồng',line:'Một hàng',thin:'Thanh mảnh'}],['dshape','Khung đồng hồ số',{shape:'Theo hình',pill:'Viên thuốc',none:'Không khung'}],['csize','Cỡ đồng hồ',[220,340,10]]);
const SHOW=['hero','hello','search','links2','todo','focus','gapps','aitools','bm'];
TABS['Chung']=TABS['Chung'].filter(x=>!SHOW.includes(x[0]));
const about_=TABS.About;delete TABS.About;
TABS['Hiển thị']=[['hero','Đồng hồ','check'],['hello','Lời chào','check'],['weatherOn','Thời tiết','check'],['search','Tìm kiếm','check'],['todo','Việc cần làm','check'],['focus','Hẹn giờ tập trung','check'],['links2','Lối tắt','check'],['iconOnly','Lối tắt chỉ hiện logo','check'],['gapps','Nút Google Apps','check'],['aitools','Nút công cụ AI','check'],['social','Nút mạng xã hội','check'],['bm','Nút dấu trang','check'],['libBtn','Nút thư viện','check']];
TABS.About=about_;
// more AI
const ai=LIB.find(g=>g[0]=='AI')[1];
for(const x of'Grok=grok.com,DeepSeek=chat.deepseek.com,Copilot=copilot.microsoft.com,Meta AI=meta.ai,Mistral=chat.mistral.ai,Qwen=chat.qwen.ai,Kimi=kimi.com'.split(',')){const[n,u]=x.split('=');ai.push({n,u:'https://'+u})}
popup('social','Mạng xã hội','groups',grid('Mạng xã hội'));
// round icons with real brand art and a letter fallback
const G={'mail.google.com':'gmail','drive.google.com':'drive','docs.google.com':'docs','sheets.google.com':'sheets','slides.google.com':'slides','calendar.google.com':'calendar','meet.google.com':'meet','keep.google.com':'keep'};
const ALIAS={'web.whatsapp.com':'whatsapp.com','web.telegram.org':'telegram.org','chat.zalo.me':'zalo.me','chat.deepseek.com':'deepseek.com','chat.mistral.ai':'mistral.ai','chat.qwen.ai':'qwen.ai'};
const fav=h=>`https://www.google.com/s2/favicons?domain=${h}&sz=64`;
const letter=h=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#6750a4"/><text x="32" y="44" font-size="34" font-family="sans-serif" fill="#fff" text-anchor="middle">${h.replace(/^www\./,'')[0].toUpperCase()}</text></svg>`);
icon=(u,z=32)=>{const h=new URL(u).hostname,list=[...(G[h]?[`https://www.gstatic.com/images/branding/product/2x/${G[h]}_2020q4_48dp.png`]:[]),fav(ALIAS[h]||h),letter(h)];
 const i=el('img',{width:z,height:z,alt:'',className:'ico'}),next=()=>{const s=list.shift();if(s)i.src=s};i.onerror=next;i.onload=()=>{if(i.naturalWidth&&i.naturalWidth<=16&&list.length)next()};next();return i};
// digital clock
const tick_=tick;tick=()=>{tick_();const d=$('digital'),p=d.textContent.split(':');if(p.length>1)d.replaceChildren(...p.map((t,i)=>el(i<2?'b':'small',{textContent:t})))};
const links_=links;links=()=>{links_();for(const a of $('links').querySelectorAll('a')){a.dataset.tip=a.lastChild.textContent;a.setAttribute('aria-label',a.dataset.tip);a.removeAttribute('title')}};
const apply_=apply;apply=()=>{apply_();const c=$('clock'),dig=S.clock=='digital';c.dataset.d=S.dstyle;c.classList.toggle('pill',dig&&S.dshape=='pill');c.classList.toggle('bare',dig&&S.dshape=='none');
 c.style.setProperty('--shape',dig&&S.dshape!='shape'?'none':poly(S.shape));document.documentElement.style.setProperty('--cs',S.csize+'px');
 $('wx').hidden=!S.weatherOn||!S.city;document.querySelector('[data-open=lib]').hidden=!S.libBtn;document.body.classList.toggle('icononly',S.iconOnly);tick()};
const sheet_=sheet;sheet=m=>{sheet_(m);for(const b of $('body').querySelectorAll('button'))if(b.textContent.startsWith(T('Đặt lại')))b.classList.add('danger')};
about=()=>{const a=(t,href,ic)=>el('a',{href,target:'_blank'},el('span',{className:'ms',textContent:ic}),t);
 return el('div',{className:'about2'},el('div',{className:'logo'},el('img',{src:'icons/logo.svg',alt:'Logo'})),el('h2',{textContent:'M3E New Tab'}),el('span',{className:'ver',textContent:'v7.5.1 · MIT'}),el('p',{textContent:T('Trang tab mới theo phong cách Material 3 Expressive.')}),
  el('div',{className:'who'},el('div',{},el('span',{className:'ms',textContent:'person'}),el('b',{textContent:'minhtrong67'})),el('div',{},el('span',{className:'ms',textContent:'auto_awesome'}),el('b',{textContent:'Claude Sonnet 5.6'}))),
  el('div',{className:'go'},a(T('Mã nguồn'),REPO,'code'),a('GitHub','https://github.com/minhtrong67','open_in_new')))};
mq.onchange=apply;apply();links();
