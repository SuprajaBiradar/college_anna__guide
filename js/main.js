(() => {
  const toggle=document.querySelector('.menu-toggle');
  const nav=document.querySelector('.nav-links');
  if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));}
  const current=location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.nav-links a').forEach(a=>{if(a.getAttribute('href')===current){a.classList.add('active');a.setAttribute('aria-current','page')}});
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  document.querySelectorAll('[data-wa]').forEach(a=>{const msg=a.dataset.message||'Hello College Anna Guide, I would like guidance regarding admissions.';a.href='https://wa.me/919113223168?text='+encodeURIComponent(msg);a.target='_blank';a.rel='noopener noreferrer'});
  document.querySelectorAll('[data-email]').forEach(a=>{a.href='mailto:collegeannaofficial@gmail.com'});
})();
