Object.assign(EN,{'Kiểu phối màu':'Palette style','Độ tương phản':'Contrast','Chuẩn':'Standard','Vừa':'Medium','Cao':'High','Bảng màu chủ đạo':'Source colors','Kính mờ':'Frosted glass','Độ mờ':'Blur','Độ đặc':'Opacity','Chuyển động':'Motion','Sinh động':'Expressive','Giảm':'Reduced','Tắt':'Off','Ánh sáng theo con trỏ':'Cursor glow','Cỡ chữ':'Text size','Nhỏ':'Small','Lớn':'Large','Nền icon Material You':'Material You icon background','Đặt lại mục này':'Reset this option','Đặt lại tab này':'Reset this tab','Đặt lại mọi tuỳ chỉnh':'Reset all settings','Đặt lại mọi tuỳ chỉnh? Lối tắt và việc cần làm được giữ lại.':'Reset all settings? Shortcuts and tasks are kept.'});
const NEW={variant:'tonal',contrast:0,seedHex:'',glass:false,blur:20,alpha:55,motion:'full',glow:true,size:1};
for(const[k,v]of Object.entries(NEW)){DEF[k]=v;S[k]??=v}
const M=TABS['Màu & chữ'];
for(let i=M.length;i--;)if(M[i][0]=='c'||M[i][0]=='h'&&!Array.isArray(M[i][2]))M.splice(i,1);
M.find(x=>x[0]=='mono')[1]='Nền icon Material You';
M.push(['variant','Kiểu phối màu',{tonal:'Tonal spot',vibrant:'Vibrant',expressive:'Expressive',neutral:'Neutral',mono:'Monochrome',fidelity:'Fidelity',content:'Content',rainbow:'Rainbow',fruit:'Fruit salad'}],['contrast','Độ tương phản',{'0.0':'Chuẩn',.5:'Vừa','1.0':'Cao'}],['size','Cỡ chữ',{.9:'Nhỏ','1.0':'Chuẩn',1.12:'Lớn'}]);
TABS['Nền & hiệu ứng'].push(['glass','Kính mờ','check'],['blur','Độ mờ',[4,40,2]],['alpha','Độ đặc',[15,90,5]],['motion','Chuyển động',{full:'Sinh động',less:'Giảm',off:'Tắt'}],['glow','Ánh sáng theo con trỏ','check']);
const SEEDS={Baseline:'#6750A4',Red:'#F44336',Pink:'#E91E63',Purple:'#9C27B0','Deep purple':'#673AB7',Indigo:'#3F51B5',Blue:'#2196F3','Light blue':'#03A9F4',Cyan:'#00BCD4',Teal:'#009688',Green:'#4CAF50','Light green':'#8BC34A',Lime:'#CDDC39',Yellow:'#FFEB3B',Amber:'#FFC107',Orange:'#FF9800','Deep orange':'#FF5722',Brown:'#795548'};
const redo=()=>{save();apply();background();weather();links();sheet('set')};
const oldRow=row;row=spec=>{const r=oldRow(spec),k=spec[0],x=el('button',{type:'button',className:'ms rs',textContent:'restart_alt',title:T('Đặt lại mục này'),hidden:S[k]===DEF[k],onclick:()=>{S[k]=DEF[k];if(k=='src'||k=='h')S.seedHex='';redo()}});
 r.firstChild.append(x);for(const ev of['input','change'])r.addEventListener(ev,()=>setTimeout(()=>x.hidden=S[k]===DEF[k]));if(k=='h')r.classList.add('hue');return r};
const resetKeys=keys=>{for(const k of keys)S[k]=DEF[k];redo()};
const oldSheet=sheet;sheet=mode=>{const top=$('body').scrollTop;oldSheet(mode);if(mode!='set')return;const b=$('body');
 if(tab=='Màu & chữ')b.prepend(el('div',{className:'preview'},el('i',{className:'ms',textContent:'palette'}),el('div',{},el('b',{textContent:S.name||'M3E New Tab'}),el('span',{className:'chip on',textContent:'Button'}),' ',el('span',{className:'chip tonal',textContent:'Tonal'}))),
  el('div',{className:'row'},el('span',{textContent:T('Bảng màu chủ đạo')}),el('div',{className:'seeds'},...Object.entries(SEEDS).map(([n,c])=>{const s=el('button',{type:'button',title:n,className:S.src=='manual'&&S.seedHex==c?'sel':'',onclick:()=>{S.seedHex=c;S.src='manual';redo()}});s.style.setProperty('--s',c);return s}))));
 if(tab!='About')b.append(el('div',{className:'row'},btn('Đặt lại tab này',()=>resetKeys([...TABS[tab].map(x=>x[0]),...(tab=='Màu & chữ'?['seedHex','h']:[])])),btn('Đặt lại mọi tuỳ chỉnh',()=>{if(confirm(T('Đặt lại mọi tuỳ chỉnh? Lối tắt và việc cần làm được giữ lại.')))resetKeys(Object.keys(DEF).filter(k=>!['links','todos'].includes(k)))})));
 b.scrollTop=top};
// smooth layered waves
const oldBg=background;background=()=>{oldBg();if(S.bg!='wave')return;const d='M0 0H2880V190C2640 280 2400 280 2160 190S1680 100 1440 190S960 280 720 190S240 100 0 190Z';
 $('bg').innerHTML=[1,2].map(i=>`<svg class="w${i}" viewBox="0 0 2880 320" preserveAspectRatio="none"><path d="${d}"/></svg>`).join('')};
const glow=el('div',{id:'glow'});document.body.append(glow);let raf;
addEventListener('pointermove',e=>{if(!S.glow)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>glow.style.translate=`${e.clientX}px ${e.clientY}px`)});
const oldApply=apply;apply=()=>{oldApply();const R=document.documentElement;R.dataset.motion=S.motion;R.classList.toggle('glass',S.glass);R.style.setProperty('--blur',S.blur+'px');R.style.setProperty('--alpha',S.alpha+'%');document.querySelector('main').style.zoom=S.size;glow.hidden=!S.glow||S.motion=='off'};
const oldBurst=burst;burst=(...a)=>{if(S.motion=='full')oldBurst(...a)};
mq.onchange=apply;apply();background();
