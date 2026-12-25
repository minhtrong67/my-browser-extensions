const EN=Object.fromEntries("Màu & chữ=Color & type|Nền & hiệu ứng=Background|Đồng hồ=Clock|Chung=General|About=About|Material You: nguồn màu=Material You color source|Thiết bị=Device|Ảnh nền=Wallpaper|Tự chọn=Custom|Phông chữ=Font|Icon web kiểu Material You=Material You site icons|Giao diện=Theme|Hệ thống=System|Sáng=Light|Tối=Dark|Bảng màu=Palette|Màu tự chọn=Custom hue|Độ rực=Vibrance|Đơn sắc=Mono|Dịu=Soft|Chuẩn=Standard|Rực=Vivid|Độ đậm chữ=Font weight|Bo góc thẻ=Corner radius|Hình lối tắt=Shortcut shape|Vuông=Square|Bo tròn=Rounded|Tròn=Circle|Kiểu nền=Style|Sóng=Wave|Hình khối=Shapes|Cực quang=Aurora|Trơn=Plain|Ảnh=Image|Số hình nền=Shape count|Tốc độ chuyển động=Motion speed|Nền trôi theo chuột=Parallax|Hạt hình khối khi bấm=Click particles|Chọn ảnh nền=Upload wallpaper|Kiểu=Style|Số=Digital|Kim=Analog|Hình dạng=Shape|Tự biến hình mỗi phút=Morph every minute|Định dạng 24 giờ=24-hour format|Hiện giây=Show seconds|Ngôn ngữ=Language|Tên của bạn=Your name|Lời chào riêng=Custom greeting|Thành phố=City|Nhiệt độ=Temperature|Kết quả tìm kiếm ở tab mới=Search in new tab|Phút tập trung=Focus minutes|Lời chào=Greeting|Tìm kiếm=Search|Lối tắt=Shortcuts|Việc cần làm=Tasks|Hẹn giờ tập trung=Focus timer|Xuất cài đặt=Export|Nhập cài đặt=Import|Đặt lại=Reset|Tuỳ chỉnh=Settings|Thư viện lối tắt=Shortcut library|Tên=Name|Địa chỉ trang web=Website address|Ghim trang=Pin site|Mạng xã hội=Social|Lập trình=Development|Công cụ & giải trí=Tools & fun|Chào buổi sáng=Good morning|Chào buổi trưa=Good afternoon|Chào buổi chiều=Good afternoon|Chào buổi tối=Good evening|Bỏ ghim=Unpin|Thêm=Add|Cảm giác=Feels|Độ ẩm=Humidity|Lỗi thời tiết=Weather error|Bắt đầu=Start|Tiếp tục=Resume|Tạm dừng=Pause|Tập trung=Focus|Tìm kiếm hoặc nhập địa chỉ=Search or type a URL|Thêm việc rồi nhấn Enter=Add a task and press Enter|Mã nguồn=Source code|GitHub tác giả=Author on GitHub|Tác giả: minhtrong67=Author: minhtrong67|Hỗ trợ AI: Claude Sonnet 5.6=AI support: Claude Sonnet 5.6|Trang tab mới theo phong cách Material 3 Expressive. Mã nguồn mở hoàn toàn (MIT).=A Material 3 Expressive new tab. Fully open source (MIT).".split('|').map(x=>x.split('=')));
const L=()=>S.lang=='system'?(navigator.language.startsWith('vi')?'vi':'en'):S.lang;
const T=x=>L()=='en'?EN[x]??x:x;
function translate(){document.documentElement.lang=L();for(const e of document.querySelectorAll('[data-t]'))e[e.matches('input')?'placeholder':'textContent']=T(e.dataset.t);showW()}
const $=id=>document.getElementById(id);
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const DEF={lang:'system',ver:4,src:'device',wh:295,mono:true,font:'Google Sans Flex',name:'',greet:'',theme:'auto',h:295,c:1,r:32,w:800,speed:1,bg:'wave',count:9,particles:true,parallax:true,clock:'analog',shape:'cookie9',morph:false,h24:true,sec:false,tile:24,engine:'Google',newTab:false,city:'Ho Chi Minh City',unit:'celsius',focusMin:25,hero:true,hello:true,search:true,links2:true,todo:true,focus:true,wall:'',todos:[],links:[{n:'YouTube',u:'https://youtube.com'},{n:'Gmail',u:'https://mail.google.com'},{n:'GitHub',u:'https://github.com'}]};
let S={...DEF};try{const o=JSON.parse(localStorage.m3e||'{}');Object.assign(S,o);if(typeof S.shape!='string')S.shape=DEF.shape;if(!(o.ver>=4)){S.bg=S.wall?'image':'wave';S.clock='analog';S.ver=4}}catch{}
const save=()=>{try{localStorage.m3e=JSON.stringify(S)}catch{alert('Bộ nhớ đầy, hãy chọn ảnh nhỏ hơn.')}};
// shapes: [lobes, depth]
const SHAPES={circle:[0,0],cookie4:[4,.11],cookie6:[6,.07],cookie9:[9,.055],cookie12:[12,.045],sunny:[8,.09],clover:[4,.2],gem:[5,.05],burst:[12,.14]};
const poly=k=>{const[n,d]=SHAPES[k];return`polygon(${Array.from({length:144},(_,i)=>{const a=i/72*Math.PI,r=50*(1-d+d*Math.cos(n*a));return`${(50+r*Math.cos(a)).toFixed(2)}% ${(50+r*Math.sin(a)).toFixed(2)}%`})})`};
const ENG={Google:'google.com/search?q=',Bing:'bing.com/search?q=',DuckDuckGo:'duckduckgo.com/?q=',Brave:'search.brave.com/search?q=',YouTube:'youtube.com/results?search_query=',GitHub:'github.com/search?q='};
const LIB=Object.entries({
'Mạng xã hội':'Facebook=facebook.com,Instagram=instagram.com,X=x.com,TikTok=tiktok.com,Threads=threads.com,LinkedIn=linkedin.com,Reddit=reddit.com,Discord=discord.com/app,Telegram=web.telegram.org,Zalo=chat.zalo.me,Messenger=messenger.com,WhatsApp=web.whatsapp.com,Pinterest=pinterest.com',
'Google':'Gmail=mail.google.com,Drive=drive.google.com,Docs=docs.google.com,Sheets=sheets.google.com,Slides=slides.google.com,Lịch=calendar.google.com,Meet=meet.google.com,Photos=photos.google.com,Maps=maps.google.com,Dịch=translate.google.com,Keep=keep.google.com,YouTube=youtube.com',
'Microsoft':'Outlook=outlook.live.com,OneDrive=onedrive.live.com,Microsoft 365=m365.cloud.microsoft,Teams=teams.microsoft.com,To Do=to-do.office.com,OneNote=onenote.com,Azure=portal.azure.com,Copilot=copilot.microsoft.com',
'Lập trình':'GitHub=github.com,GitLab=gitlab.com,Stack Overflow=stackoverflow.com,MDN=developer.mozilla.org,npm=npmjs.com,NuGet=nuget.org,CodePen=codepen.io,StackBlitz=stackblitz.com,Vercel=vercel.com,Netlify=netlify.com,Supabase=supabase.com,React=react.dev,Docker Hub=hub.docker.com,Can I use=caniuse.com',
'AI':'Claude=claude.ai,ChatGPT=chatgpt.com,Gemini=gemini.google.com,Perplexity=perplexity.ai,NotebookLM=notebooklm.google.com',
'Công cụ & giải trí':'Figma=figma.com,Canva=canva.com,Notion=notion.so,Trello=trello.com,Excalidraw=excalidraw.com,TinyPNG=tinypng.com,Netflix=netflix.com,Spotify=open.spotify.com,Twitch=twitch.tv,Shopee=shopee.vn'
}).map(([g,s])=>[g,s.split(',').map(x=>{const[n,u]=x.split('=');return{n,u:'https://'+u}})]);
const FONTS=['Google Sans Flex','Google Sans','Roboto','Roboto Flex','Roboto Serif','Roboto Mono'];
const TABS={
'Màu & chữ':[['src','Material You: nguồn màu',{device:'Thiết bị',wall:'Ảnh nền',manual:'Tự chọn'}],['font','Phông chữ',Object.fromEntries(FONTS.map(f=>[f,f]))],['mono','Icon web kiểu Material You','check'],['theme','Giao diện',{auto:'Hệ thống',light:'Sáng',dark:'Tối'}],['h','Bảng màu',{295:'Tím',250:'Xanh dương',185:'Ngọc',140:'Lá',80:'Vàng',40:'Cam',350:'Hồng'}],['h','Màu tự chọn',[0,360,1]],['c','Độ rực',{0:'Đơn sắc',.55:'Dịu',1:'Chuẩn',1.35:'Rực'}],['w','Độ đậm chữ',[400,1000,50]],['r','Bo góc thẻ',[8,48,2]],['tile','Hình lối tắt',{8:'Vuông',24:'Bo tròn',50:'Tròn'}]],
'Nền & hiệu ứng':[['bg','Kiểu nền',{wave:'Sóng',shapes:'Hình khối',blur:'Cực quang',plain:'Trơn',image:'Ảnh'}],['count','Số hình nền',[3,20,1]],['speed','Tốc độ chuyển động',[.3,3,.1]],['parallax','Nền trôi theo chuột','check'],['particles','Hạt hình khối khi bấm','check']],
'Đồng hồ':[['clock','Kiểu',{digital:'Số',analog:'Kim'}],['shape','Hình dạng',Object.fromEntries(Object.keys(SHAPES).map(k=>[k,k]))],['morph','Tự biến hình mỗi phút','check'],['h24','Định dạng 24 giờ','check'],['sec','Hiện giây','check']],
'Chung':[['lang','Ngôn ngữ',{system:'Hệ thống',en:'English',vi:'Tiếng Việt'}],['name','Tên của bạn','text'],['greet','Lời chào riêng','text'],['city','Thành phố','text'],['unit','Nhiệt độ',{celsius:'°C',fahrenheit:'°F'}],['newTab','Kết quả tìm kiếm ở tab mới','check'],['focusMin','Phút tập trung',[5,60,5]],['hero','Đồng hồ','check'],['hello','Lời chào','check'],['search','Tìm kiếm','check'],['links2','Lối tắt','check'],['todo','Việc cần làm','check'],['focus','Hẹn giờ tập trung','check']],'About':[]};
const mq=matchMedia('(prefers-color-scheme: dark)');
function paint(h){const x=el('canvas',{width:1,height:1}).getContext('2d');x.fillStyle=`oklch(.62 .15 ${h})`;x.fillRect(0,0,1,1);const[r,g,b]=x.getImageData(0,0,1,1).data,R=document.documentElement;
 const hx=S.src=='manual'&&S.seedHex,n=hx?parseInt(hx.slice(1),16):null;for(const[k,v]of m3scheme(hx?n>>16:r,hx?n>>8&255:g,hx?n&255:b,S.variant||'vibrant',R.classList.contains('dark'),+S.contrast||0))R.style.setProperty('--'+k,v)}
function apply(){
 const R=document.documentElement;R.classList.toggle('dark',S.theme=='dark'||S.theme=='auto'&&mq.matches);
 R.style.setProperty('--h',(S.src=='device'?accent():S.src=='wall'?S.wh:null)??S.h);document.body.classList.toggle('mono',S.mono);font();
 paint(+R.style.getPropertyValue('--h'));
 for(const k of['w','speed'])R.style.setProperty('--'+k,S[k]);
 R.style.setProperty('--r',S.r+'px');R.style.setProperty('--tile',S.tile==50?'50%':S.tile+'px');
 $('clock').style.setProperty('--shape',S.clock=='digital'?'none':poly(S.shape));$('digital').hidden=S.clock!='digital';$('analog').hidden=S.clock=='digital';$('ss').hidden=!S.sec;
 for(const k of['hero','hello','search','todo','focus'])$(k).hidden=!S[k];$('links').hidden=!S.links2;translate();
 tick();
}
function background(){
 const b=$('bg'),keys=Object.keys(SHAPES);b.replaceChildren();b.style.filter=S.bg=='blur'?'blur(70px)':'';b.style.backgroundImage=S.bg=='image'&&S.wall?`url(${S.wall})`:'';
 if(S.bg=='wave'){b.innerHTML='<svg viewBox="0 0 1440 320" preserveAspectRatio="none"><path d="M0 0H1440V150C1340 240 1220 200 1080 140C760 20 420 110 0 280Z"/></svg>';return}
 if(S.bg!='shapes'&&S.bg!='blur')return;
 for(let i=0;i<S.count;i++){const s=el('i'),z=90+i*67%260;s.style.cssText=`width:${z}px;height:${i%3==2?z/2:z}px;border-radius:99px;left:${i*37%97-8}%;top:${i*53%93-8}%;background:var(${['--pc','--t','--sf','--p'][i%4]});animation-delay:-${i*7}s;animation-direction:${i%2?'reverse':'normal'}`;if(i%3!=2)s.style.clipPath=poly(keys[i%keys.length]);b.append(s)}
}
const pad=x=>String(x).padStart(2,'0');let lastMin,end=0,left=0;
function tick(){
 const d=new Date,h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
 $('digital').textContent=`${pad(S.h24?h:h%12||12)}:${pad(m)}${S.sec?':'+pad(s):''}`;$('clock').classList.toggle('pill',S.clock=='digital'&&S.dshape=='pill');$('clock').classList.toggle('long',S.sec);
 $('hh').style.rotate=h%12*30+m/2+'deg';$('mm').style.rotate=m*6+'deg';$('ss').style.rotate=s*6+'deg';
 $('greet').textContent=(S.greet||T((h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối')))+(S.name?', '+S.name:'');
 $('date').textContent=d.toLocaleDateString(L()=='vi'?'vi-VN':'en-US',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(S.h24?'':h<12?' · AM':' · PM');
 if(S.morph&&lastMin!=null&&m!=lastMin)nextShape();lastMin=m;
 let t=end?Math.max(0,Math.round((end-Date.now())/1000)):left||S.focusMin*60;
 if(end&&!t){end=left=0;$('pgo').textContent=T('Bắt đầu');burst(innerWidth/2,innerHeight/2,60)}
 $('pt').textContent=pad(t/60|0)+':'+pad(t%60);
}
function nextShape(){const k=Object.keys(SHAPES);S.shape=k[(k.indexOf(S.shape)+1)%k.length];$('clock').style.setProperty('--shape',poly(S.shape));save()}
function burst(x,y,n=10){if(!S.particles||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<n;i++){const p=el('i',{className:'p'}),a=Math.random()*7,v=40+Math.random()*90;p.style.cssText=`left:${x}px;top:${y}px;background:var(${i%2?'--t':'--p'});clip-path:${poly(Object.keys(SHAPES)[i%9])}`;document.body.append(p);
  p.animate([{},{translate:`${Math.cos(a)*v}px ${Math.sin(a)*v}px`,rotate:'300deg',scale:0}],{duration:800,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>p.remove()}}
function engines(){const ic=k=>icon('https://'+ENG[k].split('/')[0],22);
 $('eng').replaceChildren(ic(S.engine));$('engines').replaceChildren(...Object.keys(ENG).map(k=>el('button',{type:'button',className:k==S.engine?'on':'',onclick:()=>{S.engine=k;save();$('engines').hidden=true;engines()}},ic(k),k)))}
let icon=(u,z=32)=>el('img',{src:`https://www.google.com/s2/favicons?domain=${new URL(u).hostname}&sz=64`,width:z,height:z,alt:''});
let drag;
function links(){$('links').replaceChildren(...S.links.map((l,i)=>el('div',{className:'link',draggable:true,_:0},
 el('a',{href:l.u,title:l.u},el('b',{},icon(l.u,22)),el('span',{textContent:l.n})),el('button',{textContent:'×',title:T('Bỏ ghim')+' '+l.n,onclick:()=>{S.links.splice(i,1);save();links()}}))),
 el('div',{className:'link'},el('a',{href:'#',onclick:e=>{e.preventDefault();sheet('lib')}},el('span',{className:'ms',textContent:'add'}),el('span',{textContent:T('Thêm')}))))}
function todos(){$('tl').replaceChildren(...S.todos.map((t,i)=>el('li',{},el('input',{type:'checkbox',checked:t.d,onchange:e=>{t.d=e.target.checked;save();if(t.d){const r=e.target.getBoundingClientRect();burst(r.x,r.y,18)}}}),el('span',{textContent:t.t}),el('button',{textContent:'×',onclick:()=>{S.todos.splice(i,1);save();todos()}}))))}
function addLink(n,u){if(!/^https?:\/\//i.test(u))u='https://'+u;try{new URL(u)}catch{return alert('Địa chỉ không hợp lệ.')}S.links.push({n:n||new URL(u).hostname,u});save();links()}
let tab=Object.keys(TABS)[0];
function row([k,label,o]){
 const r=el('div',{className:'row'},el('span',{textContent:T(label)}));
 const set=v=>{S[k]=v;if(k=='h'){S.src='manual';S.seedHex=''}save();apply();if(k=='engine'||k=='mono')engines();if(k=='mono')links();if(k=='lang'){links();tick();sheet('set')}if(['bg','count'].includes(k))background();if(['city','unit'].includes(k))weather()};
 if(Array.isArray(o)){const i=el('input',{type:'range',min:o[0],max:o[1],step:o[2],value:S[k]}),fill=()=>i.style.setProperty('--v',(i.value-o[0])/(o[1]-o[0]));let f;i.oninput=()=>{fill();cancelAnimationFrame(f);f=requestAnimationFrame(()=>set(+i.value))};fill();r.append(i)}
 else if(typeof o=='object')r.append(el('div',{className:'group'},...Object.entries(o).map(([v,t])=>el('button',{textContent:T(t),className:v==S[k]?'on':'',title:T(t),onclick:()=>{set(typeof DEF[k]=='number'?+v:v);sheet('set')}}))));
 else r.append(el('input',o=='check'?{type:'checkbox',checked:S[k],onchange:e=>set(e.target.checked)}:{value:S[k],onchange:e=>set(e.target.value.trim())}));
 const g=r.querySelector('.group');if(g){r.classList.add('wide');[...g.children].forEach((x,i)=>{const v=Object.keys(o)[i];if(k=='font')x.style.fontFamily=v;if(k=='h'){x.textContent='';x.className+=' swatch';x.style.setProperty('--s',v)}if(k=='shape'){x.textContent='';x.className+=' shape';x.append(el('i'));x.firstChild.style.clipPath=poly(v)}})}
 return r}
const btn=(x,onclick)=>el('button',{type:'button',textContent:T(x),onclick});
function file(accept,fn){el('input',{type:'file',accept,onchange:e=>fn(e.target.files[0])}).click()}
function sheet(mode){
 const b=$('body'),top=b.scrollTop;$('tabs').replaceChildren();b.replaceChildren();
 $('stitle').textContent=T(mode=='set'?'Tuỳ chỉnh':'Thư viện lối tắt');
 if(mode=='set'){
  $('tabs').append(...Object.keys(TABS).map(t=>el('button',{className:t==tab?'on':'',onclick:()=>{tab=t;$('body').scrollTop=0;sheet('set')}},el('span',{className:'ms',textContent:{'Màu & chữ':'palette','Nền & hiệu ứng':'wallpaper','Đồng hồ':'schedule','Chung':'tune','Hiển thị':'visibility','About':'info'}[t]}),T(t))));
  b.append(...TABS[tab].map(row));if(tab=='About')b.append(about());
  if(tab=='Nền & hiệu ứng')b.append(el('div',{className:'row'},btn('Chọn ảnh nền',()=>file('image/*',async f=>{const i=await createImageBitmap(f),k=Math.min(1,1920/i.width),c=el('canvas',{width:i.width*k,height:i.height*k});c.getContext('2d').drawImage(i,0,0,c.width,c.height);S.wall=c.toDataURL('image/jpeg',.8);S.bg='image';S.wh=hueOf(c)??S.wh;save();apply();background();sheet('set')}))));
 }else{const n=el('input',{placeholder:T('Tên')}),u=el('input',{placeholder:T('Địa chỉ trang web')});b.append(el('div',{className:'row'},n,u,btn('Ghim trang',()=>{if(u.value.trim()){addLink(n.value.trim(),u.value.trim());sheet('lib')}})));
 for(const[g,list]of LIB)b.append(el('h2',{textContent:T(g)}),el('div',{className:'lib'},...list.map(x=>{const has=S.links.some(l=>l.u==x.u);return el('button',{className:has?'on':'',onclick:()=>{if(has){S.links=S.links.filter(l=>l.u!=x.u);save();links()}else addLink(x.n,x.u);sheet('lib')}},icon(x.u,20),x.n)})));}
 if(!$('sheet').open)$('sheet').showModal();b.scrollTop=top;
}
let req=0,W;
function showW(){if(!W)return;$('city').textContent=W.name;$('temp').textContent=Math.round(W.temperature_2m)+'°';$('feels').textContent=T('Cảm giác')+' '+Math.round(W.apparent_temperature)+'°';
 $('hum').textContent=T('Độ ẩm')+' '+W.relative_humidity_2m+'%';$('hum').style.width=W.relative_humidity_2m+'%';const c=W.weather_code,d=W.is_day!=0;$('wico').textContent=c==0?(d?'sunny':'clear_night'):c<3?(d?'partly_cloudy_day':'partly_cloudy_night'):c==3?'cloud':c<50?'foggy':c<70?'rainy':c<80?'weather_snowy':c<85?'rainy':c<87?'weather_snowy':'thunderstorm'}
async function weather(){const id=++req,k=S.city+'|'+S.unit,get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};$('wx').hidden=!S.city||S.weatherOn===false;if(!S.city)return;let msg='Lỗi thời tiết';
 try{const g=(await get('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(S.city))).results?.[0];if(!g){msg='Không tìm thấy thành phố';throw 0}
  const c=(await get(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day&temperature_unit=${S.unit}`)).current;
  if(id==req){W={...c,name:g.name,k,at:Date.now()};showW()}}catch{if(id!=req||W&&W.k==k)return;W=null;for(const i of['temp','feels'])$(i).textContent='–';$('hum').textContent='';$('hum').style.width='';$('wico').textContent='cloud_off';if($('cond'))$('cond').textContent='';$('city').textContent=T(msg)}}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>sheet(b.dataset.open);
$('eng').onclick=()=>$('engines').hidden=!$('engines').hidden;
addEventListener('click',e=>{if(!e.target.closest('#eng,#engines'))$('engines').hidden=true});
$('close').onclick=()=>$('sheet').close();
$('clock').onclick=nextShape;
addEventListener('click',e=>{if(e.target.closest('button')&&!$('sheet').open)burst(e.clientX,e.clientY)});
addEventListener('pointermove',e=>$('bg').style.translate=S.parallax?`${(e.clientX/innerWidth-.5)*-30}px ${(e.clientY/innerHeight-.5)*-30}px`:'');
$('search').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(!q)return;const url=/^https?:\/\/\S+$/i.test(q)?q:/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q)?'https://'+q:'https://'+ENG[S.engine]+encodeURIComponent(q);S.newTab?open(url):location.href=url};
$('tf').onsubmit=e=>{e.preventDefault();const t=$('ti').value.trim();if(t){S.todos.push({t,d:false});$('ti').value='';save();todos()}};
$('pgo').onclick=()=>{if(end){left=Math.round((end-Date.now())/1000);end=0;$('pgo').textContent=T('Tiếp tục')}else{end=Date.now()+(left||S.focusMin*60)*1000;$('pgo').textContent=T('Tạm dừng')}tick()};
$('prs').onclick=()=>{end=left=0;$('pgo').textContent=T('Bắt đầu');tick()};
mq.onchange=apply;apply();background();links();todos();weather();setInterval(()=>tick(),1000);

// Material You
function hueOf(c){const x=el('canvas',{width:24,height:24}).getContext('2d');x.drawImage(c,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let A=0,B=0;
 for(let i=0;i<d.length;i+=4){const[r,g,b]=[0,1,2].map(j=>(d[i+j]/255)**2.2);const l=Math.cbrt(.412*r+.536*g+.051*b),m=Math.cbrt(.212*r+.681*g+.107*b),q=Math.cbrt(.088*r+.282*g+.63*b);A+=1.978*l-2.429*m+.451*q;B+=.026*l+.783*m-.809*q}
 return Math.hypot(A,B)/576<.015?null:Math.round((Math.atan2(B,A)*180/Math.PI+360)%360)}
function accent(){const x=el('canvas',{width:1,height:1}),c=x.getContext('2d'),p=el('i');p.style.color='AccentColor';document.body.append(p);c.fillStyle=getComputedStyle(p).color;p.remove();c.fillRect(0,0,1,1);return hueOf(x)}
function font(){if(!FONTS.includes(S.font))S.font=FONTS[0];document.body.style.fontFamily=`"${S.font}",sans-serif`}
const REPO='https://github.com/minhtrong67/my-browser-extensions';
function about(){const a=(textContent,href)=>el('a',{textContent,href,target:'_blank',className:'chip'});
 return el('div',{className:'about'},el('img',{src:'icons/logo.svg',width:96,height:96,alt:'Logo'}),el('h2',{textContent:'M3E New Tab'}),el('p',{textContent:T('Trang tab mới theo phong cách Material 3 Expressive. Mã nguồn mở hoàn toàn (MIT).')}),el('p',{textContent:T('Tác giả: minhtrong67')}),el('p',{textContent:T('Hỗ trợ AI: Claude Sonnet 5.6')}),el('div',{},a(T('Mã nguồn'),REPO),' ',a(T('GitHub tác giả'),'https://github.com/minhtrong67')))}
// UX
$('sheet').addEventListener('mousedown',e=>{const r=$('sheet').getBoundingClientRect();if(e.target==$('sheet')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('sheet').close()});
addEventListener('keydown',e=>{if($('sheet').open||e.target.matches('input'))return;if(e.key=='/'){e.preventDefault();$('q').focus()}if(e.key==',')sheet('set')});
addEventListener('focus',()=>S.src=='device'&&apply());
apply();links();

engines();
