import {SPACE_TABS,IMAGE_LIMIT,IMAGE_PIXELS,spaceFiles,spaceText,newVisual} from './spaces.js';
import {DOCUMENT_ACCEPT,documentFormat,inspectDocument} from './documents.js';
import {studyMarkdown} from './study-export.js';
import {HUB_SEARCH_TYPES,buildHubIndex,searchHub} from './hub-search.js';
import {dailyReflection} from './daily-reflection.js';
import {noteStudyAreaIds,studyRecords,studySubjectCounts,studySubjects,studySearchText} from './study-catalog.js';
import {PUZZLE_LEVELS,DIRECTION_NAMES,createPuzzle,tileSides,puzzleProgress,puzzleHint} from './puzzle.js';
import {createGameUI} from './games-ui.js';
import {STORAGE_KEY,uid,today,validLocalDate,dayAppointments,movePlannedTask,createInitial,safeUrl,completeTimer,timerFinished,timerDisplay,timerElapsed,pauseTimer,resumeTimer,resetTimer,setPauseReminder,timerNotices,percentages,readState,writeState,validateState,divisionFor,subgroupFor,pauseElapsed,totalPauseElapsed,DISCOVERY_STATUSES,DISCOVERY_KINDS,makeDiscovery,discoveryConnections,timestampUrl,pdfFileStore,pdfBackupFiles,decodePdfBackup,adjustHighlights} from './data.js';

const $=s=>document.querySelector(s);
const root=$('#app'),dialog=$('#editor');
const brandLogo=$('#brand-logo').innerHTML;
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Unified line icons keep navigation consistent across platforms (no font glyphs).
const iconPaths={calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/>',circleCheck:'<circle cx="12" cy="12" r="10"/><path d="m7 12 4 4 7-8"/>',books:'<path d="M4 3h4v18H4zm6 0h4v18h-4zm6 1 4-1 4 17-4 1z"/>',sidebar:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',areas:'<path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H3V4Zm9 3a3 3 0 0 1 3-3h5v14h-5a3 3 0 0 0-3 3"/>',notes:'<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M16 3l5 5M10 14l2-5 7-7 5 5-7 7-5 2Z"/>',board:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16M5 8h2m4 4h2m4-4h2"/>',sessions:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3m7-1 2 2"/>',settings:'<path d="m9 3-1 3-3 1-2 5 2 5 3 1 1 3h6l1-3 3-1 2-5-2-5-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4m-2-2h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',leaf:'<path d="M19 3C8 2 3 8 5 14s10 7 13 0c2-4 1-8 1-11ZM4 21 15 9"/>',check:'<path d="m5 12 4 4L19 6"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'};
Object.assign(iconPaths,{folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',chevron:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 5 7 7-7 7"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',external:'<path d="M14 3h7v7m0-7L10 14M10 4H4v16h16v-6"/>',file:'<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8m-8 4h6"/>',link:'<path d="m10 13 4-4m-6 6-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 4 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>'});
const icon=(name,cls='')=>`<svg class="ui-icon ${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.spark}</svg>`;
const nav=[['home','Meu espaço','⌂'],['areas','Estudos','◈'],['documents','Documentos','▧'],['discoveries','Descobertas','◇'],['board','Quadro de atividades','▤'],['books','Biblioteca','▥'],['notes','Anotações','✎'],['sessions','Sessões','◷'],['puzzle','Pausa e Puzzle','◇'],['evolution','Evolução','↗']];
const studyViews=['areas','discoveries'];
const primaryViews=['home','areas','documents','books','notes','sessions'];
const primaryView=()=>view==='board'?'home':view==='discoveries'?'areas':['evolution','puzzle'].includes(view)?'sessions':view;
let sidebarCollapsed=false;
try{sidebarCollapsed=localStorage.getItem('hub-lc:sidebar-collapsed')==='true';}catch{/* Layout preferences do not block access to records. */}
const sidebarToggle=()=>button(icon('sidebar'),'toggle-sidebar',`aria-label="${sidebarCollapsed?'Expandir':'Recolher'} barra lateral" title="${sidebarCollapsed?'Expandir':'Recolher'} barra lateral" aria-expanded="${!sidebarCollapsed}" aria-controls="app-sidebar"`,'sidebar-toggle');
function toggleSidebar(){
  sidebarCollapsed=!sidebarCollapsed;
  try{localStorage.setItem('hub-lc:sidebar-collapsed',String(sidebarCollapsed));}catch{}
  $('.shell').classList.toggle('sidebar-collapsed',sidebarCollapsed);
  const control=$('[data-action=toggle-sidebar]'),label=(sidebarCollapsed?'Expandir':'Recolher')+' barra lateral';
  control.setAttribute('aria-expanded',String(!sidebarCollapsed));control.setAttribute('aria-label',label);control.title=label;
  hideNoteTools();
}
// The account name can supply this value when authentication is introduced.
const profileName=()=>state.prefs.displayName??'Lucca';
const profileInitials=()=>(profileName()==='Lucca'?'LC':profileName().trim().split(/\s+/).map(part=>part[0]).slice(0,2).join('').toLocaleUpperCase('pt-BR'))||'LC';
const calendarLabel=()=>new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long'}).format(new Date())+', '+new Intl.DateTimeFormat('pt-BR',{weekday:'long'}).format(new Date()).replace('-feira','');
const completedColumn=()=>state.columns.find(c=>c.id===state.dayPlanning.completionColumnId);
const noteInArea=(n,id)=>!id||noteStudyAreaIds(state,n).includes(id);
let studyKind='all',documentType='',selectedBook='',bookTab='overview';
function workspaceTabs(){
  if(view==='areas'||studyReturn&&isStudyReader())return '';
  const tabs=studyViews.includes(view)?[['areas','Assuntos'],['discoveries','Links e vídeos']]:['sessions','evolution','puzzle'].includes(view)?[['sessions','Sessão e histórico'],['puzzle','Pausa e Puzzle'],['evolution','Evolução']]:[];
  return tabs.length?`<nav class="workspace-tabs" aria-label="${studyViews.includes(view)?'Estudos':'Sessões'}">${tabs.map(([key,label])=>`<button type="button" class="${view===key?'active':''}" data-view="${key}" ${view===key?'aria-current="page"':''}>${label}</button>`).join('')}</nav>`:'';
}
let layoutObserver;
let renderedPage='',dialogOpener=null,dialogDraft='',resultAnnouncement;
function focusSnapshot(el=document.activeElement){
  if(!el||el===document.body)return null;
  const attributes=['id','name','data-action','data-id','data-tab','data-key','data-fold','data-delta','data-view','data-filter','data-task-column','data-sticky-text','data-resize-sticky','data-from','data-to','data-area','data-division'];
  const selector=attributes.filter(name=>el.hasAttribute(name)).map(name=>`[${name}="${CSS.escape(el.getAttribute(name))}"]`).join('');
  return {el,selector,page:renderedPage,start:el.selectionStart,end:el.selectionEnd,direction:el.selectionDirection};
}
function focusContent(){const heading=$('.canvas-expanded [data-action=canvas-expand]')||$('#main h1')||$('main h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
function restoreFocus(snapshot){
  if(!snapshot||(snapshot.page!==renderedPage&&!snapshot.el.matches('[data-query],[data-filter],[data-action=book-tab],[data-action=note-tab]'))){focusContent();return;}
  const target=snapshot.el.isConnected?snapshot.el:snapshot.selector&&root.querySelector(snapshot.selector);
  if(!target||!target.getClientRects().length||target.disabled||target.closest('[inert]')){focusContent();return;}
  target.focus({preventScroll:true});
  if(typeof snapshot.start==='number'&&target.setSelectionRange&&['text','search','url','tel','password','textarea'].includes(target.type))target.setSelectionRange(snapshot.start,snapshot.end,snapshot.direction);
}
let selectedDiscovery='',discoveryStatus='',discoveryKind='',noteDiscoveryFilter='';
let selectedDocument='',noteDocumentFilter='',pdfPreviewUrl='',pdfPreviewToken=0,pdfBusy=false,pendingPdfFiles=[];
let state,recovery=false,unsaved=false,view='home',selectedNote='',areaFilter='',divisionFilter='',bookFilter='',noteFilter='',query='',evolutionPeriod='all',toastTimeout,saveCallback=null,deleteCallback=null,dragTask='',pendingImport=null;
let documentListContext=null,documentListReturn=false;
let expandedDocument=null;
try{const saved=JSON.parse(sessionStorage.getItem('hub-lc:document-list')||'null');if(saved&&typeof saved.query==='string'&&typeof saved.areaFilter==='string'&&typeof saved.documentType==='string'&&Number.isFinite(saved.scroll)){documentListContext=saved;documentListReturn=saved.returnTo===true;}}catch{}
function rememberDocumentList(){
  if(view!=='documents'||selectedDocument)return;
  documentListContext={query,areaFilter,documentType,scroll:window.scrollY};documentListReturn=true;persistDocumentList();
}
function persistDocumentList(){try{sessionStorage.setItem('hub-lc:document-list',JSON.stringify(documentListContext?{...documentListContext,returnTo:documentListReturn}:null));}catch{}}
function returnToDocuments(){
  studyReturn='';persistStudyNavigation();selectedDocument='';
  const ctx=documentListReturn&&documentListContext;query=ctx?.query||'';areaFilter=ctx?.areaFilter||'';documentType=ctx?.documentType||'';
  render();focusContent();window.scrollTo({top:ctx?.scroll||0,behavior:'instant'});
}
let studyScope='catalog',catalogQuery='',studyReturn='',studyPanelPinned=false,studyOpenTimer,studyCloseTimer,panelStudyCollapsed=[];
let studyMemory={catalog:{query:'',scroll:0},contexts:{}};
try{const ui=JSON.parse(sessionStorage.getItem('hub-lc:studies')||'null');if(ui&&ui.contexts&&ui.catalog){studyMemory=ui;catalogQuery=String(ui.catalog.query||'');studyReturn=String(ui.returnTo||'');}}catch{}
function persistStudyNavigation(){try{sessionStorage.setItem('hub-lc:studies',JSON.stringify({...studyMemory,returnTo:studyReturn}));}catch{}}
function studyRoute(){return '#areas'+(studyScope==='subject'?'/'+encodeURIComponent(areaFilter):studyScope==='division'?'/~division/'+encodeURIComponent(divisionFilter):studyScope==='catalog'?'':'/~'+studyScope);}
function rememberStudyContext(){
  const content=$('[data-study-context]');if(!content)return;
  const ctx={query:content.querySelector('[data-query]')?.value||'',kind:content.querySelector('[data-action=study-kind][aria-pressed=true]')?.dataset.kind||'all',scroll:window.scrollY};
  if(content.dataset.studyContext==='#areas')studyMemory.catalog={...ctx,query:content.querySelector('[data-catalog-search]')?.value||''};else studyMemory.contexts[content.dataset.studyContext]=ctx;
  persistStudyNavigation();
}
function restoreStudyContext(){const ctx=studyScope==='catalog'?studyMemory.catalog:studyMemory.contexts[studyRoute()];query=ctx?.query||'';studyKind=['all','references','documents','discoveries','notes'].includes(ctx?.kind)?ctx.kind:'all';if(studyScope==='catalog')catalogQuery=ctx?.query||'';}
function openStudy(id='',scope=id?'subject':'catalog',division=''){
  rememberStudyContext();closeStudyPanel();studyReturn='';studyScope=scope;areaFilter=id;divisionFilter=division;view='areas';selectedBook='';selectedNote='';selectedDocument='';selectedDiscovery='';restoreStudyContext();render();focusContent();window.scrollTo({top:(scope==='catalog'?studyMemory.catalog:studyMemory.contexts[studyRoute()])?.scroll||0,behavior:'instant'});
}
function isStudyReader(){return view==='notes'&&selectedNote||view==='documents'&&selectedDocument||view==='discoveries'&&selectedDiscovery||view==='books'&&selectedBook;}
function rememberStudyOrigin(){if(view==='areas'&&studyScope!=='catalog'){rememberStudyContext();studyReturn=studyRoute();persistStudyNavigation();}}
function studyReturnBar(){if(!studyReturn||!isStudyReader())return '';const id=decodeURIComponent(studyReturn.split('/')[1]||''),a=state.areas.find(a=>a.id===id);return `<nav class="study-return" aria-label="Retorno ao estudo">${button('← Voltar a '+e(a?.name||'seu acervo'),'study-return','','quiet')}</nav>`;}
let persistStateMigration=false;
try {
  const stored=localStorage.getItem(STORAGE_KEY);
  state=readState(localStorage);
  const previous=stored?JSON.parse(stored):null;
  persistStateMigration=!previous||previous.tiStudyTopicsVersion!==1||['customTerms','hiddenTerms','dictionaryUrl'].some(key=>Object.hasOwn(previous,key));
} catch {state=createInitial();recovery=true;}
try{
  const ui=JSON.parse(sessionStorage.getItem('hub-lc:workspace')||'{}');
  if(typeof ui.selectedBook==='string')selectedBook=ui.selectedBook;
  if(SPACE_TABS.includes(ui.bookTab))bookTab=ui.bookTab;
  if(typeof ui.documentType==='string')documentType=ui.documentType;
  if(typeof ui.selectedDocument==='string')selectedDocument=ui.selectedDocument;
  if(typeof ui.noteDocumentFilter==='string')noteDocumentFilter=ui.noteDocumentFilter;
  for(const key of ['selectedDiscovery','discoveryStatus','noteDiscoveryFilter'])if(typeof ui[key]==='string'){if(key==='selectedDiscovery')selectedDiscovery=ui[key];if(key==='discoveryStatus')discoveryStatus=ui[key];if(key==='noteDiscoveryFilter')noteDiscoveryFilter=ui[key];}
  if(DISCOVERY_KINDS.includes(ui.discoveryKind))discoveryKind=ui.discoveryKind;
  if([...nav.map(n=>n[0]),'settings'].includes(ui.view))view=ui.view;
  for(const [key,assign] of [['selectedNote',v=>selectedNote=v],['areaFilter',v=>areaFilter=v],['divisionFilter',v=>divisionFilter=v],['bookFilter',v=>bookFilter=v],['noteFilter',v=>noteFilter=v],['query',v=>query=v]])if(typeof ui[key]==='string')assign(ui[key]);
}catch{/* A navegação pode recomeçar sem afetar os registros. */}
if([...nav.map(n=>n[0]),'settings'].includes(location.hash.slice(1)))view=location.hash.slice(1);
const areaName=id=>state.areas.find(a=>a.id===id)?.name||'Sem área';
const divisionNames=()=>[...new Set(state.areas.map(divisionFor))];
const areaOptions=(selected='',none='Sem vínculo')=>`<option value="">${e(none)}</option>`+divisionNames().map(name=>`<optgroup label="${e(name)}">${state.areas.filter(a=>divisionFor(a)===name).map(a=>`<option value="${a.id}" ${a.id===selected?'selected':''}>${e(a.name)}</option>`).join('')}</optgroup>`).join('');
const bookName=id=>state.books.find(b=>b.id===id)?.title||'';
const materialName=id=>state.materials.find(m=>m.id===id)?.title||'';
const discoveryName=id=>state.discoveries.find(d=>d.id===id)?.title||'';
const documentName=id=>state.documents.find(d=>d.id===id)?.title||'';
const dateLabel=d=>new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short'}).format(new Date(`${d}T12:00:00`));
const quantity=(count,singular,plural=singular+'s')=>`${count} ${count===1?singular:plural}`;
const minutesLabel=m=>m>=60?`${Math.floor(m/60)}h ${Math.round(m%60)}min`:`${Math.round(m*10)/10} min`;
const clock=m=>{const s=Math.floor(m/1000);return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s/60)%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;};
const trashIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg>';
const trash=(collection,id,label)=>`<button type="button" class="btn danger icon-button" data-action="quick-delete" data-collection="${collection}" data-id="${id}" aria-label="Excluir ${e(label)}" title="Excluir ${e(label)}">${trashIcon}</button>`;
const editCollections={'edit-area':'areas','edit-material':'materials','edit-book':'books','edit-note':'notes','edit-session':'sessions','edit-discovery':'discoveries','edit-document':'documents'};
const button=(text,action,extra='',cls='')=>{
  const html=`<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${text}</button>`;
  const collection=editCollections[action],id=extra.match(/data-id="([^"]+)"/)?.[1];
  const item=collection&&state[collection].find(x=>x.id===id);
  return html+(item?trash(collection,id,item.title||item.name||'sessão'):'');
};
const go=(text,to,cls='')=>`<button type="button" class="btn ${cls}" data-view="${to}">${text}</button>`;
const badge=(text,neutral=false,tone='')=>`<span class="badge ${neutral?'neutral':''} ${tone?'state-'+tone:''}">${e(text)}</span>`;
const options=(list,value,placeholder='Sem vínculo')=>`<option value="">${e(placeholder)}</option>`+list.map(x=>`<option value="${e(x.id)}" ${x.id===value?'selected':''}>${e(x.name||x.title)}</option>`).join('');
const choices=(list,value)=>list.map(x=>`<option value="${e(x)}" ${x===value?'selected':''}>${e(x||'Definir depois')}</option>`).join('');
const field=(label,name,value='',type='text',extra='')=>`<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${e(value)}" ${extra}></label>`;
const select=(label,name,content)=>`<label class="field"><span>${label}</span><select name="${name}">${content}</select></label>`;
const textfield=(label,name,value='',extra='')=>`<label class="field"><span>${label}</span><textarea name="${name}" ${extra}>${e(value)}</textarea></label>`;
const pageHead=(title,subtitle,action='',eyebrow='Seu ritmo. Seu espaço.')=>`<header class="page-head"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="tagline">${subtitle}</p></div>${action}</header>`;
const empty=(title,text,action='')=>`<div class="empty"><h3>${title}</h3><p>${text}</p>${action}</div>`;
const includesQuery=text=>text.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'));

function toast(text,tone='info'){const el=$('#toast');el.textContent=text;el.dataset.tone=tone;el.classList.add('visible');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('visible'),tone==='error'||tone==='warning'?9000:4500);}
function save(){
  if(recovery) return false;
  state.updatedAt=new Date().toISOString();
  try{writeState(localStorage,state);unsaved=false;}
  catch{unsaved=true;toast('Não foi possível salvar no navegador. Exporte um backup para preservar suas alterações.','error');}
  updateSaveStatus();return !unsaved;
}
function updateSaveStatus(){const el=$('[data-save-status]');if(el){el.textContent=unsaved?'Alterações ainda não salvas':'Salvo neste navegador';el.dataset.state=unsaved?'warning':'success';}const warning=$('[data-storage-warning]');if(warning)warning.hidden=!unsaved;if(unsaved)document.querySelectorAll('[data-note-status],[data-document-save],[data-discovery-save],[data-book-save],[data-resume-status]').forEach(el=>el.textContent='Alterações ainda não salvas. Exporte um backup para preservá-las.');}
function appearance(){document.documentElement.dataset.theme=state.prefs.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):state.prefs.theme;document.documentElement.dataset.accent='lc';}
function render(replaceRoute=false){
  const focused=focusSnapshot();
  closeDocumentFullscreen(false);
  closeStudyPanel();rememberCanvas();hideNoteTools();
  layoutObserver?.disconnect();layoutObserver=new ResizeObserver(()=>{if(currentNote()?.kind==='canvas'&&$('.canvas'))fitCanvas();else updateHighlightBackdrop();});
  pdfPreviewToken++;
  if(pdfPreviewUrl){URL.revokeObjectURL(pdfPreviewUrl);pdfPreviewUrl='';}
  appearance();document.body.classList.toggle('cozy-home',['home','board'].includes(view));persistStudyNavigation();
  if(view==='areas'&&studyScope==='subject'&&!state.areas.some(a=>a.id===areaFilter)){studyScope='catalog';areaFilter='';divisionFilter='';toast('Este assunto não está mais disponível. Escolha outro no catálogo.','warning');}
  if(!recovery){const route=workspaceRoute(),ctx={query,bookFilter,areaFilter,noteFilter,documentType,bookListContext,studyKind,studyReturn,documentListReturn};if(location.hash!==route)history[renderedPage&&!replaceRoute?'pushState':'replaceState'](ctx,'',route);else history.replaceState(ctx,'',route);}
  try{sessionStorage.setItem('hub-lc:workspace',JSON.stringify({view,selectedBook,bookTab,noteTab,bookListContext,documentType,selectedNote,areaFilter,divisionFilter,bookFilter,noteFilter,query,selectedDiscovery,discoveryStatus,discoveryKind,noteDiscoveryFilter,selectedDocument,noteDocumentFilter}));}catch{}
  if(recovery){document.body.classList.remove('canvas-is-expanded');renderedPage='recovery';document.title='Hub LC · Recuperação';root.innerHTML=`<main class="recovery card"><p class="eyebrow">Seus registros primeiro</p><h1>Vamos recuperar seu espaço</h1><p>Os dados salvos não puderam ser lidos. Você pode guardar o arquivo original ou importar um backup válido.</p><div class="button-row section-gap">${button('Baixar dados originais','raw-export')}${button('Importar backup','import','','primary')}</div><input type="file" id="import-file" accept="application/json,.json" hidden><p class="note-status">Nenhum dado existente foi substituído.</p></main>`;if(focused)focusContent();return;}
  const title=nav.find(n=>n[0]===view)?.[1]||'Preferências',crumb=view==='board'?'Meu espaço':title;
  document.title=`Hub LC · ${view==='areas'&&studyScope==='subject'?state.areas.find(a=>a.id===areaFilter)?.name||title:title}`;
  root.innerHTML=`<a class="skip-link" href="#main">Pular para o conteúdo</a><div class="shell ${sidebarCollapsed?'sidebar-collapsed':''}"><aside class="sidebar" id="app-sidebar"><div class="sidebar-header"><a href="#home" class="brand" data-view="home" aria-label="Hub LC · Meu espaço" title="Meu espaço">${brandLogo}<span class="brand-tagline">seu universo de ideias</span></a>${sidebarToggle()}</div><nav class="nav-group" aria-label="Navegação principal">${primaryViews.map(key=>nav.find(n=>n[0]===key)).map(([key,label,symbol])=>`<button type="button" data-view="${key}" aria-label="${e(label)}" title="${e(label)}" class="${(primaryView()===key)?'active':''}" ${(primaryView()===key)?'aria-current="page"':''}><span class="nav-symbol" aria-hidden="true">${icon(key==='documents'?'file':key)}</span><span class="nav-text">${label}</span></button>`).join('')}</nav><div class="sidebar-footer"><nav class="nav-group" aria-label="Preferências"><button type="button" data-view="settings" aria-label="Preferências" title="Preferências" class="${view==='settings'?'active':''}" ${view==='settings'?'aria-current="page"':''}><span class="nav-symbol" aria-hidden="true">${icon('settings')}</span><span class="nav-text">Preferências</span></button></nav><div class="workspace-profile" title="${e(profileName()||'Meu espaço')}"><span class="profile-avatar">${e(profileInitials())}</span><div><strong>${e(profileName()||'Meu espaço')}</strong><small>Feito para suas ideias</small></div><span class="profile-dot" aria-hidden="true"></span></div></div></aside><div class="workspace"><div class="topbar"><span class="crumb">${e(crumb)}</span><time class="topbar-date" datetime="${today()}">${e(calendarLabel())}</time>${button(icon('search')+'<span>Buscar</span>','hub-search','aria-label="Buscar no Hub" aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog" title="Buscar no Hub (Ctrl ou ⌘ + K)"','quiet hub-search-trigger')}${view==='home'||view==='areas'?'':button(icon('download')+'<span>Exportar MD</span>','export-md','','quiet export-shortcut')}<button type="button" class="btn quiet settings-shortcut" data-view="settings" aria-label="Preferências" title="Preferências">${icon('settings')}</button>${view==='areas'?'':button(icon('plus')+'<span>Anotação</span>','new-note','','topbar-create')}</div><div class="data-warning" data-storage-warning role="alert" hidden><span>Há alterações ainda não salvas no navegador.</span>${button('Exportar backup','export')}</div><main id="main" data-page="${view}" tabindex="-1">${['home','board'].includes(view)?personalHeader():''}${studyReturnBar()}${workspaceTabs()}${({home:home,areas:areas,documents:documents,discoveries:discoveries,board:board,books:books,notes:notes,sessions:sessions,puzzle:puzzle,evolution:evolution,settings:settings}[view]||home)()}</main><footer class="workspace-footer"><span>Seu espaço, no seu ritmo.</span><span class="local-state" data-save-status role="status"></span></footer></div></div><input type="file" id="import-file" accept="application/json,.json" hidden><input type="file" id="pdf-file" accept="${DOCUMENT_ACCEPT}" multiple hidden><input type="file" id="pdf-replace-file" accept="${DOCUMENT_ACCEPT}" hidden>`;
  renderedPage=[view,selectedBook,bookTab,selectedDocument,selectedDiscovery,view==='notes'?selectedNote+'|'+noteTab:'',view==='areas'?studyRoute():''].join(':');
  syncPersonalTabs();initStudySwitcher();loadSpaceFiles();enhanceFilters();updateSaveStatus();tick();updatePuzzle();gameUI.afterRender();fitCanvas();restoreCanvas();syncExpandedCanvas();loadDocumentPreview();if($('#note-body')){const editor=$('#note-body');editor.addEventListener('scroll',updateHighlightBackdrop);layoutObserver.observe(editor);}const canvas=$('.canvas');if(canvas){layoutObserver.observe(canvas);document.querySelectorAll('.sticky').forEach(el=>layoutObserver.observe(el));}
  if(!dialog.open&&focused)restoreFocus(focused);
  const subjects=$('.study-sidebar'),activeSubject=subjects?.querySelector('.subject-button.active');if(subjects&&activeSubject)subjects.scrollTop=Math.max(0,activeSubject.offsetTop-subjects.clientHeight/2);
  for(const tabs of document.querySelectorAll('.space-tabs')){const current=tabs.querySelector('[aria-current=page]');if(current)tabs.scrollLeft=Math.max(0,current.offsetLeft-tabs.offsetLeft-tabs.clientWidth/2+current.clientWidth/2);}
  const activeNav=$('.sidebar [aria-current=page]');if(activeNav&&matchMedia('(max-width:780px)').matches)activeNav.parentElement.scrollLeft=Math.max(0,activeNav.offsetLeft-24);
}
function documentCard(d){return `<article class="card document-card"><div class="badge-row">${badge(documentFormat(d).extension.toUpperCase())}${d.areaId?badge(areaName(d.areaId),true):''}</div><h3>${e(d.title)}</h3><p class="muted document-filename">${e(d.fileName)} · ${(d.size/1024/1024).toFixed(1)} MB</p>${d.description?`<p class="muted discovery-excerpt">${e(d.description)}</p>`:''}<p class="note-status">${d.page?'Retomar na página '+e(d.page):'Ponto de retomada livre'} · ${quantity(state.notes.filter(n=>n.documentId===d.id&&!n.bookId).length,'anotação','anotações')}</p><div class="card-footer">${button('Abrir documento','open-document',`data-id="${d.id}"`)}${button(icon('download')+' Baixar original','download-document',`data-id="${d.id}"`,'quiet')}${trash('documents',d.id,d.title)}</div></article>`;}
function documents(){
  const d=state.documents.find(d=>d.id===selectedDocument);
  if(d){
    const notes=state.notes.filter(n=>n.documentId===d.id&&!n.bookId),tasks=state.tasks.filter(t=>t.documentId===d.id);
    return pageHead(e(d.title),'Leia, investigue e guarde suas próprias ideias.',button('Editar detalhes','edit-document',`data-id="${d.id}"`))+
      `<div class="row wrap document-toolbar">${button(documentListReturn&&!studyReturn?'← Voltar aos documentos':'← Todos os documentos','all-documents','','quiet')}<div class="button-row"><a class="btn" data-open-pdf target="_blank" rel="noopener noreferrer" hidden>Abrir arquivo em outra aba ↗</a><a class="btn" data-document-download hidden>Baixar original</a></div></div><div class="document-layout"><section class="card pdf-reader" id="document-reader"><div class="row wrap document-reader-head"><h2 id="document-reader-heading"><span class="document-reader-label">Leitura</span><span class="document-reader-title">${e(d.title)}</span></h2>${button('Tela cheia','document-fullscreen','aria-controls="document-reader" aria-pressed="false" title="Abrir documento em tela cheia" hidden')}<form id="pdf-page-form" class="pdf-page-form" ${documentFormat(d).preview!=='pdf'?'hidden':''}>${field('Página de retomada','page',d.page,'number','min="1" max="1000000" step="1" placeholder="Livre"')}<button type="submit" class="btn">Guardar ponto</button></form></div><p data-pdf-status class="note-status" role="status">Abrindo arquivo…</p><iframe id="pdf-viewer" title="PDF: ${e(d.title)}" hidden></iframe><pre class="document-text" data-document-text tabindex="0" aria-label="Conteúdo do documento" hidden></pre><img class="document-image" data-document-image alt="${e(d.title)}" hidden><p class="note-status">${documentFormat(d).preview==='download'?'Este formato é preservado no original. Baixe e abra no aplicativo compatível; suas anotações continuam aqui.':'Leia aqui ou abra o arquivo em outra aba. Textos são exibidos com segurança, sem executar formatação ou código.'}</p><div data-pdf-repair hidden>${button('Selecionar o arquivo novamente','replace-pdf',`data-id="${d.id}"`)}</div></section><aside class="document-study"><section class="card"><div class="badge-row">${badge(documentFormat(d).extension.toUpperCase())}${d.areaId?badge(areaName(d.areaId),true):''}</div><h2>Meu estudo</h2><p class="muted document-filename">${e(d.fileName)}</p><label class="field section-gap"><span>Objetivo, perguntas e ideias</span><textarea data-document-body="${d.id}" maxlength="200000" placeholder="O que quero entender? Que pontos merecem atenção?">${e(d.description)}</textarea></label><p class="note-status" data-document-save>Suas ideias são salvas enquanto você escreve.</p>${d.areaId?button('Ver área relacionada','filter-area',`data-id="${d.areaId}"`,'quiet'):''}</section><section class="card"><div class="row wrap"><h2>Anotações</h2>${button('+ Nota','document-note',`data-id="${d.id}"`)}</div><p class="note-status">Registre um trecho, uma dúvida ou uma reflexão com a página de referência.</p><div class="connection-list">${notes.map(n=>`<div class="connection-item"><div><strong>${e(n.title)}</strong><small>${e(n.category)}${n.page?' · Referência '+e(n.page):''}</small></div>${button('Abrir','open-note',`data-id="${n.id}"`,'quiet')}</div>`).join('')}</div><div class="button-row section-gap">${button('+ Mural','document-canvas',`data-id="${d.id}"`,'quiet')}${button('Criar atividade','document-task',`data-id="${d.id}"`,'quiet')}</div>${tasks.length?`<div class="card-footer"><p class="eyebrow">No quadro</p>${tasks.map(t=>`<div class="connection-item"><strong>${e(t.title)}</strong>${button('Abrir','edit-task',`data-id="${t.id}"`,'quiet')}</div>`).join('')}</div>`:''}</section></aside></div>`;
  }
  selectedDocument='';
  const types=[...new Set([...state.documents.map(d=>documentFormat(d).extension),...(documentType?[documentType]:[])])].sort();
  const list=state.documents.filter(d=>(!areaFilter||d.areaId===areaFilter)&&(!documentType||documentFormat(d).extension===documentType)&&includesQuery(d.title+' '+d.fileName+' '+d.description+' '+areaName(d.areaId))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return pageHead('Documentos','Arquivos e ideias de estudo, em diferentes formatos.',button('+ Adicionar arquivos','upload-pdf','','primary'))+
    `<details class="document-format-help"><summary>PDF e outros formatos · Até 25 MB por arquivo</summary><p>PDF, TXT, MD, CSV, Word, Excel, PowerPoint, ODT, RTF, EPUB e imagens (PNG, JPEG, WebP). Os originais ficam neste navegador e entram no backup completo.</p></details><p class="note-status" id="pdf-upload-status" role="status">${pdfBusy?'Guardando arquivos…':''}</p><div class="filters section-gap"><label class="sr-only" for="query">Buscar documentos</label><input id="query" data-query value="${e(query)}" placeholder="Buscar título, arquivo ou ideia"><label class="sr-only" for="area-filter">Filtrar documentos por assunto</label><select id="area-filter" data-filter="area">${areaOptions(areaFilter,'Todos os assuntos')}</select><label class="sr-only" for="document-type">Tipo de documento</label><select id="document-type" data-filter="document-type"><option value="">Todos os tipos</option>${types.map(type=>`<option value="${e(type)}" ${documentType===type?'selected':''}>${e(type.toUpperCase())}</option>`).join('')}</select></div>`+
    (list.length?`<div class="grid document-grid">${list.map(documentCard).join('')}</div>`:empty(query||areaFilter||documentType?'Nenhum documento neste filtro':'Um lugar para seus materiais de estudo',query||areaFilter||documentType?'Tente outra busca ou limpe os filtros para rever seus documentos.':'Guarde textos, artigos, apresentações, planilhas e imagens.',query||areaFilter||documentType?'':button('Adicionar meu primeiro arquivo','upload-pdf')));
}
async function downloadDocument(id,control){
  const d=state.documents.find(item=>item.id===id);if(!d)return;
  control.disabled=true;
  try{
    const blob=await pdfFileStore('get',d.sha256);
    if(!control.isConnected)return;
    if(!blob){rememberDocumentList();selectedDocument=id;view='documents';render();focusContent();toast('O original não está neste navegador. Selecione o arquivo novamente para recuperá-lo.','warning');return;}
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=d.fileName;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{toast('Não foi possível baixar o original. Tente novamente.','error');}
  finally{if(control.isConnected)control.disabled=false;}
}
async function loadDocumentPreview(){
  if(view!=='documents'||!selectedDocument)return;
  const d=state.documents.find(d=>d.id===selectedDocument),token=pdfPreviewToken;
  if(!d)return;
  try{
    const blob=await pdfFileStore('get',d.sha256);if(token!==pdfPreviewToken)return;
    if(!blob)throw new Error('O arquivo não está disponível neste navegador. Selecione o arquivo original para recuperá-lo.');
    pdfPreviewUrl=URL.createObjectURL(blob);
    const format=documentFormat(d),src=pdfPreviewUrl+(format.preview==='pdf'?'#page='+(d.page||1):'');
    if(format.preview==='pdf'){const frame=$('#pdf-viewer');frame.src=src;frame.hidden=false;}
    if(format.preview==='text'){const text=await blob.text();if(token!==pdfPreviewToken)return;const el=$('[data-document-text]');el.textContent=text;el.hidden=false;}
    if(format.preview==='image'){const el=$('[data-document-image]');el.src=pdfPreviewUrl;el.hidden=false;}
    $('[data-pdf-status]').textContent=format.preview==='download'?'Arquivo pronto para baixar. A prévia deste formato não está disponível no navegador.':'';
    const link=$('[data-open-pdf]');link.href=src;link.hidden=format.preview==='download';
    const download=$('[data-document-download]');download.href=pdfPreviewUrl;download.download=d.fileName;download.hidden=false;
    $('[data-action=document-fullscreen]').hidden=format.preview==='download';
  }catch(err){if(token===pdfPreviewToken){$('[data-pdf-status]').textContent=err.message;$('[data-pdf-repair]').hidden=false;}}
}
function closeDocumentFullscreen(restore=true){
  const expanded=expandedDocument;if(!expanded)return;
  expandedDocument=null;
  if(document.fullscreenElement===expanded.reader)document.exitFullscreen().catch(()=>{});
  expanded.reader.classList.remove('document-reader-expanded');
  expanded.reader.removeAttribute('role');expanded.reader.removeAttribute('aria-modal');expanded.reader.removeAttribute('aria-labelledby');
  expanded.control.textContent='Tela cheia';expanded.control.setAttribute('aria-pressed','false');expanded.control.title='Abrir documento em tela cheia';
  document.body.classList.remove('document-is-expanded');
  for(const [el,inert] of expanded.background)el.inert=inert;
  if(restore&&expanded.control.isConnected){window.scrollTo({top:expanded.scrollY,left:expanded.scrollX,behavior:'instant'});expanded.control.focus({preventScroll:true});}
}
function toggleDocumentFullscreen(){
  if(expandedDocument){closeDocumentFullscreen();return;}
  const reader=$('#document-reader'),control=$('[data-action=document-fullscreen]');
  if(!reader||!control||control.hidden)return;
  const expanded={reader,control,background:[],scrollX:window.scrollX,scrollY:window.scrollY,native:false};
  expandedDocument=expanded;
  // Keep the preview in place: moving or rebuilding the iframe reloads the PDF.
  reader.classList.add('document-reader-expanded');
  reader.setAttribute('role','dialog');reader.setAttribute('aria-modal','true');reader.setAttribute('aria-labelledby','document-reader-heading');
  control.textContent='Sair da tela cheia';control.setAttribute('aria-pressed','true');control.title='Sair da tela cheia (Esc)';
  document.body.classList.add('document-is-expanded');
  for(let branch=reader;branch.parentElement;branch=branch.parentElement){
    for(const sibling of branch.parentElement.children)if(sibling!==branch){expanded.background.push([sibling,sibling.inert]);sibling.inert=true;}
    if(branch.parentElement===document.body)break;
  }
  control.focus({preventScroll:true});
  // The viewport layout remains usable if native fullscreen is unavailable or denied.
  if(reader.requestFullscreen&&document.fullscreenEnabled!==false){
    try{reader.requestFullscreen().then(()=>{
      if(expandedDocument===expanded)expanded.native=true;
      else if(document.fullscreenElement===reader)document.exitFullscreen().catch(()=>{});
    }).catch(()=>{});}catch{/* Use the viewport layout. */}
  }
}
document.addEventListener('fullscreenchange',()=>{
  if(!expandedDocument)return;
  if(document.fullscreenElement===expandedDocument.reader)expandedDocument.native=true;
  else if(expandedDocument.native)closeDocumentFullscreen();
});
document.addEventListener('keydown',event=>{
  if(!expandedDocument)return;
  if(event.key==='Escape'){event.preventDefault();closeDocumentFullscreen();return;}
  if(event.key!=='Tab')return;
  const controls=[...expandedDocument.reader.querySelectorAll('button:not(:disabled),iframe,[tabindex="0"]')].filter(el=>el.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&event.target===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&event.target===last){event.preventDefault();first.focus();}
});
async function uploadPdfs(files,replaceId=''){
  if(pdfBusy)return;const uploadInput=$('#pdf-file'),uploadArea=uploadInput?.hasAttribute('data-study-area')?uploadInput.dataset.studyArea:areaFilter;rememberStudyOrigin();if(uploadInput?.dataset.studyOrigin)studyReturn=uploadInput.dataset.studyOrigin;persistStudyNavigation();if(uploadInput){delete uploadInput.dataset.studyArea;delete uploadInput.dataset.studyOrigin;}pdfBusy=true;const failures=[];let added=0,lastId='';
  const status=$('#pdf-upload-status');if(status)status.textContent='Guardando arquivos…';
  try{
    for(const file of files){
      try{
        const checked=await inspectDocument(file),existing=state.documents.find(d=>d.sha256===checked.sha256);
        if(replaceId){const d=state.documents.find(d=>d.id===replaceId);if(checked.sha256!==d.sha256)throw new Error('Selecione o arquivo original deste documento para preservar a referência das páginas.');await pdfFileStore('put',d.sha256,new Blob([file],{type:checked.mime}));lastId=d.id;continue;}
        if(existing){await pdfFileStore('put',existing.sha256,new Blob([file],{type:checked.mime}));lastId=existing.id;continue;}
        const d={id:uid(),title:file.name.replace(/\.[^.]+$/,'').slice(0,500)||'Documento',fileName:file.name.slice(0,500),size:checked.size,format:checked.format,sha256:checked.sha256,areaId:uploadArea||'',description:'',page:'',createdAt:new Date().toISOString()};
        await pdfFileStore('put',d.sha256,new Blob([file],{type:checked.mime}));state.documents.push(d);added++;lastId=d.id;
      }catch(err){failures.push(file.name+': '+err.message);}
    }
    if(added)save();
    if(lastId){selectedDocument=lastId;view='documents';query='';}
  }finally{pdfBusy=false;render();}
  if(failures.length)toast(failures.join(' · '),'error');else if(lastId)toast(added?'Arquivo guardado.':'Arquivo disponível no seu acervo.','success');
}
function documentForm(id){
  const d=state.documents.find(d=>d.id===id);
  openForm('Detalhes do documento',field('Título','title',d.title,'text','required maxlength="500"')+select('Assunto (opcional)','areaId',areaOptions(d.areaId))+`<p class="note-status">Arquivo: ${e(d.fileName)}. Excluir o documento preserva suas notas e atividades.</p>`,f=>{d.title=f.title.trim();d.areaId=f.areaId;save();render();return true;},()=>deleteRecord('documents',id));
}
function navigate(to,route=''){rememberDocumentList();documentListReturn=false;persistDocumentList();rememberStudyContext();closeStudyPanel();studyReturn='';persistStudyNavigation();if(to==='areas'){openStudy();return;}if(to==='notes')selectedNote='';selectedBook='';documentType='';studyKind='all';selectedDocument='';noteDocumentFilter='';selectedDiscovery='';discoveryStatus='';discoveryKind='';noteDiscoveryFilter='';view=to;query='';areaFilter='';divisionFilter='';bookFilter='';noteFilter='';if(route)applyWorkspaceRoute(route);render();window.scrollTo({top:0});}
function openHubSearch(){
  if(recovery||expandedDocument||expandedCanvasId||$('dialog:modal'))return;
  closeStudyPanel();
  const panel=document.createElement('dialog');
  panel.className='hub-search-dialog';
  panel.setAttribute('aria-labelledby','hub-search-title');
  panel.innerHTML=`
    <header class="hub-search-heading"><h2 id="hub-search-title">Buscar no Hub</h2>
      <button class="btn quiet icon-button" type="button" data-search-close aria-label="Fechar busca">×</button></header>
    <div class="hub-search-fields">
      <label class="field"><span>Palavras-chave</span><input type="search" id="hub-keywords" autofocus
        placeholder="Ex.: memória, capítulo, próxima leitura" maxlength="160" autocomplete="off"></label>
      <label class="field"><span>Tipo</span><select id="hub-search-type">
        <option value="">Todos os tipos</option>${Object.entries(HUB_SEARCH_TYPES).map(([key,label])=>
          `<option value="${key}">${label}</option>`).join('')}</select></label>
    </div>
    <p class="hub-search-status" role="status"></p>
    <ul class="hub-search-results" aria-label="Resultados"></ul>`;
  const input=panel.querySelector('#hub-keywords');
  const type=panel.querySelector('#hub-search-type');
  const status=panel.querySelector('.hub-search-status');
  const results=panel.querySelector('.hub-search-results');
  const index=buildHubIndex(state);
  let rows=[];
  function update(){
    const found=searchHub(index,input.value,{kind:type.value});
    rows=found.rows;
    status.textContent=!studySearchText(input.value).match(/[\p{L}\p{N}]/u)
      ? 'Encontre palavras nos seus registros e nos detalhes dos materiais.'
      : !found.total ? 'Nenhum resultado. Tente outra palavra ou amplie o filtro.'
      : found.total>rows.length ? `Mostrando ${rows.length} de ${found.total} resultados. Refine a busca para ver os demais.`
      : quantity(found.total,'resultado','resultados');
    results.innerHTML=rows.map((row,i)=>`<li><button type="button" data-search-row="${i}">
      <span class="hub-result-main"><span class="hub-result-type">${e(HUB_SEARCH_TYPES[row.kind])}</span>
        <strong>${e(row.title)}</strong>${row.context?`<small>${e(row.context)}</small>`:''}
        ${row.excerpt?`<span class="hub-result-excerpt">${e(row.excerpt)}</span>`:''}</span>${icon('next')}</button></li>`).join('');
  }
  function openResult(index){
    const found=rows[index];
    if(!found)return;
    panel.close();
    openHubResult(found);
  }
  input.addEventListener('input',event=>{if(!event.isComposing)update();});
  input.addEventListener('compositionend',update);
  type.addEventListener('change',update);
  panel.querySelector('[data-search-close]').addEventListener('click',()=>panel.close());
  results.addEventListener('click',event=>{
    const row=event.target.closest('[data-search-row]');
    if(row)openResult(Number(row.dataset.searchRow));
  });
  panel.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.stopPropagation();return;}
    if(event.isComposing)return;
    const row=event.target.closest('[data-search-row]');
    if(event.target===input&&event.key==='Enter'&&rows.length){event.preventDefault();openResult(0);return;}
    if(!['ArrowDown','ArrowUp'].includes(event.key)||(!row&&event.target!==input))return;
    event.preventDefault();
    const index=row?Number(row.dataset.searchRow):-1;
    const next=index+(event.key==='ArrowDown'?1:-1);
    if(next<0)input.focus();
    else results.querySelector(`[data-search-row="${next}"]`)?.focus();
  });
  panel.addEventListener('close',()=>panel.remove(),{once:true});
  document.body.append(panel);
  update();
  panel.showModal();
}

function openHubResult({kind,id,section}){
  const item=state[kind].find(record=>record.id===id);
  if(!item){toast('Este registro não está mais disponível.','warning');return;}
  if(kind==='areas'){openStudy(id);return;}
  if(kind==='documents'||kind==='discoveries'){navigate(kind,`#${kind}/${id}`);return;}
  if(kind==='books'){navigate('books',`#books/${id}/${section||'overview'}`);return;}
  if(kind==='notes'){
    const tab=section||(item.kind==='canvas'?'canvas':'notebook');
    if(item.bookId){
      const bookTab=item.kind==='canvas'?'canvas':'topics';
      navigate('books',`#books/${item.bookId}/${bookTab}/${id}/${tab}`);
    }else navigate('notes',`#notes/${id}/${tab}`);
    return;
  }
  if(kind==='materials'){materialForm(id);return;}
  if(kind==='tasks'){navigate('board');taskForm(id);return;}
  if(kind==='sessions'){navigate('sessions');sessionForm(id);return;}
  navigate('home');appointmentForm(id);
}

document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing||event.repeat||event.altKey||event.shiftKey||
    !(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='k'||recovery||expandedDocument||
    expandedCanvasId||$('dialog:modal'))return;
  event.preventDefault();
  openHubSearch();
});

function commitDay(change){
  // Space uploads hold references to their owner until their IndexedDB write finishes.
  if(spaceBusy)throw new Error('Aguarde os arquivos terminarem de ser guardados e tente novamente.');
  const candidate=structuredClone(state);change(candidate);candidate.updatedAt=new Date().toISOString();
  try{writeState(localStorage,candidate);}catch{throw new Error('Não foi possível salvar no navegador. Seus registros foram preservados; tente novamente ou exporte um backup.');}
  state=candidate;unsaved=false;render();
}
function appointmentForm(id){
  const a=state.appointments.find(a=>a.id===id)||{id:uid(),title:'',date:today(),time:'',location:'',details:''};
  openForm(id?'Editar compromisso':'Novo compromisso',field('Título','title',a.title,'text','required maxlength="500"')+`<div class="form-grid">${field('Data','date',a.date,'date','required min="0001-01-01" max="9999-12-31"')}${field('Horário (opcional)','time',a.time,'time')}</div>`+field('Local (opcional)','location',a.location,'text','maxlength="500"')+textfield('Observação (opcional)','details',a.details,'maxlength="200000"'),f=>{
    if(!validLocalDate(f.date))throw new Error('Escolha uma data válida.');
    commitDay(s=>{const next={...a,...f,title:f.title.trim()},i=s.appointments.findIndex(x=>x.id===a.id);if(i<0)s.appointments.push(next);else s.appointments[i]=next;});toast(f.date===today()?'Compromisso salvo.':'Compromisso salvo para '+dateLabel(f.date)+'.');
  },id?()=>{confirmAction('Excluir compromisso?',`Excluir “${e(a.title)}”?`,()=>commitDay(s=>{s.appointments=s.appointments.filter(x=>x.id!==id);}), 'Excluir');}:null);
}
function appointmentList(){
  openForm('Seus compromissos',`<p class="muted">A home mostra apenas o dia atual. Aqui você pode editar compromissos de qualquer data.</p><div class="appointment-manager">${[...state.appointments].sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99').localeCompare(b.time||'99')).map(a=>button(`<span>${e(a.title)}</span><small>${dateLabel(a.date)} de ${a.date.slice(0,4)}${a.time?' · '+a.time:' · Sem horário'}</small>`,'edit-appointment',`data-id="${a.id}"`,'quiet')).join('')||'<p>Nenhum compromisso registrado.</p>'}</div>`,()=>true,null,'Fechar');
}
function dayColumnsForm(){
  openForm('Conclusão no Quadro',`<p>Escolha a coluna que representa atividades concluídas e a coluna para reabri-las quando não houver uma coluna anterior. Nenhuma atividade será movida ao alterar esta escolha.</p>${select('Coluna de conclusão','completionColumnId',options(state.columns,state.dayPlanning.completionColumnId,'Sem associação'))}${select('Coluna para reabrir','reopenColumnId',options(state.columns,state.dayPlanning.reopenColumnId,'Escolher depois'))}`,f=>{
    if(f.completionColumnId&&(!f.reopenColumnId||f.completionColumnId===f.reopenColumnId))throw new Error('Escolha duas colunas diferentes para concluir e reabrir.');
    commitDay(s=>{s.dayPlanning=f;});
  });
}
function selectDayTask(){
  const candidates=state.tasks.filter(t=>t.plannedDate!==today());
  openForm('Trazer do Quadro',`<p>A atividade continua no Quadro, com seu prazo original. Uma programação anterior será substituída pela data de hoje.</p>${select('Atividade','taskId',options(candidates.map(t=>({...t,title:t.title+(t.plannedDate?' · planejada em '+dateLabel(t.plannedDate):'')})),'','Escolha uma atividade'))}`,f=>{
    if(!f.taskId)throw new Error('Escolha uma atividade do Quadro.');
    commitDay(s=>{s.tasks.find(t=>t.id===f.taskId).plannedDate=today();});
  },null,'Trazer para hoje');
}
function toggleDayTask(id){
  const p=state.dayPlanning;if(!p.completionColumnId||!p.reopenColumnId){dayColumnsForm();return;}
  try{commitDay(s=>{const t=s.tasks.find(t=>t.id===id);if(!t)return;movePlannedTask(s,id,t.columnId===p.completionColumnId?(s.columns.some(c=>c.id===t.previousColumnId)&&t.previousColumnId!==p.completionColumnId?t.previousColumnId:p.reopenColumnId):p.completionColumnId);});toast('Atividade atualizada no Quadro.');}catch(err){toast(err.message,'error');}
}
function homeToday(){
  const appointments=dayAppointments(state),tasks=state.tasks.filter(t=>t.plannedDate===today());
  return `<section class="home-today" aria-labelledby="today-title"><div class="today-heading"><h2 id="today-title">Hoje</h2></div><div class="today-columns">
  <section class="day-appointments" aria-labelledby="appointments-title"><div class="day-section-head"><h3 id="appointments-title">${icon('calendar')}Compromissos</h3><details class="day-menu"><summary aria-label="Opções de compromissos">${icon('more')}</summary><div>${button(icon('plus')+' Compromisso','new-appointment','','quiet')}${button('Ver todos','all-appointments','','quiet')}</div></details></div><div class="day-list">${appointments.map((a,i)=>`<button type="button" class="appointment-row ${i===0?'first':''}" data-action="edit-appointment" data-id="${a.id}" aria-label="Editar compromisso: ${e(a.title)}, ${a.time||'sem horário'}"><span class="appointment-time">${a.time||'Sem hora'}</span><span><strong>${e(a.title)}</strong>${a.location||a.details?`<small>${e(a.location||a.details)}</small>`:''}</span></button>`).join('')||'<p class="day-empty">Um dia com espaço.<br>Adicione um compromisso se precisar.</p>'+button('Adicionar compromisso','new-appointment','','quiet')}</div></section>
  <section class="day-tasks" aria-labelledby="day-tasks-title"><h3 id="day-tasks-title">${icon('circleCheck')}Para hoje</h3><div class="day-list">${tasks.map(t=>{const done=t.columnId===state.dayPlanning.completionColumnId;return `<div class="day-task ${done?'is-done':''}"><button type="button" role="checkbox" aria-checked="${done}" aria-label="${e(t.title)}" class="day-check" data-action="toggle-day-task" data-id="${t.id}">${done?icon('check'):''}</button><button class="day-task-title" type="button" data-action="edit-task" data-id="${t.id}">${e(t.title)}</button></div>`;}).join('')||'<p class="day-empty">O dia não precisa vir cheio.<br>Escolha o que faz sentido agora.</p>'}</div><div class="day-actions">${button(icon('plus')+' Adicionar tarefa','new-day-task','','quiet')}<details class="day-menu"><summary aria-label="Opções das atividades de hoje">${icon('more')}</summary><div>${button('Trazer do Quadro','select-day-task','','quiet')}${button('Configurar conclusão','day-columns','','quiet day-config')}</div></details></div></section>
  <section class="day-idea" aria-labelledby="day-idea-title"><h3 id="day-idea-title">${icon('leaf')}Uma ideia para guardar</h3><form id="home-idea-form"><label class="sr-only" for="home-idea">Uma ideia para guardar</label><textarea id="home-idea" name="body" maxlength="200000" placeholder="Registre aqui uma ideia, reflexão ou lembrete rápido…" aria-describedby="idea-save-status">${e(state.quickIdeaDraft)}</textarea><div class="idea-save-row"><span id="idea-save-status" role="status">${state.quickIdeaDraft?(unsaved?'Rascunho ainda não salvo.':'Rascunho guardado.'):'Salve em Anotações, no seu tempo.'}</span><button type="submit" class="btn quiet">Guardar ideia ${icon('arrow')}</button></div></form></section>
  </div></section>`;
}
function saveQuickIdea(body,title='Uma ideia solta'){
  if(!body.trim())throw new Error('Escreva uma ideia antes de guardar.');
  commitDay(s=>{s.notes.push({id:uid(),title,body:body.trim(),kind:'text',category:'Anotação',areaId:'',bookId:'',materialId:'',page:'',stickies:[],updatedAt:new Date().toISOString()});s.quickIdeaDraft='';});
  toast('Ideia guardada em Anotações.','success');
}

function personalTabs(){
  return `<nav class="personal-tabs" aria-label="Meu espaço">${[['home','Visão geral'],['board','Quadro de atividades']].map(([key,label])=>`<button type="button" data-view="${key}" class="btn quiet ${view===key?'active':''}" ${view===key?'aria-current="page"':''}>${icon(key)}<span>${label}</span></button>`).join('')}</nav>`;
}
function syncPersonalTabs(){
  const tabs=$('.personal-tabs');
  if(tabs)tabs.classList.toggle('is-stuck',tabs.getBoundingClientRect().top<=0);
}
function personalHeader(){
  const hour=new Date().getHours(),greeting=hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite';
  const name=profileName();
  return `<header class="home-heading"><div><${view==='home'?'h1':'p'} class="personal-greeting">${greeting}${name?', <span class="name-underline">'+e(name)+'.</span>':'.'}</${view==='home'?'h1':'p'}><p>Seu dia, no seu ritmo.</p></div><span class="home-branch" aria-hidden="true"><svg viewBox="0 0 360 190"><defs><linearGradient id="leaf-light"><stop stop-color="#ae794c"/><stop offset="1" stop-color="#49372f"/></linearGradient></defs><path d="M365 180Q255 69 40 67M217 108Q183 54 132 27M140 76Q102 100 77 134" fill="none" stroke="#4c3830" stroke-width="3"/>${[[45,65,-25],[75,66,155],[100,71,-40],[135,78,150],[163,84,-55],[195,97,130],[227,116,-65],[260,137,140],[135,27,190],[168,51,-45],[95,112,150]].map(([x,y,r])=>`<path d="M0 0Q17-25 47-7Q19 7 0 0" transform="translate(${x} ${y}) rotate(${r})" fill="url(#leaf-light)" stroke="#9e704a" stroke-width=".5"/>`).join('')}</svg></span></header>${personalTabs()}`;
}

function home(){
  const personalNotes=state.notes.filter(n=>!n.bookId).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  const recentNotes=personalNotes.slice(0,3);
  const activeColumn=state.columns.find(c=>/andamento/i.test(c.name))||state.columns[1];
  const activeTasks=state.tasks.filter(t=>t.columnId===activeColumn?.id&&t.columnId!==completedColumn()?.id).slice(0,3);
  const last=[...state.sessions].reverse().filter(s=>!s.bookId).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const hasTimer=!state.timer.bookId&&(state.timer.running||state.timer.elapsedMs>0||state.timer.pause.startedAt!==null);
  const resumeNote=recentNotes[0];
  const areaId=hasTimer?state.timer.areaId:last?last.areaId:resumeNote?noteStudyAreaIds(state,resumeNote)[0]:'';
  const area=state.areas.find(a=>a.id===areaId);
  const material=state.materials.find(m=>m.areaId===area?.id);
  const idea=personalNotes.find(n=>n.kind==='text'&&n.body.trim());
  const resumeTitle=hasTimer?(area?.name||'Sua sessão de estudo'):(last||recentNotes.length?'Seu próximo estudo':'Seu primeiro estudo');
  const resumeText=hasTimer?timerFinished(state.timer)?'Tempo programado concluído':`Sessão ${state.timer.running?'em andamento':'pausada'}`:last?.next||last?.summary||(!last&&resumeNote?.title)||material?.title||'Escolha um assunto para começar.';
  return `
  ${homeToday()}
  <section class="resume-study cozy-resume" aria-labelledby="resume-title"><div class="row"><p class="eyebrow">${hasTimer||last||recentNotes.length?'De onde você parou':'Comece por aqui'}</p></div><div class="resume-horizontal"><span class="resume-icon" aria-hidden="true">&lt;/&gt;</span><div class="resume-copy"><p class="resume-subject">${e(area?divisionFor(area)+' · '+area.name:'Seu acervo')}</p><h2 id="resume-title">${e(resumeTitle)}</h2><p class="resume-description">${e(resumeText)}</p><div class="resume-context">${hasTimer?`<span class="resume-live"><span class="small-status-dot"></span>${timerFinished(state.timer)?'Concluída':state.timer.running?'Em andamento':'Em pausa'}</span><span class="resume-elapsed" data-clock>${clock(timerElapsed(state.timer))}</span>`:last?`<span>Última sessão: ${dateLabel(last.date)}</span><span>${minutesLabel(last.minutes)} registrados</span>`:`<span>${area?'Referências e anotações reunidas neste assunto.':'Explore assuntos e reúna seus materiais, no seu tempo.'}</span>`}</div></div><div class="resume-actions">${hasTimer?go('Voltar à sessão '+icon('arrow'),'sessions','quiet resume-primary'):!last&&resumeNote?button('Retomar anotação '+icon('arrow'),'open-note',`data-id="${resumeNote.id}"`,'quiet resume-primary'):area?button('Continuar estudo '+icon('arrow'),'filter-area',`data-id="${area.id}"`,'quiet resume-primary'):last?go('Ver última sessão '+icon('arrow'),'sessions','quiet resume-primary'):go('Explorar estudos '+icon('arrow'),'areas','quiet resume-primary')}${go('Ver estudos','areas','quiet')}</div></div></section>
  <section class="home-daily-reflection" aria-labelledby="daily-reflection-title"><h2 id="daily-reflection-title">Reflexão do dia</h2><p>${e(dailyReflection(today()))}</p></section>
  <nav class="home-subjects" aria-label="Seus assuntos de estudo">${divisionNames().map((name,i)=>button(`<span class="topic-dot topic-${i%3}" aria-hidden="true"></span>${e(name==='Outros'?'Outros assuntos':name)}`,'home-division',`data-division="${e(name)}"`,'quiet')).join('')}${button(icon('plus')+' Assunto','new-area','','quiet add-subject')}</nav>
  <div class="home-editorial home-secondary"><div class="home-main-column"><section class="recent-notes" aria-labelledby="recent-title"><div class="row"><h2 id="recent-title">Anotações recentes</h2><div class="button-row">${area?button('Deste estudo','area-notes',`data-id="${area.id}"`,'quiet'):''}${go('Ver todas ↗','notes','quiet')}</div></div>${recentNotes.length?`<div class="editorial-note-list">${recentNotes.map(n=>{const d=new Date(n.updatedAt),valid=Number.isFinite(d.getTime());return `<button type="button" class="editorial-note-row" data-action="open-note" data-id="${n.id}"><span class="note-date">${valid?`<span>${d.getDate()}</span><small>${new Intl.DateTimeFormat('pt-BR',{month:'short'}).format(d).replace('.','')}</small>`:'—'}</span><span class="note-preview"><strong>${e(n.title)}</strong><span>${e((n.kind==='canvas'?n.stickies.map(p=>p.text).join(' · '):n.body).slice(0,180)||'Abra para continuar escrevendo.')}</span></span><span class="note-context">${e(n.areaId?areaName(n.areaId)+' · ':'')}${n.kind==='canvas'?quantity(n.stickies.length,'ideia'):e(n.category)}</span>${icon('arrow')}</button>`;}).join('')}</div>`:`<div class="editorial-empty"><p>Suas próximas ideias começam aqui.</p>${button('Escrever uma anotação '+icon('arrow'),'new-note','','quiet')}</div>`}</section></div>
  <aside class="home-side-column"><section class="loose-idea" aria-labelledby="idea-title"><div class="row"><h2 id="idea-title">Uma ideia solta</h2>${button(icon('plus'),'quick-note','aria-label="Guardar uma ideia rápida" title="Guardar uma ideia rápida"','quiet icon-button')}</div>${idea?`<button type="button" class="idea-paper" data-action="open-note" data-id="${idea.id}"><span>${e(idea.body.slice(0,240))}${idea.body.length>240?'…':''}</span><small>${e(idea.title)} ↗</small></button>`:`<button type="button" class="idea-paper idea-paper-empty" data-action="quick-note"><span>Uma pergunta, um pensamento, algo para guardar.</span><small>Escrever uma ideia ${icon('arrow')}</small></button>`}</section>
  <section class="ongoing-tasks" aria-labelledby="ongoing-title"><div class="row"><h2 id="ongoing-title">Em andamento</h2>${go(icon('arrow'),'board','quiet icon-button').replace('data-view="board"','data-view="board" aria-label="Ver quadro"')}</div>${activeTasks.length?activeTasks.map(t=>`<div class="ongoing-task">${completedColumn()?button('','complete-task',`data-id="${t.id}" aria-label="Concluir ${e(t.title)}" title="Mover para ${e(completedColumn().name)}"`,'task-checkbox'):''}<button type="button" class="ongoing-task-copy" data-action="edit-task" data-id="${t.id}"><strong>${e(t.title)}</strong><small>${e(t.areaId?areaName(t.areaId)+' · ':'')}${e(t.kind)}</small></button></div>`).join(''):`<div class="editorial-empty"><p>Nenhuma atividade em andamento.</p>${button('Nova atividade '+icon('plus'),'new-task','','quiet')}</div>`}</section></aside></div>`;
}
function quickNoteForm(){
  openForm('Uma ideia solta',field('Título','title','Uma ideia solta','text','required maxlength="500"')+textfield('O que você quer guardar?','body',state.quickIdeaDraft,'required maxlength="200000" placeholder="Escreva com suas próprias palavras…"'),f=>{
    if(!f.body.trim())throw new Error('Escreva uma ideia antes de guardar.');
    saveQuickIdea(f.body,f.title.trim()||'Uma ideia solta');return true;
  },null,'Guardar ideia');
}

let studyCollapsed=divisionNames().slice(1).map(name=>JSON.stringify(['division',name]));
try{const stored=JSON.parse(localStorage.getItem('hub-lc:study-collapsed')||'null');if(Array.isArray(stored))studyCollapsed=stored.filter(x=>typeof x==='string');}catch{}
// Keep one area expanded when restoring preferences from the previous catalogue.
divisionNames().filter(name=>!studyCollapsed.includes(JSON.stringify(['division',name]))).slice(1).forEach(name=>studyCollapsed.push(JSON.stringify(['division',name])));
const foldKey=parts=>JSON.stringify(parts);
const studySectionCollapsed=new Set();
const studyTypes=[['references','Referências','Fontes para aprofundar este assunto','areas'],['documents','Documentos','Arquivos reunidos para o seu estudo','file'],['discoveries','Links e vídeos','Conteúdos conectados ao seu estudo','link'],['notes','Anotações','Ideias, perguntas e reflexões','notes']];
const studySearch=(id,attribute,value,placeholder,label)=>`<div class="study-search-field">${icon('search')}<label class="sr-only" for="${id}">${e(label)}</label><input id="${id}" ${attribute} type="search" value="${e(value)}" placeholder="${e(placeholder)}"></div>`;
function subgroupForm(division,name=''){
  openForm(name?'Editar grupo':'Novo grupo',field('Nome do grupo','name',name,'text','required maxlength="100"')+`<p class="note-status">Área: ${e(division)}. Escolha este grupo ao criar ou editar um assunto.</p>`,f=>{
    const next=f.name.trim();
    if(!next)throw new Error('Informe o nome do grupo.');
    if(next!==name&&state.studyGroups.some(g=>g.division===division&&g.name.toLocaleLowerCase('pt-BR')===next.toLocaleLowerCase('pt-BR')))throw new Error('Já existe um grupo com este nome nesta área.');
    for(const a of state.areas)if(divisionFor(a)===division&&subgroupFor(a)===name&&name)a.subgroup=next;
    state.studyGroups=state.studyGroups.filter(g=>g.division!==division||g.name!==name);
    state.studyGroups.push({division,name:next});save();render();return true;
  },name?()=>confirmAction('Excluir grupo?', 'Os assuntos serão mantidos sem este grupo.',()=>{
    for(const a of state.areas)if(divisionFor(a)===division&&subgroupFor(a)===name)a.subgroup='';
    state.studyGroups=state.studyGroups.filter(g=>g.division!==division||g.name!==name);save();render();
  },'Excluir'):null);
}
function closeStudyPanel(returnFocus=false){
  clearTimeout(studyOpenTimer);clearTimeout(studyCloseTimer);studyPanelPinned=false;
  const panel=$('#study-subject-panel'),trigger=$('[data-action=study-switch]');
  if(panel?.open)panel.close();trigger?.setAttribute('aria-expanded','false');
  if(returnFocus)trigger?.focus({preventScroll:true});
}
function openStudyPanel(pinned=false){
  const panel=$('#study-subject-panel');if(!panel||dialog.open)return;
  clearTimeout(studyOpenTimer);clearTimeout(studyCloseTimer);studyPanelPinned ||= pinned;
  const modal=matchMedia('(max-width:780px)').matches;if(panel.open&&panel.matches(':modal')!==modal)panel.close();
  if(!panel.open){const selected=state.areas.find(a=>a.id===areaFilter);panelStudyCollapsed=studyCollapsed.filter(key=>!selected||![foldKey(['division',divisionFor(selected)]),foldKey(['group',divisionFor(selected),subgroupFor(selected)])].includes(key));panel.querySelector('.study-panel-items').innerHTML=catalogOrganization(panel.querySelector('[data-panel-search]').value,true);if(modal)panel.showModal();else {const previous=document.activeElement;panel.show();if(!pinned)previous?.focus({preventScroll:true});}}
  positionStudyPanel(panel);
  $('[data-action=study-switch]').setAttribute('aria-expanded','true');
  if(pinned)panel.querySelector('[data-panel-search]').focus({preventScroll:true});
}
function positionStudyPanel(panel){
  panel.style.maxHeight='';panel.style.translate='';panel.style.top='';panel.style.left='';panel.style.right='';
  if(!panel.matches(':modal')){
    panel.style.maxHeight=Math.min(640,innerHeight-32)+'px';
    const anchor=$('[data-action=study-switch]').getBoundingClientRect(),bounds=panel.getBoundingClientRect();
    panel.style.right='auto';panel.style.left=Math.max(16,Math.min(anchor.right-bounds.width,innerWidth-bounds.width-16))+'px';
    const below=anchor.bottom+8;
    panel.style.top=(below+bounds.height<=innerHeight-16?below:Math.max(16,Math.min(anchor.top-bounds.height-8,innerHeight-bounds.height-16)))+'px';
  }
}
function updateStudyPanel(){
  const panel=$('#study-subject-panel');if(!panel)return;
  const focused=focusSnapshot(),top=panel.querySelector('.study-panel-items').scrollTop;
  panel.querySelector('.study-panel-items').innerHTML=catalogOrganization(panel.querySelector('[data-panel-search]').value,true);
  panel.querySelector('.study-panel-items').scrollTop=top;positionStudyPanel(panel);restoreFocus(focused);
}
function initStudySwitcher(){
  const wrap=$('[data-study-switch]'),panel=$('#study-subject-panel');if(!wrap)return;
  wrap.addEventListener('pointerenter',event=>{clearTimeout(studyCloseTimer);if(event.pointerType==='mouse'&&matchMedia('(hover:hover) and (min-width:781px)').matches&&!panel.open)studyOpenTimer=setTimeout(()=>openStudyPanel(),200);});
  wrap.addEventListener('pointerleave',()=>{clearTimeout(studyOpenTimer);if(!studyPanelPinned)studyCloseTimer=setTimeout(()=>{if(wrap.isConnected&&!studyPanelPinned&&!wrap.contains(document.activeElement))closeStudyPanel();},260);});
  wrap.addEventListener('focusout',()=>{if(!studyPanelPinned)studyCloseTimer=setTimeout(()=>{if(wrap.isConnected&&!studyPanelPinned&&!wrap.contains(document.activeElement)&&!wrap.matches(':hover'))closeStudyPanel();},260);});
  panel.addEventListener('cancel',event=>{event.preventDefault();closeStudyPanel(true);});
}
function studyLinkForm(){
  openForm('Adicionar link ou vídeo',field('Link','url','','url','required maxlength="4000" placeholder="https://…"')+field('Título (opcional)','title','','text','maxlength="500"')+select('Assunto (opcional)','areaId',areaOptions(areaFilter,'Organizar depois'))+textfield('Primeira ideia (opcional)','description','','maxlength="200000"'),f=>{
    const candidate=makeDiscovery(f.url,f.title,f.description),existing=state.discoveries.find(d=>d.url===candidate.url);
    const d=existing||candidate;if(f.areaId&&!d.areaIds.includes(f.areaId))d.areaIds.push(f.areaId);
    if(!existing)state.discoveries.push(d);rememberStudyOrigin();selectedDiscovery=d.id;view='discoveries';query='';save();render();return true;
  },null,'Salvar link');
}
function studyUploadForm(){
  openForm('Adicionar arquivos',select('Assunto dos arquivos (opcional)','areaId',areaOptions(areaFilter,'Organizar depois'))+'<p class="note-status">Escolha os arquivos na próxima etapa. Os originais serão preservados neste navegador e no backup completo.</p>',f=>{
    const input=$('#pdf-file');input.dataset.studyArea=f.areaId;input.dataset.studyOrigin=view==='areas'?studyRoute():'';input.click();return true;
  },null,'Escolher arquivos');
}
function catalogOrganization(search='',panel=false){
  const matches=studySubjects(state,search),names=divisionNames(),counts=studySubjectCounts(state);
  if(!panel&&!search)names.sort((a,b)=>Number(studyCollapsed.includes(foldKey(['division',a])))-Number(studyCollapsed.includes(foldKey(['division',b]))));
  const row=a=>`<a class="study-subject ${a.id===areaFilter&&view==='areas'?'active':''}" href="#areas/${encodeURIComponent(a.id)}" data-action="filter-area" data-id="${e(a.id)}" ${a.id===areaFilter&&view==='areas'?'aria-current="page"':''}><span><strong>${e(a.name)}</strong>${search?`<small>${e(divisionFor(a))}${subgroupFor(a)?' / '+e(subgroupFor(a)):''}</small>`:''}</span><span class="subject-count">${a.id===areaFilter&&panel?`<span class="sr-only">Assunto atual</span>${icon('check')}`:''}<span>${counts.get(a.id)||0}<span class="sr-only"> materiais</span></span>${icon('next')}</span></a>`;
  if(!matches.length&&search)return empty('Nenhum assunto encontrado','Tente outro nome, área ou grupo.');
  if(!names.length)return empty('Seu próximo assunto começa aqui','Crie um assunto para reunir seus materiais.');
  return names.map((name,index)=>{
    const subjects=matches.filter(a=>divisionFor(a)===name);if(search&&!subjects.length)return '';
    const groups=[...new Set([...state.studyGroups.filter(g=>g.division===name).map(g=>g.name),...subjects.map(subgroupFor).filter(Boolean)])];
    const hidden=parts=>search?'':(panel?panelStudyCollapsed:studyCollapsed).includes(foldKey(parts))?'hidden':'';
    const contentId=(groupIndex='area')=>`${panel?'panel':'catalog'}-${index}-${groupIndex}`;
    const fold=(parts,label,id)=>search?'':button(icon('chevron'),'toggle-study-group',`data-fold="${e(foldKey(parts))}" aria-label="${hidden(parts)?'Expandir':'Recolher'} ${e(label)}" aria-expanded="${!hidden(parts)}" aria-controls="${id}"`,'quiet study-fold');
    const ungrouped=subjects.filter(a=>!subgroupFor(a));
    return `<section class="catalog-area subject-group ${hidden(['division',name])?'is-collapsed':'is-expanded'}"><div class="catalog-area-head">${!panel?`<span class="catalog-area-icon">${icon('folder')}</span>`:''}<div class="catalog-area-title"><h2>${e(name==='Outros'?'Sem área':name)}</h2>${!panel?`<p>${quantity(subjects.length,'assunto')} · ${quantity(studyRecords(state,{scope:'division',id:name}).length,'material','materiais')}</p>`:''}</div>${!panel&&name!=='Outros'?button(icon('more'),'rename-collection',`data-division="${e(name)}" aria-label="Gerenciar área ${e(name)}"`,'quiet icon-button'):''}${fold(['division',name],name,contentId())}</div><div id="${contentId()}" class="catalog-area-content" ${hidden(['division',name])}><div class="catalog-groups">${groups.map((group,groupIndex)=>{
      const list=subjects.filter(a=>subgroupFor(a)===group);if(search&&!list.length)return '';
      return `<section class="catalog-group subject-subgroup"><div class="catalog-group-head"><h3>${e(group)}</h3>${!panel?button(icon('more'),'edit-subgroup',`data-division="${e(name)}" data-group="${e(group)}" aria-label="Gerenciar grupo ${e(group)}"`,'quiet icon-button'):''}${fold(['group',name,group],group,contentId(groupIndex))}</div><div id="${contentId(groupIndex)}" class="catalog-subjects" ${hidden(['group',name,group])}>${list.map(row).join('')||'<p class="note-status">Nenhum assunto neste grupo.</p>'}</div></section>`;
    }).join('')}</div>${ungrouped.length?`<section class="catalog-group catalog-ungrouped"><h3>Assuntos${groups.length?' sem grupo':''}</h3><div class="catalog-subjects">${ungrouped.map(row).join('')}</div></section>`:''}${!panel&&!search?`<footer class="catalog-area-footer"><span>${ungrouped.length?quantity(ungrouped.length,'assunto sem grupo','assuntos sem grupo'):'Todos os assuntos organizados em grupos'}</span>${button(icon('plus')+' Grupo','new-subgroup',`data-division="${e(name)}" aria-label="Novo grupo em ${e(name)}"`,'quiet')}</footer>`:''}</div></section>`;
  }).join('');
}
function studySwitcher(){return `<div class="study-switch" data-study-switch>${button('Trocar assunto '+icon('chevron'),'study-switch','aria-expanded="false" aria-controls="study-subject-panel" aria-haspopup="dialog"','study-switch-trigger')}<dialog id="study-subject-panel" class="study-subject-panel" aria-labelledby="study-panel-title"><header><h2 id="study-panel-title">Trocar assunto</h2>${button('×','study-panel-close','aria-label="Fechar assuntos"','quiet')}</header>${studySearch('study-panel-search','data-panel-search','','Buscar assunto…','Buscar assunto no painel')}<div class="study-panel-items">${catalogOrganization('',true)}</div>${button('Ver todos os assuntos '+icon('external'),'study-catalog','','quiet study-panel-all')}</dialog></div>`;}
function studyMaterialRow({kind,item:m,suggested}){
  const labels={references:'Referência',documents:'Documento',discoveries:m.kind||'Link ou vídeo',notes:m.kind==='canvas'?'Mural':'Anotação'};
  const cls={references:'material-card',documents:'document-card',discoveries:'discovery-card',notes:'study-note'};
  const edits={references:'edit-material',documents:'edit-document',discoveries:'edit-discovery',notes:'edit-note'};
  let actions='';
  const source=m.url?`<a class="btn quiet" href="${e(safeUrl(m.url))}" target="_blank" rel="noopener noreferrer">${icon('external')} Abrir fonte<span class="sr-only"> (nova aba)</span></a>`:'';
  if(kind==='references')actions=source+button(icon('notes')+' Anotar','material-note',`data-id="${m.id}"`,'quiet');
  if(kind==='documents')actions=button('Abrir documento '+icon('arrow'),'open-document',`data-id="${m.id}"`,'quiet')+button(icon('notes')+' Anotar','document-note',`data-id="${m.id}"`,'quiet');
  if(kind==='discoveries')actions=suggested?button(icon('link')+' Revisar vínculo','review-study-link',`data-id="${m.id}" data-area="${e(areaFilter)}"`,'quiet'):source+button('Ver estudo','open-discovery',`data-id="${m.id}"`,'quiet')+button(icon('notes')+' Anotar','discovery-note',`data-id="${m.id}"`,'quiet');
  if(kind==='notes')actions=button('Abrir '+(m.kind==='canvas'?'mural':'anotação')+' '+icon('arrow'),'open-note',`data-id="${m.id}"`,'quiet');
  const text=kind==='notes'?m.body||(m.stickies||[]).map(p=>p.text).join(' · '):m.description;
  return `<article class="study-material ${cls[kind]} ${suggested?'is-suggested':''}" data-material-kind="${kind}"><div class="study-material-top"><span class="study-material-type">${labels[kind]}</span><details class="study-material-menu"><summary class="btn quiet icon-button" aria-label="Ações de ${e(m.title)}">${icon('more')}</summary><div>${button('Editar',edits[kind],`data-id="${m.id}"`,'quiet')}${kind==='discoveries'?button('Abrir estudo','open-discovery',`data-id="${m.id}"`,'quiet'):''}</div></details></div><div class="study-material-body"><h3>${e(m.title)}</h3>${kind==='documents'?`<small class="muted document-filename">${e(m.fileName)} · ${e(documentFormat(m).extension.toUpperCase())}</small>`:''}${text?`<p class="discovery-excerpt">${e(text.slice(0,500))}</p>`:''}${suggested?`<p class="study-suggestion">${badge('Vínculo sugerido',false,'info')} <span>Confira a conexão antes de vincular.</span></p>`:''}</div><div class="study-material-actions">${actions}</div></article>`;
}
function studyMaterialSections(rows){
  return studyTypes.map(([kind,label,description,symbol])=>{
    const items=rows.filter(row=>row.kind===kind);if(!items.length)return '';
    const key=studyRoute()+':'+kind,collapsed=studySectionCollapsed.has(key),id='study-section-'+kind;
    return `<section class="study-material-section" aria-labelledby="${id}-title"><header class="study-material-section-head"><span class="study-section-symbol">${icon(symbol)}</span><div><h2 id="${id}-title">${label} <span class="study-section-count">${items.length}<span class="sr-only"> materiais</span></span></h2><p>${description}</p></div>${button(icon('chevron'),'study-section-toggle',`data-key="${e(key)}" aria-label="${collapsed?'Expandir':'Recolher'} ${label}" aria-expanded="${!collapsed}" aria-controls="${id}"`,'quiet study-fold')}</header><div id="${id}" class="study-material-grid" ${collapsed?'hidden':''}>${items.map(studyMaterialRow).join('')}</div></section>`;
  }).join('');
}
function reviewStudyLink(id,areaId){
  const d=state.discoveries.find(item=>item.id===id),connections=connectionsFor(d);
  const suggestions=connections.suggested.filter(({area})=>!areaId||area.id===areaId);
  openForm('Revisar vínculo',`<p class="eyebrow">Vínculo sugerido</p><h3>${e(d.title)}</h3>${d.description?`<p class="text-block section-gap">${e(d.description)}</p>`:''}<a class="btn quiet section-gap" href="${e(safeUrl(d.url))}" target="_blank" rel="noopener noreferrer">${icon('external')} Abrir fonte (nova aba)</a><p class="note-status">A sugestão ainda não faz parte dos vínculos deste material. Confira o contexto e escolha o assunto que faz sentido.</p>${select('Assunto sugerido','areaId',suggestions.map(({area})=>`<option value="${e(area.id)}">${e(divisionFor(area))} / ${e(area.name)}</option>`).join(''))}${suggestions.map(({area,reason})=>`<p class="note-status"><strong>${e(area.name)}:</strong> ${e(reason)}</p>`).join('')}`,f=>{
    if(!suggestions.some(({area})=>area.id===f.areaId))throw new Error('Escolha um assunto sugerido.');
    if(!d.areaIds.includes(f.areaId))d.areaIds.push(f.areaId);d.updatedAt=new Date().toISOString();save();render();return true;
  },null,'Vincular assunto');
}
function areas(){
  if(studyScope==='catalog')return `<section class="study-catalog" data-study-context="#areas">${pageHead('Estudos','O que vamos estudar?',button(icon('plus')+' Novo assunto','new-area','','primary'),'Seu universo de ideias')}<nav class="catalog-secondary" aria-label="Outros caminhos de estudo">${go(icon('link')+' Links e vídeos '+icon('external'),'discoveries','quiet')}${button(icon('grid')+' Todo o acervo '+icon('external'),'study-all','','quiet')}</nav><div class="catalog-search-row">${studySearch('catalog-search','data-catalog-search',catalogQuery,'Buscar assunto, área ou grupo…','Buscar assunto no catálogo')}</div><p class="note-status">Escolha um assunto para abrir seu acervo.</p><div data-catalog-results>${catalogOrganization(catalogQuery)}</div></section>`;
  const selected=state.areas.find(a=>a.id===areaFilter);
  if(selected)divisionFilter=divisionFor(selected);
  const title=selected?.name||(studyScope==='unassigned'?'Sem assunto':studyScope==='division'?divisionFilter:'Todo o acervo');
  const scope=selected?'area':studyScope==='division'?'division':studyScope;
  const rows=studyRecords(state,{scope,id:selected?.id||divisionFilter,query});
  const kinds=[['all','Tudo'],...studyTypes.map(([kind,label])=>[kind,label])];
  const filtered=rows.filter(r=>studyKind==='all'||r.kind===studyKind);
  return `<section class="study-content" data-study-context="${e(studyRoute())}"><nav class="study-breadcrumb" aria-label="Caminho">${button('Estudos','study-catalog','','quiet')}${selected?`<span aria-hidden="true">/</span>${button(e(divisionFor(selected)),'study-catalog-context',`data-division="${e(divisionFor(selected))}"`,'quiet')}${subgroupFor(selected)?`<span aria-hidden="true">/</span>${button(e(subgroupFor(selected)),'study-catalog-context',`data-division="${e(divisionFor(selected))}" data-group="${e(subgroupFor(selected))}"`,'quiet')}`:''}`:''}<span aria-hidden="true">/</span><span aria-current="page">${e(title)}</span></nav><header class="study-heading"><div><h1>${e(title)}</h1><p class="tagline">${e(selected?.description||(selected?`Seus materiais sobre ${title}, reunidos em um só lugar.`:studyScope==='unassigned'?'Materiais que você pode organizar depois.':'Suas fontes, arquivos e ideias reunidos.'))}</p></div><div class="study-heading-actions">${studySwitcher()}<details class="add-study"><summary class="btn primary">${icon('plus')} Adicionar material</summary><div class="add-study-menu">${button('Referência ou conteúdo','new-material','','quiet')}${button('Arquivos','study-upload','','quiet')}${button('Link ou vídeo','study-new-link','','quiet')}${button('Anotação','new-note','','quiet')}${button('Mural','new-canvas','','quiet')}</div></details><details class="study-secondary-actions"><summary class="btn quiet icon-button" aria-label="Ações do estudo">${icon('more')}</summary><div>${selected?button('Editar assunto','edit-area',`data-id="${selected.id}"`,'quiet'):''}${button('Exportar MD','export-md','','quiet')}</div></details></div></header>${studyScope==='all'?`<nav class="study-global-links" aria-label="Acervos globais">${go('Todos os documentos','documents','quiet')}${go('Todos os links e vídeos','discoveries','quiet')}${button('Sem assunto','study-unassigned','','quiet')}</nav>`:''}<div class="filters study-search">${studySearch('query','data-query',query,`Buscar em ${title}…`,`Buscar em ${title}`)}${query||studyKind!=='all'?button('Limpar filtros','clear-filters','','quiet'):''}</div><div class="study-kinds" role="group" aria-label="Tipo de material">${kinds.map(([kind,label])=>button(`${label} <span>${rows.filter(r=>kind==='all'||r.kind===kind).length}</span>`,'study-kind',`data-kind="${kind}" aria-pressed="${studyKind===kind}"`,studyKind===kind?'active':'quiet')).join('')}</div><div class="study-materials">${filtered.length?studyMaterialSections(filtered):empty(query||studyKind!=='all'?'Nenhum material neste filtro':'Seu acervo neste assunto',query||studyKind!=='all'?'Tente outra busca ou limpe os filtros. Seus materiais continuam guardados.':'Adicione uma referência, um arquivo, um link ou uma anotação.','')}</div></section>`;
}
function collectionForm(name){
  openForm('Editar área',field('Nome da área','name',name,'text','required maxlength="100"')+'<p class="note-status">Os assuntos e todos os vínculos serão preservados. Um nome já existente reúne os assuntos na mesma área.</p>',f=>{const next=f.name.trim();if(!next||next.toLocaleLowerCase('pt-BR')==='outros')throw new Error('Informe o nome da área.');for(const a of state.areas)if(divisionFor(a)===name){a.subgroup=subgroupFor(a);a.division=next;}for(const g of state.studyGroups)if(g.division===name)g.division=next;divisionFilter=next;save();render();return true;},()=>deleteStudyDivision(name));
}
function deleteStudyDivision(name){
  const subjects=state.areas.filter(a=>divisionFor(a)===name),destinations=divisionNames().filter(value=>value!==name&&value!=='Outros');
  openForm('Excluir área de estudo',`<p class="text-block">Excluir a área “${e(name)}”? Ela contém ${quantity(subjects.length,'assunto')}.</p><p class="note-status">Materiais, arquivos, anotações, livros, atividades e sessões serão preservados. Escolha o que fazer com os assuntos desta área.</p><label class="field section-gap"><span>Destino dos assuntos (obrigatório)</span><select name="destination" required><option value="">Selecione uma opção</option>${destinations.map((value,index)=>`<option value="move:${index}">Mover para ${e(value)}</option>`).join('')}<option value="delete">Excluir também os assuntos e remover seus vínculos</option></select></label>`,f=>{
    if(f.destination==='delete')removeStudySubjects(subjects.map(a=>a.id));
    else{
      const destination=destinations.find((value,index)=>f.destination===`move:${index}`);
      if(!destination)throw new Error('Escolha o destino dos assuntos.');
      for(const a of subjects){a.subgroup=subgroupFor(a);a.division=destination;}
      for(const g of state.studyGroups)if(g.division===name)g.division=destination;
    }
    state.studyGroups=state.studyGroups.filter(g=>g.division!==name);
    areaFilter='';divisionFilter='';save();render();return true;
  },null,'Excluir área');
  dialog.querySelector('[type=submit]').classList.add('destructive');
}

function markdownForm(scope='',id=''){
  if(!scope){scope=view==='books'&&selectedBook&&bookTab==='topics'&&selectedNote?'note':view==='books'&&selectedBook?'book':view==='areas'?(studyScope==='unassigned'?'unassigned':areaFilter?'area':divisionFilter?'division':'all'):view==='notes'&&selectedNote?'note':view==='documents'&&selectedDocument?'document':view==='discoveries'&&selectedDiscovery?'discovery':'all';id=scope==='book'?selectedBook:scope==='area'?areaFilter:scope==='division'?divisionFilter:scope==='note'?selectedNote:scope==='document'?selectedDocument:scope==='discovery'?selectedDiscovery:'';}
  const groups=[['all','Todo o acervo',[{id:'',title:'Todos os estudos'}]],['unassigned','Sem assunto',[{id:'',title:'Materiais sem assunto'}]],['area','Assunto',state.areas],['division','Área',divisionNames().map(name=>({id:name,title:name}))],['note','Anotação',state.notes],['document','Documento',state.documents],['discovery','Link ou vídeo',state.discoveries],['book','Livro',state.books]];
  const scopes=groups.map(([kind,label,list])=>`<optgroup label="${label}">${list.map(x=>`<option value="${e(JSON.stringify([kind,x.id]))}" ${scope===kind&&id===x.id?'selected':''}>${e(x.name||x.title)}</option>`).join('')}</optgroup>`).join('');
  openForm('Exportar estudos em Markdown',select('O que exportar','scope',scopes)+select('Conteúdo','detail',choices(['Completo','Síntese dos registros'],'Completo'))+select('Incluir','include',choices(['Acervo e registros','Somente materiais com registros de estudo'],'Acervo e registros'))+`<div class="form-grid">${field('Registros a partir de (opcional)','from','','date')}${field('Até (opcional)','to','','date')}</div><p class="note-status">A síntese reúne trechos dos seus registros e mantém as fontes. Vídeos e arquivos não são transcritos. O arquivo .md pode ser usado em uma IA ou na criação de conteúdos.</p>`,f=>{if(f.from&&f.to&&f.from>f.to)throw new Error('A data inicial deve ser anterior à final.');const [kind,key]=JSON.parse(f.scope),content=studyMarkdown(state,{scope:kind,id:key,detail:f.detail==='Completo'?'full':'summary',recorded:f.include!=='Acervo e registros',from:f.from,to:f.to,date:today()});const blob=new Blob([content],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`hub-lc-estudos-${today()}.md`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Markdown preparado com seus registros e referências.','success');return true;},null,'Baixar .md');
}
const discoveryText=d=>[d.title,d.description,...d.tags,...d.points.map(p=>p.text),...state.notes.filter(n=>n.discoveryId===d.id&&!n.bookId).map(n=>n.title+' '+n.body)].join(' ');
const connectionsFor=d=>discoveryConnections(d,state.areas,state.notes);
function discoveryCard(d,contextAreaIds=[]){
  const c=connectionsFor(d),indirect=contextAreaIds.length&&!c.confirmed.some(a=>contextAreaIds.includes(a.id));
  return `<article class="card discovery-card"><div class="badge-row">${badge(d.kind)}${badge(d.status,true)}${indirect?badge('Possível conexão',false,'info'):''}</div><h3>${e(d.title)}</h3><p class="discovery-source">${e(new URL(d.url).hostname.replace(/^www\./,''))}</p>${d.description?`<p class="muted discovery-excerpt">${e(d.description)}</p>`:''}<div class="badge-row section-gap">${c.confirmed.map(a=>badge(a.name)).join('')}${!c.confirmed.length&&c.suggested.length?badge('Sugestão: '+c.suggested[0].area.name,true):''}${d.tags.slice(0,4).map(t=>badge('#'+t,true)).join('')}</div><p class="count">${quantity(d.points.length,'ponto importante','pontos importantes')} · ${quantity(state.notes.filter(n=>n.discoveryId===d.id&&!n.bookId).length,'anotação','anotações')}</p><div class="card-footer button-row">${button('Abrir descoberta','open-discovery',`data-id="${d.id}"`)}${trash('discoveries',d.id,d.title)}<a class="btn quiet" href="${e(d.url)}" target="_blank" rel="noopener noreferrer">Abrir fonte ↗</a></div></article>`;
}
function discoveryConnectionsPanel(d){
  const c=connectionsFor(d);
  return `<section class="card"><div class="row wrap"><h2>Conexões com temas</h2>${button('Organizar','edit-discovery',`data-id="${d.id}"`,'quiet')}</div><p class="muted">Uma descoberta pode conversar com mais de um assunto.</p>${c.confirmed.length?`<div class="connection-list">${c.confirmed.map(a=>`<div class="connection-item"><div><small>${e(divisionFor(a))}</small><strong>${e(a.name)}</strong></div>${button('Ver área','filter-area',`data-id="${a.id}"`,'quiet')}</div>`).join('')}</div>`:'<p class="note-status">Você ainda não vinculou temas. Pode organizar depois.</p>'}${c.suggested.length?`<div class="card-footer"><p class="eyebrow">Pode ter relação</p><p class="note-status">Sugestões pelo título, palavras-chave e suas anotações. Confirme as que fazem sentido.</p><div class="connection-list">${c.suggested.slice(0,6).map(({area,reason})=>`<div class="connection-item"><div><strong>${e(area.name)}</strong><small>${e(reason)}</small></div>${button('Vincular','link-discovery-area',`data-id="${d.id}" data-area="${area.id}"`,'quiet')}</div>`).join('')}</div></div>`:''}</section>`;
}
function discoveryDetail(d){
  const linkedNotes=state.notes.filter(n=>n.discoveryId===d.id&&!n.bookId),linkedTasks=state.tasks.filter(t=>t.discoveryId===d.id);
  return pageHead(e(d.title),'Guarde o que chamou sua atenção e conecte suas ideias.',`<div class="button-row"><a class="btn primary" href="${e(d.url)}" target="_blank" rel="noopener noreferrer">Abrir fonte ↗</a>${button('Editar','edit-discovery',`data-id="${d.id}"`)}</div>`)+
    `<div class="row wrap discovery-meta">${button('← Todas as descobertas','all-discoveries','','quiet')}<div class="badge-row">${badge(d.kind)}${badge(d.status,true)}${d.tags.map(t=>badge('#'+t,true)).join('')}</div></div>`+
    `<div class="discovery-layout"><div class="discovery-main"><section class="card"><h2>O que chamou minha atenção</h2><label class="sr-only" for="discovery-body">Ideias sobre ${e(d.title)}</label><textarea id="discovery-body" data-discovery-body="${d.id}" maxlength="200000" placeholder="Uma ideia, uma pergunta, algo que quero experimentar…">${e(d.description)}</textarea><p class="note-status" data-discovery-save>${unsaved?'Alterações ainda não salvas':'Seu texto é salvo enquanto você escreve.'}</p></section><section class="card"><div class="row wrap"><h2>Pontos importantes</h2>${button('+ Ponto','new-discovery-point',`data-id="${d.id}"`)}</div><p class="muted">Guarde trechos, ideias e o momento em que aparecem.</p>${d.points.length?`<div class="point-list">${d.points.map(p=>`<article class="discovery-point"><div class="row wrap">${badge(p.position||'Sem marcação',true)}${button('Editar ponto','edit-discovery-point',`data-id="${d.id}" data-point="${p.id}"`,'quiet')}</div><p class="text-block">${e(p.text)}</p>${p.position?`<a class="point-source" href="${e(timestampUrl(d.url,p.position))}" target="_blank" rel="noopener noreferrer">${timestampUrl(d.url,p.position)!==safeUrl(d.url)?'Abrir nesse momento':'Abrir fonte'} ↗</a>`:''}</article>`).join('')}</div>`:'<p class="note-status">Ex.: 08:42 — uma explicação que quero revisitar. No YouTube, o link abre nesse momento.</p>'}</section><section class="card"><div class="row wrap"><h2>Desenvolver a ideia</h2>${button('+ Anotação','discovery-note',`data-id="${d.id}"`)}</div><p class="muted">Escreva uma reflexão, uma dúvida ou crie um mural ligado a esta descoberta.</p>${linkedNotes.length?`<div class="connection-list">${linkedNotes.map(n=>`<div class="connection-item"><div><strong>${e(n.title)}</strong><small>${e(n.kind==='canvas'?'Mural':n.category)}</small></div>${button('Abrir','open-note',`data-id="${n.id}"`,'quiet')}</div>`).join('')}</div>`:''}<div class="button-row section-gap">${button('+ Mural','discovery-canvas',`data-id="${d.id}"`,'quiet')}${button('Criar atividade','discovery-task',`data-id="${d.id}"`,'quiet')}</div>${linkedTasks.length?`<div class="card-footer"><p class="eyebrow">No seu quadro</p><div class="connection-list">${linkedTasks.map(t=>`<div class="connection-item"><strong>${e(t.title)}</strong>${button('Abrir atividade','edit-task',`data-id="${t.id}"`,'quiet')}</div>`).join('')}</div></div>`:''}</section></div><aside class="discovery-side" id="discovery-connections">${discoveryConnectionsPanel(d)}</aside></div>`;
}
function discoveries(){
  const d=state.discoveries.find(d=>d.id===selectedDiscovery);
  if(d)return discoveryDetail(d);
  selectedDiscovery='';
  const list=state.discoveries.filter(d=>(!discoveryKind||d.kind===discoveryKind)&&(!discoveryStatus||d.status===discoveryStatus)&&includesQuery(discoveryText(d))&&(!areaFilter||[...connectionsFor(d).confirmed,...connectionsFor(d).suggested.map(s=>s.area)].some(a=>a.id===areaFilter))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  return pageHead('Descobertas','Links que despertaram sua curiosidade. Salve agora, conecte as ideias aos poucos.','', 'Seu acervo de ideias')+
    `<section class="card capture-card"><div><h2>Encontrei algo interessante</h2><p class="muted">Comece pelo link. O resto pode vir depois.</p></div><form id="capture-form"><div class="capture-fields">${field('Link do conteúdo','url','','url','required maxlength="4000" placeholder="https://…"')}${field('Título (opcional)','title','','text','maxlength="500" placeholder="Como quero lembrar deste conteúdo"')}</div><details class="capture-extra"><summary>Registrar uma primeira ideia</summary>${textfield('O que chamou sua atenção?','description','','maxlength="200000" placeholder="Uma ideia que quero guardar…"')}</details><div class="row wrap"><p class="error" data-capture-error role="alert"></p><button class="btn primary" type="submit">Salvar link</button></div></form></section>`+
    `<div class="section-title"><h2>Meu acervo</h2><span class="count">${quantity(list.length,'descoberta')}</span></div><div class="filters"><label class="sr-only" for="query">Buscar descobertas</label><input id="query" data-query placeholder="Buscar título, ideia ou palavra-chave" value="${e(query)}"><label class="sr-only" for="discovery-kind">Filtrar por tipo de conteúdo</label><select id="discovery-kind" data-filter="discovery-kind"><option value="">Todos os tipos</option>${choices(DISCOVERY_KINDS,discoveryKind)}</select><label class="sr-only" for="discovery-status">Filtrar por situação</label><select id="discovery-status" data-filter="discovery-status"><option value="">Todas as situações</option>${choices(DISCOVERY_STATUSES,discoveryStatus)}</select><label class="sr-only" for="area-filter">Filtrar por tema</label><select id="area-filter" data-filter="area">${areaOptions(areaFilter,'Todos os temas')}</select></div>`+
    (list.length?`<div class="grid">${list.map(d=>discoveryCard(d)).join('')}</div>`:empty(query||discoveryKind||discoveryStatus||areaFilter?'Nenhuma descoberta nesse filtro':'Uma boa ideia merece um lugar',query||discoveryKind||discoveryStatus||areaFilter?'Tente outra busca ou limpe os filtros para rever suas descobertas.':'Salve um vídeo, artigo ou podcast. Depois registre o que ele despertou e conecte aos seus assuntos.'));
}
function discoveryForm(id){
  const d=state.discoveries.find(d=>d.id===id);
  openForm('Editar descoberta',field('Título','title',d.title,'text','required maxlength="500"')+field('Link','url',d.url,'url','required maxlength="4000"')+`<div class="form-grid">${select('Formato','kind',choices(DISCOVERY_KINDS,d.kind))}${select('Situação','status',choices(DISCOVERY_STATUSES,d.status))}</div>`+field('Palavras-chave (separadas por vírgula)','tags',d.tags.join(', '),'text','maxlength="3000" placeholder="memória, aprendizado, hábitos"')+`<fieldset class="theme-picker"><legend>Temas relacionados (opcional)</legend><p class="note-status">Selecione quantos fizerem sentido. O conteúdo continua no seu acervo.</p>${divisionNames().map(name=>{const list=state.areas.filter(a=>divisionFor(a)===name);return list.length?`<div class="theme-group"><strong>${e(name)}</strong>${list.map(a=>`<label class="checkbox"><input type="checkbox" name="area-${a.id}" ${d.areaIds.includes(a.id)?'checked':''}> ${e(a.name)}</label>`).join('')}</div>`:'';}).join('')}</fieldset>`,f=>{
    const url=safeUrl(f.url);if(!url)throw new Error('Use um endereço HTTP ou HTTPS válido.');
    if(state.discoveries.some(x=>x.id!==id&&x.url===url))throw new Error('Este link já está salvo em outra descoberta.');
    const tags=[...new Set(f.tags.split(',').map(t=>t.trim()).filter(Boolean))];
    if(tags.length>30||tags.some(t=>t.length>100))throw new Error('Use até 30 palavras-chave, com até 100 caracteres cada.');
    Object.assign(d,{title:f.title.trim(),url,kind:f.kind,status:f.status,tags,areaIds:state.areas.filter(a=>f['area-'+a.id]).map(a=>a.id),updatedAt:new Date().toISOString()});save();render();return true;
  },()=>deleteRecord('discoveries',id));
}
function discoveryPointForm(discoveryId,pointId){
  const d=state.discoveries.find(d=>d.id===discoveryId),p=d.points.find(p=>p.id===pointId)||{id:uid(),position:'',text:''};
  if(!pointId&&d.points.length>=200){toast('Esta descoberta já tem 200 pontos registrados.');return;}
  openForm(pointId?'Editar ponto importante':'Novo ponto importante',field('Momento ou referência (opcional)','position',p.position,'text','maxlength="50" placeholder="08:42, 1:02:10 ou final do vídeo"')+textfield('O que quero guardar','text',p.text,'required maxlength="20000"'),f=>{
    if(!f.text.trim())throw new Error('Escreva o ponto que quer guardar.');
    const next={id:p.id,position:f.position.trim(),text:f.text.trim()},index=d.points.findIndex(x=>x.id===p.id);
    if(index<0)d.points.push(next);else d.points[index]=next;
    d.updatedAt=new Date().toISOString();save();render();return true;
  },pointId?()=>confirmAction('Excluir ponto?',`Excluir este ponto de “${e(d.title)}”?`,()=>{d.points=d.points.filter(x=>x.id!==pointId);d.updatedAt=new Date().toISOString();save();render();},'Excluir'):null);
}
function board(){
  return pageHead('Quadro de atividades','Organize projetos e atividades no seu ritmo, com ou sem data.',`<div class="button-row">${button('Organizar colunas','columns')}${button('Conclusão','day-columns')}${button('+ Atividade','new-task','','primary')}</div>`)+
  `<div class="filters"><label class="sr-only" for="query">Buscar atividades</label><input id="query" data-query placeholder="Buscar atividades" value="${e(query)}"><label class="sr-only" for="area-filter">Filtrar atividades por área</label><select id="area-filter" data-filter="area">${options(state.areas,areaFilter,'Todas as áreas')}</select></div><div class="board">${state.columns.map(c=>{const tasks=state.tasks.filter(t=>t.columnId===c.id&&(!areaFilter||t.areaId===areaFilter)&&includesQuery(t.title+' '+t.details));return `<section class="column ${c.id===state.dayPlanning.completionColumnId?'completed-column':''}" data-column="${c.id}" aria-label="${e(c.name)}"><div class="column-head"><span>${e(c.name)}</span><span class="count">${tasks.length}</span></div>${tasks.map(t=>`<article class="task" draggable="true" data-task="${t.id}">${trash('tasks',t.id,t.title)}${badge(areaName(t.areaId))}<button type="button" class="task-edit" data-action="edit-task" data-id="${t.id}"><h3>${e(t.title)}</h3></button>${t.documentId?button('Ver documento','open-document',`data-id="${t.documentId}"`,'quiet'):''}${t.discoveryId?button('Ver descoberta','open-discovery',`data-id="${t.discoveryId}"`,'quiet'):''}<small>${e(t.kind)}${t.duration?` · ${e(t.duration)} min desejados`:''}</small>${t.plannedDate?`<small>Planejada: ${dateLabel(t.plannedDate)}</small>`:''}${t.due?`<small>Prazo escolhido: ${dateLabel(t.due)}</small>`:''}<select data-task-column="${t.id}" aria-label="Mover ${e(t.title)}">${state.columns.map(x=>`<option value="${x.id}" ${x.id===t.columnId?'selected':''}>${e(x.name)}</option>`).join('')}</select></article>`).join('')}${tasks.length?'':`<small>Espaço para um próximo passo.</small>`}</section>`;}).join('')}</div><p class="note-status">Arraste os cartões ou use o seletor de coluna em cada atividade.</p>`;
}
function workspaceRoute(){if(view==='areas')return studyRoute();if(view==='documents'&&selectedDocument)return '#documents/'+encodeURIComponent(selectedDocument);if(view==='discoveries'&&selectedDiscovery)return '#discoveries/'+encodeURIComponent(selectedDiscovery);if(view==='books'&&selectedBook)return '#books/'+selectedBook+'/'+bookTab+(selectedNote&&['topics','canvas'].includes(bookTab)?'/'+selectedNote+'/'+noteTab:'');if(view==='notes'&&selectedNote)return '#notes/'+selectedNote+'/'+noteTab;return '#'+view;}
function applyWorkspaceRoute(hash=location.hash){
  const [section,rawId,tab,noteId,tabNote]=hash.slice(1).split('/');let id='';try{id=decodeURIComponent(rawId||'');}catch{}
  if(![...nav.map(n=>n[0]),'settings','library','biblioteca'].includes(section))return;
  view=['library','biblioteca'].includes(section)?'books':section;
  if(view==='areas'){
    studyScope=!id?'catalog':id==='~all'?'all':id==='~unassigned'?'unassigned':id==='~division'?'division':'subject';
    areaFilter=studyScope==='subject'?id:'';divisionFilter='';if(studyScope==='division')try{divisionFilter=decodeURIComponent(tab||'');}catch{}
    if(studyScope==='subject'&&!state.areas.some(a=>a.id===id)){studyScope='catalog';areaFilter='';toast('Este assunto não está mais disponível. Escolha outro no catálogo.','warning');}
    restoreStudyContext();
  }
  if(view==='documents')selectedDocument=state.documents.some(d=>d.id===id)?id:'';
  if(view==='discoveries')selectedDiscovery=state.discoveries.some(d=>d.id===id)?id:'';
  if(view==='books'){selectedBook=state.books.some(b=>b.id===id)?id:'';bookTab=SPACE_TABS.includes(tab)?tab:'overview';selectedNote=state.notes.some(n=>n.id===noteId&&n.bookId===selectedBook)?noteId:'';if(SPACE_TABS.includes(tabNote))noteTab=tabNote;}
  if(view==='notes'){selectedNote='';if(id){const n=state.notes.find(n=>n.id===id);selectedNote=n?.id||'';noteTab=SPACE_TABS.includes(tab)?tab:n?.kind==='canvas'?'canvas':'notebook';query='';areaFilter='';noteFilter='';noteDocumentFilter='';noteDiscoveryFilter='';if(n?.bookId){view='books';selectedBook=n.bookId;bookTab=n.kind==='canvas'?'canvas':'topics';}}}
}
function freeCardPosition(board,width=220,height=220){const size=canvasSize(board);for(let y=24;y+height<=size.height;y+=height+28)for(let x=24;x+width<=size.width;x+=width+28)if(!board.stickies.some(p=>{const dims=stickySize(p),left=p.x*size.width/100,top=p.y*size.height/100;return x<left+dims.width+12&&x+width+12>left&&y<top+dims.height+12&&y+height+12>top;}))return {x:x/size.width*100,y:y/size.height*100};return {x:2,y:2};}
function touchNote(note){note.updatedAt=new Date().toISOString();const parent=state.notes.find(n=>n.visual===note);if(parent)parent.updatedAt=note.updatedAt;}
function saveSpace(item){if(item)item.updatedAt=new Date().toISOString();return save();}
function imageForBoard(n,id){const own=state.notes.find(x=>x.id===n.id||x.visual?.id===n.id)||n;return [...spaceItems(own,'images'),...spaceItems(state.books.find(b=>b.id===own.bookId)||{},'images')].find(i=>i.id===id);}
const sectionLabels={overview:'Visão geral',notebook:'Escrita',topics:'Tópicos',canvas:'Quadro visual',images:'Imagens',materials:'Materiais'};
let noteTab='notebook',spaceBusy=false,writingPosition=null;
let bookListContext={query:'',bookFilter:''};
const owner=()=>view==='books'&&selectedBook&&!(bookTab==='topics'&&selectedNote)?state.books.find(b=>b.id===selectedBook):state.notes.find(n=>n.id===selectedNote);
const ensureSpace=item=>item.space??={description:'',images:[],materials:[],topics:[]};
const spaceItems=(item,key)=>item.space?.[key]||[];
function sectionTabs(tab,action,isBook=false){return `<nav class="space-tabs" aria-label="Seções ${isBook?'do livro':'da anotação'}">${SPACE_TABS.map(key=>button(isBook&&key==='topics'?'Anotações':sectionLabels[key],action,`data-tab="${key}" aria-current="${tab===key?'page':'false'}"`,tab===key?'active':'quiet')).join('')}</nav>`;}
function spaceOverview(item){return `<section class="space-overview"><h2>Sobre este espaço</h2>${item.bookId?`<p>Livro: ${e(bookName(item.bookId))}${item.page?' · p. '+e(item.page):''}</p>`:''}${item.sourceUrl?`<p>Fonte: <a href="${e(safeUrl(item.sourceUrl))}" target="_blank" rel="noopener noreferrer">${e(item.sourceTitle||item.sourceUrl)} ↗</a></p>`:''}${item.documentId?`<p>${button('Documento: '+e(documentName(item.documentId)),'open-document',`data-id="${item.documentId}"`,'quiet')}</p>`:''}${item.discoveryId?`<p>${button('Descoberta: '+e(discoveryName(item.discoveryId)),'open-discovery',`data-id="${item.discoveryId}"`,'quiet')}</p>`:''}<label class="field"><span>Descrição (opcional)</span><textarea data-space-description maxlength="200000" placeholder="O que você quer reunir aqui?">${e(item.space?.description||'')}</textarea></label><p class="note-status">${quantity(spaceItems(item,'images').length,'imagem','imagens')} · ${quantity(spaceItems(item,'materials').length,'material','materiais')}</p></section>`;}
function bookReadingFields(b){
 return `<div class="form-grid">${select('Status','status',choices(['','Quero ler','Lendo','Pausado','Lido'],b.status))}${select('Assunto (opcional)','areaId',areaOptions(b.areaId))}${field('Página de retomada (opcional)','page',b.page,'number','min="0" step="1"')}${field('Total de páginas (opcional)','total',b.total,'number','min="1" step="1"')}</div>`+field('Capítulo ou ponto de retomada (opcional)','chapter',b.chapter,'text','maxlength="500"');
}
function validateBookReading(f){
 if(f.page!==''&&(!Number.isInteger(Number(f.page))||Number(f.page)<0))throw new Error('Informe uma página de retomada válida.');
 if(f.total!==''&&(!Number.isInteger(Number(f.total))||Number(f.total)<1))throw new Error('Informe um total de páginas válido.');
 if(f.page!==''&&f.total!==''&&Number(f.page)>Number(f.total))throw new Error('A página de retomada não pode ser maior que o total de páginas.');
}
function bookWorkspace(b){
 const records=state.notes.filter(n=>n.bookId===b.id),written=records.filter(n=>n.kind==='text'),murals=records.filter(n=>n.kind==='canvas');
 const active=records.find(n=>n.id===selectedNote);
 const bookHeader=`<header class="book-overview book-header" aria-label="Visão geral da leitura">${b.cover?`<div class="reading-cover reading-cover-uploaded"><img class="space-cover" data-space-file="${b.cover.sha256}" alt="Capa de ${e(b.title)}"></div>`:`<div class="reading-cover" aria-hidden="true"><span>MINHA BIBLIOTECA</span><strong>${e(b.title)}</strong><small>${e(b.author||'Autor não informado')}</small></div>`}<div class="reading-summary">${bookTab!=='overview'?`<div class="badge-row">${badge(b.status||'Leitura livre')}${b.areaId?badge(areaName(b.areaId),true):''}</div>`:''}<h1 class="reading-book-title">${e(b.title)}</h1><p class="muted reading-book-author">${e(b.author||'Autor não informado')}</p>${bookTab!=='overview'?`${b.page!==''?`<p class="reading-position">Página <strong>${e(b.page)}</strong>${b.total!==''?` <span>de ${e(b.total)}</span>`:''}</p>`:''}${b.chapter?`<p class="muted">${e(b.chapter)}</p>`:''}${b.total!==''&&b.page!==''?`<progress class="book-progress" max="${e(b.total)}" value="${e(b.page)}" aria-label="Progresso da leitura"></progress>`:''}`:''}<div class="reading-stats"><span><strong>${written.length}</strong> ${written.length===1?'anotação':'anotações'}</span><span><strong>${murals.length}</strong> ${murals.length===1?'mural':'murais'}</span><span>${quantity(murals.reduce((sum,n)=>sum+n.stickies.length,0),'post-it')}</span></div><div class="book-header-actions button-row">${button('Ajustar leitura','edit-book',`data-id="${b.id}"`)}${button(b.cover?'Trocar capa':'Adicionar capa','space-cover','title="PNG, JPEG ou WebP, até 12 MB e 40 milhões de pixels"','quiet')}${b.cover?button('Remover capa','space-remove-cover','','quiet'):''}</div></div></header>`;
 const overview=`<div class="book-overview-panels"><section class="reading-resume" aria-labelledby="book-reading-heading"><h2 id="book-reading-heading">Dados da leitura</h2>${b.total!==''&&b.page!==''?`<div class="book-reading-progress"><div class="row"><span>Progresso</span><strong>${Math.round(Number(b.page)/Number(b.total)*100)}%</strong></div><progress class="book-progress" max="${e(b.total)}" value="${e(b.page)}" aria-label="Progresso da leitura"></progress></div>`:''}<form id="book-resume-form" data-book="${b.id}">${bookReadingFields(b)}${textfield('Por onde quero continuar','nextStep',b.nextStep||'','maxlength="2000"')}<p class="error" data-resume-error role="alert"></p><button class="btn primary" type="submit">Salvar dados da leitura</button><p class="note-status" data-resume-status role="status"></p></form></section>${spaceOverview(b)}</div>`;
 let content='';
 if(bookTab==='overview')content=overview;
 if(bookTab==='notebook')content=`<section class="card book-journal"><h2>Caderno livre</h2><label class="sr-only" for="book-journal">Caderno livre de ${e(b.title)}</label><textarea id="book-journal" data-book-journal="${b.id}" maxlength="200000" placeholder="Guarde suas impressões, perguntas e ideias.">${e(b.journal||'')}</textarea><div class="image-references">${imageReferences(b.journal||'')}</div><p class="note-status" data-book-save role="status">Salvo enquanto você escreve.</p></section>`;
 if(bookTab==='topics'||bookTab==='canvas'){
  const list=bookTab==='canvas'?murals:written;
  content=`<div class="reading-section-head"><h2>${bookTab==='canvas'?'Quadro visual':'Anotações e trechos'}</h2>${button(bookTab==='canvas'?'+ Mural':'+ Anotação',bookTab==='canvas'?'book-canvas':'book-note',`data-id="${b.id}"`)}</div><div class="book-records">${list.map(n=>`<div class="book-record ${n.id===selectedNote?'active':''}"><button type="button" data-action="book-open-note" data-id="${n.id}"><span>${n.kind==='canvas'?'Mural':e(n.category)}${n.page?' · p. '+e(n.page):''}</span><strong>${e(n.title)}</strong></button>${trash('notes',n.id,n.title)}</div>`).join('')}</div>${active&&list.includes(active)?bookTab==='canvas'?noteEditorContent(active):noteContent(active):empty(list.length?'Escolha um registro':'Espaço aberto para suas ideias','Cada registro mantém seu conteúdo e seus vínculos.')}`;
 }
 if(bookTab==='images')content=spaceGallery(b);
 if(bookTab==='materials')content=spaceMaterials(b);
 if(active&&bookTab==='topics')return `<nav class="space-breadcrumb" aria-label="Caminho">${button('Biblioteca','all-books','','quiet')}<span>›</span>${button(e(b.title),'book-return-notes','','quiet')}<span>› ${e(active.title)}</span></nav>`+pageHead(e(active.title),'Anotação de '+e(b.title),button('← Anotações do livro','book-return-notes','','quiet'),'Biblioteca')+noteContent(active);
 return `<nav class="space-breadcrumb" aria-label="Caminho">${button('Biblioteca','all-books','','quiet')}<span>› ${e(b.title)}</span>${active&&bookTab==='topics'?`<span>› ${e(active.title)}</span>`:''}</nav>`+bookHeader+sectionTabs(bookTab,'book-tab',true)+`<div class="space-section">${content}</div>`;
}
function noteContent(n){
 let body='';
 if(noteTab==='overview')body=spaceOverview(n);
 if(noteTab==='notebook')body=n.kind==='canvas'?`<section class="card note-editor"><h2>Escrita</h2>${textEditor(n)}<div class="image-references">${imageReferences(n.body)}</div><p class="note-status" data-note-status>Suas palavras estão salvas neste navegador.</p></section>`:noteEditorContent(n);
 if(noteTab==='topics')body=`<div class="reading-section-head"><h2>Tópicos</h2>${button('+ Tópico','space-topic')}</div><p class="note-status">Desdobramentos desta anotação, sem subníveis.</p>${spaceItems(n,'topics').map(t=>`<section class="space-topic"><h3>${e(t.title)}</h3><p class="text-block">${e(t.body)}</p><div class="button-row">${button('Editar tópico','space-topic',`data-id="${t.id}"`)}${button('Remover tópico','space-remove',`data-id="${t.id}" data-key="topics"`,'quiet')}</div></section>`).join('')||empty('Nenhum tópico','Desdobre uma ideia quando precisar.')}`;
 if(noteTab==='canvas'){
  const visual=n.kind==='canvas'?n:n.visual;
  body=visual?`<article class="card note-editor ${expandedCanvasId===visual.id?'canvas-expanded':''}"><h2>Quadro visual de ${e(n.title)}</h2>${canvasEditor(visual)}</article>`:empty('Seu quadro visual','Crie post-its e relações neste espaço.',button('Criar quadro visual','space-create-board'));
 }
 if(noteTab==='images')body=spaceGallery(n);
 if(noteTab==='materials')body=spaceMaterials(n);
 return `<section class="individual-note" aria-label="Espaço de ${e(n.title)}"><div class="individual-note-head"><h2>${e(n.title)}</h2><div class="button-row">${button('MD','export-note-md',`data-id="${n.id}" aria-label="Exportar anotação em Markdown"`,'quiet')}${button('Detalhes','edit-note',`data-id="${n.id}"`)}</div></div>${sectionTabs(noteTab,'note-tab')}<div class="space-section">${body}</div></section>`;
}
function spaceGallery(item){const images=spaceItems(item,'images');return `<div class="reading-section-head"><div><h2>Imagens</h2><p class="muted">Fontes visuais separadas da escrita.</p></div>${button('+ Imagens','space-upload-images','','primary')}</div><div class="space-drop" tabindex="0" role="region" aria-label="Arrastar ou colar imagens"><p>Escolha arquivos, arraste ou cole imagens aqui. PNG, JPEG e WebP: até 12 MB por imagem, 40 milhões de pixels. Originais preservados.</p></div>${writingPosition?.id===item.id?button('← Voltar à escrita','space-return-writing','','quiet'):''}<div class="space-gallery">${images.map((img,i)=>`<article class="gallery-item"><button type="button" class="gallery-open" data-action="space-view-image" data-id="${img.id}" aria-label="Abrir ${e(img.title||img.fileName)}"><img data-space-file="${img.sha256}" alt="${e(img.alt||img.title||img.fileName)}"></button><div class="gallery-caption">${img.group?badge(img.group,true):''}<h3>${e(img.title||img.fileName)}</h3>${img.caption?`<p>${e(img.caption)}</p>`:''}${img.source?`<small>Fonte / página: ${e(img.source)}</small>`:''}${img.comment?`<p class="text-block">Minha leitura: ${e(img.comment)}</p>`:''}<div class="button-row">${button('Detalhes','space-image-details',`data-id="${img.id}"`)}${button('Referenciar','space-image-reference',`data-id="${img.id}"`)}${button('No quadro','space-image-board',`data-id="${img.id}"`)}${button('Baixar original','space-file',`data-id="${img.id}" data-key="images"`)}${button('Recuperar arquivo','space-recover',`data-id="${img.id}" data-key="images"`,'quiet')}${button('↑','space-order',`data-key="images" data-id="${img.id}" data-delta="-1" aria-label="Mover imagem para cima" ${i===0?'disabled':''}`)}${button('↓','space-order',`data-key="images" data-id="${img.id}" data-delta="1" aria-label="Mover imagem para baixo" ${i===images.length-1?'disabled':''}`)}${button('Remover','space-remove',`data-key="images" data-id="${img.id}"`,'quiet')}</div></div></article>`).join('')||empty('Sua galeria está aberta','Inclua imagens quando ajudarem a guardar uma ideia.')}</div>`;}
function spaceMaterials(item){const list=spaceItems(item,'materials');return `<div class="reading-section-head"><h2>Materiais</h2><div class="button-row">${button('+ Arquivos','space-upload-materials')}${button('+ Link ou vídeo','space-link')}${button('Vincular existente','space-existing')}</div></div><p class="note-status">Arquivos até 25 MB. Materiais adicionados aqui pertencem a este espaço. Vínculos existentes mantêm uma única fonte.</p>${list.map((m,i)=>`<article class="space-material"><h3>${e(m.title)}</h3>${m.comment?`<p class="text-block">${e(m.comment)}</p>`:''}<div class="button-row">${m.sha256?button('Baixar arquivo','space-file',`data-id="${m.id}" data-key="materials"`)+button('Recuperar arquivo','space-recover',`data-id="${m.id}" data-key="materials"`):m.documentId?button('Abrir documento','open-document',`data-id="${m.documentId}"`):m.discoveryId?button('Abrir descoberta','open-discovery',`data-id="${m.discoveryId}"`):`<a class="btn" href="${e(safeUrl(m.url))}" target="_blank" rel="noopener noreferrer">Abrir fonte ↗</a>`}${button('Editar','space-link',`data-id="${m.id}"`)}${button('↑','space-order',`data-key="materials" data-id="${m.id}" data-delta="-1" aria-label="Mover material para cima" ${i===0?'disabled':''}`)}${button('↓','space-order',`data-key="materials" data-id="${m.id}" data-delta="1" aria-label="Mover material para baixo" ${i===list.length-1?'disabled':''}`)}${button('Remover referência','space-remove',`data-key="materials" data-id="${m.id}"`,'quiet')}</div></article>`).join('')||empty('Nenhum material','Reúna referências para consultar depois.')}`;}
let spaceUrls=[],spaceLoadToken=0;
async function loadSpaceFiles(){
 const token=++spaceLoadToken;for(const url of spaceUrls)URL.revokeObjectURL(url);spaceUrls=[];
 await Promise.all([...document.querySelectorAll('[data-space-file]')].map(async img=>{try{const blob=await pdfFileStore('get',img.dataset.spaceFile);if(token!==spaceLoadToken||!img.isConnected)return;if(!blob){img.alt+=' — arquivo ausente; use Recuperar arquivo';img.closest('.gallery-item')?.classList.add('file-missing');return;}const url=URL.createObjectURL(blob);spaceUrls.push(url);img.src=url;}catch(err){if(img.isConnected)img.alt='Arquivo indisponível: '+err.message;}}));
}
async function uploadSpaceFiles(files,target,key,replaceId=''){
 if(spaceBusy||!target)return;spaceBusy=true;toast('Guardando arquivos…');
 try{
  if(key!=='cover'&&!replaceId&&spaceItems(target,key).length+files.length>1000)throw new Error('Este espaço aceita até 1000 itens por seção.');
  if(key==='cover'&&files.length!==1)throw new Error('Escolha uma imagem para a capa.');
  const prepared=[];
  for(const file of files){
   const image=key==='images'||key==='cover';
   if(image&&(file.size>IMAGE_LIMIT||!file.size))throw new Error('Escolha imagens não vazias de até 12 MB.');
   const meta=await inspectDocument(file);
   if(image){if(!['png','jpg','jpeg','webp'].includes(meta.format))throw new Error('Use PNG, JPEG ou WebP.');let bitmap;try{bitmap=await createImageBitmap(file);if(bitmap.width*bitmap.height>IMAGE_PIXELS)throw new Error('Use imagens de até 40 milhões de pixels.');}finally{bitmap?.close();}}
   const current=replaceId?key==='cover'?target.cover:spaceItems(target,key).find(i=>i.id===replaceId):null;
   if(current&&(current.sha256!==meta.sha256||current.size!==meta.size))throw new Error('Este arquivo difere do original. Escolha o arquivo correspondente ao registro.');
   prepared.push({file,record:{...meta,id:uid(),fileName:file.name,title:file.name,caption:'',alt:'',source:'',comment:'',group:''}});
  }
  // All files are checked before references are committed. Orphan bytes are safe
  // if storage fails midway; they never produce broken workspace records.
  for(const {file,record} of prepared)await pdfFileStore('put',record.sha256,new Blob([file],{type:record.mime}));
  if(!replaceId){if(key==='cover')target.cover=prepared[0].record;else {const sp=ensureSpace(target);sp[key]??=[];sp[key].push(...prepared.map(p=>p.record));}}
  saveSpace(target);render();toast(unsaved?'Arquivos guardados; exporte o backup para preservar os registros.':'Arquivos guardados.',unsaved?'warning':'success');
 }catch(err){toast(err.message||'Imagem inválida ou não foi possível guardar o arquivo.','error');}finally{spaceBusy=false;}
}
function chooseSpaceFiles(key,target=owner(),replaceId=''){
 const input=document.createElement('input');input.type='file';input.accept=key==='images'||key==='cover'?'.png,.jpg,.jpeg,.webp':DOCUMENT_ACCEPT;input.multiple=key!=='cover'&&!replaceId;
 input.onchange=()=>uploadSpaceFiles([...input.files],target,key,replaceId);input.click();
}
function openNoteRecord(id){rememberStudyOrigin();const n=state.notes.find(n=>n.id===id);if(!n)return;if(view!=='notes'){query='';areaFilter='';noteFilter='';noteDiscoveryFilter='';noteDocumentFilter='';}selectedNote=id;noteTab=n.kind==='canvas'?'canvas':'notebook';if(n.bookId){selectedBook=n.bookId;view='books';bookTab=n.kind==='canvas'?'canvas':'topics';}else view='notes';render();}
function spaceAction(el){
 const {action,id,key}=el.dataset,item=owner();
 if(action==='all-notes'){studyReturn='';persistStudyNavigation();selectedNote='';render();return true;}
 if(action==='book-return-notes'){selectedNote='';render();return true;}
 if(action==='note-tab'){noteTab=el.dataset.tab;render();restoreWritingPosition();return true;}
 if(!action.startsWith('space-'))return false;
 if(!item)return true;
 const sp=ensureSpace(item);
 if(action==='space-cover')chooseSpaceFiles('cover');
 if(action==='space-remove-cover'){delete item.cover;saveSpace(item);render();}
 if(action==='space-upload-images')chooseSpaceFiles('images');
 if(action==='space-upload-materials')chooseSpaceFiles('materials');
 if(action==='space-recover')chooseSpaceFiles(key,item,id);
 if(action==='space-create-board'){item.visual=newVisual(item);saveSpace(item);render();}
 if(action==='space-order'){const list=sp[key],at=list.findIndex(x=>x.id===id),to=at+Number(el.dataset.delta);if(at>=0&&to>=0&&to<list.length){[list[at],list[to]]=[list[to],list[at]];saveSpace(item);render();const focus=$(`[data-action=space-order][data-id="${id}"][data-delta="${el.dataset.delta}"]:not(:disabled)`)||$(`[data-action=space-order][data-id="${id}"]:not(:disabled)`);focus?.focus();}}
 if(action==='space-remove')confirmAction('Remover conteúdo?',key==='images'?'A imagem sairá desta galeria e de seus quadros. Referências textuais ficarão sinalizadas como indisponíveis. Arquivos compartilhados serão preservados.':'Esta referência será removida deste espaço. Os arquivos e registros compartilhados serão preservados.',()=>{sp[key]=(sp[key]||[]).filter(x=>x.id!==id);if(key==='images'){for(const n of [item.visual||item,...state.notes.filter(n=>n.bookId===item.id)]){const removed=new Set((n.stickies||[]).filter(p=>p.imageId===id).map(p=>p.id));n.stickies=(n.stickies||[]).filter(p=>!removed.has(p.id));n.connections=(n.connections||[]).filter(c=>!removed.has(c.from)&&!removed.has(c.to));}}saveSpace(item);render();},'Remover');
 if(action==='space-image-details'){const img=sp.images.find(i=>i.id===id);openForm('Detalhes da imagem',field('Título (opcional)','imageTitle',img.title,'text','maxlength="500"')+textfield('Legenda da fonte (opcional)','caption',img.caption,'maxlength="2000"')+field('Descrição acessível (opcional)','alt',img.alt,'text','maxlength="2000"')+field('Origem / página (opcional)','source',img.source,'text','maxlength="2000"')+field('Grupo / capítulo (opcional)','group',img.group,'text','maxlength="2000"')+textfield('Meu comentário (opcional)','comment',img.comment,'maxlength="200000"'),f=>{Object.assign(img,{...f,title:f.imageTitle});delete img.imageTitle;saveSpace(item);render();return true;});}
 if(action==='space-topic'){const t=spaceItems(item,'topics').find(t=>t.id===id);openForm(t?'Editar tópico':'Novo tópico',field('Título','title',t?.title||'','text','required maxlength="500"')+textfield('Texto','body',t?.body||'','maxlength="200000"'),f=>{sp.topics??=[];if(t)Object.assign(t,f);else {if(sp.topics.length>=1000)throw new Error('Este espaço já tem 1000 tópicos.');sp.topics.push({id:uid(),...f});}saveSpace(item);render();return true;});}
 if(action==='space-link'){const m=spaceItems(item,'materials').find(m=>m.id===id);openForm(m?'Editar material':'Link ou vídeo',field('Título','title',m?.title||'','text','required maxlength="500"')+(!m||m.url?field('Endereço HTTP ou HTTPS','url',m?.url||'','url','required maxlength="4000"'):'')+textfield('Comentário (opcional)','comment',m?.comment||'','maxlength="200000"'),f=>{if('url'in f&&!safeUrl(f.url))throw new Error('Use um endereço HTTP ou HTTPS válido.');sp.materials??=[];if(m)Object.assign(m,f);else {if(sp.materials.length>=1000)throw new Error('Este espaço já tem 1000 materiais.');sp.materials.push({id:uid(),...f});}saveSpace(item);render();return true;});}
 if(action==='space-existing')openForm('Vincular material existente',select('Documento ou descoberta','reference',`<option value="">Escolha um registro</option>`+state.documents.map(d=>`<option value="document:${d.id}">Documento · ${e(d.title)}</option>`).join('')+state.discoveries.map(d=>`<option value="discovery:${d.id}">Link · ${e(d.title)}</option>`).join('')),f=>{const [kind,ref]=f.reference.split(':'),record=state[kind==='document'?'documents':'discoveries'].find(r=>r.id===ref);if(!record)throw new Error('Escolha um registro.');sp.materials??=[];if(sp.materials.some(m=>m[kind+'Id']===ref))throw new Error('Este material já está vinculado.');if(sp.materials.length>=1000)throw new Error('Este espaço já tem 1000 materiais.');sp.materials.push({id:uid(),title:record.title,[kind+'Id']:ref,comment:''});saveSpace(item);render();return true;});
 if(action==='space-file'){const file=spaceItems(item,key).find(f=>f.id===id);downloadSpaceFile(file);}
 if(action==='space-view-image'){const img=(sp.images||[]).find(i=>i.id===id)||imageForBoard(currentNote()||{},id);if(!img)return true;openForm(img.title||img.fileName,`<div class="image-viewer"><img data-space-file="${img.sha256}" alt="${e(img.alt||img.title||img.fileName)}"></div><p>${e(img.caption||'')}</p><p class="note-status">${e(img.source||'')} · Role para ler o original; use Ampliar para ver em tamanho natural.</p><div class="button-row">${button('Ampliar / ajustar','space-image-zoom')}${button('Baixar original','space-file',`data-id="${id}" data-key="images"`)}</div>`,()=>true,null,'Fechar');loadSpaceFiles();}
 if(action==='space-image-zoom')$('.image-viewer')?.classList.toggle('natural-size');
 if(action==='space-image-reference'){const img=sp.images.find(i=>i.id===id);openForm('Referência para a escrita',textfield('Copie esta referência para o texto','reference',`[[imagem:${img.id}]]`,'readonly')+'<p class="note-status">O arquivo permanece na galeria. A referência abre esta mesma imagem.</p>',()=>true,null,'Fechar');}
 if(action==='space-image-board'){
  let board;if(state.books.includes(item)){board=state.notes.find(n=>n.bookId===item.id&&n.kind==='canvas');if(!board){board={...newVisual({...item,areaId:item.areaId,bookId:item.id,updatedAt:new Date().toISOString()}),id:uid(),bookId:item.id,areaId:item.areaId,title:'Quadro visual de '+item.title};state.notes.push(board);}selectedNote=board.id;bookTab='canvas';}
  else {board=item.kind==='canvas'?item:(item.visual??=newVisual(item));noteTab='canvas';}
  if(board.stickies.length>=200){toast('Este quadro já tem 200 cartões.');return true;}
  const position=freeCardPosition(board,220,300);board.stickies.push({id:uid(),imageId:id,text:'',...position,width:220,height:300,tone:'paper'});saveSpace(item);render();
 }
 if(action==='space-open-reference'){const ref=spaceItems(item,'images').find(i=>i.id===id);if(ref){writingPosition={id:item.id,tab:state.books.includes(item)?bookTab:noteTab,scroll:$('#note-body')?.scrollTop||$('#book-journal')?.scrollTop||0,start:($('#note-body')||$('#book-journal'))?.selectionStart||0,end:($('#note-body')||$('#book-journal'))?.selectionEnd||0,windowY:window.scrollY};if(state.books.includes(item))bookTab='images';else noteTab='images';render();spaceAction({dataset:{action:'space-view-image',id}});}else toast('A imagem não está mais nesta galeria.','warning');}
 if(action==='space-return-writing'){if(state.books.includes(item))bookTab=writingPosition?.tab||'notebook';else noteTab=writingPosition?.tab||'notebook';render();restoreWritingPosition();}
 return true;
}
async function downloadSpaceFile(file){try{const blob=await pdfFileStore('get',file.sha256);if(!blob)throw new Error('Arquivo ausente. Use Recuperar arquivo e selecione o original.');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.fileName;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(err){toast(err.message,'error');}}
function restoreWritingPosition(){if(writingPosition?.id!==owner()?.id)return;const editor=$('#note-body')||$('#book-journal');if(editor){editor.focus({preventScroll:true});editor.scrollTop=writingPosition.scroll;editor.setSelectionRange(writingPosition.start,writingPosition.end);window.scrollTo({top:writingPosition.windowY,behavior:'instant'});}}
function imageReferences(text){return [...text.matchAll(/\[\[imagem:([A-Za-z0-9_-]+)\]\]/g)].map(m=>button('Imagem · '+e(owner()?.space?.images?.find(i=>i.id===m[1])?.title||owner()?.space?.images?.find(i=>i.id===m[1])?.fileName||'Referência indisponível'),'space-open-reference',`data-id="${m[1]}"`)).join('');}
document.addEventListener('input',event=>{if(event.target.matches('[data-space-description]')){ensureSpace(owner()).description=event.target.value;saveSpace(owner());}});
document.addEventListener('dragover',event=>{if(event.target.closest('.space-drop')||event.target.matches('#note-body,#book-journal,[data-sticky-text]')&&[...event.dataTransfer.items].some(i=>i.kind==='file'))event.preventDefault();});
document.addEventListener('drop',event=>{if(event.target.closest('.space-drop')){event.preventDefault();uploadSpaceFiles([...event.dataTransfer.files],owner(),'images');}else if(event.target.matches('#note-body,#book-journal,[data-sticky-text]')&&event.dataTransfer.files.length){event.preventDefault();const files=[...event.dataTransfer.files],target=owner();confirmAction('Guardar imagens na galeria?','As imagens ficam separadas da escrita. PNG, JPEG ou WebP: até 12 MB e 40 milhões de pixels por imagem.',()=>uploadSpaceFiles(files,target,'images'),'Guardar na galeria');}});
document.addEventListener('paste',event=>{
 const files=[...(event.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));if(!files.length)return;
 if(event.target.closest('.space-drop')){event.preventDefault();uploadSpaceFiles(files,owner(),'images');}
 else if(event.target.matches('#note-body,#book-journal,[data-sticky-text]')){event.preventDefault();const target=owner();confirmAction('Guardar imagens na galeria?','As imagens ficam separadas da escrita. PNG, JPEG ou WebP: até 12 MB e 40 milhões de pixels por imagem.',()=>uploadSpaceFiles(files,target,'images'),'Guardar na galeria');}
});

function books(){
  const selected=state.books.find(b=>b.id===selectedBook);if(selected)return bookWorkspace(selected);
  selectedBook='';
  const list=state.books.filter(b=>(!bookFilter||b.status===bookFilter)&&includesQuery(b.title+' '+b.author+' '+spaceText(b)));
  return pageHead('Sua biblioteca','Livros físicos, ideias que ficam. Guarde o ponto e volte quando quiser.',button('+ Livro','new-book','','primary'))+
  `<div class="filters"><label class="sr-only" for="query">Buscar livros</label><input id="query" data-query placeholder="Buscar título ou autor" value="${e(query)}"><label class="sr-only" for="book-filter">Filtrar por leitura</label><select id="book-filter" data-filter="book"><option value="">Todas as leituras</option>${choices(['Quero ler','Lendo','Pausado','Lido'],bookFilter)}</select></div>`+
  `${list.length?`<div class="grid">${list.map(b=>{const noteCount=state.notes.filter(n=>n.bookId===b.id).length;return `<article class="card book">${b.cover?`<img class="book-list-cover" data-space-file="${b.cover.sha256}" alt="Capa de ${e(b.title)}">`:`<div class="book-spine" aria-hidden="true">${e(b.title[0])}</div>`}<div class="book-body"><div class="badge-row">${badge(b.status||'Status livre',!b.status,b.status==='Lido'?'success':b.status==='Pausado'?'warning':b.status==='Lendo'?'info':'')}${b.areaId?badge(areaName(b.areaId),true):''}</div><h2><button type="button" class="book-title" data-action="open-book" data-id="${b.id}">${e(b.title)}</button></h2><p>${e(b.author||'Autor não informado')}</p><div class="muted">${b.page!==''?`Retomar na página <strong>${e(b.page)}</strong>`:b.chapter?`Retomar em ${e(b.chapter)}`:'Ponto de retomada a definir'}${b.page!==''&&b.chapter?` · ${e(b.chapter)}`:''}</div>${b.total!==''&&b.page!==''?`<progress class="book-progress" max="${e(b.total)}" value="${e(b.page)}" aria-label="Progresso de leitura de ${e(b.title)}"></progress><small>${Math.round(Number(b.page)/Number(b.total)*100)}% das páginas · ${e(b.page)} de ${e(b.total)}</small>`:''}<div class="card-footer button-row">${button('Abrir livro','open-book',`data-id="${b.id}"`,'primary')}${button('Ajustar leitura','edit-book',`data-id="${b.id}"`)}${button('+ Registro','book-note',`data-id="${b.id}"`,'quiet')}${noteCount?button(`${quantity(noteCount,'registro')}`,'book-notes',`data-id="${b.id}"`,'quiet'):''}</div></div></article>`;}).join('')}</div>`:empty(query||bookFilter?'Nenhum livro neste filtro':'Uma leitura pode abrir um caminho',query||bookFilter?'Tente outro título, autor ou situação de leitura.':'Cadastre um livro que esteja lendo ou que queira conhecer.',query||bookFilter?'':button('Adicionar livro','new-book'))}`;
}
function noteEditorContent(n){return `<article class="card note-editor ${expandedCanvasId===n.id?'canvas-expanded':''}" ${expandedCanvasId===n.id?'role="dialog" aria-modal="true" aria-label="Mural ampliado"':''}><div class="editor-top"><div><div class="badge-row">${badge(n.kind==='canvas'?'Mural de ideias':n.category)}${n.areaId?badge(areaName(n.areaId),true):''}</div><h2>${e(n.title)}</h2></div><div class="button-row">${button('MD','export-note-md',`data-id="${n.id}" aria-label="Exportar anotação em Markdown"`,'quiet')}${button('Detalhes','edit-note',`data-id="${n.id}"`)}</div></div>${n.bookId||n.materialId||n.page?`<div class="note-meta">${e(bookName(n.bookId)||materialName(n.materialId))}${n.page?' · Referência '+e(n.page):''}</div>`:''}${n.discoveryId?`<div class="note-meta">Origem: ${button(discoveryName(n.discoveryId),'open-discovery',`data-id="${n.discoveryId}"`,'quiet')}</div>`:''}${n.documentId?`<div class="note-meta">Documento: ${button(documentName(n.documentId),'open-document',`data-id="${n.documentId}"`,'quiet')}</div>`:''}${n.sourceUrl?`<div class="note-meta">Fonte: <a href="${e(safeUrl(n.sourceUrl))}" target="_blank" rel="noopener noreferrer">${e(n.sourceTitle||n.sourceUrl)} ↗</a></div>`:''}${n.videoUrl?`<div class="note-meta video-reference">${badge('Vídeo',true)}<a class="btn quiet" href="${e(timestampUrl(n.videoUrl,n.videoPosition||''))}" target="_blank" rel="noopener noreferrer">${n.videoPosition?'Assistir em '+e(n.videoPosition):'Abrir vídeo'} ↗</a></div>`:''}${n.kind==='text'?textEditor(n):canvasEditor(n)}<div class="image-references">${imageReferences(n.body)}</div><p class="note-status" data-note-status>${unsaved?'Alterações ainda não salvas':'Suas palavras estão salvas neste navegador.'}</p></article>`;}
function notes(){
  const list=state.notes.filter(n=>noteInArea(n,areaFilter)&&(!noteFilter||n.bookId===noteFilter)&&(!noteDocumentFilter||n.documentId===noteDocumentFilter)&&(!noteDiscoveryFilter||n.discoveryId===noteDiscoveryFilter)&&includesQuery(n.title+' '+n.body+' '+spaceText(n))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  let n=list.find(x=>x.id===selectedNote);if(!n)selectedNote='';
  if(n?.bookId){selectedBook=n.bookId;view='books';bookTab=n.kind==='canvas'?'canvas':'topics';return bookWorkspace(state.books.find(b=>b.id===n.bookId));}
  if(n)return `<nav class="space-breadcrumb" aria-label="Caminho">${button('Anotações','all-notes','','quiet')}<span>› ${e(n.title)}</span></nav>`+pageHead(e(n.title),'Seu espaço de escrita',button('← Suas anotações','all-notes','','quiet'),'Anotações')+noteContent(n);
  const content=n?noteContent(n):empty(query||areaFilter||noteFilter||noteDocumentFilter||noteDiscoveryFilter?'Nenhuma anotação neste filtro':'Dê espaço às suas ideias',query||areaFilter||noteFilter||noteDocumentFilter||noteDiscoveryFilter?'Tente outra busca ou limpe os filtros para rever suas anotações.':'Escreva uma nota ou espalhe pensamentos em um mural.',query||areaFilter||noteFilter||noteDocumentFilter||noteDiscoveryFilter?'':`<div class="button-row" style="justify-content:center">${button('+ Nota','new-note')}${button('+ Mural','new-canvas')}</div>`);
  return (n?.bookId?`<div class="book-return">${button('← Voltar ao livro: '+e(bookName(n.bookId)),'open-book',`data-id="${n.bookId}"`,'quiet')}</div>`:'')+pageHead('Seu espaço de anotações','Escreva em sequência ou pense fora das linhas.',`<div class="button-row">${button('+ Mural','new-canvas')}${button('+ Nota','new-note','','primary')}</div>`)+
  `<div class="filters"><label class="sr-only" for="query">Buscar anotações</label><input id="query" data-query placeholder="Buscar anotações" value="${e(query)}"><label class="sr-only" for="area-filter">Filtrar anotações por assunto</label><select id="area-filter" data-filter="area">${options(state.areas,areaFilter,'Todos os assuntos')}</select><label class="sr-only" for="note-filter">Filtrar por livro</label><select id="note-filter" data-filter="note">${options(state.books,noteFilter,'Todas as anotações')}</select><label class="sr-only" for="note-discovery-filter">Filtrar por descoberta</label><select id="note-discovery-filter" data-filter="note-discovery">${options(state.discoveries,noteDiscoveryFilter,'Todas as descobertas')}</select><label class="sr-only" for="note-document-filter">Filtrar por documento</label><select id="note-document-filter" data-filter="note-document">${options(state.documents,noteDocumentFilter,'Todos os documentos')}</select></div><div class="note-workspace"><aside class="note-list" aria-label="Suas anotações">${list.map(x=>`<div class="note-list-item"><button type="button" data-action="open-note" data-id="${x.id}" class="${x.id===selectedNote?'active':''}" ${x.id===selectedNote?'aria-current="true"':''}><strong>${e(x.title)}</strong><small>${x.kind==='canvas'?'Mural':e(x.category)}${x.bookId?' · '+e(bookName(x.bookId)):''}</small></button>${trash('notes',x.id,x.title)}</div>`).join('')}</aside>${content}</div>`;
}
function pauseOptions(withPuzzle=false){
  const t=state.timer;
  if(t.running||t.pause.startedAt===null)return '';
  return `<div class="pause-options"><h3>Uma pausa no seu ritmo</h3><span class="muted">Pausa atual</span><output class="pause-clock" data-pause-clock aria-label="Tempo da pausa atual">${clock(pauseElapsed(t))}</output><p class="muted">Retome quando quiser. O tempo de estudo está parado.</p><p class="pause-reminder" data-pause-reminder>${pauseReminderText()}</p><div class="button-row">${withPuzzle?go('Abrir puzzle','puzzle'):''}${button(t.pause.minutes?'Alterar lembrete':'Lembrar de retomar','pause-reminder','','quiet')}${t.pause.minutes?button('Remover lembrete','clear-reminder','','quiet'):''}</div></div>`;
}
function pauseReminderText(now=Date.now()){
  const pause=state.timer.pause;
  if(pause.endsAt===null)return 'Pausa livre, sem lembrete.';
  return now>=pause.endsAt?'O tempo que você escolheu passou. Retome quando quiser.':`Lembrete de retomada em ${clock(Math.max(0,pause.endsAt-now))}.`;
}
function reminderForm(){
  if(state.timer.running||state.timer.pause.startedAt===null)return;
  openForm('Lembrar de retomar',field('Lembrar em quantos minutos?','minutes',state.timer.pause.minutes,'number','required min="1" max="1000000" step="1" placeholder="Você escolhe"')+'<p class="muted">O lembrete conta a partir de agora. Ele avisa sem fechar o jogo ou retomar o estudo.</p>',f=>{
    state.timer=setPauseReminder(state.timer,f.minutes);save();render();return true;
  },null,'Guardar lembrete');
}
let activePuzzleHint=null,puzzleMessage='';
const gameUI=createGameUI({getGames:()=>state.games,persist:()=>save(),render:()=>render(),isActive:()=>!recovery&&view==='puzzle',notify:message=>toast(message)});
document.addEventListener('keydown',event=>{
  gameUI.keydown(event);
  const tile=event.target.closest('.puzzle-tile');
  if(!tile||!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(event.key))return;
  event.preventDefault();
  const index=Number(tile.dataset.id),row=Math.floor(index/3),col=index%3;
  const next=event.key==='ArrowUp'?((row+2)%3)*3+col:event.key==='ArrowDown'?((row+1)%3)*3+col:event.key==='ArrowRight'?row*3+(col+1)%3:row*3+(col+2)%3;
  $(`.puzzle-tile[data-id="${next}"]`)?.focus();
});
function puzzleSessionStrip(){
  const t=state.timer;
  if(!t.running&&t.pause.startedAt===null)return '';
  return `<div class="puzzle-session-strip"><div><strong>${t.running?'Estudo em andamento':'Estudo em pausa'}</strong><p ${t.running?'':'data-pause-reminder'}>${t.running?'A contagem de estudo continua.':pauseReminderText()}</p></div>${t.running?button('Pausar estudo','pause-timer','','quiet'):button('Retomar estudo','resume-study','','quiet')}</div>`;
}
function puzzle(){
  const t=state.timer,stage=PUZZLE_LEVELS[state.puzzle.level];
  const desvio=`<section class="card puzzle-play" aria-labelledby="puzzle-title"><div class="row wrap"><div><p class="eyebrow">Desvio · caminhos</p><h2 id="puzzle-title">${stage.name}</h2></div><span class="puzzle-turn-icon" aria-hidden="true">↻</span></div><p class="muted" id="puzzle-instructions">Gire as peças para ligar a entrada à saída. Não precisa usar todas.</p>${puzzleSessionStrip()}<div class="puzzle-board-wrap"><div class="puzzle-board" role="group" aria-label="Tabuleiro de caminhos, 3 linhas e 3 colunas" aria-describedby="puzzle-instructions">${stage.tiles.map((tile,i)=>`<button type="button" class="puzzle-tile" data-action="rotate-puzzle" data-id="${i}" aria-label="Peça ${i+1}"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="puzzle-pipe"><path class="puzzle-track" d="${tile.kind==='straight'?'M50 0V100':'M50 0V30Q50 50 70 50H100'}"/><path class="puzzle-line" d="${tile.kind==='straight'?'M50 0V100':'M50 0V30Q50 50 70 50H100'}"/></g></svg><span class="puzzle-hint-marker" hidden>Pista</span><span class="puzzle-connected-mark" aria-hidden="true" hidden>·</span></button>`).join('')}<span class="puzzle-endpoint puzzle-entry" style="top:${(Math.floor(stage.entry.index/3)+.5)/3*100}%" aria-hidden="true"><span>Entrada</span><span>→</span></span><span class="puzzle-endpoint puzzle-exit" style="top:${(Math.floor(stage.exit.index/3)+.5)/3*100}%" aria-hidden="true"><span>→</span><span>Saída</span></span></div></div><p class="puzzle-result" data-puzzle-result role="status" aria-live="polite"></p><div class="button-row puzzle-actions">${button('Pedir uma pista','puzzle-hint')}${button('Outro tabuleiro','next-puzzle','','quiet')}</div><p class="note-status">Clique, toque ou use Tab e Enter. As setas percorrem as peças. Sua rodada fica guardada ao sair.</p></section>`;
  return pageHead('Pausa e Puzzle','Um pequeno desvio. Entre, experimente e saia quando quiser.',go('Sair do puzzle','sessions','quiet'))+gameUI.picker()+
    `<div class="puzzle-layout">${state.games.selected==='desvio'?desvio:`<section class="card puzzle-play strategy-play" aria-labelledby="puzzle-title">${gameUI.panel(puzzleSessionStrip())}</section>`}<aside class="puzzle-aside"><section class="card puzzle-session"><h2>${t.running?'Estudo em andamento':t.pause.startedAt!==null?'Estudo em pausa':'Jogue no seu tempo'}</h2>${t.running||t.pause.startedAt!==null?`<p class="muted">${e(t.bookId?bookName(t.bookId):t.areaId?areaName(t.areaId):'Sessão livre')}</p><div class="puzzle-study-clock" data-clock>${clock(timerElapsed(t))}</div><p class="timer-hint" data-timer-hint role="status">${t.running?'A contagem de estudo continua. Você pode pausá-la aqui.':'A pausa não entra no tempo estudado.'}</p><div class="button-row">${t.running?button('Pausar estudo','pause-timer'):button('Retomar estudo','resume-study','','primary')}</div>${pauseOptions()}`:`<p class="muted">Não é preciso iniciar uma sessão para jogar.</p>${go('Ir para Sessões','sessions','quiet')}`}</section>${state.games.selected==='desvio'?`<section class="card puzzle-guide"><h2>Encontre seu caminho</h2><p>A entrada fica à esquerda e a saída à direita, nas linhas indicadas pelas setas.</p><p>O trecho ligado à entrada ganha uma linha contínua e um ponto em cada peça. As demais peças têm uma linha tracejada.</p><p>Uma pista indica uma peça e quantos giros fazer. Você pode trocar de tabuleiro a qualquer momento.</p></section>`:gameGuide()}</aside></div>`;
}
function gameGuide(){
  const kind=state.games.selected;
  const help={
    tictactoe:['Uma linha de cada vez','Você joga com × e começa. Forme uma linha, coluna ou diagonal com três símbolos. Tabuleiro cheio sem linha é empate.','Fácil varia as escolhas; médio procura vitórias e bloqueios; difícil joga de forma ótima.'],
    checkers:['Dama brasileira','As brancas começam. Pedras andam uma casa para a frente e capturam para ambos os lados. Damas percorrem diagonais livres.','A captura é obrigatória e deve levar o maior número de peças. Escolha cada salto marcado até completar a sequência. A promoção ocorre ao terminar na última linha.'],
    chess:['Cada peça, seu caminho','Você começa com as brancas. Escolha uma peça: os pontos indicam destinos legais. Rei em xeque precisa ser protegido.','Roque, en passant e promoção estão incluídos. Na promoção, escolha rainha, torre, bispo ou cavalo antes de concluir.']
  }[kind];
  return `<section class="card puzzle-guide"><h2>${help[0]}</h2><p>${help[1]}</p><p>${help[2]}</p>${kind!=='tictactoe'?'<p>A dificuldade muda a busca do bot. O nível difícil não equivale a um motor profissional.</p>':''}<details class="game-rules"><summary>Regras e empates</summary>${kind==='checkers'?'<p>Peças capturadas só saem ao fim da sequência e não podem ser saltadas novamente. Passar pela última linha durante a captura não promove a pedra.</p><p>Empates: terceira repetição; 15 lances de cada lado apenas com damas sem captura; finais regulamentares em 5 ou 15 lances e finais sem mudança de material em 30 ou 60 lances. Sem relógio de competição.</p><a href="https://fmjd64.org/rules-of-the-game/" target="_blank" rel="noopener noreferrer">Regras da IDF · variante brasileira</a>':kind==='chess'?'<p>Empates por rei afogado, material insuficiente, terceira repetição ou 50 lances sem captura nem movimento de peão são reconhecidos automaticamente. Não há relógio de partida.</p><p>Regras: chess.js 1.4.0, cópia local sob licença BSD-2-Clause.</p><a href="vendor/chess.LICENSE" target="_blank" rel="noopener">Licença do chess.js</a>':'<p>Três símbolos iguais em uma linha vencem. Se todas as casas estiverem ocupadas sem vencedor, a partida termina empatada.</p>'}</details></section>`;
}

function updatePuzzle(){
  const board=$('.puzzle-board');if(!board)return;
  const p=state.puzzle,stage=PUZZLE_LEVELS[p.level],progress=puzzleProgress(p);
  board.classList.toggle('solved',progress.solved);
  board.querySelectorAll('.puzzle-tile').forEach((tile,i)=>{
    const connected=progress.connected.has(i),hint=activePuzzleHint?.index===i&&!progress.solved;
    tile.classList.toggle('connected',connected);tile.classList.toggle('hinted',hint);
    const previous=Number(tile.dataset.turns??p.rotations[i]);
    const turns=previous+(p.rotations[i]-previous%4+4)%4;
    tile.dataset.turns=String(turns);tile.querySelector('.puzzle-pipe').style.transform=`rotate(${turns*90}deg)`;
    tile.querySelector('.puzzle-hint-marker').hidden=!hint;
    tile.querySelector('.puzzle-connected-mark').hidden=!connected;
    tile.setAttribute('aria-label',`Linha ${Math.floor(i/3)+1}, coluna ${i%3+1}. Caminho ${stage.tiles[i].kind==='straight'?'reto':'curvo'}: ${tileSides(p,i).map(s=>DIRECTION_NAMES[s]).join(' e ')}.${i===stage.entry.index?' Entrada à esquerda.':''}${i===stage.exit.index?' Saída à direita.':''}${connected?' Ligado à entrada.':''}${hint?' Peça da pista.':''} Girar 90 graus no sentido horário.`);
  });
  const status=$('[data-puzzle-result]');
  const message=progress.solved?'✓ Caminho completo. Outra rodada só quando você quiser.':puzzleMessage||'Siga o caminho a partir da entrada →';
  if(status.textContent!==message)status.textContent=message;
  const hintButton=$('[data-action=puzzle-hint]');if(hintButton)hintButton.disabled=progress.solved;
}
function sessions(){
  const t=state.timer;
  return pageHead('Um espaço para se dedicar','Escolha um cronômetro, uma contagem regressiva ou um horário limite.',`<div class="button-row">${go('Abrir puzzle','puzzle','quiet')}${button('Registrar manualmente','new-session')}</div>`)+
  `<div class="timer-layout"><section class="card timer-card"><h2>Sua sessão</h2><p class="muted">Tempo e duração são escolhas suas.</p><div class="section-gap">${select('Assunto (opcional)','timer-area',areaOptions(t.areaId))}${select('Livro (opcional)','timer-book',options(state.books,t.bookId))}${select('Modo do relógio','timer-mode',[['stopwatch','Cronômetro'],['countdown','Timer · contagem regressiva'],['deadline','Horário limite']].map(([value,label])=>`<option value="${value}" ${t.mode===value?'selected':''}>${label}</option>`).join(''))}${t.mode==='deadline'?field('Avisar na data e hora','timer-deadline',t.deadline===null?'':localDateTime(t.deadline),'datetime-local','required'):field(t.mode==='countdown'?'Duração do timer em minutos':'Duração desejada em minutos (opcional)','timer-target',t.targetMinutes,'number','min="1" max="1000000" placeholder="Sem duração definida"')}<p class="note-status">O aviso funciona enquanto o Hub estiver aberto. No horário limite, a hora marcada vale mesmo durante uma pausa.</p>${button('Ativar notificações do navegador','enable-timer-notifications','','quiet')}</div></section><section class="session-right"><section class="card session-clock-panel" aria-label="Relógio da sessão"><div class="session-clock-face" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53"/><path class="clock-marks" d="M60 12v5M108 60h-5M60 108v-5M12 60h5"/><g data-clock-hour><path d="M60 60V33"/></g><g data-clock-minute><path d="M60 60V23"/></g><g data-clock-second><path d="M60 66V18"/></g><circle class="clock-center" cx="60" cy="60" r="3"/></svg></div><div class="timer-clock" data-clock data-session-clock aria-label="${t.mode==='stopwatch'?'Tempo registrado':'Tempo restante'}">${clock(Math.ceil(timerDisplay(t)/1000)*1000)}</div><div class="session-time-totals"><span>Estudo <output data-study-total>${clock(Math.ceil(timerElapsed(t)/1000)*1000)}</output></span><span>Pausas <output data-pause-total>${clock(totalPauseElapsed(t))}</output></span></div><p class="timer-hint" data-timer-hint role="status">${t.running?'Sessão em andamento':t.pause.startedAt!==null?'Sessão pausada':'O cronômetro começa só quando você quiser.'}</p><div class="button-row">${t.running?button('Pausar','pause-timer'):button(timerFinished(t)?'Continuar com cronômetro':t.pause.startedAt!==null?'Continuar':'Iniciar','start-timer','','primary')}${button('Encerrar e registrar','finish-timer','',t.running||t.elapsedMs?'':'quiet')}${t.running||t.elapsedMs||t.pause.startedAt!==null?button('Descartar tempo','discard-timer','','quiet'):''}</div><p class="note-status">Pausas não entram no tempo registrado. Ao chegar ao limite, a contagem para e você recebe um aviso. Para estudar mais, continue com o cronômetro.</p>${pauseOptions(true)}</section><section class="session-history"><div class="row" style="margin-bottom:16px"><h2>Seu histórico</h2><small>${quantity(state.sessions.length,'registro')}</small></div>${state.sessions.length?`<div class="list">${[...state.sessions].reverse().map(s=>`<article class="card" style="margin-bottom:14px"><div class="row wrap"><div class="badge-row">${badge(areaName(s.areaId))}${s.bookId?badge(bookName(s.bookId),true):''}</div>${button('Editar','edit-session',`data-id="${s.id}"`,'quiet')}</div><h3>${minutesLabel(s.minutes)} · ${dateLabel(s.date)}</h3>${s.summary?`<p class="text-block">${e(s.summary)}</p>`:''}${s.next?`<div class="card-footer"><small>Próximo passo</small><p class="text-block">${e(s.next)}</p></div>`:''}</article>`).join('')}</div>`:empty('O histórico começa quando fizer sentido','Você pode usar todas as outras áreas sem registrar uma sessão.')}</section></section></div>`;
}
function evolution(){
  const cutoff=new Date();cutoff.setHours(0,0,0,0);if(evolutionPeriod!=='all')cutoff.setDate(cutoff.getDate()-Number(evolutionPeriod)+1);
  const filtered=state.sessions.filter(s=>!s.bookId&&(evolutionPeriod==='all'||new Date(`${s.date}T12:00:00`)>=cutoff));
  const total=filtered.reduce((sum,s)=>sum+s.minutes,0),parts=percentages(filtered);
  const studyNotes=state.notes.filter(n=>!n.bookId);
  return pageHead('Veja o caminho percorrido','Acompanhe a dedicação aos seus assuntos de estudo e suas descobertas.',button(state.prefs.showMetrics?'Ocultar métricas':'Mostrar métricas','toggle-metrics'))+
  `<div class="filters"><label for="period">Período</label><select id="period" data-period>${[['all','Todo o histórico'],['7','Últimos 7 dias'],['30','Últimos 30 dias']].map(([v,label])=>`<option value="${v}" ${evolutionPeriod===v?'selected':''}>${label}</option>`).join('')}</select></div>`+
  `${state.prefs.showMetrics?filtered.length?`<div class="grid"><section class="card"><small>Dedicação registrada</small><div class="metric">${minutesLabel(total)}</div><p class="muted">Em ${quantity(filtered.length,'sessão','sessões')}, no período escolhido.</p></section><section class="card"><h2>Tempo por área</h2>${parts.map(p=>`<div class="bar-row"><span>${e(areaName(p.areaId))}</span><div class="bar-track"><div class="bar-fill" style="width:${p.percent}%"></div></div><span>${Math.round(p.percent*10)/10}%</span></div>`).join('')}<small>Distribuição do seu histórico, sem proporções esperadas.</small></section></div>`:empty('Ainda não há tempo registrado neste período','Se quiser acompanhar dedicação, registre uma sessão. Suas anotações já podem contar seu percurso.'):`<div class="info-box">Métricas ocultas por sua escolha. Seus registros continuam disponíveis.</div>`}`+
  `<div class="section-title"><h2>Registros do seu percurso</h2></div><div class="grid"><section class="card"><h2>Ideias guardadas</h2><p class="muted">${studyNotes.length?`${quantity(studyNotes.length,'anotação','anotações')} de estudo, entre perguntas, reflexões e murais.`:'Notas, dúvidas e reflexões podem mostrar como suas ideias mudam.'}</p>${go('Revisitar minhas notas','notes','quiet')}</section><section class="card"><h2>Atividades</h2><p class="muted">${quantity(state.tasks.filter(t=>t.columnId===state.columns.at(-1)?.id).length,'atividade')} na última coluna do quadro.</p>${go('Meu quadro','board','quiet')}</section></div>`;
}
function settings(){return pageHead('Um espaço com a sua cara','Ajuste o ambiente e cuide dos registros que você construiu.')+`<div class="grid"><section class="card"><h2>Aparência</h2><div class="section-gap">${field('Nome no seu espaço','pref-name',profileName(),'text','maxlength="100" autocomplete="given-name"')}${select('Tema','pref-theme',choices(['light','dark','system'],state.prefs.theme).replace('>light<','>Claro<').replace('>dark<','>Escuro<').replace('>system<','>Seguir o computador<'))}<div class="palette-preview"><span class="toolbar-label">Identidade Hub LC</span><div class="button-row"><span class="palette-chip violet">Violeta</span><span class="palette-chip turquoise">Turquesa</span><span class="palette-chip yellow">Amarelo</span></div></div><label class="checkbox"><input type="checkbox" name="pref-metrics" ${state.prefs.showMetrics?'checked':''}> Mostrar métricas na evolução</label></div><div class="card-footer"><small>Horários, metas e proporções permanecem opcionais e sem valores iniciais.</small></div></section><section class="card"><h2>Seus dados</h2><p class="muted">Registros e arquivos ficam neste navegador e endereço. O backup completo inclui os arquivos disponíveis. Para acervos grandes, exporte só os registros e baixe cada arquivo.</p><div class="button-row section-gap">${button('Exportar backup','export','','primary')}${button('Importar backup','import')}${button('Só registros, sem arquivos','export-metadata','','quiet')}</div><div class="card-footer"><small>A importação substitui os registros atuais após sua confirmação. Limpar os dados do navegador também remove o salvamento local.</small></div></section><section class="card"><h2>Seu jeito de estudar</h2><p class="muted">Assuntos, áreas, grupos e colunas podem ser editados. As fontes ficam reunidas em Estudos. Você pode estudar e escrever sem ligar o cronômetro.</p><div class="button-row section-gap">${go('Organizar estudos','areas','quiet')}${button('Exportar estudos em MD','export-md','','quiet')}${button('Organizar colunas','columns','','quiet')}</div></section></div>`;}

function enhanceFilters(){
  const filters=$('#main .filters');if(view==='areas')return;if(!filters||![...filters.querySelectorAll('[data-query],[data-filter]')].length)return;
  const active=[...filters.querySelectorAll('input,select')].some(el=>el.value!=='');
  const selectors={areas:'.material-card,.document-card,.discovery-card,.study-note',documents:'.document-card',discoveries:'.discovery-card',board:'.task',books:'.book',notes:'.note-list-item'};
  const count=document.querySelectorAll('#main '+(selectors[view]||'.card').split(',').join(',#main ')).length;
  const message=`${count} ${count===1?'resultado':'resultados'}${active?' com os filtros atuais':''}`;
  const summary=document.createElement('div');summary.className='filter-summary';summary.innerHTML=`<p class="count">${e(message)}</p>${active?button('Limpar filtros','clear-filters','','quiet'):''}`;
  filters.after(summary);
  clearTimeout(resultAnnouncement);resultAnnouncement=setTimeout(()=>{const status=$('#navigation-status');if(status)status.textContent=message;},300);
}
function applySearch(el){query=el.value;render();if(view==='areas')rememberStudyContext();}
document.addEventListener('compositionend',event=>{if(event.target.matches('[data-query]'))applySearch(event.target);if(event.target.matches('[data-catalog-search],[data-panel-search]'))event.target.dispatchEvent(new Event('input',{bubbles:true}));});
function requestDialogClose(){
  const form=$('#editor-form');if(form?.dataset.busy==='true')return;
  if(form&&JSON.stringify([...new FormData(form)])!==dialogDraft){const prompt=dialog.querySelector('[data-discard-prompt]');prompt.hidden=false;prompt.querySelector('button').focus();return;}
  closeDialog();
}
dialog.addEventListener('cancel',event=>{event.preventDefault();requestDialogClose();});
let parentNoteDialog=null;
function closeDialog(result=''){
  if(parentNoteDialog){const parent=parentNoteDialog;parentNoteDialog=null;dialog.replaceChildren(...parent.nodes);saveCallback=parent.save;deleteCallback=parent.remove;dialogDraft=parent.draft;dialogOpener=parent.opener;dialog.returnValue='';const control=dialog.querySelector(`[name="${parent.field}"]`);control.innerHTML=parent.field==='areaId'?areaOptions(parent.created||control.value):options(state[parent.collection],parent.created||control.value);control.focus();return;}
  const wasOpen=dialog.open;dialog.close(result);if(!wasOpen)return;
  if(result==='saved'&&dialogOpener?.page!==renderedPage&&view==='notes')($('#note-body')||$('.sticky textarea')||$('#main h1'))?.focus();else restoreFocus(dialogOpener);
}
function openForm(title,body,onSave,onDelete=null,label='Salvar'){
  if(!dialog.open)dialogOpener=focusSnapshot();
  saveCallback=onSave;deleteCallback=onDelete;
  dialog.innerHTML=`<form id="editor-form"><header class="dialog-head"><h2 id="dialog-title">${e(title)}</h2><button type="button" data-action="close-dialog" aria-label="Fechar">×</button></header><div class="dialog-body">${body}<p class="error" id="form-error" role="alert" tabindex="-1"></p><section class="discard-prompt" data-discard-prompt hidden role="group" aria-label="Alterações não salvas"><p>Há alterações neste formulário. Deseja continuar editando ou descartá-las?</p><div class="button-row">${button('Continuar editando','continue-editing','','primary')}${button('Descartar alterações','discard-changes','','danger')}</div></section><footer class="dialog-footer">${onDelete?button('Excluir','delete-record','','danger'):''}<div class="button-row">${button('Cancelar','close-dialog')}<button type="submit" class="btn primary">${e(label)}</button></div></footer></div></form>`;
  dialogDraft=JSON.stringify([...new FormData($('#editor-form'))]);
  dialog.returnValue='';
  dialog.showModal();
  (dialog.querySelector('input:not([type=hidden]),select,textarea')||dialog.querySelector('.dialog-footer [data-action=close-dialog]')).focus();
}
function confirmAction(title,text,onConfirm,label='Confirmar'){openForm(title,`<p>${text}</p>`,async()=>{await onConfirm();return true;},null,label);dialog.querySelector('[type=submit]').classList.add('destructive');}
function replaceRecord(collection,record){const i=state[collection].findIndex(x=>x.id===record.id);if(i<0)state[collection].push(record);else state[collection][i]=record;}
function removeStudySubjects(ids){
  const removed=new Set(ids);
  state.areas=state.areas.filter(a=>!removed.has(a.id));
  for(const list of ['documents','materials','tasks','books','notes','sessions'])for(const item of state[list])if(removed.has(item.areaId))item.areaId='';
  for(const d of state.discoveries)d.areaIds=d.areaIds.filter(id=>!removed.has(id));
  if(removed.has(state.timer.areaId))state.timer.areaId='';
  if(removed.has(areaFilter))areaFilter='';
}
function deleteRecord(collection,id){
  const item=state[collection].find(x=>x.id===id);
  const remove=()=>{
    if(collection==='books'&&preserveBookContents&& (item.journal||item.nextStep||item.cover||item.space?.description||['images','materials','topics'].some(key=>spaceItems(item,key).length))){
      const preserved={id:uid(),title:'Registros de '+item.title,body:[item.journal,item.nextStep?'Próxima leitura: '+item.nextStep:'',item.page!==''?'Página: '+item.page:'',item.chapter].filter(Boolean).join('\n\n'),kind:'text',category:'Anotação',areaId:item.areaId,bookId:'',materialId:'',page:'',stickies:[],updatedAt:new Date().toISOString(),space:structuredClone(item.space||{})};
      if(item.cover){preserved.space.images??=[];preserved.space.images.push({...item.cover,id:uid(),title:'Capa de '+item.title});}
      state.notes.push(preserved);for(const n of state.notes.filter(n=>n.bookId===id)){const board=n.visual||n;const imageIds=new Set(board.stickies.map(p=>p.imageId).filter(Boolean));const moved=(preserved.space.images||[]).filter(i=>imageIds.has(i.id));if(moved.length){n.space??={};n.space.images??=[];for(const image of moved){const copied={...image,id:uid()};n.space.images.push(copied);for(const sticky of board.stickies)if(sticky.imageId===image.id)sticky.imageId=copied.id;}}}
    }
    if(['documents','discoveries'].includes(collection))for(const own of [...state.books,...state.notes])for(const m of spaceItems(own,'materials'))if(m[collection==='documents'?'documentId':'discoveryId']===id){if(collection==='documents')Object.assign(m,{fileName:item.fileName,sha256:item.sha256,size:item.size,format:item.format||'pdf'});else m.url=item.url;delete m[collection==='documents'?'documentId':'discoveryId'];}
    state[collection]=state[collection].filter(x=>x.id!==id);
    if(collection==='areas'){removeStudySubjects([id]);divisionFilter='';}
    if(collection==='books'){
      if(!preserveBookContents)for(const own of state.notes.filter(n=>n.bookId===id)){const n=own.visual||own;const removed=new Set(n.stickies.filter(p=>p.imageId&&!spaceItems(own,'images').some(i=>i.id===p.imageId)).map(p=>p.id));n.stickies=n.stickies.filter(p=>!removed.has(p.id));n.connections=(n.connections||[]).filter(c=>!removed.has(c.from)&&!removed.has(c.to));}
      for(const list of ['notes','sessions'])for(const x of state[list])if(x.bookId===id)x.bookId='';
      if(state.timer.bookId===id)state.timer.bookId='';noteFilter='';if(selectedBook===id)selectedBook='';
    }
    if(collection==='materials')for(const n of state.notes)if(n.materialId===id)n.materialId='';
    if(collection==='discoveries'){
      for(const list of ['notes','tasks'])for(const x of state[list])if(x.discoveryId===id)x.discoveryId='';
      if(selectedDiscovery===id)selectedDiscovery='';
      if(noteDiscoveryFilter===id)noteDiscoveryFilter='';
    }
    if(collection==='documents'){for(const list of ['notes','tasks'])for(const x of state[list])if(x.documentId===id)x.documentId='';if(selectedDocument===id)selectedDocument='';if(noteDocumentFilter===id)noteDocumentFilter='';}
    if(collection==='notes'&&selectedNote===id)selectedNote='';
    const persisted=save();if(persisted&&collection==='documents'&&!spaceFiles(state).some(d=>d.sha256===item.sha256))pdfFileStore('delete',item.sha256).catch(err=>toast(err.message,'error'));render();if(persisted)toast('Registro excluído.','success');
  };
  let preserveBookContents=true;
  if(collection==='books')openForm('Excluir livro?',`<p>Excluir “${e(item.title)}”? Anotações e sessões vinculadas serão preservadas e ficarão independentes. Arquivos compartilhados permanecem guardados.</p>`+select('Caderno, capa, galeria e materiais próprios','contents','<option value="keep">Preservar como uma anotação independente</option><option value="remove">Excluir os conteúdos próprios deste livro</option>'),f=>{preserveBookContents=f.contents==='keep';remove();return true;},null,'Excluir livro');
  else confirmAction('Excluir registro?',`Excluir “${e(item?.title||item?.name||'esta sessão')}”? ${collection==='notes'?'Texto, destaques, tópicos, galeria, materiais e quadro desta anotação serão removidos. Arquivos e fontes compartilhados serão preservados.':'Anotações vinculadas e materiais referenciados por outros espaços serão preservados.'}`,remove,'Excluir');
}
function areaForm(id,onCreated=null){
  const a=state.areas.find(x=>x.id===id)||{id:uid(),name:'',division:divisionFilter||'Outros',description:''};
  const names=divisionNames().filter(name=>name!=='Outros'),current=divisionFor(a);
  const areaSelect=`<label class="field"><span>Área (obrigatória)</span><select name="division" required data-subject-division aria-describedby="division-help"><option value="">Selecione uma área</option>${names.map((name,index)=>`<option value="existing:${index}" ${name===current?'selected':''}>${e(name)}</option>`).join('')}<option value="new">+ Criar nova área</option></select></label>`;
  openForm(id?'Editar assunto':'Novo assunto',field('Nome','name',a.name,'text','required maxlength="500"')+areaSelect+`<div data-new-division hidden>${field('Nome da nova área','newDivision','','text','disabled maxlength="100"')}</div><p class="note-status" id="division-help">Selecione uma área existente ou escolha “Criar nova área”. O assunto será vinculado à área ao salvar.</p>`+field('Grupo (opcional)','subgroup',subgroupFor(a),'text','maxlength="100" list="subject-subgroups" placeholder="Escolha ou digite um novo grupo"')+`<datalist id="subject-subgroups">${[...new Set(state.studyGroups.map(g=>g.name))].map(name=>`<option value="${e(name)}"></option>`).join('')}</datalist>`+textfield('Descrição (opcional)','description',a.description,'maxlength="200000"'),f=>{
    let division=names.find((name,index)=>f.division===`existing:${index}`);
    if(f.division==='new'){
      const name=f.newDivision?.trim();
      if(!name||name.toLocaleLowerCase('pt-BR')==='outros')throw new Error('Informe o nome da nova área.');
      division=names.find(existing=>existing.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))||name;
    }
    if(!division)throw new Error('Selecione uma área existente ou crie uma nova área.');
    const subgroup=f.subgroup.trim();if(subgroup&&!state.studyGroups.some(g=>g.division===division&&g.name===subgroup))state.studyGroups.push({division,name:subgroup});const record={id:a.id,name:f.name.trim(),division,subgroup,description:f.description};replaceRecord('areas',record);if(onCreated){onCreated(record);return true;}save();openStudy(a.id);return true;
  },id?()=>deleteRecord('areas',id):null);
}

function materialForm(id){
  const divisionAreas=state.areas.filter(a=>divisionFor(a)===divisionFilter);
  const m=state.materials.find(x=>x.id===id)||{id:uid(),title:'',areaId:areaFilter||(divisionAreas.length===1?divisionAreas[0].id:''),url:'',kind:'Leitura',description:''};
  openForm(id?'Editar conteúdo':'Novo conteúdo',field('Título','title',m.title,'text','required maxlength="500"')+select('Assunto (opcional)','areaId',areaOptions(m.areaId,'Organizar depois'))+select('Formato','kind',choices(['Documentação','Videoaula','Leitura','Artigo','Exercício','Projeto','Outro'],m.kind))+field('Link (opcional)','url',m.url,'url','maxlength="4000" placeholder="https://…"')+textfield('Objetivo, origem ou observações (opcional)','description',m.description,'maxlength="200000"'),f=>{if(f.url&&!safeUrl(f.url))throw new Error('Use um endereço HTTP ou HTTPS válido.');replaceRecord('materials',{id:m.id,...f,title:f.title.trim(),url:safeUrl(f.url)});save();if(view==='areas'&&f.areaId!==areaFilter)openStudy(f.areaId,f.areaId?'subject':'unassigned');else render();return true;},id?()=>deleteRecord('materials',id):null);
}
function taskForm(id,link={}){
  const t=state.tasks.find(x=>x.id===id)||{id:uid(),title:link.title||'',discoveryId:link.discoveryId||'',documentId:link.documentId||'',areaId:link.areaId??areaFilter,columnId:state.columns[0].id,kind:'Estudo',details:link.details||'',duration:'',due:'',plannedDate:link.plannedDate||''};
  openForm(id?'Editar atividade':'Nova atividade',field('O que você quer fazer?','title',t.title,'text','required maxlength="500"')+`<div class="form-grid">${select('Assunto (opcional)','areaId',areaOptions(t.areaId))}${select('Coluna','columnId',state.columns.map(c=>`<option value="${c.id}" ${t.columnId===c.id?'selected':''}>${e(c.name)}</option>`).join(''))}${select('Tipo','kind',choices(['Estudo','Aula','Leitura','Exercício','Projeto','Revisão','Reflexão'],t.kind))}${field('Duração desejada em minutos (opcional)','duration',t.duration,'number','min="1" max="1000000" placeholder="Sem duração definida"')}${field('Prazo (opcional)','due',t.due,'date')}${field('Planejar para o dia (opcional)','plannedDate',t.plannedDate||'','date','min="0001-01-01" max="9999-12-31"')}</div>`+select('Documento de origem (opcional)','documentId',options(state.documents,t.documentId||''))+select('Descoberta de origem (opcional)','discoveryId',options(state.discoveries,t.discoveryId||''))+textfield('Objetivo, materiais ou critério de conclusão (opcional)','details',t.details,'maxlength="200000"')+(t.plannedDate===today()?button('Retirar de hoje, mantendo no Quadro','unplan-task',`data-id="${t.id}"`,'quiet'):''),f=>{if(f.plannedDate&&!validLocalDate(f.plannedDate))throw new Error('Escolha uma data de planejamento válida.');commitDay(s=>{const record={...t,...f,title:f.title.trim()};if(f.columnId===s.dayPlanning.completionColumnId&&t.columnId!==f.columnId)record.previousColumnId=t.columnId;const i=s.tasks.findIndex(x=>x.id===t.id);if(i<0)s.tasks.push(record);else s.tasks[i]=record;});return true;},id?()=>deleteRecord('tasks',id):null);
}
function bookForm(id,onCreated=null){
  const b=state.books.find(x=>x.id===id)||{id:uid(),title:'',author:'',status:'',page:'',total:'',chapter:'',areaId:''};
  openForm(id?'Ajustar leitura':'Novo livro',field('Título','title',b.title,'text','required maxlength="500"')+field('Autor (opcional)','author',b.author,'text','maxlength="500"')+bookReadingFields(b),f=>{validateBookReading(f);const record={...b,...f,title:f.title.trim()};replaceRecord('books',record);if(onCreated){onCreated(record);return true;}save();render();return true;},id?()=>deleteRecord('books',id):null);
}
function linkedNoteForm(collection){
  const fieldName={areas:'areaId',books:'bookId',discoveries:'discoveryId'}[collection];
  if(!fieldName)return;
  const parent={nodes:[...dialog.childNodes],save:saveCallback,remove:deleteCallback,draft:dialogDraft,opener:dialogOpener,field:fieldName,collection};
  // Detach the actual form so input values, open panels and unsaved text survive.
  dialog.replaceChildren();
  const created=record=>{parent.created=record.id;save();render();};
  if(collection==='areas')areaForm(null,created);
  if(collection==='books')bookForm(null,created);
  if(collection==='discoveries'){
    openForm('Nova descoberta',field('Título','title','','text','required maxlength="500"')+field('Link','url','','url','required maxlength="4000"')+select('Formato','kind',choices(DISCOVERY_KINDS,'Artigo'))+textfield('Primeira ideia (opcional)','description','','maxlength="200000"'),f=>{
      const d=makeDiscovery(f.url,f.title,f.description),existing=state.discoveries.find(x=>x.url===d.url);
      if(existing){created(existing);return true;}
      d.kind=f.kind;state.discoveries.push(d);created(d);return true;
    });
  }
  parentNoteDialog=parent;
}
const noteLinkSelect=(label,name,items,collection)=>`<div class="note-link-field">${select(label,name,items)}${button('+ Criar','note-create-linked',`data-collection="${collection}" aria-label="Criar ${collection==='areas'?'assunto':collection==='books'?'livro':'descoberta'} sem sair da anotação"`,'quiet')}</div>`;
function noteForm(id,kind='text',link={}){
  if(!id)rememberStudyOrigin();
  const n=state.notes.find(x=>x.id===id)||{id:uid(),title:'',body:'',videoUrl:'',videoPosition:'',discoveryId:link.discoveryId||'',documentId:link.documentId||'',kind,category:'Anotação',areaId:link.areaId||areaFilter||'',bookId:link.bookId||'',materialId:link.materialId||'',page:link.page||'',stickies:[],updatedAt:new Date().toISOString()};
  openForm(id?'Detalhes da anotação':kind==='canvas'?'Novo mural':'Nova anotação',field('Título','title',n.title,'text','required maxlength="500"')+`<div class="form-grid">${select('Tipo de registro','category',choices(['Anotação','Trecho','Reflexão','Dúvida'],n.category))}${noteLinkSelect('Assunto (opcional)','areaId',areaOptions(n.areaId),'areas')}${noteLinkSelect('Livro (opcional)','bookId',options(state.books,n.bookId),'books')}${field('Página do trecho ou referência (opcional)','page',n.page,'text','maxlength="50"')}${select('Conteúdo (opcional)','materialId',options(state.materials,n.materialId))}${noteLinkSelect('Descoberta (opcional)','discoveryId',options(state.discoveries,n.discoveryId||''),'discoveries')}${select('Documento (opcional)','documentId',options(state.documents,n.documentId||''))}</div><details class="form-details" ${n.sourceUrl?'open':''}><summary>Vincular artigo ou site como fonte</summary>${field('Link da fonte (opcional)','sourceUrl',n.sourceUrl||'','url','maxlength="4000" placeholder="https://…"')}${field('Título da fonte (opcional)','sourceTitle',n.sourceTitle||'','text','maxlength="500"')}</details><details class="form-details" ${n.videoUrl?'open':''}><summary>Vincular vídeo diretamente</summary>${field('Link do vídeo (opcional)','videoUrl',n.videoUrl||'','url','maxlength="4000" placeholder="https://youtube.com/watch?v=…"')}${field('Momento do vídeo (opcional)','videoPosition',n.videoPosition||'','text','maxlength="50" placeholder="08:42 ou 1:02:10"')}<p class="note-status">No YouTube, a referência abre no momento escolhido. Você também pode vincular um vídeo salvo na aba Links e vídeos.</p></details>`,f=>{if(f.sourceUrl&&!safeUrl(f.sourceUrl))throw new Error('Use um endereço HTTP ou HTTPS válido para a fonte.');if(f.sourceTitle.trim()&&!f.sourceUrl)throw new Error('Informe o link da fonte.');if(f.videoUrl&&!safeUrl(f.videoUrl))throw new Error('Use um endereço HTTP ou HTTPS válido para o vídeo.');if(f.videoPosition&&!f.videoUrl)throw new Error('Informe o link do vídeo para guardar o momento.');if(n.visual)n.visual.title=f.title.trim();replaceRecord('notes',{...n,...f,sourceUrl:safeUrl(f.sourceUrl),sourceTitle:f.sourceTitle.trim(),videoUrl:safeUrl(f.videoUrl),title:f.title.trim(),updatedAt:new Date().toISOString()});selectedNote=n.id;if(selectedBook&&selectedBook===f.bookId&&view==='books'){bookTab=n.kind==='canvas'?'canvas':'topics';}else if(f.bookId){selectedBook=f.bookId;view='books';bookTab=n.kind==='canvas'?'canvas':'topics';}else {view='notes';areaFilter='';}noteTab=n.kind==='canvas'?'canvas':'notebook';query='';noteFilter='';noteDiscoveryFilter='';noteDocumentFilter='';save();render();return true;},id?()=>deleteRecord('notes',id):null,id?'Salvar detalhes':'Criar');
}
function sessionForm(id,fromTimer=false){
  const s=state.sessions.find(x=>x.id===id)||{id:uid(),areaId:fromTimer?state.timer.areaId:'',bookId:fromTimer?state.timer.bookId:'',minutes:fromTimer?Math.max(.01,Math.round(timerElapsed(state.timer)/600)/100):'',date:today(),summary:'',next:''};
  openForm(id?'Editar sessão':'Registrar sessão',`<div class="form-grid">${select('Assunto (opcional)','areaId',areaOptions(s.areaId))}${select('Livro (opcional)','bookId',options(state.books,s.bookId))}${field('Tempo estudado em minutos','minutes',s.minutes,'number','required min="0.01" max="1000000" step="0.01"')}${field('Data','date',s.date,'date','required')}</div>`+textfield('O que você fez ou descobriu? (opcional)','summary',s.summary,'maxlength="200000"')+textfield('Por onde quer retomar? (opcional)','next',s.next,'maxlength="200000"'),f=>{replaceRecord('sessions',{id:s.id,...f,minutes:Number(f.minutes)});if(fromTimer)state.timer=resetTimer(state.timer);save();render();return true;},id?()=>deleteRecord('sessions',id):null);
}
function columnsForm(){
  const cols=structuredClone(state.columns);
  openForm('Organizar colunas',`<p class="muted" style="margin-bottom:18px">Altere os nomes ou adicione uma coluna. Colunas vazias podem ser removidas.</p><div id="column-fields">${cols.map(c=>`<div class="row" style="margin-bottom:10px"><label style="flex:1"><span class="sr-only">Nome da coluna</span><input name="column-${c.id}" value="${e(c.name)}" required maxlength="500"></label>${button('Remover','remove-column',`data-id="${c.id}" ${state.tasks.some(t=>t.columnId===c.id)?'disabled':''}`,'quiet')}</div>`).join('')}</div>${button('+ Coluna','add-column','','quiet')}`,f=>{
    const next=Object.entries(f).filter(([name])=>name.startsWith('column-')).map(([name,value])=>({id:name.slice(7),name:value.trim()}));
    if(!next.length)throw new Error('Mantenha pelo menos uma coluna.');
    if(next.some(c=>!c.name))throw new Error('Dê um nome para cada coluna.');
    if(state.tasks.some(t=>!next.some(c=>c.id===t.columnId)))throw new Error('Mova as atividades antes de remover sua coluna.');
    commitDay(s=>{s.columns=next;for(const key of ['completionColumnId','reopenColumnId'])if(!next.some(c=>c.id===s.dayPlanning[key]))s.dayPlanning[key]='';for(const t of s.tasks)if(t.previousColumnId&&!next.some(c=>c.id===t.previousColumnId))t.previousColumnId='';});return true;
  });
}
async function exportData(raw=false,metadataOnly=false){
  if(spaceBusy){toast('Aguarde os arquivos terminarem de ser guardados para exportar.','warning');return;}
  try{
    let content,missing=[];
    if(raw)content=localStorage.getItem(STORAGE_KEY)||'';
    else if(metadataOnly)content=JSON.stringify(state,null,2);
    else{
      toast('Preparando backup completo…');
      const snapshot=structuredClone(state),result=await pdfBackupFiles(spaceFiles(snapshot));missing=result.missing;
      content=JSON.stringify({...snapshot,documentFiles:result.files,missingDocumentFiles:missing},null,2);
    }
    const blob=new Blob([content],{type:'application/json'});
    if(!metadataOnly&&blob.size>256*1024*1024)throw new Error('Este backup supera 256 MB. Exporte os registros sem arquivos e baixe os documentos individualmente.');
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`hub-lc-${raw?'recuperacao-':metadataOnly?'registros-':''}${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast(missing.length?`Backup preparado, mas ${quantity(missing.length,'documento sem arquivo disponível não foi incluído','documentos sem arquivo disponível não foram incluídos')}.`:metadataOnly?'Registros exportados sem os arquivos originais.':'Backup completo preparado.',missing.length?'warning':'success');
  }catch(err){toast(err.message,'error');}
}
let importVersion=0;
async function importData(file){
  if(!file)return;
  if(spaceBusy){toast('Aguarde os arquivos terminarem de ser guardados antes de importar.','warning');return;}
  const version=++importVersion;
  try{
    if(file.size>256*1024*1024)throw new Error('Use um backup de até 256 MB.');
    const parsed=JSON.parse(await file.text()),{documentFiles=[],missingDocumentFiles,...records}=parsed;
    const candidate=validateState(records),decoded=await decodePdfBackup(spaceFiles(candidate),documentFiles);
    const imageHashes=new Set([...candidate.books,...candidate.notes].flatMap(item=>[...(item.cover?[item.cover]:[]),...spaceItems(item,'images')]).map(i=>i.sha256));
    for(const file of decoded)if(imageHashes.has(file.sha256)){let bitmap;try{bitmap=await createImageBitmap(file.blob);if(bitmap.width*bitmap.height>IMAGE_PIXELS)throw new Error('O backup contém imagem acima de 40 milhões de pixels.');}finally{bitmap?.close();}}
    if(version!==importVersion)return;
    pendingImport=candidate;pendingPdfFiles=decoded;
    pendingImport.timer=pauseTimer(pendingImport.timer);
    confirmAction('Importar este backup?',`O arquivo contém ${quantity(pendingImport.notes.length,'anotação','anotações')}, ${quantity(pendingImport.sessions.length,'sessão','sessões')} e ${quantity(pendingImport.documents.length,'documento')}, com ${quantity(decoded.length,'arquivo incluído','arquivos incluídos')} e ${quantity(spaceFiles(candidate).filter(f=>!decoded.some(d=>d.sha256===f.sha256)).length,'referência de arquivo não incluído','referências de arquivos não incluídos')} (recuperáveis pelo original). A importação substituirá os registros atuais deste navegador. Exporte uma cópia antes, se quiser preservá-los.`,async()=>{
      for(const item of decoded)await pdfFileStore('put',item.sha256,item.blob);
      try{writeState(localStorage,candidate);}catch{throw new Error('Não foi possível guardar o backup no navegador. Seus registros atuais foram preservados.');}
      gameUI.reset();state=candidate;activePuzzleHint=null;puzzleMessage='';pendingImport=null;pendingPdfFiles=[];recovery=false;unsaved=false;selectedNote='';selectedDocument='';noteDocumentFilter='';view='home';render();toast('Backup importado.','success');
    },'Substituir e importar');
  }catch(err){toast(err.message==='Unexpected end of JSON input'?'O arquivo não contém um backup válido.':err.message,'error');}
}
function localDateTime(timestamp){
  const date=new Date(timestamp);
  return new Date(timestamp-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}
function timerLimitMessage(){if(timerFinished(state.timer))return (state.timer.mode==='deadline'?'Você alcançou o horário limite. ':'')+'Tempo programado concluído. A contagem está parada. Você pode registrar a sessão ou continuar com o cronômetro.';return state.timer.mode==='deadline'?'Você alcançou o horário limite que escolheu. Pode continuar ou encerrar quando quiser.':'Você alcançou a duração que escolheu. Pode continuar ou encerrar quando quiser.';}
async function enableTimerNotifications(){
  if(!('Notification' in window)||!window.isSecureContext){toast('As notificações do navegador não estão disponíveis aqui. O aviso continuará aparecendo no Hub.');return;}
  try{const permission=await Notification.requestPermission();toast(permission==='granted'?'Notificações ativadas. Mantenha o Hub aberto para receber os avisos.':'O aviso continuará aparecendo no Hub. Para ativar notificações, use as permissões do navegador.');}catch{toast('Não foi possível ativar notificações. O aviso continuará aparecendo no Hub.');}
}
function showTimerAlert(){
  let alert=$('#timer-limit-alert');
  if(!state.timer.targetNotified||state.timer.alertDismissed){alert?.remove();return;}
  if(!alert){alert=document.createElement('div');alert.id='timer-limit-alert';alert.className='timer-limit-alert';alert.setAttribute('role','alert');document.body.append(alert);}
  const message=timerLimitMessage();
  if(alert.dataset.message!==message){alert.dataset.message=message;alert.innerHTML=`<div><strong>Tempo programado atingido</strong><p>${e(message)}</p></div><button type="button" class="btn" data-dismiss-timer-alert>Entendi</button>`;alert.querySelector('button').onclick=()=>{state.timer.alertDismissed=true;save();showTimerAlert();};}
}
let homeCalendarDay=today(),homeGreetingHour=new Date().getHours();
function tick(){
  const day=today(),hour=new Date().getHours();if(day!==homeCalendarDay||hour!==homeGreetingHour){homeCalendarDay=day;homeGreetingHour=hour;if(view==='home'){render();return;}}
  if(recovery)return;
  const now=Date.now(),completed=completeTimer(state.timer,now);
  if(completed!==state.timer){state.timer=completed;save();render();return;}
  document.querySelectorAll('[data-pause-clock]').forEach(el=>el.textContent=clock(pauseElapsed(state.timer,now)));
  document.querySelectorAll('[data-pause-total]').forEach(el=>el.textContent=clock(totalPauseElapsed(state.timer,now)));
  document.querySelectorAll('[data-study-total]').forEach(el=>el.textContent=clock(Math.ceil(timerElapsed(state.timer,now)/1000)*1000));
  const elapsed=timerElapsed(state.timer,now),notices=timerNotices(state.timer,now);
  if(notices.study){state.timer.targetNotified=true;state.timer.alertDismissed=false;}
  if(notices.pause)state.timer.pause.notified=true;
  if(notices.study||notices.pause){
    save();const message=notices.study?timerLimitMessage():'O tempo da pausa que você escolheu passou. Retome quando quiser.';toast(message);
    if('Notification' in window&&Notification.permission==='granted')try{const notification=new Notification('Hub LC · '+(notices.study?'Tempo programado atingido':'Fim da pausa'),{body:message,tag:'hub-lc-timer'});notification.onclick=()=>{window.focus();notification.close();};}catch{/* O aviso no Hub permanece disponível. */}
  }
  if(notices.study&&timerFinished(state.timer,now)){render();return;}
  showTimerAlert();
  document.querySelectorAll('[data-session-clock]').forEach(el=>el.textContent=clock(Math.ceil(timerDisplay(state.timer,now)/1000)*1000));
  document.querySelectorAll('[data-clock]:not([data-session-clock])').forEach(el=>el.textContent=clock(elapsed));
  const seconds=(view==='sessions'?timerDisplay(state.timer,now):elapsed)/1000;for(const [part,angle] of [['hour',seconds/120],['minute',seconds/10],['second',seconds*6]])$(`[data-clock-${part}]`)?.setAttribute('transform',`rotate(${angle%360} 60 60)`);
  const hint=$('[data-timer-hint]');
  if(hint){
    const message=state.timer.targetNotified?timerLimitMessage():state.timer.running?(view==='puzzle'?'A contagem de estudo continua. Você pode pausá-la aqui.':'Sessão em andamento'):state.timer.pause.startedAt!==null?'Sessão pausada. Retome quando quiser.':state.timer.mode==='deadline'?'Defina o horário limite e clique em Iniciar.':state.timer.mode==='countdown'?'Defina a duração e clique em Iniciar.':'O cronômetro começa só quando você quiser.';
    if(hint.textContent!==message)hint.textContent=message;
  }
  document.querySelectorAll('[data-pause-reminder]').forEach(el=>el.textContent=pauseReminderText(now));
}
function moveTask(id,columnId){try{commitDay(s=>movePlannedTask(s,id,columnId));toast('Atividade movida.');}catch(err){toast(err.message,'error');}}
let noteSelection=null,selectingNote=false,selectionTimer;
const markerIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m14 3 7 7-9 9H5v-7zM11 6l7 7M5 19l-2 3h8"/></svg>';
function textEditor(n){return `<div class="highlight-editor"><div class="highlight-backdrop" aria-hidden="true">${highlightMarkup(n)}</div><label class="sr-only" for="note-body">Texto de ${e(n.title)}</label><textarea id="note-body" class="document" data-note-body="${n.id}" maxlength="200000" placeholder="Escreva do seu jeito. Uma ideia, uma pergunta, uma reflexão…">${e(n.body)}</textarea></div><div class="selection-tools" hidden role="toolbar" aria-label="Ferramentas do trecho selecionado"><div class="selection-actions">${button(markerIcon,'marker-palette','aria-label="Marcador de texto" title="Marcador de texto" aria-expanded="false" aria-controls="marker-palette"')}${button('⌫','mark-selection','data-color="" aria-label="Remover marcação" title="Remover marcação"')}</div><div id="marker-palette" class="marker-palette" hidden role="group" aria-label="Cor do marcador">${[['yellow','Amarelo'],['green','Verde'],['pink','Rosa']].map(([color,label])=>button(`<span class="marker-dot marker-${color}"></span><span class="sr-only">${label}</span>`,'mark-selection',`data-color="${color}" aria-label="${label}" title="${label}"`,'marker-swatch')).join('')}</div></div>`;}
function hideNoteTools(){clearTimeout(selectionTimer);selectionTimer=null;const tools=$('.selection-tools');if(tools)tools.hidden=true;noteSelection=null;}
function positionNoteTools(x,y){const tools=$('.selection-tools');if(!tools)return;const width=tools.offsetWidth,height=tools.offsetHeight;tools.style.left=Math.max(8,Math.min(innerWidth-width-8,x-width/2))+'px';tools.style.top=Math.max(8,Math.min(innerHeight-height-8,y-height-14))+'px';}
function scheduleNoteTools(){clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{selectionTimer=null;if(document.activeElement?.id==='note-body')showNoteTools();},160);}
function showNoteTools(event){
  clearTimeout(selectionTimer);selectionTimer=null;
  const editor=$('#note-body'),tools=$('.selection-tools');if(!editor||!tools||selectingNote)return;
  const start=editor.selectionStart,end=editor.selectionEnd;if(start===end){hideNoteTools();return;}
  const rect=editor.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;
  noteSelection={noteId:editor.dataset.noteBody,start,end};tools.hidden=false;$('#marker-palette').hidden=true;$('[data-action=marker-palette]').setAttribute('aria-expanded','false');
  const x=event?.clientX??Math.min(rect.right-20,rect.left+140),y=event?.clientY??Math.max(90,rect.top+50);tools.dataset.x=x;tools.dataset.y=y;positionNoteTools(x,y);
}
function openMarkerPalette(){const tools=$('.selection-tools'),palette=$('#marker-palette');if(!tools||!noteSelection)return;palette.hidden=!palette.hidden;$('[data-action=marker-palette]').setAttribute('aria-expanded',String(!palette.hidden));positionNoteTools(Number(tools.dataset.x),Number(tools.dataset.y));if(!palette.hidden)palette.querySelector('button').focus();}
function highlightMarkup(n){let cursor=0,html='';for(const h of n.highlights||[]){html+=e(n.body.slice(cursor,h.start))+`<mark class="marker-${h.color}">${e(n.body.slice(h.start,h.end))}</mark>`;cursor=h.end;}return html+e(n.body.slice(cursor))+'\n';}
function updateHighlightBackdrop(){const editor=$('#note-body'),backdrop=$('.highlight-backdrop'),n=currentNote();if(!editor||!backdrop||!n)return;backdrop.innerHTML=highlightMarkup(n);backdrop.style.width=editor.clientWidth+'px';backdrop.style.height=editor.clientHeight+'px';backdrop.scrollTop=editor.scrollTop;backdrop.scrollLeft=editor.scrollLeft;}
function markSelection(color){
  const editor=$('#note-body'),n=currentNote(),selection=noteSelection;if(!editor||!n||!selection||selection.noteId!==n.id)return;
  const {start,end}=selection,ranges=[];for(const h of n.highlights||[]){if(h.end<=start||h.start>=end)ranges.push(h);else{if(h.start<start)ranges.push({...h,end:start});if(h.end>end)ranges.push({...h,start:end});}}
  if(color)ranges.push({start,end,color});n.highlights=ranges.sort((a,b)=>a.start-b.start);touchNote(n);save();updateHighlightBackdrop();hideNoteTools();editor.focus({preventScroll:true});editor.setSelectionRange(end,end);$('[data-note-status]').textContent=unsaved?'Alterações ainda não salvas':'Marcação salva neste navegador.';
}
document.addEventListener('pointerdown',event=>{if(event.target.closest('.selection-tools'))return;hideNoteTools();selectingNote=event.target.id==='note-body';});
document.addEventListener('pointerup',event=>{if(!selectingNote)return;selectingNote=false;requestAnimationFrame(()=>showNoteTools(event));});
document.addEventListener('pointercancel',()=>{selectingNote=false;hideNoteTools();});
document.addEventListener('select',event=>{if(event.target.id!=='note-body'||selectingNote)return;if(noteSelection?.start===event.target.selectionStart&&noteSelection?.end===event.target.selectionEnd)return;scheduleNoteTools();},true);
document.addEventListener('keyup',event=>{if(event.target.id==='note-body'&&(event.key.startsWith('Arrow')||event.key==='Shift'||event.key==='a'))scheduleNoteTools();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(noteSelection){hideNoteTools();$('#note-body')?.focus({preventScroll:true});}else if(expandedCanvasId&&!dialog.open)expandCanvas();}});
document.addEventListener('scroll',event=>{if(event.target.closest?.('.selection-tools'))return;const editor=$('#note-body'),resume=editor===document.activeElement&&(noteSelection||selectionTimer)&&editor.selectionStart!==editor.selectionEnd&&!selectingNote;hideNoteTools();if(resume)scheduleNoteTools();},true);
window.addEventListener('resize',hideNoteTools);

const canvasViews=new Map();
let expandedCanvasId='',canvasGesture=null,suppressedLinkClick=null;
const canvasSize=n=>n.canvas||{width:1200,height:800};
const stickySize=p=>({width:p.width||220,height:p.height||220});
function canvasView(n){if(!canvasViews.has(n.id))canvasViews.set(n.id,{zoom:1,left:0,top:0});return canvasViews.get(n.id);}
function canvasEditor(n){
  const size=canvasSize(n),ui=canvasView(n);
  return `<div class="canvas-toolbar" role="group" aria-label="Ferramentas do mural"><div class="button-row">${button('+ Post-it','new-sticky',`data-id="${n.id}"`,'primary')}${button('Tamanho do mural','canvas-size')}${button(`Conexões (${(n.connections||[]).length})`,'manage-sticky-connections')}${button('⛶','canvas-expand',`aria-label="${expandedCanvasId===n.id?'Fechar mural ampliado':'Ampliar mural'}" title="${expandedCanvasId===n.id?'Fechar mural ampliado (Esc)':'Ampliar mural'}" aria-pressed="${expandedCanvasId===n.id}"`)}</div><div class="canvas-zoom" role="group" aria-label="Zoom do mural">${button('−','canvas-zoom-out','aria-label="Diminuir zoom"')}<output data-canvas-zoom>${Math.round(ui.zoom*100)}%</output>${button('+','canvas-zoom-in','aria-label="Aumentar zoom"')}${button('Enquadrar','canvas-fit')}</div></div><p class="canvas-hint" id="canvas-help">Arraste ↔ até outro post-it para vincular. Use Conexões para desvincular. Mova pelo topo e ajuste o tamanho pelo canto.</p><div class="canvas-viewport" tabindex="0" role="region" aria-label="Área de trabalho do mural" aria-describedby="canvas-help"><div class="canvas-space" style="width:${size.width*ui.zoom}px;height:${size.height*ui.zoom}px"><div class="canvas" data-canvas="${n.id}" style="width:${size.width}px;height:${size.height}px;transform:scale(${ui.zoom})" aria-label="Mural de ${e(n.title)}"><svg class="sticky-links" aria-hidden="true"></svg>${n.stickies.map((p,i)=>{const dims=stickySize(p);return `<article class="sticky" data-sticky="${p.id}" data-tone="${p.tone}" style="left:${p.x}%;top:${p.y}%;width:${dims.width}px;height:${dims.height}px"><header data-drag-sticky="${p.id}"><span>Ideia ${i+1}</span><div class="sticky-controls"><button type="button" data-action="tone-sticky" data-id="${p.id}" aria-label="Mudar cor do post-it" title="Mudar cor">◐</button><button type="button" class="sticky-connect" data-connect-sticky="${p.id}" data-action="link-sticky" data-id="${p.id}" aria-label="Vincular post-it" title="Arraste até outro post-it para vincular; clique para escolher">↔</button><button type="button" data-action="remove-sticky" data-id="${p.id}" aria-label="Excluir post-it" title="Excluir post-it">${trashIcon}</button></div></header>${p.imageId?`<button type="button" class="sticky-image" data-action="space-view-image" data-id="${p.imageId}"><img data-space-file="${imageForBoard(n,p.imageId)?.sha256||''}" alt="${e(imageForBoard(n,p.imageId)?.alt||imageForBoard(n,p.imageId)?.title||'Imagem da galeria')}"></button>`:''}<textarea data-sticky-text="${p.id}" aria-label="Texto da ideia ${i+1}" maxlength="20000" placeholder="Uma ideia…">${e(p.text)}</textarea><footer><div class="sticky-controls">${[['←',-1,0],['→',1,0],['↑',0,-1],['↓',0,1]].map(([label,x,y])=>`<button type="button" data-action="move-sticky" data-id="${p.id}" data-x="${x}" data-y="${y}" aria-label="Mover post-it ${label}">${label}</button>`).join('')}</div><button type="button" class="sticky-resize" data-resize-sticky="${p.id}" data-action="resize-sticky" data-id="${p.id}" aria-label="Redimensionar post-it" title="Arraste para redimensionar; clique para informar medidas">⌟</button></footer></article>`;}).join('')}<button type="button" class="canvas-resize" data-resize-canvas data-action="canvas-size" aria-label="Redimensionar mural" title="Arraste para redimensionar o mural">⌟</button></div></div></div><div class="canvas-bottom"><span data-canvas-size>${size.width} × ${size.height}</span><span>Arraste o fundo para navegar · Ctrl + rolagem para zoom</span></div>${connectionList(n)}`;
}
function rememberCanvas(){const viewport=$('.canvas-viewport'),n=currentNote();if(n?.kind==='canvas'&&viewport)Object.assign(canvasView(n),{left:viewport.scrollLeft,top:viewport.scrollTop});}
function restoreCanvas(){const n=currentNote(),viewport=$('.canvas-viewport');if(!viewport||!n)return;const ui=canvasView(n);viewport.scrollLeft=ui.left;viewport.scrollTop=ui.top;}
function zoomCanvas(value,anchor){
  const n=currentNote(),viewport=$('.canvas-viewport'),canvas=$('.canvas'),space=$('.canvas-space');if(!n||!viewport)return;
  const ui=canvasView(n),size=canvasSize(n),old=ui.zoom,zoom=Math.max(.15,Math.min(2.5,value));
  const x=anchor?.x??viewport.clientWidth/2,y=anchor?.y??viewport.clientHeight/2;
  const worldX=(viewport.scrollLeft+x)/old,worldY=(viewport.scrollTop+y)/old;
  ui.zoom=zoom;canvas.style.transform=`scale(${zoom})`;space.style.width=size.width*zoom+'px';space.style.height=size.height*zoom+'px';
  viewport.scrollLeft=worldX*zoom-x;viewport.scrollTop=worldY*zoom-y;$('[data-canvas-zoom]').textContent=Math.round(zoom*100)+'%';rememberCanvas();
}
function frameCanvas(){const viewport=$('.canvas-viewport'),n=currentNote();if(!viewport||!n)return;const size=canvasSize(n);zoomCanvas(Math.min((viewport.clientWidth-16)/size.width,(viewport.clientHeight-16)/size.height));viewport.scrollLeft=0;viewport.scrollTop=0;rememberCanvas();}
function resizeCanvas(width,height){
  const n=currentNote(),old=canvasSize(n);width=Math.round(Math.max(480,Math.min(8000,width)));height=Math.round(Math.max(360,Math.min(8000,height)));
  for(const p of n.stickies){p.x=p.x*old.width/width;p.y=p.y*old.height/height;const dims=stickySize(p);p.width=Math.min(dims.width,width);p.height=Math.min(dims.height,height);}
  n.canvas={width,height};const canvas=$('.canvas'),space=$('.canvas-space'),zoom=canvasView(n).zoom;
  canvas.style.width=width+'px';canvas.style.height=height+'px';space.style.width=width*zoom+'px';space.style.height=height*zoom+'px';
  document.querySelectorAll('[data-sticky]').forEach(el=>{const p=n.stickies.find(p=>p.id===el.dataset.sticky);el.style.width=p.width+'px';el.style.height=p.height+'px';});
  $('[data-canvas-size]').textContent=`${width} × ${height}`;fitCanvas();
}
function canvasSizeForm(){const size=canvasSize(currentNote());openForm('Tamanho do mural',`<div class="form-grid">${field('Largura','width',size.width,'number','required min="480" max="8000" step="1"')}${field('Altura','height',size.height,'number','required min="360" max="8000" step="1"')}</div><p class="muted">Ao diminuir, os post-its são acomodados dentro da área. Seus textos e vínculos são preservados.</p>`,f=>{resizeCanvas(Number(f.width),Number(f.height));touchNote(currentNote());save();return true;},null,'Aplicar');}
function resizeSticky(el,p,width,height){const canvas=el.closest('.canvas');p.width=Math.round(Math.max(180,Math.min(1000,canvas.clientWidth-el.offsetLeft,width)));p.height=Math.round(Math.max(160,Math.min(1000,canvas.clientHeight-el.offsetTop,height)));el.style.width=p.width+'px';el.style.height=p.height+'px';drawConnections();}
function stickySizeForm(id){const n=currentNote(),p=n.stickies.find(p=>p.id===id),size=stickySize(p);openForm('Tamanho do post-it',`<div class="form-grid">${field('Largura','width',size.width,'number','required min="180" max="1000" step="1"')}${field('Altura','height',size.height,'number','required min="160" max="1000" step="1"')}</div>`,f=>{resizeSticky(document.querySelector(`[data-sticky="${id}"]`),p,Number(f.width),Number(f.height));touchNote(n);save();return true;},null,'Aplicar');}
function syncExpandedCanvas(){const expanded=!!$('.canvas-expanded');document.body.classList.toggle('canvas-is-expanded',expanded);document.querySelectorAll('.space-breadcrumb,.space-tabs,.individual-note-head,.skip-link,.sidebar,.topbar,.data-warning,.page-head,.filters,.filter-summary,.note-list,.workspace-tabs,.reading-sidebar,.reading-tabs,.reading-section-head,.book-records,.book-return,.book-overview,.book-journal').forEach(el=>el.inert=expanded);}
function expandCanvas(){const n=currentNote();expandedCanvasId=expandedCanvasId===n.id?'':n.id;$('.note-editor').classList.toggle('canvas-expanded',!!expandedCanvasId);document.body.classList.toggle('canvas-is-expanded',!!expandedCanvasId);const control=$('[data-action=canvas-expand]');control.setAttribute('aria-pressed',String(!!expandedCanvasId));control.setAttribute('aria-label',expandedCanvasId?'Fechar mural ampliado':'Ampliar mural');control.title=expandedCanvasId?'Fechar mural ampliado (Esc)':'Ampliar mural';const editor=$('.note-editor');if(expandedCanvasId){editor.setAttribute('role','dialog');editor.setAttribute('aria-modal','true');editor.setAttribute('aria-label','Mural ampliado');}else{editor.removeAttribute('role');editor.removeAttribute('aria-modal');editor.removeAttribute('aria-label');}syncExpandedCanvas();control.focus();}
function appendSticky(){
  const n=currentNote();if(n.stickies.length>=200){toast('Este mural já tem 200 post-its. Crie outro mural para continuar.');return;}
  rememberCanvas();const size=canvasSize(n),ui=canvasView(n),viewport=$('.canvas-viewport');
  const columns=Math.max(1,Math.floor((Math.min(size.width,viewport.clientWidth/ui.zoom)-48)/248));const x=Math.min(size.width-240,24+(n.stickies.length%columns)*248),y=Math.min(size.height-240,24+Math.floor(n.stickies.length/columns)*248);
  n.stickies.push({id:uid(),text:'',...freeCardPosition(n),width:220,height:220,tone:'paper'});touchNote(n);save();render();
  const added=document.querySelector('.sticky:last-of-type');if(added){added.scrollIntoView({block:'nearest',inline:'nearest'});added.querySelector('textarea').focus({preventScroll:true});}rememberCanvas();
}
function refreshConnections(){const n=currentNote(),list=$('[data-sticky-connections]');if(list&&n){const open=list.open;list.outerHTML=connectionList(n);$('[data-sticky-connections]').open=open;}const control=$('[data-action=manage-sticky-connections]');if(control&&n)control.textContent=`Conexões (${(n.connections||[]).length})`;drawConnections();}
function addStickyConnection(n,from,to){if(!to||from===to)return false;if((n.connections||[]).some(c=>(c.from===from&&c.to===to)||(c.from===to&&c.to===from))){toast('Essas ideias já estão vinculadas.');return false;}n.connections=[...(n.connections||[]),{from,to}];touchNote(n);save();refreshConnections();toast('Ideias vinculadas.','success');return true;}
function stickyTarget(x,y,source){return document.elementsFromPoint(x,y).map(el=>el.closest('[data-sticky]')).find(el=>el&&el.dataset.sticky!==source);}
function showConnectionTarget(target){document.querySelectorAll('.connection-target').forEach(el=>el.classList.remove('connection-target'));target?.classList.add('connection-target');}
function drawLinkPreview(){const d=canvasGesture;if(!d||!['connect','move'].includes(d.type)||!d.moved)return;const svg=$('.sticky-links');if(!svg)return;svg.querySelector('.link-preview')?.remove();if(d.type==='move'&&!d.target)return;const canvas=$('.canvas'),box=canvas.getBoundingClientRect(),zoom=canvasView(d.n).zoom;const x=d.el.offsetLeft+d.el.offsetWidth/2,y=d.el.offsetTop+d.el.offsetHeight/2,tx=d.target?d.target.offsetLeft+d.target.offsetWidth/2:(d.clientX-box.left)/zoom,ty=d.target?d.target.offsetTop+d.target.offsetHeight/2:(d.clientY-box.top)/zoom;svg.insertAdjacentHTML('beforeend',`<path class="link-preview" d="M${x},${y} Q${x+70},${ty} ${tx},${ty}"/>`);}

function stickyLabel(n,id){const i=n.stickies.findIndex(p=>p.id===id);return `Ideia ${i+1}: ${n.stickies[i]?.text.slice(0,60)||'sem texto'}`;}
function linkSticky(id){const n=currentNote(),available=n.stickies.filter(p=>p.id!==id&&!(n.connections||[]).some(c=>(c.from===id&&c.to===p.id)||(c.to===id&&c.from===p.id)));if(!available.length){toast('Adicione outro post-it ou escolha uma ideia que ainda não esteja vinculada.');return;}openForm('Vincular post-its',`<p class="text-block">De: ${e(stickyLabel(n,id))}</p>`+select('Conectar com','target',available.map(p=>`<option value="${p.id}">${e(stickyLabel(n,p.id))}</option>`).join('')),f=>{if(!available.some(p=>p.id===f.target))throw new Error('Escolha um post-it válido.');addStickyConnection(n,id,f.target);return true;},null,'Vincular');}
function connectionItems(n){return (n.connections||[]).map(c=>`<div class="connection-item"><span>${e(stickyLabel(n,c.from))} ↔ ${e(stickyLabel(n,c.to))}</span>${button('Desvincular','unlink-sticky',`data-from="${c.from}" data-to="${c.to}" aria-label="Desvincular ${e(stickyLabel(n,c.from))} de ${e(stickyLabel(n,c.to))}"`,'danger')}</div>`).join('');}
function connectionList(n){return `<details class="connection-list" data-sticky-connections><summary>Vínculos (${(n.connections||[]).length})</summary>${connectionItems(n)}</details>`;}
function stickyConnectionsForm(){const n=currentNote();openForm('Conexões dos post-its',`<p class="note-status">Desvincule uma conexão para remover apenas a linha. Os post-its e seus textos serão preservados.</p><div class="connection-list">${connectionItems(n)||'<p>Nenhuma conexão neste mural.</p>'}</div>`,()=>true,null,'Concluir');}

function drawConnections(){const canvas=$('.canvas'),svg=$('.sticky-links'),n=currentNote();if(!canvas||!svg||!n)return;const elements=new Map([...canvas.querySelectorAll('[data-sticky]')].map(el=>[el.dataset.sticky,el]));svg.setAttribute('viewBox',`0 0 ${canvas.clientWidth} ${canvas.clientHeight}`);svg.innerHTML=(n.connections||[]).map(c=>{const a=elements.get(c.from),b=elements.get(c.to);if(!a||!b)return '';const ax=a.offsetLeft+a.offsetWidth/2,ay=a.offsetTop+a.offsetHeight/2,bx=b.offsetLeft+b.offsetWidth/2,by=b.offsetTop+b.offsetHeight/2,dx=bx-ax,dy=by-ay;const edge=(el,x,y,dir)=>{const scale=Math.min(dx?el.offsetWidth/2/Math.abs(dx):Infinity,dy?el.offsetHeight/2/Math.abs(dy):Infinity);return [x+dir*dx*scale,y+dir*dy*scale];};if(!dx&&!dy)return '';const [x1,y1]=edge(a,ax,ay,1),[x2,y2]=edge(b,bx,by,-1);const close=Math.abs(dx)<(a.offsetWidth+b.offsetWidth)/2+24&&Math.abs(dy)<(a.offsetHeight+b.offsetHeight)/2+24;
    if(close){const left=Math.min(a.offsetLeft,b.offsetLeft),right=Math.max(a.offsetLeft+a.offsetWidth,b.offsetLeft+b.offsetWidth),useLeft=left>canvas.clientWidth-right,side=useLeft?Math.max(5,left-16):Math.min(canvas.clientWidth-5,right+16),sx=useLeft?a.offsetLeft:a.offsetLeft+a.offsetWidth,tx=useLeft?b.offsetLeft:b.offsetLeft+b.offsetWidth;return `<path d="M${sx},${ay} C${side},${ay} ${side},${by} ${tx},${by}"/><circle cx="${sx}" cy="${ay}" r="4"/><circle cx="${tx}" cy="${by}" r="4"/>`;}
    return `<path d="M${x1},${y1} L${x2},${y2}"/><circle cx="${x1}" cy="${y1}" r="4"/><circle cx="${x2}" cy="${y2}" r="4"/>`;}).join('');drawLinkPreview();}

function currentNote(){const n=state.notes.find(n=>n.id===selectedNote);return n?.kind==='text'&&noteTab==='canvas'&&n.visual?n.visual:n;}
function clampSticky(el,p,x,y){const canvas=el.closest('.canvas');const maxX=Math.max(0,100-el.offsetWidth/canvas.clientWidth*100),maxY=Math.max(0,100-el.offsetHeight/canvas.clientHeight*100);p.x=Math.min(maxX,Math.max(0,x));p.y=Math.min(maxY,Math.max(0,y));el.style.left=`${p.x}%`;el.style.top=`${p.y}%`;drawConnections();}
function fitCanvas(){const n=currentNote();if(!n||!$('.canvas')||n.kind!=='canvas')return;document.querySelectorAll('[data-sticky]').forEach(el=>{const p=n.stickies.find(p=>p.id===el.dataset.sticky);if(p)clampSticky(el,p,p.x,p.y);});}
function raiseSticky(el){document.querySelectorAll('.sticky').forEach(p=>p.style.zIndex='1');el.style.zIndex='2';}
document.addEventListener('focusin',event=>{const el=event.target.closest('.sticky');if(el)raiseSticky(el);});
window.addEventListener('resize',fitCanvas);

document.addEventListener('click',event=>{
  if(event.target.closest('.skip-link')){event.preventDefault();$('#main')?.focus();return;}
  if(dialog.open&&$('#editor-form')?.dataset.busy==='true'&&event.target.closest('dialog'))return;
  if((event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)&&event.target.closest('a[data-action=filter-area]'))return;
  const to=event.target.closest('[data-view]');
  if(to){event.preventDefault();navigate(to.dataset.view);return;}
  const el=event.target.closest('[data-action]');if(!el)return;
  const {action,id}=el.dataset;
  if(el.matches('a[data-action]'))event.preventDefault();
  if(spaceAction(el))return;
  if(gameUI.action(el))return;
  if(action==='toggle-sidebar'){toggleSidebar();return;}
  if(action==='hub-search'){openHubSearch();return;}
  if(action==='document-fullscreen'){toggleDocumentFullscreen();return;}
  if(action==='rotate-puzzle'){
    const index=Number(id);if(!Number.isInteger(index)||index<0||index>8)return;
    state.puzzle.rotations[index]=(state.puzzle.rotations[index]+1)%4;activePuzzleHint=null;puzzleMessage='';save();updatePuzzle();return;
  }
  if(action==='puzzle-hint'){
    activePuzzleHint=puzzleHint(state.puzzle);
    if(activePuzzleHint){const {index,turns}=activePuzzleHint;puzzleMessage=`Gire a peça da linha ${Math.floor(index/3)+1}, coluna ${index%3+1} ${turns===1?'uma vez':turns+' vezes'} no sentido horário.`;}
    updatePuzzle();return;
  }
  if(action==='next-puzzle'){state.puzzle=createPuzzle((state.puzzle.level+1)%PUZZLE_LEVELS.length);activePuzzleHint=null;puzzleMessage='';save();render();return;}
  if(action==='pause-reminder'){reminderForm();return;}
  if(action==='clear-reminder'){state.timer=setPauseReminder(state.timer,'');save();render();return;}
  if(action==='resume-study'){state.timer=resumeTimer(state.timer);save();navigate('sessions');return;}
  if(action==='close-dialog'){requestDialogClose();return;}
  if(action==='discard-changes'){closeDialog();return;}
  if(action==='continue-editing'){dialog.querySelector('[data-discard-prompt]').hidden=true;(dialog.querySelector('input,select,textarea')||dialog.querySelector('[type=submit]')).focus();return;}
  if(action==='clear-filters'&&view==='areas'){query='';studyKind='all';render();rememberStudyContext();$('#query')?.focus();return;}
  if(action==='clear-filters'){documentType='';studyKind='all';query='';areaFilter='';divisionFilter='';bookFilter='';noteFilter='';noteDocumentFilter='';noteDiscoveryFilter='';discoveryStatus='';discoveryKind='';render();$('#query')?.focus({preventScroll:true});return;}
  if(action==='quick-delete'){deleteRecord(el.dataset.collection,id);return;}
  if(action==='marker-palette'){openMarkerPalette();return;}
  if(action==='canvas-size'){if(suppressedLinkClick?.id==='canvas'&&Date.now()<suppressedLinkClick.until)return;canvasSizeForm();return;}
  if(action==='canvas-zoom-in'){zoomCanvas(canvasView(currentNote()).zoom*1.2);return;}
  if(action==='canvas-zoom-out'){zoomCanvas(canvasView(currentNote()).zoom/1.2);return;}
  if(action==='canvas-fit'){frameCanvas();return;}
  if(action==='canvas-expand'){expandCanvas();return;}
  if(action==='resize-sticky'){if(suppressedLinkClick?.id===id&&Date.now()<suppressedLinkClick.until)return;stickySizeForm(id);return;}
  if(action==='mark-selection'){markSelection(el.dataset.color);return;}
  if(action==='manage-sticky-connections'){stickyConnectionsForm();return;}
  if(action==='link-sticky'){if(suppressedLinkClick?.id===id&&Date.now()<suppressedLinkClick.until)return;linkSticky(id);return;}
  if(action==='unlink-sticky'){const n=currentNote();confirmAction('Desvincular post-its?','Somente a conexão será removida. Os dois post-its e seus textos serão preservados.',()=>{n.connections=n.connections.filter(c=>!(c.from===el.dataset.from&&c.to===el.dataset.to));touchNote(n);save();refreshConnections();},'Desvincular');return;}
  if(action==='delete-record'){closeDialog();deleteCallback?.();return;}
  if(action==='export-md'){markdownForm();return;}
  if(action==='export-note-md'){markdownForm('note',id);return;}
  if(action==='export-area-md'){markdownForm(areaFilter?'area':divisionFilter?'division':'all',areaFilter||divisionFilter);return;}
  if(action==='study-kind'){studyKind=el.dataset.kind;render();rememberStudyContext();return;}
  if(action==='study-switch'){if($('#study-subject-panel').open&&studyPanelPinned)closeStudyPanel(true);else openStudyPanel(true);return;}
  if(action==='study-panel-close'){closeStudyPanel(true);return;}
  if(action==='study-catalog'){openStudy();return;}
  if(action==='study-catalog-context'){openStudy();catalogQuery=[el.dataset.division,el.dataset.group].filter(Boolean).join(' ');render();rememberStudyContext();$('#catalog-search')?.focus();return;}
  if(action==='review-study-link'){reviewStudyLink(id,el.dataset.area);return;}
  if(action==='study-section-toggle'){const key=el.dataset.key;if(studySectionCollapsed.has(key))studySectionCollapsed.delete(key);else studySectionCollapsed.add(key);render();return;}
  if(action==='study-all'){openStudy('','all');return;}
  if(action==='study-unassigned'){openStudy('','unassigned');return;}
  if(action==='study-return'){const route=studyReturn;rememberStudyContext();studyReturn='';history.pushState(null,'',route);applyWorkspaceRoute();render(true);focusContent();window.scrollTo({top:studyMemory.contexts[studyRoute()]?.scroll||0,behavior:'instant'});return;}
  if(action==='study-new-link'){studyLinkForm();return;}
  if(action==='study-upload'){studyUploadForm();return;}
  if(action==='toggle-study-group'){
    const key=el.dataset.fold;
    if(el.closest('#study-subject-panel')){panelStudyCollapsed=panelStudyCollapsed.includes(key)?panelStudyCollapsed.filter(x=>x!==key):[...panelStudyCollapsed,key];updateStudyPanel();}
    else {
      const opening=studyCollapsed.includes(key);
      studyCollapsed=opening?studyCollapsed.filter(x=>x!==key):[...studyCollapsed,key];
      if(opening&&JSON.parse(key)[0]==='division')for(const name of divisionNames()){const other=foldKey(['division',name]);if(other!==key&&!studyCollapsed.includes(other))studyCollapsed.push(other);}
      try{localStorage.setItem('hub-lc:study-collapsed',JSON.stringify(studyCollapsed));}catch{}render();rememberStudyContext();
      if(opening&&JSON.parse(key)[0]==='division')$(`[data-catalog-results] [data-fold="${CSS.escape(key)}"]`)?.scrollIntoView({block:'nearest',behavior:'instant'});
    }return;
  }
  if(action==='new-subgroup'||action==='edit-subgroup'){subgroupForm(el.dataset.division,el.dataset.group||'');return;}
  if(action==='note-create-linked'){linkedNoteForm(el.dataset.collection);return;}
  if(action==='rename-collection'){collectionForm(el.dataset.division);return;}
  if(action==='export'){exportData();return;}
  if(action==='export-metadata'){exportData(false,true);return;}
  if(action==='raw-export'){exportData(true);return;}
  if(action==='import'){$('#import-file').click();return;}
  if(recovery)return;
  const actions={
    'upload-pdf':()=>{if(!pdfBusy){if(view==='documents'&&areaFilter)studyUploadForm();else $('#pdf-file').click();}},
    'replace-pdf':()=>{const input=$('#pdf-replace-file');input.dataset.document=id;input.click();},
    'open-document':()=>{if(view==='documents'&&!selectedDocument)rememberDocumentList();else{documentListReturn=false;persistDocumentList();}rememberStudyOrigin();selectedDocument=id;view='documents';query='';render();window.scrollTo({top:0});},
    'all-documents':()=>returnToDocuments(),
    'download-document':()=>downloadDocument(id,el),
    'edit-document':()=>documentForm(id),
    'document-note':()=>{const d=state.documents.find(d=>d.id===id);noteForm(null,'text',{documentId:id,areaId:d.areaId,page:d.page});},
    'document-canvas':()=>{const d=state.documents.find(d=>d.id===id);noteForm(null,'canvas',{documentId:id,areaId:d.areaId});},
    'document-task':()=>{const d=state.documents.find(d=>d.id===id);taskForm(null,{documentId:id,areaId:d.areaId,title:('Estudar: '+d.title).slice(0,500),details:'Documento: '+d.fileName});},
    'open-discovery':()=>{rememberStudyOrigin();selectedDiscovery=id;view='discoveries';query='';render();window.scrollTo({top:0});},
    'all-discoveries':()=>{studyReturn='';persistStudyNavigation();selectedDiscovery='';query='';render();},
    'edit-discovery':()=>discoveryForm(id),
    'new-discovery-point':()=>discoveryPointForm(id),
    'edit-discovery-point':()=>discoveryPointForm(id,el.dataset.point),
    'link-discovery-area':()=>{const d=state.discoveries.find(d=>d.id===id);if(!d.areaIds.includes(el.dataset.area))d.areaIds.push(el.dataset.area);d.updatedAt=new Date().toISOString();save();render();},
    'discovery-note':()=>{const d=state.discoveries.find(d=>d.id===id);noteForm(null,'text',{discoveryId:id,areaId:d.areaIds[0]||''});},
    'discovery-canvas':()=>{const d=state.discoveries.find(d=>d.id===id);noteForm(null,'canvas',{discoveryId:id,areaId:d.areaIds[0]||''});},
    'discovery-task':()=>{const d=state.discoveries.find(d=>d.id===id);taskForm(null,{discoveryId:id,areaId:d.areaIds[0]||'',title:'Explorar: '+d.title,details:d.url});},
    'new-area':()=>areaForm(),'edit-area':()=>areaForm(id),'filter-area':()=>openStudy(id),
    'new-appointment':()=>appointmentForm(), 'edit-appointment':()=>appointmentForm(id), 'all-appointments':appointmentList,
    'new-day-task':()=>taskForm(null,{plannedDate:today(),areaId:''}), 'select-day-task':selectDayTask, 'day-columns':dayColumnsForm,
    'toggle-day-task':()=>toggleDayTask(id), 'unplan-task':()=>{const input=$('#editor-form [name=plannedDate]');if(input){input.value='';el.textContent='Retirada ao salvar. A atividade continuará no Quadro.';el.disabled=true;input.focus();}},
    'quick-note':quickNoteForm,
    'home-division':()=>openStudy('','division',el.dataset.division),
    'area-notes':()=>{navigate('notes');areaFilter=id;selectedNote='';render();},
    'complete-task':()=>{const column=completedColumn();if(column)moveTask(id,column.id);},
    'open-division':()=>openStudy('','division',el.dataset.division),'all-divisions':()=>openStudy('','all'),
    'new-material':()=>materialForm(),'edit-material':()=>materialForm(id),'material-note':()=>{const m=state.materials.find(x=>x.id===id);noteForm(null,'text',{areaId:m.areaId,materialId:id});},
    'new-task':()=>taskForm(),'edit-task':()=>taskForm(id),'columns':()=>columnsForm(),
    'open-book':()=>{if(view==='books'&&!selectedBook)bookListContext={query,bookFilter};selectedBook=id;view='books';bookTab='overview';selectedNote='';render();window.scrollTo({top:0});},'all-books':()=>{selectedBook='';selectedNote='';({query,bookFilter}=bookListContext);render();},'book-tab':()=>{bookTab=el.dataset.tab;selectedNote=bookTab==='canvas'?state.notes.find(n=>n.bookId===selectedBook&&n.kind==='canvas')?.id||'':'';render();restoreWritingPosition();},'book-open-note':()=>openNoteRecord(id),'book-canvas':()=>{const b=state.books.find(b=>b.id===id);noteForm(null,'canvas',{bookId:id,areaId:b.areaId});},
    'new-book':()=>bookForm(),'edit-book':()=>bookForm(id),'book-note':()=>{if(view==='books'&&!selectedBook)bookListContext={query,bookFilter};const b=state.books.find(x=>x.id===id);noteForm(null,'text',{bookId:id,areaId:b.areaId});},'book-notes':()=>{if(view==='books'&&!selectedBook)bookListContext={query,bookFilter};selectedBook=id;view='books';bookTab='topics';selectedNote='';render();},
    'new-note':()=>noteForm(null,'text',view==='books'&&selectedBook?{bookId:selectedBook}:{}),'new-canvas':()=>noteForm(null,'canvas',view==='books'&&selectedBook?{bookId:selectedBook}:{}),'edit-note':()=>noteForm(id),'open-note':()=>openNoteRecord(id),
    'new-session':()=>sessionForm(),'edit-session':()=>sessionForm(id),
    'enable-timer-notifications':enableTimerNotifications,
    'start-timer':()=>{if(state.timer.mode==='countdown'&&!state.timer.targetMinutes){toast('Defina a duração do timer antes de iniciar.');$('[name=timer-target]')?.focus();return;}if(state.timer.mode==='deadline'&&(!state.timer.deadline||(!state.timer.targetNotified&&state.timer.deadline<=Date.now()))){toast('Escolha uma data e hora futura para o aviso.');$('[name=timer-deadline]')?.focus();return;}if(!state.timer.running){state.timer=resumeTimer(state.timer);save();render();$('[data-action=pause-timer]')?.focus({preventScroll:true});}},
    'pause-timer':()=>{state.timer=pauseTimer(state.timer);save();render();$('[data-action=start-timer], [data-action=resume-study]')?.focus({preventScroll:true});},
    'finish-timer':()=>{if(timerElapsed(state.timer)<600){toast('Inicie o cronômetro ou registre uma sessão manualmente.');return;}state.timer=pauseTimer(state.timer);save();render();sessionForm(null,true);},
    'discard-timer':()=>confirmAction('Descartar este tempo?','O cronômetro será zerado. Nenhum registro será criado.',()=>{state.timer=resetTimer(state.timer);save();render();},'Descartar'),
    'toggle-metrics':()=>{state.prefs.showMetrics=!state.prefs.showMetrics;save();render();},
    'add-column':()=>{const row=document.createElement('div');row.className='row';row.style.marginBottom='10px';const newId=uid();row.innerHTML=`<label style="flex:1"><span class="sr-only">Nome da coluna</span><input name="column-${newId}" required maxlength="500" placeholder="Nome da coluna"></label>${button('Remover','remove-column',`data-id="${newId}"`,'quiet')}`;$('#column-fields').append(row);row.querySelector('input').focus();},
    'remove-column':()=>el.closest('.row').remove(),
    'new-sticky':appendSticky,
    'remove-sticky':()=>{const n=currentNote();confirmAction('Excluir post-it?','O texto deste post-it e seus vínculos serão excluídos.',()=>{n.stickies=n.stickies.filter(p=>p.id!==id);n.connections=(n.connections||[]).filter(c=>c.from!==id&&c.to!==id);touchNote(n);save();render();},'Excluir');},
    'tone-sticky':()=>{const n=currentNote(),p=n.stickies.find(p=>p.id===id);p.tone=['paper','jade','rose'][(['paper','jade','rose'].indexOf(p.tone)+1)%3];save();el.closest('.sticky').dataset.tone=p.tone;},
    'move-sticky':()=>{const n=currentNote(),p=n.stickies.find(p=>p.id===id);clampSticky(el.closest('.sticky'),p,p.x+Number(el.dataset.x)*4,p.y+Number(el.dataset.y)*4);touchNote(n);save();}
  };
  actions[action]?.();
});
document.addEventListener('submit',async event=>{
  event.preventDefault();
  if(event.target.id==='pdf-page-form'){
    const value=new FormData(event.target).get('page'),d=state.documents.find(d=>d.id===selectedDocument);d.page=value;save();render();return;
  }
  if(event.target.id==='capture-form'){
    const f=Object.fromEntries(new FormData(event.target));
    try{
      const d=makeDiscovery(f.url,f.title,f.description),existing=state.discoveries.find(x=>x.url===d.url);
      if(existing){selectedDiscovery=existing.id;query='';render();toast('Este link já estava salvo. Abrimos a descoberta existente.');return;}
      state.discoveries.push(d);selectedDiscovery=d.id;query='';save();render();
    }catch(err){event.target.querySelector('[data-capture-error]').textContent=err.message;}
    return;
  }
  if(event.target.id==='home-idea-form'){try{saveQuickIdea(new FormData(event.target).get('body'));$('#home-idea')?.focus();}catch(err){$('#idea-save-status').textContent=err.message;toast(err.message,'error');}return;}
  if(event.target.id==='editor-form'){
    const form=event.target;if(form.dataset.busy==='true')return;form.dataset.busy='true';
    const submit=form.querySelector('[type=submit]'),submitLabel=submit.textContent;submit.disabled=true;submit.textContent='Salvando…';form.setAttribute('aria-busy','true');
    const f=Object.fromEntries(new FormData(event.target));
    try{if(['title','name'].some(key=>key in f&&!f[key].trim()))throw new Error('Preencha o nome ou título do registro.');if(await saveCallback?.(f)!==false)closeDialog('saved');}
    catch(err){const error=$('#form-error');error.textContent=err.message;error.focus();}
    finally{form.dataset.busy='false';form.removeAttribute('aria-busy');submit.disabled=false;submit.textContent=submitLabel;}
  }
  if(event.target.id==='book-resume-form'){
    const form=event.target,b=state.books.find(b=>b.id===form.dataset.book),f=Object.fromEntries(new FormData(form));
    try{validateBookReading(f);}catch(err){form.querySelector('[data-resume-error]').textContent=err.message;return;}
    Object.assign(b,{status:f.status,areaId:f.areaId,total:f.total,page:f.page,chapter:f.chapter,nextStep:f.nextStep});save();render();$('[data-resume-status]').textContent=unsaved?'Alterações ainda não salvas':'Dados da leitura salvos.';
  }
});
document.addEventListener('input',event=>{
  const el=event.target;
  if(el.id==='home-idea'){state.quickIdeaDraft=el.value;const ok=save();$('#idea-save-status').textContent=ok?'Rascunho guardado.':'Rascunho ainda não salvo. Tente guardar ou exporte um backup.';}
  if(el.matches('[data-catalog-search]')&&!event.isComposing){catalogQuery=el.value;$('[data-catalog-results]').innerHTML=catalogOrganization(catalogQuery);rememberStudyContext();}
  if(el.matches('[data-panel-search]')&&!event.isComposing)updateStudyPanel();
  if(el.matches('[data-book-journal]')){const b=state.books.find(b=>b.id===el.dataset.bookJournal);b.journal=el.value;const refs=el.parentElement.querySelector('.image-references');if(refs)refs.innerHTML=imageReferences(b.journal);save();$('[data-book-save]').textContent=unsaved?'Alterações ainda não salvas':'Caderno salvo neste navegador.';}
  if(el.matches('[data-document-body]')){const d=state.documents.find(d=>d.id===el.dataset.documentBody);d.description=el.value;save();$('[data-document-save]').textContent=unsaved?'Alterações ainda não salvas':'Suas ideias estão salvas neste navegador.';}
  if(el.matches('[data-discovery-body]')){
    const d=state.discoveries.find(d=>d.id===el.dataset.discoveryBody);d.description=el.value;d.updatedAt=new Date().toISOString();save();
    $('[data-discovery-save]').textContent=unsaved?'Alterações ainda não salvas':'Suas ideias estão salvas neste navegador.';
    $('#discovery-connections').innerHTML=discoveryConnectionsPanel(d);
  }
  if(el.matches('[data-query]')&&!event.isComposing)applySearch(el);
  if(el.matches('[data-note-body]')){const n=state.notes.find(n=>n.id===el.dataset.noteBody);hideNoteTools();n.highlights=adjustHighlights(n.body,el.value,n.highlights||[]);n.body=el.value;const refs=el.closest('.note-editor')?.querySelector('.image-references');if(refs)refs.innerHTML=imageReferences(n.body);updateHighlightBackdrop();touchNote(n);save();$('[data-note-status]').textContent=unsaved?'Alterações ainda não salvas':'Suas palavras estão salvas neste navegador.';}
  if(el.matches('[data-sticky-text]')){const n=currentNote(),p=n.stickies.find(p=>p.id===el.dataset.stickyText);p.text=el.value;touchNote(n);save();refreshConnections();}
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.matches('[data-subject-division]')){
    const creating=el.value==='new',container=dialog.querySelector('[data-new-division]'),input=container.querySelector('input');
    container.hidden=!creating;input.disabled=!creating;input.required=creating;
    if(creating)input.focus();
    return;
  }
  if(el.id==='pdf-file'||el.id==='pdf-replace-file'){uploadPdfs([...el.files],el.dataset.document||'');el.value='';return;}
  if(el.dataset.filter==='note-document'){noteDocumentFilter=el.value;selectedNote='';}
  if(el.dataset.filter==='discovery-kind')discoveryKind=DISCOVERY_KINDS.includes(el.value)?el.value:'';
  if(el.dataset.filter==='discovery-status')discoveryStatus=el.value;
  if(el.dataset.filter==='note-discovery'){noteDiscoveryFilter=el.value;selectedNote='';}
  if(el.id==='import-file'){importData(el.files[0]);el.value='';return;}
  if(el.matches('[data-filter]')){if(el.dataset.filter==='document-type')documentType=el.value;if(el.dataset.filter==='division'){studyKind='all';divisionFilter=el.value;areaFilter='';}if(el.dataset.filter==='area')areaFilter=el.value;if(el.dataset.filter==='book')bookFilter=el.value;if(el.dataset.filter==='note'){noteFilter=el.value;selectedNote='';}render();}
  if(el.matches('[data-task-column]'))moveTask(el.dataset.taskColumn,el.value);
  if(el.matches('[data-period]')){evolutionPeriod=el.value;render();}
  if(el.name?.startsWith('pref-')){if(el.name==='pref-name')state.prefs.displayName=el.value.trim();if(el.name==='pref-theme')state.prefs.theme=el.value;if(el.name==='pref-accent')state.prefs.accent=el.value;if(el.name==='pref-metrics')state.prefs.showMetrics=el.checked;save();render();}
  if(el.name?.startsWith('timer-')){
    if(el.name==='timer-target'&&!el.checkValidity()){el.reportValidity();el.value=state.timer.targetMinutes;return;}
    if(el.name==='timer-mode'){state.timer.mode=el.value;state.timer.targetNotified=false;state.timer.alertDismissed=false;save();render();return;}
    if(el.name==='timer-deadline'){
      const deadline=el.value?new Date(el.value).getTime():null;
      if(deadline!==null&&(!Number.isFinite(deadline)||deadline<=Date.now())){toast('Escolha uma data e hora futura para o aviso.');el.value=state.timer.deadline===null?'':localDateTime(state.timer.deadline);return;}
      state.timer.deadline=deadline;state.timer.targetNotified=false;state.timer.alertDismissed=false;
    }
    if(el.name==='timer-area')state.timer.areaId=el.value;if(el.name==='timer-book')state.timer.bookId=el.value;if(el.name==='timer-target'){state.timer.targetMinutes=el.value;state.timer.targetNotified=false;state.timer.alertDismissed=false;}save();tick();
  }
});
document.addEventListener('dragstart',event=>{const task=event.target.closest('[data-task]');if(task){dragTask=task.dataset.task;event.dataTransfer.setData('text/plain',dragTask);event.dataTransfer.effectAllowed='move';}});
document.addEventListener('dragover',event=>{const col=event.target.closest('[data-column]');if(col&&dragTask){event.preventDefault();col.classList.add('drop-over');}});
document.addEventListener('dragleave',event=>{const col=event.target.closest('[data-column]');if(col&&!col.contains(event.relatedTarget))col.classList.remove('drop-over');});
document.addEventListener('drop',event=>{const col=event.target.closest('[data-column]');if(col&&dragTask){event.preventDefault();moveTask(dragTask,col.dataset.column);dragTask='';}});
document.addEventListener('dragend',()=>{dragTask='';document.querySelectorAll('.drop-over').forEach(el=>el.classList.remove('drop-over'));});
document.addEventListener('pointerdown',event=>{
  if(event.button!==0||event.target.closest('dialog'))return;
  const connect=event.target.closest('[data-connect-sticky]'),resize=event.target.closest('[data-resize-sticky]'),worldResize=event.target.closest('[data-resize-canvas]'),handle=event.target.closest('[data-drag-sticky]'),viewport=event.target.closest('.canvas-viewport');
  if(!viewport)return;const n=currentNote(),ui=canvasView(n),canvas=viewport.querySelector('.canvas'),sticky=event.target.closest('[data-sticky]');if(sticky)raiseSticky(sticky);
  let type,control;if(connect){type='connect';control=connect;}else if(resize){type='resize';control=resize;}else if(worldResize){type='canvas-resize';control=worldResize;}else if(handle&&!event.target.closest('button')){type='move';control=handle;}else if(!sticky&&!event.target.closest('button')){type='pan';control=viewport;}else return;
  event.preventDefault();control.setPointerCapture(event.pointerId);
  const p=sticky&&n.stickies.find(p=>p.id===sticky.dataset.sticky),size=canvasSize(n);
  canvasGesture={type,control,p,n,el:sticky,viewport,canvas,zoom:ui.zoom,pointerId:event.pointerId,originalStickies:type==='canvas-resize'?structuredClone(n.stickies):null,startX:event.clientX,startY:event.clientY,clientX:event.clientX,clientY:event.clientY,x:p?.x,y:p?.y,width:sticky?.offsetWidth,height:sticky?.offsetHeight,worldWidth:size.width,worldHeight:size.height,left:viewport.scrollLeft,top:viewport.scrollTop,moved:false,target:null};
  viewport.classList.toggle('is-panning',type==='pan');sticky?.classList.toggle('is-connecting',type==='connect');
});
document.addEventListener('pointermove',event=>{
  const d=canvasGesture;if(!d)return;const dx=(event.clientX-d.startX)/d.zoom,dy=(event.clientY-d.startY)/d.zoom;
  d.clientX=event.clientX;d.clientY=event.clientY;d.moved=d.moved||Math.hypot(event.clientX-d.startX,event.clientY-d.startY)>5;if(!d.moved)return;
  if(d.type==='pan'){d.viewport.scrollLeft=d.left-(event.clientX-d.startX);d.viewport.scrollTop=d.top-(event.clientY-d.startY);return;}
  if(d.type==='resize'){resizeSticky(d.el,d.p,d.width+dx,d.height+dy);return;}
  if(d.type==='canvas-resize'){resizeCanvas(d.worldWidth+dx,d.worldHeight+dy);return;}
  if(d.type==='move')clampSticky(d.el,d.p,d.x+dx/d.worldWidth*100,d.y+dy/d.worldHeight*100);
  d.target=stickyTarget(event.clientX,event.clientY,d.p.id);showConnectionTarget(d.target);drawConnections();
});
function finishCanvasGesture(cancelled=false){
  const d=canvasGesture;if(!d)return;canvasGesture=null;
  d.viewport.classList.remove('is-panning');d.el?.classList.remove('is-connecting');showConnectionTarget(null);
  if(d.control.hasPointerCapture?.(d.pointerId))d.control.releasePointerCapture(d.pointerId);
  if(d.moved&&['connect','resize','canvas-resize'].includes(d.type))suppressedLinkClick={id:d.p?.id||'canvas',until:Date.now()+500};
  if(cancelled){
    if(d.type==='move')clampSticky(d.el,d.p,d.x,d.y);
    if(d.type==='resize')resizeSticky(d.el,d.p,d.width,d.height);
    if(d.type==='canvas-resize'){resizeCanvas(d.worldWidth,d.worldHeight);for(const before of d.originalStickies||[])Object.assign(d.n.stickies.find(p=>p.id===before.id),before);document.querySelectorAll('[data-sticky]').forEach(el=>{const p=d.n.stickies.find(p=>p.id===el.dataset.sticky),size=stickySize(p);el.style.width=size.width+'px';el.style.height=size.height+'px';});fitCanvas();}
  }else if(d.moved){
    if(['move','connect'].includes(d.type)&&d.target){if(d.type==='move')clampSticky(d.el,d.p,d.x,d.y);addStickyConnection(d.n,d.p.id,d.target.dataset.sticky);}
    if(['move','resize','canvas-resize'].includes(d.type)){touchNote(d.n);save();}
  }
  rememberCanvas();drawConnections();
}
document.addEventListener('pointerup',()=>finishCanvasGesture());
document.addEventListener('pointercancel',()=>finishCanvasGesture(true));
document.addEventListener('lostpointercapture',()=>{if(canvasGesture)finishCanvasGesture(true);});
document.addEventListener('wheel',event=>{if(!event.ctrlKey||!event.target.closest('.canvas-viewport'))return;event.preventDefault();const viewport=$('.canvas-viewport'),box=viewport.getBoundingClientRect();zoomCanvas(canvasView(currentNote()).zoom*Math.exp(-event.deltaY*.003),{x:event.clientX-box.left,y:event.clientY-box.top});},{passive:false});
document.addEventListener('scroll',event=>{if(event.target.matches?.('.canvas-viewport'))rememberCanvas();},true);
document.addEventListener('keydown',event=>{
  if(expandedCanvasId&&event.key==='Tab'&&!dialog.open){const editor=$('.canvas-expanded');const controls=[...editor.querySelectorAll('button:not(:disabled),textarea,[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=controls[0],last=controls.at(-1);if(event.shiftKey&&event.target===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&event.target===last){event.preventDefault();first.focus();}}
  if(!event.target.matches('.canvas-viewport,[data-resize-sticky]'))return;
  const n=currentNote();if(event.target.matches('[data-resize-sticky]')&&event.key.startsWith('Arrow')){event.preventDefault();const p=n.stickies.find(p=>p.id===event.target.dataset.resizeSticky),el=event.target.closest('.sticky');resizeSticky(el,p,el.offsetWidth+({ArrowLeft:-20,ArrowRight:20}[event.key]||0),el.offsetHeight+({ArrowUp:-20,ArrowDown:20}[event.key]||0));touchNote(n);save();return;}
  if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')frameCanvas();else zoomCanvas(canvasView(n).zoom*(event.key==='-'?1/1.2:1.2));}
});

window.addEventListener('beforeunload',event=>{const form=$('#editor-form');if(spaceBusy||unsaved||(dialog.open&&form&&(form.dataset.busy==='true'||JSON.stringify([...new FormData(form)])!==dialogDraft))){event.preventDefault();event.returnValue='';}});
function restoreWorkspaceHistory(){
  if(dialog.open){history.pushState(null,'',workspaceRoute());requestDialogClose();return;}
  rememberDocumentList();rememberStudyContext();closeStudyPanel();applyWorkspaceRoute();const ctx=history.state;
  if(ctx){if(view!=='areas')for(const key of ['query','bookFilter','areaFilter','noteFilter'])if(typeof ctx[key]==='string'){if(key==='query')query=ctx[key];if(key==='bookFilter')bookFilter=ctx[key];if(key==='areaFilter')areaFilter=ctx[key];if(key==='noteFilter')noteFilter=ctx[key];}bookListContext=ctx.bookListContext||bookListContext;if(typeof ctx.studyReturn==='string')studyReturn=ctx.studyReturn;if(typeof ctx.documentType==='string')documentType=ctx.documentType;if(typeof ctx.documentListReturn==='boolean')documentListReturn=ctx.documentListReturn;}
  render(true);focusContent();if(view==='documents'&&!selectedDocument){persistDocumentList();window.scrollTo({top:documentListContext?.scroll||0,behavior:'instant'});}if(view==='areas')window.scrollTo({top:(studyScope==='catalog'?studyMemory.catalog:studyMemory.contexts[studyRoute()])?.scroll||0,behavior:'instant'});
}
window.addEventListener('popstate',restoreWorkspaceHistory);
window.addEventListener('hashchange',()=>{if(location.hash!==workspaceRoute())restoreWorkspaceHistory();});
let studyScrollTimer;
window.addEventListener('scroll',()=>{syncPersonalTabs();const panel=$('#study-subject-panel');if(panel?.open&&!panel.matches(':modal'))closeStudyPanel();clearTimeout(studyScrollTimer);studyScrollTimer=setTimeout(rememberStudyContext,100);},{passive:true});
window.addEventListener('pagehide',rememberStudyContext);
window.addEventListener('resize',()=>{syncPersonalTabs();if($('#study-subject-panel')?.open)closeStudyPanel(true);});
document.addEventListener('pointerdown',event=>{const panel=$('#study-subject-panel');if(!panel?.open)return;const box=panel.getBoundingClientRect();if(!event.target.closest('[data-study-switch]')||event.target===panel&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))closeStudyPanel();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#study-subject-panel')?.open){event.preventDefault();closeStudyPanel(true);}});
window.addEventListener('storage',event=>{if(event.key!==STORAGE_KEY)return;try{gameUI.reset();state=readState(localStorage);activePuzzleHint=null;puzzleMessage='';recovery=false;unsaved=false;closeDialog();render();toast('Registros atualizados por outra aba.');}catch{recovery=true;closeDialog();render();}});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(state.prefs.theme==='system')appearance();});
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
try{const ui=JSON.parse(sessionStorage.getItem('hub-lc:workspace')||'{}');if(SPACE_TABS.includes(ui.noteTab))noteTab=ui.noteTab;if(ui.bookListContext)bookListContext=ui.bookListContext;}catch{}
applyWorkspaceRoute();
render();
if(view==='areas')window.scrollTo({top:(studyScope==='catalog'?studyMemory.catalog:studyMemory.contexts[studyRoute()])?.scroll||0,behavior:'instant'});
if(persistStateMigration)save();

// Radial spotlight inspired by 21st.dev/aceternity/card-spotlight/default.
// Native implementation; disabled for touch and reduced-motion preferences.
root.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const card=event.target.closest('[data-spotlight]');if(!card)return;
  const bounds=card.getBoundingClientRect();
  card.style.setProperty('--spot-x',`${event.clientX-bounds.left}px`);
  card.style.setProperty('--spot-y',`${event.clientY-bounds.top}px`);
},{passive:true});
