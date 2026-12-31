'use strict';
// The preference is cosmetic and local to this application. No user or church records are written.
(function(){
 const KEY='bethel-appearance-v1';
 const THEMES=[
  {id:'bethel',name:'Verde Bethel',sidebar:'#12302d',primary:'#226452',bg:'#f5f6f2',surface:'#ffffff'},
  {id:'navy',name:'Azul marino',sidebar:'#162b47',primary:'#285b96',bg:'#eef2f8',surface:'#ffffff'},
  {id:'sky',name:'Azul celeste',sidebar:'#123b57',primary:'#16729b',bg:'#edf6fa',surface:'#ffffff'},
  {id:'wine',name:'Vino',sidebar:'#472135',primary:'#923a60',bg:'#faf1f5',surface:'#ffffff'},
  {id:'violet',name:'Violeta',sidebar:'#30284f',primary:'#6650a4',bg:'#f4f0fa',surface:'#ffffff'},
  {id:'sand',name:'Arena y oro',sidebar:'#493923',primary:'#846323',bg:'#faf6ed',surface:'#ffffff'},
  {id:'slate',name:'Gris grafito',sidebar:'#293440',primary:'#52667c',bg:'#eff2f5',surface:'#ffffff'},
  {id:'turquoise',name:'Turquesa',sidebar:'#174b50',primary:'#147b7b',bg:'#eaf8f7',surface:'#ffffff'},
  {id:'emerald',name:'Esmeralda',sidebar:'#16452e',primary:'#247847',bg:'#eef8f0',surface:'#ffffff'},
  {id:'olive',name:'Verde oliva',sidebar:'#383e25',primary:'#626e35',bg:'#f3f6ec',surface:'#ffffff'},
  {id:'coral',name:'Coral',sidebar:'#612e32',primary:'#b04d53',bg:'#fff1f0',surface:'#ffffff'},
  {id:'terracotta',name:'Terracota',sidebar:'#542d1f',primary:'#a24d30',bg:'#faf0e8',surface:'#ffffff'},
  {id:'indigo',name:'Índigo',sidebar:'#29305f',primary:'#4c5ab0',bg:'#eff1fb',surface:'#ffffff'},
  {id:'chocolate',name:'Chocolate',sidebar:'#38291f',primary:'#78503a',bg:'#f6f1ed',surface:'#ffffff'},
  {id:'dark',name:'Oscuro',sidebar:'#111b22',primary:'#36765f',bg:'#131e25',surface:'#202d36'}
 ];
 const select=id=>THEMES.find(t=>t.id===id)||THEMES[0];
 function read(){try{return select(localStorage.getItem(KEY)).id}catch{return 'bethel'}}
 let current=read();
 function apply(id,persist=false){
  const t=select(id);current=t.id;
  document.documentElement.dataset.bethelTheme=t.id;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=t.sidebar;
  let saved=true;if(persist){try{localStorage.setItem(KEY,t.id)}catch{saved=false}}
  const active=document.getElementById('activeThemeName');if(active)active.textContent=t.name;
  document.querySelectorAll('[data-theme-choice]').forEach(b=>{const selected=b.dataset.themeChoice===t.id;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected)});
  if(persist){const status=document.getElementById('themeStatus');if(status)status.textContent=saved?'Tema guardado en este dispositivo.':'Tema aplicado. Este navegador no permite guardar la preferencia.'}
  return t.id
 }
 // Apply before the initial interface is painted.
 apply(current);
 function init(){
  const dialog=document.getElementById('themeDialog'),list=document.getElementById('themeChoices'),trigger=document.getElementById('themeButton');
  if(!dialog||!list||!trigger)return;
  list.innerHTML=THEMES.map(t=>'<button type="button" class="theme-choice" data-theme-choice="'+t.id+'" aria-pressed="false"><span class="theme-sample" style="--sample-sidebar:'+t.sidebar+';--sample-bg:'+t.bg+';--sample-surface:'+t.surface+';--sample-primary:'+t.primary+'"><span class="theme-sample-sidebar"><i></i><i></i><i></i></span><span class="theme-sample-main"><i></i><i></i><span><b></b><b></b></span></span></span><span class="theme-choice-label">'+t.name+'<span class="theme-check" aria-hidden="true">✓</span></span></button>').join('');
  trigger.addEventListener('click',()=>{document.getElementById('themeStatus').textContent='';if(!dialog.open)dialog.showModal()});
  list.addEventListener('click',e=>{const choice=e.target.closest('[data-theme-choice]');if(choice)apply(choice.dataset.themeChoice,true)});
  document.getElementById('themeClose').onclick=()=>dialog.close();
  document.getElementById('themeDone').onclick=()=>dialog.close();
  window.addEventListener('storage',e=>{if(e.key===KEY)apply(e.newValue)});
  apply(current)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
