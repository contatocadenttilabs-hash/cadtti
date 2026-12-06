(()=>{
 'use strict';
 const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('main-nav');
 function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
 menu.addEventListener('click',()=>{const opened=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(opened));});
 nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
 document.addEventListener('click',event=>{if(!event.target.closest('.header-inner'))closeMenu();});
 document.getElementById('catalog-open').addEventListener('click',()=>{document.getElementById('catalogo').open=true;});
 const whatsappNumber='';
 const contact=document.getElementById('whatsapp-link'),context=document.getElementById('contact-context');
 let message='Olá! Quero conversar sobre um projeto web para minha empresa.';
 function updateContact(){if(whatsappNumber){contact.href='https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message);contact.target='_blank';contact.rel='noopener noreferrer';contact.textContent='Conversar pelo WhatsApp';}}
 document.querySelectorAll('[data-need]').forEach(link=>link.addEventListener('click',()=>{message='Olá! '+link.dataset.need;context.textContent=link.dataset.need;context.hidden=false;document.getElementById('message-draft').value=message;updateContact();}));
 updateContact();
 const dialog=document.getElementById('message-dialog');
 contact.addEventListener('click',event=>{if(!whatsappNumber){event.preventDefault();dialog.showModal();}});
 document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 document.getElementById('copy-message').addEventListener('click',async()=>{const input=document.getElementById('message-draft'),status=document.getElementById('copy-status');try{await navigator.clipboard.writeText(input.value);status.textContent='Mensagem copiada.';}catch{input.focus();input.select();status.textContent='Selecione e copie o texto para usar na conversa.';}});
})();

// Progressive enhancement: content remains visible without JavaScript.
(()=>{
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const header=document.querySelector('.reference-header');
const links=[...document.querySelectorAll('#main-nav a[href^="#"]:not(.button)')];
const targets=links.map(link=>({link,section:document.getElementById(link.hash.slice(1))})).filter(item=>item.section);
let pending=false;
function update(){pending=false;const max=document.documentElement.scrollHeight-window.innerHeight;header.style.setProperty('--reading-progress',String(max>0?Math.min(1,Math.max(0,window.scrollY/max)):0));let current=null;for(const item of targets){if(item.section.getBoundingClientRect().top<=header.offsetHeight+120)current=item;}links.forEach(link=>{if(current&&current.link===link)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
if('IntersectionObserver' in window&&!reduced.matches){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){if(!reduced.matches)entry.target.classList.add('cad-revealed');observer.unobserve(entry.target);}}},{threshold:.12});document.querySelectorAll('.section-heading,.service-card,.needs-list,.process-grid li,.project-feature,.about>div,.contact-box').forEach(el=>observer.observe(el));}
})();
