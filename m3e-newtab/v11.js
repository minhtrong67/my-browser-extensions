// default greeting and name from the signed-in profile
DEF.greet='Welcome';DEF.autoName=false;S.autoName??=false;
if(!(S.ver>=8)){S.ver=8;S.greet||='Welcome';save()}
if(!S.name&&!S.autoName)globalThis.chrome?.identity?.getProfileUserInfo({accountStatus:'ANY'},u=>{const n=(u?.email||'').split('@')[0].split(/[._-]+/).map(w=>w.replace(/\d+/g,'')).filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');if(!n||S.name)return;S.name=n;S.autoName=true;save();tick()});
// show only the settings that apply
const WHEN={'Số hình nền':()=>S.bg=='shapes','Tốc độ chuyển động':()=>['wave','shapes','blur'].includes(S.bg),'Độ mờ':()=>S.glass,'Độ đặc':()=>S.glass,'Kiểu đồng hồ số':()=>S.clock=='digital','Khung đồng hồ số':()=>S.clock=='digital'};
const s11=sheet;sheet=m=>{s11(m);if(m!='set')return;const b=$('body'),rows=[...b.querySelectorAll(':scope>.row')],by=t=>rows.find(r=>r.firstElementChild?.textContent.startsWith(T(t)));
 const sync=()=>{for(const[k,f]of Object.entries(WHEN)){const r=by(k);if(r)r.hidden=!f()}};sync();for(const c of b.querySelectorAll('input[type=checkbox]'))c.addEventListener('change',sync);
 const style=by('Kiểu nền');if(style)for(const[t,on]of[['Chọn ảnh nền',S.bg=='image'],['Đổi ảnh khác',S.bg=='daily']]){const r=rows.find(r=>r.textContent.includes(T(t)));if(r){r.hidden=!on;style.after(r)}}};
tick();
