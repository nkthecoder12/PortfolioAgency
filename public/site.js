const root=document.documentElement;
document.querySelector('#theme')?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('theme',root.dataset.theme)}catch{}});
document.cookie='locale='+root.lang+'; Path=/; Max-Age=31536000; SameSite=Lax';
const drawer=document.querySelector('#drawer'),menu=document.querySelector('#menu');
function close(){if(drawer)drawer.hidden=true;menu?.setAttribute('aria-expanded','false');document.querySelectorAll('.mega[open]').forEach(d=>d.removeAttribute('open'))}
menu?.addEventListener('click',()=>{drawer.hidden=!drawer.hidden;menu.setAttribute('aria-expanded',String(!drawer.hidden))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=document.activeElement?.closest('.mega')?.querySelector('summary')||(!drawer?.hidden?menu:null);close();active?.focus()}});
document.addEventListener('click',e=>{const match=e.target.closest('.mega');document.querySelectorAll('.mega[open]').forEach(d=>{if(match!==d)d.open=false});if(!e.target.closest('header'))close()});
document.querySelector('.motion-toggle')?.addEventListener('click',e=>{const button=e.currentTarget,paused=button.parentElement.classList.toggle('paused');button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'▷':'Ⅱ';button.setAttribute('aria-label',root.lang==='ar'?(paused?'تشغيل الحركة':'إيقاف الحركة'):(paused?'Play diagram animation':'Pause diagram animation'))});
