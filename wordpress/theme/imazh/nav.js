(()=>{
 const menu=document.querySelector('.mainNav'), button=document.querySelector('.toggleNav'),dialog=document.getElementById('search-modal');
 function openMenu(visible){
   button.setAttribute('aria-expanded',String(visible));
   menu.classList.toggle('opened',visible);
   button.querySelector('path').setAttribute('d',visible?'M4 4l16 16M20 4 4 20':'M2 8h20M2 16h14');
 }
 button.onclick=()=>openMenu(!menu.classList.contains('opened'));
 document.querySelector('[data-search]').onclick=()=>{openMenu(false);dialog.showModal()};
 dialog.querySelector('button').onclick=()=>dialog.close();
 document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
 document.addEventListener('click',e=>{if(!e.target.closest('.mast'))openMenu(false)});
 const saved=document.querySelector('[data-save-book]'), list=document.querySelector('[data-saved]');
 function show(){
   const yes=localStorage.getItem('imazh-book')==='yes';
   if(saved){saved.textContent=yes?'حذف از علاقه‌مندی‌ها':'ذخیره در علاقه‌مندی‌ها';saved.setAttribute('aria-pressed',String(yes))}
   if(list){list.hidden=!yes;list.nextElementSibling.hidden=yes}
 }
 if(saved||list){show();if(saved)saved.onclick=()=>{localStorage.setItem('imazh-book',saved.getAttribute('aria-pressed')==='true'?'no':'yes');show()}}
})();
