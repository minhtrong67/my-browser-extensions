const ICONS='Thiết bị=devices|Ảnh nền=wallpaper|Tự chọn=tune|Hệ thống=computer|Sáng=light_mode|Tối=dark_mode|Tonal spot=palette|Vibrant=flare|Expressive=interests|Neutral=contrast|Monochrome=filter_b_and_w|Fidelity=colorize|Content=image|Rainbow=looks|Fruit salad=nutrition|Chuẩn=radio_button_checked|Vừa=contrast|Cao=exposure|Nhỏ=text_decrease|Lớn=text_increase|Vuông=square|Bo tròn=rounded_corner|Tròn=circle|Sóng=waves|Hình khối=category|Cực quang=flare|Trơn=check_box_outline_blank|Ảnh=image|Mỗi ngày=today|Sinh động=animation|Giảm=slow_motion_video|Tắt=motion_photos_off|Số=pin|Kim=schedule|Xếp chồng=view_agenda|Một hàng=more_horiz|Thanh mảnh=line_weight|Theo hình=interests|Viên thuốc=pill|Không khung=hide_source|English=translate|Tiếng Việt=translate|°C=thermostat|°F=thermostat|Chọn ảnh nền=upload|Đổi ảnh khác=shuffle|Đặt lại tab này=restart_alt|Đặt lại mọi tuỳ chỉnh=delete_history|Xuất cài đặt=download|Nhập cài đặt=upload_file|Ghim trang=push_pin';
const ms=n=>el('span',{className:'ms',textContent:n});
function decorate(b){const map={};for(const x of ICONS.split('|')){const[k,v]=x.split('=');map[T(k)]=v}
 for(const x of b.querySelectorAll('.group button:not(.swatch,.shape),.row>button:not(.rs)')){const t=x.textContent;if(!t||x.closest('.row').textContent.startsWith(T('Ngôn ngữ')))continue;x.removeAttribute('title');
  x.prepend(ms(x.closest('.combo')?(x.classList.contains('on')?'check':'match_case'):map[t]||'check_circle'));
  if(x.classList.contains('danger'))x.addEventListener('click',()=>{if(!x.querySelector('.ms'))x.prepend(ms('warning'))})}
 b.querySelector('.combo summary>span')?.prepend(ms('match_case'))}
// re-render in place: keep scroll, no replayed entrance
let shown;const s8=sheet;sheet=m=>{const b=$('body'),y=b.scrollTop,key=m+tab,same=$('sheet').open&&shown==key;b.classList.toggle('still',same);s8(m);shown=key;decorate(b);if(same)b.scrollTop=y};
// only a newly pinned shortcut animates
let seen=new Set(S.links.map(l=>l.u));const l8=links;links=()=>{l8();S.links.forEach((l,i)=>{if(!seen.has(l.u))$('links').children[i]?.classList.add('new')});seen=new Set(S.links.map(l=>l.u));$('links').querySelector('.new')?.scrollIntoView?.({block:'nearest'})};
// 10th shape: two even rows of five
SHAPES.flower=[6,.15];TABS['Đồng hồ'].find(x=>x[0]=='shape')[2].flower='flower';
const s9=sheet;sheet=m=>{s9(m);for(const r of $('body').querySelectorAll('.row'))if(r.textContent.includes('Tonal spot'))r.classList.add('tiles')};
// animated close: outside click, close button and Esc
const dlg=$('sheet'),shut=dlg.close.bind(dlg);
dlg.close=()=>{if(!dlg.open||dlg.classList.contains('out'))return;dlg.classList.add('out');setTimeout(()=>{dlg.classList.remove('out');shut()},220)};
dlg.addEventListener('cancel',e=>{e.preventDefault();dlg.close()});
