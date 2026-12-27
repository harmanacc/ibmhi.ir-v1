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

(()=>{
 const mast=document.querySelector('.mast')
 const pin=()=>mast.classList.toggle('pinned',window.scrollY>12)
 pin()
 window.addEventListener('scroll',pin,{passive:true})
 document.querySelectorAll('.links>li.menu-item-has-children').forEach(item=>{
   const expand=document.createElement('button')
   expand.type='button'
   expand.className='expand'
   expand.setAttribute('aria-label','زیرفهرست '+item.firstElementChild.textContent)
   expand.setAttribute('aria-expanded','false')
   expand.onclick=()=>{
     const opened=item.classList.toggle('expanded')
     expand.setAttribute('aria-expanded',String(opened))
   }
   item.firstElementChild.after(expand)
 })
 document.querySelectorAll('form.cart .quantity').forEach(q=>{
   const input=q.querySelector('input[type=number]')
   if(!input)return
   for(const up of [false,true]){
     const button=document.createElement('button')
     button.type='button'
     button.textContent=up?'+':'−'
     button.setAttribute('aria-label',up?'افزایش تعداد':'کاهش تعداد')
     button.onclick=()=>{
       up?input.stepUp():input.stepDown()
       input.dispatchEvent(new Event('change',{bubbles:true}))
     }
     up?q.append(button):q.prepend(button)
   }
 })
 const links=[...document.querySelectorAll('[data-enlarge],.gallery a[href]')].filter(a=>/\.(webp|jpe?g|png|gif|avif)(\?|$)/i.test(a.href))
 if(!links.length)return
 const viewer=document.createElement('dialog')
 viewer.className='photoViewer'
 viewer.setAttribute('aria-label','نمایش تصویر')
 viewer.innerHTML='<img alt=""><footer><button type="button" aria-label="قبلی">→</button><button type="button">بستن</button><button type="button" aria-label="بعدی">←</button></footer>'
 document.body.append(viewer)
 const [prev,close,next]=viewer.querySelectorAll('button')
 let index=0
 function display(n){
   index=(n+links.length)%links.length
   const img=viewer.querySelector('img')
   img.src=links[index].href
   img.alt=links[index].querySelector('img')?.alt||''
 }
 links.forEach((link,n)=>link.onclick=e=>{
   if(e.ctrlKey||e.metaKey)return
   e.preventDefault()
   display(n)
   viewer.showModal()
 })
 prev.hidden=next.hidden=links.length===1
 prev.onclick=()=>display(index-1)
 next.onclick=()=>display(index+1)
 close.onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.onkeydown=e=>{
   if(e.key==='ArrowLeft')next.click()
   if(e.key==='ArrowRight')prev.click()
 }
})()
