'use strict';
// Informe mensual: un único modelo de datos para vista previa, impresión/PDF y Word.
const MODEL_TYPES=[
 ['Bautismo',['bautismo','bautismos']],
 ['Cultos evangelísticos',['culto evangelistico','cultos evangelisticos']],
 ['Convertidos a Cristo',['convertido a cristo','convertidos a cristo','conversion','conversiones'],true],
 ['Hermanos reconciliados',['hermano reconciliado','hermanos reconciliados','reconciliacion','reconciliaciones'],true],
 ['Personas evangelizadas',['persona evangelizada','personas evangelizadas','personas evangelizados','evangelismo','evangelizacion'],true],
 ['Predicaciones',['predicacion','predicaciones']],
 ['Vigilia de oración',['vigilia','vigilia de oracion']],
 ['Ayuno de oración',['ayuno','ayuno de oracion','ayuno y oracion']],
 ['Visitas a los enfermos',['visita a los enfermos','visitas a los enfermos','visita a enfermos','visita a un enfermo','visita de enfermos','visita enfermos']],
 ['Visitas a los miembros',['visita a los miembros','visitas a los miembros','visita a miembros','visita a un miembro']],
 ['Clase a los niños',['clase a los ninos','clases a los ninos','clase a ninos','clase de ninos','escuela dominical']],
 ['Matrimonio',['matrimonio','boda','bodas','matrimonios']],
 ['Defunción',['defuncion','defunciones','funeral','funerales']],
 ['Oración atendida en la oficina pastoral',['oracion atendida en la oficina pastoral','oracion en oficina pastoral','oracion oficina pastoral']],
 ['Programa canal TV Bethel',['programa canal tv bethel','programa tv bethel','programa de television bethel']],
 ['Capacitación',['capacitacion','capacitaciones']],
 ['Discipulado',['discipulado','discipulados']]
];
const MODEL_NAMES={ministerial:'Informe pastoral mensual',visitas:'Informe de visitas',actividades:'Actividades del mes'};
const MINISTERIAL_LOGO='ministerial-logo.png?v=3.4.0';
function complementaryActivity(a){
 return modelCategory(a)===-1;
}
const REPORT_SUGGESTIONS=[
 'Bautismo','Culto evangelístico','Convertidos a Cristo','Hermanos reconciliados','Personas evangelizadas','Predicación','Vigilia de oración','Ayuno de oración','Visita a los enfermos','Visita domiciliaria','Clase a los niños','Boda','Funeral','Oración atendida en la oficina pastoral','Programa canal TV Bethel','Capacitación','Discipulado','Oficina','Programa radial','Comisión','Acción de gracias','Aniversario','Congreso pastoral'
];
const REPORT_VISIT_GROUPS=[['','Por clasificar'],['bethel','Iglesia Bethel'],['congregation','Congregaciones']];
const REPORT_VISIT_KINDS=[['','Por clasificar'],['member','A los miembros'],['sick','A los enfermos'],['other','Otra visita']];
const visitType=a=>/^(visita|visitas)(\s|$)/.test(norm(typeof a==='string'?a:a?.type).trim());
function visitClassification(a={}){
 const type=norm(a.type).trim(),con=congregationOf(a.place||'');
 const group=['bethel','congregation'].includes(a.visitGroup)?a.visitGroup:con?(con===CONGREGATIONS[0]?'bethel':'congregation'):'';
 const kind=['member','sick','other'].includes(a.visitKind)?a.visitKind:MODEL_TYPES[8][1].includes(type)?'sick':MODEL_TYPES[9][1].includes(type)||a.memberId?'member':'';
 return {visitGroup:group,visitKind:kind}
}
function reportVisitFields(a={},member=false){
 const c=visitClassification(a);
 return '<div class="field-grid span-2 report-visit-fields" id="reportVisitFields">'+selectField('Visita de', 'visitGroup',REPORT_VISIT_GROUPS,c.visitGroup||(member?'bethel':''))+selectField('Motivo de la visita','visitKind',REPORT_VISIT_KINDS,c.visitKind||(member?'member':''))+'</div>';
}
function readVisitFields(fd,type){
 if(!visitType(type))return {};
 const group=String(fd.get('visitGroup')||''),kind=String(fd.get('visitKind')||'');
 return {visitGroup:REPORT_VISIT_GROUPS.some(x=>x[0]===group)?group:'',visitKind:REPORT_VISIT_KINDS.some(x=>x[0]===kind)?kind:''}
}
function modelCategory(a){
 if(visitType(a)){const k=visitClassification(a).visitKind;return k==='sick'?8:k==='member'?9:-1}
 const t=norm(a.type).trim();return MODEL_TYPES.findIndex(x=>x[1].includes(t))
}
function modelMissingTypes(){return REPORT_SUGGESTIONS.filter(t=>!data.settings.types.some(x=>norm(x)===norm(t)||(!visitType(t)&&!visitType(x)&&modelCategory({type:x})>=0&&modelCategory({type:x})===modelCategory({type:t}))))}
async function addModelTypes(){
 if(!canWrite('admin'))return;const missing=modelMissingTypes();if(!missing.length)return notify('Las categorías del modelo ya están disponibles.');
 if(!confirm('Agregar '+missing.length+' categorías de los informes, sin eliminar las existentes?'))return;
 if(await update(d=>{const extra=missing.filter(t=>!d.settings.types.some(x=>norm(x)===norm(t)));if(d.settings.types.length+extra.length>100)throw Error('Se superaría el límite de 100 categorías.');d.settings.types.push(...extra)})){notify('Categorías del modelo agregadas.');render()}
}
function reportDimensions(cfg){
 let dims=cfg.paper==='a4'?[21,29.7]:[21.59,27.94];return cfg.orientation==='landscape'?dims.reverse():dims;
}
const modelDefaults=k=>({
 paper:k==='ministerial'?'a4':'letter',orientation:k==='visitas'?'landscape':'portrait',preset:'normal',top:2.54,right:2.54,bottom:2.54,left:2.54,
 font:k==='ministerial'?11:11,tableWidth:100,align:'center',padding:k==='ministerial'?1:.7,border:0.75,shade:'white',blank:0,activityMode:'other',listSpacing:22,
 cols:k==='visitas'?[8,40,29,12,11]:[8,72,20]
});
let modelState=null,modelPrintTitle=null,modelDraft=null,modelCurrent=null,modelSelection=null;
const modelKey=k=>'bethel-report-options-2.5-'+k;
function loadModelConfig(k){const base=modelDefaults(k);try{const x=JSON.parse(localStorage.getItem(modelKey(k)));return sanitizeModelConfig(k,{...base,...x})}catch{return base}}
function sanitizeModelConfig(k,x){
 const base=modelDefaults(k),valid=(v,lo,hi,d)=>Number.isFinite(Number(v))&&v!==''?Math.min(hi,Math.max(lo,Number(v))):d,
 choice=(v,arr,d)=>arr.includes(v)?v:d;
 const c={paper:choice(x.paper,['letter','a4'],base.paper),orientation:choice(x.orientation,['portrait','landscape'],base.orientation),preset:choice(x.preset,['normal','narrow','wide','custom'],'normal'),
 top:valid(x.top,.5,6,2.54),right:valid(x.right,.5,6,2.54),bottom:valid(x.bottom,.5,6,2.54),left:valid(x.left,.5,6,2.54),font:valid(x.font,9,16,base.font),
 tableWidth:valid(x.tableWidth,65,100,100),align:choice(x.align,['left','center','right'],'center'),padding:valid(x.padding,.5,4,base.padding),border:valid(x.border,.25,2,.75),
 shade:choice(x.shade,['white','gray','green'],'white'),blank:Math.round(valid(x.blank,0,30,0)),activityMode:'other',listSpacing:valid(x.listSpacing,3,36,22),
 cols:base.cols.map((n,i)=>valid(x.cols?.[i],4,90,n))};
 if(c.preset!=='custom'){const v={normal:2.54,narrow:1.27,wide:3.18}[c.preset];c.top=c.right=c.bottom=c.left=v}
 const [w,h]=reportDimensions(c);if(w-c.left-c.right<9||h-c.top-c.bottom<10)throw Error('Los márgenes dejan poco espacio. Aumenta el área útil del papel.');
 return c;
}
const reportColWidths=c=>c.cols.map(n=>n/c.cols.reduce((a,b)=>a+b,0)*100);
function modelPerson(pid){const m=cleanMinisters(data.settings.ministers)[pid];return {name:m?.name||(pid==='unassigned'?'Sin asignar':pastorName(pid)),title:m?.title||''}}
// A report-only name override, private to the signed-in account and device; it never changes the pastor ID.
const modelNameKey=pid=>'bethel-report-name-v1-'+encodeURIComponent(sessionUser?.email||'local')+'-'+pid;
function modelNameFor(pid){try{return text(localStorage.getItem(modelNameKey(pid)),150)||modelPerson(pid).name}catch{return modelPerson(pid).name}}
function rememberModelName(pid,name){if(!pastorChoices().some(x=>x[0]===pid))return;const v=text(name,150);if(!v)return;try{localStorage.setItem(modelNameKey(pid),v)}catch{}}
function selectedModelPastor(){const ps=pastorChoices();return sessionRole()==='pastor'?sessionUser.pastorId:ps.some(x=>x[0]===reportPastor)?reportPastor:ps[0]?.[0]}
function modelVisitRows(acts){
 const out={bethel:new Map(),congregation:new Map(),unknown:new Map()};
 for(const a of [...acts].sort((x,y)=>x.date.localeCompare(y.date))){
  if(!visitType(a))continue;
  const group=visitClassification(a).visitGroup||'unknown',place=a.place||'Sin especificar',key=a.memberId?('id:'+a.memberId+'|'+norm(place)):(norm(a.name).trim()+'|'+norm(place).trim());
  const m=out[group],row=m.get(key)||{name:a.name||'Sin nombre',place,count:0};row.count++;m.set(key,row)
 }
 return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,[...v.values()]]))
}
// The default is a bare quantity; the optional suffix is chosen separately for each report line.
function modelToggleActivityNumber(line,index){const prefix=/^\d+\.\s*/;line.text=prefix.test(line.text)?line.text.replace(prefix,''):index+'.  '+line.text}
function modelToggleActivityQuantity(line){const match=line.text.match(/\s*(?:—|–|-+)[ \t]*\d+(?:[ \t]+(?:vez|veces))?[ \t]*$/i);if(match){line.hiddenQuantity=match[0];line.text=line.text.slice(0,match.index).trimEnd();return true}if(line.hiddenQuantity){line.text+=line.hiddenQuantity;delete line.hiddenQuantity;return true}return false}
function modelActivityQuantity(n,withTimes=false){return String(n)+(withTimes?(Number(n)===1?' vez':' veces'):'')}
function modelToggleActivityTimes(value){
 const match=String(value??'').match(/^(.*(?:—|–|-+)[ \t]*)(\d+)(?:[ \t]+(vez|veces))?[ \t]*$/i);
 return match?match[1]+modelActivityQuantity(match[2],!match[3]):null
}
function modelBuild(k,pid,m,cfg,displayName=''){
 if(!canRead('pastoral')||!periodOK(m)||!pastorChoices().some(x=>x[0]===pid))throw Error('Selecciona un pastor u obrero y un mes válidos.');
 const acts=listPastoral(data,pid,m),person=modelPerson(pid);if(displayName)person.name=text(displayName,150);const monthLabel=monthlyLabel(m),upper=monthLabel.toLocaleUpperCase('es'),blocks=[];
 const para=(value,opts={})=>blocks.push({kind:'p',text:value,...opts});
 const table=(headers,rows,opts={})=>blocks.push({kind:'table',headers,rows,...opts});
 const page=()=>blocks.push({kind:'break'});
 const label='Nombre: '+person.name+(person.title?' · '+person.title:'');
 if(k==='ministerial'){
  blocks.push({kind:'ministerialHeader',line1:'ESTADÍSTICAS MINISTERIALES IGLESIA EVANGÉLICA C.A.',line2:'BETHEL, '+data.settings.location.toLocaleUpperCase('es'),title:'INFORME MENSUAL A SESIÓN CONSEJO LOCAL',month:monthLabel.replace(/\s+\d{4}$/,''),year:m.slice(0,4),name:person.name,pastor:norm(person.title).includes('pastor'),obrero:norm(person.title).includes('obrero')});
  const values=MODEL_TYPES.map(()=>0);
  for(const a of acts){const idx=modelCategory(a);if(idx<0)continue;values[idx]+=MODEL_TYPES[idx][2]&&a.people!==null&&a.people!==undefined?Number(a.people)||0:1}
  const rows=MODEL_TYPES.map((x,i)=>[String(i+1)+'.',x[0],values[i]||'']);
  rows.push([String(MODEL_TYPES.length+1)+'.','Otros','']);
  table(['No.','Actividad ministerial','Cantidad'],rows,{numeric:[0,2],compact:true,fixedCategories:true});
  para('Firma pastor u obrero: ____________________________________',{signature:true,signatureGap:true});
  para('Cumple tu ministerio · 2 Timoteo 4:5',{center:true,italic:true});
 }else if(k==='visitas'){
  const grouped=modelVisitRows(acts),total=Object.values(grouped).flat().reduce((n,r)=>n+r.count,0);
  const parts=[['bethel','INFORME DE VISITAS DURANTE EL MES DE '+upper],['congregation','INFORME DE VISITAS EN LAS CONGREGACIONES DURANTE EL MES DE '+upper]];
  if(grouped.unknown.length)parts.push(['unknown','VISITAS PENDIENTES DE CLASIFICAR · '+upper]);
  parts.forEach(([group,title],idx)=>{
   if(idx)page();para(title,{heading:true,center:true});para(label,{center:true});
   const rows=grouped[group],sum=rows.reduce((n,r)=>n+r.count,0);
   const cells=rows.map((r,i)=>[i+1+'.',r.name,r.place,r.count,'']);
   for(let i=0;i<cfg.blank;i++)cells.push([rows.length+i+1+'.','','','','']);
   if(!cells.length)cells.push(['','Sin visitas registradas','','','']);
   cells.push(['','','','',sum]);
   table(['No.','Nombres','Lugar','Visitas','Total'],cells,{numeric:[0,3,4],total:true});
   if(idx===parts.length-1)para('Total de visitas realizadas durante el mes de '+monthLabel+': '+total,{bold:true,signature:true});
  });
 }else{
  para('Nombre: '+person.name);para('ACTIVIDADES DURANTE EL MES DE '+upper,{heading:true,center:true,activityHeading:true});
  const list=acts.filter(complementaryActivity);
  const groups=new Map();for(const a of [...list].sort((x,y)=>x.date.localeCompare(y.date))){
   const type=text(a.type,55)||'Actividad sin especificar',key=norm(type).trim();
   const o=groups.get(key)||{type,n:0};o.n++;groups.set(key,o);
  }
  let i=0;for(const r of groups.values())para(++i+'.  '+r.type+' — '+modelActivityQuantity(r.n),{list:true});
  if(!groups.size)para('No hay actividades complementarias registradas para este mes.');
 }
 return {kind:k,person,month:m,blocks,count:k==='actividades'?acts.filter(complementaryActivity).length:k==='ministerial'?acts.filter(a=>!complementaryActivity(a)).length:acts.length};
}
function modelHeaderShade(cfg){return {white:'FFFFFF',gray:'E9ECEC',green:'DCECE4'}[cfg.shade]}
function ministerialHeaderMarkup(b,editable=false){
 const box=on=>'<span class="model-role-box" aria-label="'+(on?'Marcado':'Sin marcar')+'">'+(on?'X':'')+'</span>';
 return '<section class="model-ministerial-head"><div class="model-ministerial-first"><img src="'+MINISTERIAL_LOGO+'" alt="Logo Bethel"><strong>'+esc(b.line1)+'</strong></div><p class="model-ministerial-location">'+esc(b.line2)+'</p><p class="model-ministerial-title">'+esc(b.title)+'</p><p class="model-ministerial-meta">CORRESPONDIENTE AL MES DE <span class="model-underlined model-month">'+esc(b.month)+'</span> AÑO '+esc(b.year)+'</p><p class="model-ministerial-meta">NOMBRE: '+(editable?'<input id="modelInlineName" class="model-inline-name" type="text" maxlength="150" aria-label="Nombre completo editable en el informe" value="'+esc(b.name)+'">':'<span class="model-underlined model-name">'+esc(b.name)+'</span>')+'</p><p class="model-ministerial-role">PASTOR '+box(b.pastor)+' &nbsp; OBRERO '+box(b.obrero)+'</p></section>';
}
// Editable content lives in a report-only draft, never in the pastoral activity register.
function modelEditAttrs(block,field,row=-1,col=-1){
 return ' contenteditable="plaintext-only" spellcheck="true" tabindex="0" data-model-edit="'+field+'" data-block="'+block+'" data-row="'+row+'" data-col="'+col+'" title="Haz clic para editar"';
}
function modelTableTools(i){return '<div class="model-edit-tools"><button type="button" data-model-action="addRow" data-block="'+i+'">+ Agregar fila</button><button type="button" data-model-action="removeRow" data-block="'+i+'">Quitar fila seleccionada</button></div>'}
function modelMarkup(model,cfg,editable=false){
 const cols=reportColWidths(cfg);
 return model.blocks.map((b,index)=>{const bi=b.editIndex??index;
  if(b.kind==='break')return '<div class="model-page-break" aria-hidden="true"></div>';
  if(b.kind==='ministerialHeader')return ministerialHeaderMarkup(b,editable);
  if(b.kind==='p'){const classes=['model-p',b.heading?'model-heading':'',b.center?'model-center':'',b.bold?'model-bold':'',b.italic?'model-italic':'',b.signature?'model-signature':'',b.signatureGap?'model-signature-gap':'',b.activityHeading?'model-activity-heading':'',b.list?'model-list':''].filter(Boolean).join(' ');const canEdit=editable&&!b.signature&&!b.italic;return '<p class="'+classes+'"'+(canEdit?modelEditAttrs(bi,'text'):'')+'>'+esc(b.text).replace(/\n/g,'<br>')+'</p>'}
  const row=(r,head=false,last=false,ri=-1)=>'<tr'+(last?' class="model-total"':'')+'>'+r.map((v,i)=>{const tag=head?'th':'td',canEdit=editable&&!head&&!last&&(!b.total||i!==4)&&(!b.fixedCategories||(i===2&&ri<MODEL_TYPES.length));return '<'+tag+' class="'+((b.numeric||[]).includes(i)?'model-num':'')+'"'+(canEdit?modelEditAttrs(bi,'cell',ri,i):'')+'>'+esc(v).replace(/\n/g,'<br>')+'</'+tag+'>'}).join('')+'</tr>';
  return (editable&&!b.fixedCategories?modelTableTools(bi):'')+'<table class="model-table" style="width:'+cfg.tableWidth+'%;margin-left:'+(cfg.align==='left'?'0':'auto')+';margin-right:'+(cfg.align==='right'?'0':'auto')+'"><colgroup>'+cols.map(w=>'<col style="width:'+w+'%">').join('')+'</colgroup><thead>'+row(b.headers,true)+'</thead><tbody>'+b.rows.map((r,i)=>row(r,false,b.total&&i===b.rows.length-1,i)).join('')+'</tbody></table>';
 }).join('')
}
function modelStyle(cfg){return '--model-font:'+cfg.font+'pt;--model-padding:'+cfg.padding+'mm;--model-border:'+cfg.border+'pt;--model-shade:#'+modelHeaderShade(cfg)+';--model-list-gap:'+cfg.listSpacing+'pt'}
function modelPreviewHtml(model,cfg){
 const [w,h]=reportDimensions(cfg),parts=[[]];for(const [i,b] of model.blocks.entries()){if(b.kind==='break')parts.push([]);else parts[parts.length-1].push({...b,editIndex:i})}return parts.map(blocks=>'<article class="model-paper" style="width:'+w+'cm;min-height:'+h+'cm;padding:'+cfg.top+'cm '+cfg.right+'cm '+cfg.bottom+'cm '+cfg.left+'cm;'+modelStyle(cfg)+'">'+(model.kind==='actividades'?'<div class="model-edit-tools"><button type="button" data-model-action="addActivity">+ Agregar actividad</button><button type="button" data-model-action="toggleActivityNumber" title="Selecciona una actividad para quitar o restaurar el número inicial">Con/sin número inicial</button><button type="button" data-model-action="toggleActivityQuantity" title="Selecciona una actividad para quitar o restaurar la cantidad final">Con/sin cantidad</button><button type="button" data-model-action="toggleActivityTimes" title="Selecciona una línea para cambiar su unidad">Con/sin vez o veces</button><button type="button" data-model-action="removeActivity">Quitar actividad seleccionada</button></div>':'')+modelMarkup({...model,blocks},cfg,true)+'</article>').join('')
}
function modelWord(model,cfg,logoBytes=null){
 const [w,h]=reportDimensions(cfg),tw=cm=>Math.round(cm*1440/2.54),avail=tw(w-cfg.left-cfg.right),width=Math.round(avail*cfg.tableWidth/100),cols=reportColWidths(cfg).map(p=>Math.floor(width*p/100));cols[cols.length-1]+=width-cols.reduce((a,b)=>a+b,0);
 const run=(s,o={})=>'<w:r><w:rPr><w:rFonts w:ascii="'+(o.symbol?'Segoe UI Symbol':'Arial')+'" w:hAnsi="'+(o.symbol?'Segoe UI Symbol':'Arial')+'" w:cs="Arial"/>'+(o.bold?'<w:b/>':'')+(o.italic?'<w:i/>':'')+'<w:sz w:val="'+Math.round((o.heading?cfg.font+2:cfg.font)*2)+'"/><w:szCs w:val="'+Math.round((o.heading?cfg.font+2:cfg.font)*2)+'"/>'+(o.underline?'<w:u w:val="single"/>':'')+'</w:rPr>'+String(s??'').split('\n').map((v,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(v)+'</w:t>').join('')+'</w:r>';
 const pRuns=(runs,o={})=>'<w:p><w:pPr>'+((o.heading||o.keepNext||o.signatureGap)?'<w:keepNext/>':'')+(o.signature?'<w:keepLines/>':'')+'<w:spacing w:before="'+(o.before??(o.signatureGap?560:o.signature?240:o.heading?100:0))+'" w:after="'+(o.after??(o.cell?0:o.list?Math.round(cfg.listSpacing*20):o.activityHeading?440:100))+'" w:line="276" w:lineRule="auto"/><w:jc w:val="'+(o.center?'center':o.align||'left')+'"/></w:pPr>'+runs+'</w:p>';
 const para=(s,o={})=>pRuns(run(s,o),o);
 const hasLogo=model.blocks.some(b=>b.kind==='ministerialHeader');
 if(hasLogo&&(!logoBytes||!logoBytes.length))throw Error('No se pudo cargar el logo del informe.');
 const edge=684000;
 const logo='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+edge+'" cy="'+edge+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="1" name="Logo Bethel" descr="Logo iglesia Bethel"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="ministerial-logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdMinisterialLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+edge+'" cy="'+edge+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
 const ministerialHeader=b=>{
  const line={bold:true,underline:true},bold={bold:true};
  return pRuns(logo+run('  ')+run(b.line1,line),{keepNext:true,after:35})+
    pRuns(run(b.line2,line),{keepNext:true,after:200})+
    pRuns(run(b.title,{bold:true,italic:true}),{keepNext:true,after:200})+
    pRuns(run('CORRESPONDIENTE AL MES DE ',bold)+run('     '+b.month+'     ',{underline:true})+run(' AÑO '+b.year,bold),{keepNext:true,after:180})+
    pRuns(run('NOMBRE: ',bold)+run('  '+b.name+'  ',{underline:true}),{keepNext:true,after:180})+
    pRuns(run('PASTOR ',bold)+run(b.pastor?'☒':'☐',{symbol:true})+run('  OBRERO ',bold)+run(b.obrero?'☒':'☐',{symbol:true}),{keepNext:true,after:90});
 };
 const border=Math.max(2,Math.round(cfg.border*8)),pad=Math.round(cfg.padding*56.7);
 const row=(r,b,j)=>'<w:tr><w:trPr><w:cantSplit/>'+(j===0?'<w:tblHeader/>':'')+'</w:trPr>'+r.map((v,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+cols[i]+'" w:type="dxa"/>'+(j===0?'<w:shd w:val="clear" w:color="auto" w:fill="'+modelHeaderShade(cfg)+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+para(v,{cell:true,bold:j===0||b.total&&j===b.rows.length,center:(b.numeric||[]).includes(i)})+'</w:tc>').join('')+'</w:tr>';
 const body=model.blocks.map(b=>b.kind==='break'?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':b.kind==='ministerialHeader'?ministerialHeader(b):b.kind==='p'?para(b.text,{...b,bold:b.bold||b.heading}):'<w:tbl><w:tblPr><w:tblW w:w="'+width+'" w:type="dxa"/><w:jc w:val="'+cfg.align+'"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="'+border+'" w:color="333333"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="'+pad+'" w:type="dxa"/><w:left w:w="'+pad+'" w:type="dxa"/><w:bottom w:w="'+pad+'" w:type="dxa"/><w:right w:w="'+pad+'" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cols.map(n=>'<w:gridCol w:w="'+n+'"/>').join('')+'</w:tblGrid>'+[b.headers,...b.rows].map((r,j)=>row(r,b,j)).join('')+'</w:tbl>').join('');
 const files={'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body+'<w:sectPr><w:pgSz w:w="'+tw(w)+'" w:h="'+tw(h)+'" w:orient="'+cfg.orientation+'"/><w:pgMar w:top="'+tw(cfg.top)+'" w:right="'+tw(cfg.right)+'" w:bottom="'+tw(cfg.bottom)+'" w:left="'+tw(cfg.left)+'" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>'};
 if(hasLogo){
  files['word/media/ministerial-logo.png']=logoBytes;
  files['word/_rels/document.xml.rels']='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdMinisterialLogo" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/ministerial-logo.png"/></Relationships>';
 }
 return zip20(files)
}
function modelFilename(m){return 'Bethel_'+MODEL_NAMES[m.kind].replace(/\s+/g,'_')+'_'+norm(m.person.name).replace(/[^a-z0-9]+/g,'_')+'_'+m.month}
async function modelPrint(model,cfg){
 const [w,h]=reportDimensions(cfg);$('modelPrintStyle').textContent='@page {size:'+w+'cm '+h+'cm;margin:'+cfg.top+'cm '+cfg.right+'cm '+cfg.bottom+'cm '+cfg.left+'cm;}';
 $('printArea').innerHTML='<article class="model-print" style="'+modelStyle(cfg)+'">'+modelMarkup(model,cfg)+'</article>';
 try{
  await Promise.all([...$('printArea').querySelectorAll('img')].map(img=>img.decode()));
  $('printArea').setAttribute('aria-hidden','false');modelPrintTitle=document.title;document.title=modelFilename(model);window.print()
 }catch(e){$('modelPrintStyle').textContent='';$('printArea').innerHTML='';throw Error('No se pudo preparar el logo para imprimir. Intenta nuevamente.')}
}
function modelControls(k,cfg,pid){
 const choices=pastorChoices();const select=(label,name,items,v)=>'<label class="model-control">'+esc(label)+'<select name="'+name+'">'+options(items,v)+'</select></label>';
 const num=(label,name,v,min,max,step)=>'<label class="model-control">'+esc(label)+'<input type="number" name="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" required></label>';
 const paper=select('Papel','paper',[['letter','Carta'],['a4','A4']],cfg.paper)+select('Orientación','orientation',[['portrait','Vertical'],['landscape','Horizontal']],cfg.orientation);
 const margin=select('Márgenes','preset',[['normal','Normal (2.54 cm)'],['narrow','Estrecho (1.27 cm)'],['wide','Ancho (3.18 cm)'],['custom','Personalizado']],cfg.preset)+'<div class="model-four" id="modelMargins">'+['top','right','bottom','left'].map((n,i)=>num(['Superior','Derecho','Inferior','Izquierdo'][i]+' (cm)',n,cfg[n],.5,6,.01)).join('')+'</div>';
 const table=k==='actividades'?'<p class="model-control-note">Solo actividades complementarias. Selecciona una línea y usa «Con/sin vez o veces» para cambiar la unidad.</p>'+num('Espacio entre actividades (pt)','listSpacing',cfg.listSpacing,3,36,1):
 '<details open class="model-disclosure"><summary>Personalizar cuadros</summary>'+num('Ancho del cuadro (%)','tableWidth',cfg.tableWidth,65,100,1)+select('Alineación','align',[['left','Izquierda'],['center','Centro'],['right','Derecha']],cfg.align)+num('Espacio interno de celdas (mm)','padding',cfg.padding,.5,4,.1)+num('Grosor de borde (pt)','border',cfg.border,.25,2,.25)+select('Fondo del encabezado','shade',[['white','Blanco'],['gray','Gris claro'],['green','Verde claro']],cfg.shade)+(k==='visitas'?num('Filas vacías adicionales','blank',cfg.blank,0,30,1):'')+'<div class="model-columns"><span>Ancho relativo de columnas</span>'+cfg.cols.map((v,i)=>num((k==='visitas'?['No.','Nombres','Lugar','Visitas','Total']:['No.','Actividad','Cantidad'])[i],'col'+i,v,4,90,1)).join('')+'</div></details>';
 return select('Modelo','modelKind',Object.entries(MODEL_NAMES),k)+select('Pastor u obrero','modelPastor',choices,pid)+'<label class="model-control">Nombre completo en el informe<input name="modelName" type="text" maxlength="150" required value="'+esc(modelNameFor(pid))+'"></label><label class="model-control">Mes informado<input type="month" name="modelMonth" value="'+esc(reportMonth)+'" required></label>'+paper+margin+num('Tamaño de letra (pt)','font',cfg.font,9,16,1)+table;
}
function modelReadControls(){
 const form=$('modelOptions'),fd=new FormData(form),k=String(fd.get('modelKind')),pid=sessionRole()==='pastor'?sessionUser.pastorId:String(fd.get('modelPastor')),m=String(fd.get('modelMonth'));
 const raw=Object.fromEntries(fd.entries());raw.cols=modelDefaults(k).cols.map((_,i)=>raw['col'+i]);
 if(!form.checkValidity())throw Error('Revisa los valores de la configuración.');
 const cfg=sanitizeModelConfig(k,raw);return {k,pid,m,cfg,displayName:text(raw.modelName,150)}
}
function draftKey(o){return [o.k,o.pid,o.m].join('|')}
function ensureModelDraft(){if(!modelCurrent||!modelState)return null;if(!modelDraft)modelDraft={key:draftKey(modelState),model:copy(modelCurrent),blank:modelState.cfg.blank};return modelDraft.model}
function updateModelVisitTotals(model){
 if(model.kind!=='visitas')return;
 let sum=0;for(const b of model.blocks.filter(x=>x.kind==='table'&&x.total)){const total=b.rows.slice(0,-1).reduce((n,r)=>n+(Number.isSafeInteger(Number(r[3]))&&Number(r[3])>=0?Number(r[3]):0),0);b.rows.at(-1)[4]=total;sum+=total}
 const final=model.blocks.find(b=>b.kind==='p'&&b.signature);if(final)final.text='Total de visitas realizadas durante el mes de '+monthlyLabel(model.month)+': '+sum;
}
function modelDraftFor(base,o){
 if(modelDraft&&modelDraft.key!==draftKey(o)){modelDraft=null;modelSelection=null}
 if(!modelDraft)return base;
 const m=modelDraft.model,oldName=m.person.name;
 m.person.name=base.person.name;
 if(oldName!==m.person.name)for(const b of m.blocks){if(b.kind==='ministerialHeader')b.name=m.person.name;else if(b.kind==='p'&&b.text.startsWith('Nombre: '+oldName))b.text='Nombre: '+m.person.name+b.text.slice(('Nombre: '+oldName).length)}
 if(m.kind==='visitas'&&modelDraft.blank!==o.cfg.blank){const delta=o.cfg.blank-modelDraft.blank;for(const b of m.blocks.filter(b=>b.kind==='table'&&b.total)){if(delta>0)for(let j=0;j<delta;j++)b.rows.splice(-1,0,['','','','','']);else for(let j=0;j<-delta;j++){const idx=b.rows.findLastIndex((r,i)=>i<b.rows.length-1&&r.slice(1).every(v=>String(v??'').trim()===''));if(idx>=0)b.rows.splice(idx,1)}}modelDraft.blank=o.cfg.blank}
 updateModelVisitTotals(m);return m;
}
function modelReportEdit(e){
 const el=e.target.closest('[data-model-edit]');if(!el||!modelState)return;
 const model=ensureModelDraft();if(!model)return;
 const bi=Number(el.dataset.block),ri=Number(el.dataset.row),ci=Number(el.dataset.col),b=model.blocks[bi];if(!b)return;modelSelection={bi,ri};
 const value=String(el.innerText??el.textContent??'').slice(0,3000);
 if(el.dataset.modelEdit==='text'&&b.kind==='p')b.text=value;
 if(el.dataset.modelEdit==='cell'&&b.kind==='table'&&b.rows[ri]&&(!b.fixedCategories||(ci===2&&ri<MODEL_TYPES.length))){b.rows[ri][ci]=value;if(model.kind==='visitas'&&ci===3){updateModelVisitTotals(model);const table=el.closest('table');const total=table?.querySelector('.model-total td:last-child');if(total)total.textContent=b.rows.at(-1)[4];const final=$('modelPaper').querySelector('.model-signature');if(final)final.textContent=model.blocks.find(x=>x.signature)?.text||''}}
 $('modelContentStatus').textContent='Contenido editado · los cambios se aplican a Word y PDF.';
}
function modelReportAction(e){
 const btn=e.target.closest('[data-model-action]');if(!btn||!modelState)return;
 const action=btn.dataset.modelAction,bi=Number(btn.dataset.block),model=ensureModelDraft();if(!model)return;const b=model.blocks[bi];
 if(action==='addRow'&&b?.kind==='table'&&!b.fixedCategories){const count=b.rows.length-(b.total?1:0),row=Array(b.headers.length).fill('');row[0]=String(count+1)+'.';b.rows.splice(count,0,row)}
 else if(action==='removeRow'&&b?.kind==='table'&&!b.fixedCategories){const n=b.rows.length-(b.total?1:0);if(n<=0)return;const ri=modelSelection?.bi===bi?modelSelection.ri:-1;if(ri<0||ri>=n)return notify('Selecciona primero una celda de la fila a quitar.');if(!confirm('¿Quitar la fila seleccionada de este informe?'))return;b.rows.splice(ri,1)}
 else if(action==='addActivity'&&model.kind==='actividades'){const rows=model.blocks.filter(x=>x.list);if(!rows.length)model.blocks=model.blocks.filter(x=>x.heading||x.text.startsWith('Nombre:'));model.blocks.push({kind:'p',text:(rows.length+1)+'.  Nueva actividad — 1',list:true})}
 else if((action==='toggleActivityNumber'||action==='toggleActivityQuantity')&&model.kind==='actividades'){
  const selected=modelSelection?.bi,line=model.blocks[selected];if(!line?.list)return notify('Selecciona primero la línea de la actividad.');
  if(action==='toggleActivityNumber')modelToggleActivityNumber(line,model.blocks.slice(0,selected+1).filter(x=>x.list).length);
  else if(!modelToggleActivityQuantity(line))return notify('No hay una cantidad al final de esta línea que se pueda quitar o restaurar.');
  modelRefresh();return;
 }
 else if(action==='toggleActivityTimes'&&model.kind==='actividades'){
  const line=model.blocks[modelSelection?.bi];if(!line?.list)return notify('Selecciona primero la línea de la actividad.');
  const updated=modelToggleActivityTimes(line.text);if(updated===null)return notify('La línea debe terminar en una cantidad, por ejemplo: — 1.');
  line.text=updated;
 }
 else if(action==='removeActivity'&&model.kind==='actividades'){const selected=modelSelection?.bi;if(!model.blocks[selected]?.list)return notify('Selecciona primero la actividad a quitar.');if(!confirm('¿Quitar esta actividad del informe?'))return;model.blocks.splice(selected,1);let i=0;for(const line of model.blocks.filter(x=>x.list)){++i;if(/^\d+\.\s*/.test(line.text))line.text=i+'.  '+line.text.replace(/^\d+\.\s*/, '')}if(!model.blocks.some(x=>x.list))model.blocks.push({kind:'p',text:'No hay actividades complementarias registradas para este mes.'})}
 else return;
 modelSelection=null;modelRefresh()
}
function modelRefresh(){
 try{
  if(!modelState||!canRead('pastoral'))throw Error('No tienes permiso para el informe.');
  const form=$('modelOptions'),kind=form.elements.modelKind.value,pid=form.elements.modelPastor.value,month=form.elements.modelMonth.value;const displayName=modelState.pid&&modelState.pid!==pid?modelNameFor(pid):form.elements.modelName.value;
  if(kind!==modelState.k){const cfg=loadModelConfig(kind);form.innerHTML=modelControls(kind,cfg,pid);form.elements.modelMonth.value=month;modelState.k=kind}if(form.elements.modelName.value!==displayName)form.elements.modelName.value=displayName;
  const preset=form.elements.preset.value;if(preset!=='custom'){const v={normal:2.54,narrow:1.27,wide:3.18}[preset];for(const n of ['top','right','bottom','left'])form.elements[n].value=v}
  for(const n of ['top','right','bottom','left'])form.elements[n].readOnly=preset!=='custom';
  const o=modelReadControls(),base=modelBuild(o.k,o.pid,o.m,o.cfg,o.displayName),model=modelDraftFor(base,o);modelCurrent=model;modelState={...o,count:model.count};$('modelPaper').innerHTML=modelPreviewHtml(model,o.cfg);
  $('modelStatus').textContent=model.count+(model.kind==='actividades'?' actividades complementarias · ':' registros del mes · ')+model.person.name;
  $('modelContentStatus').textContent=modelDraft?'Contenido editado · los cambios se aplican a Word y PDF.':(model.kind==='ministerial'?'Edita las cantidades; las demás actividades se informan en Actividades del mes.':'Haz clic en el texto o en las celdas para editar el informe.');$('modelError').textContent='';$('modelWordBtn').disabled=false;$('modelPdfBtn').disabled=false;
  return {model,cfg:o.cfg};
 }catch(e){$('modelError').textContent=e.message||'No se pudo preparar el informe.';$('modelWordBtn').disabled=true;$('modelPdfBtn').disabled=true;return null}
}
function openModelReport(kind='ministerial'){
 if(!canRead('pastoral')||!MODEL_NAMES[kind])return;const pid=selectedModelPastor();if(!pid)return notify('Registra un pastor u obrero primero.');
 modelDraft=null;modelCurrent=null;modelSelection=null;modelState={k:kind};$('modelOptions').innerHTML=modelControls(kind,loadModelConfig(kind),pid);$('modelDialog').showModal();modelRefresh()
}
function modelClose(){if($('modelDialog')?.open)$('modelDialog').close();modelState=null;modelDraft=null;modelCurrent=null;modelSelection=null;if($('modelPaper'))$('modelPaper').innerHTML='';if($('modelOptions'))$('modelOptions').innerHTML=''}
async function modelExport(type){
 const result=modelRefresh();if(!result)return;const {model,cfg}=result;if(model.kind==='visitas'&&model.blocks.some(b=>b.kind==='table'&&b.rows.slice(0,-1).some(r=>String(r[3]??'').trim()!==''&&!/^\d+$/.test(String(r[3]).trim())))){ $('modelError').textContent='Introduce cantidades enteras de visitas en los cuadros.';return;}rememberModelName(modelState.pid,modelState.displayName);try{localStorage.setItem(modelKey(model.kind),JSON.stringify(cfg))}catch{}
 try{
  if(type==='word'){
   let logoBytes=null;
   if(model.kind==='ministerial'){const response=await fetch(MINISTERIAL_LOGO);if(!response.ok)throw Error('No se pudo cargar el logo de Bethel.');logoBytes=new Uint8Array(await response.arrayBuffer());}
   saveBlob(modelFilename(model)+'.docx',modelWord(model,cfg,logoBytes));notify('Documento Word descargado.');
  }else await modelPrint(model,cfg)
 }catch(e){$('modelError').textContent=e.message||'No se pudo exportar el informe.';notify('No se pudo exportar el informe.')}
}
function bindModelDialog(){
 $('modelOptions').addEventListener('input',e=>{if(e.target.name==='modelName')rememberModelName($('modelOptions').elements.modelPastor.value,e.target.value);modelRefresh()});
 $('modelOptions').addEventListener('change',modelRefresh);
 $('modelPaper').addEventListener('focusin',e=>{const el=e.target.closest('[data-model-edit]');if(el)modelSelection={bi:Number(el.dataset.block),ri:Number(el.dataset.row)}});
 $('modelPaper').addEventListener('input',modelReportEdit);
 $('modelPaper').addEventListener('click',modelReportAction);
 $('modelRestoreContent').onclick=()=>{if(!modelDraft||confirm('¿Restaurar el contenido del registro pastoral y descartar las ediciones del informe?')){modelDraft=null;modelSelection=null;modelRefresh()}};
 // Inline edit: mirror the form without replacing the focused field, so typing is uninterrupted.
 $('modelPaper').addEventListener('input',e=>{if(e.target.id!=='modelInlineName'||!modelState)return;const name=e.target.value,form=$('modelOptions');form.elements.modelName.value=name;modelState.displayName=name;$('modelStatus').textContent=modelState.count+' registros del mes · '+name;rememberModelName(form.elements.modelPastor.value,name);const ok=!!name.trim()&&form.checkValidity();$('modelWordBtn').disabled=!ok;$('modelPdfBtn').disabled=!ok;$('modelError').textContent=ok?'':'Escribe el nombre completo.'});
 $('modelPaper').addEventListener('change',e=>{if(e.target.id==='modelInlineName'&&modelState){rememberModelName(modelState.pid,e.target.value)}});

 $('modelOptions').addEventListener('submit',e=>e.preventDefault());$('modelClose').onclick=modelClose;$('modelBack').onclick=modelClose;$('modelDialog').addEventListener('cancel',e=>{e.preventDefault();modelClose()});
 $('modelWordBtn').onclick=()=>modelExport('word');$('modelPdfBtn').onclick=()=>modelExport('pdf');
 $('modelReset').onclick=()=>{if(!modelState)return;const form=$('modelOptions'),k=form.elements.modelKind.value,pid=form.elements.modelPastor.value,m=form.elements.modelMonth.value;const name=form.elements.modelName.value;form.innerHTML=modelControls(k,modelDefaults(k),pid);form.elements.modelName.value=name;form.elements.modelMonth.value=periodOK(m)?m:reportMonth;modelRefresh()};
 window.addEventListener('afterprint',()=>{$('modelPrintStyle').textContent='';if(modelPrintTitle!==null){document.title=modelPrintTitle;modelPrintTitle=null}})
}
function modelReportCards(){return '<section class="card model-cards">'+cardHead('Informes mensuales','Selecciona un modelo para editar el contenido, personalizar sus márgenes y exportarlo.')+'<div class="model-card-grid">'+[['ministerial','Estadísticas ministeriales','Solo las categorías fijas del formulario del Consejo Local.'],['visitas','Informe de visitas','Cuadros separados de Bethel y congregaciones.'],['actividades','Actividades del mes','Lista numerada de actividades complementarias y cantidades.']].map(([k,title,desc])=>'<div class="model-card"><h3>'+title+'</h3><p>'+desc+'</p>'+button('Preparar informe','pastoralModel','secondary',k)+'</div>').join('')+'</div></section>'}
