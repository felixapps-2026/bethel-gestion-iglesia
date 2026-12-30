'use strict';
// Certificates are kept in the existing protected secretary module. Records use
// the existing correspondence envelope; their distinct recordType prevents
// certificate records and private seal assets appearing in the correspondence UI.
const CERT_MODELS={
 baptism:{label:'Bautismo',title:'Certificado de bautismo',color:'#234f77',paper:'#f5faff',icon:'◈',body:'Por haber recibido el bautismo en agua, dando testimonio público de su fe en Jesucristo como su Señor y Salvador personal.',verse:'Así también nosotros andemos en novedad de vida.',reference:'Romanos 6:4'},
 marriage:{label:'Matrimonio',title:'Certificado de matrimonio',color:'#8b6531',paper:'#fffcf3',icon:'♡',body:'Por haber celebrado su unión matrimonial en ceremonia religiosa ante Dios y la congregación.',verse:'Por tanto, lo que Dios juntó, no lo aparte el hombre.',reference:'Marcos 10:9'},
 discipleship:{label:'Discipulado',title:'Certificado de discipulado',color:'#315e50',paper:'#f3f8f4',icon:'▤',body:'Por haber completado satisfactoriamente el proceso de formación y discipulado cristiano, creciendo en el conocimiento de la Palabra de Dios.',verse:'Si vosotros permaneciereis en mi palabra, seréis verdaderamente mis discípulos.',reference:'Juan 8:31'},
 membership:{label:'Membresía',title:'Certificado de membresía',color:'#514477',paper:'#f8f5fc',icon:'♧',body:'Por haber sido recibido(a) como miembro de esta iglesia, participando de la comunión, la edificación y el servicio de la congregación.',verse:'Vosotros, pues, sois el cuerpo de Cristo, y miembros cada uno en particular.',reference:'1 Corintios 12:27'},
 service:{label:'Reconocimiento de servicio',title:'Reconocimiento de servicio',color:'#805229',paper:'#fdf7ee',icon:'✦',body:'En gratitud por su dedicación, fidelidad y valioso servicio a la obra del Señor y a nuestra iglesia.',verse:'Vuestro trabajo en el Señor no es en vano.',reference:'1 Corintios 15:58'}
};
const CERT_LOGO='cegic-logo.png?v=2.9.1',CERT_WATER='certificate-water.jpg?v=2.9.1';
const certificateRecords=d=>d.letters.filter(l=>l.recordType==='certificate');
const regularLetters=d=>d.letters.filter(l=>!l.recordType||!['certificate','certificateSeal'].includes(l.recordType));
const certificateSeals=d=>d.letters.filter(l=>l.recordType==='certificateSeal');
const isCertKind=k=>Object.hasOwn(CERT_MODELS,k);
const validSeal=src=>typeof src==='string'&&src.length<150000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(src);
const certSealSource=(key,d=data)=>certificateSeals(d).find(x=>x.id===key&&validSeal(x.sealImage))?.sealImage||'';
let certSearch='',certType='all',certArchive='active';
function certNumber(d,date){const prefix='BET-CERT-'+date.slice(0,4)+'-';const n=Math.max(0,...certificateRecords(d).filter(r=>r.number.startsWith(prefix)).map(r=>Number(r.number.slice(prefix.length))||0))+1;return prefix+String(n).padStart(4,'0')}
function certName(r){return r.recipient+(r.certKind==='marriage'&&r.spouse?' y '+r.spouse:'')}
function certDate(date){if(!dateOK(date))return '____ de __________________ de ______';const [y,m,d]=date.split('-');return Number(d)+' de '+MONTHS[Number(m)-1].toLowerCase()+' de '+y}
function certList(){const q=norm(certSearch);return sorted(certificateRecords(data).filter(r=>isCertKind(r.certKind)&&(certType==='all'||r.certKind===certType)&&(certArchive==='all'||(certArchive==='archived'?r.status==='archived':r.status!=='archived'))&&(!q||norm([certName(r),r.number,r.subject].join(' ')).includes(q))))}
function certificatePage(){
 const records=certificateRecords(data),can=canWrite('secretary');
 return head('Certificados','Modelos de certificados eclesiásticos con logo de CEGIC y firmas del pastor y presidente.')+
 '<div class="cert-model-grid">'+Object.entries(CERT_MODELS).map(([k,v])=>'<section class="card cert-model-card" style="--cert-accent:'+v.color+';--cert-paper:'+v.paper+'"><div class="cert-model-icon" aria-hidden="true">'+v.icon+'</div><h3>'+esc(v.label)+'</h3><p>'+esc(v.reference)+'</p><div class="cert-card-actions">'+(can?button('Crear certificado','certificateNew','primary',k):'')+button('Ver modelo','certificateBlank','secondary',k)+'</div></section>').join('')+'</div>'+
 '<section class="card">'+cardHead('Certificados guardados',int(records.filter(r=>r.status!=='archived').length)+' vigentes · '+int(records.filter(r=>r.status==='archived').length)+' archivados')+
 '<div class="table-toolbar"><div class="filters"><input id="certSearch" class="search" aria-label="Buscar certificado" placeholder="Buscar por nombre o número..." value="'+esc(certSearch)+'"><select id="certType" aria-label="Tipo de certificado">'+options([['all','Todos los tipos'],...Object.entries(CERT_MODELS).map(([k,v])=>[k,v.label])],certType)+'</select><select id="certArchive" aria-label="Estado">'+options([['active','Vigentes'],['archived','Archivados'],['all','Todos']],certArchive)+'</select></div></div><div id="certTable">'+certificateTable(certList())+'</div></section>'
}
function certificateTable(rs){return rs.length?'<div class="table-wrap"><table><thead><tr><th>Referencia</th><th>Tipo</th><th>Nombre</th><th>Fecha</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>'+rs.map(r=>'<tr><td>'+esc(r.number)+'</td><td>'+esc(CERT_MODELS[r.certKind].label)+'</td><td class="name-cell"><strong>'+esc(certName(r))+'</strong></td><td>'+prettyDate(r.date)+'</td><td><span class="pill">'+(r.status==='archived'?'Archivado':'Guardado')+'</span></td><td><div class="table-actions">'+button('Ver / PDF','certificatePreview','table-action',r.id)+button('Word','certificateWord','table-action',r.id)+(canWrite('secretary')?button('Editar','certificateEdit','table-action',r.id)+button(r.status==='archived'?'Restaurar':'Archivar','certificateArchive','table-action',r.id):'')+'</div></td></tr>').join('')+'</tbody></table></div>':empty('Sin certificados registrados','Selecciona un modelo para preparar tu primer certificado.','','▧')}
function certificateById(idv){return certificateRecords(data).find(r=>r.id===idv)}
function certificateBase(kind){
 const m=CERT_MODELS[kind];
 return {recordType:'certificate',certKind:kind,kind:'Constancia',direction:'outgoing',subject:m.title,recipient:'',spouse:'',date:today(),place:data.settings.location||DEFAULTS.location,church:data.settings.church||DEFAULTS.church,body:m.body,verse:m.verse,verseRef:m.reference,signatory:'',president:'',sealId:'',status:'sent'}
}
function certEditorFields(r){
 const marriage=r.certKind==='marriage',pres=cloudUsers?.find(u=>u.role==='president'&&u.active&&!u.removed)?.name||'';
 const seals=sorted(certificateSeals(data)).filter(s=>validSeal(s.sealImage));
 return '<div class="field-grid">'+field(marriage?'Nombre del primer cónyuge':'Nombre completo del destinatario','certRecipient',r.recipient,'required maxlength="120"','text','span-2')+
 (marriage?field('Nombre del segundo cónyuge','certSpouse',r.spouse,'required maxlength="120"','text','span-2'):'')+
 field('Fecha del acto o reconocimiento','certDate',r.date,'required','date')+field('Lugar','certPlace',r.place,'required maxlength="120"')+
 field('Nombre de la iglesia','certChurch',r.church,'maxlength="150" required','text','span-2')+
 areaField('Contenido del certificado','certBody',r.body,'maxlength="350" required rows="3"')+
 areaField('Texto bíblico','certVerse',r.verse,'maxlength="240" required rows="2"')+
 field('Referencia bíblica','certVerseRef',r.verseRef,'maxlength="90" required','text','span-2')+
 '<div class="field"><label for="f_certPastor">Nombre del pastor</label><input id="f_certPastor" name="certPastor" list="certificatePastorNames" maxlength="120" value="'+esc(r.signatory)+'" placeholder="Nombre (opcional)"><datalist id="certificatePastorNames">'+Object.values(cleanMinisters(data.settings.ministers)).filter(p=>p.title==='Pastor').map(p=>'<option value="'+esc(p.name)+'"></option>').join('')+'</datalist></div>'+
 field('Nombre del presidente','certPresident',r.president||(!r.id?pres:''),'maxlength="120"')+
 '<div class="field span-2 cert-seal-field"><label for="f_certSeal">Sello de la iglesia · espacio entre firmas</label><div class="cert-seal-controls"><div id="certSealPreview" class="cert-seal-preview">Sin sello</div><div><select id="f_certSeal" name="certSeal">'+options([['','Sin sello (espacio para sellar a mano)'],...seals.map(s=>[s.id,'Sello guardado · '+prettyDate(s.date)])],r.sealId||'')+'</select><label class="cert-upload-label">Cargar imagen del sello<input type="file" id="certSealFile" accept="image/png,image/jpeg,image/webp"></label><button type="button" class="secondary" id="certSealRemove">Quitar sello</button><small>La imagen se conserva de forma privada. Puedes reutilizarla en otros certificados.</small></div></div></div></div>'+
 '<div class="cert-editor-actions"><button type="button" class="secondary" id="certPreviewDraft">Vista previa</button></div>'
}
async function readCertSeal(file){
 if(!file||file.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Selecciona un PNG, JPG o WebP de hasta 8 MB.');
 const url=URL.createObjectURL(file),img=new Image();try{img.src=url;await img.decode();const canvas=document.createElement('canvas'),scale=Math.min(1,230/Math.max(img.width,img.height));canvas.width=230;canvas.height=230;const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,(230-w)/2,(230-h)/2,w,h);let content=canvas.toDataURL('image/png');if(!validSeal(content)){const small=document.createElement('canvas');small.width=Math.max(1,Math.round(canvas.width*.72));small.height=Math.max(1,Math.round(canvas.height*.72));small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);content=small.toDataURL('image/png')}if(!validSeal(content))throw Error('El sello es demasiado complejo. Utiliza una imagen más pequeña.');return content}finally{URL.revokeObjectURL(url)}
}
function certificateEditor(kind,existing=null){
 if(!canWrite('secretary')||!isCertKind(kind))return;
 const base=existing?copy(existing):certificateBase(kind);
 if(!existing){base.sealId=sorted(certificateSeals(data)).find(s=>validSeal(s.sealImage))?.id||''}
 let pendingSeal='',loadingSeal=false;
 const getForm=fd=>{
  const r={...base,recipient:text(fd.get('certRecipient'),120),spouse:kind==='marriage'?text(fd.get('certSpouse'),120):'',date:String(fd.get('certDate')),place:text(fd.get('certPlace'),120),church:text(fd.get('certChurch'),150),body:text(fd.get('certBody'),350),verse:text(fd.get('certVerse'),240),verseRef:text(fd.get('certVerseRef'),90),signatory:text(fd.get('certPastor'),120),president:text(fd.get('certPresident'),120),sealId:String(fd.get('certSeal')||'')};
  if(!r.recipient||(kind==='marriage'&&!r.spouse)||!dateOK(r.date)||!r.place||!r.church||!r.body||!r.verse||!r.verseRef)throw Error('Completa los campos obligatorios del certificado.');
  if(loadingSeal)throw Error('Espera a que se cargue el sello.');
  return r
 };
 openEditor((existing?'Editar · ':'Crear · ')+CERT_MODELS[kind].title,'Personaliza los campos, añade el sello y revisa el certificado antes de guardarlo.',certEditorFields(base),async fd=>{
  const r=getForm(fd),stamp=pendingSeal;const now=new Date().toISOString();
  Object.assign(r,{id:existing?.id||id(),number:existing?.number||'',created:existing?.created||now,createdBy:existing?.createdBy||actorName(),updated:now,updatedBy:actorName()});
  if(!await update(d=>{
   if(existing){const old=certificateRecords(d).find(x=>x.id===existing.id);if(!old||old.updated!==existing.updated||old.status!==existing.status)throw Error('El certificado cambió. Vuelve a abrirlo.')}
   if(stamp){const key='certificate-seal-'+logoKey(stamp);let asset=certificateSeals(d).find(s=>s.id===key);if(asset&&asset.sealImage!==stamp)throw Error('El sello no coincide. Vuelve a cargarlo.');if(!asset){asset={id:key,number:'BET-SELLO-'+logoKey(stamp),recordType:'certificateSeal',kind:'Constancia',direction:'outgoing',subject:'Sello institucional',recipient:'Sello institucional',body:'Imagen privada del sello',sealImage:stamp,status:'archived',date:today(),created:now,createdBy:actorName()};d.letters.push(asset)}r.sealId=asset.id}
   else if(r.sealId&&!certSealSource(r.sealId,d))throw Error('El sello ya no está disponible.');
   if(existing)d.letters=d.letters.map(x=>x.id===r.id?r:x);else{r.number=certNumber(d,r.date);d.letters.push(r)}
  }))return false;
  closeEditor();notify('Certificado guardado.');render();certificatePreview(r);return true
 },'Guardar certificado');
 const sealSelect=$('f_certSeal'),preview=$('certSealPreview'),file=$('certSealFile');
 const repaint=()=>{const source=pendingSeal||certSealSource(sealSelect.value);preview.innerHTML=source?'<img src="'+esc(source)+'" alt="Sello cargado">':'Sin sello'};
 sealSelect.onchange=()=>{pendingSeal='';file.value='';repaint()};
 file.onchange=async()=>{if(!file.files[0])return;loadingSeal=true;$('saveEditor').disabled=true;try{const image=await readCertSeal(file.files[0]);if($('certSealFile')!==file)return;pendingSeal=image;sealSelect.value='';repaint();notify('Sello preparado. Se guardará junto al certificado.')}catch(e){notify(e.message||'No se pudo cargar el sello.')}finally{loadingSeal=false;if($('certSealFile')===file)$('saveEditor').disabled=false}};
 $('certSealRemove').onclick=()=>{pendingSeal='';sealSelect.value='';file.value='';repaint()};
 $('certPreviewDraft').onclick=()=>{try{if(!$('editorForm').reportValidity())return;const r=getForm(new FormData($('editorForm')));certificatePreview(r,pendingSeal||certSealSource(r.sealId))}catch(e){notify(e.message)}};
 repaint();
}
async function certificateArchive(r){if(!canWrite('secretary'))return;const status=r.status==='archived'?'sent':'archived';if(!confirm(status==='archived'?'¿Archivar este certificado? Podrás restaurarlo después.':'¿Restaurar este certificado al archivo vigente?'))return;if(await update(d=>{const x=certificateRecords(d).find(v=>v.id===r.id);if(!x)throw Error('Certificado no encontrado.');x.status=status;x.updated=new Date().toISOString();x.updatedBy=actorName()})){notify(status==='archived'?'Certificado archivado.':'Certificado restaurado.');render()}}
function certificateMarkup(r,seal='',blank=false){
 const m=CERT_MODELS[r.certKind],names=blank?'':certName(r),compact=names.length>100||r.body.length>235||r.verse.length>155||r.church.length>100||r.place.length>80,long=names.length>86?' cert-name-long':names.length>54?' cert-name-medium':'';
 const title=r.certKind==='service'?'Reconocimiento de': 'Certificado de', main=r.certKind==='service'?'Servicio':m.label;
 const sign=(name,label)=>'<div class="cert-sign"><div class="cert-sign-line">'+(name?esc(name):'&nbsp;')+'</div><strong>'+label+'</strong></div>';
 return '<article class="certificate-sheet cert-'+r.certKind+(compact?' cert-compact':'')+'" style="--cert-accent:'+m.color+';--cert-paper:'+m.paper+'">'+(r.certKind==='baptism'?'<img class="certificate-water" src="'+CERT_WATER+'" alt="">':'')+'<div class="cert-frame"><header class="cert-header"><img src="'+CERT_LOGO+'" alt="Logo CEGIC"><div><h2>'+esc(r.church)+'</h2><p>'+esc(r.place)+'</p></div></header><div class="cert-title"><span>'+title+'</span><h1>'+esc(main)+'</h1></div><p class="cert-award">'+(r.certKind==='marriage'?'Se extiende a:':'Otorgado a:')+'</p><div class="cert-recipient'+long+'">'+esc(names)+'</div><p class="cert-body">'+esc(r.body)+'</p><div class="cert-scripture"><p>«'+esc(r.verse)+'»</p><strong>'+esc(r.verseRef)+'</strong></div><p class="cert-date">'+esc(blank?'El día ____ de __________________ del año ______.':'Extendido en '+r.place+', el '+certDate(r.date)+'.')+'</p><div class="cert-signatures">'+sign(r.signatory,'Pastor')+'<div class="cert-stamp">'+(validSeal(seal)?'<img src="'+esc(seal)+'" alt="Sello de la iglesia">':'<span class="cert-stamp-placeholder">Sello de<br>la iglesia</span>')+'</div>'+sign(r.president,'Presidente')+'</div></div></article>'
}
function certificatePreview(r,seal=certSealSource(r.sealId),blank=false){
 if(!canRead('secretary')||!isCertKind(r.certKind))return;
 const markup=certificateMarkup(r,seal,blank);showPreview(CERT_MODELS[r.certKind].title,'<div class="cert-preview-scroll">'+markup+'</div>',markup);
 $('previewDialog').classList.add('certificate-preview-dialog');
}
function certificateBlank(k){if(!isCertKind(k))return;certificatePreview(certificateBase(k),'',true)}
function cleanCertRecord(r){
 if(r.recordType==='certificateSeal'){if(!validSeal(r.sealImage)||r.id!=='certificate-seal-'+logoKey(r.sealImage))throw Error('Sello del certificado inválido.');return {...r,sealImage:r.sealImage}}
 if(r.recordType!=='certificate')return r;
 if(!isCertKind(r.certKind)||!text(r.recipient)||r.certKind==='marriage'&&!text(r.spouse)||!text(r.church)||!text(r.place)||!text(r.verse)||!text(r.verseRef)||!text(r.body)||!['sent','archived'].includes(r.status))throw Error('Certificado inválido.');
 return {...r,recipient:text(r.recipient,120),spouse:text(r.spouse,120),church:text(r.church,150),place:text(r.place,120),body:text(r.body,350),verse:text(r.verse,240),verseRef:text(r.verseRef,90),signatory:text(r.signatory,120),president:text(r.president,120),sealId:text(r.sealId,120)}
}

// Editable landscape Word version, using actual OOXML paragraphs and image parts.
function certificateDocx(r,logoBytes,sealBytes=null){
 const m=CERT_MODELS[r.certKind],accent=m.color.slice(1).toUpperCase();
 const run=(s,o={})=>'<w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:color w:val="'+(o.color||accent)+'"/><w:sz w:val="'+(o.size||24)+'"/><w:szCs w:val="'+(o.size||24)+'"/>'+(o.bold?'<w:b/>':'')+(o.italic?'<w:i/>':'')+'</w:rPr>'+String(s??'').split('\n').map((l,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(l)+'</w:t>').join('')+'</w:r>';
 const p=(runs,o={})=>'<w:p><w:pPr>'+(o.bottomBorder?'<w:pBdr><w:bottom w:val="single" w:sz="5" w:space="4" w:color="'+accent+'"/></w:pBdr>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after??85)+'" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>'+runs+'</w:p>';
 const para=(s,o={})=>p(run(s,o),o);
 const image=(rel,name,i,edge)=>'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+edge+'" cy="'+edge+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="'+i+'" name="'+name+'"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+i+'" name="'+name+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+edge+'" cy="'+edge+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
 const cell=(content,width)=>'<w:tc><w:tcPr><w:tcW w:w="'+width+'" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+content+'</w:tc>';
 const table=(cells,widths)=>'<w:tbl><w:tblPr><w:tblW w:w="'+widths.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.map((c,i)=>cell(c,widths[i])).join('')+'</w:tr></w:tbl>';
 const signature=(name,label)=>para(name||' ',{size:23,bottomBorder:true,after:65})+para(label,{size:23,bold:true,after:0});
 const name=certName(r),compact=name.length>95||r.body.length>230||r.verse.length>150||r.church.length>95||r.place.length>80;
 const sigs=table([signature(r.signatory,'Pastor'),sealBytes?p(image('rIdSeal','Sello',2,825000),{after:0}):para('Sello de la iglesia',{size:19,italic:true,after:0}),signature(r.president,'Presidente')],[4300,1800,4300]);
 const content=table([p(image('rIdCegic','CEGIC',1,790000),{after:0}),para(r.church,{size:30,bold:true,after:60})+para(r.place,{size:22,after:0}),para('',{after:0})],[1450,10700,1450])+
 para(r.certKind==='service'?'RECONOCIMIENTO DE':'CERTIFICADO DE',{size:22,bold:true,before:compact?100:230,after:25})+
 para(r.certKind==='service'?'Servicio':m.label,{size:60,italic:true,bold:true,after:compact?95:210})+
 para(r.certKind==='marriage'?'Se extiende a:':'Otorgado a:',{size:23,after:65})+
 para(name,{size:name.length>86?34:name.length>54?40:48,bold:true,after:compact?150:300})+
 para(r.body,{size:26,after:compact?190:320,color:'26323A'})+
 para('«'+r.verse+'»',{size:24,italic:true,after:55})+
 para(r.verseRef,{size:21,bold:true,after:compact?175:400})+
 para('Extendido en '+r.place+', el '+certDate(r.date)+'.',{size:23,after:compact?170:650})+sigs;
 const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
 const files={'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8"?><w:document '+ns+'><w:body>'+content+'<w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="600" w:right="1100" w:bottom="600" w:left="1100" w:header="250" w:footer="250" w:gutter="0"/><w:pgBorders w:offsetFrom="page">'+['top','left','bottom','right'].map(k=>'<w:'+k+' w:val="double" w:sz="10" w:space="24" w:color="'+accent+'"/>').join('')+'</w:pgBorders></w:sectPr></w:body></w:document>','word/media/cegic.png':logoBytes,'word/_rels/document.xml.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdCegic" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/cegic.png"/>'+(sealBytes?'<Relationship Id="rIdSeal" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/seal.png"/>':'')+'</Relationships>'};
 if(sealBytes)files['word/media/seal.png']=sealBytes;
 return zip20(files)
}
async function certificateWord(r){
 if(!canRead('secretary')||!isCertKind(r.certKind))return;
 try{const response=await fetch(CERT_LOGO);if(!response.ok)throw Error('No se pudo obtener el logo CEGIC.');const logo=new Uint8Array(await response.arrayBuffer()),src=certSealSource(r.sealId),seal=src?Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)):null;saveBlob('Bethel_'+r.certKind+'_'+r.number+'.docx',certificateDocx(r,logo,seal));notify('Certificado Word descargado.')}catch(e){notify(e.message||'No se pudo exportar el certificado.')}
}
