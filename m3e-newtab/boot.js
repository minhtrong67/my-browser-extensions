// runs before first paint: cached theme, non-blocking fonts
const R=document.documentElement;
try{const b=JSON.parse(localStorage.m3eBoot);R.className=b.c;R.setAttribute('style',b.s)}catch{R.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)}
window.iconCss=Promise.all(["https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@300..900&family=Google+Sans:wght@400..700&family=Roboto:wght@300..900&family=Roboto+Flex:wght@300..900&family=Roboto+Serif:wght@300..900&family=Roboto+Mono:wght@300..700&display=swap", "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:FILL@1&display=block"].map(href=>new Promise(done=>{const l=document.createElement('link');Object.assign(l,{rel:'stylesheet',href,onload:done,onerror:done});document.head.append(l)})));
setTimeout(()=>document.body?.classList.remove('booting'),2500);
