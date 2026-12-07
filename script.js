(() => {
  'use strict';
  const $ = (s,p=document) => p.querySelector(s), $$ = (s,p=document) => [...p.querySelectorAll(s)];
  const body=document.body, menu=$('#mobile-menu'), toggle=$('.menu-toggle');
  function setMenu(open,restore=true){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));body.classList.toggle('locked',open);if(open)$('a',menu).focus();else if(restore)toggle.focus();}
  toggle.addEventListener('click',()=>setMenu(menu.hidden));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false,false)});
  document.addEventListener('keydown',e=>{if(menu.hidden)return;if(e.key==='Escape'){setMenu(false);return}if(e.key==='Tab'){const nodes=[toggle,...$$('a,button',menu)];if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}});
  matchMedia('(min-width:1001px)').addEventListener('change',e=>{if(e.matches&&!menu.hidden)setMenu(false,false)});
  const marker=document.createElement('span');marker.style.cssText='position:absolute;top:80px;left:0;width:1px;height:1px;pointer-events:none';marker.setAttribute('aria-hidden','true');body.prepend(marker);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>body.classList.toggle('scrolled',!e.isIntersecting)).observe(marker);else body.classList.add('scrolled');
  const drop=$('#service-dropdown'),dropButton=$('.service-menu button');
  function dropdown(open){drop.hidden=!open;dropButton.setAttribute('aria-expanded',String(open));}
  dropButton.addEventListener('click',()=>dropdown(drop.hidden));
  document.addEventListener('click',e=>{if(!e.target.closest('.service-menu'))dropdown(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drop.hidden){dropdown(false);dropButton.focus()}});
  $('.service-menu').addEventListener('focusout',e=>{if(!$('.service-menu').contains(e.relatedTarget))dropdown(false)});
  const tabs=$$('.season-tabs [role=tab]');
  function selectTab(tab,focus=false){tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!selected});if(focus)tab.focus();}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectTab(tabs[next],true)}})});
  if(tabs.length)selectTab(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0]);
  const filters=$$('[data-filter]'),figures=$$('.archive [data-category]');
  filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;figures.forEach(f=>{f.hidden=button.dataset.filter!=='Alla'&&f.dataset.category!==button.dataset.filter;if(!f.hidden)count++});$('.filter-status').textContent=count+' bilder'}));
  const gallery=$('.lightbox');let images=[],position=0,opener;
  function showImage(){const a=images[position];$('img',gallery).src=a.href;$('img',gallery).alt=a.dataset.caption||$('img',a).alt;$('.lightbox-caption').textContent=$('img',gallery).alt;$('.lightbox-counter').textContent=(position+1)+' / '+images.length;$$('[data-dir]',gallery).forEach(b=>b.hidden=images.length<2)}
  $$('.gallery-open').forEach(a=>a.addEventListener('click',e=>{if(!gallery.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=a;images=$$('.gallery-open').filter(x=>!x.closest('[hidden]'));position=images.indexOf(a);showImage();gallery.showModal();body.classList.add('locked');$('.lightbox-close').focus()}));
  $$('[data-dir]',gallery).forEach(b=>b.addEventListener('click',()=>{position=(position+Number(b.dataset.dir)+images.length)%images.length;showImage()}));
  $('.lightbox-close').addEventListener('click',()=>gallery.close());gallery.addEventListener('close',()=>{body.classList.remove('locked');opener?.focus()});gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();position=(position+(e.key==='ArrowRight'?1:-1)+images.length)%images.length;showImage()}});
  const form=$('.enquiry-form'),preview=$('.mail-preview');
  if(form){
    const fields=form.elements;let composed='';
    const query=new URLSearchParams(location.search).get('tjanst');if(query&&[...fields.service.options].some(o=>o.value===query))fields.service.value=query;
    $('[type=submit]',form).disabled=false;
    form.addEventListener('input',e=>{e.target.setCustomValidity?.('');e.target.removeAttribute('aria-invalid');$('.form-status',form).textContent=''});
    form.addEventListener('invalid',e=>{e.target.setAttribute('aria-invalid','true');$('.form-status',form).textContent='Kontrollera de markerade fälten.'},true);
    form.addEventListener('submit',e=>{e.preventDefault();for(const n of ['name','phone','email','message'])fields[n].value=fields[n].value.trim();fields.message.setCustomValidity(fields.message.value.length<10?'Beskriv uppdraget med minst 10 tecken.':'');if(!form.reportValidity())return;
      composed=`Hej Stellan!\n\nJag vill ha hjälp med: ${fields.service.value}\n\n${fields.message.value}\n\nNamn: ${fields.name.value}\nTelefon: ${fields.phone.value||'Ej angivet'}\nE-post: ${fields.email.value}`;
      $('.preview-content',preview).textContent=composed;
      $('.open-mail',preview).href='mailto:stellan@svenskbyggomarin.se?subject='+encodeURIComponent('Förfrågan: '+fields.service.value)+'&body='+encodeURIComponent(composed);
      $('.copy-status',preview).textContent='';preview.showModal();body.classList.add('locked');$('.close-preview',preview).focus();
    });
    $('.close-preview').addEventListener('click',()=>preview.close());preview.addEventListener('close',()=>{body.classList.remove('locked');$('[type=submit]',form).focus()});
    $('.copy-message').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(composed);$('.copy-status').textContent='Förfrågan är kopierad.'}catch{const range=document.createRange();range.selectNodeContents($('.preview-content'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);$('.copy-status').textContent='Texten är markerad. Kopiera den och klistra in i ditt mejl.'}});
  }
})();
