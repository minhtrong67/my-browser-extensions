Object.assign(EN,{'Chủ đề dựng sẵn':'Curated themes','Mỗi ngày':'Daily','Đổi ảnh khác':'Shuffle image','Nút Google Apps':'Google Apps button','Nút công cụ AI':'AI Tools button','Nút dấu trang':'Bookmarks button','Công cụ AI':'AI Tools','Dấu trang':'Bookmarks','Tìm dấu trang':'Search bookmarks','Không có dấu trang':'No bookmarks found','Đổi kiểu đồng hồ':'Switch clock style','Trời quang':'Clear','Nhiều mây':'Cloudy','Sương mù':'Fog','Mưa':'Rain','Tuyết':'Snow','Dông':'Thunderstorm'});
for(const k of['gapps','aitools','bm']){DEF[k]=true;S[k]??=true}
TABS['Chung'].push(['gapps','Nút Google Apps','check'],['aitools','Nút công cụ AI','check'],['bm','Nút dấu trang','check']);
TABS['Nền & hiệu ứng'][0][2].daily='Mỗi ngày';
// toolbar + popovers
const bar=el('div',{id:'tools'});document.body.append(bar);
function popup(key,label,ic,fill){const p=el('div',{id:'pop-'+key,className:'pop',popover:'auto'}),b=el('button',{id:'btn-'+key},el('span',{className:'ms',textContent:ic}),el('span',{}));
 b.dataset.label=label;b.setAttribute('popovertarget',p.id);p.addEventListener('beforetoggle',e=>{if(e.newState=='open')fill(p)});bar.append(b);document.body.append(p)}
const grid=name=>p=>p.replaceChildren(el('div',{className:'apps'},...LIB.find(g=>g[0]==name)[1].map(x=>el('a',{href:x.u},icon(x.u,32),el('span',{textContent:x.n})))));
popup('gapps','Google Apps','apps',grid('Google'));
popup('aitools','Công cụ AI','auto_awesome',grid('AI'));
popup('bm','Dấu trang','bookmarks',p=>{const q=el('input',{placeholder:T('Tìm dấu trang')}),list=el('div',{className:'marks'});p.replaceChildren(q,list);
 globalThis.chrome?.bookmarks?.getTree(tree=>{const all=[],walk=n=>{if(n.url&&/^https?:/i.test(n.url))all.push(n);n.children?.forEach(walk)};tree.forEach(walk);
  const show=()=>{const k=q.value.toLowerCase(),r=all.filter(n=>(n.title+n.url).toLowerCase().includes(k)).slice(0,60);list.replaceChildren(...r.map(n=>el('a',{href:n.url},icon(n.url,20),el('span',{textContent:n.title||n.url}))));if(!r.length)list.textContent=T('Không có dấu trang')};q.oninput=show;show()})});
// one-click clock switch
const sw=el('button',{id:'swap',className:'ms',textContent:'swap_horiz',onclick:()=>{S.clock=S.clock=='analog'?'digital':'analog';save();apply()}});$('hero').append(sw);
// weather condition
$('wx').querySelector('.card').prepend(el('div',{id:'cond'}));
const baseShow=showW;showW=()=>{baseShow();if(!W)return;const c=W.weather_code;$('cond').textContent=T(c<2?'Trời quang':c<4?'Nhiều mây':c<50?'Sương mù':c<70||c>=80&&c<85?'Mưa':c<87?'Tuyết':'Dông')};
// daily wallpaper
const baseBg=background;background=()=>{baseBg();const daily=S.bg=='daily';document.body.classList.toggle('photo',daily||S.bg=='image');if(!daily)return;
 const url=`https://picsum.photos/seed/m3e-${new Date().toLocaleDateString('en-CA')}-${S.seed||0}/1920/1080`;$('bg').style.backgroundImage=`url(${url})`;
 const im=new Image;im.crossOrigin='anonymous';im.onload=()=>{S.wh=hueOf(im)??S.wh;save();if(S.src=='wall')apply()};im.src=url};
// curated themes + shuffle
const THEMES={Lavender:[295,1],Ocean:[245,1],Forest:[145,.55],Sunset:[40,1.35],Sakura:[355,.55],Mint:[180,1],Graphite:[260,0]};
const baseSheet=sheet;sheet=mode=>{baseSheet(mode);if(mode!='set')return;
 if(tab=='Nền & hiệu ứng'&&S.bg=='daily')$('body').append(el('div',{className:'row'},btn('Đổi ảnh khác',()=>{S.seed=(S.seed||0)+1;save();background()})))};
const baseApply=apply;apply=()=>{baseApply();for(const b of bar.children){const k=b.id.slice(4);b.hidden=!S[k];b.lastChild.textContent=T(b.dataset.label)}sw.title=T('Đổi kiểu đồng hồ')};
mq.onchange=apply;addEventListener('focus',()=>S.src=='device'&&apply());
apply();background();showW();
