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
  {id:'petrol',name:'Azul petróleo',sidebar:'#163f4b',primary:'#23758a',bg:'#eaf3f5',dynamic:true},
  {id:'lavender',name:'Lavanda',sidebar:'#4b416a',primary:'#8069b2',bg:'#f3eefb',dynamic:true},
  {id:'blush',name:'Rosa pastel',sidebar:'#6a3b55',primary:'#c4789c',bg:'#fdf0f5',dynamic:true},
  {id:'amber',name:'Ámbar',sidebar:'#4d350c',primary:'#b47a18',bg:'#fff5df',dynamic:true},
  {id:'steel',name:'Azul acero',sidebar:'#304557',primary:'#507c9f',bg:'#edf3f8',dynamic:true},
  {id:'forest',name:'Verde bosque',sidebar:'#1e392e',primary:'#3d805d',bg:'#edf5ea',dynamic:true},
  {id:'dark',name:'Oscuro',sidebar:'#111b22',primary:'#36765f',bg:'#131e25',surface:'#202d36'}
 ];
 const CUSTOM_KEY='bethel-custom-themes-v1',LIMIT=40,COLOR_FIELDS=['sidebar','primary','bg'];
 const byId=id=>document.getElementById(id);
 const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;
 const cleanName=v=>typeof v==='string'?v.trim().slice(0,36):'';
 const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rgb=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));
 const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
 const luminance=v=>rgb(v).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const white='#ffffff',black='#000000';
 const inkOn=v=>contrast(v,white)>=contrast(v,black)?white:black;
 function readable(color,bg,min=4.5){
  if(contrast(color,bg)>=min)return color;
  const target=inkOn(bg);for(let i=1;i<=20;i++){const c=mix(color,target,i/20);if(contrast(c,bg)>=min)return c}return target
 }
 function sidebarShade(c){return readable(c,white,7)}
 function palette(t){
  const dark=luminance(t.bg)<.18;
  const bg=t.bg,surface=dark?mix(bg,white,.10):mix(bg,white,.86),ink=readable(dark?'#eef3f6':'#24313a',surface,7),muted=readable(mix(ink,surface,.35),surface);
  const sidebar=sidebarShade(t.sidebar),primary=t.primary,buttonInk=inkOn(primary),hover=mix(primary,buttonInk===white?black:white,.12),link=readable(primary,surface),soft=mix(surface,primary,dark?.24:.13),nav=mix(sidebar,primary,.47),navInk=inkOn(nav),softInk=readable(primary,soft);
  const field=mix(surface,ink,dark?.3:.22),line=mix(surface,ink,.13),subtle=mix(surface,primary,.065);
  return {dark,sidebar,surface,vars:{
   bg,surface,ink,muted,line,brand:mix(sidebar,white,.1),'brand-deep':sidebar,primary,'primary-hover':hover,green:link,accent:mix(primary,surface,.47),danger:readable(dark?'#ffaaa4':'#a43b35',surface),shadow:dark?'0 4px 16px #0002':'0 3px 15px #142b2010',
   'theme-soft':soft,'theme-soft-ink':softInk,'theme-hover':subtle,'theme-field':field,'theme-track':mix(surface,ink,.08),'theme-bar':mix(primary,surface,.25),'theme-icon':soft,
   'theme-nav-active':nav,'theme-nav-ink':navInk,'theme-link':link,'theme-focus':readable(primary,surface,3),'theme-auth':bg,'theme-note':subtle,'theme-note-ink':readable(muted,subtle),'theme-preview':mix(bg,ink,.07),'theme-placeholder':muted,'theme-on-primary':buttonInk
  }}
 }
 function cleanCustom(raw){
  if(!raw||!/^custom-[a-z0-9-]{1,60}$/.test(String(raw.id))||!cleanName(raw.name)||!COLOR_FIELDS.every(k=>hex(raw[k])))return null;
  return {id:raw.id,name:cleanName(raw.name),sidebar:hex(raw.sidebar),primary:hex(raw.primary),bg:hex(raw.bg),dynamic:true,custom:true}
 }
 function readCustom(){try{const xs=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]');if(!Array.isArray(xs))return [];const seen=new Set();return xs.map(cleanCustom).filter(x=>x&&!seen.has(x.id)&&seen.add(x.id)).slice(0,LIMIT)}catch{return []}}
 let customs=readCustom();
 const all=()=>[...customs,...THEMES],select=id=>all().find(t=>t.id===id)||THEMES[0];
 function read(){try{return select(localStorage.getItem(KEY)).id}catch{return 'bethel'}}
 let current=read(),editId=null;
 // Scoped to screen: document colors and print exports stay independent.
 const dynamicStyles=document.createElement('style');dynamicStyles.id='bethelDynamicPalette';document.head.appendChild(dynamicStyles);
 const status=message=>{const field=byId('themeStatus');if(field)field.textContent=message};
 function updateControls(){
  const custom=select(current).custom;
  if(byId('editTheme'))byId('editTheme').hidden=!custom;
  if(byId('deleteTheme'))byId('deleteTheme').hidden=!custom;
 }
 function apply(id,persist=false){
  const t=select(id),p=t.dynamic?palette(t):null;current=t.id;
  document.documentElement.dataset.bethelTheme=t.id;
  document.documentElement.dataset.bethelMode=(p?.dark||t.id==='dark')?'dark':'light';
  dynamicStyles.textContent=p?'@media screen{:root[data-bethel-theme="'+t.id+'"]{'+Object.entries(p.vars).map(([k,v])=>'--'+k+':'+v).join(';')+'}}':'';
  // Palette is inserted before styles.css, so a repeated attribute gives it higher specificity than the built-in presets.
  if(p)dynamicStyles.textContent=dynamicStyles.textContent.replace('[data-bethel-theme="'+t.id+'"]','[data-bethel-theme="'+t.id+'"][data-bethel-mode]');
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=p?.sidebar||t.sidebar;
  let saved=true;if(persist){try{localStorage.setItem(KEY,t.id)}catch{saved=false}}
  const active=byId('activeThemeName');if(active)active.textContent=t.name;
  document.querySelectorAll('[data-theme-choice]').forEach(b=>{const selected=b.dataset.themeChoice===t.id;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected)});
  updateControls();
  if(persist)status(saved?'Tema guardado en este dispositivo.':'Tema aplicado. Este navegador no permite guardar la preferencia.');
  return t.id
 }
 function sample(t){
  const p=t.dynamic?palette(t):null;
  return '<span class="theme-sample" style="--sample-sidebar:'+(p?.sidebar||t.sidebar)+';--sample-bg:'+t.bg+';--sample-surface:'+(p?.surface||t.surface)+';--sample-primary:'+t.primary+'"><span class="theme-sample-sidebar"><i></i><i></i><i></i></span><span class="theme-sample-main"><i></i><i></i><span><b></b><b></b></span></span></span>'
 }
 function renderChoices(){
  const list=byId('themeChoices');if(!list)return;
  const buttons=ts=>ts.map(t=>'<button type="button" class="theme-choice" data-theme-choice="'+t.id+'" aria-pressed="false">'+sample(t)+'<span class="theme-choice-label">'+escapeHtml(t.name)+'<span class="theme-check" aria-hidden="true">✓</span></span></button>').join('');
  list.innerHTML=(customs.length?'<h3 class="theme-section-label">Mis temas</h3>'+buttons(customs):'')+'<h3 class="theme-section-label">Temas predeterminados</h3>'+buttons(THEMES);apply(current)
 }
 function draft(){
  const base=select(current);
  const t={id:editId,name:cleanName(byId('customThemeName').value),dynamic:true,custom:true};
  for(const k of COLOR_FIELDS)t[k]=hex(byId('customTheme-'+k).value)||base[k];
  return t
 }
 function preview(){
  const t=draft(),p=palette(t);byId('customThemeSample').innerHTML=sample(t);
  for(const k of COLOR_FIELDS)byId('customThemeHex-'+k).textContent=t[k].toUpperCase();
  byId('customThemeContrast').textContent=p.sidebar!==t.sidebar?'El menú se ajusta ligeramente para conservar la legibilidad.':'El color del texto se ajusta automáticamente.';
 }
 function openCustom(edit=false){
  const t=select(current);if(edit&&!t.custom)return;
  if(!edit&&customs.length>=LIMIT){status('Has alcanzado el límite de 40 temas personalizados. Elimina uno para crear otro.');return}
  editId=edit?t.id:null;byId('customThemeHeading').textContent=edit?'Editar tema personalizado':'Crear tema personalizado';
  byId('customThemeName').value=edit?t.name:'';
  for(const k of COLOR_FIELDS)byId('customTheme-'+k).value=t[k];
  byId('customThemeEditor').hidden=false;preview();byId('customThemeName').focus();status('');
 }
 function closeCustom(){editId=null;if(byId('customThemeEditor'))byId('customThemeEditor').hidden=true}
 function saveCustom(){
  const t=draft();if(!t.name){status('Escribe un nombre para tu tema.');byId('customThemeName').focus();return}
  const id=editId||'custom-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  const save=cleanCustom({...t,id});if(!save)return;
  const next=editId?customs.map(x=>x.id===id?save:x):[save,...customs].slice(0,LIMIT);
  try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(next));customs=next;closeCustom();current=id;renderChoices();apply(id,true);status('Tema personalizado guardado y aplicado.')}catch{status('No se pudo guardar el tema. Comprueba el almacenamiento del navegador.')}
 }
 function deleteCustom(){
  const t=select(current);if(!t.custom||!confirm('¿Eliminar el tema personalizado «'+t.name+'»?'))return;
  const next=customs.filter(x=>x.id!==t.id);
  try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(next));customs=next;closeCustom();current='bethel';renderChoices();apply(current,true);status('Tema eliminado.')}catch{status('No se pudo eliminar el tema.')}
 }
 // Apply before the initial interface is painted.
 apply(current);
 function init(){
  const dialog=byId('themeDialog'),list=byId('themeChoices'),trigger=byId('themeButton');if(!dialog||!list||!trigger)return;
  renderChoices();
  trigger.addEventListener('click',()=>{status('');closeCustom();if(!dialog.open)dialog.showModal()});
  list.addEventListener('click',e=>{const choice=e.target.closest('[data-theme-choice]');if(choice){closeCustom();apply(choice.dataset.themeChoice,true)}});
  byId('newTheme').onclick=()=>openCustom();
  byId('editTheme').onclick=()=>openCustom(true);
  byId('deleteTheme').onclick=deleteCustom;
  byId('cancelCustomTheme').onclick=()=>{closeCustom();status('')};
  byId('customThemeForm').onsubmit=e=>{e.preventDefault();saveCustom()};
  for(const k of COLOR_FIELDS)byId('customTheme-'+k).addEventListener('input',preview);
  byId('themeClose').onclick=()=>dialog.close();
  byId('themeDone').onclick=()=>dialog.close();
  dialog.addEventListener('close',closeCustom);
  window.addEventListener('storage',e=>{
   if(e.key===CUSTOM_KEY){customs=readCustom();closeCustom();current=read();renderChoices()}
   if(e.key===KEY){closeCustom();apply(e.newValue)}
  });
  apply(current)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
