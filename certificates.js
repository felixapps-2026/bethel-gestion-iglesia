'use strict';
// Certificates use their own protected module in the cloud (combined letter records in memory). Records use
// the existing correspondence envelope; their distinct recordType prevents
// certificate records and private seal assets appearing in the correspondence UI.
const CERT_MODELS={
 baptism:{label:'Bautismo',title:'Certificado de bautismo',color:'#234f77',paper:'#f5faff',body:'Por haber recibido el bautismo en agua, dando testimonio público de su fe en Jesucristo como su Señor y Salvador personal.',verse:'Así también nosotros andemos en vida nueva.',reference:'Romanos 6:4'},
 marriage:{label:'Matrimonio',title:'Certificado de matrimonio',color:'#8b6531',paper:'#fffcf3',body:'Por haber celebrado su unión matrimonial en ceremonia religiosa ante Dios y la iglesia.',verse:'Por tanto, lo que Dios juntó, no lo separe el hombre.',reference:'Marcos 10:9'},
 discipleship:{label:'Discipulado',title:'Certificado de discipulado',color:'#315e50',paper:'#f3f8f4',body:'Por haber completado satisfactoriamente el proceso de formación y discipulado cristiano, creciendo en el conocimiento de la Palabra de Dios.',verse:'Si vosotros permaneciereis en mi palabra, seréis verdaderamente mis discípulos.',reference:'Juan 8:31'},
 membership:{label:'Membresía',title:'Certificado de membresía',color:'#514477',paper:'#f8f5fc',body:'Por haber sido recibido(a) como miembro de esta iglesia, participando de la comunión, la edificación y el servicio de la congregación.',verse:'Vosotros, pues, sois el cuerpo de Cristo, y miembros cada uno en particular.',reference:'1 Corintios 12:27'},
 service:{label:'Reconocimiento de servicio',title:'Reconocimiento de servicio',color:'#805229',paper:'#fdf7ee',body:'En gratitud por su dedicación, fidelidad y valioso servicio a la obra del Señor y a nuestra iglesia.',verse:'Vuestro trabajo en el Señor no es en vano.',reference:'1 Corintios 15:58'}
};
const CERT_MEMBERSHIP_STYLES={
 general:{label:'General · Morado',color:'#514477',paper:'#f8f5fc',background:'certificate-membership.jpg'},
 varonil:{label:'Varonil · Azul marino',color:'#244c75',paper:'#f3f7fc',background:'certificate-membership-varonil.jpg'},
 juvenil:{label:'Juvenil · Verde esmeralda',color:'#246753',paper:'#f2faf6',background:'certificate-membership-juvenil.jpg'},
 damas:{label:'Damas · Rosa vino',color:'#8b4161',paper:'#fdf4f7',background:'certificate-membership-damas.jpg'}
};
let membershipSelection='general';
const certMembershipKey=k=>Object.hasOwn(CERT_MEMBERSHIP_STYLES,k)?k:'general';
function certMembershipOptions(k){return options(Object.entries(CERT_MEMBERSHIP_STYLES).map(([id,p])=>[id,p.label]),certMembershipKey(k))}
const certModelSpec=r=>r.certKind==='membership'?{...CERT_MODELS.membership,...CERT_MEMBERSHIP_STYLES[certMembershipKey(r.membershipStyle)],label:'Membresía'}:CERT_MODELS[r.certKind];
const certMembershipCaption=r=>r.certKind==='membership'&&certMembershipKey(r.membershipStyle)!=='general'?' · '+CERT_MEMBERSHIP_STYLES[certMembershipKey(r.membershipStyle)].label.split(' · ')[0]:'';
function certBody(r){const old='Por haber celebrado su unión matrimonial en ceremonia religiosa ante Dios y la congregación.';return r.certKind==='marriage'&&r.body===old?CERT_MODELS.marriage.body:r.body}
const CERT_LOGO='cegic-logo.png?v=3.4.0';
const CERT_BACKGROUNDS={baptism:'certificate-water.jpg',marriage:'certificate-marriage.jpg',discipleship:'certificate-discipleship.jpg',membership:'certificate-membership.jpg',service:'certificate-service.jpg'};
const defaultCertBackground=(k,style='general')=>(k==='membership'?CERT_MEMBERSHIP_STYLES[certMembershipKey(style)].background:CERT_BACKGROUNDS[k])+'?v=3.4.0';
const CERT_LEGACY_VERSES={baptism:'Así también nosotros andemos en novedad de vida.',marriage:'Por tanto, lo que Dios juntó, no lo aparte el hombre.'};
const stripCertQuotes=s=>String(s??'').trim().replace(/^["“”«»]+|["“”«»]+$/g,'').trim();
function certVerse(r){const v=stripCertQuotes(r.verse);return CERT_LEGACY_VERSES[r.certKind]===v&&r.verseRef===CERT_MODELS[r.certKind]?.reference?CERT_MODELS[r.certKind].verse:v}
function certVerseReference(r){return String(r.verseRef||'').trim().replace(/\s*·\s*RVR\s*1960\s*$/i,'').trim()}
const CERT_PAPERS={
 letter:{label:'Carta · 8.5 × 11 pulg.',w:15840,h:12240},
 a4:{label:'A4 · 210 × 297 mm',w:16838,h:11906},
 oficio:{label:'Oficio · 8.5 × 13 pulg.',w:18720,h:12240},
 legal:{label:'Legal · 8.5 × 14 pulg.',w:20160,h:12240}
};
const certPaperKey=k=>Object.hasOwn(CERT_PAPERS,k)?k:'letter';
const certPaperSpec=k=>CERT_PAPERS[certPaperKey(k)];
const certPaperOptions=k=>options(Object.entries(CERT_PAPERS).map(([id,p])=>[id,p.label]),certPaperKey(k));
const certInch=tw=>(tw/1440).toFixed(5)+'in';
function certPageCSS(k){const p=certPaperSpec(k);return '@page {size:'+certInch(p.w)+' '+certInch(p.h)+';margin:0.25in;}'}
function certPaperStyle(k){const p=certPaperSpec(k);return '--cert-width:'+certInch(p.w-792)+';--cert-height:'+certInch(p.h-792)+';'}
function certJpegRatio(bytes){
 // Read only the JPEG frame dimensions so the Word background retains its aspect ratio.
 for(let i=2;i+8<bytes.length&&bytes[0]===255&&bytes[1]===216;){
  if(bytes[i++]!==255)break;while(bytes[i]===255)i++;
  const m=bytes[i++];if(m===0xda||m===0xd9)break;if(m===1||m>=0xd0&&m<=0xd7)continue;
  const n=(bytes[i]<<8)|bytes[i+1];if(n<2||i+n>bytes.length)break;
  if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)&&n>=7){const h=(bytes[i+3]<<8)|bytes[i+4],w=(bytes[i+5]<<8)|bytes[i+6];if(w&&h)return w/h}
  i+=n
 }
 return 1300/989
}
function certWordCrop(bytes,w,h){
 const src=certJpegRatio(bytes),dest=w/h;
 if(src<dest)return '<a:srcRect t="'+Math.round((1-src/dest)*100000)+'"/>';
 const side=Math.round((1-dest/src)*50000);return '<a:srcRect l="'+side+'" r="'+side+'"/>'
}
const certificateRecords=d=>d.letters.filter(l=>l.recordType==='certificate');
const regularLetters=d=>d.letters.filter(l=>!l.recordType||!['certificate','certificateSeal','certificateBackground','certificateTheme'].includes(l.recordType));
const certificateSeals=d=>d.letters.filter(l=>l.recordType==='certificateSeal');
const isCertKind=k=>Object.hasOwn(CERT_MODELS,k);
const validSeal=src=>typeof src==='string'&&src.length<150000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(src);
const certSealSource=(key,d=data)=>certificateSeals(d).find(x=>x.id===key&&validSeal(x.sealImage))?.sealImage||'';
const certificateBackgrounds=d=>d.letters.filter(l=>l.recordType==='certificateBackground');
const validCertBackground=src=>typeof src==='string'&&src.length<115000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src);
const isCertPreset=key=>typeof key==='string'&&Object.hasOwn(CERT_PRESET_BACKGROUNDS,key);
const certCustomBackground=(key,d=data)=>(isCertPreset(key)?CERT_PRESET_BACKGROUNDS[key].src:certificateBackgrounds(d).find(x=>x.id===key&&validCertBackground(x.backgroundImage))?.backgroundImage)||'';
function certThemeRecordId(kind,style='general'){return 'certificate-theme-'+kind+(kind==='membership'&&certMembershipKey(style)!=='general'?'-'+certMembershipKey(style):'')}
function certThemeId(kind,d=data,style='general'){const theme=d.letters.find(x=>x.recordType==='certificateTheme'&&x.id===certThemeRecordId(kind,style));return theme&&certCustomBackground(theme.backgroundId,d)?theme.backgroundId:''}
const certBackgroundSource=(r,d=data)=>certCustomBackground(r.backgroundId,d)||defaultCertBackground(r.certKind,r.membershipStyle);
function storeCertBackground(d,src){
 if(!validCertBackground(src))throw Error('La imagen de fondo no es válida.');
 const key='certificate-background-'+logoKey(src);let asset=certificateBackgrounds(d).find(x=>x.id===key);
 if(asset&&asset.backgroundImage!==src)throw Error('La imagen de fondo no coincide. Vuelve a cargarla.');
 if(!asset)d.letters.push({id:key,number:'BET-FONDO-'+logoKey(src),recordType:'certificateBackground',kind:'Constancia',direction:'outgoing',subject:'Fondo de certificado',recipient:'Fondo de certificado',body:'Imagen privada del fondo',backgroundImage:src,status:'archived',date:today(),created:new Date().toISOString(),createdBy:actorName()});
 return key
}
function setCertTheme(d,k,backgroundId,style='general'){
 if(!isCertKind(k)||backgroundId&&!certCustomBackground(backgroundId,d))throw Error('Fondo no encontrado.');
 const themeId=certThemeRecordId(k,style),now=new Date().toISOString(),old=d.letters.find(x=>x.id===themeId),theme={id:themeId,number:'BET-MODELO-'+k+(k==='membership'&&certMembershipKey(style)!=='general'?'-'+certMembershipKey(style):''),recordType:'certificateTheme',certKind:k,...(k==='membership'?{membershipStyle:certMembershipKey(style)}:{}),kind:'Constancia',direction:'outgoing',subject:'Fondo de '+CERT_MODELS[k].label,recipient:'Modelo de certificado',body:'Preferencia de imagen de fondo',backgroundId,status:'archived',date:today(),created:old?.created||now,updated:now,createdBy:old?.createdBy||actorName()};
 if(old)d.letters=d.letters.map(x=>x.id===themeId?theme:x);else d.letters.push(theme)
}
let certSearch='',certType='all',certArchive='active';
function certNumber(d,date){const prefix='BET-CERT-'+date.slice(0,4)+'-';const n=Math.max(0,...certificateRecords(d).filter(r=>r.number.startsWith(prefix)).map(r=>Number(r.number.slice(prefix.length))||0))+1;return prefix+String(n).padStart(4,'0')}
function certName(r){return r.recipient+(r.certKind==='marriage'&&r.spouse?' y '+r.spouse:'')}
function certDate(date){if(!dateOK(date))return '____ de __________________ de ______';const [y,m,d]=date.split('-');return Number(d)+' de '+MONTHS[Number(m)-1].toLowerCase()+' de '+y}
function certList(){const q=norm(certSearch);return sorted(certificateRecords(data).filter(r=>isCertKind(r.certKind)&&(certType==='all'||r.certKind===certType)&&(certArchive==='all'||(certArchive==='archived'?r.status==='archived':r.status!=='archived'))&&(!q||norm([certName(r),r.number,r.subject].join(' ')).includes(q))))}
function certificatePage(){
 const records=certificateRecords(data),can=canWrite('certificates');
 return head('Certificados','Modelos de certificados eclesiásticos con logo de CEGIC y firmas del pastor y presidente.')+
 '<div class="cert-model-grid">'+Object.entries(CERT_MODELS).map(([k,v])=>{
  const style=k==='membership'?certMembershipKey(membershipSelection):'general',m=certModelSpec({certKind:k,membershipStyle:style});
  return '<section class="card cert-model-card" data-cert-kind="'+k+'" style="--cert-accent:'+m.color+';--cert-paper:'+m.paper+'"><img class="cert-model-thumb" src="'+esc(certBackgroundSource({certKind:k,membershipStyle:style,backgroundId:certThemeId(k,data,style)}))+'" alt=""><h3>'+esc(v.label)+'</h3><p>'+esc(v.reference)+'</p>'+(k==='membership'?'<label class="cert-style-label" for="certMembershipStyle">Estilo de membresía</label><select class="cert-style-select" id="certMembershipStyle">'+certMembershipOptions(style)+'</select>':'')+'<div class="cert-card-actions">'+(can?button('Crear certificado','certificateNew','primary',k):'')+button('Ver modelo','certificateBlank','secondary',k)+(can?button('Cambiar fondo','certificateTheme','secondary cert-theme-button',k):'')+'</div></section>'
 }).join('')+'</div>'+
 '<section class="card">'+cardHead('Certificados guardados',int(records.filter(r=>r.status!=='archived').length)+' vigentes · '+int(records.filter(r=>r.status==='archived').length)+' archivados')+
 '<div class="table-toolbar"><div class="filters"><input id="certSearch" class="search" aria-label="Buscar certificado" placeholder="Buscar por nombre o número..." value="'+esc(certSearch)+'"><select id="certType" aria-label="Tipo de certificado">'+options([['all','Todos los tipos'],...Object.entries(CERT_MODELS).map(([k,v])=>[k,v.label])],certType)+'</select><select id="certArchive" aria-label="Estado">'+options([['active','Vigentes'],['archived','Archivados'],['all','Todos']],certArchive)+'</select></div></div><div id="certTable">'+certificateTable(certList())+'</div></section>'
}
function certificateTable(rs){return rs.length?'<div class="table-wrap"><table><thead><tr><th>Referencia</th><th>Tipo</th><th>Nombre</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>'+rs.map(r=>'<tr><td>'+esc(r.number)+'</td><td>'+esc(CERT_MODELS[r.certKind].label+certMembershipCaption(r))+'</td><td class="name-cell"><strong>'+esc(certName(r))+'</strong></td><td>'+prettyDate(r.date)+'</td><td><span class="pill">'+(r.status==='archived'?'Archivado':'Guardado')+'</span></td><td><div class="table-actions">'+button('Ver / PDF','certificatePreview','table-action',r.id)+button('Word','certificateWord','table-action',r.id)+(canWrite('certificates')?button('Editar','certificateEdit','table-action',r.id)+button(r.status==='archived'?'Restaurar':'Archivar','certificateArchive','table-action',r.id):'')+'</div></td></tr>').join('')+'</tbody></table></div>':empty('Sin certificados registrados','Selecciona un modelo para preparar tu primer certificado.','','')}
function certificateById(idv){return certificateRecords(data).find(r=>r.id===idv)}
function certificateBase(kind,style=kind==='membership'?membershipSelection:'general'){
 const m=CERT_MODELS[kind];style=certMembershipKey(style);
 return {recordType:'certificate',certKind:kind,kind:'Constancia',direction:'outgoing',subject:m.title,recipient:'',spouse:'',date:today(),place:data.settings.location||DEFAULTS.location,church:data.settings.church||DEFAULTS.church,body:m.body,verse:m.verse,verseRef:m.reference,signatory:'',president:'',sealId:'',backgroundId:certThemeId(kind,data,style),...(kind==='membership'?{membershipStyle:style}:{}),paper:'letter',status:'sent'}
}
function selectMembershipModel(value){
 membershipSelection=certMembershipKey(value);
 const card=document.querySelector('.cert-model-card[data-cert-kind="membership"]');if(!card)return;
 const draft=certificateBase('membership'),m=certModelSpec(draft);
 card.style.setProperty('--cert-accent',m.color);card.style.setProperty('--cert-paper',m.paper);
 const img=card.querySelector('.cert-model-thumb');if(img)img.src=certBackgroundSource(draft)
}
function certPresetGroups(kind){
 const all=Object.entries(CERT_PRESET_BACKGROUNDS),recommended=all.filter(([,v])=>v.kinds?.includes(kind)),other=all.filter(([,v])=>!v.kinds?.includes(kind));
 return {recommended,other};
}
function certBackgroundField(r){
 const imgs=sorted(certificateBackgrounds(data)).filter(s=>validCertBackground(s.backgroundImage)),groups=certPresetGroups(r.certKind);
 const cards=entries=>'<div class="cert-preset-gallery">'+entries.map(([key,v])=>'<button type="button" class="secondary cert-preset" data-cert-preset="'+esc(key)+'" aria-pressed="'+(r.backgroundId===key?'true':'false')+'" title="'+esc(v.label)+'"><img src="'+esc(v.src)+'" alt="" loading="lazy"><small>'+esc(v.label)+'</small></button>').join('')+'</div>';
 const choices=groups.recommended.concat(groups.other).map(([key,v])=>[key,v.label]);
 return '<div class="field span-2 cert-background-field"><label for="f_certBackground">Imagen de fondo</label><div class="cert-background-controls"><img id="certBackgroundPreview" src="'+esc(certBackgroundSource(r))+'" alt="Vista previa del fondo"><div><select id="f_certBackground" name="certBackground">'+options([['','Fondo original del certificado'],...choices,...imgs.map(s=>[s.id,'Fondo guardado · '+prettyDate(s.date)])],r.backgroundId||'')+'</select><label class="cert-upload-label">Cargar nueva imagen<input type="file" id="certBackgroundFile" accept="image/png,image/jpeg,image/webp"></label><button type="button" class="secondary" id="certBackgroundReset">Restaurar imagen original</button><small>Selecciona un fondo para verlo antes de guardar.</small></div></div><h4 class="cert-gallery-title">Fondos para '+esc(CERT_MODELS[r.certKind].label)+'</h4>'+cards(groups.recommended)+'<details class="cert-gallery-more" '+(groups.other.some(([key])=>key===r.backgroundId)?'open':'')+'><summary>Ver otros fondos ('+groups.other.length+')</summary>'+cards(groups.other)+'</details></div>';
}
async function readCertBackground(file){
 if(!file||file.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Selecciona una imagen PNG, JPG o WebP de hasta 12 MB.');
 const url=URL.createObjectURL(file),img=new Image();try{
  img.src=url;await img.decode();if(!img.width||!img.height)throw Error('No se puede leer la imagen.');
  const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=837;const c=canvas.getContext('2d'),scale=Math.max(canvas.width/img.width,canvas.height/img.height),w=img.width*scale,h=img.height*scale;c.fillStyle='#ffffff';c.fillRect(0,0,canvas.width,canvas.height);c.globalAlpha=.46;c.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);c.globalAlpha=1;
  let src=canvas.toDataURL('image/jpeg',.84);for(const q of [.72,.60,.48,.35]){if(validCertBackground(src))break;src=canvas.toDataURL('image/jpeg',q)}if(!validCertBackground(src))throw Error('Utiliza una imagen más sencilla o pequeña.');return src
 }finally{URL.revokeObjectURL(url)}
}
function bindCertBackground(kind,style=()=> 'general'){
 const select=$('f_certBackground'),file=$('certBackgroundFile'),preview=$('certBackgroundPreview');let pending='',loading=false,epoch=0;
 const source=()=>pending||certCustomBackground(select.value)||defaultCertBackground(kind,style()),paint=()=>{preview.src=source();select.closest('.cert-background-field').querySelectorAll('[data-cert-preset]').forEach(b=>b.setAttribute('aria-pressed',String(!pending&&b.dataset.certPreset===select.value)))};
 const reset=()=>{epoch++;loading=false;pending='';file.value='';paint()};
 select.onchange=reset;$('certBackgroundReset').onclick=()=>{select.value='';reset()};select.closest('.cert-background-field').querySelectorAll('[data-cert-preset]').forEach(button=>{button.onclick=()=>{select.value=button.dataset.certPreset;reset()}});
 file.onchange=async()=>{if(!file.files[0])return;const n=++epoch;loading=true;try{const image=await readCertBackground(file.files[0]);if($('certBackgroundFile')!==file||n!==epoch)return;pending=image;select.value='';paint();notify('Imagen de fondo preparada.')}catch(e){if(n===epoch)notify(e.message||'No se pudo cargar la imagen.')}finally{if(n===epoch)loading=false}};
 return {source,pending:()=>pending,loading:()=>loading,key:()=>select.value,repaint:paint,choose:id=>{select.value=id;reset()}}
}
function certificateThemeEditor(kind){
 if(!canWrite('certificates')||!isCertKind(kind))return;
 const draft=certificateBase(kind);let bg;
 openEditor('Cambiar fondo · '+CERT_MODELS[kind].label+certMembershipCaption(draft),'El fondo del modelo se aplicará a los nuevos certificados y modelos en blanco. Los certificados ya guardados conservan su propia imagen.', '<div class="field-grid">'+certBackgroundField(draft)+'</div><div class="cert-editor-actions"><button class="secondary" type="button" id="certThemePreview">Vista previa</button></div>',async()=>{
  if(bg.loading())throw Error('Espera a que se cargue la imagen.');
  if(!await update(d=>{const chosen=bg.pending()?storeCertBackground(d,bg.pending()):bg.key();setCertTheme(d,kind,chosen,draft.membershipStyle)}))return false;
  closeEditor();notify('Imagen del modelo actualizada.');render();return true
 },'Guardar fondo');
 bg=bindCertBackground(kind,()=>draft.membershipStyle);$('certThemePreview').onclick=()=>{if(!bg.loading())certificatePreview(draft,'',true,bg.source());else notify('Espera a que se cargue la imagen.')};
}
function certEditorFields(r){
 const marriage=r.certKind==='marriage',pres=cloudUsers?.find(u=>u.role==='president'&&u.active&&!u.removed)?.name||'';
 const seals=sorted(certificateSeals(data)).filter(s=>validSeal(s.sealImage));
 return '<div class="field-grid">'+field(marriage?'Nombre del primer cónyuge':'Nombre completo del destinatario','certRecipient',r.recipient,'required maxlength="120"','text','span-2')+
 (marriage?field('Nombre del segundo cónyuge','certSpouse',r.spouse,'required maxlength="120"','text','span-2'):'')+
 field('Fecha del acto o reconocimiento','certDate',r.date,'required','date')+field('Lugar','certPlace',r.place,'required maxlength="120"')+
 field('Nombre de la iglesia','certChurch',r.church,'maxlength="150" required','text','span-2')+
 '<div class="field span-2"><label for="f_certPaper">Tamaño de papel (horizontal)</label><select id="f_certPaper" name="certPaper">'+certPaperOptions(r.paper)+'</select></div>'+
 (r.certKind==='membership'?'<div class="field span-2"><label for="f_certMembershipStyle">Estilo de membresía</label><select id="f_certMembershipStyle" name="certMembershipStyle">'+certMembershipOptions(r.membershipStyle)+'</select></div>':'')+
 areaField('Contenido del certificado','certBody',certBody(r),'maxlength="350" required rows="3"')+
 areaField('Texto bíblico (RVR1960)','certVerse',certVerse(r),'maxlength="240" required rows="2"')+
 field('Referencia bíblica','certVerseRef',certVerseReference(r),'maxlength="90" required','text','span-2')+
 '<div class="field"><label for="f_certPastor">Nombre del pastor</label><input id="f_certPastor" name="certPastor" list="certificatePastorNames" maxlength="120" value="'+esc(r.signatory)+'" placeholder="Nombre (opcional)"><datalist id="certificatePastorNames">'+Object.values(cleanMinisters(data.settings.ministers)).filter(p=>p.title==='Pastor').map(p=>'<option value="'+esc(p.name)+'"></option>').join('')+'</datalist></div>'+
 field('Nombre del presidente','certPresident',r.president||(!r.id?pres:''),'maxlength="120"')+
 '<div class="field span-2 cert-seal-field"><label for="f_certSeal">Sello</label><div class="cert-seal-controls"><div id="certSealPreview" class="cert-seal-preview"></div><div><select id="f_certSeal" name="certSeal">'+options([['','Sin sello (espacio para sellar a mano)'],...seals.map(s=>[s.id,'Sello guardado · '+prettyDate(s.date)])],r.sealId||'')+'</select><label class="cert-upload-label">Cargar imagen del sello<input type="file" id="certSealFile" accept="image/png,image/jpeg,image/webp"></label><button type="button" class="secondary" id="certSealRemove">Quitar sello</button><small>La imagen se conserva de forma privada. Puedes reutilizarla en otros certificados.</small></div></div></div>'+certBackgroundField(r)+'</div>'+
 '<div class="cert-editor-actions"><button type="button" class="secondary" id="certPreviewDraft">Vista previa</button></div>'
}
async function readCertSeal(file){
 if(!file||file.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Selecciona un PNG, JPG o WebP de hasta 8 MB.');
 const url=URL.createObjectURL(file),img=new Image();try{img.src=url;await img.decode();const canvas=document.createElement('canvas'),scale=Math.min(1,230/Math.max(img.width,img.height));canvas.width=230;canvas.height=230;const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,(230-w)/2,(230-h)/2,w,h);let content=canvas.toDataURL('image/png');if(!validSeal(content)){const small=document.createElement('canvas');small.width=Math.max(1,Math.round(canvas.width*.72));small.height=Math.max(1,Math.round(canvas.height*.72));small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);content=small.toDataURL('image/png')}if(!validSeal(content))throw Error('El sello es demasiado complejo. Utiliza una imagen más pequeña.');return content}finally{URL.revokeObjectURL(url)}
}
function certificateEditor(kind,existing=null){
 if(!canWrite('certificates')||!isCertKind(kind))return;
 const base=existing?copy(existing):certificateBase(kind);
 if(!existing){base.sealId=sorted(certificateSeals(data)).find(s=>validSeal(s.sealImage))?.id||''}
 let pendingSeal='',loadingSeal=false,bg;
 const getForm=fd=>{
  const r={...base,recipient:text(fd.get('certRecipient'),120),spouse:kind==='marriage'?text(fd.get('certSpouse'),120):'',date:String(fd.get('certDate')),place:text(fd.get('certPlace'),120),church:text(fd.get('certChurch'),150),body:text(fd.get('certBody'),350),...(kind==='membership'?{membershipStyle:certMembershipKey(fd.get('certMembershipStyle'))}:{}),verse:stripCertQuotes(text(fd.get('certVerse'),240)),verseRef:certVerseReference({verseRef:text(fd.get('certVerseRef'),90)}),paper:certPaperKey(fd.get('certPaper')),signatory:text(fd.get('certPastor'),120),president:text(fd.get('certPresident'),120),sealId:String(fd.get('certSeal')||''),backgroundId:String(fd.get('certBackground')||'')};
  if(!r.recipient||(kind==='marriage'&&!r.spouse)||!dateOK(r.date)||!r.place||!r.church||!r.body||!r.verse||!r.verseRef)throw Error('Completa los campos obligatorios del certificado.');
  if(loadingSeal||bg?.loading())throw Error('Espera a que se carguen las imágenes.');
  return r
 };
 openEditor((existing?'Editar · ':'Crear · ')+CERT_MODELS[kind].title,'Personaliza los campos, añade el sello y revisa el certificado antes de guardarlo.',certEditorFields(base),async fd=>{
  const r=getForm(fd),stamp=pendingSeal;const now=new Date().toISOString();
  Object.assign(r,{id:existing?.id||id(),number:existing?.number||'',created:existing?.created||now,createdBy:existing?.createdBy||actorName(),updated:now,updatedBy:actorName()});
  if(!await update(d=>{
   if(existing){const old=certificateRecords(d).find(x=>x.id===existing.id);if(!old||old.updated!==existing.updated||old.status!==existing.status)throw Error('El certificado cambió. Vuelve a abrirlo.')}
   if(stamp){const key='certificate-seal-'+logoKey(stamp);let asset=certificateSeals(d).find(s=>s.id===key);if(asset&&asset.sealImage!==stamp)throw Error('El sello no coincide. Vuelve a cargarlo.');if(!asset){asset={id:key,number:'BET-SELLO-'+logoKey(stamp),recordType:'certificateSeal',kind:'Constancia',direction:'outgoing',subject:'Sello institucional',recipient:'Sello institucional',body:'Imagen privada del sello',sealImage:stamp,status:'archived',date:today(),created:now,createdBy:actorName()};d.letters.push(asset)}r.sealId=asset.id}
   else if(r.sealId&&!certSealSource(r.sealId,d))throw Error('El sello ya no está disponible.');if(bg.pending())r.backgroundId=storeCertBackground(d,bg.pending());else if(r.backgroundId&&!certCustomBackground(r.backgroundId,d))throw Error('El fondo ya no está disponible.');
   if(existing)d.letters=d.letters.map(x=>x.id===r.id?r:x);else{r.number=certNumber(d,r.date);d.letters.push(r)}
  }))return false;
  closeEditor();notify('Certificado guardado.');render();certificatePreview(r);return true
 },'Guardar certificado');
 const styleSelect=kind==='membership'?$('f_certMembershipStyle'):null;
 const activeStyle=()=>certMembershipKey(styleSelect?.value||base.membershipStyle);
 bg=bindCertBackground(kind,activeStyle);
 if(styleSelect){let lastStyle=certMembershipKey(base.membershipStyle);styleSelect.onchange=()=>{const next=activeStyle();if(!bg.pending()&&!bg.loading()&&(!bg.key()||bg.key()===certThemeId('membership',data,lastStyle)))bg.choose(certThemeId('membership',data,next));else bg.repaint();lastStyle=next}}
 const sealSelect=$('f_certSeal'),preview=$('certSealPreview'),file=$('certSealFile');
 const repaint=()=>{const source=pendingSeal||certSealSource(sealSelect.value);preview.innerHTML=source?'<img src="'+esc(source)+'" alt="Sello cargado">':''};
 sealSelect.onchange=()=>{pendingSeal='';file.value='';repaint()};
 file.onchange=async()=>{if(!file.files[0])return;loadingSeal=true;$('saveEditor').disabled=true;try{const image=await readCertSeal(file.files[0]);if($('certSealFile')!==file)return;pendingSeal=image;sealSelect.value='';repaint();notify('Sello preparado. Se guardará junto al certificado.')}catch(e){notify(e.message||'No se pudo cargar el sello.')}finally{loadingSeal=false;if($('certSealFile')===file)$('saveEditor').disabled=false}};
 $('certSealRemove').onclick=()=>{pendingSeal='';sealSelect.value='';file.value='';repaint()};
 $('certPreviewDraft').onclick=()=>{try{if(!$('editorForm').reportValidity())return;const r=getForm(new FormData($('editorForm')));certificatePreview(r,pendingSeal||certSealSource(r.sealId),false,bg.source())}catch(e){notify(e.message)}};
 repaint();
}
async function certificateArchive(r){if(!canWrite('certificates'))return;const status=r.status==='archived'?'sent':'archived';if(!confirm(status==='archived'?'¿Archivar este certificado? Podrás restaurarlo después.':'¿Restaurar este certificado al archivo vigente?'))return;if(await update(d=>{const x=certificateRecords(d).find(v=>v.id===r.id);if(!x)throw Error('Certificado no encontrado.');x.status=status;x.updated=new Date().toISOString();x.updatedBy=actorName()})){notify(status==='archived'?'Certificado archivado.':'Certificado restaurado.');render()}}
function certificateMarkup(r,seal='',blank=false,background=certBackgroundSource(r)){
 const m=certModelSpec(r),names=blank?'':certName(r),compact=names.length>100||r.body.length>235||r.verse.length>155||r.church.length>100||r.place.length>80,long=names.length>86?' cert-name-long':names.length>54?' cert-name-medium':'';
 const title=r.certKind==='service'?'Reconocimiento de': 'Certificado de', main=r.certKind==='service'?'Servicio':m.label;
 const sign=(name,label)=>'<div class="cert-sign"><div class="cert-sign-line">'+(name?esc(name):'&nbsp;')+'</div><strong>'+label+'</strong></div>';
 return '<article class="certificate-sheet cert-'+r.certKind+(compact?' cert-compact':'')+'" data-paper="'+certPaperKey(r.paper)+'" style="--cert-accent:'+m.color+';--cert-paper:'+m.paper+';'+certPaperStyle(r.paper)+'">'+'<img class="certificate-background" src="'+esc(background)+'" alt="">'+'<div class="cert-frame"><header class="cert-header"><img src="'+CERT_LOGO+'" alt="Logo CEGIC"><div><h2>'+esc(r.church)+'</h2><p>'+esc(r.place)+'</p></div></header><div class="cert-title"><span>'+title+'</span><h1>'+esc(main)+'</h1></div><p class="cert-award">'+(r.certKind==='marriage'?'Se extiende a:':'Otorgado a:')+'</p><div class="cert-recipient'+long+'">'+esc(names)+'</div><p class="cert-body">'+esc(certBody(r))+'</p><div class="cert-scripture"><p>'+esc(certVerse(r))+'</p><strong>'+esc(certVerseReference(r))+'</strong></div><p class="cert-date">'+esc(blank?'El día ____ de __________________ del año ______.':'Extendido en '+r.place+', el '+certDate(r.date)+'.')+'</p><div class="cert-signatures">'+sign(r.signatory,'Pastor')+'<div class="cert-stamp">'+(validSeal(seal)?'<img src="'+esc(seal)+'" alt="Sello">':'<span class="cert-stamp-placeholder" aria-hidden="true"></span>')+'</div>'+sign(r.president,'Presidente')+'</div></div></article>'
}
function certificatePreview(r,seal=certSealSource(r.sealId),blank=false,background=certBackgroundSource(r)){
 if(!canRead('certificates')||!isCertKind(r.certKind))return;
 let current={...r,paper:certPaperKey(r.paper)},currentBackground=background;
 const markup=certificateMarkup(current,seal,blank,currentBackground);
 const styleControl=r.certKind==='membership'?'<label for="certPreviewMembership">Estilo</label><select id="certPreviewMembership">'+certMembershipOptions(current.membershipStyle)+'</select>':'';
 const controls='<div class="cert-preview-tools">'+styleControl+'<label for="certPreviewPaper">Tamaño de papel</label><select id="certPreviewPaper">'+certPaperOptions(current.paper)+'</select><button type="button" class="secondary" id="certPreviewWord">Exportar Word</button></div>';
 showPreview(CERT_MODELS[r.certKind].title,controls+'<div class="cert-preview-scroll" id="certPreviewPage">'+markup+'</div>',markup);
 $('previewDialog').classList.add('certificate-preview-dialog');
 const refresh=()=>{const html=certificateMarkup(current,seal,blank,currentBackground);$('certPreviewPage').innerHTML=html;previewPrint=html};
 $('certPreviewPaper').onchange=()=>{current={...current,paper:certPaperKey($('certPreviewPaper').value)};refresh()};
 if(r.certKind==='membership')$('certPreviewMembership').onchange=()=>{const previous=certMembershipKey(current.membershipStyle),next=certMembershipKey($('certPreviewMembership').value),original=currentBackground===defaultCertBackground('membership',previous)||(blank&&currentBackground===certBackgroundSource({certKind:'membership',membershipStyle:previous,backgroundId:certThemeId('membership',data,previous)}));
  current={...current,membershipStyle:next};
  if(original){current.backgroundId=blank?certThemeId('membership',data,next):'';currentBackground=certBackgroundSource(current)}
  refresh()
 };
 $('certPreviewWord').onclick=()=>certificateWord(current,seal,currentBackground,blank);
}
function certificateBlank(k){if(!isCertKind(k))return;certificatePreview(certificateBase(k),'',true)}
function cleanCertRecord(r){
 if(r.recordType==='certificateSeal'){if(!validSeal(r.sealImage)||r.id!=='certificate-seal-'+logoKey(r.sealImage))throw Error('Sello del certificado inválido.');return {...r,sealImage:r.sealImage}}
 if(r.recordType==='certificateBackground'){if(!validCertBackground(r.backgroundImage)||r.id!=='certificate-background-'+logoKey(r.backgroundImage))throw Error('Fondo de certificado inválido.');return {...r,backgroundImage:r.backgroundImage}}
 if(r.recordType==='certificateTheme'){if(!isCertKind(r.certKind)||r.id!==certThemeRecordId(r.certKind,r.membershipStyle))throw Error('Modelo de certificado inválido.');return {...r,...(r.certKind==='membership'?{membershipStyle:certMembershipKey(r.membershipStyle)}:{}),backgroundId:text(r.backgroundId,120)}}
 if(r.recordType!=='certificate')return r;
 if(!isCertKind(r.certKind)||!text(r.recipient)||r.certKind==='marriage'&&!text(r.spouse)||!text(r.church)||!text(r.place)||!text(r.verse)||!text(r.verseRef)||!text(r.body)||!['sent','archived'].includes(r.status))throw Error('Certificado inválido.');
 return {...r,recipient:text(r.recipient,120),spouse:text(r.spouse,120),church:text(r.church,150),place:text(r.place,120),body:text(r.body,350),...(r.certKind==='membership'?{membershipStyle:certMembershipKey(r.membershipStyle)}:{}),verse:text(r.verse,240),verseRef:certVerseReference({verseRef:text(r.verseRef,90)}),paper:certPaperKey(r.paper),signatory:text(r.signatory,120),president:text(r.president,120),sealId:text(r.sealId,120),backgroundId:text(r.backgroundId,120)}
}

// Editable landscape Word version, using actual OOXML paragraphs and image parts.
function certificateDocx(r,logoBytes,sealBytes=null,backgroundBytes=null,blank=false){
 const m=certModelSpec(r),accent=m.color.slice(1).toUpperCase(),paper=certPaperSpec(r.paper),headerWidth=paper.w-2240,titleSize=r.church.length>100?30:34;
 const run=(s,o={})=>'<w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:color w:val="'+(o.color||accent)+'"/><w:sz w:val="'+(o.size||24)+'"/><w:szCs w:val="'+(o.size||24)+'"/>'+(o.bold?'<w:b/>':'')+(o.italic?'<w:i/>':'')+'</w:rPr>'+String(s??'').split('\n').map((l,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(l)+'</w:t>').join('')+'</w:r>';
 const p=(runs,o={})=>'<w:p><w:pPr>'+(o.bottomBorder?'<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="'+accent+'"/></w:pBdr>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after??85)+'" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>'+runs+'</w:p>';
 const para=(s,o={})=>p(run(s,o),o);
 const image=(rel,name,i,edge)=>'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+edge+'" cy="'+edge+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="'+i+'" name="'+name+'"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+i+'" name="'+name+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+edge+'" cy="'+edge+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
 const cell=(content,width,signatureCell=false)=>'<w:tc><w:tcPr><w:tcW w:w="'+width+'" w:type="dxa"/>'+(signatureCell?'<w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>':'')+'<w:vAlign w:val="'+(signatureCell?'bottom':'center')+'"/></w:tcPr>'+content+'</w:tc>';
 const table=(cells,widths,signatureCells=[])=>'<w:tbl><w:tblPr><w:tblW w:w="'+widths.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.map((c,i)=>cell(c,widths[i],signatureCells.includes(i))).join('')+'</w:tr></w:tbl>';
 const signature=(name,label)=>para(name||' ',{size:24,bold:!!name,color:accent,bottomBorder:true,after:75})+para(label,{size:24,bold:true,color:accent,after:40});
 const name=blank?'':certName(r),compact=name.length>95||r.body.length>230||r.verse.length>150||r.church.length>95||r.place.length>80;
 const sigs=table([signature(r.signatory,'Pastor'),sealBytes?p(image('rIdSeal','Sello',2,825000),{after:0}):para(' ',{size:19,after:0}),signature(r.president,'Presidente')],[4300,1800,4300],[0,2]);
 const content=table([p(image('rIdCegic','CEGIC',1,940000),{after:0}),para(r.church,{size:titleSize,bold:true,after:60})+para(r.place,{size:25,after:0}),para('',{after:0})],[1600,headerWidth-3200,1600])+
 para(r.certKind==='service'?'RECONOCIMIENTO DE':'CERTIFICADO DE',{size:22,bold:true,before:compact?100:230,after:25})+
 para(r.certKind==='service'?'Servicio':m.label,{size:60,italic:true,bold:true,after:compact?95:210})+
 para(r.certKind==='marriage'?'Se extiende a:':'Otorgado a:',{size:23,after:65})+
 para(name,{size:name.length>86?34:name.length>54?40:48,bold:true,after:compact?150:300})+
 para(certBody(r),{size:26,after:compact?190:320,color:'26323A'})+
 para(certVerse(r),{size:24,italic:true,after:55})+
 para(certVerseReference(r),{size:21,bold:true,after:compact?175:400})+
 para(blank?'El día ____ de __________________ del año ______.':'Extendido en '+r.place+', el '+certDate(r.date)+'.',{size:23,after:compact?170:650})+sigs;
 const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
 const files={'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+(backgroundBytes?'<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>':'')+'</Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8"?><w:document '+ns+'><w:body>'+content+'<w:sectPr>'+(backgroundBytes?'<w:headerReference w:type="default" r:id="rIdCertHeader"/>':'')+'<w:pgSz w:w="'+paper.w+'" w:h="'+paper.h+'" w:orient="landscape"/><w:pgMar w:top="600" w:right="1100" w:bottom="600" w:left="1100" w:header="250" w:footer="250" w:gutter="0"/><w:pgBorders w:offsetFrom="page">'+['top','left','bottom','right'].map(k=>'<w:'+k+' w:val="double" w:sz="10" w:space="24" w:color="'+accent+'"/>').join('')+'</w:pgBorders></w:sectPr></w:body></w:document>','word/media/cegic.png':logoBytes,'word/_rels/document.xml.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdCegic" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/cegic.png"/>'+(sealBytes?'<Relationship Id="rIdSeal" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/seal.png"/>':'')+(backgroundBytes?'<Relationship Id="rIdCertHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>':'')+'</Relationships>'};
 if(sealBytes)files['word/media/seal.png']=sealBytes;
 if(backgroundBytes){
  const cx=(paper.w-792)*635,cy=(paper.h-792)*635,crop=certWordCrop(backgroundBytes,cx,cy);
  const anchor='<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="0" layoutInCell="0" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>251460</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>251460</wp:posOffset></wp:positionV><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="3" name="Fondo del certificado"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="3" name="fondo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdCertBackground"/>'+crop+'<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>';
  files['word/header1.xml']='<?xml version="1.0" encoding="UTF-8"?><w:hdr '+ns+'><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>'+anchor+'</w:p></w:hdr>';
  files['word/_rels/header1.xml.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdCertBackground" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/background.jpg"/></Relationships>';
  files['word/media/background.jpg']=backgroundBytes
 }
 return zip20(files)
}
async function certificateWord(r,sealSource=certSealSource(r.sealId),backgroundSource=certBackgroundSource(r),blank=false){
 if(!canRead('certificates')||!isCertKind(r.certKind))return;
 try{const [response,bgResponse]=await Promise.all([fetch(CERT_LOGO),fetch(backgroundSource)]);if(!response.ok||!bgResponse.ok)throw Error('No se pudieron obtener las imágenes del certificado.');const background=new Uint8Array(await bgResponse.arrayBuffer()),logo=new Uint8Array(await response.arrayBuffer()),src=sealSource,seal=validSeal(src)?Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)):null;saveBlob('Bethel_'+r.certKind+'_'+(r.number||(blank?'MODELO':'BORRADOR'))+'.docx',certificateDocx(r,logo,seal,background,blank));notify('Certificado Word descargado.')}catch(e){notify(e.message||'No se pudo exportar el certificado.')}
}
