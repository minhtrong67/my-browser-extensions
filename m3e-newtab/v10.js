Object.assign(EN,{'Huỷ':'Cancel','Không tìm thấy thành phố':'City not found'});
// live sorting: the dashed slot shows where the item lands
function sortable(box,sel,commit){let drag,from;const all=()=>[...box.querySelectorAll(sel)];
 box.addEventListener('dragstart',e=>{drag=e.target.closest?.(sel);if(!drag)return;from=all().indexOf(drag);const i=drag.querySelector('.ai,.ico');if(i)e.dataTransfer?.setDragImage(i,i.offsetWidth/2,i.offsetHeight/2);setTimeout(()=>drag?.classList.add('ghost'))});
 box.addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();const t=e.target.closest(sel);if(!t||t==drag||t.getAnimations?.().length)return;
  const list=all(),old=list.map(x=>x.getBoundingClientRect());list.indexOf(t)>list.indexOf(drag)?t.after(drag):t.before(drag);
  list.forEach((x,i)=>{const b=x.getBoundingClientRect(),dx=old[i].x-b.x,dy=old[i].y-b.y;if(x!=drag&&(dx||dy))x.animate?.([{translate:`${dx}px ${dy}px`},{translate:'0 0'}],{duration:220,easing:'cubic-bezier(.2,.9,.25,1)'})})});
 box.addEventListener('drop',e=>e.preventDefault());
 box.addEventListener('dragend',e=>{if(!drag)return;const to=e.dataTransfer?.dropEffect=='none'?from:all().indexOf(drag);drag.classList.remove('ghost');drag=null;commit(from,to)})}
const moveItem=(a,f,t)=>a.splice(t,0,...a.splice(f,1));
for(const k in GROUPS){const p=$('pop-'+k);sortable(p,'.tile',(f,t)=>{moveItem(S.apps[k],f,t);save();draw(k,p,true)})}
sortable($('links'),'.link[draggable=true]',(f,t)=>{moveItem(S.links,f,t);save();links()});
// flowing cursor glow and per-surface spotlight
const GL=$('glow');let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy,run=false;
const flow=()=>{gx+=(tx-gx)*.1;gy+=(ty-gy)*.1;GL.style.translate=`${gx}px ${gy}px`;run=Math.abs(tx-gx)+Math.abs(ty-gy)>.5;if(run)requestAnimationFrame(flow)};
addEventListener('pointermove',e=>{if(GL.hidden)return;tx=e.clientX;ty=e.clientY;GL.style.opacity=1;
 const s=e.target.closest?.('.card,#search,#blob,.link a');if(s){const r=s.getBoundingClientRect();s.style.setProperty('--mx',e.clientX-r.x+'px');s.style.setProperty('--my',e.clientY-r.y+'px')}
 if(!run){run=true;requestAnimationFrame(flow)}});
document.documentElement.addEventListener('pointerleave',()=>GL.style.opacity=0);
// keep weather fresh
setInterval(()=>weather(),6e5);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!W||Date.now()-W.at>6e5))weather()});
